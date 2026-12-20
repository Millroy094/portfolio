variable "aws_region" {
  type = string
}

variable "environment" {
  type = string
}

variable "s3_bucket_id" {
  type        = string
  description = "S3 bucket ID for assets"
}

variable "s3_bucket_arn" {
  type        = string
  description = "S3 bucket ARN for assets"
}

variable "s3_bucket_regional_domain" {
  type        = string
  description = "S3 bucket regional domain name"
}

variable "frontend_lambda_domain" {
  type        = string
  description = "Frontend Lambda domain/endpoint"
}

variable "backend_lambda_domain" {
  type        = string
  description = "Backend Lambda domain/endpoint"
}
