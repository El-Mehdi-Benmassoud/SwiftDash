resource "aws_ecs_cluster" "this" {
  name = "swiftdash-ecs-cluster-${var.environment}"
}

output "cluster_id" {
  value = aws_ecs_cluster.this.id
}
