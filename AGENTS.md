# AGENTS.md

Hướng dẫn kiến trúc và quy chuẩn phát triển cho dự án game web 2D (HTML5 Canvas + ES6 Modules). Mọi thay đổi, sửa lỗi hoặc bổ sung tính năng phải tuân thủ nghiêm ngặt các quy tắc dưới đây.

## 1. Nguyên tắc cốt lõi (Không phá vỡ)
- **Zero Dependencies & Offline-First:** Chỉ dùng HTML5, CSS3, JavaScript thuần (ES6+ Modules), Canvas 2D API và Web Audio API. Không cài thư viện/framework, không dùng CDN, không nhúng Google Fonts, không tham chiếu file ảnh/âm thanh bên ngoài dễ gây lỗi 404.
- **Sáng tạo gốc:** Không sao chép tên thương hiệu, nhân vật hoặc tài nguyên độc quyền từ Flappy Bird.
- **An toàn phạm vi:** Không xóa hoặc chỉnh sửa các file không liên quan đến yêu cầu hiện tại.

## 2. Cấu trúc dự án & Trách nhiệm module
Giữ ranh giới rõ ràng giữa các module (không dồn toàn bộ logic vào `game.js`):
- `index.html`: Cấu trúc DOM tối giản, các overlay UI (Menu, Ready, Playing, Pause, Game Over, Settings).
- `css/style.css`: Layout responsive (`100dvh`, `overflow: hidden`, `touch-action: none`, `user-select: none`).
- `js/config.js`: Hằng số vật lý, kích thước logic (`360x640`), bảng màu, cấu hình độ khó.
- `js/storage.js`: Đọc/ghi `localStorage` cho Best Score và Settings (bắt buộc bọc `try...catch`).
- `js/audio.js`: Tổng hợp toàn bộ SFX và nhạc nền bằng Web Audio API.
- `js/player.js`: Trạng thái, vật lý nhảy/rơi, góc xoay, hoạt ảnh vỗ cánh và vẽ nhân vật.
- `js/obstacle.js`: Sinh cặp chướng ngại vật, ràng buộc chống màn chơi bất khả thi, vẽ chi tiết.
- `js/particles.js`: Quản lý hạt hiệu ứng (particles) và rung màn hình (screen shake).
- `js/collision.js`: Va chạm hình tròn–hình chữ nhật (Circle-vs-AABB) và va chạm mặt đất.
- `js/game.js`: State machine (`MENU`, `READY`, `PLAYING`, `PAUSED`, `GAME_OVER`), vòng lặp `requestAnimationFrame`, xử lý input và đồng bộ UI.

## 3. Ràng buộc kỹ thuật bắt buộc
- **Hệ tọa độ & Hiển thị:** Luôn tính toán logic trên hệ tọa độ cố định `360x640` (tỉ lệ 9:16), scale khớp khung hình và xử lý `window.devicePixelRatio` để không mờ trên màn hình Retina và không đổi độ khó theo kích thước màn hình.
- **Vật lý độc lập FPS:** Mọi chuyển động và hoạt ảnh phải nhân theo `deltaTime` (giây) với giới hạn `dt = Math.min(dt, 0.05)` để chạy đồng nhất trên màn hình 60Hz/120Hz/144Hz.
- **Điều khiển:**
  - Dùng `pointerdown` trên Canvas (không lắng nghe song song `mousedown` và `touchstart` để tránh nhảy đúp trên mobile).
  - Chặn `if (e.repeat) return;` cho phím `Space` / `ArrowUp`.
  - Gọi `e.stopPropagation()` ở các nút UI để thao tác menu không kích hoạt nhảy.
- **Va chạm & Cân bằng:**
  - Hitbox nhân vật dùng hình tròn nhỏ hơn hình vẽ ~20% để tạo cảm giác công bằng.
  - Chạm trần: chặn độ cao tại mép trên (clamp), không gây Game Over đột ngột.
  - Chướng ngại vật mới phải giới hạn độ lệch tâm khe (`maxDeltaY`), có khoảng đệm an toàn với trần/đất, và giới hạn `maxSpeed` / `minGap`.
- **Âm thanh & Vòng đời tab:**
  - Chỉ khởi tạo/resume `AudioContext` sau tương tác đầu tiên của người chơi.
  - Bắt buộc lắng nghe `visibilitychange`: tự động tạm dừng game và gọi `audioCtx.suspend()` khi ẩn tab, chỉ `resume()` khi người chơi tiếp tục.
- **Quản lý bộ nhớ:** Luôn xóa các chướng ngại vật và hạt hiệu ứng đã ra khỏi vùng nhìn thấy.

## 4. Quy tắc kiểm chứng trước khi hoàn tất task
Trước khi báo cáo hoàn thành, agent phải thực hiện:
1. **Kiểm tra cú pháp JS:** Chạy kiểm tra cú pháp toàn bộ file trong `js/` (ví dụ `for f in js/*.js; do node --check "$f"; done` nếu có Node.js).
2. **Kiểm tra import ES Module:** Xác nhận mọi câu lệnh `import`/`export` có đúng đường dẫn tương đối và đuôi `.js`.
3. **Kiểm tra logic hồi quy:** Đảm bảo không làm hỏng các tính năng cốt lõi (tính điểm không trùng `passed`, lưu Best Score & Settings an toàn, chuyển trạng thái `MENU -> READY -> PLAYING -> GAME_OVER`, tạm dừng khi chuyển tab).
4. **Báo cáo ngắn gọn:** Liệt kê rõ các file đã thay đổi, tính năng đã thêm/sửa và kết quả kiểm tra cú pháp.

## 5. Quy ước mở rộng độ khó & hành vi chướng ngại vật
- Thêm mốc điểm, tỉ lệ xuất hiện, biên độ, giới hạn tốc độ và hệ số theo `DIFFICULTIES` trong `OBSTACLE_PROGRESSION` ở `js/config.js` (không viết cứng số rải rác).
- Đăng ký hành vi ống mới trong `OBSTACLE_BEHAVIORS` ở `js/obstacle.js` theo giao diện `init(pipe, params, bounds)` và `update(pipe, dt)`, rồi chọn kiểu ống trong `getSpawnProfile(score, difficultyKey)`.
- Chuyển động ống phải tích lũy `phase += moveSpeed * dt` (không dùng đồng hồ thực `performance.now()`) và giữ `js/game.js` chỉ truyền `dt`, `score`, `difficultyKey` vào `ObstacleField`.