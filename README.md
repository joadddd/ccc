# Mây Nhỏ — Chuyến bay tí hon

Một trò chơi bay vượt cổng vẽ bằng Canvas 2D, JavaScript thuần và Web Audio API. Toàn bộ hình ảnh và âm thanh được tạo trong trình duyệt; không cần thư viện, CDN hay dịch vụ ngoài. Game dùng nhân vật và đồ họa gốc, không sử dụng tài nguyên của trò chơi khác.

## Chạy trên máy

Mở terminal tại thư mục gốc của repository và chạy một web server tĩnh:

```powershell
py -m http.server 8000
```

Nếu lệnh `py` không có trên máy, dùng:

```powershell
python -m http.server 8000
```

Mở http://localhost:8000. Dùng server thay vì mở index.html trực tiếp để trình duyệt tải các ES modules đúng cách. Không cần cài package.

## Điều khiển

- Chạm hoặc nhấn chuột trên vùng game để vỗ cánh.
- Dùng Space hoặc phím mũi tên lên trên bàn phím.
- Nhấn P hoặc Escape để tạm dừng / tiếp tục.
- Best Score và cài đặt được lưu trên thiết bị bằng LocalStorage.

## Cài đặt GitHub Pages

1. Mở Settings → Pages của repository.
2. Trong Build and deployment, chọn Deploy from a branch.
3. Chọn branch `main`, thư mục `/(root)`, rồi Save.
4. Sau khi GitHub Pages hoàn tất lần build đầu, mở URL được hiển thị trong trang Pages.

Repository chứa sẵn index.html ở thư mục gốc nên không cần lệnh build hay thư mục output riêng. GitHub Pages cũng hỗ trợ publishing bằng GitHub Actions nếu muốn chuyển nguồn deploy sang workflow.

## Cài đặt Cloudflare Pages

1. Trong Cloudflare, vào Workers & Pages và tạo project Pages từ repository GitHub này.
2. Chọn production branch `main`.
3. Để Build command trống (hoặc dùng `exit 0` nếu biểu mẫu yêu cầu lệnh).
4. Đặt Build output directory là `.` vì index.html nằm ở thư mục gốc, rồi deploy.

Cloudflare Pages sẽ lấy các file tĩnh từ repository; ứng dụng không có bước build.

## Cấu trúc

- `index.html` — giao diện và các màn hình game
- `css/style.css` — layout responsive và giao diện
- `js/config.js` — hệ tọa độ, bảng màu, thông số độ khó
- `js/storage.js` — Best Score và Settings trong LocalStorage
- `js/audio.js` — SFX và nhạc nền tổng hợp bằng Web Audio API
- `js/player.js` — nhân vật, vật lý và hoạt ảnh
- `js/obstacle.js` — cổng, sinh khe và giới hạn độ khó
- `js/particles.js` — hạt hiệu ứng và rung màn hình
- `js/collision.js` — va chạm Circle-vs-AABB và mặt đất
- `js/game.js` — state machine, input, render và đồng bộ giao diện

Hướng dẫn deploy: [GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site) · [Cloudflare Pages](https://developers.cloudflare.com/pages/framework-guides/deploy-anything/)
