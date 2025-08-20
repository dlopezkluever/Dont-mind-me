provider "aws" { region = var.aws_region }

locals { name_prefix = "${var.project}-${var.environment}" }

module "network" {
  source              = "terraform-aws-modules/vpc/aws"
  version             = "5.5.3"

  name                = "${local.name_prefix}-vpc"
  cidr                = "10.10.0.0/16"
  azs                 = ["${var.aws_region}a", "${var.aws_region}c"]
  private_subnets     = ["10.10.1.0/24", "10.10.2.0/24"]
  public_subnets      = ["10.10.101.0/24", "10.10.102.0/24"]
  enable_nat_gateway  = true
  single_nat_gateway  = true
  enable_dns_hostnames = true
}

# ALB security group
resource "aws_security_group" "alb" {
  name        = "${local.name_prefix}-alb-sg"
  description = "Allow HTTP/HTTPS inbound"
  vpc_id      = module.network.vpc_id
}

resource "aws_security_group_rule" "alb_ingress_http" {
  type              = "ingress"
  from_port         = 80
  to_port           = 80
  protocol          = "tcp"
  cidr_blocks       = ["0.0.0.0/0"]
  security_group_id = aws_security_group.alb.id
}

resource "aws_security_group_rule" "alb_ingress_https" {
  type              = "ingress"
  from_port         = 443
  to_port           = 443
  protocol          = "tcp"
  cidr_blocks       = ["0.0.0.0/0"]
  security_group_id = aws_security_group.alb.id
}

resource "aws_security_group_rule" "alb_egress_all" {
  type              = "egress"
  from_port         = 0
  to_port           = 0
  protocol          = "-1"
  cidr_blocks       = ["0.0.0.0/0"]
  security_group_id = aws_security_group.alb.id
}

# ALB and target groups
resource "aws_lb" "this" {
  name               = replace("${local.name_prefix}-alb", "_", "-")
  internal           = false
  load_balancer_type = "application"
  security_groups    = [aws_security_group.alb.id]
  subnets            = module.network.public_subnets
}

resource "aws_lb_target_group" "api" {
  lifecycle { create_before_destroy = true }
  name_prefix = "api-"
  port        = 3000
  protocol    = "HTTP"
  vpc_id      = module.network.vpc_id
  target_type = "ip"
  health_check {
    enabled             = true
    interval            = 30
    path                = "/v1/health"
    healthy_threshold   = 3
    unhealthy_threshold = 3
    timeout             = 5
    matcher             = "200"
  }
}

# Consolidated webhooks into API service: route /v1/webhooks/* to API target group
resource "aws_lb_listener_rule" "webhooks_path" {
  listener_arn = aws_lb_listener.https.arn
  priority     = 20
  condition {
    path_pattern {
      values = ["/v1/webhooks/*"]
    }
  }
  action {
    type             = "forward"
    target_group_arn = aws_lb_target_group.api.arn
  }
}

resource "aws_acm_certificate" "api" {
  domain_name       = "${var.api_subdomain}.${var.root_domain}"
  validation_method = "DNS"
}

locals {
  api_cert_records = {
    for dvo in aws_acm_certificate.api.domain_validation_options :
    dvo.domain_name => {
      name  = dvo.resource_record_name
      type  = dvo.resource_record_type
      value = dvo.resource_record_value
    }
  }
}

resource "aws_route53_record" "api_cert_validation" {
  for_each       = local.api_cert_records
  zone_id        = var.hosted_zone_id
  name           = each.value.name
  type           = each.value.type
  records        = [each.value.value]
  ttl            = 60
  allow_overwrite = true
}

resource "aws_acm_certificate_validation" "api" {
  certificate_arn         = aws_acm_certificate.api.arn
  validation_record_fqdns = [for r in aws_route53_record.api_cert_validation : r.fqdn]
}

resource "aws_lb_listener" "https" {
  load_balancer_arn = aws_lb.this.arn
  port              = 443
  protocol          = "HTTPS"
  ssl_policy        = "ELBSecurityPolicy-TLS13-1-2-2021-06"
  certificate_arn   = aws_acm_certificate_validation.api.certificate_arn
  default_action {
    type = "fixed-response"
    fixed_response {
      content_type = "application/json"
      message_body = "{\"status\":\"ok\"}"
      status_code  = "200"
    }
  }
}

resource "aws_lb_listener_rule" "api_path" {
  listener_arn = aws_lb_listener.https.arn
  priority     = 10
  condition {
    path_pattern {
      values = ["/v1/*"]
    }
  }
  action {
    type             = "forward"
    target_group_arn = aws_lb_target_group.api.arn
  }
}


resource "aws_route53_record" "api_alias" {
  zone_id         = var.hosted_zone_id
  name            = "${var.api_subdomain}.${var.root_domain}"
  type            = "A"
  allow_overwrite = true
  alias {
    name                   = aws_lb.this.dns_name
    zone_id                = aws_lb.this.zone_id
    evaluate_target_health = true
  }
}

output "vpc_id" { value = module.network.vpc_id }
output "private_subnets" { value = module.network.private_subnets }
output "public_subnets" { value = module.network.public_subnets }
output "alb_sg_id" { value = aws_security_group.alb.id }
output "api_tg_arn" { value = aws_lb_target_group.api.arn }
output "alb_dns" { value = aws_lb.this.dns_name }

