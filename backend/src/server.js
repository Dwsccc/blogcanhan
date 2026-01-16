import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import authRoutes from './routes/auth.js';
import postRoutes from './routes/posts.js';
import commentRoutes from './routes/comments.js';
import userRoutes from './routes/users.js';
import categoryRoutes from './routes/categories.js';
// Import thêm hàm testConnection
import pool, { testConnection } from './config/database.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());

// Serve uploaded files
app.use('/uploads', express.static(path.join(__dirname, '../uploads')));

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/posts', postRoutes);
app.use('/api/comments', commentRoutes);
app.use('/api/users', userRoutes);
app.use('/api/categories', categoryRoutes);

// Health check
app.get('/api/health', async (req, res) => {
  try {
    // Kiểm tra nhanh kết nối DB khi gọi health check
    await pool.query('SELECT 1');
    res.json({ status: 'ok', message: 'Blog API is running', db: 'connected' });
  } catch (error) {
    res.status(500).json({ status: 'error', message: 'Database disconnected' });
  }
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error('Unhandled error:', err);
  res.status(500).json({ message: 'Internal server error' });
});

// --- KHỞI ĐỘNG SERVER AN TOÀN ---
const startServer = async () => {
  // 1. Kiểm tra kết nối DB trước
  await testConnection();

  // 2. Nếu DB ngon lành thì mới bật Server
  const server = app.listen(PORT, () => {
    console.log(`🚀 Server is running on port ${PORT}`);
  });

  // Graceful shutdown nằm trong scope này để gọi được biến 'server'
  const gracefulShutdown = async (signal) => {
    console.log(`\n!!! NHẬN ĐƯỢC TÍN HIỆU TẮT: ${signal} !!!`);
    console.log('Closing server gracefully...');
    
    server.close(async () => {
      console.log('HTTP server closed');
      try {
        await pool.end();
        console.log('Database pool closed');
        process.exit(0);
      } catch (error) {
        console.error('Error closing database pool:', error);
        process.exit(1);
      }
    });
    
    // Force close after 10 seconds nếu bị treo
    setTimeout(() => {
        console.error('Could not close connections in time, forcefully shutting down');
        process.exit(1);
    }, 10000);
  };

  process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
  process.on('SIGINT', () => gracefulShutdown('SIGINT'));
};

// Gọi hàm khởi động
startServer();

// Bắt lỗi lạ (Global Error Handler)
process.on('uncaughtException', (err) => {
    console.error('LỖI KHÔNG ĐƯỢC XỬ LÝ (Uncaught Exception):', err);
});

process.on('unhandledRejection', (reason, promise) => {
    console.error('Unhandled Rejection at:', promise, 'reason:', reason);
});