import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import routes from './routes';
import './jobs/cleanup-pending';
dotenv.config();

const app = express();
const DEFAULT_PORT = parseInt(process.env.PORT || '5000');

// ✅ ĐƠN GIẢN HÓA CORS CHO DEVELOPMENT
app.use(cors({
  origin: true,  // Cho phép tất cả origins (CHỈ DÙNG TRONG DEVELOPMENT)
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Static files
app.use('/uploads', express.static('uploads'));

// Routes
app.use('/api', routes);

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'OK', timestamp: new Date() });
});

// Error handling middleware
app.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
  console.error(err.stack);
  res.status(err.status || 500).json({
    message: err.message || 'Lỗi server',
    error: process.env.NODE_ENV === 'development' ? err : {}
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ message: 'Không tìm thấy đường dẫn' });
});

// ==================== TỰ ĐỘNG TÌM PORT TRỐNG ====================
const findAvailablePort = (startPort: number): Promise<number> => {
  return new Promise((resolve, reject) => {
    const server = app.listen(startPort, () => {
      server.close(() => {
        resolve(startPort);
      });
    });
    
    server.on('error', (err: any) => {
      if (err.code === 'EADDRINUSE') {
        console.log(`⚠️  Port ${startPort} is busy, trying ${startPort + 1}...`);
        resolve(findAvailablePort(startPort + 1));
      } else {
        reject(err);
      }
    });
  });
};

// Khởi động server
const startServer = async () => {
  try {
    const port = await findAvailablePort(DEFAULT_PORT);
    app.listen(port, () => {
      console.log(`\n🚀 Server is running!`);
      console.log(`📡 API: http://localhost:${port}/api`);
      console.log(`❤️  Health: http://localhost:${port}/health`);
      console.log(`✅ Started on port ${port}\n`);
    });
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
};

startServer();