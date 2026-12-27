resource "aws_elasticache_replication_group" "this" {
  replication_group_id       = "swiftdash-redis-${var.environment}"
  description                = "SwiftDash Redis cache"
  node_type                  = "cache.t3.micro"
  num_cache_clusters         = 2
  automatic_failover_enabled = true
  subnet_group_name          = aws_elasticache_subnet_group.this.name
  security_group_ids         = [aws_security_group.this.id]
}

resource "aws_security_group" "this" {
  name_prefix = "swiftdash-redis-sg-${var.environment}-"
  vpc_id      = var.vpc_id
}

resource "aws_elasticache_subnet_group" "this" {
  name        = "swiftdash-redis-subnet-group-${var.environment}"
  description = "Subnet group for SwiftDash Redis"
  subnet_ids  = var.subnet_ids
}

output "primary_endpoint_address" {
  value = aws_elasticache_replication_group.this.primary_endpoint_address
}
