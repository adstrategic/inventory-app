#!/usr/bin/env node

/**
 * Quick test script to verify AWS S3 configuration
 * Run with: node scripts/test-aws-config.js
 */

require("dotenv").config();
const {
  S3Client,
  HeadBucketCommand,
  PutObjectCommand,
} = require("@aws-sdk/client-s3");

async function testAWSSetup() {
  console.log("🔍 Testing AWS S3 Configuration...\n");

  // Check environment variables
  const requiredVars = {
    AWS_REGION: process.env.AWS_REGION,
    AWS_S3_BUCKET_NAME: process.env.AWS_S3_BUCKET_NAME,
    AWS_ACCESS_KEY_ID: process.env.AWS_ACCESS_KEY_ID,
    AWS_SECRET_ACCESS_KEY: process.env.AWS_SECRET_ACCESS_KEY,
  };

  console.log("📋 Environment Variables Check:");
  let allPresent = true;
  for (const [key, value] of Object.entries(requiredVars)) {
    const status = value ? "✅" : "❌";
    const displayValue = value
      ? key.includes("SECRET")
        ? "***" + value.slice(-4)
        : value
      : "NOT SET";
    console.log(`  ${status} ${key}: ${displayValue}`);
    if (!value) allPresent = false;
  }

  if (!allPresent) {
    console.log("\n❌ Missing required environment variables!");
    console.log(
      "Please check your .env file and see AWS_SETUP.md for instructions.\n"
    );
    process.exit(1);
  }

  // Test AWS connection
  console.log("\n🔌 Testing AWS Connection...");
  try {
    const client = new S3Client({
      region: requiredVars.AWS_REGION,
      credentials: {
        accessKeyId: requiredVars.AWS_ACCESS_KEY_ID,
        secretAccessKey: requiredVars.AWS_SECRET_ACCESS_KEY,
      },
    });

    // Test 1: Check if target bucket exists and is accessible (this tests credentials + bucket access)
    console.log(
      `  Testing bucket access: ${requiredVars.AWS_S3_BUCKET_NAME}...`
    );
    try {
      await client.send(
        new HeadBucketCommand({ Bucket: requiredVars.AWS_S3_BUCKET_NAME })
      );
      console.log(`  ✅ Bucket exists and is accessible!`);
      console.log(`  ✅ Credentials are valid!`);
    } catch (error) {
      if (
        error.name === "NotFound" ||
        error.$metadata?.httpStatusCode === 404
      ) {
        console.log(
          `  ❌ Bucket "${requiredVars.AWS_S3_BUCKET_NAME}" not found!`
        );
        console.log(
          `     Please create the bucket in AWS Console or check the bucket name.`
        );
      } else if (
        error.name === "Forbidden" ||
        error.$metadata?.httpStatusCode === 403
      ) {
        console.log(
          `  ❌ Access denied to bucket "${requiredVars.AWS_S3_BUCKET_NAME}"!`
        );
        console.log(`     Please check IAM permissions for the user.`);
        console.log(
          `     Required permissions: s3:PutObject, s3:GetObject, s3:DeleteObject, s3:ListBucket`
        );
      } else if (error.name === "InvalidAccessKeyId") {
        console.log(`  ❌ Invalid AWS_ACCESS_KEY_ID!`);
        console.log(`     Please check your credentials.`);
      } else if (error.name === "SignatureDoesNotMatch") {
        console.log(`  ❌ Invalid AWS_SECRET_ACCESS_KEY!`);
        console.log(`     Please check your credentials.`);
      } else {
        console.log(`  ❌ Error accessing bucket: ${error.message}`);
      }
      process.exit(1);
    }

    // Test 2: Try a test upload (optional - just to verify write permissions)
    console.log(`  Testing write permissions...`);
    try {
      const testKey = `test-${Date.now()}.txt`;
      await client.send(
        new PutObjectCommand({
          Bucket: requiredVars.AWS_S3_BUCKET_NAME,
          Key: testKey,
          Body: "test",
          ContentType: "text/plain",
        })
      );
      console.log(`  ✅ Write permissions working!`);

      // Clean up test file
      const { DeleteObjectCommand } = require("@aws-sdk/client-s3");
      await client.send(
        new DeleteObjectCommand({
          Bucket: requiredVars.AWS_S3_BUCKET_NAME,
          Key: testKey,
        })
      );
      console.log(`  ✅ Cleanup successful!`);
    } catch (error) {
      console.log(`  ⚠️  Write test failed: ${error.message}`);
      console.log(`     This might indicate missing s3:PutObject permission.`);
      console.log(
        `     However, if HeadBucket worked, your basic setup is correct.`
      );
    }

    console.log(
      "\n✅ AWS S3 configuration is valid! Your setup is ready to use.\n"
    );
  } catch (error) {
    console.log(`\n❌ AWS Connection Error: ${error.message}`);
    if (error.code === "CredentialsError") {
      console.log("   Could not load credentials. Check your .env file.");
    }
    console.log(
      "\nPlease verify your credentials and see AWS_SETUP.md for help.\n"
    );
    process.exit(1);
  }
}

testAWSSetup().catch((error) => {
  console.error("Unexpected error:", error);
  process.exit(1);
});
