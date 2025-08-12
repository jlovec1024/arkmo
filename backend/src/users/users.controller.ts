import { 
  Controller, 
  Get, 
  Post, 
  Body, 
  Param, 
  ValidationPipe,
  ParseUUIDPipe
} from '@nestjs/common';
import { UsersService } from './users.service';
import { CreateUserDto } from './dto/create-user.dto';

@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  /**
   * 创建新用户
   */
  @Post()
  async create(@Body(ValidationPipe) createUserDto: CreateUserDto) {
    const user = await this.usersService.create(createUserDto);
    return {
      success: true,
      data: user,
      message: '用户创建成功',
      timestamp: new Date().toISOString()
    };
  }

  /**
   * 根据ID获取用户信息
   */
  @Get(':id')
  async findOne(@Param('id', ParseUUIDPipe) id: string) {
    const user = await this.usersService.findById(id);
    return {
      success: true,
      data: user,
      message: '获取用户信息成功',
      timestamp: new Date().toISOString()
    };
  }

  /**
   * 根据openid获取用户信息
   */
  @Get('by-openid/:openid')
  async findByOpenid(@Param('openid') openid: string) {
    const user = await this.usersService.findByOpenid(openid);
    return {
      success: true,
      data: user,
      message: user ? '获取用户信息成功' : '用户不存在',
      timestamp: new Date().toISOString()
    };
  }
}
