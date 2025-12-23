import { config } from './config/index.js';
import { createApp } from './app.js';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

const bootstrap = async () => {
  const cfg = config();
  const app = createApp();

  try {
    // Test database connection
    await prisma.$connect();
    console.log('✓ 数据库连接成功');

    app.listen(cfg.port, () => {
      console.log(`✓ 服务器运行在端口 ${cfg.port} (${cfg.nodeEnv}模式)`);
    });
  } catch (error) {
    console.error('✗ 服务器启动失败:', error);
    process.exit(1);
  }
};

// Graceful shutdown
process.on('beforeExit', async () => {
  await prisma.$disconnect();
});

process.on('SIGINT', async () => {
  await prisma.$disconnect();
  process.exit(0);
});

bootstrap();
