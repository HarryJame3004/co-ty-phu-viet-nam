# Thư mục nhân vật (`game/characters/`)

Thư mục này quản lý danh sách nhân vật dùng trong màn chọn nhân vật ở sảnh và trên bàn cờ.

## Thêm ảnh cho nhân vật — cách dễ nhất

Mỗi nhân vật đã có sẵn một thư mục riêng trong `images/`, ví dụ:

- Sơn Tùng M-TP → `images/son-tung-m-tp/`
- Ronaldo → `images/ronaldo/`
- Messi → `images/messi/`

**Chỉ cần thả (upload) ảnh vào đúng thư mục của nhân vật đó, tên file gì cũng được** (`anh-dep.jpg`, `IMG_1234.png`...), không cần đổi tên, không cần sửa `characters.json`. Xong chạy build là ảnh tự vào game:

```bash
node build.mjs
```

Lưu ý nhỏ:

- Ảnh nhận các đuôi `.png`, `.jpg`, `.jpeg`, `.webp`, `.gif`, `.svg`. Ảnh vuông, nhỏ gọn (khoảng 128–256px) là đẹp và nhẹ nhất.
- Thả nhiều ảnh vào một thư mục thì game lấy ảnh đầu tiên theo thứ tự tên file — muốn chắc chắn thì chỉ để một ảnh.
- Chưa thả ảnh thì nhân vật hiện avatar chữ cái phối màu như cũ.
- Cách cũ vẫn chạy: file `images/<id>.png` đặt tên theo id. Nếu có cả hai, ảnh trong thư mục riêng `images/<id>/` được ưu tiên.

## Cấu trúc

```text
game/characters/
├── characters.json   # Danh sách nhân vật (id, name, image, color, quote, ...)
├── images/
│   ├── son-tung-m-tp/  # Thả ảnh Sơn Tùng vào đây, tên gì cũng được
│   ├── ronaldo/        # Thả ảnh Ronaldo vào đây
│   ├── messi/          # ... đủ 69 thư mục, mỗi nhân vật một thư mục
│   └── bac-si-tu.png   # Cách cũ: file đặt tên theo id, vẫn chạy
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
- `image`: đường dẫn ảnh tương đối trong `game/characters/`, hoặc `""`. Không cần điền: `build.mjs` tự tìm ảnh theo thứ tự (1) ảnh đầu tiên trong thư mục riêng `images/<id>/` với tên file bất kỳ, (2) đường dẫn ghi trong `image`, (3) file `images/<id>.png` (hoặc `.webp`/`.jpg`/`.jpeg`/`.gif`/`.svg`) theo cách cũ. Chưa có file nào thì dùng minh họa SVG gốc (nếu có `svgKey`) hay avatar chữ cái phối màu mặc định.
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

1. Thêm một object mới vào mảng trong `game/characters/characters.json` với `id` không trùng lặp.
2. *(Tùy chọn)* Tạo thư mục `game/characters/images/<id>/` rồi thả ảnh vào đó, tên file bất kỳ (khuyến nghị ảnh vuông kích thước nhỏ ≤ 128–256px). Không dùng URL ngoài (bị CSP chặn). Các mục người nổi tiếng/hãng siêu xe/trường đại học trong `characters.json` chỉ là mục trống ảnh (`image: ""`, placeholder chữ cái phối màu) — không kèm ảnh/logo thật; chỉ thêm hình khi đã có file cố định được chọn sẵn.
3. Chạy lệnh build để `build.mjs` nhúng dữ liệu nhân vật (và chuyển ảnh trong `images/` thành base64) vào `game/js/00-characters.js` và `game/index.html`:

```bash
node game/build.mjs
```

> Lưu ý: Hình nhân vật là cố định trong `characters/images/` và được `build.mjs` nhúng vào game lúc build. Người chơi chỉ chọn nhân vật ở sảnh, không tải ảnh riêng. Mỗi người một nhân vật không trùng trong phòng (tối đa 8 người); host kiểm tra, trùng khi vào phòng thì tự đổi nhân vật trống.
