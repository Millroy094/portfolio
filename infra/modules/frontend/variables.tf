variable "aws_region" {
  type = string
}

variable "environment" {
  type = string
}

variable "lambda_memory_mb" {
  type    = number
  default = 512
}

variable "lambda_timeout_seconds" {
  type    = number
  default = 30
}

variable "domain" {
  type    = string
  default = "localhost:3000"
}
