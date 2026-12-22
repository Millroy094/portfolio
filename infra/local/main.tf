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
  cognito_user_pool_id = aws_cognito_user_pool.local.id
  cognito_client_id    = aws_cognito_user_pool_client.local.id
}
