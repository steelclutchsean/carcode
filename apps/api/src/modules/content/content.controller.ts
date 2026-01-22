import { Controller, Get, Post, Put, Delete, Param, Body, Query, UseGuards } from '@nestjs/common';
import { ContentService } from './content.service';
import { CreateContentInput, UpdateContentInput } from '@carcode/shared';

@Controller('content')
export class ContentController {
  constructor(private readonly contentService: ContentService) {}

  @Get(':id')
  async findOne(@Param('id') id: string) {
    // TODO: Get user from auth guard
    const userId = 'temp-user-id';
    return this.contentService.findById(userId, id);
  }

  @Get()
  async findAll(@Query('teamId') teamId: string) {
    // TODO: Get user from auth guard
    const userId = 'temp-user-id';
    return this.contentService.findAll(userId, teamId);
  }

  @Post()
  async create(@Body() data: CreateContentInput) {
    // TODO: Get user from auth guard
    const userId = 'temp-user-id';
    return this.contentService.create(userId, data);
  }

  @Put(':id')
  async update(@Param('id') id: string, @Body() data: UpdateContentInput) {
    // TODO: Get user from auth guard
    const userId = 'temp-user-id';
    return this.contentService.update(userId, id, data);
  }

  @Delete(':id')
  async delete(@Param('id') id: string) {
    // TODO: Get user from auth guard
    const userId = 'temp-user-id';
    return this.contentService.delete(userId, id);
  }
}
