import { IsNotEmpty, IsString, IsOptional, MaxLength } from 'class-validator';

export class CreateUserDto {
  @IsNotEmpty({ message: 'openid不能为空' })
  @IsString({ message: 'openid必须是字符串' })
  openid: string;

  @IsOptional()
  @IsString({ message: '昵称必须是字符串' })
  @MaxLength(50, { message: '昵称不能超过50字符' })
  nickname?: string;

  @IsOptional()
  @IsString({ message: '头像URL必须是字符串' })
  avatarUrl?: string;
}
