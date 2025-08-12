import { TypeOrmModuleOptions } from '@nestjs/typeorm';
import { ConfigService } from '@nestjs/config';

export const getDatabaseConfig = (configService: ConfigService): TypeOrmModuleOptions => {
  const isProduction = configService.get('NODE_ENV') === 'production';
  
  return {
    type: 'postgres',
    host: configService.get('DB_HOST', '127.0.0.1'),
    port: configService.get('DB_PORT', 5432),
    username: configService.get('DB_USERNAME', 'arkmo_user'),
    password: configService.get('DB_PASSWORD', 'arkmo_password'),
    database: configService.get('DB_DATABASE', 'arkmo_dev'),
    
    // 实体配置
    entities: [__dirname + '/../**/*.entity{.ts,.js}'],
    
    // 开发环境自动同步，生产环境使用迁移
    // 临时禁用同步，让数据库脚本先创建表结构
    synchronize: false,
    
    // 日志配置
    logging: !isProduction ? ['query', 'error'] : ['error'],
    
    // 连接池配置
    extra: {
      max: 20,
      min: 5,
      acquire: 30000,
      idle: 10000,
    },
    
    // SSL配置 (生产环境)
    ssl: isProduction ? { rejectUnauthorized: false } : false,
  };
};
