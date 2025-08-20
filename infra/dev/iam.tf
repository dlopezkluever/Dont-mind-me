data "aws_iam_policy_document" "ecs_task_assume_role" {
  statement {
    actions = ["sts:AssumeRole"]
    principals {
      type        = "Service"
      identifiers = ["ecs-tasks.amazonaws.com"]
    }
  }
}

resource "aws_iam_role" "ecs_task_execution_role" {
  name               = "${local.name_prefix}-ecs-execution"
  assume_role_policy = data.aws_iam_policy_document.ecs_task_assume_role.json
}

# Caller identity used to build ARNs for wildcard secrets access
data "aws_caller_identity" "current" {}

resource "aws_iam_role_policy_attachment" "ecs_task_execution" {
  role       = aws_iam_role.ecs_task_execution_role.name
  policy_arn = "arn:aws:iam::aws:policy/service-role/AmazonECSTaskExecutionRolePolicy"
}

resource "aws_iam_role_policy_attachment" "ecs_execution_ecr" {
  role       = aws_iam_role.ecs_task_execution_role.name
  policy_arn = "arn:aws:iam::aws:policy/AmazonEC2ContainerRegistryReadOnly"
}

# Allow ECS execution role to read required secrets for container startup
data "aws_iam_policy_document" "ecs_execution_secrets_read" {
  statement {
    sid     = "SecretsReadForExecution"
    actions = ["secretsmanager:GetSecretValue"]
    resources = [
      aws_secretsmanager_secret.db.arn,
      aws_secretsmanager_secret.database_url.arn,
      aws_secretsmanager_secret.stripe_api_key.arn,
      aws_secretsmanager_secret.stripe_webhook_secret.arn,
      aws_secretsmanager_secret.twilio_auth_token.arn,
      aws_secretsmanager_secret.twilio_account_sid.arn,
      aws_secretsmanager_secret.twilio_api_key_sid.arn,
      aws_secretsmanager_secret.twilio_api_key_secret.arn,
      aws_secretsmanager_secret.twilio_app_sid.arn,
      aws_secretsmanager_secret.twilio_caller_id.arn
    ]
  }
}

resource "aws_iam_policy" "ecs_execution_secrets_read" {
  name   = "${local.name_prefix}-ecs-execution-secrets-read"
  policy = data.aws_iam_policy_document.ecs_execution_secrets_read.json
}

resource "aws_iam_role_policy_attachment" "ecs_execution_secrets_read" {
  role       = aws_iam_role.ecs_task_execution_role.name
  policy_arn = aws_iam_policy.ecs_execution_secrets_read.arn
}

resource "aws_iam_role" "ecs_task_role" {
  name               = "${local.name_prefix}-ecs-task"
  assume_role_policy = data.aws_iam_policy_document.ecs_task_assume_role.json
}

data "aws_iam_policy_document" "ecs_task_app" {
  statement {
    sid       = "SQSAccess"
    actions   = ["sqs:ReceiveMessage", "sqs:DeleteMessage", "sqs:GetQueueAttributes", "sqs:ChangeMessageVisibility", "sqs:SendMessage"]
    resources = [
      module.sqs.queue_arn,
      module.sqs_async_jobs.queue_arn,
      module.sqs_billing_usage.queue_arn,
      module.sqs_erasure_requests.queue_arn
    ]
  }
  statement {
    sid       = "SecretsReadWriteTwilio"
    actions   = [
      "secretsmanager:GetSecretValue",
      "secretsmanager:CreateSecret",
      "secretsmanager:PutSecretValue",
      "secretsmanager:UpdateSecret"
    ]
    resources = [
      aws_secretsmanager_secret.db.arn,
      aws_secretsmanager_secret.database_url.arn,
      aws_secretsmanager_secret.stripe_api_key.arn,
      aws_secretsmanager_secret.stripe_webhook_secret.arn,
      aws_secretsmanager_secret.twilio_auth_token.arn,
      aws_secretsmanager_secret.twilio_account_sid.arn,
      aws_secretsmanager_secret.twilio_api_key_sid.arn,
      aws_secretsmanager_secret.twilio_api_key_secret.arn,
      aws_secretsmanager_secret.twilio_app_sid.arn,
      # Allow runtime access to per-org Twilio secrets (accountSid, apiKeySid, apiKeySecret, authToken, appSid, callerId)
      "arn:aws:secretsmanager:${var.aws_region}:${data.aws_caller_identity.current.account_id}:secret:${local.name_prefix}/twilio/*"
    ]
  }
  statement {
    sid       = "S3ReadWrite"
    actions   = ["s3:GetObject", "s3:PutObject"]
    resources = [
      "${aws_s3_bucket.recordings.arn}/*",
      "${aws_s3_bucket.attachments.arn}/*"
    ]
  }
  statement {
    sid       = "KMSDecrypt"
    actions   = ["kms:Decrypt", "kms:Encrypt", "kms:GenerateDataKey"]
    resources = [aws_kms_key.s3.arn]
  }
}

resource "aws_iam_policy" "ecs_task_app" {
  name   = "${local.name_prefix}-ecs-task-app"
  policy = data.aws_iam_policy_document.ecs_task_app.json
}

resource "aws_iam_role_policy_attachment" "ecs_task_app" {
  role       = aws_iam_role.ecs_task_role.name
  policy_arn = aws_iam_policy.ecs_task_app.arn
}


