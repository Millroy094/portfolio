resource "aws_s3_bucket" "assets" {
  bucket = "portfolio-nextjs-assets-${data.aws_caller_identity.current.account_id}"

  tags = {
    Name        = "Portfolio Next.js Assets"
    Environment = var.environment
  }
}

resource "aws_s3_bucket_versioning" "assets" {
  bucket = aws_s3_bucket.assets.id

  versioning_configuration {
    status = "Enabled"
  }
}

resource "aws_s3_bucket_server_side_encryption_configuration" "assets" {
  bucket = aws_s3_bucket.assets.id

  rule {
    apply_server_side_encryption_by_default {
      sse_algorithm = "AES256"
    }
  }
}

resource "aws_s3_bucket_public_access_block" "assets" {
  bucket = aws_s3_bucket.assets.id

  block_public_acls       = true
  block_public_policy     = true
  ignore_public_acls      = true
  restrict_public_buckets = true
}

resource "aws_s3_bucket_cors_configuration" "assets" {
  bucket = aws_s3_bucket.assets.id

  cors_rule {
    allowed_headers = ["*"]
    allowed_methods = ["GET", "HEAD"]
    allowed_origins = ["https://${var.domain}"]
    max_age_seconds = 3000
  }
}

resource "aws_iam_role" "lambda_role" {
  name = "portfolio-nextjs-lambda-role"

  assume_role_policy = jsonencode({
    Version = "2012-10-17"
    Statement = [
      {
        Action = "sts:AssumeRole"
        Effect = "Allow"
        Principal = {
          Service = "lambda.amazonaws.com"
        }
      }
    ]
  })
}

resource "aws_iam_role_policy" "lambda_policy" {
  name = "portfolio-nextjs-lambda-policy"
  role = aws_iam_role.lambda_role.id

  policy = jsonencode({
    Version = "2012-10-17"
    Statement = [
      {
        Effect = "Allow"
        Action = [
          "logs:CreateLogGroup",
          "logs:CreateLogStream",
          "logs:PutLogEvents"
        ]
        Resource = "arn:aws:logs:*:*:*"
      },
      {
        Effect = "Allow"
        Action = [
          "s3:GetObject",
          "s3:PutObject"
        ]
        Resource = "${aws_s3_bucket.assets.arn}/*"
      },
      {
        Effect = "Allow"
        Action = [
          "dynamodb:GetItem",
          "dynamodb:PutItem",
          "dynamodb:Query"
        ]
        Resource = "arn:aws:dynamodb:${var.aws_region}:${data.aws_caller_identity.current.account_id}:table/portfolio-nextjs-cache-*"
      },
      {
        Effect = "Allow"
        Action = "sqs:SendMessage"
        Resource = "arn:aws:sqs:${var.aws_region}:${data.aws_caller_identity.current.account_id}:portfolio-revalidation-queue*"
      }
    ]
  })
}

resource "aws_lambda_function" "this" {
  filename      = "frontend_lambda.zip"
  function_name = "portfolio-frontend"
  role          = aws_iam_role.lambda_role.arn
  handler       = "index.handler"
  runtime       = "nodejs20.x"
  memory_size   = var.lambda_memory_mb
  timeout       = var.lambda_timeout_seconds
  architectures = ["arm64"]

  environment {
    variables = {
      NEXT_PUBLIC_API_URL = "https://${var.domain}/api"
    }
  }

  source_code_hash = data.archive_file.lambda.output_base64sha256

  depends_on = [aws_iam_role_policy.lambda_policy]
}

resource "aws_dynamodb_table" "cache" {
  name           = "portfolio-nextjs-cache"
  billing_mode   = "PAY_PER_REQUEST"
  hash_key       = "key"
  range_key      = "version"

  attribute {
    name = "key"
    type = "S"
  }

  attribute {
    name = "version"
    type = "N"
  }

  ttl {
    attribute_name = "expires"
    enabled        = true
  }

  tags = {
    Name        = "NextJS ISR Cache"
    Environment = var.environment
  }
}

resource "aws_sqs_queue" "revalidation" {
  name                      = "portfolio-revalidation-queue"
  delay_seconds             = 0
  message_retention_seconds = 86400

  tags = {
    Name        = "NextJS Revalidation"
    Environment = var.environment
  }
}

data "archive_file" "lambda" {
  type        = "zip"
  source_dir  = "../../frontend/.open-next/server"
  output_path = "frontend_lambda.zip"
}

data "aws_caller_identity" "current" {}
