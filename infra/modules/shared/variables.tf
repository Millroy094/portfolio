variable "name_prefix" {
  type = string
}

variable "allowed_origins" {
  type        = list(string)
  description = "Site origins allowed to upload assets to the uploads bucket"
}
