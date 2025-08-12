# 常用模式和最佳实践

- 标签提取算法：使用正则表达式 /#([\u4e00-\u9fa5a-zA-Z0-9_\-]+)/g 提取标签，支持中文、英文、数字、下划线、连字符
- 软删除模式：使用isDeleted字段标记删除状态，查询时过滤已删除记录，保留数据完整性
- 微信登录流程：code -> 调用微信API获取openid -> 查找或创建用户 -> 生成JWT token -> 返回用户信息和token
- 数据库索引策略：Memo表使用复合索引[userId, createdAt]优化用户笔记查询，单独索引[isDeleted]优化软删除过滤
- 错误处理模式：使用NestJS内置异常类(BadRequestException、NotFoundException等)，统一返回中文错误信息
- 模块创建模式：使用NestJS CLI生成模块(nest g module/service/controller)，遵循模块化设计
