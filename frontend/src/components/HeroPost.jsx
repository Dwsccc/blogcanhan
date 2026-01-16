import { Link } from 'react-router-dom';
import './HeroPost.css';

function HeroPost({ post }) {
  // 1. Hàm xử lý link ảnh "bất chấp" dữ liệu đầu vào
  const getImageUrl = (imagePath) => {
    // Nếu không có dữ liệu -> Trả về ảnh mẫu
    if (!imagePath) return 'https://images.unsplash.com/photo-1499750310107-5fef28a66643?w=1200&h=600&fit=crop';
    
    // Nếu là ảnh trên mạng (http...) -> Giữ nguyên
    if (imagePath.startsWith('http')) return imagePath;

    // --- XỬ LÝ LOGIC GHÉP CHUỖI ---
    const BASE_URL = 'http://localhost:3000';
    
    // Bước 1: Xóa dấu / hoặc \ ở đầu chuỗi (nếu có) để chuẩn hóa
    // Ví dụ: "/uploads/anh.jpg" -> "uploads/anh.jpg"
    let cleanPath = imagePath.replace(/^[\/\\]/, '');

    // Bước 2: Kiểm tra xem có chữ "uploads/" chưa?
    // Nếu database chỉ lưu mỗi tên file "anh.jpg" -> ta tự thêm "uploads/" vào
    if (!cleanPath.startsWith('uploads/')) {
        cleanPath = `uploads/${cleanPath}`;
    }

    // Bước 3: Ghép với server
    // Kết quả luôn là: http://localhost:3000/uploads/ten-file.jpg
    return `${BASE_URL}/${cleanPath}`;
  };

  // 2. Hàm format ngày (giữ nguyên)
  const formatDate = (dateString) => {
    if (!dateString) return 'December 22, 2025';
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  return (
    <div className="hero-post">
      <div className="hero-image">
        <img 
          // Gọi hàm xử lý ảnh mới
          src={getImageUrl(post?.image)} 
          alt={post?.title || 'Featured Post'}
          onError={(e) => {
            // Log ra console để biết tại sao lỗi (nếu vẫn lỗi)
            console.log("Ảnh bị lỗi khi load URL:", e.target.src);
            e.target.onerror = null;
            e.target.src = 'https://images.unsplash.com/photo-1499750310107-5fef28a66643?w=1200&h=600&fit=crop';
          }}
        />
        <div className="hero-overlay">
          <div className="hero-content">
            <span className="hero-category">{post?.category || 'Featured'}</span>
            <h1>{post?.title || 'Welcome to My Personal Blog'}</h1>
            <p>{post?.excerpt || 'Discover amazing articles, insights, and stories from our community of writers.'}</p>
            <div className="hero-meta">
              <span className="hero-author">{post?.author || post?.username || 'Admin'}</span>
              <span className="hero-date">{formatDate(post?.created_at || post?.date)}</span>
            </div>
            <Link to={`/post/${post?.id || 1}`} className="btn-read-more">Read More</Link>
          </div>
        </div>
      </div>
    </div>
  );
}

export default HeroPost;