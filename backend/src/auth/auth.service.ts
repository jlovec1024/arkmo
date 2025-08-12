import { Injectable, UnauthorizedException, BadRequestException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import axios from 'axios';
import { UsersService } from '../users/users.service';
import { User } from '../entities/user.entity';
import { WechatLoginDto } from './dto/wechat-login.dto';
import { AuthResponseDto, TokenPayload } from './dto/auth-response.dto';

interface WechatSessionResponse {
  openid: string;
  session_key: string;
  unionid?: string;
  errcode?: number;
  errmsg?: string;
}

@Injectable()
export class AuthService {
  constructor(
    private usersService: UsersService,
    private jwtService: JwtService,
    private configService: ConfigService,
  ) {}

  /**
   * 微信小程序登录
   */
  async wechatLogin(wechatLoginDto: WechatLoginDto): Promise<AuthResponseDto> {
    const { code } = wechatLoginDto;

    // 1. 向微信服务器验证 code，获取 openid
    const wechatData = await this.getWechatUserInfo(code);
    
    if (!wechatData.openid) {
      throw new BadRequestException('微信登录失败，请重试');
    }

    // 2. 查找或创建用户
    let user = await this.usersService.findByOpenid(wechatData.openid);
    
    if (!user) {
      // 创建新用户
      user = await this.usersService.create({
        openid: wechatData.openid,
      });
    } else {
      // 更新最后登录时间
      await this.usersService.updateLastLogin(user.id);
    }

    // 3. 生成 JWT token
    const token = await this.generateToken(user);

    return {
      token,
      user: {
        id: user.id,
        openid: user.openid,
        nickname: user.nickname,
        avatarUrl: user.avatarUrl,
        createdAt: user.createdAt,
      },
    };
  }

  /**
   * 生成 JWT token
   */
  private async generateToken(user: User): Promise<string> {
    const payload: TokenPayload = {
      sub: user.id,
      openid: user.openid,
    };

    return this.jwtService.sign(payload);
  }

  /**
   * 向微信服务器获取用户信息
   */
  private async getWechatUserInfo(code: string): Promise<WechatSessionResponse> {
    const appId = this.configService.get<string>('WECHAT_APP_ID');
    const appSecret = this.configService.get<string>('WECHAT_APP_SECRET');

    if (!appId || !appSecret) {
      throw new BadRequestException('微信小程序配置不完整');
    }

    try {
      const response = await axios.get<WechatSessionResponse>(
        'https://api.weixin.qq.com/sns/jscode2session',
        {
          params: {
            appid: appId,
            secret: appSecret,
            js_code: code,
            grant_type: 'authorization_code',
          },
        },
      );

      const data = response.data;

      if (data.errcode) {
        throw new BadRequestException(`微信登录失败: ${data.errmsg}`);
      }

      return data;
    } catch (error) {
      if (error.response?.data?.errmsg) {
        throw new BadRequestException(`微信登录失败: ${error.response.data.errmsg}`);
      }
      throw new BadRequestException('微信登录服务暂时不可用，请稍后重试');
    }
  }

  /**
   * 验证 token
   */
  async validateToken(token: string): Promise<User> {
    try {
      const payload = this.jwtService.verify<TokenPayload>(token);
      const user = await this.usersService.findById(payload.sub);
      
      if (!user || !user.isActive) {
        throw new UnauthorizedException('用户不存在或已被禁用');
      }

      return user;
    } catch (error) {
      throw new UnauthorizedException('无效的访问令牌');
    }
  }
}
