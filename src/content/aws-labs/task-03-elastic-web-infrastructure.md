---
task: 3
title: Load-balanced, auto-scaling web infrastructure
summary: A web application must spread traffic across several EC2 instances and add or remove capacity automatically as demand changes.
area: ALB · Auto Scaling · CloudWatch
date: 2026-12-03
status: verified
diagram: aws-lab-elastic-web
concepts: [Horizontal scaling, Health checks, Elasticity, Monitoring-driven scaling]
services:
  - name: Application Load Balancer
    role: Single entry point; forwards requests only to healthy targets.
  - name: Target group
    role: Tracks instances and runs HTTP health checks.
  - name: Auto Scaling group
    role: Keeps the desired number of instances and replaces unhealthy ones.
  - name: Launch template
    role: Defines AMI, instance type, security group and User Data (from Task 02).
  - name: CloudWatch
    role: CPU metrics and the alarm that drives the scaling policy.
  - name: SNS, Lambda, S3
    role: Notifications and event handling for scaling and monitoring events.
troubleshooting:
  - title: Load balancer targets reported unhealthy
    status: verified
    symptoms: Instances were running, but the target group showed them as unhealthy and the load balancer returned errors.
    investigation:
      - Checked that Nginx was running on the instances and that User Data had completed.
      - Compared the health check path and port with what Nginx actually serves.
      - Checked the instance security group for inbound HTTP from the load balancer.
    rootCause: The health checks could not succeed with the initial setup. I worked through the three things that decide target health — the instance security group allowing the load balancer, the health check path and port, and whether User Data had finished.
    resolution: Corrected the configuration until the load balancer could reach Nginx on every instance.
    validation: The target group showed all targets healthy, and repeated requests alternated between instance IDs.
    prevention:
      - Reference the load balancer's security group in the instance's inbound rule instead of IP ranges.
      - Set a health check grace period long enough for User Data to finish.
    skills: [Network troubleshooting, Security groups, Health checks]
checks:
  - item: Launch template with Nginx User Data
    status: verified
  - item: Load balancer, listener and target group with health checks
    status: verified
  - item: Auto Scaling group across two Availability Zones
    status: verified
  - item: CPU-based scaling policy triggered by a CloudWatch alarm
    status: verified
  - item: SNS / Lambda / S3 event and notification integrations
    status: verified
draft: false
---

## Overview

This lab combines Task 02's self-configuring instances with a load balancer and an Auto Scaling group, so capacity follows demand and failed instances are replaced automatically.

## Business scenario and problem

One server is a single point of failure and has a fixed capacity. During peaks it slows down; at quiet times it wastes money. The business wants traffic spread across several instances and capacity that adjusts itself.

## Requirements

- One stable entry point for clients.
- Traffic only to healthy instances.
- Automatic replacement of failed instances.
- Scale out when CPU is high, scale in when it is low.

## Architecture decisions and trade-offs

| Decision | Why | Trade-off |
| --- | --- | --- |
| Horizontal scaling (more instances) | No downtime to add capacity; survives an instance failure | The app must be stateless |
| Application Load Balancer | Layer 7 routing and HTTP health checks | Hourly cost even when idle |
| CPU-based scaling | Simple and built in | CPU is not always the real bottleneck |
| Two Availability Zones | Survives a zone failure | Slightly more to configure |

## Console steps (how I built it)

### 1. Security groups

1. **EC2 → Security groups → Create:** `alb-sg` — inbound **HTTP 80 from 0.0.0.0/0**.
2. Create `web-sg` — inbound **HTTP 80 from `alb-sg`** (source = the security group, not an IP), SSH from My IP.

### 2. Launch template

1. **EC2 → Launch templates → Create launch template.**
2. Amazon Linux AMI, free-tier eligible type, key pair, security group `web-sg`.
3. **Advanced details → User data:** the Task 02 script, so every instance shows its own ID.

### 3. Target group

1. **EC2 → Target groups → Create target group → Instances**, HTTP 80, the default VPC.
2. **Health check path:** `/`. Created it without registering targets (the Auto Scaling group does that).

### 4. Application Load Balancer

1. **EC2 → Load balancers → Create → Application Load Balancer**, internet-facing.
2. Selected **two Availability Zones** (two public subnets) and `alb-sg`.
3. **Listener HTTP 80 → forward to** the target group.

### 5. Auto Scaling group

1. **EC2 → Auto Scaling groups → Create**, chose the launch template.
2. Same two subnets/AZs.
3. **Attach to an existing load balancer** → the target group; turned on **ELB health checks**.
4. Capacity: desired 2, minimum 1, maximum 4.
5. **Scaling policy → Target tracking → Average CPU utilisation** (CloudWatch creates the alarms).

### 6. Test

1. Waited until the target group showed both targets **healthy**.
2. Opened the load balancer's **DNS name** and refreshed — the instance ID changed between the two instances.
3. Stopped Nginx on one instance → it turned unhealthy and the Auto Scaling group replaced it.
4. Generated CPU load on the instances to watch the alarm and the scale-out in **Activity** history.

### 7. Notifications

Connected scaling and alarm notifications to **SNS**, with **Lambda** and **S3** for event handling.

### 8. Clean up

Deleted the Auto Scaling group (terminates instances), the load balancer, the target group and the launch template.

## Request lifecycle

1. The client sends a request to the load balancer's DNS name.
2. The load balancer picks a healthy target and forwards the request.
3. Nginx on that instance responds with its instance ID, which shows which instance served it.

## Security and IAM

- The instance security group should accept HTTP only from the load balancer's security group.
- Services that call each other (for example CloudWatch to SNS, or SNS to Lambda) need explicit permissions.

## Monitoring and observability

CloudWatch CPU metrics drive the alarm; target group health shows instance health; Auto Scaling activity history shows launches and terminations.

## Testing and validation

- Repeated requests to the load balancer showed different instance IDs.
- Stopping Nginx on an instance made it unhealthy and the group replaced it.
- CPU load triggered the alarm and a scale-out.

## Cost

A load balancer is billed per hour even with no traffic, and every running instance adds cost. Set the group's minimum to the lowest useful value and delete the load balancer after the lab.

## Lessons learned

- Horizontal versus vertical scaling, and why stateless apps make horizontal scaling easy.
- Health checks are what make automatic replacement possible.
- Elasticity needs a trustworthy metric to act on.
- Event-driven integrations (SNS, Lambda) versus direct service calls.

## Known limitations

- HTTP only.
- CPU is the only scaling signal.

## Future production improvements

Not implemented: HTTPS on the load balancer, request-count or target-tracking scaling, and alarms on 5xx errors and unhealthy host count.
