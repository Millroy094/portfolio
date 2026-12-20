variable "name_prefix" {
  type = string
}

variable "domain" {
  type        = string
  description = "Apex domain (e.g. example.com); the site is served at www.<domain>. Empty to skip the custom domain."
  default     = ""
}

variable "custom_domain_enabled" {
  type        = bool
  description = "Attach www.<domain> to CloudFront. Enable only after the ACM validation record has been added and the certificate is ISSUED."
  default     = false
}

variable "site_bucket_name" {
  type = string
}

variable "site_bucket_arn" {
  type = string
}

variable "site_bucket_regional_domain" {
  type = string
}

variable "server_function_url" {
  type = string
}

variable "image_function_url" {
  type = string
}

variable "open_next_behaviors" {
  type        = list(object({ pattern = string, origin = string }))
  description = "The `behaviors` list from .open-next/open-next.output.json"
}
