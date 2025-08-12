import { Injectable, NotFoundException, ForbiddenException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Memo } from '../entities/memo.entity';
import { CreateMemoDto } from './dto/create-memo.dto';
import { UpdateMemoDto } from './dto/update-memo.dto';
import { SearchMemoDto } from './dto/search-memo.dto';

@Injectable()
export class MemosService {
  constructor(
    @InjectRepository(Memo)
    private memoRepository: Repository<Memo>,
  ) {}

  /**
   * 创建新笔记
   */
  async create(userId: string, createMemoDto: CreateMemoDto): Promise<Memo> {
    const { content, customTags } = createMemoDto;

    // 验证内容长度
    if (!content || content.trim().length === 0) {
      throw new BadRequestException('笔记内容不能为空');
    }

    if (content.length > 2000) {
      throw new BadRequestException('笔记内容不能超过2000字符');
    }

    // 确定最终的标签
    let finalTags: string[];

    if (customTags && Array.isArray(customTags) && customTags.length > 0) {
      // 使用自定义标签，但仍然验证格式
      const validCustomTags = customTags
        .filter(tag => tag && typeof tag === 'string')
        .map(tag => tag.trim())
        .filter(tag => tag.length > 0 && this.isValidTag(tag));

      if (validCustomTags.length > 20) {
        throw new BadRequestException('标签数量不能超过20个');
      }

      // 合并自定义标签和从内容提取的标签
      const extractedTags = this.extractTags(content);
      finalTags = [...new Set([...validCustomTags, ...extractedTags])];
    } else {
      // 从内容中自动提取标签
      finalTags = this.extractTags(content);
    }

    const memo = this.memoRepository.create({
      content: content.trim(),
      tags: finalTags,
      userId,
    });

    try {
      return await this.memoRepository.save(memo);
    } catch (error) {
      throw new BadRequestException('创建笔记失败，请稍后重试');
    }
  }

  /**
   * 获取用户的笔记列表
   */
  async findByUser(userId: string, page = 1, limit = 20): Promise<{ memos: Memo[], total: number }> {
    // 验证参数
    if (!userId) {
      throw new BadRequestException('用户ID不能为空');
    }

    // 限制分页参数
    const validPage = Math.max(1, Math.floor(page));
    const validLimit = Math.min(100, Math.max(1, Math.floor(limit)));

    try {
      // 使用QueryBuilder进行优化查询
      const queryBuilder = this.memoRepository
        .createQueryBuilder('memo')
        .where('memo.userId = :userId', { userId })
        .andWhere('memo.isDeleted = :isDeleted', { isDeleted: false })
        .orderBy('memo.createdAt', 'DESC')
        .skip((validPage - 1) * validLimit)
        .take(validLimit);

      const [memos, total] = await queryBuilder.getManyAndCount();

      return { memos, total };
    } catch (error) {
      throw new BadRequestException('获取笔记列表失败，请稍后重试');
    }
  }

  /**
   * 获取单个笔记
   */
  async findOne(id: string, userId: string): Promise<Memo> {
    // 验证ID格式
    if (!id || typeof id !== 'string') {
      throw new BadRequestException('无效的笔记ID');
    }

    if (!userId || typeof userId !== 'string') {
      throw new BadRequestException('无效的用户ID');
    }

    try {
      const memo = await this.memoRepository.findOne({
        where: {
          id,
          userId,
          isDeleted: false
        },
      });

      if (!memo) {
        throw new NotFoundException('笔记不存在或已被删除');
      }

      return memo;
    } catch (error) {
      if (error instanceof NotFoundException || error instanceof BadRequestException) {
        throw error;
      }
      throw new BadRequestException('获取笔记失败，请稍后重试');
    }
  }

  /**
   * 更新笔记
   */
  async update(id: string, userId: string, updateMemoDto: UpdateMemoDto): Promise<Memo> {
    const memo = await this.findOne(id, userId);

    const { content, tags } = updateMemoDto;

    // 更新内容
    memo.content = content;

    // 如果提供了自定义标签，使用自定义标签；否则从内容中提取
    if (tags && Array.isArray(tags)) {
      // 验证自定义标签
      const validTags = tags.filter(tag => this.isValidTag(tag));
      memo.tags = [...new Set(validTags)]; // 去重
    } else {
      // 从新内容中提取标签
      memo.tags = this.extractTags(content);
    }

    return await this.memoRepository.save(memo);
  }

  /**
   * 删除笔记（软删除）
   */
  async remove(id: string, userId: string): Promise<void> {
    const memo = await this.findOne(id, userId);
    memo.isDeleted = true;
    await this.memoRepository.save(memo);
  }

  /**
   * 搜索笔记 - 支持关键词、标签、组合搜索
   */
  async search(userId: string, searchDto: SearchMemoDto): Promise<{ memos: Memo[], total: number }> {
    const {
      keyword,
      tag,
      tags,
      sortBy = 'createdAt',
      sortOrder = 'DESC',
      page = 1,
      limit = 20
    } = searchDto;

    const queryBuilder = this.memoRepository
      .createQueryBuilder('memo')
      .where('memo.userId = :userId', { userId })
      .andWhere('memo.isDeleted = :isDeleted', { isDeleted: false });

    // 关键词搜索 - 支持全文搜索
    if (keyword && keyword.trim()) {
      const trimmedKeyword = keyword.trim();
      queryBuilder.andWhere(
        '(memo.content ILIKE :keyword)',
        { keyword: `%${trimmedKeyword}%` }
      );
    }

    // 单个标签搜索
    if (tag && tag.trim()) {
      queryBuilder.andWhere(':tag = ANY(memo.tags)', { tag: tag.trim() });
    }

    // 多标签搜索 - 支持AND逻辑
    if (tags && Array.isArray(tags) && tags.length > 0) {
      const validTags = tags.filter(t => t && t.trim()).map(t => t.trim());
      if (validTags.length > 0) {
        // 使用AND逻辑：笔记必须包含所有指定标签
        const tagConditions = validTags.map((_, index) =>
          `:tag${index} = ANY(memo.tags)`
        ).join(' AND ');

        const tagParams = validTags.reduce((params, tag, index) => {
          params[`tag${index}`] = tag;
          return params;
        }, {});

        queryBuilder.andWhere(`(${tagConditions})`, tagParams);
      }
    }

    // 排序
    const validSortBy = ['createdAt', 'updatedAt'].includes(sortBy) ? sortBy : 'createdAt';
    const validSortOrder = ['ASC', 'DESC'].includes(sortOrder) ? sortOrder : 'DESC';
    queryBuilder.orderBy(`memo.${validSortBy}`, validSortOrder as 'ASC' | 'DESC');

    // 分页
    const offset = (page - 1) * limit;
    queryBuilder.skip(offset).take(limit);

    // 执行查询
    const [memos, total] = await queryBuilder.getManyAndCount();

    return { memos, total };
  }

  /**
   * 根据标签获取笔记
   */
  async findByTag(userId: string, tag: string, page = 1, limit = 20): Promise<{ memos: Memo[], total: number }> {
    return this.search(userId, { tag, page, limit });
  }

  /**
   * 获取用户的所有标签
   */
  async getUserTags(userId: string): Promise<string[]> {
    const result = await this.memoRepository
      .createQueryBuilder('memo')
      .select('UNNEST(memo.tags)', 'tag')
      .where('memo.userId = :userId', { userId })
      .andWhere('memo.isDeleted = :isDeleted', { isDeleted: false })
      .groupBy('tag')
      .orderBy('COUNT(*)', 'DESC')
      .getRawMany();

    return result.map(item => item.tag);
  }

  /**
   * 从内容中提取标签
   * 支持中文、英文、数字、下划线、连字符
   * 示例: #编程 #JavaScript #Vue3 #front-end #web_dev #2024计划
   */
  private extractTags(content: string): string[] {
    // 更强大的标签正则表达式
    // 支持中文字符、英文字母、数字、下划线、连字符
    const tagRegex = /#([\u4e00-\u9fa5a-zA-Z0-9_\-]+)/g;
    const tags: string[] = [];
    let match;

    while ((match = tagRegex.exec(content)) !== null) {
      const tag = match[1].trim();

      // 过滤掉空标签和过短的标签
      if (tag && tag.length > 0) {
        tags.push(tag);
      }
    }

    // 去重并过滤掉重复的标签（不区分大小写）
    const uniqueTags: string[] = [];
    const seenTags = new Set<string>();

    for (const tag of tags) {
      const lowerTag = tag.toLowerCase();
      if (!seenTags.has(lowerTag)) {
        seenTags.add(lowerTag);
        uniqueTags.push(tag); // 保持原始大小写
      }
    }

    return uniqueTags;
  }

  /**
   * 验证标签格式
   */
  private isValidTag(tag: string): boolean {
    // 标签长度限制：1-50个字符
    if (!tag || tag.length === 0 || tag.length > 50) {
      return false;
    }

    // 只允许中文、英文、数字、下划线、连字符
    const validTagRegex = /^[\u4e00-\u9fa5a-zA-Z0-9_\-]+$/;
    return validTagRegex.test(tag);
  }
}
