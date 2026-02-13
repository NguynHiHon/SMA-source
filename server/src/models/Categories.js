const mongoose = require('mongoose');

const CategorySchema = new mongoose.Schema({
  name: { 
    type: String, 
    required: [true, 'Tên danh mục là bắt buộc'],
    trim: true 
  },
  id: { 
    type: String, 
    required: true, 
    unique: true 
  }, // ID tùy chỉnh (ví dụ: sub_toyota) để ánh xạ từ file JSON
  parent_id: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'Category', 
    default: null 
  }, // Trỏ đến _id của danh mục cha
  description: { 
    type: String 
  },
  status: { 
    type: String, 
    enum: ['active', 'inactive'], 
    default: 'active' 
  },
  slug: { 
    type: String, 
    unique: true 
  } // Dùng cho đường dẫn URL (ví dụ: /san-pham/toyota)
}, { 
  timestamps: true // Tự động tạo createdAt và updatedAt
});

// Middleware tự động tạo slug trước khi lưu
CategorySchema.pre('save', async function() { // Bỏ tham số next
  if (this.isModified('name')) {
    this.slug = this.name.toLowerCase()
                         .replace(/ /g, '-')
                         .replace(/[^\w-]+/g, ''); // Thêm regex để xóa ký tự đặc biệt nếu muốn
  }
  // Không gọi next() ở đây
});

module.exports = mongoose.model('Category', CategorySchema, 'Category');