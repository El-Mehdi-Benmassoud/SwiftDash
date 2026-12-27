resource "aws_lb" "this" {
  name               = "swiftdash-alb-${var.environment}"
  internal           = false
  load_balancer_type = "application"
  subnets            = var.subnet_ids
  security_groups    = [aws_security_group.this.id]

  enable_deletion_protection = false
}

resource "aws_security_group" "this" {
  name_prefix = "swiftdash-alb-sg-${var.environment}-"
  vpc_id      = var.vpc_id

  ingress {
    from_port   = 80
    to_port     = 80
    protocol    = "tcp"
    cidr_blocks = ["0.0.0.0/0"]
  }

  egress {
    from_port   = 0
    to_port     = 0
    protocol    = "-1"
    cidr_blocks = ["0.0.0.0/0"]
  }
}

output "dns_name" {
  value = aws_lb.this.dns_name
}
