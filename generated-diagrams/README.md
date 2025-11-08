# ETL Pipeline AWS Architecture Diagrams

This directory contains AWS architecture diagrams generated for the ETL pipeline system that processes parquet files and converts them to JSON format.

## Generated Diagrams

### 1. ETL Pipeline Architecture (`etl-pipeline-architecture.png`)
**Purpose**: Complete system architecture overview
**Components**:
- Frontend: React application for user interaction
- API Layer: API Gateway with 5 Lambda functions
- ETL Processing: AWS Glue job for data transformation
- Storage: S3 buckets for input/output/scripts and DynamoDB for metadata
- Monitoring: CloudWatch for logging and metrics

**Key Features**:
- User uploads parquet files through React frontend
- API Gateway routes requests to appropriate Lambda functions
- AWS Glue processes parquet to JSON transformation
- DynamoDB tracks job status and metadata
- CloudWatch provides comprehensive monitoring

### 2. ETL Process Flow (`etl-process-flow.png`)
**Purpose**: Detailed sequence of operations from file upload to download
**Flow Steps**:
1. User uploads file via React app
2. Upload handler stores file in S3 input bucket
3. Job record created in DynamoDB
4. ETL trigger starts Glue job
5. Glue job reads parquet, transforms to JSON, writes to output bucket
6. Status monitoring through DynamoDB queries
7. Download handler serves processed files

### 3. Data Transformation Flow (`data-transformation-flow.png`)
**Purpose**: Focus on data processing and transformation logic
**Components**:
- Input: Parquet files in S3 input bucket
- Processing: AWS Glue job with read/transform/write steps
- Output: JSON files in S3 output bucket
- Metadata: Job status tracking in DynamoDB
- Monitoring: CloudWatch logs and metrics

## Architecture Highlights

### Scalability
- Serverless architecture with auto-scaling Lambda functions
- AWS Glue provides managed ETL processing
- DynamoDB on-demand billing for variable workloads
- S3 provides unlimited storage capacity

### Security
- IAM roles with least privilege access
- S3 bucket encryption at rest
- HTTPS for all API communications
- Input validation for file uploads

### Monitoring
- CloudWatch integration for all components
- Structured logging for debugging
- Custom metrics for job success/failure rates
- Alarms for system errors

### Cost Optimization
- Pay-per-use serverless model
- S3 lifecycle policies for data management
- Glue job optimization for processing efficiency
- DynamoDB on-demand pricing

## Technical Specifications

### File Processing
- **Input Format**: Parquet files
- **Output Format**: JSON files
- **Processing Engine**: AWS Glue Python Shell jobs
- **Worker Configuration**: 2 standard workers, 60-minute timeout

### API Endpoints
- `POST /upload` - File upload to S3
- `POST /trigger-etl` - Start Glue job
- `GET /jobs` - Retrieve job history
- `GET /job/{id}/status` - Get job status
- `GET /download/{id}` - Download processed file

### Storage Structure
```
etl-pipeline-bucket/
├── input/{job-id}/input.parquet
├── output/{job-id}/output.json
└── scripts/etl-job.py
```

### DynamoDB Schema
- **Table**: etl-jobs
- **Partition Key**: job_id
- **Attributes**: file_name, status, timestamps, locations, metrics

## Deployment
- Infrastructure managed via AWS CDK
- Automated deployment pipeline
- Environment-specific configurations
- Integration testing with sample data

Generated on: 2025-11-07T23:29:26.780-05:00
