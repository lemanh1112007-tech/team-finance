# Thiết kế Cơ sở Dữ liệu - Team Finance

## 1. Tổng quan và sơ đồ quan hệ 1-N

Hệ thống dùng cơ sở dữ liệu MongoDB (`team_finance`) gồm 4 Collection là `users`, `categories`, `transactions` và `budgets`. Các Collection liên kết với nhau qua trường khóa `ObjectId` và thuộc tính `ref` trong Mongoose. Dữ liệu thống kê và tiến độ ngân sách không lưu ở bảng riêng mà được tính trực tiếp bằng Aggregation Pipeline từ `transactions` và `budgets`.

```text
users (1) ───────────< (N) categories
  │                         │
  │ (1)                     ├───< (N) transactions
  ├─────────────────────────┘
  │
  │ (1)                     ┌───< (N) budgets
  └─────────────────────────┴───  (category.type = "expense")
```

Từ sơ đồ trên có 5 mối quan hệ 1-N chính: một người dùng sở hữu nhiều danh mục, nhiều giao dịch và nhiều ngân sách; một danh mục có thể xuất hiện trong nhiều giao dịch hoặc nhiều kỳ ngân sách (riêng ngân sách chỉ áp dụng cho danh mục chi tiêu).

## 2. Đặc tả 4 Mongoose Collections

### 2.1. Collection `users` (`server/models/User.js`)

| Tên trường | Kiểu dữ liệu | Bắt buộc | Mặc định | Ràng buộc và mô tả |
| :--- | :--- | :---: | :--- | :--- |
| `_id` | ObjectId | Có | Tự sinh | Khóa chính người dùng. |
| `name` | String | Có | Không | Bỏ khoảng trắng hai đầu (`trim: true`), họ tên người dùng. |
| `email` | String | Có | Không | Duy nhất (`unique: true`), `trim: true`, chuyển chữ thường (`lowercase: true`). |
| `password` | String | Có | Không | Tối thiểu 6 ký tự, ẩn mặc định (`select: false`), lưu chuỗi băm `bcryptjs` (salt = 10). |
| `role` | String | Không | `"user"` | Chỉ nhận giá trị `"user"`. |
| `createdAt` | Date | Tự động | `timestamps` | Thời điểm tạo bản ghi. |
| `updatedAt` | Date | Tự động | `timestamps` | Thời điểm cập nhật bản ghi. |

Trong Schema của người dùng, trường `password` được đặt `select: false` để loại khỏi kết quả của các câu lệnh truy vấn thông thường. Chỉ khi xử lý đăng nhập hoặc đổi mật khẩu, controller mới gọi `.select("+password")` để lấy chuỗi hash mang đi đối chiếu bằng `bcrypt.compare()`.

### 2.2. Collection `categories` (`server/models/Category.js`)

| Tên trường | Kiểu dữ liệu | Bắt buộc | Mặc định | Ràng buộc và mô tả |
| :--- | :--- | :---: | :--- | :--- |
| `_id` | ObjectId | Có | Tự sinh | Khóa chính danh mục. |
| `user` | ObjectId | Có | Không | Tham chiếu `User`, chủ sở hữu danh mục. |
| `name` | String | Có | Không | Bỏ khoảng trắng hai đầu (`trim: true`), tên danh mục. |
| `type` | String | Có | Không | Nhận giá trị `"income"` hoặc `"expense"`. |
| `icon` | String | Không | `"default-icon"` | Tên icon Lucide (ví dụ `"Utensils"`, `"Wallet"`, `"Car"`). |
| `createdAt` | Date | Tự động | `timestamps` | Thời điểm tạo bản ghi. |
| `updatedAt` | Date | Tự động | `timestamps` | Thời điểm cập nhật bản ghi. |

### 2.3. Collection `transactions` (`server/models/Transaction.js`)

| Tên trường | Kiểu dữ liệu | Bắt buộc | Mặc định | Ràng buộc và mô tả |
| :--- | :--- | :---: | :--- | :--- |
| `_id` | ObjectId | Có | Tự sinh | Khóa chính giao dịch. |
| `user` | ObjectId | Có | Không | Tham chiếu `User`, chủ sở hữu giao dịch. |
| `category` | ObjectId | Có | Không | Tham chiếu `Category`, phải cùng `user` và khớp `type`. |
| `type` | String | Có | Không | Nhận giá trị `"income"` hoặc `"expense"`. |
| `amount` | Number | Có | Không | Giá trị tối thiểu là 1, đơn vị VND. |
| `description` | String | Không | Không | Bỏ khoảng trắng hai đầu (`trim: true`), ghi chú giao dịch. |
| `date` | Date | Có | `Date.now` | Ngày phát sinh giao dịch. |
| `createdAt` | Date | Tự động | `timestamps` | Thời điểm tạo bản ghi. |
| `updatedAt` | Date | Tự động | `timestamps` | Thời điểm cập nhật bản ghi. |

### 2.4. Collection `budgets` (`server/models/Budget.js`)

| Tên trường | Kiểu dữ liệu | Bắt buộc | Mặc định | Ràng buộc và mô tả |
| :--- | :--- | :---: | :--- | :--- |
| `_id` | ObjectId | Có | Tự sinh | Khóa chính ngân sách. |
| `user` | ObjectId | Có | Không | Tham chiếu `User`, chủ sở hữu ngân sách. |
| `category` | ObjectId | Có | Không | Tham chiếu `Category`, chỉ nhận danh mục có `type` là `"expense"`. |
| `month` | Number | Có | Không | Tháng áp dụng, từ 1 đến 12. |
| `year` | Number | Có | Không | Năm áp dụng, kiểm tra số nguyên từ 1900 đến 2100 tại Controller. |
| `limit` | Number | Có | Không | Giá trị tối thiểu là 1, hạn mức chi tiêu tháng (VND). |
| `createdAt` | Date | Tự động | `timestamps` | Thời điểm tạo bản ghi. |
| `updatedAt` | Date | Tự động | `timestamps` | Thời điểm cập nhật bản ghi. |

Các trường tiến độ gồm `spent`, `remaining`, `percentage` và `isOverBudget` không lưu cứng trong Collection `budgets`. Mỗi lần người dùng xem danh sách ngân sách hoặc thống kê, máy chủ dùng `Transaction.aggregate()` để cộng tổng chi tiêu thực tế rồi gắn vào kết quả trả về.

## 3. Chỉ mục (Indexes) và toàn vẹn tham chiếu

### 3.1. Các Unique Index đã thiết lập

Trên Collection `users`, hệ thống đánh chỉ mục duy nhất `{ email: 1 }` để ngăn chặn đăng ký trùng email trên toàn ứng dụng.

Trên Collection `categories`, chỉ mục kết hợp giúp một người dùng không thể tạo hai danh mục trùng tên trong cùng nhóm thu hoặc chi, nhưng hai tài khoản khác nhau vẫn đặt trùng tên danh mục bình thường:

```js
categorySchema.index({ user: 1, name: 1, type: 1 }, { unique: true });
```

Trên Collection `budgets`, chỉ mục kết hợp đảm bảo mỗi danh mục chi tiêu của một người dùng chỉ có tối đa một bản ghi ngân sách trong cùng một tháng và năm:

```js
budgetSchema.index({ user: 1, category: 1, month: 1, year: 1 }, { unique: true });
```

Khi MongoDB trả về lỗi trùng khóa mã 11000 trên các chỉ mục kết hợp này, `errorMiddleware.js` sẽ lọc bỏ khóa `"user"` khỏi `err.keyValue` trước khi ghép câu thông báo lỗi gửi về giao diện.

### 3.2. Kiểm tra tham chiếu trước khi ghi dữ liệu

Trước khi xóa hoặc đổi loại (`type`) của một danh mục, `categoryController.js` kiểm tra song song `Transaction.exists({ user, category: id })` và `Budget.exists({ user, category: id })`. Nếu danh mục đang được giao dịch hoặc ngân sách sử dụng, hệ thống từ chối thao tác và trả mã `409`.

Tương tự, khi thêm hoặc sửa giao dịch, `transactionController.js` xác minh danh mục phải thuộc về người dùng hiện tại và có cùng loại thu hoặc chi. Khi thiết lập ngân sách mới, `budgetController.js` chỉ chấp nhận danh mục thuộc nhóm chi tiêu (`expense`).
