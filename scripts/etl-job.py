import sys
import boto3
import pandas as pd
import json
from datetime import datetime
from awsglue.utils import getResolvedOptions

# Get job arguments
args = getResolvedOptions(sys.argv, ['job_id', 'bucket_name', 'table_name'])
job_id = args['job_id']
bucket_name = args['bucket_name']
table_name = args['table_name']

# Initialize AWS clients
s3_client = boto3.client('s3')
dynamodb_client = boto3.client('dynamodb')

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
    input_key = f'input/{job_id}/'
    
    # List objects to find the parquet file
    response = s3_client.list_objects_v2(Bucket=bucket_name, Prefix=input_key)
    if 'Contents' not in response:
        raise Exception("No input file found")
    
    parquet_file = None
    for obj in response['Contents']:
        if obj['Key'].endswith('.parquet'):
            parquet_file = obj['Key']
            break
    
    if not parquet_file:
        raise Exception("No parquet file found in input directory")
    
    # Download parquet file
    local_parquet_path = '/tmp/input.parquet'
    s3_client.download_file(bucket_name, parquet_file, local_parquet_path)
    
    # Read parquet file using pandas
    df = pd.read_parquet(local_parquet_path)
    
    # Convert to JSON records
    json_records = df.to_dict('records')
    
    # Convert to JSON string
    json_output = json.dumps(json_records, default=str, indent=2)
    
    # Write JSON to local file
    local_json_path = '/tmp/output.json'
    with open(local_json_path, 'w') as f:
        f.write(json_output)
    
    # Upload JSON file to S3
    output_key = f'output/{job_id}/output.json'
    s3_client.upload_file(local_json_path, bucket_name, output_key)
    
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
