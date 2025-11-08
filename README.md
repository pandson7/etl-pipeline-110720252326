# ETL Pipeline - AWS Serverless Data Processing Solution

A complete AWS-based ETL pipeline that processes parquet files, transforms them to JSON format, and provides a modern React frontend for file management and job monitoring.

## 🏗️ Architecture Overview

This solution implements a serverless ETL pipeline using AWS services:

- **Frontend**: React TypeScript application with modern UI
- **API Layer**: AWS API Gateway with Lambda functions
- **Processing**: AWS Glue jobs for ETL operations
- **Storage**: S3 for file storage, DynamoDB for metadata
- **Monitoring**: Real-time job status tracking

## 🚀 Features

### ✅ File Upload System
- Drag-and-drop parquet file upload
- Presigned S3 URLs for secure file transfer
- File validation and metadata storage
- Support for large files (tested with 20MB+)

### ✅ ETL Processing Engine
- AWS Glue jobs for parquet to JSON transformation
- Scalable processing with configurable workers
- Comprehensive error handling and logging
- Multiple job versions for different use cases

### ✅ Job Monitoring
- Real-time job status tracking
- Complete audit trail in DynamoDB
- Job history and metadata management
- Status indicators and progress updates

### ✅ File Download System
- Secure download of processed JSON files
- Presigned URLs for temporary access
- Integration with frontend interface

### ✅ Modern Web Interface
- React TypeScript application
- Responsive design with clean UI
- Color-coded status indicators
- Error handling and user feedback

## 🛠️ Technology Stack

### Backend
- **AWS Lambda**: Serverless compute for API operations
- **AWS Glue**: ETL processing engine
- **Amazon S3**: File storage and management
- **Amazon DynamoDB**: Metadata and job tracking
- **AWS API Gateway**: RESTful API endpoints
- **AWS IAM**: Security and access control

### Frontend
- **React 18**: Modern JavaScript framework
- **TypeScript**: Type-safe development
- **Tailwind CSS**: Utility-first styling
- **Axios**: HTTP client for API calls

### Infrastructure
- **AWS CDK**: Infrastructure as Code
- **Node.js**: Runtime environment
- **Python**: ETL job scripting

## 📋 Prerequisites

- AWS Account with appropriate permissions
- Node.js 18+ and npm
- AWS CLI configured
- AWS CDK installed globally

## 🚀 Quick Start

### 1. Clone the Repository
```bash
git clone https://github.com/pandson7/etl-pipeline-110720252326.git
cd etl-pipeline-110720252326
```

### 2. Deploy Infrastructure
```bash
cd cdk
npm install
npm run build
cdk deploy
```

### 3. Start Frontend Application
```bash
cd frontend
npm install
npm start
```

### 4. Access the Application
Open http://localhost:3000 in your browser

## 📁 Project Structure

```
etl-pipeline-110720252326/
├── README.md                    # This file
├── PROJECT_SUMMARY.md          # Detailed project documentation
├── cdk/                        # AWS CDK infrastructure code
│   ├── lib/
│   │   ├── cdk-stack.ts       # Main infrastructure stack
│   │   └── simple-stack.ts    # Simplified stack version
│   ├── bin/cdk.ts             # CDK app entry point
│   └── package.json           # CDK dependencies
├── frontend/                   # React TypeScript application
│   ├── src/
│   │   ├── App.tsx            # Main application component
│   │   └── index.tsx          # Application entry point
│   ├── public/                # Static assets
│   └── package.json           # Frontend dependencies
├── lambda-functions/           # Lambda function code
│   ├── upload-handler.js      # File upload handler
│   ├── etl-trigger-final.js   # ETL job trigger
│   ├── status-monitor.js      # Job status monitoring
│   └── download-handler.js    # File download handler
├── scripts/                    # Glue ETL job scripts
│   ├── etl-job-fixed.py       # Main ETL processing script
│   ├── etl-job-spark.py       # Spark-based ETL version
│   └── etl-job-simple.py      # Simplified ETL version
├── generated-diagrams/         # Architecture diagrams
├── pricing/                    # Cost analysis documentation
├── specs/                      # Technical specifications
└── jira-stories-summary.md     # Development stories
```

## 🔧 API Endpoints

Base URL: `https://pe17r43i73.execute-api.us-east-1.amazonaws.com/prod`

### File Operations
- `POST /upload` - Initiate file upload
- `GET /download/{id}` - Download processed files

### Job Management
- `POST /trigger-etl` - Start ETL job
- `GET /jobs` - List all jobs
- `GET /jobs/{id}` - Get job details

## 📊 Testing Results

### End-to-End Validation ✅
- **File Upload**: Successfully tested with 20.6MB parquet file
- **ETL Processing**: Glue jobs execute correctly
- **Status Tracking**: Real-time updates working
- **API Integration**: All endpoints functional
- **Frontend**: Complete user workflow tested

### Sample Data
- **Test File**: `yellow_tripdata_2021-01.parquet` (NYC taxi data)
- **File Size**: 20.6MB
- **Processing Time**: ~1-2 minutes
- **Output Format**: JSON transformation

## 🔒 Security Features

- **IAM Roles**: Least-privilege access policies
- **Presigned URLs**: Secure file transfer
- **CORS Configuration**: Controlled cross-origin access
- **Resource Isolation**: Unique naming conventions
- **API Security**: Gateway-level access control

## 📈 Performance & Scalability

### Auto-scaling Components
- **Lambda Functions**: Automatic scaling based on demand
- **DynamoDB**: Provisioned capacity with auto-scaling
- **S3 Storage**: Unlimited capacity
- **Glue Jobs**: Configurable worker allocation

### Cost Optimization
- **Pay-per-use**: Serverless architecture
- **S3 Lifecycle**: Automatic cleanup policies
- **Provisioned Capacity**: Predictable DynamoDB costs

## 🚀 Deployment Guide

### Infrastructure Deployment
1. Configure AWS credentials
2. Install dependencies: `npm install`
3. Build the project: `npm run build`
4. Deploy stack: `cdk deploy`

### Frontend Deployment
1. Navigate to frontend directory
2. Install dependencies: `npm install`
3. Start development server: `npm start`
4. Build for production: `npm run build`

## 🧪 Testing

### Unit Tests
```bash
cd cdk
npm test
```

### Integration Tests
```bash
# Test API endpoints
curl -X GET https://pe17r43i73.execute-api.us-east-1.amazonaws.com/prod/jobs

# Test file upload
# Use the frontend interface or API directly
```

## 📝 Configuration

### Environment Variables
- `AWS_REGION`: AWS deployment region (default: us-east-1)
- `BUCKET_NAME`: S3 bucket for file storage
- `TABLE_NAME`: DynamoDB table for job metadata
- `API_ENDPOINT`: API Gateway endpoint URL

### Customization
- Modify ETL logic in `scripts/etl-job-fixed.py`
- Update frontend styling in `frontend/src/App.tsx`
- Adjust infrastructure in `cdk/lib/cdk-stack.ts`

## 🔍 Monitoring & Logging

### CloudWatch Integration
- Lambda function logs
- Glue job execution logs
- API Gateway access logs
- DynamoDB metrics

### Status Tracking
- Job status in DynamoDB
- Real-time frontend updates
- Error handling and reporting

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🆘 Support

For issues and questions:
1. Check the [PROJECT_SUMMARY.md](PROJECT_SUMMARY.md) for detailed documentation
2. Review the architecture diagrams in `generated-diagrams/`
3. Check CloudWatch logs for debugging
4. Open an issue in the GitHub repository

## 🎯 Future Enhancements

- [ ] Advanced parquet processing with pandas/pyarrow
- [ ] Batch file processing capabilities
- [ ] CloudWatch dashboards and alarms
- [ ] Data validation and schema checking
- [ ] Multi-format output support
- [ ] Enhanced error recovery mechanisms

---

**Project Status**: ✅ COMPLETED SUCCESSFULLY

**Last Updated**: November 8, 2025  
**Version**: 1.0.0  
**AWS Resources**: 15+ components deployed  
**Testing Status**: End-to-end validated
