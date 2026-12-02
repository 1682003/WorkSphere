import {
  S3Client,
  PutObjectCommand,
  GetObjectCommand,
} from "@aws-sdk/client-s3";

import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { randomUUID } from "node:crypto";
import { env } from "../../config/env.js";

function getClient() {
  if (
    !env.awsAccessKeyId ||
    !env.awsSecretAccessKey ||
    !env.s3BucketName
  ) {
    throw new Error("Object storage is not configured.");
  }

  return new S3Client({
    region: env.awsRegion,
    credentials: {
      accessKeyId: env.awsAccessKeyId,
      secretAccessKey: env.awsSecretAccessKey,
    },
  });
}

export async function uploadObject(
  content: Buffer,
  contentType: string,
  filename: string
) {
  const client = getClient();
  const key = `uploads/${randomUUID()}`;

  await client.send(new PutObjectCommand({
    Bucket: env.s3BucketName,
    Key: key,
    Body: content,
    ContentType: contentType,
  }));

  return { key, filename };
}

export async function createDownloadUrl(key: string) {
  const client = getClient();

  return getSignedUrl(
    client,
    new GetObjectCommand({
      Bucket: env.s3BucketName,
      Key: key,
    }),
    { expiresIn: 300 }
  );
}
