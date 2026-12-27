resource "aws_msk_cluster" "this" {
  cluster_name           = "swiftdash-msk-${var.environment}"
  kafka_version          = "3.8.0"
  number_of_broker_nodes = 3

  broker_node_group_info {
    instance_type   = "kafka.m5.large"
    client_subnets  = var.subnet_ids
    security_groups = [aws_security_group.this.id]
  }

  encryption_info {
    encryption_in_transit {
      client_broker = "TLS"
      in_cluster    = true
    }
  }
}

resource "aws_security_group" "this" {
  name_prefix = "swiftdash-msk-sg-${var.environment}-"
  vpc_id      = var.vpc_id
}

output "cluster_arn" {
  value = aws_msk_cluster.this.arn
}
