terraform {
  required_version = ">= 1.5.0"
  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = ">= 5.0"
    }
    random = {
      source  = "hashicorp/random"
      version = ">= 3.5"
    }
  }
}

provider "aws" {
  region = var.aws_region
}

locals {
  name_prefix = "${var.project}-${var.environment}"
}

# Consume network outputs from the network layer
data "terraform_remote_state" "network" {
  backend = "s3"
  config = {
    bucket         = "convofi-tf-state-dev"
    key            = "dev/network/terraform.tfstate"
    region         = "us-east-1"
    dynamodb_table = "convofi-tf-locks-dev"
    encrypt        = true
  }
}

# Security groups for ECS tasks and DB
# Resolve VPC and subnets from either managed module or overrides
locals {
  vpc_id_effective            = data.terraform_remote_state.network.outputs.vpc_id
  private_subnets_effective   = data.terraform_remote_state.network.outputs.private_subnets
  public_subnets_effective    = data.terraform_remote_state.network.outputs.public_subnets
}

resource "aws_security_group" "ecs_tasks" {
  name        = "${local.name_prefix}-ecs-tasks-sg"
  description = "Allow ECS task traffic"
vpc_id      = local.vpc_id_effective
  lifecycle {
    prevent_destroy = true
  }
}

# Allow ALB to reach ECS tasks on app port
resource "aws_security_group_rule" "ecs_ingress_from_alb" {
  type                     = "ingress"
  from_port                = 3000
  to_port                  = 3000
  protocol                 = "tcp"
  security_group_id        = aws_security_group.ecs_tasks.id
  source_security_group_id = data.terraform_remote_state.network.outputs.alb_sg_id
}

resource "aws_security_group_rule" "ecs_egress" {
  type                    = "egress"
  from_port               = 0
  to_port                 = 0
  protocol                = "-1"
  cidr_blocks             = ["0.0.0.0/0"]
  security_group_id       = aws_security_group.ecs_tasks.id
}

resource "aws_security_group" "db" {
  name        = "${local.name_prefix}-db-sg"
  description = "RDS access from ECS"
vpc_id      = local.vpc_id_effective
  lifecycle {
    prevent_destroy = true
  }
}


# Inbound from ECS tasks to Postgres
resource "aws_security_group_rule" "db_inbound_from_ecs" {
  type                     = "ingress"
  from_port                = 5432
  to_port                  = 5432
  protocol                 = "tcp"
  security_group_id        = aws_security_group.db.id
  source_security_group_id = aws_security_group.ecs_tasks.id
}

# Generate DB credentials and store in Secrets Manager
resource "random_password" "db" {
  length  = 32
  special = true
}

resource "aws_secretsmanager_secret" "db" {
  name = "${local.name_prefix}/rds/postgres"
}

resource "aws_secretsmanager_secret_version" "db" {
  secret_id     = aws_secretsmanager_secret.db.id
  secret_string = jsonencode({ username = "postgres", password = random_password.db.result })
}

# RDS Postgres (dev: single-AZ, no final snapshot)
module "db" {
  source  = "terraform-aws-modules/rds/aws"
  version = "6.5.4"

  identifier                     = "${local.name_prefix}-postgres"
  engine                         = "postgres"
  engine_version                 = "15.14"
  family                         = "postgres15"
  instance_class                 = var.db_instance_class
  allocated_storage              = var.db_allocated_storage
  storage_encrypted              = true
  manage_master_user_password    = false
  username                       = jsondecode(aws_secretsmanager_secret_version.db.secret_string)["username"]
  password                       = jsondecode(aws_secretsmanager_secret_version.db.secret_string)["password"]
  db_name                        = "convofi"
  port                           = 5432
  iam_database_authentication_enabled = false
  multi_az                       = false
  publicly_accessible            = false
  deletion_protection            = false
  skip_final_snapshot            = true

  vpc_security_group_ids         = [aws_security_group.db.id]
subnet_ids                     = local.private_subnets_effective

  create_db_subnet_group         = true
  backup_retention_period        = 7
}

# CloudWatch log groups for ECS services
resource "aws_cloudwatch_log_group" "api" {
  name              = "/ecs/${local.name_prefix}/api"
  retention_in_days = var.environment == "prod" ? 90 : 30
}


resource "aws_cloudwatch_log_group" "worker" {
  name              = "/ecs/${local.name_prefix}/worker"
  retention_in_days = var.environment == "prod" ? 90 : 30
}

# Log group for one-off DB migrate/seed job
resource "aws_cloudwatch_log_group" "db_job" {
  name              = "/ecs/${local.name_prefix}/db-job"
  retention_in_days = var.environment == "prod" ? 90 : 7
}

# ECS cluster
resource "aws_ecs_cluster" "this" {
  name = "${local.name_prefix}-cluster"
}

resource "aws_ecs_cluster_capacity_providers" "this" {
  cluster_name       = aws_ecs_cluster.this.name
  capacity_providers = ["FARGATE", "FARGATE_SPOT"]
}

# ElastiCache Redis (optional)
resource "aws_security_group" "redis" {
  count       = var.enable_redis ? 1 : 0
  name        = "${local.name_prefix}-redis-sg"
  description = "Allow Redis from ECS"
  vpc_id      = local.vpc_id_effective
  lifecycle {
    prevent_destroy = true
  }
}

resource "aws_security_group_rule" "redis_inbound_from_ecs" {
  count                    = var.enable_redis ? 1 : 0
  type                     = "ingress"
  from_port                = 6379
  to_port                  = 6379
  protocol                 = "tcp"
  security_group_id        = aws_security_group.redis[0].id
  source_security_group_id = aws_security_group.ecs_tasks.id
}

resource "aws_elasticache_subnet_group" "redis" {
  count      = var.enable_redis ? 1 : 0
  name       = "${local.name_prefix}-redis"
  subnet_ids = local.private_subnets_effective
}

resource "aws_elasticache_replication_group" "redis" {
  count                         = var.enable_redis ? 1 : 0
  replication_group_id          = replace("${local.name_prefix}-redis", "_", "-")
  description                   = "Redis for ${local.name_prefix}"
  engine                        = "redis"
  engine_version                = "7.0"
  node_type                     = "cache.t4g.small"
  parameter_group_name          = "default.redis7"
  subnet_group_name             = aws_elasticache_subnet_group.redis[0].name
  security_group_ids            = [aws_security_group.redis[0].id]
  automatic_failover_enabled    = false
  multi_az_enabled              = false
  at_rest_encryption_enabled    = true
  transit_encryption_enabled    = true
  num_node_groups               = 1
  replicas_per_node_group       = 0
}

# KMS key for S3 buckets
resource "aws_kms_key" "s3" {
  description             = "KMS key for S3 buckets (${local.name_prefix})"
  deletion_window_in_days = 7
}

resource "aws_kms_alias" "s3" {
  name          = "alias/${local.name_prefix}-s3"
  target_key_id = aws_kms_key.s3.key_id
}

# S3 buckets
resource "aws_s3_bucket" "recordings" { bucket = "${local.name_prefix}-recordings-${var.aws_region}" }
resource "aws_s3_bucket" "attachments" { bucket = "${local.name_prefix}-attachments-${var.aws_region}" }
resource "aws_s3_bucket" "artifacts" { bucket = "${local.name_prefix}-artifacts-${var.aws_region}" }

resource "aws_s3_bucket_versioning" "recordings" {
  bucket = aws_s3_bucket.recordings.id
  versioning_configuration {
    status = "Enabled"
  }
}
resource "aws_s3_bucket_versioning" "attachments" {
  bucket = aws_s3_bucket.attachments.id
  versioning_configuration {
    status = "Enabled"
  }
}
resource "aws_s3_bucket_versioning" "artifacts" {
  bucket = aws_s3_bucket.artifacts.id
  versioning_configuration {
    status = "Enabled"
  }
}

resource "aws_s3_bucket_server_side_encryption_configuration" "recordings" {
  bucket = aws_s3_bucket.recordings.id
  rule {
    apply_server_side_encryption_by_default {
      sse_algorithm     = "aws:kms"
      kms_master_key_id = aws_kms_key.s3.arn
    }
  }
}
resource "aws_s3_bucket_server_side_encryption_configuration" "attachments" {
  bucket = aws_s3_bucket.attachments.id
  rule {
    apply_server_side_encryption_by_default {
      sse_algorithm     = "aws:kms"
      kms_master_key_id = aws_kms_key.s3.arn
    }
  }
}
resource "aws_s3_bucket_server_side_encryption_configuration" "artifacts" {
  bucket = aws_s3_bucket.artifacts.id
  rule {
    apply_server_side_encryption_by_default {
      sse_algorithm     = "aws:kms"
      kms_master_key_id = aws_kms_key.s3.arn
    }
  }
}

resource "aws_s3_bucket_lifecycle_configuration" "recordings" {
  bucket = aws_s3_bucket.recordings.id
  rule {
    id     = "tiering"
    status = "Enabled"
    filter {
      prefix = ""
    }
    transition {
      days          = 30
      storage_class = "INTELLIGENT_TIERING"
    }
    transition {
      days          = 365
      storage_class = "DEEP_ARCHIVE"
    }
  }
}


# Placeholder app secrets (values to be set out-of-band)
resource "aws_secretsmanager_secret" "stripe_api_key" { name = "${local.name_prefix}/stripe/api_key" }
resource "aws_secretsmanager_secret" "stripe_webhook_secret" { name = "${local.name_prefix}/stripe/webhook_secret" }
resource "aws_secretsmanager_secret" "twilio_auth_token" { name = "${local.name_prefix}/twilio/auth_token" }

# Twilio Client SDK token secrets (no versions managed by Terraform)
resource "aws_secretsmanager_secret" "twilio_account_sid" { name = "${local.name_prefix}/twilio/account_sid" }
resource "aws_secretsmanager_secret" "twilio_api_key_sid" { name = "${local.name_prefix}/twilio/api_key_sid" }
resource "aws_secretsmanager_secret" "twilio_api_key_secret" { name = "${local.name_prefix}/twilio/api_key_secret" }
# Twilio App SID (plaintext AP...); value to be set out-of-band or via a separate secret_version
resource "aws_secretsmanager_secret" "twilio_app_sid" { name = "${local.name_prefix}/twilio/app_sid" }
# Global default caller ID (E.164). Value set out-of-band as plaintext, optional if per-org callerId is used.
resource "aws_secretsmanager_secret" "twilio_caller_id" { name = "${local.name_prefix}/twilio/caller_id" }


module "sqs" {
  source  = "terraform-aws-modules/sqs/aws"
  version = "4.0.1"

  name                          = "${local.name_prefix}-webhooks-inbound"
  create_dlq                    = true
  message_retention_seconds     = 345600
  visibility_timeout_seconds    = 60
}

module "sqs_async_jobs" {
  source  = "terraform-aws-modules/sqs/aws"
  version = "4.0.1"

  name                          = "${local.name_prefix}-async-jobs"
  create_dlq                    = true
  message_retention_seconds     = 345600
  visibility_timeout_seconds    = 60
}

# ECR repositories for services
module "ecr" {
  source  = "terraform-aws-modules/ecr/aws"
  version = "2.2.1"

  repository_name           = "${var.project}/${var.environment}/api"
  repository_force_delete   = true
  create_lifecycle_policy   = false
}

module "ecr_webhooks" {
  source  = "terraform-aws-modules/ecr/aws"
  version = "2.2.1"

  repository_name           = "${var.project}/${var.environment}/webhooks"
  repository_force_delete   = true
  create_lifecycle_policy   = false
}

module "ecr_worker" {
  source  = "terraform-aws-modules/ecr/aws"
  version = "2.2.1"

  repository_name           = "${var.project}/${var.environment}/worker"
  repository_force_delete   = true
  create_lifecycle_policy   = false
}


# Additional queues per docs
module "sqs_billing_usage" {
  source  = "terraform-aws-modules/sqs/aws"
  version = "4.0.1"

  name                          = "${local.name_prefix}-billing-usage"
  create_dlq                    = true
  message_retention_seconds     = 345600
  visibility_timeout_seconds    = 60
}

module "sqs_erasure_requests" {
  source  = "terraform-aws-modules/sqs/aws"
  version = "4.0.1"

  name                          = "${local.name_prefix}-erasure-requests"
  create_dlq                    = true
  message_retention_seconds     = 345600
  visibility_timeout_seconds    = 60
}

output "vpc_id" {
  value = local.vpc_id_effective
}

output "private_subnets" {
  value = local.private_subnets_effective
}

output "public_subnets" {
  value = local.public_subnets_effective
}

output "sqs_webhooks_inbound_url" {
  value = module.sqs.queue_url
}

output "sqs_async_jobs_url" {
  value = module.sqs_async_jobs.queue_url
}

output "sqs_billing_usage_url" {
  value = module.sqs_billing_usage.queue_url
}

output "sqs_erasure_requests_url" {
  value = module.sqs_erasure_requests.queue_url
}


