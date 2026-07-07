import { Injectable, HttpException, HttpStatus } from '@nestjs/common';
import axios from 'axios';
import { PDFDocument, rgb } from 'pdf-lib';
import { AwsService } from '../aws/aws.service';

const logoSparkUrl = 'https://app-spark-enterprise.s3.us-east-2.amazonaws.com/assets/app/spark.png';

@Injectable()
export class EditPdfService {

    constructor() { }

    async obtenerBonoSinLogo(items: { id: string; url: string }[], urlLogo: string, tipoPdf: string): Promise<{ id: string; url: string, newUrl: string }[]> {
        let urlsLimpios: { id: string; url: string, newUrl: string }[] = [];
        let index = 0;
        for (const item of items) {
            try {
                const response = await axios.get(item.url, { responseType: 'arraybuffer' });
                const pdfBytes = Buffer.from(response.data);
                let cleaned: string;
                if (tipoPdf === 'horizontal') {
                    cleaned = await this.quitarLogoAprecio(pdfBytes, item.id, urlLogo);
                } else if (tipoPdf === 'vertical') {
                    cleaned = await this.quitarLogoAprecio1(pdfBytes, item.id, urlLogo);
                } else {
                    cleaned = '';
                    continue;
                }
                index++;
                console.log(`Processed PDF for ${item.id}, ${index}/${items.length}`);
                urlsLimpios.push({ id: item.id, url: item.url, newUrl: cleaned });
            } catch (itemErr) {
                console.warn(`Failed to process PDF for ${item.id}:`, itemErr);
                index++;
                urlsLimpios.push({ id: item.id, url: item.url, newUrl: '' });
                continue;
            }
        }
        return urlsLimpios;
    }

    private async quitarLogoAprecio(pdfBytes: Buffer, cedula: string, logoUrl: string): Promise<string> {
        const pdfDoc = await PDFDocument.load(pdfBytes);
        const page = pdfDoc.getPages()[0];
        const pageHeight = page.getHeight();
        const pageWidth = page.getWidth();
        const bannerHeight = 110;
        page.drawRectangle({
            x: 0,
            y: pageHeight - bannerHeight,
            width: pageWidth,
            height: bannerHeight,
            color: rgb(1, 1, 1),
        });
        const logoResponse = await axios.get(logoUrl, { responseType: 'arraybuffer' });
        const sparkLogoResponse = await axios.get(logoSparkUrl, { responseType: 'arraybuffer' });
        const logoBytes = Buffer.from(logoResponse.data);
        const sparkLogoBytes = Buffer.from(sparkLogoResponse.data);
        const logoImage = logoUrl.endsWith('.png')
            ? await pdfDoc.embedPng(logoBytes)
            : await pdfDoc.embedJpg(logoBytes);
        const sparkLogoImage = logoSparkUrl.endsWith('.png')
            ? await pdfDoc.embedPng(sparkLogoBytes)
            : await pdfDoc.embedJpg(sparkLogoBytes);
        page.drawImage(logoImage, {
            x: 50,
            y: pageHeight - 100,
            width: 156,
            height: 31,
        });
        const rightMargin = 60;
        const sparkHeight = 31;
        const sparkWidth = 89;
        const sparkX = Math.max(0, pageWidth - sparkWidth - rightMargin);
        page.drawImage(sparkLogoImage, {
            x: sparkX,
            y: pageHeight - 100,
            width: sparkWidth,
            height: sparkHeight,
        });
        const pdfBytesClean = await pdfDoc.save();
        try {
            const stringTimestamp = Date.now().toString();
            const urlAws = await AwsService.prototype.uploadAnyFile({
                path: 'bonos',
                key: `${cedula}-${stringTimestamp}`,
                body: Buffer.from(pdfBytesClean),
                contentType: 'application/pdf',
            });
            return urlAws;
        } catch (uploadErr) {
            console.warn('Failed to upload cleaned PDF to S3:', cedula);
            return '';
        }
    }

    private async quitarLogoAprecio1(pdfBytes: Buffer, cedula: string, logoUrl: string): Promise<string> {
        const pdfDoc = await PDFDocument.load(pdfBytes);
        const page = pdfDoc.getPages()[0];
        const pageHeight = page.getHeight();
        const pageWidth = page.getWidth();
        page.drawRectangle({
            x: 0,
            y: pageHeight - 100,
            width: 200,
            height: 100,
            color: rgb(1, 1, 1),
        });
        const logoResponse = await axios.get(logoUrl, { responseType: 'arraybuffer' });
        const sparkLogoResponse = await axios.get(logoSparkUrl, { responseType: 'arraybuffer' });
        const logoBytes = Buffer.from(logoResponse.data);
        const sparkLogoBytes = Buffer.from(sparkLogoResponse.data);
        const logoImage = logoUrl.endsWith('.png')
            ? await pdfDoc.embedPng(logoBytes)
            : await pdfDoc.embedJpg(logoBytes);
        const sparkLogoImage = logoSparkUrl.endsWith('.png')
            ? await pdfDoc.embedPng(sparkLogoBytes)
            : await pdfDoc.embedJpg(sparkLogoBytes);
        page.drawImage(logoImage, {
            x: 50,
            y: pageHeight - 100,
            width: 156,
            height: 31,
        });
        const rightMargin = 60;
        const sparkHeight = 31;
        const sparkWidth = 89;
        const sparkX = Math.max(0, pageWidth - sparkWidth - rightMargin);
        page.drawImage(sparkLogoImage, {
            x: sparkX,
            y: pageHeight - 100,
            width: sparkWidth,
            height: sparkHeight,
        });
        const pdfBytesClean = await pdfDoc.save();
        try {
            const stringTimestamp = Date.now().toString();
            const urlAws = await AwsService.prototype.uploadAnyFile({
                path: 'bonos',
                key: `${cedula}-${stringTimestamp}`,
                body: Buffer.from(pdfBytesClean),
                contentType: 'application/pdf',
            });
            return urlAws;
        } catch (uploadErr) {
            console.warn('Failed to upload cleaned PDF to S3:', cedula);
            return '';
        }
    }
}
