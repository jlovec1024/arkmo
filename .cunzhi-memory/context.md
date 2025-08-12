# 项目上下文信息

- 核心数据模型：User(用户) -> Memo(笔记) 一对多关系，Memo包含content(内容)、tags(标签数组)、userId(用户ID)、时间戳等字段
- 技术栈选择：后端NestJS+TypeScript+PostgreSQL+TypeORM，前端Taro+React+NutUI支持微信小程序和H5多端
- 业务限制：笔记内容最大2000字符，标签最多20个，单个标签最长50字符，支持自动提取和手动指定标签
- 搜索功能：支持关键词全文搜索(ILIKE)、单标签筛选、多标签AND逻辑搜索，支持分页和排序
