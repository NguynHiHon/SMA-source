// hoan test commit 
const mongoose = require('mongoose');

const orderSchema = new mongoose.Schema({
    order_id: { type: String, required: true, unique: true }, // Mã đơn hàng duy nhất
    customer_name: { type: String, required: true }, // Tên khách hàng    
    customer_email: { type: String, required: true }, // Email khách hàng

    customer_phone: { type: String, required: true }, // Số điện thoại khách hàng

    shipping_address: { type: String, required: true }, // Địa chỉ giao hàng

    order_date: { type: Date, default: Date.now }, // Ngày đặt hàng
});
// tạo tạm để test commit, sau này sẽ thêm các trường như sản phẩm đã đặt, số lượng, giá cả, trạng thái đơn hàng, v.v. vào schema này.
modules.exports = mongoose.model('Order', orderSchema, 'Order');    