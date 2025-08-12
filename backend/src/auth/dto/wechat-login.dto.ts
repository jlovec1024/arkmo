import { IsNotEmpty, IsString } from 'class-validator';

export class WechatLoginDto {
  @IsNotEmpty({ message: '微信登录code不能为空' })
  @IsString({ message: 'code必须是字符串' })
  code: string;
}
