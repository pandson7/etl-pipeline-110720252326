# ETL Pipeline Solution - Comprehensive AWS Pricing Analysis

## Executive Summary

This document provides a detailed cost analysis for the ETL Pipeline solution that processes parquet files using AWS Glue, transforms data to JSON format, and provides a React-based frontend for user interaction. The solution leverages multiple AWS services in a serverless architecture.

## Architecture Overview

The ETL pipeline consists of the following AWS services:
- **AWS Glue**: Python Shell jobs for parquet to JSON transformation
- **AWS Lambda**: 5 functions for API operations (upload, trigger, status, download, metadata)
- **Amazon API Gateway**: REST API endpoints for frontend communication
- **Amazon S3**: File storage for input/output files and Glue scripts
- **Amazon DynamoDB**: Job metadata and status tracking
- **Amazon CloudWatch**: Logging and monitoring

## Pricing Model & Assumptions

- **Region**: US East (N. Virginia) - us-east-1
- **Pricing Model**: ON DEMAND (pay-as-you-go)
- **Currency**: USD
- **Analysis Date**: November 2025

### Key Assumptions
- Python Shell Glue jobs with 2 DPU workers
- Lambda functions with 512MB memory allocation
- API Gateway REST API (not HTTP API)
- S3 Standard storage class
- DynamoDB On-Demand billing mode
- CloudWatch logs retention of 30 days
- No data transfer costs between services in same region

## Detailed Service Pricing

### 1. AWS Glue ETL Jobs

**Unit Pricing**: $0.44 per DPU-Hour

**Configuration**:
- Job Type: Python Shell
- Workers: 2 DPUs
- Timeout: 60 minutes

**Cost Scenarios**:

| Scenario | Jobs/Month | Avg Duration | DPUs | Monthly Cost | Calculation |
|----------|------------|--------------|------|--------------|-------------|
| Low Usage | 10 | 5 minutes | 2 | $0.73 | 10 × (5/60) × 2 × $0.44 |
| Medium Usage | 100 | 10 minutes | 2 | $14.67 | 100 × (10/60) × 2 × $0.44 |
| High Usage | 1,000 | 15 minutes | 2 | $220.00 | 1,000 × (15/60) × 2 × $0.44 |

### 2. AWS Lambda Functions

**Unit Pricing**:
- Requests: $0.0000002 per request
- Compute: $0.0000166667 per GB-second (first 6B GB-seconds)

**Configuration**: 5 functions with 512MB memory, 2-second average duration

**Cost Scenarios**:

| Scenario | Requests/Month | Memory | Duration | Monthly Cost | Calculation |
|----------|----------------|--------|----------|--------------|-------------|
| Low Usage | 1,000 | 512MB | 2s | $0.02 | (1,000 × $0.0000002) + (1,000 × 2 × 0.5 × $0.0000166667) |
| Medium Usage | 10,000 | 512MB | 2s | $0.17 | (10,000 × $0.0000002) + (10,000 × 2 × 0.5 × $0.0000166667) |
| High Usage | 100,000 | 512MB | 2s | $1.69 | (100,000 × $0.0000002) + (100,000 × 2 × 0.5 × $0.0000166667) |

### 3. Amazon API Gateway

**Unit Pricing**: $3.50 per million requests (first 333 million)

**Cost Scenarios**:

| Scenario | Requests/Month | Monthly Cost | Calculation |
|----------|----------------|--------------|-------------|
| Low Usage | 1,000 | $0.004 | 1,000 × $3.50/1,000,000 |
| Medium Usage | 10,000 | $0.035 | 10,000 × $3.50/1,000,000 |
| High Usage | 100,000 | $0.35 | 100,000 × $3.50/1,000,000 |

### 4. Amazon S3 Storage

**Unit Pricing**:
- Storage: $0.023 per GB-month (first 50TB)
- PUT requests: $0.0005 per 1,000 requests
- GET requests: $0.0004 per 1,000 requests

**Cost Scenarios**:

| Scenario | Storage | PUT Requests | GET Requests | Monthly Cost | Calculation |
|----------|---------|--------------|--------------|--------------|-------------|
| Low Usage | 10GB | 100 | 100 | $0.23 | (10 × $0.023) + (0.1 × $0.0005) + (0.1 × $0.0004) |
| Medium Usage | 100GB | 1,000 | 1,000 | $2.30 | (100 × $0.023) + (1 × $0.0005) + (1 × $0.0004) |
| High Usage | 1,000GB | 10,000 | 10,000 | $23.09 | (1,000 × $0.023) + (10 × $0.0005) + (10 × $0.0004) |

### 5. Amazon DynamoDB

**Unit Pricing**:
- Read requests: $0.125 per million read request units
- Write requests: $1.25 per million write request units
- Storage: $0.25 per GB-month

**Cost Scenarios**:

| Scenario | Storage | Read Requests | Write Requests | Monthly Cost | Calculation |
|----------|---------|---------------|----------------|--------------|-------------|
| Low Usage | 1MB | 1,000 | 100 | $0.0003 | (0.001 × $0.25) + (0.001 × $0.125) + (0.0001 × $1.25) |
| Medium Usage | 10MB | 10,000 | 1,000 | $0.004 | (0.01 × $0.25) + (0.01 × $0.125) + (0.001 × $1.25) |
| High Usage | 100MB | 100,000 | 10,000 | $0.05 | (0.1 × $0.25) + (0.1 × $0.125) + (0.01 × $1.25) |

### 6. Amazon CloudWatch

**Unit Pricing**:
- Logs ingestion: $0.50 per GB
- Logs storage: $0.03 per GB-month
- Custom metrics: $0.30 per metric per month

**Cost Scenarios**:

| Scenario | Log Ingestion | Log Storage | Custom Metrics | Monthly Cost | Calculation |
|----------|---------------|-------------|----------------|--------------|-------------|
| Low Usage | 1GB | 1GB | 5 metrics | $2.03 | (1 × $0.50) + (1 × $0.03) + (5 × $0.30) |
| Medium Usage | 5GB | 5GB | 10 metrics | $5.65 | (5 × $0.50) + (5 × $0.03) + (10 × $0.30) |
| High Usage | 20GB | 20GB | 20 metrics | $16.60 | (20 × $0.50) + (20 × $0.03) + (20 × $0.30) |

## Total Cost Summary

### Monthly Cost Estimates by Usage Level

| Service | Low Usage | Medium Usage | High Usage |
|---------|-----------|--------------|------------|
| AWS Glue | $0.73 | $14.67 | $220.00 |
| AWS Lambda | $0.02 | $0.17 | $1.69 |
| API Gateway | $0.004 | $0.035 | $0.35 |
| Amazon S3 | $0.23 | $2.30 | $23.09 |
| DynamoDB | $0.0003 | $0.004 | $0.05 |
| CloudWatch | $2.03 | $5.65 | $16.60 |
| **TOTAL** | **$2.99** | **$22.84** | **$261.73** |

### Annual Cost Projections

| Usage Level | Monthly Cost | Annual Cost |
|-------------|--------------|-------------|
| Low Usage | $2.99 | $35.88 |
| Medium Usage | $22.84 | $274.08 |
| High Usage | $261.73 | $3,140.76 |

## Cost Optimization Recommendations

### Immediate Actions
1. **Start with On-Demand pricing** to understand actual usage patterns
2. **Implement CloudWatch alarms** for cost monitoring and job failures
3. **Use S3 lifecycle policies** to transition old files to cheaper storage classes
4. **Configure DynamoDB TTL** for automatic cleanup of old job records
5. **Optimize Glue job memory** and worker allocation based on file sizes

### Monitoring & Alerting
1. **Set up billing alerts** for monthly cost thresholds ($25, $100, $250)
2. **Monitor Glue job duration** and optimize for cost efficiency
3. **Track API Gateway usage patterns** for potential caching opportunities
4. **Use AWS Cost Explorer** to identify cost trends and anomalies
5. **Implement tagging strategy** for cost allocation and tracking

### Long-term Cost Optimization
1. **Consider Reserved Instances** for Lambda if usage becomes predictable
2. **Implement S3 Intelligent Tiering** for automatic cost optimization
3. **Use DynamoDB provisioned capacity** if usage patterns are consistent
4. **Compress parquet files** to reduce storage and processing costs
5. **Implement batch processing** to reduce the number of individual Glue jobs

## Cost Factors & Variables

### Primary Cost Drivers
1. **Glue job frequency and duration** - Largest cost component
2. **File sizes and processing complexity** - Affects job duration
3. **API request volume** - Scales with user activity
4. **Log volume** - CloudWatch costs can grow significantly

### Cost Variables
- **File size**: Larger files require longer processing time
- **Job complexity**: Complex transformations increase DPU hours
- **User activity**: More users = more API calls and Lambda invocations
- **Retention policies**: Longer log retention increases storage costs

## Exclusions & Limitations

### Not Included in Analysis
- Data transfer costs between regions
- Reserved instance pricing discounts
- Savings Plans discounts
- Enterprise support costs
- Development and testing environments
- Custom IAM roles and policies setup costs
- CDK deployment and maintenance costs
- React application hosting costs (local development)
- SSL certificates and domain costs
- Backup and disaster recovery costs

### Free Tier Considerations
- AWS Free Tier benefits are not included in calculations
- New AWS accounts may have reduced costs for the first 12 months
- Free tier limits vary by service and usage type

## Conclusion

The ETL Pipeline solution offers a cost-effective, serverless approach to data processing with costs ranging from $3-$262 per month depending on usage. The primary cost driver is AWS Glue job execution, making job optimization crucial for cost control.

For most small to medium workloads, monthly costs should remain under $25. Organizations should start with the low-usage scenario and scale based on actual requirements while implementing the recommended cost optimization strategies.

Regular monitoring and optimization will ensure the solution remains cost-effective as usage grows.
