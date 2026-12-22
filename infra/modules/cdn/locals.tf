locals {
  site_host        = "www.${var.domain}"
  use_custom_alias = var.domain != "" && var.custom_domain_enabled
  server_origin_id = "server"
  image_origin_id  = "image"
  s3_origin_id     = "assets"
  function_host    = { for k, url in { server = var.server_function_url, image = var.image_function_url } : k => trimsuffix(trimprefix(url, "https://"), "/") }

  s3_patterns = [for b in var.open_next_behaviors : b.pattern if b.origin == "s3"]
}
