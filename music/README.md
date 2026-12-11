# Nhạc nền Cờ Tỷ Phú

Game không kèm sẵn nhạc nền. Muốn có nhạc (ví dụ nhạc Tết của bạn) thì làm 3 bước:

1. Thả **1 file nhạc** vào thư mục này (`game/music/`), đặt tên là `tet.mp3`
   (chấp nhận `.mp3`, `.ogg`, `.wav`, `.m4a`; file tên `tet.*` được ưu tiên,
   không có thì build lấy file nhạc đầu tiên theo thứ tự tên).
2. Build lại từ thư mục gốc của repo:

   ```bash
   node game/build.mjs
   ```

3. Mở `game/index.html` — nút **🎵 Nhạc nền: Tắt** tự hiện ở thanh trên cùng,
   bấm để bật/tắt, nhạc tự lặp vô hạn. Chưa thả file nhạc thì nút này không hiện.

Lưu ý:

- Nhạc được nhúng thẳng vào `index.html` (base64) nên file nhạc càng nhẹ trang
  càng tải nhanh — nên nén dưới ~3MB, mp3 128kbps là đủ nghe.
- Hiệu ứng âm thanh game (xúc xắc, mua đất, quiz...) là phần riêng, luôn có sẵn,
  bật/tắt bằng nút **🔊 Âm thanh**, không liên quan tới nhạc nền ở đây.
- Chỉ dùng nhạc bạn có quyền sử dụng.
