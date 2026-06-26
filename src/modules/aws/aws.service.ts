import { ConfigService } from "@nestjs/config";
import { S3Client, PutObjectCommand } from '@aws-sdk/client-s3';

export class AwsService {
    
    constructor(private readonly configService: ConfigService) { }

    async uploadAnyFile(params: {
        path: string;
        key: string;
        body: string | Uint8Array | Buffer;
        contentType?: string;
    }): Promise<string> {
        const mime = require('mime-types');
        const dataAws = {
            bucket: process.env.AWS_BUCKET_NAME,
            region: process.env.AWS_REGION
        };
        const s3 = new S3Client({
            region: dataAws.region,
            credentials: {
                accessKeyId: process.env.AWS_ACCESS_KEY || '',
                secretAccessKey: process.env.AWS_SECRET_KEY || ''
            }
        });
        let contentType = params.contentType;
        if (!contentType) {
            contentType = mime.lookup(params.key) || 'application/octet-stream';
        }
        const pathModule = require('path');
        let cleanKey = (params.key || '').replace(/^\/+/, '');
        if (!pathModule.extname(cleanKey)) {
            const mimeExt = mime.extension(contentType || params.contentType || '') || '';
            if (mimeExt) { cleanKey = `${cleanKey}.${mimeExt}`; }
        }
        const objectKey = `${params.path}/${cleanKey}`
        const command = new PutObjectCommand({
            Bucket: dataAws.bucket,
            Key: objectKey,
            Body: params.body,
            ContentType: contentType,
        });
        await s3.send(command);
        const encodedKey = encodeURI(objectKey);
        return `https://${dataAws.bucket}.s3.${dataAws.region}.amazonaws.com/${encodedKey}`;
    }

    getTimestamp() {
        const now = new Date();
        const year = now.getFullYear();
        const month = String(now.getMonth() + 1).padStart(2, '0');
        const day = String(now.getDate()).padStart(2, '0');
        const hours = String(now.getHours()).padStart(2, '0');
        const minutes = String(now.getMinutes()).padStart(2, '0');
        const seconds = String(now.getSeconds()).padStart(2, '0');
        return `${year}${month}${day}_${hours}${minutes}${seconds}`;
    }
}