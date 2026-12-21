variable "aws_region" {
  type    = string
  default = "eu-west-2"
}

variable "environment" {
  type    = string
  default = "prod"
}

# Tagging inputs, typically supplied by a shared Terraform Cloud variable set.
variable "project_name" {
  type        = string
  description = "Project name, used for resource tagging"
  default     = "portfolio"
}

variable "author" {
  type        = string
  description = "Author/owner of the project, used for resource tagging"
  default     = ""
}

variable "managed_by" {
  type        = string
  description = "Tool managing the infrastructure, used for resource tagging"
  default     = "Terraform"
}

variable "domain" {
  type        = string
  description = "Apex domain (e.g. example.com); the site is served at https://www.<domain>"
}

variable "g_tag" {
  type        = string
  description = "Google Analytics tag ID"
  default     = ""
}

variable "custom_domain_enabled" {
  type        = bool
  description = "Attach www.<domain> to CloudFront. Set to true once the ACM validation CNAME is in place and the certificate is ISSUED."
  default     = false
}

variable "cognito_domain_prefix" {
  type        = string
  description = "Globally unique Cognito hosted-domain prefix. Defaults to one derived from the domain."
  default     = ""
}

variable "extra_site_origins" {
  type        = list(string)
  description = "Additional origins allowed for OAuth callbacks and asset uploads (e.g. http://localhost:3000)"
  default     = []
}

variable "oidc_provider_name" {
  type    = string
  default = "Auth"
}

variable "oidc_issuer_url" {
  type        = string
  description = "Issuer URL of the external OIDC provider used for admin sign-in"
}

variable "oidc_client_id" {
  type      = string
  sensitive = true
}

variable "oidc_client_secret" {
  type      = string
  sensitive = true
}

variable "backend_memory_mb" {
  type    = number
  default = 512
}

variable "frontend_memory_mb" {
  type    = number
  default = 1024
}
