Terraform bootstrap (remote state)

This stack creates the S3 bucket and DynamoDB lock table used as the Terraform backend for all environments.

Prerequisites:
- AWS CLI credentials configured for the target account
- Choose globally-unique bucket names

Usage:
- Initialize and apply (uses local backend only for this bootstrap step):

```
cd convofi-backend/infra/terraform-bootstrap
terraform init
terraform apply \
  -var "aws_region=us-east-1" \
  -var "state_bucket_name=convofi-tf-state-dev-<unique>" \
  -var "lock_table_name=convofi-tf-locks-dev"
```

Outputs include the bucket and table names to reference in environment backends.


