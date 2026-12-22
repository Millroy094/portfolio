output "user_pool_id" {
  value = aws_cognito_user_pool.this.id
}

output "client_id" {
  value = aws_cognito_user_pool_client.web.id
}

output "hosted_domain_url" {
  value = "https://${aws_cognito_user_pool_domain.this.domain}.auth.${data.aws_region.current.region}.amazoncognito.com"
}

output "identity_provider_name" {
  value = var.oidc_issuer_url == "" ? "COGNITO" : aws_cognito_identity_provider.oidc[0].provider_name
}

output "oidc_redirect_uri" {
  description = "Register this as an allowed redirect URI in the external OIDC provider"
  value       = var.oidc_issuer_url == "" ? null : "https://${aws_cognito_user_pool_domain.this.domain}.auth.${data.aws_region.current.region}.amazoncognito.com/oauth2/idpresponse"
}
