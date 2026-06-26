import { Controller, Post, Body } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { EditPdfService } from './edit-pdf.service';

@ApiTags('edit-pdf')
@Controller('edit-pdf')
export class EditPdfController {
    constructor(private readonly editPdfService: EditPdfService) { }

    @Post('bonos')
    async getBono(@Body() body: any) {
        const logoUrl = body.logo;
        const tipoPdf = body.tipoPdf;
        const arrayPdf: { id: string, url: string }[] = body.data;
        const pdfLimpio = await this.editPdfService.obtenerBonoSinLogo(arrayPdf, logoUrl, tipoPdf);
        return {
            success: true,
            message: 'Bono obtenido exitosamente',
            data: pdfLimpio
        };
    }
}
