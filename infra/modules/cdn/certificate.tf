resource "aws_acm_certificate" "site" {
  count    = var.domain != "" ? 1 : 0
  provider = aws.us_east_1

  domain_name       = local.site_host
  validation_method = "DNS"

  lifecycle {
    create_before_destroy = true
  }
}
