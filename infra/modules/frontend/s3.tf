resource "aws_s3_bucket" "site" {
  bucket_prefix = "${var.name_prefix}-site-"
  force_destroy = true
}

resource "aws_s3_bucket_public_access_block" "site" {
  bucket = aws_s3_bucket.site.id

  block_public_acls       = true
  block_public_policy     = true
  ignore_public_acls      = true
  restrict_public_buckets = true
}

resource "aws_s3_object" "assets" {
  for_each = local.asset_files

  bucket        = aws_s3_bucket.site.id
  key           = "_assets/${each.value}"
  source        = "${local.assets_dir}/${each.value}"
  etag          = filemd5("${local.assets_dir}/${each.value}")
  content_type  = lookup(local.content_types, reverse(split(".", each.value))[0], "application/octet-stream")
  cache_control = startswith(each.value, "_next/static/") ? "public,max-age=31536000,immutable" : "public,max-age=0,s-maxage=31536000,must-revalidate"
}

resource "aws_s3_object" "cache" {
  for_each = local.cache_files

  bucket = aws_s3_bucket.site.id
  key    = "_cache/${each.value}"
  source = "${local.cache_dir}/${each.value}"
  etag   = filemd5("${local.cache_dir}/${each.value}")
}
