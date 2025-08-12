# Arkmo API 参考文档

## 基础信息

### 服务地址
- **开发环境**: `http://localhost:3000`
- **生产环境**: `https://api.arkmoapp.com` (待配置)

### 认证方式
```http
Authorization: Bearer <JWT_TOKEN>
```

### 统一响应格式
```json
{
  "success": boolean,
  "data": any,
  "message": string,
  "timestamp": string
}
```

### 错误响应格式
```json
{
  "success": false,
  "data": null,
  "message": "错误描述",
  "timestamp": "2025-01-01T00:00:00.000Z"
}
```

## 认证接口

### 微信小程序登录
```http
POST /auth/wechat-login
```

**请求参数**:
```json
{
  "code": "微信小程序登录code"
}
```

**响应示例**:
```json
{
  "success": true,
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "user": {
      "id": "550e8400-e29b-41d4-a716-446655440000",
      "openid": "oGZUI0egBJY1zhBYw2KhdUfwVJJE",
      "nickname": "用户昵称",
      "avatarUrl": "https://wx.qlogo.cn/...",
      "createdAt": "2025-01-01T00:00:00.000Z"
    }
  },
  "message": "登录成功",
  "timestamp": "2025-01-01T00:00:00.000Z"
}
```

### 获取用户信息
```http
GET /auth/profile
Authorization: Bearer <token>
```

**响应示例**:
```json
{
  "success": true,
  "data": {
    "id": "550e8400-e29b-41d4-a716-446655440000",
    "openid": "oGZUI0egBJY1zhBYw2KhdUfwVJJE",
    "nickname": "用户昵称",
    "avatarUrl": "https://wx.qlogo.cn/...",
    "createdAt": "2025-01-01T00:00:00.000Z",
    "lastLoginAt": "2025-01-01T00:00:00.000Z"
  },
  "message": "获取用户信息成功",
  "timestamp": "2025-01-01T00:00:00.000Z"
}
```

### 验证Token
```http
POST /auth/verify
Authorization: Bearer <token>
```

**响应示例**:
```json
{
  "success": true,
  "data": {
    "valid": true,
    "user": {
      "id": "550e8400-e29b-41d4-a716-446655440000",
      "openid": "oGZUI0egBJY1zhBYw2KhdUfwVJJE"
    }
  },
  "message": "Token验证成功",
  "timestamp": "2025-01-01T00:00:00.000Z"
}
```
