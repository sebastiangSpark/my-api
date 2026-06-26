import { Controller } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { EditPdfService } from './edit-pdf.service';

@ApiTags('edit-pdf')
@Controller('edit-pdf')
export class EditPdfController {
  constructor(private readonly editPdfService: EditPdfService) {}
}
