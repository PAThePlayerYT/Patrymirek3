import { S3Client, PutObjectCommand, GetObjectCommand, DeleteObjectCommand } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import dotenv from 'dotenv';

dotenv.config();

const s3Client = new S3Client({
  region: process.env.AWS_REGION as string,
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID as string,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY as string,
  },
});

const BUCKET_NAME = process.env.AWS_S3_BUCKET_NAME as string;

/**
 * Uploads a file to AWS S3.
 * @param fileBuffer - The file content as a Buffer.
 * @param fileName - The desired file name in S3.
 * @param mimetype - The MIME type of the file.
 * @returns The S3 key of the uploaded file.
 */
export const uploadFileToS3 = async (fileBuffer: Buffer, fileName: string, mimetype: string): Promise<string> => {
  const uploadParams = {
    Bucket: BUCKET_NAME,
    Key: fileName,
    Body: fileBuffer,
    ContentType: mimetype,
  };

  await s3Client.send(new PutObjectCommand(uploadParams));
  return fileName;
};

/**
 * Generates a pre-signed URL to view a file from S3.
 * @param fileKey - The S3 key of the file.
 * @returns A promise that resolves to the pre-signed URL.
 */
export const getSignedUrlForFile = async (fileKey: string): Promise<string> => {
  const getParams = {
    Bucket: BUCKET_NAME,
    Key: fileKey,
  };
  const command = new GetObjectCommand(getParams);
  const url = await getSignedUrl(s3Client, command, { expiresIn: 3600 }); // URL valid for 1 hour
  return url;
};

/**
 * Deletes a file from AWS S3.
 * @param fileKey - The S3 key of the file to delete.
 */
export const deleteFileFromS3 = async (fileKey: string): Promise<void> => {
  const deleteParams = {
    Bucket: BUCKET_NAME,
    Key: fileKey,
  };
  await s3Client.send(new DeleteObjectCommand(deleteParams));
};
