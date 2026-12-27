resource "aws_secretsmanager_secret" "this" {
  name        = "swiftdash-${var.environment}"
  description = "SwiftDash secrets for ${var.environment}"
}

output "secret_arn" {
  value = aws_secretsmanager_secret.this.arn
}
