# ETL Pipeline Solution Cost Analysis Estimate Report

## Service Overview

ETL Pipeline Solution is a fully managed, serverless service that allows you to This project uses multiple AWS services.. This service follows a pay-as-you-go pricing model, making it cost-effective for various workloads.

## Pricing Model

This cost analysis estimate is based on the following pricing model:
- **ON DEMAND** pricing (pay-as-you-go) unless otherwise specified
- Standard service configurations without reserved capacity or savings plans
- No caching or optimization techniques applied

## Assumptions

- Standard ON DEMAND pricing model for all services
- US East (N. Virginia) region pricing
- Python Shell Glue jobs with 2 DPU workers
- Lambda functions with 512MB memory allocation
- API Gateway REST API (not HTTP API)
- S3 Standard storage class
- DynamoDB On-Demand billing mode
- No reserved instances or savings plans
- No data transfer costs between services in same region
- CloudWatch logs retention of 30 days

## Limitations and Exclusions

- Data transfer costs between regions
- Reserved instance pricing
- Savings Plans discounts
- Enterprise support costs
- Development and testing environments
- Custom IAM roles and policies setup costs
- CDK deployment and maintenance costs
- React application hosting costs (local development)
- SSL certificates and domain costs
- Backup and disaster recovery costs

## Cost Breakdown

### Unit Pricing Details

| Service | Resource Type | Unit | Price | Free Tier |
|---------|--------------|------|-------|------------|
| AWS Glue ETL Jobs | Dpu Hour | DPU-Hour | $0.44 | None |
| AWS Lambda Functions | Requests | request | $0.0000002 | None |
| AWS Lambda Functions | Compute | GB-second (first 6B GB-seconds) | $0.0000166667 | None |
| Amazon API Gateway | Requests | million requests (first 333M) | $3.50 | None |
| Amazon S3 Storage | Storage | GB-month (first 50TB) | $0.023 | None |
| Amazon S3 Storage | Requests Put | 1,000 PUT requests | $0.0005 | None |
| Amazon S3 Storage | Requests Get | 1,000 GET requests | $0.0004 | None |
| Amazon DynamoDB | Read Requests | million read request read requests | $0.125 | None |
| Amazon DynamoDB | Write Requests | million write request write requests | $1.25 | None |
| Amazon DynamoDB | Storage | GB-month | $0.25 | None |
| Amazon CloudWatch | Logs Ingestion | GB ingested | $0.50 | None |
| Amazon CloudWatch | Logs Storage | GB-month | $0.03 | None |
| Amazon CloudWatch | Custom Metrics | metric per month | $0.30 | None |

### Cost Calculation

| Service | Usage | Calculation | Monthly Cost |
|---------|-------|-------------|-------------|
| AWS Glue ETL Jobs | Processing parquet files with Python Shell jobs | N/A | N/A |
| AWS Lambda Functions | 5 Lambda functions for API operations | N/A | N/A |
| Amazon API Gateway | REST API for ETL pipeline operations | N/A | N/A |
| Amazon S3 Storage | Input/output file storage and Glue scripts | N/A | N/A |
| Amazon DynamoDB | Job metadata and status tracking | N/A | N/A |
| Amazon CloudWatch | Logging and monitoring for all services | N/A | N/A |

### Free Tier

AWS offers a Free Tier for many services. Check the AWS Free Tier page for current offers and limitations.

## Cost Scaling with Usage

The following table illustrates how cost estimates scale with different usage levels:

| Service | Low Usage | Medium Usage | High Usage |
|---------|-----------|--------------|------------|
| AWS Glue ETL Jobs | Varies | Varies | Varies |
| AWS Lambda Functions | Varies | Varies | Varies |
| Amazon API Gateway | Varies | Varies | Varies |
| Amazon S3 Storage | Varies | Varies | Varies |
| Amazon DynamoDB | Varies | Varies | Varies |
| Amazon CloudWatch | Varies | Varies | Varies |

### Key Cost Factors

- **AWS Glue ETL Jobs**: Processing parquet files with Python Shell jobs
- **AWS Lambda Functions**: 5 Lambda functions for API operations
- **Amazon API Gateway**: REST API for ETL pipeline operations
- **Amazon S3 Storage**: Input/output file storage and Glue scripts
- **Amazon DynamoDB**: Job metadata and status tracking
- **Amazon CloudWatch**: Logging and monitoring for all services

## Projected Costs Over Time

The following projections show estimated monthly costs over a 12-month period based on different growth patterns:

Insufficient data to generate cost projections. See Custom Analysis Data section for available cost information.

## Detailed Cost Analysis

### Pricing Model

ON DEMAND


### Exclusions

- Data transfer costs between regions
- Reserved instance pricing
- Savings Plans discounts
- Enterprise support costs
- Development and testing environments
- Custom IAM roles and policies setup costs
- CDK deployment and maintenance costs
- React application hosting costs (local development)
- SSL certificates and domain costs
- Backup and disaster recovery costs

### Recommendations

#### Immediate Actions

- Start with On-Demand pricing to understand actual usage patterns
- Implement CloudWatch alarms for cost monitoring and job failures
- Use S3 lifecycle policies to transition old files to cheaper storage classes
- Configure DynamoDB TTL for automatic cleanup of old job records
- Optimize Glue job memory and worker allocation based on file sizes



## Cost Optimization Recommendations

### Immediate Actions

- Start with On-Demand pricing to understand actual usage patterns
- Implement CloudWatch alarms for cost monitoring and job failures
- Use S3 lifecycle policies to transition old files to cheaper storage classes

### Best Practices

- Regularly review costs with AWS Cost Explorer
- Consider reserved capacity for predictable workloads
- Implement automated scaling based on demand

## Conclusion

By following the recommendations in this report, you can optimize your ETL Pipeline Solution costs while maintaining performance and reliability. Regular monitoring and adjustment of your usage patterns will help ensure cost efficiency as your workload evolves.
