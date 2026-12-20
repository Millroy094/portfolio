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

  depends_on = [module.backend]
}

module "cdn" {
  source = "../modules/cdn"

  aws_region                = var.aws_region
  environment               = var.environment
  s3_bucket_id              = module.frontend.s3_bucket
  s3_bucket_arn             = module.frontend.s3_bucket_arn
  s3_bucket_regional_domain = module.frontend.s3_bucket_regional_domain
  frontend_lambda_domain    = replace(module.frontend.lambda_invoke_arn, "/^arn:aws:apigateway:[^:]+:lambda:path\\/2015-03-31\\/functions\\/([^\\/]+)\\/.*/", "$1")
  backend_lambda_domain     = replace(module.backend.lambda_invoke_arn, "/^arn:aws:apigateway:[^:]+:lambda:path\\/2015-03-31\\/functions\\/([^\\/]+)\\/.*/", "$1")

  depends_on = [module.frontend, module.backend]
}
