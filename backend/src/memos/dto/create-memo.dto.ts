import { IsNotEmpty, IsString, MaxLength, MinLength, IsOptional, IsArray, ArrayMaxSize } from 'class-validator';

export class CreateMemoDto {
  @IsNotEmpty({ message: '笔记内容不能为空' })
  @IsString({ message: '笔记内容必须是字符串' })
  @MinLength(1, { message: '笔记内容不能为空' })
  @MaxLength(2000, { message: '笔记内容不能超过2000字符' })
  content: string;

  @IsOptional()
  @IsArray({ message: '标签必须是数组格式' })
  @IsString({ each: true, message: '每个标签必须是字符串' })
  @ArrayMaxSize(20, { message: '标签数量不能超过20个' })
  customTags?: string[];
}
