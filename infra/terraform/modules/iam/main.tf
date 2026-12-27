resource "aws_iam_role" "ecs_task" {
  name = "swiftdash-ecs-task-role-${var.environment}"
  assume_role_policy = jsonencode({
    Version = "2012-10-17"
    Statement = [
      {
        Effect = "Allow"
        Principal = {
          Service = "ecs-tasks.amazonaws.com"
        }
        Action = "sts:AssumeRole"
      }
    ]
  })
}

output "ecs_task_role_arn" {
  value = aws_iam_role.ecs_task.arn
}
