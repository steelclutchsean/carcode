import { Module } from '@nestjs/common';
import { ContentService } from './content.service';
import { ContentResolver } from './content.resolver';
import { ContentController } from './content.controller';

@Module({
  providers: [ContentService, ContentResolver],
  controllers: [ContentController],
  exports: [ContentService],
})
export class ContentModule {}
