---
task: 1
title: EC2 web hosting with S3-hosted assets
summary: A company needs to host a web application on EC2 with Nginx while keeping static assets such as CSS in Amazon S3, separate from the server.
area: Compute · Storage · IAM
date: 2026-11-28
status: verified
diagram: aws-lab-ec2-s3
concepts: [Identity vs resource policies, Browser vs server requests, Block Public Access, Least privilege]
services:
  - name: Amazon EC2
    role: Runs the Linux web server.
  - name: Nginx
    role: Serves the HTML page over HTTP.
  - name: Amazon S3
    role: Stores the CSS file and other static assets.
  - name: IAM role
    role: Gives the EC2 instance (not visitors) read access to S3.
  - name: S3 bucket policy
    role: Decides whether anonymous browser requests can read objects.
  - name: Security groups
    role: Allow HTTP to the instance and SSH for administration.
troubleshooting:
  - title: CSS from a private S3 bucket did not load in the browser
    status: verified
    symptoms: The page loaded from Nginx, but the stylesheet linked from S3 failed, even though the EC2 instance had an IAM role with S3 read permission.
    investigation:
      - Confirmed the HTML itself was served correctly by Nginx on the instance.
      - Reviewed the instance IAM role and noticed it only applies to requests the server makes with its own credentials.
      - Checked the bucket's Block Public Access settings, bucket policy and object permissions.
    rootCause: The browser fetches the stylesheet itself, in a separate unauthenticated request straight to S3. The EC2 instance's IAM role is an identity-based permission for the server only, so it never applies to the browser's request. With Block Public Access on and no bucket policy allowing reads, S3 correctly refused.
    resolution: For learning, I allowed public read on the asset objects through a bucket policy and the Block Public Access settings. This is not a production pattern; see Future production improvements for the secure alternatives.
    validation: After the bucket policy change, the page reloaded with its styles applied.
    prevention:
      - Ask "who sends this request?" before choosing which policy to change.
      - Keep buckets private by default; serve public assets through a CDN with restricted bucket access.
    skills: [IAM policy evaluation, S3 access control, HTTP debugging]
checks:
  - item: EC2 instance launched and reachable over SSH (PuTTY)
    status: verified
  - item: Nginx installed and serving the HTML page
    status: verified
  - item: CSS served from S3 and applied in the browser (public-read, learning only)
    status: verified
  - item: Private bucket with CloudFront origin access control
    status: proposed
draft: false
---

## Overview

A static web page served by Nginx on an EC2 instance, with its stylesheet stored in Amazon S3. The lab looked simple, but it exposed one of the most common AWS misunderstandings: which policy applies to which request.

## Business scenario and problem

The company wants its web server and its static assets managed separately, so assets can change without redeploying the server. The question this lab answers is: **how does a visitor's browser get a file from S3, and who is allowed to authorise that?**

## Requirements

- Serve an HTML page over HTTP from an EC2 instance.
- Load the page's CSS from an S3 bucket.
- Keep administrative access (SSH) limited.
- Understand which permissions are actually needed, and grant no more than that.

## Architecture decisions and trade-offs

| Decision | Why | Trade-off |
| --- | --- | --- |
| Nginx on EC2 | Full control of the server, good for learning Linux administration | I patch and run the server myself |
| Assets in S3 | Cheap, durable storage separate from the server | The browser now talks to two different endpoints |
| Public read on assets (lab only) | The quickest way to see the browser-to-S3 request work | Public objects are a security risk outside a lab |

## Console steps (how I built it)

### 1. Launch the EC2 instance

1. **EC2 → Instances → Launch instances.**
2. Name the instance, choose an **Amazon Linux** AMI and a free-tier eligible instance type.
3. **Key pair:** create a new key pair and download it (`.ppk` for PuTTY).
4. **Network settings → Create security group:** allow **SSH (22) from My IP** and **HTTP (80) from anywhere**.
5. **Launch instance**, wait for **Running** and **2/2 status checks passed**, and copy the **Public IPv4 address**.

### 2. Connect with PuTTY

1. **Host name:** `ec2-user@<public-ip>`, port 22.
2. **Connection → SSH → Auth → Credentials:** select the `.ppk` key.
3. **Open** and accept the host key.

### 3. Install Nginx and host the page

```bash
sudo dnf update -y
sudo dnf install -y nginx
sudo systemctl enable --now nginx
sudo vi /usr/share/nginx/html/index.html   # my page, linking the CSS from S3
```

Opened `http://<public-ip>` in the browser and saw the page (without styles yet).

### 4. Create the S3 bucket and upload the CSS

1. **S3 → Create bucket**, unique name, same Region as the instance. Left **Block all public access** on.
2. **Upload** `style.css`.
3. Copied the **Object URL** and put it in the `<link rel="stylesheet">` tag of `index.html`.

### 5. Attach an IAM role to the instance

1. **IAM → Roles → Create role → AWS service → EC2.**
2. Attached a read-only S3 policy and named the role.
3. **EC2 → Instance → Actions → Security → Modify IAM role** → selected the role.

The page still loaded **without styles** — this is the problem in Troubleshooting below.

### 6. Allow the browser to read the asset (lab only)

1. **S3 → bucket → Permissions → Block public access → Edit:** unticked the settings for bucket policies.
2. **Bucket policy → Edit:** allowed `s3:GetObject` for everyone on `arn:aws:s3:::<bucket>/*` only.
3. Reloaded the page: the stylesheet loaded.

### 7. Clean up

Terminated the instance, emptied and deleted the bucket, deleted the role.

## Request lifecycle

1. The browser requests `/` from the instance; Nginx returns the HTML.
2. The browser reads the `<link>` tag and sends a **new** request directly to S3 for the CSS.
3. S3 evaluates that request as anonymous. The instance's IAM role plays no part.

## Security and IAM

- **Identity-based policy** (the IAM role) answers: what may *this principal* do?
- **Resource-based policy** (the bucket policy) answers: who may access *this bucket*?
- **Block Public Access** overrides any policy that would make objects public.
- Bucket-level actions (`s3:ListBucket`) and object-level actions (`s3:GetObject`) are granted on different resource ARNs.

## Testing and validation

- Loaded the page in a browser and in developer tools watched the separate request to S3.
- Requested the CSS URL directly to separate S3 errors from server errors.

## Cost

A single small instance and a few kilobytes in S3. Stop or terminate the instance after the lab; a running instance is the only meaningful cost.

## Lessons learned

- The browser and the server are different callers; each needs its own authorisation path.
- An IAM role on EC2 never authorises a visitor's browser.
- Bucket-level and object-level permissions are separate.

## Known limitations

- Assets were made publicly readable to complete the lab.
- HTTP only, no TLS.

## Future production improvements

These were **not implemented** in this lab:

- Keep the bucket private and serve assets through Amazon CloudFront with origin access control.
- Or serve assets through Nginx, which reads them from S3 using the instance role.
- Add HTTPS with a certificate from AWS Certificate Manager.
