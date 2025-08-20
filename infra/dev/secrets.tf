locals {
  db_creds = jsondecode(aws_secretsmanager_secret_version.db.secret_string)
}

resource "aws_secretsmanager_secret" "database_url" {
  name = "${local.name_prefix}/app/DATABASE_URL"
}

resource "aws_secretsmanager_secret_version" "database_url" {
  secret_id     = aws_secretsmanager_secret.database_url.id
  # URL-encode credentials to avoid invalid connection strings when special characters are present
  secret_string = format(
    "postgresql://%s:%s@%s:5432/convofi",
    urlencode(local.db_creds["username"]),
    urlencode(local.db_creds["password"]),
    module.db.db_instance_address,
  )
}
