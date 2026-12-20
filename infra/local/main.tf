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
  s3_use_path_style           = true

  endpoints {
    s3       = "http://localhost:4566"
    dynamodb = "http://localhost:4566"
    lambda   = "http://localhost:4566"
    iam      = "http://localhost:4566"
    logs     = "http://localhost:4566"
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

  name_prefix     = "portfolio-local"
  allowed_origins = ["http://localhost:3000"]
}

module "backend" {
  source = "../modules/backend"

  name_prefix          = "portfolio-local"
  source_dir           = "${path.root}/../../backend/dist"
  profile_table_name   = module.shared.profile_table_name
  profile_table_arn    = module.shared.profile_table_arn
  uploads_bucket_name  = module.shared.uploads_bucket_name
  uploads_bucket_arn   = module.shared.uploads_bucket_arn
  cognito_user_pool_id = var.cognito_user_pool_id
  cognito_client_id    = var.cognito_client_id
}
