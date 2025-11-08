# Technical Design Document

## Introduction

This document outlines the technical architecture for an ETL pipeline system that processes parquet files using AWS Glue, transforms data to JSON format, and provides a React-based frontend for user interaction.

## System Architecture

### High-Level Architecture

```
Frontend (React) → API Gateway → Lambda Functions → AWS Glue → S3 + DynamoDB
```

### Components Overview

1. **Frontend**: React application for file upload, job monitoring, and result download
2. **API Layer**: AWS API Gateway with Lambda functions for backend operations
3. **ETL Engine**: AWS Glue jobs for parquet to JSON transformation
4. **Storage**: S3 for file storage, DynamoDB for metadata
5. **Infrastructure**: AWS CDK for deployment and resource management

## Detailed Component Design

### Frontend Architecture (React)

**Technology Stack:**
- React 18 with functional components and hooks
- Axios for API communication
- Material-UI for component library
- Local development server (no CloudFront)

**Key Components:**
- FileUpload: Handles parquet file selection and upload
- JobMonitor: Displays job status and progress
- ResultsViewer: Shows job history and download options
- StatusIndicator: Real-time job status updates

### Backend API Design

**API Gateway Endpoints:**
- POST /upload - File upload to S3
- POST /trigger-etl - Start Glue job
- GET /jobs - Retrieve job history
- GET /job/{id}/status - Get specific job status
- GET /download/{id} - Download processed file

**Lambda Functions:**
- upload-handler: Manages file uploads to S3
- etl-trigger: Initiates AWS Glue jobs
- status-monitor: Tracks job progress
- download-handler: Serves processed files
- metadata-manager: DynamoDB operations

### ETL Processing Design

**AWS Glue Job Configuration:**
- Job Type: Python Shell
- Runtime: Python 3.9
- Worker Type: Standard
- Number of Workers: 2
- Timeout: 60 minutes

**Transformation Logic:**
1. Read parquet file from S3 input bucket
2. Convert parquet data to pandas DataFrame
3. Transform DataFrame to JSON records
4. Write JSON output to S3 output bucket
5. Update job metadata in DynamoDB

### Data Storage Design

**S3 Bucket Structure:**
```
etl-pipeline-bucket/
├── input/
│   └── {job-id}/
│       └── input.parquet
├── output/
│   └── {job-id}/
│       └── output.json
└── scripts/
    └── etl-job.py
```

**DynamoDB Table Schema:**
```
Table: etl-jobs
Partition Key: job_id (String)
Attributes:
- file_name (String)
- status (String) - SUBMITTED, RUNNING, SUCCEEDED, FAILED
- start_time (String)
- end_time (String)
- input_location (String)
- output_location (String)
- record_count (Number)
- file_size (Number)
- error_message (String)
```

### Security Design

**IAM Roles and Policies:**
- Glue Service Role: Access to S3 buckets and DynamoDB
- Lambda Execution Role: API Gateway, S3, Glue, and DynamoDB permissions
- API Gateway: CORS configuration for frontend access

**Data Security:**
- S3 bucket encryption at rest
- HTTPS for all API communications
- Input validation for file uploads

## Sequence Diagrams

### File Upload and ETL Trigger Flow

```
User → Frontend → API Gateway → Lambda → S3 → DynamoDB
  |       |           |          |      |       |
  1. Select File      |          |      |       |
  |       2. Upload   |          |      |       |
  |       |           3. POST    |      |       |
  |       |           |          4. Store      |
  |       |           |          |      5. Metadata
  |       |           6. Response|      |       |
  |       7. Success  |          |      |       |
  8. Trigger ETL      |          |      |       |
  |       |           9. POST    |      |       |
  |       |           |          10. Start Glue |
  |       |           |          |      |       11. Update
  |       |           12. Job ID |      |       |
  |       13. Confirmation       |      |       |
```

### ETL Processing Flow

```
Glue Job → S3 Input → Transform → S3 Output → DynamoDB
    |         |          |          |           |
    1. Start  |          |          |           |
    |         2. Read    |          |           |
    |         |          3. Process |           |
    |         |          |          4. Write   |
    |         |          |          |          5. Update Status
    6. Complete          |          |           |
```

## Implementation Considerations

### Performance Optimization
- Use appropriate Glue worker types based on file size
- Implement pagination for job history retrieval
- Cache job status to reduce DynamoDB reads
- Optimize parquet reading with column selection

### Error Handling
- Comprehensive error logging in CloudWatch
- Retry mechanisms for transient failures
- User-friendly error messages in frontend
- Dead letter queues for failed processing

### Monitoring and Logging
- CloudWatch metrics for job success/failure rates
- Custom metrics for processing time and throughput
- Structured logging for debugging
- Alarms for job failures and system errors

### Scalability Considerations
- Auto-scaling for Lambda functions
- DynamoDB on-demand billing for variable workloads
- S3 lifecycle policies for cost optimization
- Glue job concurrency limits

## Technology Choices Rationale

**AWS Glue**: Serverless ETL service with built-in parquet support
**DynamoDB**: Fast NoSQL database for metadata storage
**React**: Modern frontend framework with rich ecosystem
**CDK**: Infrastructure as code with type safety
**Node.js Lambda**: Fast cold start times and JSON handling

## Deployment Architecture

**CDK Stack Components:**
- S3 buckets with appropriate policies
- DynamoDB table with GSI for status queries
- Lambda functions with environment variables
- API Gateway with CORS configuration
- Glue job with Python script
- IAM roles and policies

**Development Workflow:**
1. Local React development server
2. CDK deployment for AWS resources
3. Integration testing with sample data
4. End-to-end validation
