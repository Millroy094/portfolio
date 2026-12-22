locals {
  default_tags = {
    Environment = var.environment
    Project     = var.project_name
    Author      = var.author
    ManagedBy   = var.managed_by
  }
  name_prefix   = "portfolio"
  site_url      = "https://www.${var.domain}"
  site_origins  = concat([local.site_url], var.extra_site_origins)
  open_next_dir = "${path.root}/../../frontend/.open-next"
  open_next     = jsondecode(file("${local.open_next_dir}/open-next.output.json"))
}
