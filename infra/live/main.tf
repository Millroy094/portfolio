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
  lambda_memory_mb       = var.lambda_memory_mb
  lambda_timeout_seconds = var.lambda_timeout_seconds
  domain                 = var.domain
  backend_lambda_arn     = module.backend.lambda_arn
  enable_cloudfront      = true # Enable CloudFront for production

  depends_on = [module.backend]
}
