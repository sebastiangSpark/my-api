import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { ConfigModule } from '@nestjs/config';
import { EditPdfModule } from './modules/edit-pdf/edit-pdf.module';
import { AwsModule } from './modules/aws/aws.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    EditPdfModule,
    AwsModule,
  ],
  controllers: [AppController],
  providers: [AppService]
})
export class AppModule { }
