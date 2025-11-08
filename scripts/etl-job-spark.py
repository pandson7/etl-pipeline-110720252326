import sys
import boto3
import json
from datetime import datetime
from awsglue.utils import getResolvedOptions
from pyspark.context import SparkContext
from awsglue.context import GlueContext
from awsglue.job import Job

# Get job arguments
args = getResolvedOptions(sys.argv, ['job_id', 'bucket_name', 'table_name'])
job_id = args['job_id']
bucket_name = args['bucket_name']
table_name = args['table_name']

# Initialize Spark and Glue contexts
sc = SparkContext()
glueContext = GlueContext(sc)
spark = glueContext.spark_session
job = Job(glueContext)

# Initialize AWS clients
dynamodb_client = boto3.client('dynamodb')
s3_client = boto3.client('s3')

def update_job_status(status, error_message=None, output_location=None, record_count=None):
    """Update job status in DynamoDB"""
    update_expression = 'SET #status = :status'
    expression_values = {':status': {'S': status}}
    expression_names = {'#status': 'status'}
    
    if status in ['SUCCEEDED', 'FAILED']:
        update_expression += ', end_time = :end_time'
        expression_values[':end_time'] = {'S': datetime.now().isoformat()}
    
    if error_message:
        update_expression += ', error_message = :error'
        expression_values[':error'] = {'S': error_message}
    
    if output_location:
        update_expression += ', output_location = :output'
        expression_values[':output'] = {'S': output_location}
    
    if record_count is not None:
        update_expression += ', record_count = :count'
        expression_values[':count'] = {'N': str(record_count)}
    
    dynamodb_client.update_item(
        TableName=table_name,
        Key={'job_id': {'S': job_id}},
        UpdateExpression=update_expression,
        ExpressionAttributeNames=expression_names,
        ExpressionAttributeValues=expression_values
    )

try:
    # Read parquet file from S3
    input_path = f's3://{bucket_name}/input/{job_id}/'
    
    # Read parquet file using Spark
    df = spark.read.parquet(input_path)
    
    # Convert to JSON
    json_rdd = df.toJSON()
    json_records = json_rdd.collect()
    
    # Convert to proper JSON format
    json_output = json.dumps([json.loads(record) for record in json_records], indent=2)
    
    # Write JSON to S3
    output_key = f'output/{job_id}/output.json'
    s3_client.put_object(
        Bucket=bucket_name,
        Key=output_key,
        Body=json_output,
        ContentType='application/json'
    )
    
    output_location = f's3://{bucket_name}/{output_key}'
    record_count = len(json_records)
    
    # Update job status to SUCCEEDED
    update_job_status('SUCCEEDED', output_location=output_location, record_count=record_count)
    
    print(f"ETL job completed successfully. Processed {record_count} records.")
    print(f"Output location: {output_location}")

except Exception as e:
    error_message = str(e)
    print(f"ETL job failed: {error_message}")
    
    # Update job status to FAILED
    update_job_status('FAILED', error_message=error_message)
    
    raise e

finally:
    job.commit()
