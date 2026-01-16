import { useState, useEffect, useRef } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
// Bạn có thể dùng chung CSS với CreatePost cho đồng bộ
import './CreatePost.css'; 

function EditPost() {
  const navigate = useNavigate();
  const { id } = useParams();
  const fileInputRef = useRef(null);
  
  const [formData, setFormData] = useState({
    title: '',
    content: '',
    excerpt: '',
    category: ''
  });
  
  const [imageFile, setImageFile] = useState(null);
  const [currentImage, setCurrentImage] = useState(null); // Ảnh đang lưu trong DB
  const [imagePreview, setImagePreview] = useState(null); // Ảnh mới user vừa chọn
  const [categories, setCategories] = useState([]);
  
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);

  const API_URL = 'http://localhost:3000';

  // --- 1. Hàm xử lý đường dẫn ảnh chuẩn (Copy từ PostCard/HeroPost) ---
  const getImageUrl = (imagePath) => {
    if (!imagePath) return null;
    if (imagePath.startsWith('http')) return imagePath;
    const cleanPath = imagePath.replace(/^[\/\\]/, '');
    const finalPath = cleanPath.startsWith('uploads/') ? cleanPath : `uploads/${cleanPath}`;
    return `${API_URL}/${finalPath}`;
  };

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) {
      navigate('/login');
      return;
    }

    const fetchData = async () => {
      try {
        setLoading(true);

        // Fetch post data
        const postResponse = await fetch(`${API_URL}/api/posts/${id}`, {
          headers: { 'Authorization': `Bearer ${token}` }
        });

        if (!postResponse.ok) throw new Error('Failed to fetch post');
        const post = await postResponse.json();

        setFormData({
          title: post.title,
          content: post.content,
          excerpt: post.excerpt || '',
          category: post.category || ''
        });
        setCurrentImage(post.image); // Lưu đường dẫn gốc từ DB

        // Fetch categories
        const categoriesResponse = await fetch(`${API_URL}/api/categories`);
        if (categoriesResponse.ok) {
          const categoriesData = await categoriesResponse.json();
          setCategories(categoriesData);
        }
      } catch (err) {
        console.error('Error fetching data:', err);
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [id, navigate]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp'];
      if (!allowedTypes.includes(file.type)) {
        setError('Only image files are allowed');
        e.target.value = '';
        return;
      }
      if (file.size > 5 * 1024 * 1024) {
        setError('Image must be less than 5MB');
        e.target.value = '';
        return;
      }

      setImageFile(file);
      setError(null);
      
      // Tạo preview cho ảnh mới chọn
      const previewUrl = URL.createObjectURL(file);
      setImagePreview(previewUrl);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError(null);

    try {
      const token = localStorage.getItem('token');
      const formDataToSend = new FormData();
      
      formDataToSend.append('title', formData.title);
      formDataToSend.append('content', formData.content);
      formDataToSend.append('excerpt', formData.excerpt);
      formDataToSend.append('category', formData.category);
      
      if (imageFile) {
        formDataToSend.append('image', imageFile);
      }

      const response = await fetch(`${API_URL}/api/posts/${id}`, {
        method: 'PUT',
        headers: { 'Authorization': `Bearer ${token}` },
        body: formDataToSend
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.message || 'Failed to update post');
      }

      // Dọn dẹp bộ nhớ preview
      if (imagePreview) URL.revokeObjectURL(imagePreview);
      
      navigate(`/post/${id}`);
    } catch (err) {
      setError(err.message);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } finally {
      setSaving(false);
    }
  };

  // Nút hủy chọn ảnh mới (Quay về ảnh cũ)
  const handleCancelImageUpdate = () => {
    setImageFile(null);
    setImagePreview(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  if (loading) return <div className="loading">Loading...</div>;

  return (
    // Tái sử dụng class của CreatePost để đỡ phải viết CSS mới
    <div className="create-post-container"> 
      <div className="create-post-wrapper">
        <h1>Edit Post</h1>
        
        {error && <div className="alert alert-error">{error}</div>}

        <form onSubmit={handleSubmit} className="create-post-form">
          <div className="form-group">
            <label htmlFor="title">Title *</label>
            <input
              type="text"
              id="title"
              name="title"
              value={formData.title}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-row">
            <div className="form-group half">
              <label htmlFor="category">Category</label>
              <select
                id="category"
                name="category"
                value={formData.category}
                onChange={handleChange}
                required
              >
                <option value="">Select a category</option>
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.name}>{cat.name}</option>
                ))}
              </select>
            </div>

            <div className="form-group half">
              <label htmlFor="image">Change Image</label>
              <input
                type="file"
                id="image"
                ref={fileInputRef}
                onChange={handleImageChange}
                accept="image/*"
                className="file-input"
              />
            </div>
          </div>

          {/* --- PHẦN HIỂN THỊ ẢNH THÔNG MINH --- */}
          <div className="image-preview-container" style={{ textAlign: 'center', marginBottom: '20px' }}>
            <p style={{ fontWeight: 'bold', marginBottom: '10px' }}>
              {imagePreview ? 'New Image Preview:' : 'Current Image:'}
            </p>
            
            {/* Logic: Ưu tiên hiện ảnh mới chọn -> Nếu không có thì hiện ảnh cũ -> Nếu không có nữa thì ẩn */}
            {(imagePreview || currentImage) && (
              <img 
                src={imagePreview || getImageUrl(currentImage)} 
                alt="Post preview" 
                style={{ maxWidth: '100%', maxHeight: '300px', borderRadius: '8px', boxShadow: '0 2px 5px rgba(0,0,0,0.1)' }}
                onError={(e) => {
                    e.target.onerror = null;
                    e.target.style.display = 'none'; // Ẩn nếu lỗi
                }}
              />
            )}

            {/* Nút Hủy chọn ảnh mới */}
            {imagePreview && (
              <button 
                type="button" 
                onClick={handleCancelImageUpdate}
                className="btn-remove-image"
                style={{ marginTop: '10px' }}
              >
                Cancel Change (Keep Old Image)
              </button>
            )}
          </div>
          {/* ------------------------------------- */}

          <div className="form-group">
            <label htmlFor="excerpt">Excerpt</label>
            <textarea
              id="excerpt"
              name="excerpt"
              value={formData.excerpt}
              onChange={handleChange}
              rows="3"
            />
          </div>

          <div className="form-group">
            <label htmlFor="content">Content *</label>
            <textarea
              id="content"
              name="content"
              value={formData.content}
              onChange={handleChange}
              required
              rows="12"
            />
          </div>

          <div className="form-actions">
            <button
              type="button"
              onClick={() => navigate(`/post/${id}`)}
              className="btn btn-secondary"
              disabled={saving}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn btn-primary"
              disabled={saving}
            >
              {saving ? 'Saving...' : 'Update Post'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default EditPost;