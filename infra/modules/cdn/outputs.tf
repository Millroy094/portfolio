output "cloudfront_domain" {
  value = aws_cloudfront_distribution.this.domain_name
}

output "cloudfront_id" {
  value = aws_cloudfront_distribution.this.id
}

output "certificate_validation_records" {
  description = "Add these CNAME records at your DNS provider to validate the certificate"
  value = var.domain == "" ? [] : [
    for o in aws_acm_certificate.site[0].domain_validation_options : {
      name  = o.resource_record_name
      type  = o.resource_record_type
      value = o.resource_record_value
    }
  ]
}

output "certificate_status" {
  value = var.domain == "" ? null : aws_acm_certificate.site[0].status
}
