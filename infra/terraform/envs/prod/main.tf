# SwiftDash infrastructure — production environment
# Stage-appropriate sizing (documented as defaults; module variables are
# limited to vpc_id/subnet_ids/environment/db_password by the T013 modules):
#   instance_size  = "t3.large"
#   desired_count  = 4
#   rds_instance_class = "db.r5.large"
#   elasticache_node_type = "cache.r5.large"
#   kafka_broker_count = 6
terraform {
  required_version = ">= 1.0"
  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = "~> 5.0"
    }
  }
}

provider "aws" {
  region = var.region
}

module "vpc" {
  source               = "../../modules/vpc"
  cidr_block           = "10.2.0.0/16"
  public_subnet_cidrs  = ["10.2.1.0/24", "10.2.2.0/24", "10.2.3.0/24"]
  private_subnet_cidrs = ["10.2.4.0/24", "10.2.5.0/24", "10.2.6.0/24"]
  availability_zones   = ["us-east-1a", "us-east-1b", "us-east-1c"]
}

module "iam" {
  source = "../../modules/iam"
}

module "ecs" {
  source      = "../../modules/ecs"
  vpc_id      = module.vpc.vpc_id
  subnet_ids  = module.vpc.private_subnet_ids
  environment = "prod"
}

module "alb" {
  source     = "../../modules/alb"
  vpc_id     = module.vpc.vpc_id
  subnet_ids = module.vpc.public_subnet_ids
}

module "msk" {
  source      = "../../modules/msk"
  vpc_id      = module.vpc.vpc_id
  subnet_ids  = module.vpc.private_subnet_ids
  environment = "prod"
}

module "rds" {
  source      = "../../modules/rds"
  vpc_id      = module.vpc.vpc_id
  subnet_ids  = module.vpc.private_subnet_ids
  db_password = var.db_password
  environment = "prod"
}

module "elasticache" {
  source      = "../../modules/elasticache"
  vpc_id      = module.vpc.vpc_id
  subnet_ids  = module.vpc.private_subnet_ids
  environment = "prod"
}

module "s3-cloudfront" {
  source = "../../modules/s3-cloudfront"
}

module "secrets-manager" {
  source = "../../modules/secrets-manager"
}

variable "region" {
  description = "AWS region"
  type        = string
  default     = "us-east-1"
}

variable "db_password" {
  description = "Database password (set via environment or Secrets Manager)"
  type        = string
  sensitive   = true
}