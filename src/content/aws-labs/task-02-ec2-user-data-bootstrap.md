---
task: 2
title: Automated EC2 initialisation with User Data
summary: A company wants every new EC2 instance to install its web server and show its own instance ID automatically, with no manual setup after launch.
area: Automation · Linux · Metadata
date: 2026-12-01
status: verified
diagram: aws-lab-user-data
concepts: [Bootstrap automation, IMDSv2 tokens, systemd services, Deployment validation]
services:
  - name: EC2 User Data
    role: Carries the bash script that runs on first boot.
  - name: cloud-init
    role: Executes the User Data script and logs its output.
  - name: IMDSv2
    role: Returns the instance ID, only to requests that present a session token.
  - name: Nginx + systemd
    role: Serves the generated page; systemctl starts it now and on every boot.
troubleshooting:
  - title: User Data script did not run as expected
    status: verified
    symptoms: After launch, the instance was running but the page with the instance ID was missing or incomplete.
    investigation:
      - Read /var/log/cloud-init-output.log on the instance to see what the script actually did.
      - Checked the first line of the script for the correct shell interpreter declaration (#!/bin/bash).
      - Checked the metadata endpoint URL format in the curl commands.
      - Checked the generated HTML file and the Nginx service status.
    rootCause: A mix of script mistakes — an incorrect interpreter declaration and an incorrectly formatted metadata endpoint — stopped parts of the script from running.
    resolution: Corrected the interpreter line and the IMDSv2 endpoint URLs, then launched a fresh instance with the fixed script.
    validation: curl against the instance returned the page with its instance ID, and systemctl showed Nginx active.
    prevention:
      - Check cloud-init-output.log first whenever bootstrap fails.
      - Test the script with bash -n before pasting it into User Data.
    skills: [Linux troubleshooting, Log analysis, Bash]
checks:
  - item: Nginx installed automatically from User Data
    status: verified
  - item: Instance ID fetched with an IMDSv2 token and written into the page
    status: verified
  - item: Deployment checked with curl and systemctl
    status: verified
  - item: Enforce IMDSv2-only (disable IMDSv1) on the launch template
    status: proposed
draft: false
---

## Overview

Instead of connecting to each server and installing software by hand, the instance configures itself on first boot. This is the foundation that Auto Scaling (Task 03) depends on: new instances must be ready without human help.

## Business scenario and problem

Manual setup is slow and inconsistent, and impossible when instances are created automatically. The goal: every new instance installs Nginx and serves a page identifying itself.

## Requirements

- No manual steps after launch.
- The page shows the instance's own ID.
- Metadata is read the secure way (IMDSv2).
- Nginx starts again automatically after a reboot.

## Architecture decisions and trade-offs

| Decision | Why | Trade-off |
| --- | --- | --- |
| User Data script | Built into EC2, no extra tools | Runs only on first boot by default; long scripts slow down launch |
| IMDSv2 tokens | Protects metadata from SSRF-style attacks | One extra request per script |
| `systemctl enable --now` | Starts Nginx now and after reboots | — |

## Console steps (how I built it)

### 1. Launch with User Data

1. **EC2 → Launch instances**, Amazon Linux AMI, free-tier eligible type, key pair.
2. **Security group:** SSH (22) from My IP, HTTP (80) from anywhere.
3. **Advanced details → Metadata version:** **V2 only (token required)**.
4. **Advanced details → User data:** pasted the script below (first line must be `#!/bin/bash`).
5. **Launch instance.**

Reconstructed script — replace with your exact one:

```bash
#!/bin/bash
dnf install -y nginx
IMDS=$(curl -s -X PUT "http://169.254.169.254/latest/api/token" \
  -H "X-aws-ec2-metadata-token-ttl-seconds: 21600")
ID=$(curl -s -H "X-aws-ec2-metadata-token: $IMDS" \
  http://169.254.169.254/latest/meta-data/instance-id)
echo "<h1>Served by $ID</h1>" > /usr/share/nginx/html/index.html
systemctl enable --now nginx
```

### 2. Check that it worked

1. Waited for **2/2 status checks passed**.
2. Opened `http://<public-ip>` → the page showed the instance ID.
3. Compared it with the **Instance ID** column in the console — they matched.

### 3. When it did not work, check on the instance

```bash
sudo tail -n 50 /var/log/cloud-init-output.log   # what the script printed / failed on
systemctl status nginx                           # is Nginx active?
cat /usr/share/nginx/html/index.html             # was the page written?
curl -s localhost                                # does it serve locally?
```

### 4. Clean up

Terminated the instance.

## Event lifecycle

1. The instance boots and cloud-init runs the User Data script as root.
2. The script installs Nginx.
3. It requests an IMDSv2 session token (`PUT`), then reads the instance ID with that token.
4. It writes the ID into `index.html` and starts Nginx.

## Security and IAM

- **IMDSv1** answers any local request; **IMDSv2** requires a session token obtained with a `PUT`, which blocks many server-side request forgery attacks.
- No credentials are stored in the script.

## Monitoring and observability

`/var/log/cloud-init-output.log` is the first place to look; `systemctl status nginx` confirms the service.

## Testing and validation

- `curl http://localhost` on the instance and from my machine returned the page with the instance ID.
- `systemctl status nginx` showed the service active and enabled.

## Lessons learned

- Bootstrap automation turns a server into something you can recreate, not repair.
- Read the logs before changing the script.
- Always validate a deployment; "the instance is running" is not "the app works".

## Known limitations

- The script is not idempotent if re-run manually.
- No configuration management tool; changes need a new launch.

## Future production improvements

Not implemented: enforce IMDSv2-only on the launch template, bake a custom AMI for faster launches, and keep the script in version control.
