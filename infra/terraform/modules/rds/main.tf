resource "aws_db_instance" "this" {
  identifier             = "swiftdash-rds-${var.environment}"
  engine                 = "postgres"
  engine_version         = "15.3"
  instance_class         = "db.t3.micro"
  allocated_storage      = 20
  username               = "swiftdash"
  password               = var.db_password
  db_name                = "swiftdash"
  vpc_security_group_ids = [aws_security_group.this.id]
  db_subnet_group_name   = aws_db_subnet_group.this.name

  skip_final_snapshot = true
}

resource "aws_security_group" "this" {
  name_prefix = "swiftdash-rds-sg-${var.environment}-"
  vpc_id      = var.vpc_id
}

resource "aws_db_subnet_group" "this" {
  name       = "swiftdash-rds-subnet-group-${var.environment}"
  subnet_ids = var.subnet_ids
}

output "endpoint" {
  value = aws_db_instance.this.endpoint
}
