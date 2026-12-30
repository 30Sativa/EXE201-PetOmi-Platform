# SEO của PetOmi Web

PetOmi là ứng dụng một trang (Vite, React 19) chạy trên Vercel tại **https://www.petomi.cloud**. Trình duyệt dựng nội dung bằng JavaScript, nên các trang công khai cần thêm thẻ meta riêng và bản HTML ghi sẵn cho công cụ tìm kiếm và mạng xã hội.

## Thẻ meta của từng trang

- `src/components/common/Seo.tsx` đặt `<title>`, mô tả, `robots`, `canonical`, Open Graph, Twitter Card và JSON-LD. React 19 tự đưa các thẻ này lên `<head>`, không cần thư viện ngoài.
- `src/config/seo.ts` giữ `SITE_URL`, tên thương hiệu, mô tả và ảnh chia sẻ mặc định. Đổi domain thì sửa ở đây, trong `index.html`, `public/robots.txt` và `public/sitemap.xml`.
- `src/config/structuredData.ts` giữ các schema JSON-LD: `Organization`, `WebSite`, `SoftwareApplication`, `FAQPage`, `Blog` và `Article`.
- `index.html` có thẻ mặc định cho công cụ không chạy JavaScript. `removeFallbackMetadata()` trong `src/lib/startup.ts` xóa chúng khi ứng dụng khởi động, để mỗi thẻ chỉ có một bản. Biểu tượng của trang là `public/logo.jpg`.

| Trang | Đường dẫn | Cho index | Ghi chú |
|---|---|---|---|
| Trang chủ | `/` | Có | JSON-LD Organization, WebSite, SoftwareApplication, FAQPage |
| Cho phòng khám | `/for-clinics` | Có | |
| Cẩm nang | `/blog` | Có | JSON-LD Blog |
| Bài viết | `/blog/:slug` | Có | JSON-LD Article |
| Đăng nhập, đăng ký | `/login`, `/register` | Có | |
| Mật khẩu, xác minh email, hoàn thiện hồ sơ, đăng nhập Google | `/forgot-password`, `/reset-password`, `/set-password`, `/verify-email`, `/complete-profile`, `/auth/callback` | Không | |
| Khu quản lý | `/dashboard/*` | Không | Đặt một lần trong `DashboardShell` |
| Không tìm thấy | `*` | Không | |

Cách dùng cho trang mới:

```tsx
<Seo
  title="Tiêu đề trang"             // thành "Tiêu đề trang | PetOmi"
  description="Mô tả 150-160 ký tự."
  path="/duong-dan"                 // cho canonical và Open Graph
  // noindex                        // trang không đưa lên Google
  // jsonLd={...}                   // dữ liệu có cấu trúc
/>
```

## Tệp tĩnh

- `public/robots.txt` chặn `/dashboard` và các đường dẫn đăng nhập, khai báo sitemap.
- `public/sitemap.xml` liệt kê 13 địa chỉ: trang chủ, `/for-clinics`, `/blog`, 8 bài viết, `/register`, `/login`.
- `public/google50c212d5258a7fbd.html` xác minh quyền sở hữu với Google Search Console. Không xóa.

## Prerender

`scripts/prerender.mjs` mở 13 đường dẫn công khai bằng Chrome không giao diện và ghi HTML đầy đủ vào `dist/`.

- `npm run build` **không** prerender. `npm run build:prerender` build rồi prerender, `npm run prerender` chỉ chạy trên `dist/` có sẵn.
- Trên Vercel script dùng `puppeteer-core` với `@sparticuz/chromium`, ở máy dùng `puppeteer`. Thiếu trình duyệt thì script bỏ qua và build vẫn thành công, nên hãy xem log.
- Muốn dùng khi triển khai, đặt Build Command của dự án trên Vercel thành `npm run build:prerender`.
- `vercel.json` chỉ có một rewrite: mọi đường dẫn ngoài `assets/` về `index.html`. Sau khi triển khai, xem mã nguồn của `/for-clinics` để chắc chắn Vercel trả về bản ghi sẵn chứ không phải trang chủ.

## Thêm một bài viết

1. Thêm một mục vào `src/config/blogPosts.ts`: `slug` không trùng, không dấu, nối bằng `-`; `title`, `description`, `date`, `tags`, `cover` và `content`. `content` gồm các khối `heading`, `paragraph`, `list`, `callout`.
2. Thêm địa chỉ của bài vào `public/sitemap.xml`.
3. Thêm đường dẫn vào `ROUTES` trong `scripts/prerender.mjs`, với `expectTitle` là `"<tiêu đề> | PetOmi"`.
4. Sau khi triển khai, yêu cầu lập chỉ mục trong Search Console.

Nội dung y tế nên được người có chuyên môn đọc lại trước khi đăng.

## Có thể làm thêm

- Ảnh chia sẻ riêng 1200×630 có logo thay cho `hero-pets-new.png`, đặt trong `DEFAULT_OG_IMAGE` của `src/config/seo.ts` và trong `index.html`.
- Điền `sameAs` trong `organizationSchema` khi có trang Facebook, Instagram hoặc Zalo OA.
- Theo dõi mục Trang và Kết quả nhiều định dạng trong Search Console.
