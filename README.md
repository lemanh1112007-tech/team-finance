# Team Finance - Ứng dụng Quản lý Tài chính Cá nhân (MERN Stack)

Team Finance là ứng dụng web hỗ trợ ghi chép và theo dõi thu chi cá nhân hằng ngày, được xây dựng theo kiến trúc MERN Stack gồm MongoDB, Express.js, React và Node.js. Người dùng có thể phân loại các khoản tiền theo danh mục, đặt hạn mức chi tiêu cho từng tháng và xem thống kê tổng quan qua các biểu đồ.

## 1. Tính năng chính

### Xác thực và quản lý tài khoản

Người dùng mới có thể đăng ký tài khoản bằng họ tên, email và mật khẩu để bắt đầu sử dụng ngay. Các trang quản lý dữ liệu riêng tư đều yêu cầu đăng nhập; nếu chưa có phiên làm việc hợp lệ, hệ thống tự động đưa người dùng về trang đăng nhập. Trong phần Hồ sơ cá nhân, người dùng đổi được họ tên hiển thị, đổi mật khẩu sau khi xác minh mật khẩu cũ và đăng xuất để xóa sạch dữ liệu phiên khỏi trình duyệt.

### Quản lý danh mục thu chi

Ứng dụng cho phép thêm, sửa, xóa và lọc các danh mục theo hai nhóm Thu nhập hoặc Chi tiêu kèm biểu tượng trực quan. Để tránh nhầm lẫn số liệu, hệ thống không cho tạo hai danh mục trùng tên trong cùng một nhóm, đồng thời từ chối xóa hoặc đổi loại nếu danh mục đó đang được gắn với giao dịch hay ngân sách.

### Quản lý giao dịch

Người dùng có thể thêm mới, chỉnh sửa hoặc xóa từng khoản thu chi với đầy đủ thông tin ngày phát sinh, số tiền và ghi chú. Danh sách giao dịch hỗ trợ tìm kiếm theo mô tả, lọc theo loại, danh mục, khoảng ngày, sắp xếp theo ngày hoặc số tiền và phân trang từ máy chủ. Khi xóa giao dịch cuối cùng ở một trang, hệ thống tự động lùi về trang trước để tránh màn hình bị trống.

### Theo dõi ngân sách tháng

Người dùng đặt hạn mức chi tiêu theo tháng và năm cho từng danh mục chi. Dựa trên các giao dịch thực tế phát sinh trong tháng đó, ứng dụng tự tính số tiền đã chi, số tiền còn lại, phần trăm đã dùng và đổi màu thanh tiến độ để cảnh báo khi gần chạm hoặc vượt quá hạn mức.

### Tổng quan và báo cáo thống kê

Trang Tổng quan hiển thị tổng số dư tích lũy, tổng thu chi trong tháng, biểu đồ cột 12 tháng, biểu đồ tròn cơ cấu chi tiêu, tiến độ các ngân sách và 5 giao dịch gần nhất. Tại trang Báo cáo, người dùng có thể xem xu hướng thu chi cả năm theo biểu đồ cột hoặc biểu đồ miền, theo dõi phân bổ từng danh mục và xem bảng so sánh tăng giảm so với tháng liền trước.

### Hiển thị trên nhiều kích thước màn hình

Giao diện được thiết kế đáp ứng cho cả màn hình máy tính và điện thoại. Trên kích thước di động 390px, thanh menu bên trái thu gọn thành ngăn kéo trượt và bảng giao dịch chuyển thành danh sách thẻ dọc giúp thao tác thuận tiện mà không bị tràn ngang.

## 2. Công nghệ sử dụng

### Phía giao diện (Frontend - `client/`)

- React 19 kết hợp TypeScript và Vite để xây dựng giao diện và đóng gói mã nguồn.
- React Router DOM v7 xử lý điều hướng giữa các trang công khai và trang nội bộ.
- Context API lưu trữ thông tin tài khoản và phiên đăng nhập, kết hợp Redux Toolkit để quản lý danh sách giao dịch và bộ lọc.
- Axios dùng một cấu hình chung tại `src/services/api.ts` để tự động đính kèm token và xử lý lỗi xác thực.
- Tailwind CSS v4 thiết kế giao diện; Lucide React cung cấp bộ biểu tượng và Recharts vẽ các biểu đồ thống kê.

### Phía máy chủ (Backend - `server/`)

- Node.js và Express.js viết theo chuẩn ES Modules để xây dựng RESTful API.
- MongoDB Atlas kết hợp Mongoose quản lý dữ liệu, thiết lập chỉ mục duy nhất và tính toán thống kê qua Aggregation Pipeline.
- Thư viện `jsonwebtoken` dùng để ký và xác thực JWT, `bcryptjs` để băm mật khẩu, cùng `dotenv` và `cors` để cấu hình biến môi trường.

## 3. Cấu trúc thư mục

```text
team-finance/
├── client/
│   ├── public/
│   │   └── favicon.svg
│   ├── src/
│   │   ├── components/
│   │   │   ├── common/
│   │   │   │   ├── CategoryIcon.tsx
│   │   │   │   ├── Header.tsx
│   │   │   │   ├── ProtectedRoute.tsx
│   │   │   │   └── Sidebar.tsx
│   │   │   ├── dashboard/
│   │   │   │   ├── BudgetProgressList.tsx
│   │   │   │   ├── ExpenseCategoryChart.tsx
│   │   │   │   ├── IncomeExpenseChart.tsx
│   │   │   │   ├── RecentTransactions.tsx
│   │   │   │   └── SummaryCards.tsx
│   │   │   ├── reports/
│   │   │   │   ├── CategoryBreakdownReport.tsx
│   │   │   │   ├── MonthlyComparisonSection.tsx
│   │   │   │   ├── MonthlyTrendChart.tsx
│   │   │   │   └── ReportFilterBar.tsx
│   │   │   └── transactions/
│   │   │       ├── DeleteConfirmModal.tsx
│   │   │       ├── TransactionFilterBar.tsx
│   │   │       ├── TransactionModal.tsx
│   │   │       └── TransactionTable.tsx
│   │   ├── context/
│   │   │   └── AuthContext.tsx
│   │   ├── hooks/
│   │   │   └── useRedux.ts
│   │   ├── layouts/
│   │   │   └── MainLayout.tsx
│   │   ├── pages/
│   │   │   ├── auth/
│   │   │   │   ├── Login.tsx
│   │   │   │   └── Register.tsx
│   │   │   ├── budgets/
│   │   │   │   └── Budgets.tsx
│   │   │   ├── categories/
│   │   │   │   └── Categories.tsx
│   │   │   ├── dashboard/
│   │   │   │   └── Dashboard.tsx
│   │   │   ├── profile/
│   │   │   │   └── Profile.tsx
│   │   │   ├── reports/
│   │   │   │   └── Reports.tsx
│   │   │   └── transactions/
│   │   │       └── Transactions.tsx
│   │   ├── redux/
│   │   │   ├── store.ts
│   │   │   └── transactionSlice.ts
│   │   ├── services/
│   │   │   ├── api.ts
│   │   │   ├── authService.ts
│   │   │   ├── budgetService.ts
│   │   │   ├── categoryService.ts
│   │   │   ├── statisticsService.ts
│   │   │   └── transactionService.ts
│   │   ├── types/
│   │   │   └── index.ts
│   │   ├── utils/
│   │   │   └── format.ts
│   │   ├── App.tsx
│   │   ├── index.css
│   │   └── main.tsx
│   ├── .env.example
│   ├── index.html
│   ├── package.json
│   ├── tsconfig.json
│   └── vite.config.ts
├── server/
│   ├── config/
│   │   └── db.js
│   ├── controllers/
│   │   ├── authController.js
│   │   ├── budgetController.js
│   │   ├── categoryController.js
│   │   ├── statisticsController.js
│   │   ├── transactionController.js
│   │   └── userController.js
│   ├── middlewares/
│   │   ├── authMiddleware.js
│   │   ├── errorMiddleware.js
│   │   └── validateMiddleware.js
│   ├── models/
│   │   ├── Budget.js
│   │   ├── Category.js
│   │   ├── Transaction.js
│   │   └── User.js
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── budgetRoutes.js
│   │   ├── categoryRoutes.js
│   │   ├── statisticsRoutes.js
│   │   ├── transactionRoutes.js
│   │   └── userRoutes.js
│   ├── services/
│   │   └── statisticsService.js
│   ├── utils/
│   │   └── ApiError.js
│   ├── .env.example
│   ├── app.js
│   ├── package.json
│   └── server.js
├── docs/
│   ├── API_DOCUMENTATION.md
│   ├── DATABASE_SCHEMA.md
│   ├── PROJECT_SPEC.md
│   ├── TEST_CASES.md
│   └── UI_DESIGN.md
├── .gitignore
└── README.md
```

## 4. Hướng dẫn cài đặt và chạy dự án

Để chạy dự án trên máy cá nhân, máy cần cài sẵn Node.js phiên bản 18 trở lên cùng npm và có sẵn chuỗi kết nối MongoDB Atlas (hoặc MongoDB cài cục bộ).

### Bước 1: Tải mã nguồn

```bash
git clone <repository-url>
cd team-finance
```

### Bước 2: Cài đặt và chạy Backend (`server/`)

Di chuyển vào thư mục `server/`, cài thư viện và tạo file cấu hình `.env` từ mẫu `server/.env.example`:

```bash
cd server
npm install
```

Nội dung file `server/.env`:

```env
PORT=5000
NODE_ENV=development
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_secret_key
JWT_EXPIRES_IN=1d
CLIENT_URL=http://localhost:5173
```

Sau khi cấu hình xong, chạy máy chủ Backend bằng lệnh:

```bash
npm run dev
```

Máy chủ mặc định chạy tại `http://localhost:5000`. Có thể kiểm tra nhanh bằng cách mở đường dẫn `http://localhost:5000/api/health`.

### Bước 3: Cài đặt và chạy Frontend (`client/`)

Mở một cửa sổ dòng lệnh mới, đi vào thư mục `client/` và cài đặt các gói phụ thuộc:

```bash
cd client
npm install
```

Tạo file `client/.env` dựa theo `client/.env.example`:

```env
VITE_API_URL=http://localhost:5000/api
```

Khởi chạy ứng dụng ở chế độ phát triển hoặc biên dịch bản chạy chính thức:

```bash
npm run dev
# hoặc kiểm tra biên dịch production:
npm run build
```

Giao diện phát triển chạy tại địa chỉ `http://localhost:5173`.

## 5. Phân công nhiệm vụ

| Thành viên | Họ và tên     | Nhánh phát triển                       | Nội dung phụ trách                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| :--------: | :------------ | :------------------------------------- | :--------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
|    TV1     | Lê Duy Mạnh   | `feature/auth-category-budget`         | - Backend: Cấu hình `db.js`, `app.js`, `server.js`, `ApiError.js`; Models `User.js`, `Category.js`, `Budget.js`; Middlewares (`authMiddleware.js`, `validateMiddleware.js`, `errorMiddleware.js`); APIs Auth, Users, Categories, Budgets.<br>- Frontend: `api.ts`, `AuthContext.tsx`, `ProtectedRoute.tsx`, `authService.ts`, `categoryService.ts`, `budgetService.ts`; 5 trang `Login.tsx`, `Register.tsx`, `Profile.tsx`, `Categories.tsx`, `Budgets.tsx`.<br>- Tài liệu `docs/`, `README.md` và Slide thuyết trình. |
|    TV2     | Phạm Anh Tuấn | `feature/transaction-dashboard-report` | - Backend: Model `Transaction.js`; APIs Transactions (CRUD, tìm kiếm, lọc, sắp xếp, phân trang); `statisticsService.js` và APIs Statistics.<br>- Frontend: `App.tsx`, `main.tsx`, `MainLayout.tsx`, `Sidebar.tsx`, `Header.tsx`, `CategoryIcon.tsx`; Redux Store (`store.ts`, `transactionSlice.ts`); `transactionService.ts`, `statisticsService.ts`, `format.ts`; 3 trang `Transactions.tsx`, `Dashboard.tsx`, `Reports.tsx`.<br>- Báo cáo Bài tập lớn.                                                              |

## 6. Danh mục tài liệu đính kèm

- [docs/PROJECT_SPEC.md](./docs/PROJECT_SPEC.md): Đặc tả yêu cầu, quy chuẩn đặt tên và quy tắc nghiệp vụ.
- [docs/DATABASE_SCHEMA.md](./docs/DATABASE_SCHEMA.md): Thiết kế cơ sở dữ liệu gồm 4 Collection và các Index.
- [docs/API_DOCUMENTATION.md](./docs/API_DOCUMENTATION.md): Chi tiết các đường dẫn RESTful API.
- [docs/UI_DESIGN.md](./docs/UI_DESIGN.md): Quy định màu sắc, bố cục giao diện và xử lý responsive 390px.
- [docs/TEST_CASES.md](./docs/TEST_CASES.md): Bảng tổng hợp 14 kịch bản kiểm thử hệ thống.

## 7. Lưu ý bảo mật và hướng phát triển

Mật khẩu người dùng luôn được băm một chiều bằng `bcryptjs` với salt rounds bằng 10 trước khi lưu xuống cơ sở dữ liệu. Trên Schema của người dùng, trường mật khẩu được ẩn khỏi các câu truy vấn thông thường bằng `select: false`, đồng thời mọi truy vấn dữ liệu nghiệp vụ đều lọc theo đúng ID của người đang đăng nhập.

Trong phạm vi đồ án, JWT được lưu ở `localStorage` để thuận tiện cho Axios tự gắn vào tiêu đề `Authorization`. Cách làm này tồn tại rủi ro là mã JavaScript trên trình duyệt có thể đọc được token nếu trang web phát sinh lỗ hổng XSS. Nhóm đã giảm thiểu nguy cơ bằng cách không chèn HTML thô từ dữ liệu người dùng, đặt thời hạn token 1 ngày và xóa sạch thông tin trong `localStorage` lẫn Redux khi đăng xuất hoặc gặp lỗi xác thực.

Ở các phiên bản mở rộng sau BTL, nhóm dự định chuyển sang lưu phiên đăng nhập bằng cookie `HttpOnly`, `Secure`, `SameSite=Strict` kết hợp Access Token ngắn hạn và cơ chế làm mới token chống CSRF. Về mặt tính năng, ứng dụng có thể bổ sung quản lý nhiều ví tiền, tự động ghi nhận các giao dịch định kỳ hằng tháng và xuất báo cáo ra tệp CSV hoặc Excel.
