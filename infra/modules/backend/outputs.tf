output "lambda_arn" {
  value = aws_lambda_function.this.arn
}

output "lambda_invoke_arn" {
  value       = aws_lambda_function.this.invoke_arn
  description = "Backend Lambda invoke ARN"
}

output "lambda_name" {
  value = aws_lambda_function.this.function_name
}

output "iam_role_arn" {
  value = aws_iam_role.lambda_role.arn
}
