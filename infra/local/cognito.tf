resource "aws_cognito_user_pool" "local" {
  name = "portfolio-local-users"

  admin_create_user_config {
    allow_admin_create_user_only = true
  }

  username_attributes = ["email"]
}

resource "aws_cognito_user_pool_client" "local" {
  name                                 = "portfolio-local-web"
  user_pool_id                         = aws_cognito_user_pool.local.id
  generate_secret                      = false
  allowed_oauth_flows_user_pool_client = true
  allowed_oauth_flows                  = ["code"]
  allowed_oauth_scopes                 = ["openid", "email", "profile"]
  supported_identity_providers         = ["COGNITO"]
  callback_urls                        = ["http://localhost:3000/auth/callback"]
  logout_urls                          = ["http://localhost:3000/login"]
  explicit_auth_flows                  = ["ALLOW_REFRESH_TOKEN_AUTH"]
}
