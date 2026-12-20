variable "name_prefix" {
  type = string
}

variable "source_dir" {
  type        = string
  description = "Directory containing the bundled backend (index.mjs)"
}

variable "memory_mb" {
  type    = number
  default = 512
}

variable "timeout_seconds" {
  type    = number
  default = 15
}

variable "profile_table_name" {
  type = string
}

variable "profile_table_arn" {
  type = string
}

variable "uploads_bucket_name" {
  type = string
}

variable "uploads_bucket_arn" {
  type = string
}

variable "cognito_user_pool_id" {
  type    = string
  default = ""
}

variable "cognito_client_id" {
  type    = string
  default = ""
}
