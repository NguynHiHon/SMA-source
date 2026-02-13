const mongoose = require("mongoose");

const productSchema = new mongoose.Schema({
  name: { type: String, required: true }, // Tên chính (VD: SMA Smartbox 8in1 Altis)
  sub_name: String, // Phiên bản (VD: Bản App 4G + Bluetooth)
  category_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Category",
    required: true,
  }, // Tham chiếu đến Category
  sku: { type: String }, // Bỏ unique: true  import_price: Number,                          // Giá nhập
  retail_price: Number, // Giá bán lẻ
  partner_price: Number, // Giá đại lý
  listed_price: Number, // Giá niêm yết
  warranty: String, // Thời gian bảo hành
  is_4g: { type: Boolean, default: false }, // Có hỗ trợ 4G hay không
  oem: { type: String, default: "SMA" }, // Thương hiệu/Xuất xứ
  images: [String], // Mảng chứa tên file ảnh
  detail: String, // Mô tả tính năng
  status: { type: String, default: "active" },
});
module.exports = mongoose.model("Product", productSchema, "Product");
