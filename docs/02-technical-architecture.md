# Arkmo 技术架构文档

## 项目概述

Arkmo 是一款极简的卡片式笔记应用，采用前后端分离架构，支持微信小程序和H5 Web端。

## 技术栈

### 后端技术栈
- **框架**: NestJS + TypeScript
- **数据库**: PostgreSQL + TypeORM
- **认证**: JWT + 微信小程序登录
- **验证**: class-validator
- **配置**: @nestjs/config

### 前端技术栈
- **框架**: Taro + React + TypeScript
- **UI组件**: NutUI React Taro
- **构建工具**: Vite
- **多端支持**: 微信小程序 + H5

## 系统架构

```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   微信小程序     │    │     H5 Web      │    │   管理后台       │
│   (Taro)        │    │    (Taro)       │    │   (计划中)       │
└─────────────────┘    └─────────────────┘    └─────────────────┘
         │                       │                       │
         └───────────────────────┼───────────────────────┘
                                 │
                    ┌─────────────────┐
                    │   NestJS API    │
                    │   (后端服务)     │
                    └─────────────────┘
                                 │
                    ┌─────────────────┐
                    │   PostgreSQL    │
                    │   (数据库)       │
                    └─────────────────┘
```

## 核心算法

### 标签提取算法
```typescript
// 正则表达式：支持中文、英文、数字、下划线、连字符
const tagRegex = /#([\u4e00-\u9fa5a-zA-Z0-9_\-]+)/g
```


## 部署架构

### 开发环境
- 后端: `npm run start:dev` (端口3000)
- 前端: `npm run dev:h5` (端口10086)
- 数据库: PostgreSQL (端口5432)

### 生产环境
- 后端: Docker容器 + PM2
- 前端: 静态文件部署
- 数据库: PostgreSQL集群
- 反向代理: Nginx

## 关键配置

### TypeORM配置
- 实体自动加载: `entities: [__dirname + '/../**/*.entity{.ts,.js}']`
- 开发环境: `synchronize: false` (使用迁移)
- 日志: 开发环境显示query，生产环境仅error

## 开发规范

### 代码规范
- 使用ESLint + Prettier
- TypeScript严格模式
- 统一使用中文错误信息

### 数据库规范
- 字段命名: snake_case
- 实体属性: camelCase
- 主键: UUID
- 时间戳: 自动管理

### API规范
- RESTful设计
- 统一响应格式
- 中文错误信息
- JWT认证

