# Thư mục nhân vật (`game/characters/`)

Thư mục này quản lý danh sách nhân vật dùng trong màn chọn nhân vật ở sảnh và trên bàn cờ.

## Cấu trúc

```text
game/characters/
├── characters.json   # Danh sách nhân vật (id, name, image, color, quote, ...)
├── images/           # Ảnh nhân vật nội bộ (ví dụ: bac-si-tu.png)
└── README.md         # Hướng dẫn này
```

## Cấu trúc một mục trong `characters.json`

```json
{
  "id": "co-gai-ao-dai",
  "name": "Cô gái áo dài",
  "image": "images/co-gai-ao-dai.webp",
  "color": "#ec4899",
  "category": "original",
  "initials": "AD",
  "quote": "Duyên dáng áo dài Việt, đi tới đâu lộc tới đó!"
}
```

- `id`: chuỗi duy nhất (chỉ dùng chữ thường, số, dấu `-`).
- `name`: tên hiển thị của nhân vật.
- `image`: đường dẫn ảnh tương đối trong `game/characters/` (ví dụ `"images/son-tung-m-tp.png"`), hoặc `""`. Khi `image: ""` mà có file `images/<id>.png` (hoặc `.webp`/`.jpg`/`.jpeg`/`.gif`/`.svg`) thì `build.mjs` tự nhúng file đó; chưa có file thì dùng minh họa SVG gốc (nếu có `svgKey`) hay avatar chữ cái phối màu mặc định.
- `color`: mã màu hex (ví dụ `"#0284c7"`) dùng cho viền quân cờ và nền placeholder chữ cái.
- `quote`: câu thoại giới thiệu nhân vật.
- `category` *(tùy chọn)*: nhóm hiển thị ở sảnh (`original`, `celebrity`, `supercar`, `university`).
- `initials` *(tùy chọn)*: 2–4 ký tự viết tắt hiển thị khi chưa có ảnh.
- `svgKey` *(tùy chọn)*: khóa SVG vẽ tay gốc có sẵn trong `game/js/02-characters.js`.

## Tải ảnh nhân vật nổi tiếng

Các ảnh có nguồn và giấy phép rõ ràng được liệt kê trong `CREDITS.md`. Tải vào thư mục ảnh bằng lệnh:

```bash
node scripts/fetch-character-images.mjs
node build.mjs
```

Game tự nhận `characters/images/<id>.<ext>` khi trường `image` trong `characters.json` để trống. Ảnh không có nguồn hoặc giấy phép xác minh sẽ tiếp tục dùng avatar chữ cái.

## Cách thêm nhân vật mới

1. *(Tùy chọn)* Đặt file ảnh cố định vào `game/characters/images/` đặt tên theo `id` của nhân vật (ví dụ `images/son-tung-m-tp.png`; khuyến nghị ảnh vuông kích thước nhỏ ≤ 128–256px). Không dùng URL ngoài (bị CSP chặn). Các mục người nổi tiếng/hãng siêu xe/trường đại học trong `characters.json` chỉ là mục trống ảnh (`image: ""`, placeholder chữ cái phối màu) — không kèm ảnh/logo thật; chỉ thêm hình khi đã có file cố định được chọn sẵn.
2. Thêm một object mới vào mảng trong `game/characters/characters.json` với `id` không trùng lặp.
3. Chạy lệnh build để `build.mjs` nhúng dữ liệu nhân vật (và chuyển ảnh trong `images/` thành base64) vào `game/js/00-characters.js` và `game/index.html`:

```bash
node game/build.mjs
```

> Lưu ý: Hình nhân vật là cố định trong `characters/images/` và được `build.mjs` nhúng vào game lúc build. Người chơi chỉ chọn nhân vật ở sảnh, không tải ảnh riêng. Mỗi người một nhân vật không trùng trong phòng (tối đa 8 người); host kiểm tra, trùng khi vào phòng thì tự đổi nhân vật trống.
