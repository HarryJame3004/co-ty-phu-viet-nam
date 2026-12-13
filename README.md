# Cờ Tỷ Phú — Đi vòng quanh Việt Nam, chơi Cờ Tỷ Phú cùng Bác sĩ Tú (`game/`)

Thư mục mã nguồn dạng module cho bản web một file duy nhất (`game/index.html`). Không dùng bundler hay dependency ngoài — chỉ cần Node.js.

## Sơ đồ cấu trúc

```text
game/
├── index.template.html   # Khung HTML + placeholder {{CSS}} và {{JS}}
├── css/
│   └── game.css          # Toàn bộ CSS (bàn 84 ô, lật thẻ, pháo giấy, responsive)
├── js/
│   ├── 00-characters.js  # Sinh tự động bởi build.mjs từ characters/characters.json (không sửa tay)
│   ├── 00-images.js      # `PLACE_IMAGES`: 12 ảnh WebP base64 địa danh Việt Nam
│   ├── 01-data.js        # `KEY`, `URLBASE`, `COLORS`, `VN63_DATA` (84 ô), `SUB_AREAS`, helpers
│   ├── 02-audio.js       # SFX (xúc xắc, mua đất, quiz...), nhạc nền tùy chọn từ music/, pháo giấy/lì xì, minh họa SVG từng thẻ & `cardFlip`
│   ├── 02-characters.js  # Chọn nhân vật ở sảnh, SVG nhân vật gốc, avatar/quân cờ, chống trùng nhân vật
│   ├── 03-board.js       # `posStyle`, `renderBoard` (84 ô, Bác sĩ Tú), panel chi tiết khu vực, gallery sảnh
│   ├── 04-engine.js      # `newGame`, `render`, `actions`, `roll`, `moveSteps`, `land`, `rentFor`, `buy`, combo vùng
│   ├── 05-auction.js     # `startAuction`, `advanceBid`, `auctionBid`, `auctionPass`, `auctionContinue`, nhóm Tù
│   ├── 06-cards.js       # `decks` (thẻ Việt Nam mới + SVG riêng), `startSwap`, `startBrokerSell`, `nextTurn`, `build`, `mortgage`
│   ├── 07-trade.js       # Trao đổi, xếp hạng mở rộng, modal, `window.*` bindings
│   ├── 08-net.js         # Supabase Realtime host-authoritative, đồng bộ bàn 63 tỉnh, chat
│   ├── 09-minigame.js    # Mini-game đố vui, Thách đấu chỉ định, Rung chuông vàng, Oẳn tù tì (đáp án giữ ở host)
│   └── 09-questions.js   # Ngân hàng 160 câu hỏi 10 môn (Toán, Văn, Lý, Hóa, Sử, Địa, Sinh, Lập trình, Anh, Đức)
├── characters/           # characters.json (69 nhân vật) + images/<id>.* hình cố định + README hướng dẫn
├── music/                # Thả file nhạc nền của bạn vào đây (xem music/README.md)
├── build.mjs             # Script build: nhúng characters + gộp template/CSS/JS -> `game/index.html`
├── index.html            # Output một file duy nhất (generated bởi `build.mjs`)
├── CREDITS.md            # Nguồn 12 ảnh Wikimedia Commons & hình tự vẽ
└── README.md             # Tài liệu này
```

## Các tính năng đã triển khai

Vào phòng hoặc chọn chơi thử rồi mới chọn nhân vật bằng vuốt ngang/mũi tên; ảnh nhân vật hiện lớn. Nhạc nền «Tết Đong Đầy» tải khi bấm bật.

Hoa đào và hoa mai bay nhẹ từng đợt; tắt khi ẩn trang hoặc bật giảm chuyển động.

0. **Sảnh vào game đơn giản + link mời**: mở trang chỉ thấy thẻ vào game căn giữa (không preview bàn cờ/dải ảnh), không tài khoản — đặt tên, chọn nhân vật, tạo phòng hoặc vào phòng. Host tạo phòng xong thấy link mời `kernova.click/?room=MÃ` kèm nút Chép link/Chia sẻ trong phòng chờ; khách mở link thì mã tự điền, ẩn chọn chế độ bàn, chỉ đặt tên + chọn nhân vật + bấm Vào phòng. Vẫn nhập mã thủ công được. Tối ưu điện thoại (một cột, nút to, không tràn ngang) và laptop (thẻ căn giữa).

1. **Một bàn cờ duy nhất**:
   - **63 Tỉnh Thành Việt Nam (84 ô, lưới 22×22)** chia theo 8 vùng miền (`Tây Bắc`, `Đông Bắc`, `Đồng bằng sông Hồng`, `Bắc Trung Bộ`, `Nam Trung Bộ`, `Tây Nguyên`, `Đông Nam Bộ`, `Tây Nam Bộ`).
   - Ván mới dùng 84 ô: 63 ô đất, 5 ô Cơ hội, 6 ô Khí vận và 3 cửa hàng vé số (trái, phải và cạnh trên). Khách vẫn vào được phòng 72 ô và 80 ô cũ mà không bị đổi giá.
   - Vòng quay vốn 500–1.000 triệu ₫, theo nấc 50 triệu. Hai ô đắt nhất là TP.HCM (sát Trạm khi về đích) và Hà Nội (đối xứng). Giá ba khu vực tham chiếu tương quan thị trường và đã cân lại theo [ghi chú giá](LAND-PRICE-NOTES.md). Đơn vị hiển thị ván mới là triệu/tỷ đồng trong game, không quy đổi ra tiền thật.
   - Vé số: 1/2/3 triệu ₫, tối đa một vé mỗi lần dừng, có thể bỏ qua. Giải đặc biệt 2 tỷ ₫ với xác suất 1 trên 1.000.000; hai giải nhỏ 2×/4× giá vé.
   - Ván mới: sở hữu đủ 3 lô **trong cùng một tỉnh** mới được xây. Màu vùng chỉ để phân biệt. Ván cũ giữ nguyên luật xây và tiền thưởng vùng.
2. **Panel chi tiết ô đất + thẻ khu vực con + ảnh địa danh**:
   - Bấm bất kỳ ô nào hoặc khi đáp vào ô chưa chủ đều mở panel chi tiết có ảnh thật (12 địa danh từ `PLACE_IMAGES`) hoặc SVG phong cảnh theo vùng miền.
   - Mỗi tỉnh có **3 lô sở hữu riêng**: Bình thường, Trung bình, Cao cấp. Đáp ngẫu nhiên đúng lô có chủ thì trả tiền thuê lô đó; nếu tỉnh còn lô trống, có thể chọn mua một lô còn trống. Có thể đề nghị đổi nhiều lô hoặc trả tiền mua lại, chỉ chuyển nếu chủ đồng ý.
   - **5 cấp xây:** Nhà cấp 1–4 rồi Khách sạn. Giá mỗi cấp bám theo giá đất Trung bình; tiền thuê tính trên giá lô đã đáp và tăng theo cấp.
3. **Mini-game kiến thức & Ngân hàng 160 câu hỏi (`09-questions.js` + `09-minigame.js`)**:
   - 10 môn học × 16 câu = **160 câu** (Toán, Văn, Lý, Hóa, Sử, Địa, Sinh chia 3 mức lớp 1-5 / 6-9 / 10-12; thêm Lập trình Python/C++/JS/thuật toán, Tiếng Anh và Tiếng Đức).
   - Kích hoạt qua thẻ hoặc 25% xác suất khi đáp ô Cơ hội / Khí vận, thẻ lật trước khi bắt đầu đồng hồ 12–15 giây; đáp án đúng chỉ host giữ (`hostQuizSecret`), không broadcast cho khách trước khi chấm.
   - **Thẻ Thách đấu chỉ định**: chọn 1 đối thủ giải đố 15 giây cược 100₫ hoặc mất lượt.
4. **Thẻ Việt Nam mới & Minh họa SVG gốc từng thẻ**:
   - **Vòng quay Lì xì** trong bộ Cơ hội: cả bàn thấy kết quả, người rút bấm quay hoặc máy quay sau 15 giây; nhận từ tất cả người còn chơi hoặc lì xì cho họ 5/10/15 triệu mỗi người. Không chuyển vượt số dư.
   - Đủ các thẻ bắt buộc (`Sổ đỏ thần tốc`, `Cò đất 1.5×`, `Kẹt xe mất lượt`, `Mưa rào`, `Trúng vé số xóm`, `Hàng xóm tốt bụng`, `Bão lũ tốc mái`, `Đặc sản quê nhà`, `Lạc đường lùi 3 ô`, `Gặp quý nhân`) cùng loạt thẻ đời thường Việt Nam hài hước (`Hít bụi nhập viện`, `Ngộ độc trà sữa`, `Té xe`, `Mất điện thoại`, `Quên ví`, `Say nắng`, `Mưa ngập chết máy xe`, `Kẹt thang máy`, `Hết xăng`, `Bị chó rượt`, `Mẹ gửi đồ ăn`, `Lương về`, `Tiền điện`, `Đứt cáp Wi-Fi`, `Karaoke khuya`, `Trà đá vỉa hè`, `Shipper giao nhầm`, `Săn sale 0đ`...).
   - Quản lý trạng thái phụ `skipTurns`, `rentShield`, `buildDiscount`, `noBuyTurn` hiển thị thành huy hiệu trong panel người chơi.
   - Mỗi thẻ có minh họa vector SVG gốc riêng (`cardIllustrationSvg`) và modal lật thẻ lớn đồng bộ cho cả phòng.
   - **Thiếu tiền:** Bán riêng đất chưa xây (đấu giá, nếu không có người mua thì ngân hàng mua lại); đất đã nâng vẫn cầm cố được nhưng không thu thuê tới khi chuộc. Có thể hỏi người chơi khác cho vay, người cho vay đặt lãi, người vay duyệt tổng phải trả.
5. **Tù · Kỳ nghỉ · Du lịch · Xúc xắc đôi (cả 2 chế độ bàn)**:
   - **Nhà tù**: vào tù giam tối đa 3 lượt; đổ xúc xắc đôi ra ngay và đi tiếp số ô đó (không được đổ thêm), hết 3 lượt tự ra; trả 50₫/thẻ ra tù vẫn dùng được.
   - **Ô Kỳ nghỉ** (thay ô Công viên cũ): đáp vào mất 1 lượt đi, vẫn nhận Quỹ xóm nếu có.
   - **Ô Du lịch** (thay 1 ô Khí vận): đáp vào hiện danh sách chọn bay tới ô bất kỳ, ô đích xử lý như đáp bình thường.
   - **Xúc xắc đôi**: xử lý xong ô đáp (mua/đấu giá/thẻ/mini-game) được đổ tiếp một lượt; đôi 3 lần liên tiếp vào tù.
6. **Tính năng mở rộng (Brainstorm)**:
   - **Rung chuông vàng cả phòng (`speed_quiz`)**: định kỳ mỗi 6 lượt, ai bấm đúng đầu tiên nhận +100₫.
   - **Oẳn tù tì cược tiền (`rps`)**: chọn bí mật Búa/Bao/Kéo (host giữ bí mật `hostRpsSecrets`).
   - **Sự kiện thời tiết & Mùa Tết (`#eventBanner`)**: Lễ hội, Mưa bão, Mưa ngập, Kẹt xe, Mùa Tết (+50₫ lì xì qua Trạm).
   - **Combo Đủ Vùng (63 tỉnh)** & **Danh hiệu cuối ván mở rộng** (`Học bá`, `Vua thách đấu`...).
7. **Nhân vật & Phòng tối đa 8 người**:
   - Chọn nhân vật ở sảnh (nút "Chọn nhân vật" mở danh sách 69 mục có tìm kiếm/lọc nhóm: 8 nhân vật gốc vẽ SVG riêng — Bác sĩ Tú dùng hình cố định `characters/images/bac-si-tu.png`, cô gái áo dài, anh nông dân, chị bán hàng, chú công an giao thông vui, em học sinh, bà bán trà đá, anh shipper — cùng các mục trống ảnh người nổi tiếng/hãng siêu xe/trường đại học hiện placeholder chữ cái phối màu, không ảnh/logo thật).
   - Hình cố định đặt trong `characters/images/` theo `id` (ví dụ `images/son-tung-m-tp.png`) được `build.mjs` tự nhúng; người chơi chỉ chọn nhân vật, không tải ảnh riêng.
   - Mỗi người một nhân vật không trùng trong phòng: host kiểm tra khi khách vào phòng (trùng thì tự đổi nhân vật trống + báo rõ) và khi đổi nhân vật lúc chờ (trùng thì báo rõ, giữ nguyên). Nhân vật hiện làm quân cờ trên bàn và avatar trong danh sách người chơi.
   - Phòng tối đa **8 người** (2–8 người): host chỉ nhận tối đa 8, danh sách người chơi/quân cờ chịu 8 quân.
7. **Âm thanh & Hiệu ứng Lì xì / Pháo giấy**:
   - Hiệu ứng âm thanh game (xúc xắc, bước đi, mua đất, tiền, quiz, tù, thắng) bằng WebAudio, nút `🔊 Âm thanh` bật/tắt.
   - Nhạc nền: game không kèm sẵn nhạc. Thả file nhạc của bạn vào `music/` (xem `music/README.md`) rồi build lại — nút `🎵 Nhạc nền` sẽ tự hiện để bật/tắt, nhạc lặp vô hạn.
   - Hiệu ứng pháo giấy / lì xì rơi khi qua Trạm, trúng thưởng lớn hoặc vào Mùa Tết.

## Cách build và kiểm tra

```bash
# Build lại game/index.html từ template + css + js
node game/build.mjs

# Kiểm tra cú pháp từng module JS
for f in game/js/*.js; do node --check "$f"; done
```

> Lưu ý: luôn sửa trong `index.template.html`, `css/game.css`, `js/*.js` rồi chạy `node game/build.mjs` — không sửa tay trực tiếp `game/index.html`.
