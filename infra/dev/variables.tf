variable "aws_region" {
  description = "AWS region"
  type        = string
default     = "us-west-1"
}

variable "environment" {
  description = "Environment name"
  type        = string
  default     = "dev"
}

variable "project" {
  description = "Project/organization name prefix"
  type        = string
  default     = "convofi"
}

variable "root_domain" {
  description = "Root DNS domain (e.g., convofi.com). If empty, DNS/ACM resources are skipped."
  type        = string
  default     = "convofi.com"
}

variable "hosted_zone_id" {
  description = "Existing Route53 hosted zone ID for root domain. Required if root_domain is set."
  type        = string
  default     = "Z07798423D9IOXC1UTN7H"
}

variable "api_subdomain" {
  description = "Subdomain for API ALB (e.g., api)."
  type        = string
  default     = "api"
}

variable "github_org" {
  description = "GitHub organization for OIDC deploy role (optional)"
  type        = string
  default     = "Convofi"
}

variable "github_repo" {
  description = "GitHub repository for OIDC deploy role (optional)"
  type        = string
  default     = "convofi-backend"
}

variable "db_instance_class" {
  description = "RDS instance class"
  type        = string
  default     = "db.t4g.small"
}

variable "db_allocated_storage" {
  description = "RDS storage in GB"
  type        = number
  default     = 50
}

variable "enable_redis" {
  description = "Whether to provision ElastiCache Redis"
  type        = bool
  default     = true
}

variable "manage_network" {
  description = "Whether this stack manages the VPC and subnets. If false, provide overrides."
  type        = bool
  default     = true
}

variable "vpc_id_override" {
  description = "When manage_network=false, the existing VPC ID to use"
  type        = string
  default     = ""
}

variable "private_subnet_ids_override" {
  description = "When manage_network=false, existing private subnet IDs to use"
  type        = list(string)
  default     = []
}

variable "public_subnet_ids_override" {
  description = "When manage_network=false, existing public subnet IDs to use"
  type        = list(string)
  default     = []
}

variable "frontend_origin" {
  description = "Comma-separated list of allowed frontend origins for CORS (e.g., https://app.convofi.com)"
  type        = string
  default     = "*"
}

variable "cognito_issuer" {
  description = "Cognito User Pool issuer URL (https://cognito-idp.<region>.amazonaws.com/<userPoolId>)"
  type        = string
  default     = ""
}

variable "image_tag" {
  description = "Container image tag to deploy (default: latest)"
  type        = string
  default     = "latest"
}

variable "db_job_image" {
  description = "Full image URI for the db-migrate-seed job (e.g., 9714227....dkr.ecr.us-west-1.amazonaws.com/convofi/dev/db-job:seed-<tag>)"
  type        = string
  default     = ""
}

