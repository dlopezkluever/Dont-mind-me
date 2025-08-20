resource "aws_ecs_task_definition" "api" {
  family                   = "${local.name_prefix}-api"
  cpu                      = "256"
  memory                   = "512"
  network_mode             = "awsvpc"
  requires_compatibilities = ["FARGATE"]
  execution_role_arn       = aws_iam_role.ecs_task_execution_role.arn
  task_role_arn            = aws_iam_role.ecs_task_role.arn

  runtime_platform {
    operating_system_family = "LINUX"
    cpu_architecture        = "X86_64"
  }

  container_definitions = jsonencode([
    {
      name      = "api",
      image     = "${module.ecr.repository_url}:${var.image_tag}",
      essential = true,
      portMappings = [{ containerPort = 3000, hostPort = 3000, protocol = "tcp" }],
      environment = [
        { name = "PORT", value = "3000" },
        { name = "NODE_ENV", value = "production" },
        { name = "API_SWAGGER_UI", value = "1" },
        { name = "PUBLIC_WEBHOOK_BASE", value = "https://${var.api_subdomain}.${var.root_domain}" },
        { name = "FRONTEND_ORIGIN", value = var.frontend_origin },
        { name = "COGNITO_ISSUER", value = var.cognito_issuer },
        { name = "AWS_REGION", value = "us-west-1" },
        { name = "SES_FROM", value = "ali@convofi.com" }
      ],
      secrets = [
        { name = "DATABASE_URL", valueFrom = aws_secretsmanager_secret.database_url.arn },
        { name = "STRIPE_API_KEY", valueFrom = aws_secretsmanager_secret.stripe_api_key.arn },
        { name = "STRIPE_WEBHOOK_SECRET", valueFrom = aws_secretsmanager_secret.stripe_webhook_secret.arn },
        { name = "TWILIO_AUTH_TOKEN", valueFrom = aws_secretsmanager_secret.twilio_auth_token.arn },
        { name = "TWILIO_ACCOUNT_SID", valueFrom = aws_secretsmanager_secret.twilio_account_sid.arn },
        { name = "TWILIO_API_KEY", valueFrom = aws_secretsmanager_secret.twilio_api_key_sid.arn },
        { name = "TWILIO_API_SECRET", valueFrom = aws_secretsmanager_secret.twilio_api_key_secret.arn },
        { name = "TWILIO_APP_SID", valueFrom = aws_secretsmanager_secret.twilio_app_sid.arn },
        { name = "TWILIO_CALLER_ID", valueFrom = aws_secretsmanager_secret.twilio_caller_id.arn }
      ],
      logConfiguration = {
        logDriver = "awslogs",
        options = {
          awslogs-group         = aws_cloudwatch_log_group.api.name,
          awslogs-region        = var.aws_region,
          awslogs-stream-prefix = "ecs"
        }
      }
    }
  ])
}

resource "aws_ecs_service" "api" {
  name            = "${local.name_prefix}-api"
  cluster         = aws_ecs_cluster.this.id
  task_definition = aws_ecs_task_definition.api.arn
  desired_count   = 1
  launch_type     = "FARGATE"

  network_configuration {
    subnets          = local.private_subnets_effective
    security_groups  = [aws_security_group.ecs_tasks.id]
    assign_public_ip = false
  }

  load_balancer {
    target_group_arn = data.terraform_remote_state.network.outputs.api_tg_arn
    container_name   = "api"
    container_port   = 3000
  }
}


resource "aws_ecs_task_definition" "worker" {
  family                   = "${local.name_prefix}-worker"
  cpu                      = "256"
  memory                   = "512"
  network_mode             = "awsvpc"
  requires_compatibilities = ["FARGATE"]
  execution_role_arn       = aws_iam_role.ecs_task_execution_role.arn
  task_role_arn            = aws_iam_role.ecs_task_role.arn

  runtime_platform {
    operating_system_family = "LINUX"
    cpu_architecture        = "X86_64"
  }

  container_definitions = jsonencode([
    {
      name      = "worker",
      image     = "${module.ecr_worker.repository_url}:${var.image_tag}",
      essential = true,
      environment = [
        { name = "NODE_ENV", value = "production" }
      ],
      secrets = [
        { name = "DATABASE_URL", valueFrom = aws_secretsmanager_secret.database_url.arn }
      ],
      logConfiguration = {
        logDriver = "awslogs",
        options = {
          awslogs-group         = aws_cloudwatch_log_group.worker.name,
          awslogs-region        = var.aws_region,
          awslogs-stream-prefix = "ecs"
        }
      }
    }
  ])
}

resource "aws_ecs_service" "worker" {
  name            = "${local.name_prefix}-worker"
  cluster         = aws_ecs_cluster.this.id
  task_definition = aws_ecs_task_definition.worker.arn
  desired_count   = 0
  launch_type     = "FARGATE"

  network_configuration {
    subnets         = local.private_subnets_effective
    security_groups = [aws_security_group.ecs_tasks.id]
    assign_public_ip = false
  }
}

# One-off ECS task definition for running Prisma migrations and seed
# If var.db_job_image is not provided, default to the worker image with the current image_tag
locals {
  db_job_image_effective = var.db_job_image != "" ? var.db_job_image : "${module.ecr_worker.repository_url}:${var.image_tag}"
}

resource "aws_ecs_task_definition" "db_seed" {
  family                   = "${local.name_prefix}-db-seed"
  cpu                      = "256"
  memory                   = "512"
  network_mode             = "awsvpc"
  requires_compatibilities = ["FARGATE"]
  execution_role_arn       = aws_iam_role.ecs_task_execution_role.arn
  task_role_arn            = aws_iam_role.ecs_task_role.arn

  runtime_platform {
    operating_system_family = "LINUX"
    cpu_architecture        = "X86_64"
  }

  container_definitions = jsonencode([
    {
      name      = "db-job",
      image     = local.db_job_image_effective,
      essential = true,
      environment = [],
      secrets = [
        { name = "DATABASE_URL", valueFrom = aws_secretsmanager_secret.database_url.arn }
      ],
      logConfiguration = {
        logDriver = "awslogs",
        options = {
          awslogs-group         = aws_cloudwatch_log_group.db_job.name,
          awslogs-region        = var.aws_region,
          awslogs-stream-prefix = "ecs"
        }
      }
    }
  ])
}

