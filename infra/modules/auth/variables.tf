variable "name_prefix" {
  type = string
}

variable "domain_prefix" {
  type        = string
  description = "Globally unique prefix for the Cognito hosted domain (<prefix>.auth.<region>.amazoncognito.com)"
}

variable "site_urls" {
  type        = list(string)
  description = "Origins (no trailing slash) allowed as OAuth callback/logout targets"
}

variable "oidc_provider_name" {
  type = string
}

variable "oidc_issuer_url" {
  type    = string
  default = ""

  validation {
    condition = (
      var.oidc_issuer_url == "" &&
      var.oidc_client_id == "" &&
      var.oidc_client_secret == ""
      ) || (
      var.oidc_issuer_url != "" &&
      var.oidc_client_id != "" &&
      var.oidc_client_secret != ""
    )
    error_message = "Set all three OIDC settings (issuer URL, client ID, client secret), or leave all three empty for Cognito login."
  }
}

variable "oidc_client_id" {
  type      = string
  sensitive = true
  default   = ""
}

variable "oidc_client_secret" {
  type      = string
  sensitive = true
  default   = ""
}
