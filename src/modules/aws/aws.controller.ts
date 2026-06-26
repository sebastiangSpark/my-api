import { Controller, Get } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { AwsService } from './aws.service';

@ApiTags('aws')
@Controller('aws')
export class AwsController {
    constructor(private readonly awsService: AwsService) { }
}