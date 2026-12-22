resource "aws_cloudwatch_log_group" "server" {
  name              = "/aws/lambda/${var.name_prefix}-web-server"
  retention_in_days = 30
}

resource "aws_lambda_function" "server" {
  function_name    = "${var.name_prefix}-web-server"
  role             = aws_iam_role.server.arn
  filename         = local.server_zip
  source_code_hash = filebase64sha256(local.server_zip)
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

resource "aws_cloudwatch_log_group" "image" {
  name              = "/aws/lambda/${var.name_prefix}-web-image"
  retention_in_days = 30
}

resource "aws_lambda_function" "image" {
  function_name    = "${var.name_prefix}-web-image"
  role             = aws_iam_role.image.arn
  filename         = local.image_zip
  source_code_hash = filebase64sha256(local.image_zip)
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
