#!/usr/bin/env node

const { S3Client, PutObjectCommand, PutBucketPolicyCommand } = require('@aws-sdk/client-s3');
const fs = require('fs');
const path = require('path');
require('dotenv').config();

const s3Client = new S3Client({
  region: process.env.AWS_REGION,
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
  },
});

const BUCKET_NAME = process.env.AWS_S3_BUCKET_NAME;

async function setBucketPolicy() {
  try {
    const bucketPolicy = {
      Version: "2012-10-17",
      Statement: [
        {
          Sid: "PublicReadGetObject",
          Effect: "Allow",
          Principal: "*",
          Action: "s3:GetObject",
          Resource: `arn:aws:s3:::${BUCKET_NAME}/images/*`
        }
      ]
    };

    const command = new PutBucketPolicyCommand({
      Bucket: BUCKET_NAME,
      Policy: JSON.stringify(bucketPolicy)
    });

    await s3Client.send(command);
    console.log('✅ Bucket policy set for public read access to images');
    return true;
  } catch (error) {
    console.error('❌ Failed to set bucket policy:', error.message);
    return false;
  }
}

async function uploadImageToS3(imagePath, imageName) {
  try {
    const key = `images/${imageName}`;
    
    const uploadParams = {
      Bucket: BUCKET_NAME,
      Key: key,
      Body: fs.readFileSync(imagePath),
      ContentType: getContentType(imageName),
      Metadata: {
        'original-filename': imageName,
        'upload-timestamp': new Date().toISOString(),
      }
    };

    const command = new PutObjectCommand(uploadParams);
    const result = await s3Client.send(command);
    
    console.log(`✅ Uploaded image: ${imageName}`);
    console.log(`   📁 S3 Key: ${key}`);
    console.log(`   🔗 ETag: ${result.ETag}`);
    
    return {
      success: true,
      s3Key: key,
      s3Url: `https://${BUCKET_NAME}.s3.${process.env.AWS_REGION}.amazonaws.com/${key}`,
      etag: result.ETag
    };
  } catch (error) {
    console.error(`❌ Failed to upload image ${imageName}:`, error.message);
    return {
      success: false,
      imageName: imageName,
      error: error.message
    };
  }
}

function getContentType(filename) {
  const ext = path.extname(filename).toLowerCase();
  const contentTypes = {
    '.png': 'image/png',
    '.jpg': 'image/jpeg',
    '.jpeg': 'image/jpeg',
    '.gif': 'image/gif',
    '.webp': 'image/webp'
  };
  return contentTypes[ext] || 'application/octet-stream';
}

async function uploadAllImages() {
  const imagesDir = path.join(__dirname, '..', 'public', 'productImages');
  
  if (!fs.existsSync(imagesDir)) {
    throw new Error(`Images directory not found: ${imagesDir}`);
  }

  const imageFiles = fs.readdirSync(imagesDir).filter(file => {
    const ext = path.extname(file).toLowerCase();
    return ['.png', '.jpg', '.jpeg', '.gif', '.webp'].includes(ext);
  });

  console.log(`📸 Found ${imageFiles.length} images to upload\n`);

  const uploadResults = [];
  const imageUrlMap = new Map();

  for (let i = 0; i < imageFiles.length; i++) {
    const imageFile = imageFiles[i];
    const imagePath = path.join(imagesDir, imageFile);
    
    console.log(`📤 Uploading image ${i + 1}/${imageFiles.length}: ${imageFile}`);
    const result = await uploadImageToS3(imagePath, imageFile);
    uploadResults.push(result);
    
    if (result.success) {
      imageUrlMap.set(imageFile, result.s3Url);
    }
    
    if (i < imageFiles.length - 1) {
      await new Promise(resolve => setTimeout(resolve, 100));
    }
  }

  return { uploadResults, imageUrlMap };
}

function updateProductsWithS3Urls(products, imageUrlMap) {
  return products.map(product => {
    const currentImagePath = product.image;
    const filename = path.basename(currentImagePath);
    const s3ImageUrl = imageUrlMap.get(filename);
    
    if (s3ImageUrl) {
      return {
        ...product,
        image: s3ImageUrl
      };
    } else {
      console.warn(`⚠️  No S3 URL found for image: ${filename} (Product ID: ${product.id})`);
      return product;
    }
  });
}

async function uploadProductsToS3(products) {
  try {
    const key = 'products/products.json';
    
    const uploadParams = {
      Bucket: BUCKET_NAME,
      Key: key,
      Body: JSON.stringify({
        products: products,
        totalCount: products.length,
        uploadTimestamp: new Date().toISOString(),
        metadata: {
          source: 'Items.json',
          imagesUploaded: true,
          s3ImageUrls: true
        }
      }, null, 2),
      ContentType: 'application/json',
      Metadata: {
        'total-products': products.length.toString(),
        'upload-timestamp': new Date().toISOString(),
      }
    };

    const command = new PutObjectCommand(uploadParams);
    const result = await s3Client.send(command);
    
    console.log(`✅ Uploaded products to S3`);
    console.log(`   📁 S3 Key: ${key}`);
    console.log(`   📊 Total Products: ${products.length}`);
    console.log(`   🔗 ETag: ${result.ETag}`);
    
    return {
      success: true,
      s3Key: key,
      totalCount: products.length,
      etag: result.ETag
    };
  } catch (error) {
    console.error(`❌ Failed to upload products:`, error.message);
    return {
      success: false,
      error: error.message
    };
  }
}

async function main() {
  console.log('🚀 Starting products and images seeding to S3...\n');
  
  const requiredEnvVars = ['AWS_REGION', 'AWS_S3_BUCKET_NAME', 'AWS_ACCESS_KEY_ID', 'AWS_SECRET_ACCESS_KEY'];
  const missingVars = requiredEnvVars.filter(varName => !process.env[varName]);
  
  if (missingVars.length > 0) {
    console.error('❌ Missing required environment variables:');
    missingVars.forEach(varName => console.error(`   - ${varName}`));
    console.error('\nPlease set these environment variables in your .env file or system environment.');
    process.exit(1);
  }

  console.log('✅ Environment variables validated');
  console.log(`   🌍 Region: ${process.env.AWS_REGION}`);
  console.log(`   🪣 Bucket: ${process.env.AWS_S3_BUCKET_NAME}\n`);

  try {
    const itemsPath = path.join(__dirname, '..', 'src', 'app', 'api', 'products', 'Items.json');
    
    if (!fs.existsSync(itemsPath)) {
      throw new Error(`Items.json file not found at: ${itemsPath}`);
    }

    console.log('📖 Reading products from Items.json...');
    const itemsData = JSON.parse(fs.readFileSync(itemsPath, 'utf8'));
    const products = itemsData.products || [];
    
    if (products.length === 0) {
      throw new Error('No products found in Items.json');
    }

    console.log(`✅ Found ${products.length} products\n`);

    console.log('🔧 Step 1: Setting bucket policy for public access...\n');
    await setBucketPolicy();

    console.log('\n📸 Step 2: Uploading images to S3...\n');
    const { uploadResults, imageUrlMap } = await uploadAllImages();

    console.log('\n🔄 Step 3: Updating products with S3 image URLs...\n');
    const updatedProducts = updateProductsWithS3Urls(products, imageUrlMap);

    console.log('📦 Step 4: Uploading products data to S3...\n');
    const productsResult = await uploadProductsToS3(updatedProducts);

    console.log('\n📊 Seeding Summary:');
    console.log('='.repeat(60));
    
    const successfulImageUploads = uploadResults.filter(r => r.success).length;
    const failedImageUploads = uploadResults.filter(r => !r.success).length;
    
    console.log(`📸 Images uploaded: ${successfulImageUploads}/${uploadResults.length}`);
    console.log(`❌ Failed image uploads: ${failedImageUploads}`);
    console.log(`📦 Products uploaded: ${productsResult.success ? '✅ Success' : '❌ Failed'}`);
    
    if (failedImageUploads > 0) {
      console.log('\n❌ Failed image uploads:');
      uploadResults
        .filter(r => !r.success)
        .forEach(r => console.log(`   - ${r.imageName}: ${r.error}`));
    }

    if (productsResult.success) {
      console.log('\n🎉 Products and images seeding completed!');
      console.log(`\n📋 S3 Objects created:`);
      console.log(`   - products/products.json (${products.length} products)`);
      console.log(`   - images/* (${successfulImageUploads} image files)`);
      
      console.log('\n🔗 Sample S3 URLs:');
      console.log(`   Products: https://${BUCKET_NAME}.s3.${process.env.AWS_REGION}.amazonaws.com/products/products.json`);
      if (imageUrlMap.size > 0) {
        const firstImage = Array.from(imageUrlMap.values())[0];
        console.log(`   Images: ${firstImage}`);
      }
    }

  } catch (error) {
    console.error('\n❌ Script failed:', error.message);
    process.exit(1);
  }
}

if (require.main === module) {
  main().catch(error => {
    console.error('💥 Unexpected error:', error);
    process.exit(1);
  });
}

module.exports = {
  uploadImageToS3,
  uploadAllImages,
  updateProductsWithS3Urls,
  uploadProductsToS3,
  main
};
