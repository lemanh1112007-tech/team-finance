# Đặc tả Dự án - Team Finance

## 1. Mục tiêu đề tài

Nhóm xây dựng ứng dụng quản lý tài chính cá nhân theo hướng tách biệt hoàn toàn giữa giao diện người dùng (React + TypeScript) và máy chủ API (Node.js + Express). Ứng dụng gồm 8 màn hình chức năng dùng chung một khung bố cục và có thể sử dụng trên cả máy tính lẫn điện thoại.

Về mặt dữ liệu và bảo mật, hệ thống lưu trữ trên MongoDB với 4 bảng chính có liên kết khóa ngoại và kiểm tra ràng buộc khi thêm, sửa, xóa. Phía giao diện kết hợp Context API để giữ phiên đăng nhập và Redux Toolkit để đồng bộ danh sách giao dịch. Quá trình làm việc nhóm được quản lý qua GitHub bằng cách chia nhánh theo cụm chức năng và thống nhất trước định dạng dữ liệu trao đổi.

## 2. Công nghệ sử dụng

### 2.1. Phía Frontend (`client/`)

| Công nghệ | Vai trò trong dự án |
| :--- | :--- |
| React 19 + TypeScript | Xây dựng giao diện theo từng component và kiểm tra kiểu dữ liệu khi biên dịch. |
| Vite | Khởi tạo môi trường phát triển nhanh và đóng gói mã nguồn bản build. |
| React Router DOM v7 | Điều hướng SPA phía Client, tách biệt trang công khai và trang cần đăng nhập. |
| Context API | Quản lý thông tin người dùng, token và trạng thái kiểm tra phiên tại `AuthContext.tsx`. |
| Redux Toolkit | Lưu trữ danh sách giao dịch, bộ lọc và số trang hiện tại qua `transactionSlice.ts`. |
| Axios | Gửi các yêu cầu HTTP thông qua một cấu hình chung tại `services/api.ts`. |
| Tailwind CSS v4 | Xây dựng giao diện, bảng màu chủ đạo và căn chỉnh điểm ngắt màn hình nhỏ. |
| Lucide React, Recharts | Hiển thị biểu tượng cho danh mục và vẽ biểu đồ cột, miền, tròn. |

### 2.2. Phía Backend (`server/`)

| Công nghệ | Vai trò trong dự án |
| :--- | :--- |
| Node.js + Express.js | Tổ chức RESTful API theo luồng Route, Middleware, Controller, Service và Model. |
| MongoDB Atlas + Mongoose | Định nghĩa cấu trúc dữ liệu, thiết lập Unique Index và tổng hợp số liệu thống kê. |
| `jsonwebtoken` | Cấp phát và kiểm tra tính hợp lệ của JWT Bearer Token ở tầng Middleware. |
| `bcryptjs` | Băm mật khẩu khi tạo tài khoản hoặc đổi mật khẩu và đối chiếu lúc đăng nhập. |
| `dotenv`, `cors` | Đọc biến môi trường từ tệp `.env` và cấu hình chia sẻ tài nguyên CORS. |

## 3. Quy chuẩn đặt tên và cấu trúc dữ liệu

### 3.1. Quy tắc đặt tên

| Thành phần | Quy tắc | Ví dụ trong mã nguồn |
| :--- | :--- | :--- |
| React Page / Component | PascalCase | `Budgets.tsx`, `TransactionModal.tsx` |
| Interface / Type | PascalCase | `Transaction`, `TransactionType`, `UserRole` |
| Mongoose Model | PascalCase | `User.js`, `Category.js`, `Transaction.js`, `Budget.js` |
| Controller / Route / Service | camelCase kèm hậu tố | `budgetController.js`, `budgetRoutes.js`, `budgetService.ts` |
| Hàm và biến | camelCase | `fetchBudgets`, `totalExpense`, `isOverBudget` |
| Hằng số dùng chung | UPPER_SNAKE_CASE | `API_BASE_URL`, `ICON_OPTIONS`, `PAGE_TITLES` |
| Collection trong MongoDB | Chữ thường, số nhiều | `users`, `categories`, `transactions`, `budgets` |

### 3.2. Quy ước trường dữ liệu

Tên các trường trong Schema và JSON trao đổi giữa hai bên đều viết theo kiểu camelCase. Khóa tham chiếu tới danh mục dùng thống nhất tên `category` ở cả Backend lẫn Frontend. Loại thu chi chỉ nhận hai giá trị `income` hoặc `expense`, còn vai trò tài khoản mặc định là `user`.

Đơn vị tiền tệ hiển thị là VND và giá trị nhập vào phải lớn hơn 0. Mốc thời gian giao dịch lưu theo kiểu Date; khi tổng hợp số liệu theo tháng hoặc năm, máy chủ quy đổi theo giờ chuẩn UTC (`Date.UTC`) để kết quả giữa các màn hình Ngân sách, Tổng quan và Báo cáo luôn khớp nhau.

### 3.3. Cấu trúc JSON trả về từ API

Tất cả các đường dẫn API đều có tiền tố `/api` và trả về một trong ba mẫu JSON thống nhất.

Khi thao tác đơn lẻ thành công (`200`, `201`):

```json
{
  "success": true,
  "message": "Operation successful",
  "data": {}
}
```

Với các yêu cầu xóa dữ liệu hoặc đổi mật khẩu, trường `data` được trả về giá trị `null`.

Khi truy vấn danh sách có phân trang (`200`):

```json
{
  "success": true,
  "message": "Get transactions successfully",
  "data": [],
  "pagination": {
    "page": 1,
    "limit": 10,
    "total": 0,
    "totalPages": 0
  }
}
```

Khi phát sinh lỗi được chuyển qua `errorMiddleware.js` (`400`, `401`, `403`, `404`, `409`, `500`):

```json
{
  "success": false,
  "message": "Error message",
  "errors": []
}
```

## 4. Quy tắc nghiệp vụ cốt lõi

### 4.1. Phân tách dữ liệu theo tài khoản

Mọi yêu cầu đọc, thêm, sửa, xóa và thống kê đều được gắn điều kiện lọc theo mã người dùng đang đăng nhập. Hệ thống chỉ trả về dữ liệu thuộc về đúng chủ sở hữu tài khoản đó.

### 4.2. Tài khoản và mật khẩu

Địa chỉ email khi đăng ký được chuyển về chữ thường và kiểm tra không được trùng với người dùng khác. Mật khẩu bắt buộc dài từ 6 ký tự trở lên. Khi muốn đổi mật khẩu mới, người dùng phải nhập chính xác mật khẩu hiện tại để đối chiếu.

### 4.3. Quản lý danh mục

Một tài khoản không thể tạo hai danh mục có cùng tên trong cùng một loại thu hoặc chi. Nếu danh mục đã phát sinh giao dịch hoặc đã được đặt ngân sách, hệ thống không cho phép xóa danh mục hay đổi loại từ thu sang chi và ngược lại để tránh sai lệch báo cáo.

### 4.4. Quản lý giao dịch

Số tiền của giao dịch phải là số hợp lệ lớn hơn 0. Danh mục được chọn phải tồn tại, thuộc về người dùng hiện tại và khớp loại thu hoặc chi của giao dịch đó. Hệ thống không lưu cứng trường số dư trong hồ sơ người dùng mà tính trực tiếp từ toàn bộ lịch sử giao dịch hiện có.

### 4.5. Quản lý ngân sách

Ngân sách chỉ áp dụng cho các danh mục chi tiêu với hạn mức lớn hơn 0, tháng từ 1 đến 12 và năm từ 1900 đến 2100. Trong cùng một tháng và năm, mỗi danh mục chỉ được tạo tối đa một ngân sách. Dựa trên tổng số tiền đã chi của danh mục đó trong tháng, máy chủ tự tính ra số tiền còn lại, phần trăm đã sử dụng và trạng thái có vượt hạn mức hay chưa.

## 5. Quy trình quản lý mã nguồn (Git Flow)

Nhóm sử dụng hai nhánh chính là `main` (lưu phiên bản chạy ổn định) và `develop` (nhánh tích hợp công việc của cả nhóm). Mỗi thành viên phát triển tính năng mới trên nhánh riêng gồm `feature/auth-category-budget` của Thành viên 1 và `feature/transaction-dashboard-report` của Thành viên 2. Sau khi ghép vào `develop`, các lỗi phát sinh được tách ra nhánh `fix/*` để xử lý rồi mới gộp lại. Nội dung commit tuân theo các tiền tố chuẩn như `feat:`, `fix:`, `chore:`, `refactor:`, `docs:` và `merge:`.
