import { Module } from '@nestjs/common';
import { EditPdfService } from './edit-pdf.service';
import { EditPdfController } from './edit-pdf.controller';

@Module({
  controllers: [EditPdfController],
  providers: [EditPdfService],
  exports: [EditPdfService],
})
export class EditPdfModule {}
