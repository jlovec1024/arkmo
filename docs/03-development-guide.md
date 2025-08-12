# Arkmo 开发指南

## 快速开始

### 环境要求
- Node.js >= 18.0.0
- pnpm >= 8.0.0
- PostgreSQL >= 14.0

## 开发规范

### 代码风格
- 使用 ESLint + Prettier 自动格式化
- TypeScript 严格模式
- 统一使用中文注释和错误信息

### Git 提交规范
```bash
feat: 新功能
fix: 修复bug
docs: 文档更新
style: 代码格式调整
refactor: 重构
test: 测试相关
chore: 构建/工具相关
```

### 分支管理
- `main` - 主分支，生产环境代码
- `develop` - 开发分支
- `feature/*` - 功能分支
- `hotfix/*` - 紧急修复分支
