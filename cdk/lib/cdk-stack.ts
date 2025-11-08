import * as cdk from 'aws-cdk-lib';
import * as s3 from 'aws-cdk-lib/aws-s3';
import * as dynamodb from 'aws-cdk-lib/aws-dynamodb';
import * as lambda from 'aws-cdk-lib/aws-lambda';
import * as apigateway from 'aws-cdk-lib/aws-apigateway';
import * as iam from 'aws-cdk-lib/aws-iam';
import * as glue from '@aws-cdk/aws-glue-alpha';
import { Construct } from 'constructs';

export class CdkStack extends cdk.Stack {
  constructor(scope: Construct, id: string, props?: cdk.StackProps) {
    super(scope, id, props);

    const suffix = '110720252326';

    // S3 Buckets
    const etlBucket = new s3.Bucket(this, `EtlBucket${suffix}`, {
      bucketName: `etl-pipeline-bucket-${suffix}`,
      cors: [{
        allowedMethods: [s3.HttpMethods.GET, s3.HttpMethods.POST, s3.HttpMethods.PUT],
        allowedOrigins: ['*'],
        allowedHeaders: ['*'],
      }],
      removalPolicy: cdk.RemovalPolicy.DESTROY,
      autoDeleteObjects: true,
    });

    // DynamoDB Table
    const jobsTable = new dynamodb.Table(this, `JobsTable${suffix}`, {
      tableName: `etl-jobs-${suffix}`,
      partitionKey: { name: 'job_id', type: dynamodb.AttributeType.STRING },
      billingMode: dynamodb.BillingMode.PROVISIONED,
      readCapacity: 5,
      writeCapacity: 5,
      removalPolicy: cdk.RemovalPolicy.DESTROY,
    });

    jobsTable.addGlobalSecondaryIndex({
      indexName: 'status-index',
      partitionKey: { name: 'status', type: dynamodb.AttributeType.STRING },
      readCapacity: 5,
      writeCapacity: 5,
    });

    // Glue Service Role
    const glueRole = new iam.Role(this, `GlueRole${suffix}`, {
      assumedBy: new iam.ServicePrincipal('glue.amazonaws.com'),
      managedPolicies: [
        iam.ManagedPolicy.fromAwsManagedPolicyName('service-role/AWSGlueServiceRole'),
      ],
    });

    etlBucket.grantReadWrite(glueRole);
    jobsTable.grantReadWriteData(glueRole);

    // Lambda Execution Role
    const lambdaRole = new iam.Role(this, `LambdaRole${suffix}`, {
      assumedBy: new iam.ServicePrincipal('lambda.amazonaws.com'),
      managedPolicies: [
        iam.ManagedPolicy.fromAwsManagedPolicyName('service-role/AWSLambdaBasicExecutionRole'),
      ],
    });

    etlBucket.grantReadWrite(lambdaRole);
    jobsTable.grantReadWriteData(lambdaRole);
    lambdaRole.addToPolicy(new iam.PolicyStatement({
      actions: ['glue:StartJobRun', 'glue:GetJobRun', 'glue:GetJob'],
      resources: ['*'],
    }));

    // Lambda Functions
    const uploadHandler = new lambda.Function(this, `UploadHandler${suffix}`, {
      runtime: lambda.Runtime.NODEJS_22_X,
      handler: 'index.handler',
      code: lambda.Code.fromInline(`
const { S3Client, PutObjectCommand } = require('@aws-sdk/client-s3');
const { getSignedUrl } = require('@aws-sdk/s3-request-presigner');
const { DynamoDBClient, PutItemCommand } = require('@aws-sdk/client-dynamodb');
const { randomUUID } = require('crypto');

const s3 = new S3Client({});
const dynamodb = new DynamoDBClient({});

exports.handler = async (event) => {
  const headers = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Access-Control-Allow-Methods': 'POST, OPTIONS'
  };

  if (event.httpMethod === 'OPTIONS') {
    return { statusCode: 200, headers };
  }

  try {
    const { fileName } = JSON.parse(event.body);
    const jobId = randomUUID();
    const key = \`input/\${jobId}/\${fileName}\`;

    const command = new PutObjectCommand({
      Bucket: process.env.BUCKET_NAME,
      Key: key,
      ContentType: 'application/octet-stream'
    });

    const uploadUrl = await getSignedUrl(s3, command, { expiresIn: 3600 });

    await dynamodb.send(new PutItemCommand({
      TableName: process.env.TABLE_NAME,
      Item: {
        job_id: { S: jobId },
        file_name: { S: fileName },
        status: { S: 'SUBMITTED' },
        start_time: { S: new Date().toISOString() },
        input_location: { S: \`s3://\${process.env.BUCKET_NAME}/\${key}\` }
      }
    }));

    return {
      statusCode: 200,
      headers,
      body: JSON.stringify({ jobId, uploadUrl })
    };
  } catch (error) {
    return {
      statusCode: 500,
      headers,
      body: JSON.stringify({ error: error.message })
    };
  }
};
      `),
      environment: {
        BUCKET_NAME: etlBucket.bucketName,
        TABLE_NAME: jobsTable.tableName,
      },
      role: lambdaRole,
    });

    const etlTrigger = new lambda.Function(this, `EtlTrigger${suffix}`, {
      runtime: lambda.Runtime.NODEJS_22_X,
      handler: 'index.handler',
      code: lambda.Code.fromInline(`
const { GlueClient, StartJobRunCommand } = require('@aws-sdk/client-glue');
const { DynamoDBClient, UpdateItemCommand } = require('@aws-sdk/client-dynamodb');

const glue = new GlueClient({});
const dynamodb = new DynamoDBClient({});

exports.handler = async (event) => {
  const headers = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Access-Control-Allow-Methods': 'POST, OPTIONS'
  };

  if (event.httpMethod === 'OPTIONS') {
    return { statusCode: 200, headers };
  }

  try {
    const { jobId } = JSON.parse(event.body);

    const jobRun = await glue.send(new StartJobRunCommand({
      JobName: process.env.GLUE_JOB_NAME,
      Arguments: {
        '--job_id': jobId,
        '--bucket_name': process.env.BUCKET_NAME,
        '--table_name': process.env.TABLE_NAME
      }
    }));

    await dynamodb.send(new UpdateItemCommand({
      TableName: process.env.TABLE_NAME,
      Key: { job_id: { S: jobId } },
      UpdateExpression: 'SET #status = :status, glue_job_run_id = :runId',
      ExpressionAttributeNames: { '#status': 'status' },
      ExpressionAttributeValues: {
        ':status': { S: 'RUNNING' },
        ':runId': { S: jobRun.JobRunId }
      }
    }));

    return {
      statusCode: 200,
      headers,
      body: JSON.stringify({ jobRunId: jobRun.JobRunId })
    };
  } catch (error) {
    return {
      statusCode: 500,
      headers,
      body: JSON.stringify({ error: error.message })
    };
  }
};
      `),
      environment: {
        BUCKET_NAME: etlBucket.bucketName,
        TABLE_NAME: jobsTable.tableName,
        GLUE_JOB_NAME: `etl-job-${suffix}`,
      },
      role: lambdaRole,
    });

    const statusMonitor = new lambda.Function(this, `StatusMonitor${suffix}`, {
      runtime: lambda.Runtime.NODEJS_22_X,
      handler: 'index.handler',
      code: lambda.Code.fromInline(`
const { DynamoDBClient, GetItemCommand, ScanCommand } = require('@aws-sdk/client-dynamodb');

const dynamodb = new DynamoDBClient({});

exports.handler = async (event) => {
  const headers = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Access-Control-Allow-Methods': 'GET, OPTIONS'
  };

  if (event.httpMethod === 'OPTIONS') {
    return { statusCode: 200, headers };
  }

  try {
    if (event.pathParameters?.id) {
      const result = await dynamodb.send(new GetItemCommand({
        TableName: process.env.TABLE_NAME,
        Key: { job_id: { S: event.pathParameters.id } }
      }));

      if (!result.Item) {
        return {
          statusCode: 404,
          headers,
          body: JSON.stringify({ error: 'Job not found' })
        };
      }

      const job = {
        jobId: result.Item.job_id.S,
        fileName: result.Item.file_name.S,
        status: result.Item.status.S,
        startTime: result.Item.start_time.S,
        endTime: result.Item.end_time?.S,
        outputLocation: result.Item.output_location?.S,
        errorMessage: result.Item.error_message?.S
      };

      return {
        statusCode: 200,
        headers,
        body: JSON.stringify(job)
      };
    } else {
      const result = await dynamodb.send(new ScanCommand({
        TableName: process.env.TABLE_NAME
      }));

      const jobs = result.Items.map(item => ({
        jobId: item.job_id.S,
        fileName: item.file_name.S,
        status: item.status.S,
        startTime: item.start_time.S,
        endTime: item.end_time?.S,
        outputLocation: item.output_location?.S
      }));

      return {
        statusCode: 200,
        headers,
        body: JSON.stringify(jobs)
      };
    }
  } catch (error) {
    return {
      statusCode: 500,
      headers,
      body: JSON.stringify({ error: error.message })
    };
  }
};
      `),
      environment: {
        TABLE_NAME: jobsTable.tableName,
      },
      role: lambdaRole,
    });

    const downloadHandler = new lambda.Function(this, `DownloadHandler${suffix}`, {
      runtime: lambda.Runtime.NODEJS_22_X,
      handler: 'index.handler',
      code: lambda.Code.fromInline(`
const { S3Client, GetObjectCommand } = require('@aws-sdk/client-s3');
const { getSignedUrl } = require('@aws-sdk/s3-request-presigner');

const s3 = new S3Client({});

exports.handler = async (event) => {
  const headers = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Access-Control-Allow-Methods': 'GET, OPTIONS'
  };

  if (event.httpMethod === 'OPTIONS') {
    return { statusCode: 200, headers };
  }

  try {
    const jobId = event.pathParameters.id;
    const key = \`output/\${jobId}/output.json\`;

    const command = new GetObjectCommand({
      Bucket: process.env.BUCKET_NAME,
      Key: key
    });

    const downloadUrl = await getSignedUrl(s3, command, { expiresIn: 3600 });

    return {
      statusCode: 200,
      headers,
      body: JSON.stringify({ downloadUrl })
    };
  } catch (error) {
    return {
      statusCode: 500,
      headers,
      body: JSON.stringify({ error: error.message })
    };
  }
};
      `),
      environment: {
        BUCKET_NAME: etlBucket.bucketName,
      },
      role: lambdaRole,
    });

    // API Gateway
    const api = new apigateway.RestApi(this, `EtlApi${suffix}`, {
      restApiName: `etl-pipeline-api-${suffix}`,
      defaultCorsPreflightOptions: {
        allowOrigins: apigateway.Cors.ALL_ORIGINS,
        allowMethods: apigateway.Cors.ALL_METHODS,
        allowHeaders: ['Content-Type', 'Authorization'],
      },
    });

    api.root.addResource('upload').addMethod('POST', new apigateway.LambdaIntegration(uploadHandler));
    api.root.addResource('trigger-etl').addMethod('POST', new apigateway.LambdaIntegration(etlTrigger));
    
    const jobsResource = api.root.addResource('jobs');
    jobsResource.addMethod('GET', new apigateway.LambdaIntegration(statusMonitor));
    jobsResource.addResource('{id}').addMethod('GET', new apigateway.LambdaIntegration(statusMonitor));
    
    const downloadResource = api.root.addResource('download');
    downloadResource.addResource('{id}').addMethod('GET', new apigateway.LambdaIntegration(downloadHandler));

    // Glue Job
    const glueJob = new glue.PythonShellJob(this, `EtlJob${suffix}`, {
      jobName: `etl-job-${suffix}`,
      script: glue.Code.fromAsset('../scripts/etl-job.py'),
      role: glueRole,
      maxRetries: 0,
      timeout: cdk.Duration.minutes(60),
    });

    // Outputs
    new cdk.CfnOutput(this, 'ApiUrl', {
      value: api.url,
      description: 'API Gateway URL',
    });

    new cdk.CfnOutput(this, 'BucketName', {
      value: etlBucket.bucketName,
      description: 'S3 Bucket Name',
    });
  }
}
