resource "aws_iam_role" "lambda_role" {
  name = "portfolio-graphql-lambda-role"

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
  name = "portfolio-graphql-lambda-policy"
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
          "dynamodb:GetItem",
          "dynamodb:PutItem",
          "dynamodb:UpdateItem",
          "dynamodb:DeleteItem",
          "dynamodb:Query",
          "dynamodb:Scan"
        ]
        Resource = "arn:aws:dynamodb:${var.aws_region}:${data.aws_caller_identity.current.account_id}:table/portfolio-*"
      },
      {
        Effect = "Allow"
        Action = [
          "s3:GetObject",
          "s3:PutObject",
          "s3:DeleteObject"
        ]
        Resource = "arn:aws:s3:::portfolio-*/*"
      }
    ]
  })
}

resource "aws_lambda_layer_version" "dependencies" {
  filename   = "backend_layer.zip"
  layer_name = "portfolio-backend-dependencies"
  
  source_code_hash = data.archive_file.layer.output_base64sha256

  compatible_runtimes = ["nodejs20.x"]
}

resource "aws_lambda_function" "this" {
  filename      = "backend_lambda.zip"
  function_name = "portfolio-backend"
  role          = aws_iam_role.lambda_role.arn
  handler       = "index.handler"
  runtime       = "nodejs20.x"
  memory_size   = var.lambda_memory_mb
  timeout       = var.lambda_timeout_seconds
  architectures = ["arm64"]

  layers = [aws_lambda_layer_version.dependencies.arn]

  environment {
    variables = {
      AWS_REGION = var.aws_region
      NODE_ENV   = "production"
    }
  }

  source_code_hash = data.archive_file.lambda.output_base64sha256

  depends_on = [aws_iam_role_policy.lambda_policy]
}

data "archive_file" "lambda" {
  type        = "zip"
  source_dir  = "../../backend/dist"
  output_path = "backend_lambda.zip"
}

data "archive_file" "layer" {
  type        = "zip"
  source_dir  = "../../backend/layer/nodejs"
  output_path = "backend_layer.zip"
}

data "aws_caller_identity" "current" {}
