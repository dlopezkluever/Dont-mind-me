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
  description = "Root DNS domain"
  type        = string
  default     = "convofi.com"
}

variable "hosted_zone_id" {
  description = "Route53 hosted zone ID for root domain"
  type        = string
  default     = "Z07798423D9IOXC1UTN7H"
}

variable "api_subdomain" {
  description = "API subdomain"
  type        = string
  default     = "api"
}

