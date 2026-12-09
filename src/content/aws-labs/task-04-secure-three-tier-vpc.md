---
task: 4
title: Secure three-tier VPC architecture
summary: An application must be reachable from the internet while its application servers and database stay out of direct internet reach. This lab includes an audit of what I actually built.
area: VPC · Private subnets · RDS
date: 2026-12-05
status: verified
diagram: aws-lab-three-tier
concepts: [Network segmentation, Security group referencing, Multi-AZ design, Infrastructure auditing]
services:
  - name: Amazon VPC
    role: Private network boundary for all three tiers.
  - name: Public subnets + internet gateway
    role: Host the internet-facing load balancer.
  - name: Private subnets + route tables
    role: Host the application and database with no route from the internet.
  - name: Application Load Balancer
    role: The only public entry point.
  - name: EC2 in an Auto Scaling group
    role: Application tier in private subnets.
  - name: Amazon RDS
    role: Managed database in private subnets.
  - name: Security groups
    role: Chain the tiers — ALB → app → database — by referencing each other.
troubleshooting:
  - title: Load balancer used the wrong security group, targets failing health checks
    status: verified
    symptoms: The target group health checks were failing and the application was not reachable through the load balancer.
    investigation:
      - Audited the load balancer's attached security group.
      - Compared the app tier's inbound rules with the load balancer's security group.
      - Reviewed the target group health check settings.
    rootCause: The load balancer was associated with an incorrect security group, so the application tier's rules did not match the traffic it received.
    resolution: Attached the correct security group to the load balancer and allowed application traffic only from that security group.
    validation: Targets reported healthy after the change.
    prevention:
      - Name security groups by tier (alb-sg, app-sg, db-sg) and reference them by ID.
    skills: [Security group design, Health checks, Root cause analysis]
  - title: Multi-AZ gaps found in the architecture audit
    status: verified
    symptoms: The design was meant to survive the loss of an Availability Zone, but the audit showed the app tier would not.
    investigation:
      - Listed subnets per Availability Zone and tier.
      - Checked which subnets the Auto Scaling group used.
      - Checked VPC DNS settings, the RDS deployment option and storage, and Elastic IP allocations.
    rootCause: A private application subnet was missing in the second Availability Zone, so the Auto Scaling group ran in one zone only. VPC DNS hostnames were disabled, RDS was Single-AZ (a deliberate lab choice), RDS storage needed a cost review, and Elastic IP allocations needed checking.
    resolution: Added a private app subnet in the second zone and included it in the Auto Scaling group, enabled DNS hostnames, reviewed RDS storage, and released unused Elastic IPs. RDS stayed Single-AZ on purpose to keep lab cost down.
    validation: Instances ran in both Availability Zones after the change.
    prevention:
      - Draw the subnet-per-AZ matrix before building, and audit against it afterwards.
    skills: [Infrastructure auditing, High-availability design, Cost awareness]
checks:
  - item: VPC with public and private subnets and route tables
    status: verified
  - item: Security groups chaining ALB → app → database
    status: verified
  - item: Application connected to RDS
    status: verified
  - item: Correct load balancer security group and healthy targets
    status: verified
  - item: App subnets and Auto Scaling group in two Availability Zones
    status: verified
  - item: VPC DNS hostnames enabled
    status: verified
  - item: RDS Multi-AZ
    status: proposed
  - item: Built without a NAT gateway to keep cost down
    status: explored
draft: false
---

## Overview

The classic three-tier layout: a public load balancer, private application servers and a private database. The most valuable part of this lab is the **audit** — checking what I built against what I intended, and writing down every gap honestly.

The audit found the application tier in a single Availability Zone and several configuration gaps; I fixed them and re-checked. The database stays Single-AZ on purpose for cost, so this is **not** full production-grade high availability.

## Business scenario and problem

Exposing application servers and databases directly to the internet invites attacks. The business needs public access to the application while keeping the servers and data unreachable from outside.

## Requirements

- Only the load balancer is internet-facing.
- Application servers accept traffic only from the load balancer.
- The database accepts connections only from the application servers.
- Application tier survives the loss of one Availability Zone.
- Keep lab costs low.

## Architecture decisions and trade-offs

| Decision | Why | Trade-off |
| --- | --- | --- |
| Security groups reference each other | Rules follow the tier, not IP addresses | Wrong association breaks the whole chain (as found) |
| No NAT gateway | A NAT gateway is billed per hour and per GB | Private instances cannot reach the internet for updates |
| RDS Single-AZ | Lower cost for a lab | No automatic failover |

## Console steps (how I built it)

### 1. VPC and subnets

1. **VPC → Create VPC → VPC only**, with a private CIDR block.
2. **Subnets → Create subnet**, in two Availability Zones:
   - 2 **public** subnets (load balancer)
   - **private app** subnets (EC2)
   - 2 **private DB** subnets (RDS needs two AZs in its subnet group)

### 2. Internet gateway and route tables

1. **Internet gateways → Create → Attach to VPC.**
2. **Route tables → Create** `public-rt` → route `0.0.0.0/0` → the internet gateway → associate the public subnets.
3. Private subnets keep a route table with **only the local route** — no internet route, and no NAT gateway, to save cost.

### 3. Security groups (each tier allows only the tier in front)

| Group | Inbound |
| --- | --- |
| `alb-sg` | HTTP 80 from 0.0.0.0/0 |
| `app-sg` | HTTP 80 from `alb-sg` |
| `db-sg` | Database port from `app-sg` |

### 4. Application tier

1. Launch template with `app-sg` and the Nginx User Data.
2. Target group (HTTP 80, health check `/`).
3. **Application Load Balancer**, internet-facing, in the two public subnets, with `alb-sg`.
4. **Auto Scaling group** in the private app subnets, attached to the target group.

### 5. Database

1. **RDS → Subnet groups → Create** with the two private DB subnets.
2. **RDS → Create database**, free-tier template, **Single-AZ**, **Public access: No**, security group `db-sg`.
3. Connected the application to the RDS **endpoint** on the database port.

### 6. Audit

Went through the VPC, subnets, route tables, security groups, load balancer, target group, Auto Scaling group, RDS and Elastic IPs one by one. The findings are in Troubleshooting below.

### 7. Clean up

Deleted the Auto Scaling group, load balancer, target group, RDS instance (no final snapshot for a lab), released Elastic IPs, then the VPC.

## Request lifecycle

1. A user's request reaches the load balancer through the internet gateway.
2. The load balancer forwards it to an application instance in a private subnet.
3. The application queries RDS on the database port, allowed only from the app security group.

## Security and IAM

- Public versus private subnets is decided by the route table: only public subnets route to the internet gateway.
- Security group referencing means "allow from anything in that group", so rules survive instances being replaced.

## Monitoring and observability

Target group health, RDS metrics in CloudWatch, and the audit checklist itself.

## Testing and validation

- Application connected to RDS through the private subnets.
- RDS created with public access off, reachable only from the app security group.
- Load balancer health checks passing after the security group fix.
- Application instances running in both Availability Zones.

## Cost

The NAT gateway was skipped deliberately. RDS storage and any unattached Elastic IPs were flagged for review, because idle resources still cost money.

## Lessons learned

- Network isolation comes from route tables and security groups together.
- High availability must be checked tier by tier; one single-zone tier makes the whole system single-zone.
- Auditing your own work finds problems you did not know to look for.

## Known limitations

- Single-AZ database.
- No NAT gateway, so private instances cannot download updates.

## Future production improvements

Not implemented: RDS Multi-AZ, VPC endpoints instead of a NAT gateway for AWS services, HTTPS, and AWS Config rules to catch drift automatically.
