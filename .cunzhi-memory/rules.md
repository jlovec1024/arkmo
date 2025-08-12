# 开发规范和规则

- API响应格式统一：所有接口返回 {success: boolean, data: any, message: string, timestamp: string} 格式
- 数据库字段命名：使用snake_case命名数据库字段，TypeScript实体使用camelCase属性，通过@Column({name: 'snake_case'})映射
- 认证机制：全局JWT认证守卫 + @Public()装饰器标记公开接口，使用Bearer Token方式传递JWT
- 数据验证：使用class-validator装饰器进行DTO验证，统一错误消息为中文
- 前端配置：Taro项目使用375px设计稿，支持多端编译，使用NutUI组件库，配置自动按需引入
- Git提交规范：使用约定式提交格式 feat/fix/docs/style/refactor/test/chore
- 设计方案是，不排期，不预估时间
- 只考虑功能实现，不考虑部署、监控、安全等方面
