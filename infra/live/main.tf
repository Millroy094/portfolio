locals {
  name_prefix   = "portfolio"
  site_url      = "https://www.${var.domain}"
  site_origins  = concat([local.site_url], var.extra_site_origins)
  open_next_dir = "${path.root}/../../frontend/.open-next"
  open_next     = jsondecode(file("${local.open_next_dir}/open-next.output.json"))
}

module "shared" {
  source = "../modules/shared"

  name_prefix     = local.name_prefix
  allowed_origins = local.site_origins
}

module "auth" {
  source = "../modules/auth"

  name_prefix        = local.name_prefix
  domain_prefix      = coalesce(var.cognito_domain_prefix, "${replace(var.domain, ".", "-")}-admin")
  site_urls          = local.site_origins
  oidc_provider_name = var.oidc_provider_name
  oidc_issuer_url    = var.oidc_issuer_url
  oidc_client_id     = var.oidc_client_id
  oidc_client_secret = var.oidc_client_secret
}

module "backend" {
  source = "../modules/backend"

  name_prefix          = local.name_prefix
  source_dir           = "${path.root}/../../backend/dist"
  memory_mb            = var.backend_memory_mb
  profile_table_name   = module.shared.profile_table_name
  profile_table_arn    = module.shared.profile_table_arn
  uploads_bucket_name  = module.shared.uploads_bucket_name
  uploads_bucket_arn   = module.shared.uploads_bucket_arn
  cognito_user_pool_id = module.auth.user_pool_id
  cognito_client_id    = module.auth.client_id
}

module "frontend" {
  source = "../modules/frontend"

  name_prefix      = local.name_prefix
  aws_region       = var.aws_region
  open_next_dir    = local.open_next_dir
  server_memory_mb = var.frontend_memory_mb

  app_environment = {
    PUBLIC_URL           = local.site_url
    GRAPHQL_URL          = module.backend.graphql_url
    COGNITO_DOMAIN       = module.auth.hosted_domain_url
    COGNITO_CLIENT_ID    = module.auth.client_id
    COGNITO_USER_POOL_ID = module.auth.user_pool_id
    OIDC_PROVIDER_NAME   = module.auth.identity_provider_name
    G_TAG                = var.g_tag
  }
}

module "cdn" {
  source = "../modules/cdn"
  providers = {
    aws           = aws
    aws.us_east_1 = aws.us_east_1
  }

  name_prefix                 = local.name_prefix
  domain                      = var.domain
  custom_domain_enabled       = var.custom_domain_enabled
  site_bucket_name            = module.frontend.site_bucket_name
  site_bucket_arn             = module.frontend.site_bucket_arn
  site_bucket_regional_domain = module.frontend.site_bucket_regional_domain
  server_function_url         = module.frontend.server_function_url
  image_function_url          = module.frontend.image_function_url
  open_next_behaviors         = local.open_next.behaviors
}
