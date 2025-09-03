import { NextResponse } from 'next/server';
import { S3Client, GetObjectCommand } from '@aws-sdk/client-s3';

// AWS S3 Configuration
const s3Client = new S3Client({
  region: process.env.AWS_REGION,
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID!,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY!,
  },
});

const BUCKET_NAME = process.env.AWS_S3_BUCKET_NAME;

export async function GET() {
  try {
    // Validate environment variables
    if (!process.env.AWS_REGION || !process.env.AWS_S3_BUCKET_NAME || 
        !process.env.AWS_ACCESS_KEY_ID || !process.env.AWS_SECRET_ACCESS_KEY) {
      return NextResponse.json(
        { 
          success: false,
          error: 'AWS credentials not configured' 
        },
        { status: 500 }
      );
    }

    // Fetch categories from S3
    const key = 'categories/categories.json';
    
    const getParams = {
      Bucket: BUCKET_NAME,
      Key: key,
    };

    const command = new GetObjectCommand(getParams);
    const result = await s3Client.send(command);
    
    // Convert stream to string
    const bodyString = await result.Body?.transformToString() || '';
    
    const categoriesData = JSON.parse(bodyString);
    
    // Return the categories data
    return NextResponse.json({
      success: true,
      data: categoriesData,
      metadata: {
        totalCount: categoriesData.totalCount,
        uploadTimestamp: categoriesData.uploadTimestamp,
        organizationId: categoriesData.metadata?.organizationId,
        source: categoriesData.metadata?.source,
        s3Key: key,
        lastModified: result.LastModified,
        etag: result.ETag
      }
    });

  } catch (error: unknown) {
    console.error('Error fetching categories from S3:', error);
    
    // Handle specific S3 errors
    if (error instanceof Error && error.name === 'NoSuchKey') {
      return NextResponse.json(
        { 
          success: false,
          error: 'Categories file not found in S3 bucket' 
        },
        { status: 404 }
      );
    }
    
    if (error instanceof Error && error.name === 'NoSuchBucket') {
      return NextResponse.json(
        { 
          success: false,
          error: 'S3 bucket not found' 
        },
        { status: 404 }
      );
    }
    
    if (error instanceof Error && error.name === 'AccessDenied') {
      return NextResponse.json(
        { 
          success: false,
          error: 'Access denied to S3 bucket' 
        },
        { status: 403 }
      );
    }
    
    // Generic error
    return NextResponse.json(
      { 
        success: false,
        error: 'Failed to fetch categories from S3',
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    );
  }
}
