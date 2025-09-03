import { NextRequest, NextResponse } from 'next/server';
import { S3Client, PutObjectCommand } from '@aws-sdk/client-s3';

const s3Client = new S3Client({
  region: process.env.AWS_REGION,
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID!,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY!,
  },
});

const BUCKET_NAME = process.env.AWS_S3_BUCKET_NAME;

function getContentType(filename: string): string {
  const ext = filename.toLowerCase().split('.').pop();
  const contentTypes: Record<string, string> = {
    'jpg': 'image/jpeg',
    'jpeg': 'image/jpeg',
    'png': 'image/png',
    'gif': 'image/gif',
    'webp': 'image/webp',
    'svg': 'image/svg+xml',
  };
  return contentTypes[ext || ''] || 'application/octet-stream';
}

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const files = formData.getAll('images') as File[];
    
    if (!files || files.length === 0) {
      return NextResponse.json({ success: false, error: 'No files uploaded' }, { status: 400 });
    }

    const uploadedImages: string[] = [];

    for (const file of files) {
      // Validate file type
      if (!file.type.startsWith('image/')) {
        continue; // Skip non-image files
      }

      // Generate unique filename
      const timestamp = Date.now();
      const randomString = Math.random().toString(36).substring(2, 15);
      const extension = file.name.split('.').pop() || 'jpg';
      const filename = `${timestamp}_${randomString}.${extension}`;
      
      // S3 key
      const s3Key = `images/${filename}`;
      
      // Convert file to buffer
      const bytes = await file.arrayBuffer();
      const buffer = Buffer.from(bytes);
      
      // Upload to S3
      const uploadParams = {
        Bucket: BUCKET_NAME,
        Key: s3Key,
        Body: buffer,
        ContentType: getContentType(filename),
        Metadata: {
          'original-filename': file.name,
          'upload-timestamp': new Date().toISOString(),
        }
      };

      const command = new PutObjectCommand(uploadParams);
      await s3Client.send(command);
      
      // Generate S3 URL
      const s3Url = `https://${BUCKET_NAME}.s3.${process.env.AWS_REGION}.amazonaws.com/${s3Key}`;
      uploadedImages.push(s3Url);
    }

    if (uploadedImages.length === 0) {
      return NextResponse.json({ success: false, error: 'No valid images uploaded' }, { status: 400 });
    }

    return NextResponse.json({ 
      success: true, 
      images: uploadedImages,
      message: `${uploadedImages.length} image(s) uploaded successfully to S3`
    });

  } catch (error) {
    console.error('Error uploading images to S3:', error);
    return NextResponse.json({ 
      success: false, 
      error: 'Failed to upload images to S3' 
    }, { status: 500 });
  }
}
