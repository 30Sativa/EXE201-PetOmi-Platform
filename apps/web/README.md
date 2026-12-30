# PetOmi Web

Ứng dụng web của PetOmi cho chủ nuôi, phòng khám và quản trị viên. Quy ước viết code nằm trong [CLAUDE.md](CLAUDE.md), phần SEO trong [docs/SEO.md](docs/SEO.md).

## Công nghệ

| Phần | Thư viện |
|---|---|
| Giao diện | React 19 (React Compiler), TypeScript, Vite |
| Điều hướng | React Router 7 |
| Kiểu dáng | Tailwind CSS 4, biến màu `po-*` trong `src/index.css` |
| Thành phần nền | Base UI, Lucide (icon), Sonner (thông báo) |
| Biểu mẫu | React Hook Form, Zod 4 |
| Dữ liệu từ API | TanStack Query 5, Axios |
| Thời gian thực | SignalR |
| Kiểm thử | Vitest, Testing Library |

## Bắt đầu

Cần Node 22.4 trở lên.

```bash
npm install
npm run dev
```

Trang chạy ở http://localhost:5173, một trong số ít địa chỉ mà API chấp nhận.

Muốn dùng API khác thì tạo file `.env` theo `.env.example`:

```bash
VITE_API_BASE_URL=http://localhost:5273/api
```

Khi không có biến này, web gọi http://localhost:5273/api.

## Lệnh

| Lệnh | Việc làm |
|---|---|
| `npm run dev` | Chạy ở máy |
| `npm run build` | Kiểm tra kiểu rồi build vào `dist/` |
| `npm run preview` | Xem bản đã build |
| `npm run build:prerender` | Build rồi ghi sẵn HTML của các trang công khai |
| `npm run prerender` | Chỉ ghi sẵn HTML, trên `dist/` có sẵn |
| `npm run lint` | Kiểm tra bằng ESLint |
| `npm test` | Chạy toàn bộ test một lần |
| `npm run test:watch` | Chạy lại test khi file thay đổi |

CI chạy lint, test và build cho mỗi thay đổi.

## Cấu trúc

```
src/
├── main.tsx        Điểm bắt đầu: router, QueryClient, phiên đăng nhập
├── index.css       Tailwind, biến màu, hiệu ứng
├── routes/         Bảng đường dẫn; mỗi trang chỉ được tải khi mở
├── pages/          Mỗi đường dẫn một trang, chỉ ghép các phần lại với nhau
├── components/
│   ├── ui/         Phần dùng chung: Modal, fields, Pagination, ErrorState...
│   ├── auth/       Trang đăng nhập, đăng ký, mật khẩu
│   ├── landing/    Trang chủ và trang cho phòng khám
│   ├── blog/       Cẩm nang
│   ├── guards/     Kiểm tra đăng nhập, vai trò và quyền trong phòng khám
│   └── dashboard/  Khung chung (DashboardShell) và các phần theo khu vực: owner, clinic, admin
├── hooks/          Truy vấn và thao tác mà nhiều thành phần dùng chung
├── contexts/       Phiên đăng nhập và thông báo
├── services/       Mỗi endpoint của API một hàm
├── lib/            Phần không phụ thuộc React: định dạng, lỗi, token, khóa truy vấn
├── schemas/        Kiểm tra dữ liệu biểu mẫu bằng Zod
├── types/          Kiểu dữ liệu của API
├── config/         Nội dung tĩnh: blog, câu hỏi thường gặp, SEO
└── test/           Công cụ cho test: fakeApi, renderPage
tests/              So sánh services với snapshot của API
```

Test của từng phần nằm trong thư mục `__tests__` bên cạnh code.

## Phiên đăng nhập và lỗi

- `lib/axios.ts` gắn access token vào mỗi yêu cầu. Khi token hết hạn, `lib/session.ts` làm mới phiên; nếu không được thì người dùng quay về trang đăng nhập.
- Mọi đường dẫn `/dashboard` cần đăng nhập, `/dashboard/admin` cần thêm vai trò Admin. API vẫn là nơi quyết định quyền.
- Lỗi từ API được hiển thị ngay tại chỗ, với lý do lấy từ `getErrorMessage()` trong `lib/apiError.ts`. Danh sách không tải được hiện `ErrorState` với nút thử lại.
- Lỗi khi hiển thị trang hiện `pages/ErrorPage.tsx`, đường dẫn không tồn tại hiện `pages/NotFoundPage.tsx`.

## Triển khai

Web chạy trên Vercel với Root Directory là `apps/web`. `vercel.json` chuyển mọi đường dẫn ngoài `assets/` về `index.html`.
