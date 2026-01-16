import { Link } from 'react-router-dom';
import './PostCard.css';

function PostCard({ post }) {
  // 1. Cấu hình địa chỉ Server Backend
  const API_URL = 'http://localhost:3000';

  // 2. Hàm xử lý link ảnh thông minh (Giống HeroPost)
  const getImageUrl = (imagePath) => {
    // Nếu không có ảnh -> Trả về ảnh mặc định
    if (!imagePath) return 'https://images.unsplash.com/photo-1486312338219-ce68d2c6f44d?w=400&h=300&fit=crop';
    
    // Nếu là ảnh mạng (http...) -> Giữ nguyên
    if (imagePath.startsWith('http')) return imagePath;

    // Xử lý ảnh từ server mình (xóa dấu / ở đầu nếu có để tránh bị 2 dấu //)
    const cleanPath = imagePath.replace(/^[\/\\]/, '');
    
    // Đảm bảo luôn có chữ 'uploads/'
    const finalPath = cleanPath.startsWith('uploads/') ? cleanPath : `uploads/${cleanPath}`;

    // Nối với địa chỉ server: http://localhost:3000/uploads/ten-anh.jpg
    return `http://localhost:3000/${finalPath}`;
  };

  // 3. Hàm format ngày tháng cho đẹp
  const formatDate = (dateString) => {
    if (!dateString) return 'Unknown Date';
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short', // Dùng 'short' (Jan, Feb) cho gọn card
      day: 'numeric'
    });
  };

  return (
    <div className="post-card">
      <div className="post-card-image">
        <img 
          // Gọi hàm xử lý ảnh
          src={getImageUrl(post?.image)} 
          alt={post?.title || 'Untitled'}
          
          // Tự động thay thế bằng ảnh mẫu nếu ảnh gốc bị lỗi
          onError={(e) => {
            e.target.onerror = null;
            e.target.src = 'https://images.unsplash.com/photo-1486312338219-ce68d2c6f44d?w=400&h=300&fit=crop';
          }}
        />
        <span className="post-card-category">{post?.category || 'General'}</span>
      </div>
      
      <div className="post-card-content">
        <h3>{post?.title || 'No Title'}</h3>
        
        <p className="post-card-excerpt">
          {post?.excerpt 
            ? post.excerpt.substring(0, 100) + '...' // Cắt ngắn nếu dài quá
            : 'Click to read more about this topic...'}
        </p>
        
        <div className="post-card-meta">
          {/* Mapping đúng tên trường từ Database: author, author_name hoặc username */}
          <span className="post-author">{post?.author || post?.author_name || post?.username || 'Admin'}</span>
          
          {/* Mapping đúng ngày tháng: created_at */}
          <span className="post-date">{formatDate(post?.created_at || post?.date)}</span>
        </div>
        
        <Link to={`/post/${post?.id}`} className="btn-read-post">Read More →</Link>
      </div>
    </div>
  );
}

export default PostCard;