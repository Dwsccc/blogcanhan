import mysql from 'mysql2/promise';
import dotenv from 'dotenv';

dotenv.config();

console.log("--- DANG KHOI TAO KET NOI DATABASE ---");

const pool = mysql.createPool({
  // Dùng toán tử || để vừa đọc được file .env, vừa có giá trị mặc định an toàn
  host: process.env.DB_HOST || '127.0.0.1',
  port: process.env.DB_PORT ? parseInt(process.env.DB_PORT) : 3308, // Port 3308 của bạn
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || 'password',
  database: process.env.DB_NAME || 'blog_db',

  // --- PHẦN QUAN TRỌNG NHẤT: CHỐNG MẤT KẾT NỐI ---
  waitForConnections: true,
  connectionLimit: 10,
  maxIdle: 10,             // Số lượng kết nối rảnh tối đa
  idleTimeout: 60000,      // 60 giây: Reset kết nối rảnh để giải phóng bộ nhớ
  queueLimit: 0,
  enableKeepAlive: true,   // <--- CÁI NÀY GIÚP KHÔNG BỊ DISCONNECT
  keepAliveInitialDelay: 0 // Gửi tín hiệu 'ping' ngay lập tức khi rảnh
  // ------------------------------------------------
});

// Hàm kiểm tra kết nối (Dùng để gọi bên server.js khi khởi động)
export const testConnection = async () => {
    try {
        const connection = await pool.getConnection();
        console.log(`✅ Kết nối Database THÀNH CÔNG! (Host: ${process.env.DB_HOST || '127.0.0.1'} | Port: ${process.env.DB_PORT || 3308})`);
        connection.release(); // Trả kết nối về hồ chứa (pool) ngay
    } catch (error) {
        console.error('❌ KẾT NỐI THẤT BẠI:', error.message);
        // Không exit ở đây để server vẫn có thể thử lại sau
    }
};

export default pool;