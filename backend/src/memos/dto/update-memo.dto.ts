import { IsNotEmpty, IsString, MaxLength, IsOptional } from 'class-validator';

export class UpdateMemoDto {
  @IsNotEmpty({ message: '笔记内容不能为空' })
  @IsString({ message: '笔记内容必须是字符串' })
  @MaxLength(1000, { message: '笔记内容不能超过1000字符' })
  content: string;

  @IsOptional()
  @IsString({ each: true, message: '标签必须是字符串数组' })
  tags?: string[];
}
