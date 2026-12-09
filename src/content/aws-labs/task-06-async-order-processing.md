---
task: 6
title: Asynchronous e-commerce order processing
summary: During sales, synchronous order processing overloads the backend and times out. This design accepts orders instantly, processes them through a queue, blocks duplicates and isolates failing messages.
area: SQS · DLQ · Idempotency
date: 2026-12-09
status: verified
diagram: aws-lab-order-queue
concepts: [Queue-based load leveling, At-least-once delivery, Idempotency, Dead-letter queues, Dual-write consistency]
services:
  - name: API Gateway (HTTP API)
    role: Exposes POST /orders.
  - name: Producer Lambda
    role: Validates the order, sends it to SQS and returns 202 Accepted.
  - name: SQS standard queue
    role: Buffers orders so traffic spikes never hit the backend directly.
  - name: SQS dead-letter queue
    role: Holds messages that fail repeatedly, with a redrive policy.
  - name: Consumer Lambda
    role: Reads batches from SQS, calculates the total and writes the order.
  - name: Amazon DynamoDB
    role: Stores orders, keyed by order_id, with conditional writes.
  - name: Amazon SNS
    role: Emails an order confirmation.
  - name: CloudWatch
    role: Logs from both functions and queue metrics.
  - name: IAM
    role: A separate execution role for each function.
troubleshooting:
  - title: Orders accepted, but nothing in DynamoDB
    status: verified
    symptoms: The API returned ACCEPTED for each order, but the DynamoDB table stayed empty.
    error: |
      AccessDeniedException: User: arn:aws:sts::<account-id>:assumed-role/<consumer-role>/<function>
      is not authorized to perform: dynamodb:PutItem
      on resource: arn:aws:dynamodb:<region>:<account-id>:table/<orders-table>
    investigation:
      - Checked SQS metrics — 0 messages available, 2 in flight — so the consumer was receiving messages but not finishing them.
      - Opened the consumer's CloudWatch logs and found an AccessDeniedException for dynamodb:PutItem.
    rootCause: The consumer's execution role had no permission to write to the table.
    resolution: Added dynamodb:PutItem on that table only to the consumer role.
    validation: New orders appeared in DynamoDB.
    prevention:
      - Write the IAM policy from the list of calls each function makes, before deploying.
      - Read in-flight message counts as a sign that consumers are failing silently.
    skills: [CloudWatch log analysis, IAM least privilege, Queue metrics]
  - title: Notification emails not received
    status: verified
    symptoms: Orders were stored, but no confirmation email arrived.
    investigation:
      - Checked the SNS topic ARN configured in the function.
      - Checked sns:Publish in the consumer role.
      - Checked that the email subscription was confirmed.
      - Checked the consumer logs for publish errors.
    rootCause: The publish path from the consumer to the email inbox was not complete. I checked each link in that path — topic ARN, sns:Publish permission, subscription confirmation and the logs — and fixed what was missing.
    resolution: Corrected the publish configuration and confirmed the email subscription.
    validation: Confirmation emails arrived for new orders.
    skills: [SNS, Systematic debugging]
  - title: Duplicate orders with the same ID
    status: verified
    symptoms: I sent nine requests with the same order ID; the producer accepted all nine.
    investigation:
      - Confirmed the producer does not check for duplicates (by design, it only validates and queues).
      - Noted that SQS standard queues deliver at least once, so duplicates can also come from the queue itself.
    rootCause: Without an idempotency check, each copy would create or overwrite an order.
    resolution: Made the consumer write with a condition, attribute_not_exists(order_id), so only the first copy is stored.
    validation: DynamoDB held a single item for that order ID; the repeated writes were rejected by the condition.
    skills: [Idempotency, Conditional writes]
  - title: Invalid quantity rejected at the API
    status: verified
    symptoms: I sent quantity as a string instead of an integer.
    error: |
      HTTP 400  {"error": "Invalid quantity"}
    investigation:
      - Checked whether the message reached SQS. It did not.
    rootCause: Expected behaviour — the producer validates input before queuing.
    resolution: None needed. The lesson was that requests rejected at the API never enter SQS, so they can never test retries or the DLQ.
    validation: The request was rejected and the queue received nothing.
    skills: [API input validation]
  - title: Testing the dead-letter queue with poison messages
    status: verified
    symptoms: To test the DLQ, I needed messages that make the consumer fail, without changing its code.
    investigation:
      - Designed test messages sent straight to SQS, bypassing producer validation — malformed JSON, missing fields, wrong data types.
    rootCause: A message that always fails is retried until it reaches the maximum receive count, then moves to the DLQ.
    resolution: Configured the DLQ and the redrive policy.
    validation: Poison messages moved to the DLQ after the maximum receive count.
    skills: [Failure testing, DLQ design]
checks:
  - item: POST /orders returns 202 Accepted for valid orders
    status: verified
  - item: Invalid input rejected before reaching SQS
    status: verified
  - item: Consumer writes orders to DynamoDB (after IAM fix)
    status: verified
  - item: Duplicate order IDs stored once (conditional write)
    status: verified
  - item: SNS email notification
    status: verified
  - item: Poison message moves to the DLQ
    status: verified
  - item: Transactional outbox or DynamoDB Streams for notifications
    status: proposed
draft: false
---

## Overview

A producer–consumer system for orders. The API answers immediately, a queue absorbs traffic spikes, the consumer processes at its own pace, duplicates are suppressed, and messages that keep failing are set aside rather than retried forever.

## Business scenario and problem

During sales, every order waiting on database writes and emails makes requests slow; under load they time out and customers retry, which makes it worse. The business needs to accept orders quickly and process them reliably in the background.

## Requirements

**Functional:** accept orders through an API, validate them, compute the total, store each order once, and send a confirmation.

**Non-functional:** respond fast under spikes, survive consumer downtime without losing orders, tolerate duplicate delivery, and isolate bad messages.

## Architecture decisions and trade-offs

| Decision | Why | Trade-off |
| --- | --- | --- |
| Return 202, process later | The client never waits on the database | The client learns the final result later |
| SQS standard queue | Unlimited throughput, built-in retries | At-least-once delivery and no strict ordering |
| Validate in the producer | Bad input is rejected immediately | Consumer must still handle bad messages that bypass the API |
| Conditional write on order_id | Makes processing idempotent | Needs care when a later step fails (see below) |
| Dead-letter queue | Stops poison messages blocking or looping | Someone must monitor and redrive it |

## Console steps (how I built it)

### 1. Queues

1. **SQS → Create queue → Standard** → `orders-dlq`.
2. **SQS → Create queue → Standard** → `orders-queue`:
   - **Visibility timeout** longer than the consumer's timeout.
   - **Dead-letter queue: enabled** → `orders-dlq`, **Maximum receives** set (redrive policy).

### 2. DynamoDB and SNS

1. **DynamoDB → Create table** → partition key **`order_id`** (String), on-demand.
2. **SNS → Create topic (Standard)** → **Email subscription** → confirmed it.

### 3. Producer Lambda

1. **Lambda → Create function**, Python, its **own** execution role.
2. Code: parse the JSON body, check required fields and that `quantity` is an integer, `send_message` to the queue, return **202** with the order ID; invalid input returns **400**.
3. Role permission: `sqs:SendMessage` on `orders-queue` only.

### 4. Consumer Lambda

1. **Lambda → Create function**, Python, a **separate** execution role.
2. Code: for each record, calculate the total, `put_item` with `ConditionExpression="attribute_not_exists(order_id)"`, then `publish` to SNS.
3. Role permissions: receive/delete on the queue, `dynamodb:PutItem` on the table, `sns:Publish` on the topic.
4. **Add trigger → SQS** → `orders-queue` (event source mapping, batch size).

### 5. API Gateway

1. **API Gateway → Create API → HTTP API.**
2. **Integration:** the producer Lambda. **Route:** `POST /orders`. Deployed to the default stage and copied the invoke URL.

### 6. Test from PowerShell

```powershell
$body = @{ order_id = "ORD-1001"; product = "keyboard"; quantity = 2; price = 1500 } | ConvertTo-Json
Invoke-RestMethod -Method Post -Uri "<invoke-url>/orders" -Body $body -ContentType "application/json"
```

- Valid order → **202 ACCEPTED**.
- `quantity = "two"` → **400 Invalid quantity**, nothing in the queue.
- Same `order_id` nine times → all accepted by the API; the consumer's conditional write keeps one.

### 7. Watch it

- **SQS → orders-queue → Monitoring:** messages available vs **in flight**.
- **CloudWatch → Log groups:** both functions' logs.
- **DynamoDB → Explore items:** the stored orders.
- **SQS → orders-dlq → Send and receive messages → Poll:** failed messages.

### 8. Clean up

Deleted the API, both functions, both queues, the table, the topic and both roles.

## Request lifecycle

1. The client posts an order; API Gateway invokes the producer.
2. Valid orders go to SQS and the client gets 202 Accepted; invalid ones get 400.
3. Lambda polls SQS and passes the consumer a batch. Messages become invisible for the visibility timeout.
4. On success the messages are deleted. On failure they reappear and are retried.
5. After the maximum receive count, a message moves to the DLQ.

## Security and IAM

- Producer role: `sqs:SendMessage` on the order queue only.
- Consumer role: receive and delete on the queue, `dynamodb:PutItem` on the table, `sns:Publish` on the topic.
- Separate roles mean a bug in one function cannot use the other's permissions.

## Monitoring and observability

SQS metrics (visible versus in-flight messages) showed that the consumer was failing; CloudWatch logs showed why. DLQ depth is the alarm to add next.

## An architectural limitation I found: dual writes

If the consumer stores the order in DynamoDB but SNS publishing fails, the message is retried. On the retry the conditional write sees the order already exists, treats it as a duplicate and skips the rest — so **the notification is never sent**. Writing to two systems without a transaction is a dual-write consistency problem.

Possible fixes, **none implemented yet**:

- Transactional outbox: record "notification pending" in the same write as the order.
- DynamoDB Streams: a separate function sends notifications from new items.
- Track notification state per order, so a retry can resume where it stopped.
- Report partial batch failures, so one bad message does not retry a whole batch.

## Testing and validation

| Test | Result |
| --- | --- |
| Valid order | 202 Accepted — verified |
| quantity as a string | 400 Invalid quantity, nothing queued — verified |
| Order stored after IAM fix | Item present in DynamoDB — verified |
| Nine requests, same order_id | All accepted by producer; one item stored — verified |
| Poison message to DLQ | Moved after max receives — verified |

## Cost

Everything is pay-per-use and idle at zero cost. Batch size and visibility timeout affect invocation count.

## Lessons learned

- Queues decouple producers from consumers and level out load.
- At-least-once delivery means every consumer must be idempotent.
- The visibility timeout must be longer than the function's runtime.
- Validation at the edge keeps bad data out, but the consumer must still survive bad messages.
- Retries plus idempotency can hide failures in later steps — the dual-write problem.

## Known limitations

- No authentication or throttling on the API.
- Prices are sent by the client; a real system must look them up on the server.

## Future production improvements

Not implemented: API authentication and throttling, server-side pricing, the outbox pattern or DynamoDB Streams for notifications, partial batch responses, and alarms on DLQ depth.
