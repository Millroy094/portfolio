variable "name_prefix" {
  type = string
}

variable "aws_region" {
  type = string
}

variable "open_next_dir" {
  type        = string
  description = "Path to the frontend's .open-next build output"
}

variable "server_memory_mb" {
  type    = number
  default = 1024
}

variable "server_timeout_seconds" {
  type    = number
  default = 30
}

variable "app_environment" {
  type        = map(string)
  description = "Runtime environment variables for the Next.js server"
  default     = {}
}
