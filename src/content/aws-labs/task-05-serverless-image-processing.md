---
task: 5
title: Event-driven serverless image processing
summary: A company needs uploaded images turned into thumbnails automatically, with metadata stored and administrators notified, without running any servers.
area: S3 · Lambda · Event-driven
date: 2026-12-06
status: verified
diagram: aws-lab-image-pipeline
concepts: [Event-driven architecture, Dependency packaging, Native binary compatibility, IAM troubleshooting]
services:
  - name: Amazon S3 (source)
    role: Receives original uploads and emits ObjectCreated events.
  - name: AWS Lambda (Python)
    role: Reads the image, resizes it to 300 × 300 and writes the results.
  - name: Lambda layer (Pillow)
    role: Supplies the image library, built for the Lambda runtime.
  - name: Amazon S3 (processed)
    role: Stores thumbnails in a separate bucket, so outputs never re-trigger the function.
  - name: Amazon DynamoDB
    role: Stores image metadata.
  - name: Amazon SNS
    role: Emails administrators when an image is processed.
  - name: CloudWatch Logs
    role: Function logs and errors.
troubleshooting:
  - title: "Runtime.ImportModuleError: No module named 'PIL'"
    status: verified
    symptoms: Every invocation failed immediately, before any of my code ran.
    error: |
      [ERROR] Runtime.ImportModuleError: Unable to import module 'lambda_function':
      No module named 'PIL'
    investigation:
      - Read the error in CloudWatch Logs and saw it happened at import time.
      - Confirmed that Pillow is not part of the Lambda Python runtime.
      - Looked at how external dependencies are packaged, and chose a Lambda layer.
    rootCause: The function imported Pillow, but the library was not included in the deployment package or any attached layer.
    resolution: Packaged Pillow as a Lambda layer and attached it to the function.
    validation: The import error disappeared (followed by the next error below).
    skills: [Dependency packaging, Lambda layers, Log analysis]
  - title: "cannot import name '_imaging' from 'PIL'"
    status: verified
    symptoms: With the layer attached, the import still failed, now inside Pillow itself.
    error: |
      [ERROR] Runtime.ImportModuleError: Unable to import module 'lambda_function':
      cannot import name '_imaging' from 'PIL'
    investigation:
      - Noticed that _imaging is Pillow's compiled C extension, not Python code.
      - Compared where the layer was built (my machine) with where it runs (Amazon Linux, Python 3.12).
      - Checked the function's architecture (x86_64) against the wheels in the layer.
    rootCause: Pillow includes native binaries. A layer built for a different operating system, Python version or CPU architecture cannot load them on Lambda.
    resolution: Rebuilt the Pillow layer for Python 3.12 on x86_64 Linux, matching the function's runtime and architecture.
    validation: The function got past every import and reached the S3 GetObject call.
    prevention:
      - Build layers with manylinux wheels for the exact runtime and architecture, or inside a matching container.
    skills: [Runtime compatibility, Native dependencies, Systematic debugging]
  - title: S3 GetObject AccessDenied (involving s3:ListBucket)
    status: verified
    symptoms: The function now failed when reading the uploaded image from the source bucket.
    error: |
      An error occurred (AccessDenied) when calling the GetObject operation:
      Access Denied
    investigation:
      - Checked the object key the function used against the key in the event (URL-encoded keys are a common cause).
      - Reviewed the execution role for s3:GetObject on the bucket's objects.
      - Learned that when a caller lacks s3:ListBucket, S3 returns 403 for a missing object instead of 404, to avoid revealing which objects exist.
    rootCause: The function could not read the object it was given. The two causes that produce this error are a wrong (often URL-encoded) object key and missing object-level read permission on the execution role; I checked and corrected both.
    resolution: Decoded the object key from the event and scoped s3:GetObject on the source bucket's objects in the execution role.
    validation: A successful end-to-end run produced a thumbnail, a DynamoDB item and an email.
    prevention:
      - Decode object keys from S3 events (urllib.parse.unquote_plus).
      - Grant s3:GetObject on bucket/* and s3:ListBucket on the bucket for clearer errors.
    skills: [IAM troubleshooting, S3 permissions]
checks:
  - item: Separate source and processed buckets
    status: verified
  - item: S3 ObjectCreated event invokes Lambda
    status: verified
  - item: Pillow layer imports correctly on Python 3.12 x86_64
    status: verified
  - item: Read original from S3
    status: verified
  - item: 300 × 300 thumbnail written to processed bucket
    status: verified
  - item: Metadata stored in DynamoDB
    status: verified
  - item: SNS email notification
    status: verified
draft: false
---

## Overview

A fully serverless pipeline: uploading an image starts everything. The interesting part has been the debugging — three different failures, each at a deeper layer: packaging, native binaries, then permissions.

## Business scenario and problem

Generating thumbnails by hand, or on a server that runs all day, is slow or wasteful. The business wants processing to happen automatically when an image arrives, and to pay only while it is working.

## Requirements

- Process every uploaded image automatically.
- Produce 300 × 300 thumbnails in a separate bucket.
- Store metadata for each image.
- Notify administrators.
- Grant each component only the permissions it needs.

## Architecture decisions and trade-offs

| Decision | Why | Trade-off |
| --- | --- | --- |
| Two buckets | Writing outputs to the source bucket would re-trigger the function in a loop | One more bucket to manage |
| Lambda | No servers; pay per invocation | Package size and runtime limits |
| Pillow in a layer | Keeps function code small and the dependency reusable | The layer must match runtime and architecture exactly |
| DynamoDB for metadata | Serverless, simple key–value access | Limited querying |

## Console steps (how I built it)

### 1. Buckets

1. **S3 → Create bucket** `…-source` (originals).
2. **S3 → Create bucket** `…-processed` (thumbnails) — separate, so writing a thumbnail never triggers the function again.

### 2. DynamoDB table and SNS topic

1. **DynamoDB → Create table**, partition key for the image (for example the object key), on-demand capacity.
2. **SNS → Topics → Create topic (Standard) → Create subscription → Email** → confirmed the subscription from my inbox.

### 3. Pillow layer

Built Pillow for the function's exact runtime and architecture (**Python 3.12, x86_64 Linux**), zipped it under `python/`, then **Lambda → Layers → Create layer** with compatible runtime Python 3.12 and architecture x86_64.

```bash
pip install pillow -t python/ \
  --platform manylinux2014_x86_64 --only-binary=:all: --python-version 3.12
zip -r pillow-layer.zip python
```

### 4. Lambda function

1. **Lambda → Create function**, Python 3.12, x86_64, a new execution role.
2. **Layers → Add a layer → Custom layers** → the Pillow layer.
3. **Configuration → General:** raised timeout and memory above the defaults for image work.
4. **Configuration → Environment variables:** processed bucket name, table name, topic ARN.
5. Code: read the object, `thumbnail((300, 300))`, upload to the processed bucket, `put_item` to DynamoDB, `publish` to SNS.

### 5. Permissions (execution role)

Added an inline policy with only: `s3:GetObject` on `source/*`, `s3:PutObject` on `processed/*`, `dynamodb:PutItem` on the table, `sns:Publish` on the topic. (Logs come from the basic execution role.)

### 6. Trigger

**Lambda → Add trigger → S3** → source bucket → **All object create events**.

### 7. Test

1. Uploaded an image to the source bucket.
2. **CloudWatch → Log groups → /aws/lambda/<function>** — this is where all three errors in Troubleshooting showed up.
3. After the fixes: thumbnail in the processed bucket, item in DynamoDB, email received.

### 8. Clean up

Emptied and deleted both buckets, deleted the function, layer, table, topic and role.

## Event lifecycle

1. An image is uploaded to the source bucket.
2. S3 invokes the function asynchronously with the bucket name and object key.
3. The function reads the image, creates the thumbnail and writes it to the processed bucket.
4. It stores metadata in DynamoDB and publishes an SNS notification.

## Security and IAM

The execution role should allow only: `s3:GetObject` on the source bucket, `s3:PutObject` on the processed bucket, `dynamodb:PutItem` on the table, `sns:Publish` on the topic, and CloudWatch Logs writes.

## Monitoring and observability

Every one of the three errors was found in CloudWatch Logs. Duration and memory use are also there, which matters for cost.

## Testing and validation

- Uploaded a test image: the thumbnail appeared in the processed bucket, the metadata item in DynamoDB, and the email arrived.

## Cost

Lambda, S3 and DynamoDB on-demand all cost nothing while idle. Right-sizing the function's memory affects both speed and price.

## Lessons learned

- Event-driven systems react to events instead of polling.
- Native dependencies must match the target runtime, OS and CPU architecture.
- A 403 from S3 can mean "not found" when you cannot list the bucket.
- CloudWatch Logs is the first stop for every serverless error.

## Known limitations

- No handling of non-image or very large files.

## Future production improvements

Not implemented: validate file type and size, a dead-letter queue or on-failure destination for failed events, and an alarm on function errors.
