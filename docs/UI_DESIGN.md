# Thiết kế Giao diện và Responsive - Team Finance

## 1. Bảng màu và kiểu chữ

Bảng màu dùng chung được định nghĩa trong phần `@theme` ở file `client/src/index.css` bằng Tailwind CSS v4. Toàn bộ chữ viết sử dụng font Inter tải từ Google Fonts với các mức độ đậm 400, 500, 600 và 700.

| Tên biến màu | Mã Hex | Vị trí sử dụng |
| :--- | :---: | :--- |
| Primary | #16A34A | Nút thao tác chính, mục menu đang chọn và thanh ngân sách dưới 80%. |
| Primary Dark | #15803D | Màu nền khi di chuột vào nút chính và các đường dẫn chữ. |
| Background | #F8FAFC | Màu nền tổng thể của trang web. |
| Surface | #FFFFFF | Nền các thẻ nội dung, bảng dữ liệu, thanh menu, thanh đầu trang và hộp thoại. |
| Text Primary | #0F172A | Tiêu đề trang, con số tiền tệ và nội dung văn bản chính. |
| Text Secondary | #64748B | Nhãn phụ, mốc thời gian và dòng mô tả ngắn. |
| Border | #E2E8F0 | Đường viền khung thẻ, ô nhập liệu và đường kẻ phân tách bảng. |
| Income | #16A34A | Khoản tiền thu nhập, nhãn danh mục thu và chỉ số tăng dương. |
| Expense | #EF4444 | Khoản tiền chi tiêu, hộp thông báo lỗi và thanh ngân sách vượt 100%. |
| Warning | #F59E0B | Thanh tiến độ và nhãn cảnh báo ngân sách từ 80% đến 100%. |

## 2. Bố cục khung và tổ chức Component

Hai trang Đăng nhập và Đăng ký hiển thị độc lập trên màn hình và căn giữa bằng class min-h-screen. Sáu trang chức năng bên trong dùng chung khung giao diện `MainLayout.tsx` gồm thanh menu bên trái và thanh tiêu đề phía trên. Các trang con bên trong không lặp lại class min-h-screen để tránh bị dư khoảng trống dọc.

Thanh menu `Sidebar.tsx` rộng 256px (class w-64), cố định bên trái từ màn hình 1024px (lg) trở lên và chứa 6 mục chuyển trang: Tổng quan, Giao dịch, Danh mục, Ngân sách, Báo cáo, Hồ sơ. Thanh `Header.tsx` dùng class sticky top-0 để giữ cố định khi cuộn, tự cập nhật tiêu đề theo đường dẫn đang mở từ hằng số `PAGE_TITLES`, hiển thị chữ cái đầu tên tài khoản, họ tên/email và nút Đăng xuất.

Trong thư mục `client/src/`, các màn hình phức tạp gồm nhiều biểu đồ và bảng (`Dashboard.tsx`, `Reports.tsx`, `Transactions.tsx`) tách thành phần con ra các thư mục `src/components/dashboard/`, `src/components/reports/`, `src/components/transactions/` và dùng chung biểu tượng tại `src/components/common/CategoryIcon.tsx`. Riêng hai trang `src/pages/categories/Categories.tsx` và `src/pages/budgets/Budgets.tsx` giữ nguyên phần hộp thoại thêm/sửa ngay trong file trang thay vì tách thư mục riêng.

## 3. Responsive trên màn hình 390px

Khi thu nhỏ màn hình về kích thước điện thoại 390px, thanh menu `Sidebar.tsx` mặc định ẩn sang trái bằng class -translate-x-full và chỉ trượt ra kèm nền phủ bg-slate-900/40 khi người dùng bấm nút mở menu trên thanh đầu trang. Menu sẽ tự đóng lại sau khi bấm chọn trang hoặc chạm ra vùng nền mờ bên ngoài.

Đối với danh sách giao dịch tại `TransactionTable.tsx`, dưới ngưỡng 768px (md) bảng nhiều cột được ẩn đi bằng class hidden md:block và thay bằng danh sách thẻ dọc dùng class md:hidden. Mỗi thẻ hiển thị tên danh mục, ngày, mô tả có class truncate và các nút Sửa, Xóa để không xảy ra hiện tượng tràn màn hình ngang.

Các lưới thẻ thống kê, danh mục, ngân sách và hai biểu mẫu trong trang Hồ sơ đều xếp dọc thành 1 cột bằng class grid-cols-1. Hộp thoại thêm sửa dùng class p-4 và w-full max-w-md giúp toàn bộ ô nhập liệu, bảng chọn 8 biểu tượng (chia 4 cột) và hai nút Lưu/Hủy nằm gọn trong bề ngang 390px.

## 4. Danh sách 8 màn hình chính

| STT | Màn hình | Đường dẫn | Nội dung hiển thị chính |
| :---: | :--- | :--- | :--- |
| 1 | Đăng nhập | `/login` | Ô nhập email, mật khẩu có nút ẩn/hiện, kiểm tra rỗng, thông báo lỗi và liên kết sang trang Đăng ký. |
| 2 | Đăng ký | `/register` | Ô nhập họ tên, email, mật khẩu, xác nhận mật khẩu (tối thiểu 6 ký tự), tự đăng nhập ngay sau khi tạo tài khoản thành công. |
| 3 | Tổng quan | `/dashboard` | Bộ lọc Tháng/Năm, nút Làm mới và nút Thêm giao dịch; 4 thẻ số liệu tổng hợp, biểu đồ cột 12 tháng, biểu đồ tròn chi tiêu, tiến độ ngân sách và 5 giao dịch gần nhất. |
| 4 | Giao dịch | `/transactions` | Thanh tìm kiếm và lọc theo loại, danh mục, khoảng ngày, sắp xếp; bảng dữ liệu có phân trang; hộp thoại thêm/sửa và hộp thoại xác nhận xóa. |
| 5 | Danh mục | `/categories` | 3 tab lọc (Tất cả, Chi tiêu, Thu nhập), lưới thẻ danh mục, hộp thoại thêm/sửa kèm bộ chọn 8 biểu tượng và hộp báo lỗi khi xóa hoặc đổi loại danh mục đang có dữ liệu liên quan. |
| 6 | Ngân sách | `/budgets` | Bộ lọc Tháng/Năm, lưới thẻ ngân sách với thanh tiến độ 3 mức màu (dưới 80% xanh, từ 80% đến 100% cam, trên 100% đỏ, độ rộng tối đa 100%); hộp thoại tạo mới và sửa hạn mức (khóa ô danh mục, tháng, năm). |
| 7 | Báo cáo | `/reports` | Thanh lọc Tháng/Năm, 3 thẻ tổng kết tháng kèm bảng so sánh biến động với tháng trước, biểu đồ xu hướng 12 tháng (chuyển đổi được giữa biểu đồ cột và biểu đồ miền) và thống kê phân bổ danh mục. |
| 8 | Hồ sơ | `/profile` | Thẻ thông tin cá nhân kèm nút Đăng xuất, biểu mẫu đổi Họ và tên và biểu mẫu Đổi mật khẩu có nút ẩn/hiện riêng cho từng ô nhập. |

## 5. Xử lý các trạng thái giao diện

Trong lúc chờ máy chủ phản hồi, ứng dụng hiện vòng xoay tải tại các bảng, biểu đồ hoặc hiện khung xám nhấp nháy bằng class animate-pulse ở các thẻ số liệu. Khi người dùng mở một tháng chưa có giao dịch, ngân sách hay biểu đồ nào, màn hình hiển thị khung thông báo dữ liệu trống thay vì để khoảng trắng. Các thông báo kết quả thao tác dùng nền đỏ class bg-red-50 khi có lỗi (ưu tiên lấy câu lỗi chi tiết từ mảng `errors` trước `message`) và nền xanh class bg-green-50 hoặc bg-emerald-50 khi lưu hay xóa thành công.
