terraform {
  backend "s3" {
    # Filled from bootstrap
    bucket         = "convofi-tf-state-dev"
    key            = "dev/terraform.tfstate"
    region         = "us-east-1"
    dynamodb_table = "convofi-tf-locks-dev"
    encrypt        = true
  }
}


