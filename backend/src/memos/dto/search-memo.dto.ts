import { IsOptional, IsString, IsNumber, Min, Max, IsArray, IsIn } from 'class-validator';
import { Type } from 'class-transformer';

export class SearchMemoDto {
  @IsOptional()
  @IsString({ message: '搜索关键词必须是字符串' })
  keyword?: string;

  @IsOptional()
  @IsString({ message: '标签必须是字符串' })
  tag?: string;

  @IsOptional()
  @IsArray({ message: '标签列表必须是数组' })
  @IsString({ each: true, message: '每个标签必须是字符串' })
  tags?: string[];

  @IsOptional()
  @IsString({ message: '排序字段必须是字符串' })
  @IsIn(['createdAt', 'updatedAt'], { message: '排序字段只能是 createdAt 或 updatedAt' })
  sortBy?: 'createdAt' | 'updatedAt' = 'createdAt';

  @IsOptional()
  @IsString({ message: '排序方向必须是字符串' })
  @IsIn(['ASC', 'DESC'], { message: '排序方向只能是 ASC 或 DESC' })
  sortOrder?: 'ASC' | 'DESC' = 'DESC';

  @IsOptional()
  @Type(() => Number)
  @IsNumber({}, { message: '页码必须是数字' })
  @Min(1, { message: '页码最小为1' })
  page?: number = 1;

  @IsOptional()
  @Type(() => Number)
  @IsNumber({}, { message: '每页数量必须是数字' })
  @Min(1, { message: '每页数量最小为1' })
  @Max(100, { message: '每页数量最大为100' })
  limit?: number = 20;
}
