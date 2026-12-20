terraform {
  required_version = ">= 1.9"
  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = "~> 6.0"
    }
  }
}

provider "aws" {
  region = var.aws_region

  access_key                  = "test"
  secret_key                  = "test"
  skip_credentials_validation = true
  skip_metadata_api_check     = true
  skip_requesting_account_id  = true

  endpoints {
    s3       = "http://localhost:4566"
    dynamodb = "http://localhost:4566"
    lambda   = "http://localhost:4566"
    iam      = "http://localhost:4566"
    cloudfront = "http://localhost:4566"
  }

  default_tags {
    tags = {
      Project     = "portfolio"
      Environment = var.environment
      ManagedBy   = "terraform"
      Local       = "true"
    }
  }
}

module "shared" {
  source = "../modules/shared"

  environment = var.environment
}

module "backend" {
  source = "../modules/backend"

  aws_region             = var.aws_region
  environment            = var.environment
  lambda_memory_mb       = var.lambda_memory_mb
  lambda_timeout_seconds = var.lambda_timeout_seconds
}

module "frontend" {
  source = "../modules/frontend"

  aws_region             = var.aws_region
  environment            = var.environment
  enable_cloudfront      = false # Skip CloudFront for local testing with ministack
}

