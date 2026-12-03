# Đặc tả RESTful API - Team Finance

## 1. Quy định chung

Mọi API đều đặt dưới địa chỉ gốc `http://localhost:5000/api` và trao đổi dữ liệu bằng định dạng `application/json` với tên trường theo kiểu camelCase. Các đường dẫn riêng tư yêu cầu đính kèm header xác thực:

```http
Authorization: Bearer <jwt_token>
```

Những đường dẫn có tham số `:id` đều đi qua bước kiểm tra `validateObjectId` trong `server/middlewares/validateMiddleware.js` và trả về mã `400` nếu định dạng ID không hợp lệ.

### Mã trạng thái HTTP sử dụng

| Mã | Ý nghĩa | Trường hợp sử dụng |
| :---: | :--- | :--- |
| `200` | OK | Truy vấn, cập nhật hoặc xóa thành công. |
| `201` | Created | Đăng ký tài khoản hoặc tạo bản ghi mới thành công. |
| `400` | Bad Request | Thiếu dữ liệu bắt buộc, sai kiểu dữ liệu, sai định dạng ID hoặc nhập sai mật khẩu hiện tại. |
| `401` | Unauthorized | Thiếu token, token hết hạn/không hợp lệ hoặc sai email/mật khẩu đăng nhập. |
| `403` | Forbidden | Truy cập hoặc sửa xóa dữ liệu thuộc về người dùng khác. |
| `404` | Not Found | Không tìm thấy bản ghi hoặc đường dẫn API không tồn tại. |
| `409` | Conflict | Trùng dữ liệu duy nhất hoặc xóa/đổi loại danh mục đang có dữ liệu tham chiếu. |
| `500` | Internal Server Error | Lỗi hệ thống phát sinh không mong muốn, được xử lý tại `errorMiddleware.js`. |

## 2. Danh sách API Endpoints

| STT | Nhóm | Method | Endpoint | Xác thực | Chức năng |
| :---: | :--- | :---: | :--- | :---: | :--- |
| 0 | Health | GET | `/api/health` | Công khai | Kiểm tra trạng thái hoạt động của Server |
| 1 | Auth | POST | `/api/auth/register` | Công khai | Đăng ký tài khoản mới |
| 2 | Auth | POST | `/api/auth/login` | Công khai | Đăng nhập và nhận JWT |
| 3 | Users | GET | `/api/users/me` | Bearer JWT | Lấy thông tin người dùng hiện tại |
| 4 | Users | PUT | `/api/users/me` | Bearer JWT | Cập nhật họ và tên người dùng |
| 5 | Users | PATCH | `/api/users/me/password` | Bearer JWT | Đổi mật khẩu tài khoản |
| 6 | Categories | GET | `/api/categories` | Bearer JWT | Lấy danh sách danh mục của người dùng |
| 7 | Categories | POST | `/api/categories` | Bearer JWT | Tạo danh mục mới |
| 8 | Categories | PUT | `/api/categories/:id` | Bearer JWT | Cập nhật danh mục |
| 9 | Categories | DELETE | `/api/categories/:id` | Bearer JWT | Xóa danh mục |
| 10 | Transactions | GET | `/api/transactions` | Bearer JWT | Lấy danh sách giao dịch (tìm kiếm, lọc, sắp xếp, phân trang) |
| 11 | Transactions | GET | `/api/transactions/:id` | Bearer JWT | Lấy chi tiết một giao dịch theo ID |
| 12 | Transactions | POST | `/api/transactions` | Bearer JWT | Tạo giao dịch mới |
| 13 | Transactions | PUT | `/api/transactions/:id` | Bearer JWT | Cập nhật giao dịch |
| 14 | Transactions | DELETE | `/api/transactions/:id` | Bearer JWT | Xóa giao dịch |
| 15 | Budgets | GET | `/api/budgets` | Bearer JWT | Lấy danh sách ngân sách kèm tiến độ chi tiêu |
| 16 | Budgets | POST | `/api/budgets` | Bearer JWT | Thiết lập ngân sách tháng cho danh mục chi tiêu |
| 17 | Budgets | PUT | `/api/budgets/:id` | Bearer JWT | Cập nhật hạn mức ngân sách |
| 18 | Budgets | DELETE | `/api/budgets/:id` | Bearer JWT | Xóa ngân sách |
| 19 | Statistics | GET | `/api/statistics/summary` | Bearer JWT | Tổng quan tài chính tháng, so sánh tháng trước và 5 giao dịch gần nhất |
| 20 | Statistics | GET | `/api/statistics/monthly` | Bearer JWT | Thống kê thu/chi/chênh lệch 12 tháng theo năm |
| 21 | Statistics | GET | `/api/statistics/categories` | Bearer JWT | Phân bổ thu hoặc chi theo danh mục trong tháng |
| 22 | Statistics | GET | `/api/statistics/budget-progress` | Bearer JWT | Tiến độ sử dụng ngân sách theo tháng |

## 3. Chi tiết từng Endpoint

### 3.0. Health Check

#### GET `/api/health`

Endpoint công khai dùng để kiểm tra máy chủ đang chạy. Phản hồi `200`:

```json
{
  "success": true,
  "message": "Team Finance API is running",
  "data": {}
}
```

### 3.1. Authentication (`/api/auth`)

#### 1) POST `/api/auth/register`

Endpoint công khai cho phép tạo tài khoản mới. Dữ liệu gửi lên cần đủ `name`, `email` đúng định dạng (chưa từng đăng ký) và `password` dài từ 6 ký tự trở lên.

Request Body:

```json
{
  "name": "Lê Duy Mạnh",
  "email": "manh@example.com",
  "password": "password123"
}
```

Phản hồi `201`:

```json
{
  "success": true,
  "message": "User registered successfully",
  "data": {
    "user": {
      "_id": "674b1a...",
      "name": "Lê Duy Mạnh",
      "email": "manh@example.com",
      "role": "user"
    },
    "token": "eyJhbGciOiJIUzI1NiIs..."
  }
}
```

Các mã lỗi thường gặp gồm `400` khi thiếu hoặc sai dữ liệu đầu vào và `409` nếu email đã tồn tại.

#### 2) POST `/api/auth/login`

Endpoint công khai dùng để xác thực tài khoản và nhận token.

Request Body:

```json
{
  "email": "manh@example.com",
  "password": "password123"
}
```

Thành công trả mã `200` kèm đối tượng `user` (không chứa mật khẩu) và chuỗi `token`. Nếu thiếu thông tin trả mã `400`, sai email hoặc mật khẩu trả mã `401`.

### 3.2. Users (`/api/users`)

#### 3) GET `/api/users/me`

Yêu cầu Bearer JWT. Trả mã `200` cùng thông tin chi tiết của tài khoản đang đăng nhập (trả mã `401` hoặc `404` nếu token sai hoặc tài khoản không tồn tại):

```json
{
  "success": true,
  "message": "Get data successfully",
  "data": {
    "_id": "674b1a...",
    "name": "Lê Duy Mạnh",
    "email": "manh@example.com",
    "role": "user",
    "createdAt": "2026-11-26T03:00:00.000Z",
    "updatedAt": "2026-11-26T03:00:00.000Z"
  }
}
```

#### 4) PUT `/api/users/me`

Yêu cầu Bearer JWT. Endpoint chỉ cho phép sửa trường `name` (chuỗi không rỗng), không cho phép đổi `email` hay `role`. Thành công trả mã `200` với thông tin `user` đã cập nhật; lỗi đầu vào hoặc token trả mã `400`, `401`.

```json
{
  "name": "Lê Duy Mạnh"
}
```

#### 5) PATCH `/api/users/me/password`

Yêu cầu Bearer JWT. Người dùng phải gửi lên `currentPassword` khớp với mật khẩu hiện tại và `newPassword` dài tối thiểu 6 ký tự.

Request Body:

```json
{
  "currentPassword": "password123",
  "newPassword": "newpassword456"
}
```

Phản hồi `200`:

```json
{
  "success": true,
  "message": "Password changed successfully",
  "data": null
}
```

Nếu mật khẩu hiện tại sai hoặc mật khẩu mới không đạt yêu cầu, API trả mã `400` thay vì `401` để Axios Interceptor ở Frontend không tự động xóa phiên đăng nhập của người dùng. Ngoài ra có thể gặp mã `401` hoặc `404` nếu token/tài khoản không hợp lệ.

### 3.3. Categories (`/api/categories`)

#### 6) GET `/api/categories`

Yêu cầu Bearer JWT. Có thể truyền query `type` (`income` hoặc `expense`) để lọc danh mục. Phản hồi `200` trả về danh sách danh mục của người dùng hiện tại, sắp xếp giảm dần theo `createdAt`.

#### 7) POST `/api/categories`

Yêu cầu Bearer JWT. Tạo danh mục mới cho người dùng.

```json
{
  "name": "Ăn uống",
  "type": "expense",
  "icon": "Utensils"
}
```

Thành công trả mã `201` kèm bản ghi vừa tạo. Nếu thiếu tên, sai loại trả mã `400`; nếu trùng `name` và `type` trong cùng tài khoản thì trả mã `409`.

#### 8) PUT `/api/categories/:id`

Yêu cầu Bearer JWT. Cho phép truyền một hoặc nhiều trường `name`, `type`, `icon` để cập nhật. Thành công trả mã `200`; có thể trả `400`, `404` hoặc `409` nếu trùng tên cùng loại hay đổi `type` khi danh mục đang được giao dịch/ngân sách sử dụng.

#### 9) DELETE `/api/categories/:id`

Yêu cầu Bearer JWT. Thành công trả mã `200` với `{ "success": true, "message": "Category deleted successfully", "data": null }`. Nếu danh mục đang được giao dịch hoặc ngân sách tham chiếu thì trả mã `409`, các lỗi khác trả `400` hoặc `404`.

### 3.4. Transactions (`/api/transactions`)

#### 10) GET `/api/transactions`

Yêu cầu Bearer JWT. Hỗ trợ truy vấn với các tham số: `page` (mặc định 1), `limit` (mặc định 10), `type` (`income` hoặc `expense`), `category` (ID danh mục), `startDate` và `endDate` (định dạng YYYY-MM-DD, quy đổi về đầu và cuối ngày UTC), `search` (tìm theo `description` qua `escapeRegex`), cùng `sortBy` (`date`, `amount`, `createdAt`; mặc định `date`) và `order` (`asc`, `desc`; mặc định `desc`).

Phản hồi `200` gồm mảng giao dịch đã populate `category` (`name`, `icon`, `type`) và đối tượng `pagination` (`page`, `limit`, `total`, `totalPages`).

#### 11) GET `/api/transactions/:id`

Yêu cầu Bearer JWT. Trả mã `200` kèm chi tiết giao dịch, hoặc `400`, `403` (giao dịch của người khác), `404`.

#### 12) POST `/api/transactions`

Yêu cầu Bearer JWT. Đầu vào cần `amount` là số hữu hạn lớn hơn 0, `category` hợp lệ thuộc người dùng hiện tại và có `type` khớp với giao dịch. Thành công trả mã `201`.

```json
{
  "category": "674b1c...",
  "type": "expense",
  "amount": 65000,
  "description": "Ăn trưa",
  "date": "2026-12-01"
}
```

#### 13) PUT `/api/transactions/:id`

Yêu cầu Bearer JWT. Truyền các trường muốn sửa trong `category`, `type`, `amount`, `description`, `date`. Thành công trả mã `200` kèm giao dịch đã populate `category`; lỗi trả `400`, `403` hoặc `404`.

#### 14) DELETE `/api/transactions/:id`

Yêu cầu Bearer JWT. Thành công trả mã `200` với `{ "success": true, "message": "Transaction deleted successfully", "data": null }`; lỗi trả `400`, `403` hoặc `404`.

### 3.5. Budgets (`/api/budgets`)

#### 15) GET `/api/budgets`

Yêu cầu Bearer JWT. Hỗ trợ lọc tùy chọn theo `month` (1 đến 12) và `year` (1900 đến 2100). Phản hồi `200` trả về danh sách ngân sách kèm thông tin `category` và các trường tính động (`spent`, `remaining`, `percentage`, `isOverBudget`):

```json
{
  "success": true,
  "message": "Budgets fetched successfully",
  "data": [
    {
      "_id": "674b20...",
      "user": "674b1a...",
      "category": {
        "_id": "674b1c...",
        "name": "Ăn uống",
        "type": "expense",
        "icon": "Utensils"
      },
      "month": 12,
      "year": 2026,
      "limit": 3000000,
      "spent": 1500000,
      "remaining": 1500000,
      "percentage": 50,
      "isOverBudget": false
    }
  ]
}
```

#### 16) POST `/api/budgets`

Yêu cầu Bearer JWT. Đầu vào cần `limit` lớn hơn 0, `month` nguyên từ 1 đến 12, `year` nguyên từ 1900 đến 2100 và `category` thuộc nhóm chi tiêu của người dùng hiện tại.

```json
{
  "category": "674b1c...",
  "month": 12,
  "year": 2026,
  "limit": 3000000
}
```

Thành công trả mã `201`; lỗi trả `400`, `404` hoặc `409` nếu đã tồn tại ngân sách cho danh mục này trong cùng tháng và năm.

#### 17) PUT `/api/budgets/:id`

Yêu cầu Bearer JWT. Phía Backend kiểm tra `limit` lớn hơn 0 và vẫn chặn trùng nếu request có gửi kèm `month` hoặc `year`. Tuy nhiên, trên giao diện `client/src/pages/budgets/Budgets.tsx`, form sửa ngân sách khóa (`disabled`) ba ô `category`, `month`, `year` và chỉ mở khóa sửa `limit` để giữ cố định kỳ ngân sách đang theo dõi; khi muốn đặt hạn mức cho tháng hoặc danh mục khác, người dùng tạo một ngân sách mới.

```json
{
  "limit": 3500000
}
```

Thành công trả mã `200`; các mã lỗi có thể gặp là `400`, `404` và `409`.

#### 18) DELETE `/api/budgets/:id`

Yêu cầu Bearer JWT. Thành công trả mã `200` với `{ "success": true, "message": "Budget deleted successfully", "data": null }`; lỗi trả `400` hoặc `404`.

### 3.6. Statistics (`/api/statistics`)

#### 19) GET `/api/statistics/summary`

Yêu cầu Bearer JWT. Nhận query `month` và `year`. Trả mã `200` gồm tổng số dư tích lũy (`totalBalance`), tổng thu/chi/chênh lệch tháng (`totalIncome`, `totalExpense`, `monthlyDifference`), số liệu so sánh với tháng trước (`comparison`) và tối đa 5 giao dịch gần nhất (`recentTransactions`).

#### 20) GET `/api/statistics/monthly`

Yêu cầu Bearer JWT. Nhận query `year`. Trả mã `200` gồm mảng 12 tháng, mỗi phần tử chứa `month`, `year`, `income`, `expense`, `balance`.

#### 21) GET `/api/statistics/categories`

Yêu cầu Bearer JWT. Nhận query `month`, `year` và `type` (`expense` hoặc `income`, mặc định `expense`). Trả mã `200` với danh sách thống kê từng danh mục (`category`, `name`, `icon`, `total`, `count`, `percentage`) sắp xếp giảm dần theo `total`.

#### 22) GET `/api/statistics/budget-progress`

Yêu cầu Bearer JWT. Nhận query `month` và `year`. Trả mã `200` gồm mảng tiến độ ngân sách của tháng chọn với các trường `_id`, `category`, `month`, `year`, `limit`, `spent`, `remaining`, `percentage` và `isOverBudget`.
