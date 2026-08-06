const app = require('./src/app');
const config = require('./src/config');
const logger = require('./src/utils/logger');
const prisma = require('./src/config/database');

async function startServer() {
  try {
    // Test database connection
    await prisma.$connect();
    logger.info('Database connected successfully');
  } catch (err) {
    logger.warn('--------------------------------------------------');
    logger.warn('Database Connection Warning:');
    logger.warn(err.message);
    logger.warn('Please ensure PostgreSQL is running and DATABASE_URL in server/.env is valid.');
    logger.warn('Or run `docker-compose up -d postgres` to start a local database.');
    logger.warn('--------------------------------------------------');
  }

  // Start HTTP Server
  const server = app.listen(config.port, () => {
    logger.info(`
╔══════════════════════════════════════════════╗
║       Nexeon WhatsApp CRM API Server         ║
║──────────────────────────────────────────────║
║  Environment : ${config.env.padEnd(28)}║
║  Port        : ${String(config.port).padEnd(28)}║
║  API Docs    : http://localhost:${config.port}/api/docs  ║
║  Health      : http://localhost:${config.port}/api/health║
╚══════════════════════════════════════════════╝
    `);
  });

  server.on('error', (err) => {
    if (err.code === 'EADDRINUSE') {
      logger.warn(`Port ${config.port} is already in use. An instance of the server is already active.`);
    } else {
      logger.error('Server error:', err.message);
    }
  });
}

// Graceful shutdown
process.on('SIGTERM', async () => {
  logger.info('SIGTERM received. Shutting down gracefully...');
  await prisma.$disconnect();
  process.exit(0);
});

process.on('SIGINT', async () => {
  logger.info('SIGINT received. Shutting down gracefully...');
  await prisma.$disconnect();
  process.exit(0);
});

process.on('unhandledRejection', (err) => {
  logger.error('Unhandled Promise Rejection:', err);
});

startServer();
