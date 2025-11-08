import sys
import boto3
import json
from datetime import datetime

# Get job arguments
job_id = sys.argv[1] if len(sys.argv) > 1 else 'd114c670-ce15-497a-9157-ff44cf357bb4'
bucket_name = sys.argv[2] if len(sys.argv) > 2 else 'etl-pipeline-bucket-110720252326'
table_name = sys.argv[3] if len(sys.argv) > 3 else 'etl-jobs-110720252326'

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
    print(f"Starting ETL job for job_id: {job_id}")
    
    # List objects to find the parquet file
    response = s3_client.list_objects_v2(Bucket=bucket_name, Prefix=f'input/{job_id}/')
    if 'Contents' not in response:
        raise Exception("No input file found")
    
    parquet_file = None
    for obj in response['Contents']:
        if obj['Key'].endswith('.parquet'):
            parquet_file = obj['Key']
            break
    
    if not parquet_file:
        raise Exception("No parquet file found in input directory")
    
    print(f"Found parquet file: {parquet_file}")
    
    # For this demo, create a simple JSON output with metadata
    # In a real scenario, you would use pandas or pyarrow to read the parquet file
    sample_data = [
        {"message": "ETL processing completed", "source_file": parquet_file, "processed_at": datetime.now().isoformat()},
        {"note": "This is a simplified ETL demo", "job_id": job_id}
    ]
    
    json_output = json.dumps(sample_data, indent=2)
    
    # Write JSON file to S3
    output_key = f'output/{job_id}/output.json'
    s3_client.put_object(
        Bucket=bucket_name,
        Key=output_key,
        Body=json_output,
        ContentType='application/json'
    )
    
    output_location = f's3://{bucket_name}/{output_key}'
    record_count = len(sample_data)
    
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
