terraform {
  required_version = ">= 1.9"

  cloud {
    organization = "millroyfernandes"

    workspaces {
      name = "portfolio"
    }
  }

  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = "~> 6.0"
    }
  }
}

provider "aws" {
  region = var.aws_region

  default_tags {
    tags = {
      Project     = "portfolio"
      Environment = var.environment
      ManagedBy   = "terraform"
    }
  }
}
