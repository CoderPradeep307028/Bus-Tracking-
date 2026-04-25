const dotenv = require('dotenv');
const http = require('http');
const { Server } = require('socket.io');
const app = require('./app');
const { attachBusSocket } = require('./sockets/bus.socket');
const redisClient = require('./config/redis');
const { connectMongo } = require('./config/db');
const locationService = require('./services/location.service');
const logger = require('./utils/logger');

dotenv.config();

const PORT = process.env.PORT || 4000;
const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/bus-tracker';

const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: '*',
  },
});

attachBusSocket(io);

app.use((req, res, next) => {
  req.io = io;
  next();
});

async function startServer() {
  try {
    try {
      await redisClient.connect();
      logger.info('Redis connected successfully');
    } catch (redisError) {
      logger.error('Redis connection failed, continuing without Redis:', redisError.message);
    }
    try {
      await connectMongo(MONGO_URI);
      logger.info('MongoDB connected successfully');
    } catch (mongoError) {
      logger.error('MongoDB connection failed:', mongoError.message);
      // Continue without Mongo? Or exit
      // For now, exit
      process.exit(1);
    }
    await locationService.startHistoryFlushLoop();

    server.listen(PORT, '127.0.0.1', () => {
      logger.info(`Bus tracking backend running on http://localhost:${PORT}`);
    });
  } catch (error) {
    logger.error('Startup failure:', error);
    process.exit(1);
  }
}

startServer();
