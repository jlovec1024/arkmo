import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  Query,
  UseGuards,
  ValidationPipe,
  ParseUUIDPipe
} from '@nestjs/common';
import { MemosService } from './memos.service';
import { CreateMemoDto } from './dto/create-memo.dto';
import { UpdateMemoDto } from './dto/update-memo.dto';
import { SearchMemoDto } from './dto/search-memo.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { User } from '../entities/user.entity';

@Controller('memos')
export class MemosController {
  constructor(private readonly memosService: MemosService) {}

  /**
   * 创建新笔记
   */
  @UseGuards(JwtAuthGuard)
  @Post()
  async create(
    @Body(ValidationPipe) createMemoDto: CreateMemoDto,
    @CurrentUser() user: User
  ) {
    const memo = await this.memosService.create(user.id, createMemoDto);
    return {
      success: true,
      data: memo,
      message: '笔记创建成功',
      timestamp: new Date().toISOString()
    };
  }

  /**
   * 获取用户的笔记列表
   */
  @UseGuards(JwtAuthGuard)
  @Get()
  async findAll(
    @CurrentUser() user: User,
    @Query('page') page: number = 1,
    @Query('limit') limit: number = 20
  ) {
    const result = await this.memosService.findByUser(user.id, page, limit);
    return {
      success: true,
      data: result,
      message: '获取笔记列表成功',
      timestamp: new Date().toISOString()
    };
  }

  /**
   * 搜索笔记
   */
  @UseGuards(JwtAuthGuard)
  @Get('search')
  async search(
    @Query(ValidationPipe) searchDto: SearchMemoDto,
    @CurrentUser() user: User
  ) {
    const result = await this.memosService.search(user.id, searchDto);
    return {
      success: true,
      data: result,
      message: '搜索笔记成功',
      timestamp: new Date().toISOString()
    };
  }

  /**
   * 获取用户的所有标签
   */
  @UseGuards(JwtAuthGuard)
  @Get('tags/all')
  async getUserTags(
    @CurrentUser() user: User
  ) {
    const tags = await this.memosService.getUserTags(user.id);
    return {
      success: true,
      data: tags,
      message: '获取标签列表成功',
      timestamp: new Date().toISOString()
    };
  }

  /**
   * 获取单个笔记
   */
  @UseGuards(JwtAuthGuard)
  @Get(':id')
  async findOne(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentUser() user: User
  ) {
    const memo = await this.memosService.findOne(id, user.id);
    return {
      success: true,
      data: memo,
      message: '获取笔记成功',
      timestamp: new Date().toISOString()
    };
  }

  /**
   * 更新笔记
   */
  @UseGuards(JwtAuthGuard)
  @Put(':id')
  async update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body(ValidationPipe) updateMemoDto: UpdateMemoDto,
    @CurrentUser() user: User
  ) {
    const memo = await this.memosService.update(id, user.id, updateMemoDto);
    return {
      success: true,
      data: memo,
      message: '笔记更新成功',
      timestamp: new Date().toISOString()
    };
  }

  /**
   * 删除笔记
   */
  @UseGuards(JwtAuthGuard)
  @Delete(':id')
  async remove(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentUser() user: User
  ) {
    await this.memosService.remove(id, user.id);
    return {
      success: true,
      data: null,
      message: '笔记删除成功',
      timestamp: new Date().toISOString()
    };
  }

  /**
   * 根据标签获取笔记
   */
  @UseGuards(JwtAuthGuard)
  @Get('by-tag/:tag')
  async findByTag(
    @Param('tag') tag: string,
    @CurrentUser() user: User,
    @Query('page') page: number = 1,
    @Query('limit') limit: number = 20
  ) {
    const result = await this.memosService.findByTag(user.id, tag, page, limit);
    return {
      success: true,
      data: result,
      message: '获取标签笔记成功',
      timestamp: new Date().toISOString()
    };
  }

}
