terraform {
  backend "s3" {
    bucket         = "convofi-tf-state-dev"
    key            = "dev/network/terraform.tfstate"
    region         = "us-east-1"
    dynamodb_table = "convofi-tf-locks-dev"
    encrypt        = true
  }
}

