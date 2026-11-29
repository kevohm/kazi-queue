# Background Jobs Learning Path: Document Processing Platform

## Purpose

Build a standalone project that teaches background processing, queue design, reliability, and production operations. The goal is to understand the underlying concepts, not merely memorize a queue library's API.

The project is suitable for backend developers working with SaaS platforms, data processing, and distributed systems.

## Project overview

Build a document processing platform where users upload PDF documents and request operations such as:

- Text extraction
- Metadata extraction
- Report generation

Processing may take seconds or minutes, so the API should accept the request and return a job ID without waiting for all processing to finish. Workers process jobs asynchronously, and users can track progress and retrieve results.

### Suggested stack

- Node.js
- Express
- BullMQ
- Redis
- PostgreSQL
- A PDF parsing library
- File storage, initially local storage for development and object storage when needed

Do not start with microservices or Kubernetes. A separate API process and worker process are enough.

## 1. Understand the architecture

```text
Web client
    |
    v
Backend API
    |  Authentication, validation, job creation
    |
    v
Redis + BullMQ
    |  Queueing, scheduling, retries, queue job state
    |
    v
Worker processes
    |  Extract text, validate files, generate reports
    |
    +----------------------+----------------------+
    |                      |                      |
    v                      v                      v
PostgreSQL             File storage          Processing output
Users, job records,    Original files        Extracted text,
business status,       and generated files   metadata and reports
results
```

Core responsibilities:

- **API:** handles requests, validates input, creates application records, and enqueues work.
- **BullMQ:** provides queueing, scheduling, retries, and job lifecycle management.
- **Redis:** stores queue data and state.
- **Workers:** execute the processing functions independently of the API.
- **PostgreSQL:** stores durable business data, job records, and result metadata.
- **File storage:** stores original documents and generated outputs.

Do not confuse a BullMQ job's internal state with the application's durable business state. The application should persist enough information to show job status and results even after a browser reload.

## 2. Six-week learning roadmap

These are suggested study blocks, not strict deadlines. Spend more time on a stage if you cannot explain its failure cases clearly.

### Week 1: Basic queue mechanics

**Learn**
- Synchronous versus asynchronous request processing
- Producers, queues, workers, and consumers
- Job payloads and identifiers
- Waiting, active, completed, and failed states
- Why in-memory arrays and `setTimeout()` are not reliable job queues
- The Node.js event loop and nonblocking I/O

**Build**
- An API endpoint that accepts a document-processing request and returns a job ID immediately
- A separate worker that processes a simulated document

**Experiment**
- Stop the worker
- Enqueue several jobs
- Restart the worker
- Observe which jobs are processed and how their states change

**Milestone:** Explain why the user should not have to wait for a long document-processing task to finish inside the HTTP request.

### Week 2: Job lifecycle and status tracking

**Learn**
- Waiting, active, completed, failed, delayed, and stalled jobs
- Persisting job metadata in PostgreSQL
- Retrieving status and results through API endpoints
- The distinction between queue state and application state

**Build**
- Persist a processing record in PostgreSQL
- Add an endpoint to retrieve job status
- Add an endpoint to retrieve or download results

**Milestone:** A user can reload the page and still see the processing record and completed result.

### Week 3: Retries and fault tolerance

**Learn**
- Automatic retries
- Exponential backoff
- Transient errors versus permanent errors
- Idempotency
- Timeouts and stalled jobs
- Strategies for repeatedly failing jobs

**Build**
- Simulate temporary storage failures
- Simulate invalid PDFs
- Configure retry limits and backoff
- Ensure a repeated job execution does not create duplicate reports or corrupt a completed result

**Milestone:** Explain which failures should be retried and which should fail immediately.

### Week 4: Concurrency and scheduling

**Learn**
- Worker concurrency
- Rate limiting
- Job priorities
- Delayed jobs
- Scheduled and recurring jobs
- Throughput, resource limits, and backpressure

**Build**
- Process batches of documents
- Limit simultaneous jobs
- Schedule a report for later
- Measure processing throughput at different concurrency levels

**Milestone:** Explain why increasing concurrency does not always improve performance, especially for CPU-intensive work.

### Week 5: Database consistency and recovery

**Learn**
- Database transactions
- The dual-write problem
- Publishing jobs after a database transaction commits
- Transactional outbox pattern
- Duplicate delivery and idempotent handlers
- Graceful worker shutdown and crash recovery

**Build**
- Coordinate durable processing records with queue publication
- Add an outbox or a clearly defined recovery mechanism so a committed request cannot silently disappear if Redis is temporarily unavailable

**Milestone:** Explain what happens if the API crashes between saving a processing record and publishing its queue message.

### Week 6: Production operations

**Learn**
- Separate API and worker deployments
- Process management and graceful shutdown
- Queue depth, processing latency, and failure rates
- Redis persistence, memory limits, and connection management
- Structured logging, health checks, monitoring, and alerts

**Build**
- Run the API and workers as separate processes
- Add structured logs and basic metrics
- Add a way to investigate failed jobs
- Document recovery steps for worker crashes and Redis outages

**Milestone:** Kill a worker while jobs are waiting, restart it, and explain how you verify that the system recovered correctly.

## 3. Recommended resources

Read these in order. Use the official documentation as the primary reference and implement a small exercise alongside each topic.

### 1. Node.js asynchronous work

Understand the event loop, nonblocking I/O, and CPU-intensive tasks.

- [Don't block the Event Loop](https://nodejs.org/en/learn/asynchronous-work/dont-block-the-event-loop)

### 2. BullMQ

Use this as the primary implementation guide for queues, workers, retries, concurrency, and production configuration.

- [BullMQ introduction](https://docs.bullmq.io/guide/introduction)
- [BullMQ production guide](https://docs.bullmq.io/guide/going-to-production)
- [BullMQ idempotent jobs](https://docs.bullmq.io/patterns/idempotent-jobs)

Suggested reading order:
1. Introduction
2. Workers
3. Retrying failed jobs
4. Concurrency
5. Idempotent jobs
6. Production guidance

### 3. PostgreSQL transactions

Understand atomic database changes before implementing reliable database-to-queue delivery.

- [PostgreSQL transaction tutorial](https://www.postgresql.org/docs/current/tutorial-transactions.html)

### 4. OpenTelemetry

Learn how to observe and trace work that crosses API and worker boundaries.

- [OpenTelemetry documentation](https://opentelemetry.io/docs/)

## 4. Project exercises

Build one project and improve it progressively rather than building unrelated demos.

| Exercise | What to implement | What it teaches |
| --- | --- | --- |
| 1. Email queue simulation | Enqueue a notification and process it separately | Producers and workers |
| 2. Retry handling | Simulate provider failures and retry with backoff | Failure recovery |
| 3. Scheduled jobs | Schedule a reminder or report for later | Delayed and recurring work |
| 4. Bulk processing | Process 1,000 records with controlled concurrency | Throughput and resource limits |
| 5. Production recovery | Restart the worker during processing | Persistence, stalled jobs, and recovery |

For each exercise, deliberately break something:
- Stop Redis
- Kill the worker
- Make an external API return an error
- Submit the same job twice
- Upload an invalid file
- Create more work than the worker can process immediately

Observe the behavior, identify the failure mode, and improve the implementation.

## 5. Reliability principles

### At-least-once processing

Do not assume a job's business operation executes exactly once. Retries and stalled-job recovery can cause repeated execution. Make handlers idempotent so repeated execution is safe.

### Database and queue consistency

Saving a database record and publishing a queue message are separate operations unless you deliberately design a mechanism to coordinate them. A failure between those operations can leave a record without a queued job. The transactional outbox pattern is one common way to address this.

### Payment safety

If this platform later triggers billing, do not treat successful completion of a notification job as proof of payment. Payment state should be based on verified provider results and persisted transaction state. Keep payment processing separate from notification delivery.

### Concurrency

More workers are not always better. Measure throughput, latency, CPU and memory usage, and external service limits. I/O-bound work can often benefit from concurrency; CPU-bound work may require separate processes or sandboxed processors.

### Observability

At minimum, track:
- Queue depth
- Waiting and active job counts
- Failure and retry rates
- Processing duration
- Time spent waiting before processing
- Repeatedly failing jobs
- Worker health and restarts

## 6. Apply the concepts to realistic workflows

After the basic exercises work, use these workflows as progressively harder case studies.

### Document processing
Upload a document, extract text and metadata, generate a report, and persist the result.

### Bulk processing
Accept a large batch, split it into bounded units of work, track aggregate progress, and handle partial failures.

### Notifications
Queue notification delivery separately from the business operation that triggered it. Make repeated delivery attempts safe and observable.

### Scheduled reports
Schedule future work and investigate how delayed jobs behave across worker restarts and deployment changes.

### Reliable request processing
Use a durable application record and transactional outbox or a suitable recovery mechanism to coordinate database changes and queue publication.

## 7. Project completion checklist

Mark each item complete only after you have tested it.

- [ ] The API returns a job ID without waiting for document processing.
- [ ] Workers operate independently of the API process.
- [ ] Job status and results remain available after a page reload.
- [ ] Transient failures retry with a configured backoff.
- [ ] Repeated execution does not duplicate business side effects.
- [ ] Concurrency and rate limits behave as expected.
- [ ] Database records and queue messages cannot silently diverge without a recovery mechanism.
- [ ] Worker restarts and Redis outages have a documented recovery strategy.
- [ ] Queue depth, failures, and processing duration are observable.
- [ ] Invalid files and permanent failures are handled correctly.
- [ ] Logs make it possible to trace a job from enqueueing to completion or failure.
- [ ] The project README documents setup, environment variables, tests, architecture, and recovery procedures.

## 8. Suggested daily routine

Study for around 30–45 minutes a day if that fits your schedule.

1. Read one documentation topic.
2. Implement a small, focused change.
3. Test the normal case.
4. Deliberately trigger a failure.
5. Write down what happened, why it happened, and how you fixed it.

Do not move to advanced patterns just because you have copied the code. Move on when you can explain the behavior and failure modes without relying on the tutorial.

## 9. What to learn after this project

Once you can explain job delivery, retries, idempotency, database consistency, and worker recovery, continue with:

1. Event-driven architecture
2. Message brokers such as RabbitMQ or Kafka
3. Distributed tracing and observability
4. Workflow orchestration for long-running multi-step processes
5. Capacity planning and production incident response

Learn each topic when you can identify the limitation it solves. Avoid adding infrastructure just to expand the technology stack.

## Final goal

The goal is not simply to make a PDF parser run in a worker. It is to understand asynchronous programming, distributed systems, persistence, failure recovery, performance, testing, and production operations well enough to design reliable background processing in different backend frameworks.
# kazi-queue
