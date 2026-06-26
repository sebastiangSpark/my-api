import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { ConfigModule } from '@nestjs/config';
import { EditPdfModule } from './edit-pdf/edit-pdf.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    EditPdfModule,
  ],
  controllers: [AppController],
  providers: [AppService]
})
export class AppModule { }
