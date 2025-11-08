#!/bin/bash

API_ID="pe17r43i73"
ROOT_ID="u9f83pwjx8"
REGION="us-east-1"

# Create upload resource
UPLOAD_ID=$(aws apigateway create-resource --rest-api-id $API_ID --parent-id $ROOT_ID --path-part upload --region $REGION --query 'id' --output text)
echo "Upload resource ID: $UPLOAD_ID"

# Create upload POST method
aws apigateway put-method --rest-api-id $API_ID --resource-id $UPLOAD_ID --http-method POST --authorization-type NONE --region $REGION

# Create upload integration
aws apigateway put-integration --rest-api-id $API_ID --resource-id $UPLOAD_ID --http-method POST --type AWS_PROXY --integration-http-method POST --uri "arn:aws:apigateway:$REGION:lambda:path/2015-03-31/functions/arn:aws:lambda:$REGION:438431148052:function:upload-handler-110720252326/invocations" --region $REGION

# Add Lambda permission for upload
aws lambda add-permission --function-name upload-handler-110720252326 --statement-id api-gateway-upload --action lambda:InvokeFunction --principal apigateway.amazonaws.com --source-arn "arn:aws:execute-api:$REGION:438431148052:$API_ID/*/*" --region $REGION

# Create trigger-etl resource
TRIGGER_ID=$(aws apigateway create-resource --rest-api-id $API_ID --parent-id $ROOT_ID --path-part trigger-etl --region $REGION --query 'id' --output text)
echo "Trigger resource ID: $TRIGGER_ID"

# Create trigger POST method
aws apigateway put-method --rest-api-id $API_ID --resource-id $TRIGGER_ID --http-method POST --authorization-type NONE --region $REGION

# Create trigger integration
aws apigateway put-integration --rest-api-id $API_ID --resource-id $TRIGGER_ID --http-method POST --type AWS_PROXY --integration-http-method POST --uri "arn:aws:apigateway:$REGION:lambda:path/2015-03-31/functions/arn:aws:lambda:$REGION:438431148052:function:etl-trigger-110720252326/invocations" --region $REGION

# Add Lambda permission for trigger
aws lambda add-permission --function-name etl-trigger-110720252326 --statement-id api-gateway-trigger --action lambda:InvokeFunction --principal apigateway.amazonaws.com --source-arn "arn:aws:execute-api:$REGION:438431148052:$API_ID/*/*" --region $REGION

# Create jobs resource
JOBS_ID=$(aws apigateway create-resource --rest-api-id $API_ID --parent-id $ROOT_ID --path-part jobs --region $REGION --query 'id' --output text)
echo "Jobs resource ID: $JOBS_ID"

# Create jobs GET method
aws apigateway put-method --rest-api-id $API_ID --resource-id $JOBS_ID --http-method GET --authorization-type NONE --region $REGION

# Create jobs integration
aws apigateway put-integration --rest-api-id $API_ID --resource-id $JOBS_ID --http-method GET --type AWS_PROXY --integration-http-method POST --uri "arn:aws:apigateway:$REGION:lambda:path/2015-03-31/functions/arn:aws:lambda:$REGION:438431148052:function:status-monitor-110720252326/invocations" --region $REGION

# Add Lambda permission for jobs
aws lambda add-permission --function-name status-monitor-110720252326 --statement-id api-gateway-jobs --action lambda:InvokeFunction --principal apigateway.amazonaws.com --source-arn "arn:aws:execute-api:$REGION:438431148052:$API_ID/*/*" --region $REGION

# Create download resource
DOWNLOAD_ID=$(aws apigateway create-resource --rest-api-id $API_ID --parent-id $ROOT_ID --path-part download --region $REGION --query 'id' --output text)
echo "Download resource ID: $DOWNLOAD_ID"

# Create download/{id} resource
DOWNLOAD_ITEM_ID=$(aws apigateway create-resource --rest-api-id $API_ID --parent-id $DOWNLOAD_ID --path-part '{id}' --region $REGION --query 'id' --output text)
echo "Download item resource ID: $DOWNLOAD_ITEM_ID"

# Create download GET method
aws apigateway put-method --rest-api-id $API_ID --resource-id $DOWNLOAD_ITEM_ID --http-method GET --authorization-type NONE --region $REGION

# Create download integration
aws apigateway put-integration --rest-api-id $API_ID --resource-id $DOWNLOAD_ITEM_ID --http-method GET --type AWS_PROXY --integration-http-method POST --uri "arn:aws:apigateway:$REGION:lambda:path/2015-03-31/functions/arn:aws:lambda:$REGION:438431148052:function:download-handler-110720252326/invocations" --region $REGION

# Add Lambda permission for download
aws lambda add-permission --function-name download-handler-110720252326 --statement-id api-gateway-download --action lambda:InvokeFunction --principal apigateway.amazonaws.com --source-arn "arn:aws:execute-api:$REGION:438431148052:$API_ID/*/*" --region $REGION

# Deploy API
aws apigateway create-deployment --rest-api-id $API_ID --stage-name prod --region $REGION

echo "API Gateway setup complete!"
echo "API URL: https://$API_ID.execute-api.$REGION.amazonaws.com/prod"
