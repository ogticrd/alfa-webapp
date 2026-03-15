import { Injectable, InternalServerErrorException } from '@nestjs/common';
import {
  GetObjectCommand,
  PutObjectCommand,
  S3Client,
} from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import { mkdir, writeFile } from 'fs/promises';
import { dirname, join } from 'path';

@Injectable()
export class StorageService {
  private readonly client?: S3Client;
  private readonly bucket?: string;
  private readonly localStorageDir?: string;

  constructor() {
    const endpoint = process.env.S3_ENDPOINT;
    const accessKey = process.env.S3_ACCESS_KEY;
    const secretKey = process.env.S3_SECRET_KEY;
    const region = process.env.S3_REGION || 'us-east-1';
    const bucket = process.env.S3_BUCKET;

    if (endpoint && accessKey && secretKey && bucket) {
      this.bucket = bucket;
      this.client = new S3Client({
        region,
        endpoint,
        forcePathStyle: true,
        credentials: {
          accessKeyId: accessKey,
          secretAccessKey: secretKey,
        },
      });
      return;
    }

    this.localStorageDir =
      process.env.LOCAL_STORAGE_DIR || join(process.cwd(), '.storage');
  }

  async uploadObject(key: string, body: Buffer, contentType: string) {
    if (!this.client || !this.bucket) {
      if (!this.localStorageDir) {
        throw new InternalServerErrorException('Storage is not configured');
      }

      const targetPath = join(this.localStorageDir, key);
      await mkdir(dirname(targetPath), { recursive: true });
      await writeFile(targetPath, body);
      await writeFile(`${targetPath}.meta`, contentType);
      return;
    }

    try {
      await this.client.send(
        new PutObjectCommand({
          Bucket: this.bucket,
          Key: key,
          Body: body,
          ContentType: contentType,
        }),
      );
    } catch {
      throw new InternalServerErrorException('Failed to store evidence');
    }
  }

  async getSignedUrl(key: string) {
    if (!this.client || !this.bucket) {
      const baseUrl = process.env.API_BASE_URL || 'http://localhost:3001';
      return `${baseUrl}/api/v1/internal/storage/${encodeURIComponent(key)}`;
    }

    try {
      return await getSignedUrl(
        this.client,
        new GetObjectCommand({
          Bucket: this.bucket,
          Key: key,
        }),
        { expiresIn: 60 * 10 },
      );
    } catch {
      throw new InternalServerErrorException('Failed to create evidence URL');
    }
  }
}
