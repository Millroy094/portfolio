locals {
  assets_dir = "${var.open_next_dir}/assets"
  cache_dir  = "${var.open_next_dir}/cache"

  content_types = {
    css   = "text/css"
    html  = "text/html"
    ico   = "image/x-icon"
    jpeg  = "image/jpeg"
    jpg   = "image/jpeg"
    js    = "application/javascript"
    json  = "application/json"
    map   = "application/json"
    png   = "image/png"
    rsc   = "text/x-component"
    svg   = "image/svg+xml"
    txt   = "text/plain"
    webp  = "image/webp"
    woff  = "font/woff"
    woff2 = "font/woff2"
    xml   = "application/xml"
  }

  asset_files = fileset(local.assets_dir, "**")
  cache_files = fileset(local.cache_dir, "**")
}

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

  bucket       = aws_s3_bucket.site.id
  key          = "_assets/${each.value}"
  source       = "${local.assets_dir}/${each.value}"
  etag         = filemd5("${local.assets_dir}/${each.value}")
  content_type = lookup(local.content_types, reverse(split(".", each.value))[0], "application/octet-stream")
  # Hashed build output can be cached forever; everything else must revalidate.
  cache_control = startswith(each.value, "_next/static/") ? "public,max-age=31536000,immutable" : "public,max-age=0,s-maxage=31536000,must-revalidate"
}

resource "aws_s3_object" "cache" {
  for_each = local.cache_files

  bucket = aws_s3_bucket.site.id
  key    = "_cache/${each.value}"
  source = "${local.cache_dir}/${each.value}"
  etag   = filemd5("${local.cache_dir}/${each.value}")
}

data "aws_iam_policy_document" "assume_lambda" {
  statement {
    actions = ["sts:AssumeRole"]
    principals {
      type        = "Service"
      identifiers = ["lambda.amazonaws.com"]
    }
  }
}

# --- Server function -------------------------------------------------------

data "archive_file" "server" {
  type        = "zip"
  source_dir  = "${var.open_next_dir}/server-functions/default"
  output_path = "${path.root}/.build/frontend-server.zip"
}

resource "aws_iam_role" "server" {
  name               = "${var.name_prefix}-web-server"
  assume_role_policy = data.aws_iam_policy_document.assume_lambda.json
}

resource "aws_iam_role_policy_attachment" "server_logs" {
  role       = aws_iam_role.server.name
  policy_arn = "arn:aws:iam::aws:policy/service-role/AWSLambdaBasicExecutionRole"
}

data "aws_iam_policy_document" "server" {
  statement {
    actions   = ["s3:GetObject", "s3:PutObject", "s3:DeleteObject"]
    resources = ["${aws_s3_bucket.site.arn}/_cache/*"]
  }
}

resource "aws_iam_role_policy" "server" {
  name   = "incremental-cache"
  role   = aws_iam_role.server.id
  policy = data.aws_iam_policy_document.server.json
}

resource "aws_cloudwatch_log_group" "server" {
  name              = "/aws/lambda/${var.name_prefix}-web-server"
  retention_in_days = 30
}

resource "aws_lambda_function" "server" {
  function_name    = "${var.name_prefix}-web-server"
  role             = aws_iam_role.server.arn
  filename         = data.archive_file.server.output_path
  source_code_hash = data.archive_file.server.output_base64sha256
  handler          = "index.handler"
  runtime          = "nodejs24.x"
  architectures    = ["arm64"]
  memory_size      = var.server_memory_mb
  timeout          = var.server_timeout_seconds

  environment {
    variables = merge(var.app_environment, {
      CACHE_BUCKET_NAME       = aws_s3_bucket.site.id
      CACHE_BUCKET_KEY_PREFIX = "_cache"
      CACHE_BUCKET_REGION     = var.aws_region
    })
  }

  depends_on = [aws_iam_role_policy_attachment.server_logs, aws_cloudwatch_log_group.server, aws_s3_object.cache]
}

resource "aws_lambda_function_url" "server" {
  function_name      = aws_lambda_function.server.function_name
  authorization_type = "NONE"
}

# --- Image optimization function -------------------------------------------

data "archive_file" "image" {
  type        = "zip"
  source_dir  = "${var.open_next_dir}/image-optimization-function"
  output_path = "${path.root}/.build/frontend-image.zip"
}

resource "aws_iam_role" "image" {
  name               = "${var.name_prefix}-web-image"
  assume_role_policy = data.aws_iam_policy_document.assume_lambda.json
}

resource "aws_iam_role_policy_attachment" "image_logs" {
  role       = aws_iam_role.image.name
  policy_arn = "arn:aws:iam::aws:policy/service-role/AWSLambdaBasicExecutionRole"
}

data "aws_iam_policy_document" "image" {
  statement {
    actions   = ["s3:GetObject"]
    resources = ["${aws_s3_bucket.site.arn}/_assets/*"]
  }
}

resource "aws_iam_role_policy" "image" {
  name   = "read-assets"
  role   = aws_iam_role.image.id
  policy = data.aws_iam_policy_document.image.json
}

resource "aws_cloudwatch_log_group" "image" {
  name              = "/aws/lambda/${var.name_prefix}-web-image"
  retention_in_days = 30
}

resource "aws_lambda_function" "image" {
  function_name    = "${var.name_prefix}-web-image"
  role             = aws_iam_role.image.arn
  filename         = data.archive_file.image.output_path
  source_code_hash = data.archive_file.image.output_base64sha256
  handler          = "index.handler"
  runtime          = "nodejs24.x"
  architectures    = ["arm64"]
  memory_size      = 1536
  timeout          = 25

  environment {
    variables = {
      BUCKET_NAME       = aws_s3_bucket.site.id
      BUCKET_KEY_PREFIX = "_assets"
    }
  }

  depends_on = [aws_iam_role_policy_attachment.image_logs, aws_cloudwatch_log_group.image]
}

resource "aws_lambda_function_url" "image" {
  function_name      = aws_lambda_function.image.function_name
  authorization_type = "NONE"
}
