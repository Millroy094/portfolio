mock_provider "aws" {}

variables {
  name_prefix        = "portfolio-test"
  domain_prefix      = "portfolio-test"
  site_urls          = ["https://example.test"]
  oidc_provider_name = "Auth"
}

run "cognito_login_without_oidc" {
  command = plan

  assert {
    condition     = length(aws_cognito_identity_provider.oidc) == 0
    error_message = "No external identity provider should be created without OIDC settings."
  }

  assert {
    condition     = length(aws_cognito_user_pool_client.web.supported_identity_providers) == 1 && contains(aws_cognito_user_pool_client.web.supported_identity_providers, "COGNITO")
    error_message = "The app client should use Cognito's own login."
  }

  assert {
    condition     = output.identity_provider_name == "COGNITO" && output.oidc_redirect_uri == null
    error_message = "Only Cognito login should be advertised."
  }
}

run "external_oidc_login" {
  command = plan

  variables {
    oidc_issuer_url    = "https://idp.example.test"
    oidc_client_id     = "test-client"
    oidc_client_secret = "test-secret"
  }

  assert {
    condition     = length(aws_cognito_identity_provider.oidc) == 1
    error_message = "A complete OIDC configuration should create the external provider."
  }

  assert {
    condition     = length(aws_cognito_user_pool_client.web.supported_identity_providers) == 1 && contains(aws_cognito_user_pool_client.web.supported_identity_providers, "Auth")
    error_message = "The app client should keep using the external provider."
  }

  assert {
    condition     = output.identity_provider_name == "Auth" && output.oidc_redirect_uri != null
    error_message = "External OIDC login should be advertised."
  }
}

run "partial_oidc_configuration_fails" {
  command = plan

  variables {
    oidc_issuer_url = "https://idp.example.test"
  }

  expect_failures = [var.oidc_issuer_url]
}
