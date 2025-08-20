resource "aws_wafv2_web_acl" "api" {
  name        = "${local.name_prefix}-waf"
  description = "WAF for API ALB"
  scope       = "REGIONAL"

  default_action {
    allow {}
  }

  visibility_config {
    cloudwatch_metrics_enabled = true
    metric_name                = "${local.name_prefix}-waf"
    sampled_requests_enabled   = true
  }

  rule {
    name     = "AWS-AWSManagedRulesCommonRuleSet"
    priority = 1
    override_action {
      none {}
    }
    statement {
      managed_rule_group_statement {
        name        = "AWSManagedRulesCommonRuleSet"
        vendor_name = "AWS"
      }
    }
    visibility_config {
      cloudwatch_metrics_enabled = true
      metric_name                = "CommonRuleSet"
      sampled_requests_enabled   = true
    }
  }
}

# Look up the ALB created in the network layer by its deterministic name
locals {
  alb_name = replace("${local.name_prefix}-alb", "_", "-")
}

data "aws_lb" "network" {
  name = local.alb_name
}

resource "aws_wafv2_web_acl_association" "api" {
  resource_arn = data.aws_lb.network.arn
  web_acl_arn  = aws_wafv2_web_acl.api.arn
}


