import { Controller, Post, Body, Get, UseGuards } from '@nestjs/common';
import { AuthService } from './auth.service';
import { WechatLoginDto } from './dto/wechat-login.dto';
import { AuthResponseDto } from './dto/auth-response.dto';
import { Public } from './decorators/public.decorator';
import { CurrentUser } from './decorators/current-user.decorator';
import { JwtAuthGuard } from './guards/jwt-auth.guard';
import { User } from '../entities/user.entity';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  /**
   * 微信小程序登录
   */
  @Public()
  @Post('wechat-login')
  async wechatLogin(@Body() wechatLoginDto: WechatLoginDto): Promise<{
    success: boolean;
    data: AuthResponseDto;
    message: string;
    timestamp: string;
  }> {
    const result = await this.authService.wechatLogin(wechatLoginDto);
    
    return {
      success: true,
      data: result,
      message: '登录成功',
      timestamp: new Date().toISOString(),
    };
  }

  /**
   * 测试用JWT生成接口 - 仅用于开发测试
   */
  @Public()
  @Post('test-token')
  async generateTestToken(@Body() body: { userId: string }): Promise<{
    success: boolean;
    data: { token: string };
    message: string;
    timestamp: string;
  }> {
    // 仅在开发环境允许
    if (process.env.NODE_ENV !== 'development') {
      throw new Error('此接口仅在开发环境可用');
    }

    const user = await this.authService['usersService'].findById(body.userId);
    const token = await this.authService['generateToken'](user);

    return {
      success: true,
      data: { token },
      message: '测试Token生成成功',
      timestamp: new Date().toISOString(),
    };
  }

  /**
   * 获取当前用户信息
   */
  @UseGuards(JwtAuthGuard)
  @Get('profile')
  async getProfile(@CurrentUser() user: User): Promise<{
    success: boolean;
    data: User;
    message: string;
    timestamp: string;
  }> {
    return {
      success: true,
      data: user,
      message: '获取用户信息成功',
      timestamp: new Date().toISOString(),
    };
  }

  /**
   * 验证 token 有效性
   */
  @UseGuards(JwtAuthGuard)
  @Post('verify')
  async verifyToken(@CurrentUser() user: User): Promise<{
    success: boolean;
    data: { valid: boolean; user: User };
    message: string;
    timestamp: string;
  }> {
    return {
      success: true,
      data: {
        valid: true,
        user,
      },
      message: 'Token 验证成功',
      timestamp: new Date().toISOString(),
    };
  }
}
