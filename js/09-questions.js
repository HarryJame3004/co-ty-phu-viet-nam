const SUBJECT_LABELS={
  toan:'Toán học',
  van:'Văn học VN',
  ly:'Vật lý',
  hoa:'Hóa học',
  su:'Lịch sử',
  dia:'Địa lý',
  sinh:'Sinh học',
  code:'Lập trình',
  anh:'Tiếng Anh',
  duc:'Tiếng Đức'
};

const DIFF_LABELS={
  1:'Dễ',
  2:'Trung bình',
  3:'Khó'
};

// Ngân hàng câu hỏi (184 câu, 10 môn; diff 1: dễ, 2: trung bình, 3: khó)
// Có thể thêm câu hỏi mới vào mảng QUIZ_BANK theo mẫu: {subject, diff, grade, q, opts:[A,B,C,D], ans:0..3}
const QUIZ_BANK=[
  // === 1. TOÁN HỌC (16 câu: Lớp 1-5, 6-9, 10-12) ===
  {subject:'toan',diff:1,grade:'Lớp 1-5',q:'Tính nhanh: 25 × 4 + 18 = ?',opts:['108','118','128','112'],ans:1},
  {subject:'toan',diff:1,grade:'Lớp 1-5',q:'Một giờ có bao nhiêu giây?',opts:['600','1800','3600','7200'],ans:2},
  {subject:'toan',diff:1,grade:'Lớp 1-5',q:'Tính nhanh: 125 × 8 = ?',opts:['800','900','1000','1200'],ans:2},
  {subject:'toan',diff:1,grade:'Lớp 1-5',q:'Chu vi hình chữ nhật có chiều dài 12 cm và chiều rộng 8 cm là:',opts:['20 cm','40 cm','48 cm','96 cm'],ans:1},
  {subject:'toan',diff:1,grade:'Lớp 1-5',q:'Số thập phân nào bằng phân số 3/4?',opts:['0,25','0,5','0,75','0,8'],ans:2},
  {subject:'toan',diff:2,grade:'Lớp 6-9',q:'Số nguyên tố nhỏ nhất là số nào?',opts:['0','1','2','3'],ans:2},
  {subject:'toan',diff:2,grade:'Lớp 6-9',q:'Tổng các góc trong của một tam giác bằng bao nhiêu độ?',opts:['90°','180°','270°','360°'],ans:1},
  {subject:'toan',diff:2,grade:'Lớp 6-9',q:'Giá trị của 2⁵ + 3² là bao nhiêu?',opts:['37','41','43','49'],ans:1},
  {subject:'toan',diff:2,grade:'Lớp 6-9',q:'Tìm x biết: 3x - 7 = 20',opts:['7','8','9','10'],ans:2},
  {subject:'toan',diff:2,grade:'Lớp 6-9',q:'15% của 400 là bao nhiêu?',opts:['45','50','60','75'],ans:2},
  {subject:'toan',diff:2,grade:'Lớp 6-9',q:'Tam giác vuông có hai cạnh góc vuông là 6 cm và 8 cm. Cạnh huyền dài:',opts:['9 cm','10 cm','12 cm','14 cm'],ans:1},
  {subject:'toan',diff:3,grade:'Lớp 10-12',q:'Tính tổng dãy số: 1 + 2 + 3 + ... + 20 = ?',opts:['190','200','210','220'],ans:2},
  {subject:'toan',diff:3,grade:'Lớp 10-12',q:'Đạo hàm của hàm số f(x) = x³ - 4x + 5 là:',opts:['3x² - 4','3x² + 5','x² - 4','3x - 4'],ans:0},
  {subject:'toan',diff:3,grade:'Lớp 10-12',q:'Giá trị của log₂(32) bằng bao nhiêu?',opts:['4','5','6','8'],ans:1},
  {subject:'toan',diff:3,grade:'Lớp 10-12',q:'Số cách chọn 2 học sinh từ nhóm 5 học sinh (tổ hợp C(5,2)) là:',opts:['5','10','20','25'],ans:1},
  {subject:'toan',diff:3,grade:'Lớp 10-12',q:'Tích phân ∫₀² 3x² dx có giá trị bằng:',opts:['4','6','8','12'],ans:2},

  // === 2. VĂN HỌC VIỆT NAM (16 câu: Lớp 1-5, 6-9, 10-12) ===
  {subject:'van',diff:1,grade:'Lớp 1-5',q:'Nhân vật Dế Mèn xuất hiện trong tác phẩm nổi tiếng nào của Tô Hoài?',opts:['Dế Mèn phiêu lưu ký','Đất rừng phương Nam','Tuổi thơ dữ dội','Búp sen xanh'],ans:0},
  {subject:'van',diff:1,grade:'Lớp 1-5',q:'Trong truyện cổ tích "Cây tre trăm đốt", hai câu thần chú để tre dính lại rồi tách ra là gì?',opts:['Vừng ơi mở ra','Khắc nhập, khắc xuất','Úm ba la','Tre ơi mọc lên'],ans:1},
  {subject:'van',diff:1,grade:'Lớp 1-5',q:'Bài thơ "Hạt gạo làng ta" là sáng tác của nhà thơ nào?',opts:['Trần Đăng Khoa','Xuân Quỳnh','Tố Hữu','Huy Cận'],ans:0},
  {subject:'van',diff:1,grade:'Lớp 1-5',q:'Ai là tác giả tập truyện "Kính vạn hoa"?',opts:['Tô Hoài','Nguyễn Nhật Ánh','Đoàn Giỏi','Nam Cao'],ans:1},
  {subject:'van',diff:1,grade:'Lớp 1-5',q:'Trong truyền thuyết Sơn Tinh - Thủy Tinh, Sơn Tinh là thần cai quản vùng nào?',opts:['Biển cả','Núi non','Bầu trời','Sông ngòi'],ans:1},
  {subject:'van',diff:2,grade:'Lớp 6-9',q:'Tác giả của kiệt tác "Truyện Kiều" là ai?',opts:['Nguyễn Trãi','Nguyễn Du','Hồ Xuân Hương','Nguyễn Khuyến'],ans:1},
  {subject:'van',diff:2,grade:'Lớp 6-9',q:'Ai là tác giả truyện ngắn "Lão Hạc"?',opts:['Ngô Tất Tố','Vũ Trọng Phụng','Nam Cao','Kim Lân'],ans:2},
  {subject:'van',diff:2,grade:'Lớp 6-9',q:'Tác phẩm "Tắt đèn" với nhân vật chị Dậu do ai sáng tác?',opts:['Ngô Tất Tố','Nguyễn Công Hoan','Nam Cao','Thạch Lam'],ans:0},
  {subject:'van',diff:2,grade:'Lớp 6-9',q:'"Bình Ngô đại cáo" được Nguyễn Trãi viết nhân sự kiện nào?',opts:['Chiến thắng Bạch Đằng','Khởi nghĩa Lam Sơn thắng lợi','Dời đô về Thăng Long','Chiến thắng Ngọc Hồi - Đống Đa'],ans:1},
  {subject:'van',diff:2,grade:'Lớp 6-9',q:'"Đất rừng phương Nam" (cậu bé An đi tìm cha) là tiểu thuyết của:',opts:['Sơn Nam','Đoàn Giỏi','Anh Đức','Nguyễn Quang Sáng'],ans:1},
  {subject:'van',diff:2,grade:'Lớp 6-9',q:'Nhà thơ nào được mệnh danh là "Bà Chúa Thơ Nôm"?',opts:['Đoàn Thị Điểm','Hồ Xuân Hương','Bà Huyện Thanh Quan','Sương Nguyệt Anh'],ans:1},
  {subject:'van',diff:3,grade:'Lớp 10-12',q:'Nhân vật Xuân Tóc Đỏ là nhân vật chính trong tiểu thuyết nào?',opts:['Giông tố','Số đỏ','Làm đĩ','Bỉ vỏ'],ans:1},
  {subject:'van',diff:3,grade:'Lớp 10-12',q:'Truyện ngắn "Vợ nhặt" là tác phẩm của nhà văn nào?',opts:['Kim Lân','Tô Hoài','Nguyên Hồng','Nguyễn Tuân'],ans:0},
  {subject:'van',diff:3,grade:'Lớp 10-12',q:'Bài thơ "Sóng" ("Dữ dội và dịu êm...") là của nữ thi sĩ nào?',opts:['Hồ Xuân Hương','Bà Huyện Thanh Quan','Xuân Quỳnh','Anh Thơ'],ans:2},
  {subject:'van',diff:3,grade:'Lớp 10-12',q:'Tác giả bài thơ "Tây Tiến" ("Sông Mã xa rồi Tây Tiến ơi!") là ai?',opts:['Tố Hữu','Quang Dũng','Chính Hữu','Huy Cận'],ans:1},
  {subject:'van',diff:3,grade:'Lớp 10-12',q:'Tác phẩm "Chữ người tử tù" của Nguyễn Tuân có nhân vật chính là ai?',opts:['Huấn Cao','Tràng','Hộ','Điền'],ans:0},

  // === 3. VẬT LÝ (16 câu: Lớp 1-5, 6-9, 10-12) ===
  {subject:'ly',diff:1,grade:'Lớp 1-5',q:'Ở áp suất chuẩn 1 atm, nước tinh khiết sôi ở nhiệt độ bao nhiêu?',opts:['80°C','90°C','100°C','120°C'],ans:2},
  {subject:'ly',diff:1,grade:'Lớp 1-5',q:'Vật nào sau đây dẫn điện tốt nhất trong điều kiện thường?',opts:['Nhựa','Gỗ khô','Đồng','Thủy tinh'],ans:2},
  {subject:'ly',diff:1,grade:'Lớp 1-5',q:'Nam châm có thể hút được vật làm bằng chất liệu nào?',opts:['Nhôm','Sắt','Đồng','Nhựa'],ans:1},
  {subject:'ly',diff:1,grade:'Lớp 1-5',q:'Âm thanh KHÔNG thể truyền được qua môi trường nào sau đây?',opts:['Chất rắn','Chất lỏng','Chất khí','Chân không'],ans:3},
  {subject:'ly',diff:1,grade:'Lớp 1-5',q:'Dụng cụ nào dùng để đo nhiệt độ cơ thể?',opts:['Nhiệt kế','Cân đồng hồ','Thước kẻ','La bàn'],ans:0},
  {subject:'ly',diff:2,grade:'Lớp 6-9',q:'Đơn vị đo lực trong hệ SI là gì?',opts:['Joule (J)','Watt (W)','Newton (N)','Pascal (Pa)'],ans:2},
  {subject:'ly',diff:2,grade:'Lớp 6-9',q:'Công thức tính vận tốc trung bình là:',opts:['v = s × t','v = s / t','v = t / s','v = s + t'],ans:1},
  {subject:'ly',diff:2,grade:'Lớp 6-9',q:'Đơn vị đo cường độ dòng điện là:',opts:['Volt (V)','Ohm (Ω)','Ampe (A)','Watt (W)'],ans:2},
  {subject:'ly',diff:2,grade:'Lớp 6-9',q:'Theo định luật Ohm cho đoạn mạch, cường độ dòng điện I được tính bằng:',opts:['I = U × R','I = R / U','I = U / R','I = U² / R'],ans:2},
  {subject:'ly',diff:2,grade:'Lớp 6-9',q:'Dụng cụ nào dùng để đo hiệu điện thế giữa hai đầu đoạn mạch?',opts:['Ampe kế','Vôn kế','Nhiệt kế','Lực kế'],ans:1},
  {subject:'ly',diff:2,grade:'Lớp 6-9',q:'Hiện tượng tia sáng bị gãy khúc khi truyền xiên góc từ không khí vào nước gọi là:',opts:['Phản xạ ánh sáng','Khúc xạ ánh sáng','Nhiễu xạ ánh sáng','Tán sắc ánh sáng'],ans:1},
  {subject:'ly',diff:3,grade:'Lớp 10-12',q:'Tốc độ ánh sáng truyền trong chân không xấp xỉ bao nhiêu?',opts:['300 km/s','3.000 km/s','30.000 km/s','300.000 km/s'],ans:3},
  {subject:'ly',diff:3,grade:'Lớp 10-12',q:'Đơn vị đo tần số dao động là:',opts:['Hertz (Hz)','Decibel (dB)','Pascal (Pa)','Tesla (T)'],ans:0},
  {subject:'ly',diff:3,grade:'Lớp 10-12',q:'Một vật khối lượng 2 kg chuyển động với tốc độ 4 m/s có động năng bằng:',opts:['4 J','8 J','16 J','32 J'],ans:2},
  {subject:'ly',diff:3,grade:'Lớp 10-12',q:'Công thức tính bước sóng λ của sóng cơ có tần số f và tốc độ truyền v là:',opts:['λ = v × f','λ = v / f','λ = f / v','λ = v + f'],ans:1},
  {subject:'ly',diff:3,grade:'Lớp 10-12',q:'Theo thuyết lượng tử ánh sáng của Planck, năng lượng mỗi photon bằng:',opts:['E = mc²','E = hf','E = kq/r','E = ½mv²'],ans:1},

  // === 4. HÓA HỌC (16 câu: Lớp 1-5, 6-9, 10-12) ===
  {subject:'hoa',diff:1,grade:'Lớp 1-5',q:'Công thức hóa học của nước tinh khiết là:',opts:['HO₂','H₂O','H₂O₂','OH'],ans:1},
  {subject:'hoa',diff:1,grade:'Lớp 1-5',q:'Khí nào cần thiết trực tiếp cho sự hô hấp của con người?',opts:['Nitơ (N₂)','Oxy (O₂)','Cacbonic (CO₂)','Heli (He)'],ans:1},
  {subject:'hoa',diff:1,grade:'Lớp 1-5',q:'Muối ăn thông thường có thành phần hóa học chính là:',opts:['NaCl','KCl','CaCO₃','NaOH'],ans:0},
  {subject:'hoa',diff:1,grade:'Lớp 1-5',q:'Khí nào chiếm tỷ lệ thể tích lớn nhất (~78%) trong không khí?',opts:['Oxy (O₂)','Nitơ (N₂)','Cacbonic (CO₂)','Hydro (H₂)'],ans:1},
  {subject:'hoa',diff:1,grade:'Lớp 1-5',q:'Nước tinh khiết đông lại thành nước đá ở áp suất thường. Nước đá thuộc trạng thái nào?',opts:['Hơi','Rắn (nước đá)','Plasma','Không đổi'],ans:1},
  {subject:'hoa',diff:2,grade:'Lớp 6-9',q:'Ký hiệu hóa học của nguyên tố Sắt (Iron) là gì?',opts:['S','Ir','Fe','F'],ans:2},
  {subject:'hoa',diff:2,grade:'Lớp 6-9',q:'Ký hiệu hóa học của nguyên tố Vàng (Gold) là:',opts:['Ag','Au','Al','Ar'],ans:1},
  {subject:'hoa',diff:2,grade:'Lớp 6-9',q:'Dung dịch có độ pH = 7 ở 25°C có tính chất gì?',opts:['Axit mạnh','Bazơ mạnh','Trung tính','Axit yếu'],ans:2},
  {subject:'hoa',diff:2,grade:'Lớp 6-9',q:'Công thức hóa học của axit sunfuric là:',opts:['HCl','HNO₃','H₂SO₄','H₃PO₄'],ans:2},
  {subject:'hoa',diff:2,grade:'Lớp 6-9',q:'Ký hiệu hóa học của nguyên tố Natri là:',opts:['N','Na','Ni','Ne'],ans:1},
  {subject:'hoa',diff:2,grade:'Lớp 6-9',q:'Khi cho dung dịch axit tác dụng với quỳ tím, quỳ tím chuyển sang màu gì?',opts:['Xanh','Đỏ','Vàng','Không màu'],ans:1},
  {subject:'hoa',diff:3,grade:'Lớp 10-12',q:'Kim loại nào ở trạng thái lỏng ở nhiệt độ phòng (~25°C)?',opts:['Chì (Pb)','Thủy ngân (Hg)','Kẽm (Zn)','Thiếc (Sn)'],ans:1},
  {subject:'hoa',diff:3,grade:'Lớp 10-12',q:'Phản ứng giữa axit và bazơ tạo thành muối và nước được gọi là phản ứng:',opts:['Oxi hóa - khử','Trung hòa','Phân hủy','Trùng hợp'],ans:1},
  {subject:'hoa',diff:3,grade:'Lớp 10-12',q:'Công thức phân tử của khí Metan (thành phần chính của khí thiên nhiên) là:',opts:['C₂H₂','C₂H₄','CH₄','C₂H₆'],ans:2},
  {subject:'hoa',diff:3,grade:'Lớp 10-12',q:'Số hiệu nguyên tử (Z) của nguyên tố Cacbon là:',opts:['4','6','8','12'],ans:1},
  {subject:'hoa',diff:3,grade:'Lớp 10-12',q:'Phản ứng giữa axit axetic (CH₃COOH) và etanol (C₂H₅OH) tạo ra chất nào?',opts:['Etyl axetat','Metyl fomat','Natri axetat','Đietyl ete'],ans:0},

  // === 5. LỊCH SỬ (16 câu: Lớp 1-5, 6-9, 10-12) ===
  {subject:'su',diff:1,grade:'Lớp 1-5',q:'Bác Hồ đọc Tuyên ngôn Độc lập khai sinh nước Việt Nam Dân chủ Cộng hòa vào ngày:',opts:['19/5/1945','19/8/1945','2/9/1945','19/12/1946'],ans:2},
  {subject:'su',diff:1,grade:'Lớp 1-5',q:'Hai Bà Trưng phất cờ khởi nghĩa chống lại ách đô hộ nhà Đông Hán vào năm nào?',opts:['Năm 40','Năm 248','Năm 542','Năm 905'],ans:0},
  {subject:'su',diff:1,grade:'Lớp 1-5',q:'Nhà nước Văn Lang của các Vua Hùng đóng đô ở vùng nào ngày nay?',opts:['Hà Nội','Phú Thọ','Ninh Bình','Thanh Hóa'],ans:1},
  {subject:'su',diff:1,grade:'Lớp 1-5',q:'Ngày Giỗ Tổ Hùng Vương hằng năm là ngày nào theo âm lịch?',opts:['Mùng 1 tháng 1','Mùng 10 tháng 3','Rằm tháng 8','Mùng 5 tháng 5'],ans:1},
  {subject:'su',diff:1,grade:'Lớp 1-5',q:'Chú bé liên lạc dũng cảm trong bài thơ của Tố Hữu quê ở Thừa Thiên Huế là ai?',opts:['Kim Đồng','Lượm','Võ Thị Sáu','Nguyễn Bá Ngọc'],ans:1},
  {subject:'su',diff:2,grade:'Lớp 6-9',q:'Ngô Quyền đánh tan quân Nam Hán trên sông Bạch Đằng vào năm nào?',opts:['938','968','981','1010'],ans:0},
  {subject:'su',diff:2,grade:'Lớp 6-9',q:'Năm 1010, vua Lý Thái Tổ dời đô từ Hoa Lư ra thành nào?',opts:['Phú Xuân','Thăng Long','Cổ Loa','Tây Đô'],ans:1},
  {subject:'su',diff:2,grade:'Lớp 6-9',q:'Vị anh hùng áo vải lãnh đạo cuộc khởi nghĩa Tây Sơn đại phá quân Thanh năm 1789 là:',opts:['Lê Lợi','Quang Trung (Nguyễn Huệ)','Trần Hưng Đạo','Đinh Bộ Lĩnh'],ans:1},
  {subject:'su',diff:2,grade:'Lớp 6-9',q:'Ai dẹp loạn 12 sứ quân, lên ngôi hoàng đế năm 968 và đặt quốc hiệu Đại Cồ Việt?',opts:['Lê Hoàn','Đinh Bộ Lĩnh','Lý Công Uẩn','Ngô Quyền'],ans:1},
  {subject:'su',diff:2,grade:'Lớp 6-9',q:'"Hịch tướng sĩ" là tác phẩm nổi tiếng của vị danh tướng nào thời Trần?',opts:['Trần Thủ Độ','Trần Quang Khải','Trần Quốc Tuấn (Trần Hưng Đạo)','Phạm Ngũ Lão'],ans:2},
  {subject:'su',diff:2,grade:'Lớp 6-9',q:'Lê Lợi dựng cờ khởi nghĩa Lam Sơn tại tỉnh nào ngày nay?',opts:['Nghệ An','Thanh Hóa','Ninh Bình','Phú Thọ'],ans:1},
  {subject:'su',diff:3,grade:'Lớp 10-12',q:'Quốc Tử Giám — trường đại học đầu tiên của Việt Nam được lập vào triều đại nào?',opts:['Nhà Đinh','Nhà Lý','Nhà Trần','Nhà Lê sơ'],ans:1},
  {subject:'su',diff:3,grade:'Lớp 10-12',q:'Hội nghị Diên Hồng thể hiện ý chí quyết chiến chống quân Nguyên Mông diễn ra dưới triều vua:',opts:['Trần Thái Tông','Trần Thánh Tông','Trần Nhân Tông','Trần Anh Tông'],ans:2},
  {subject:'su',diff:3,grade:'Lớp 10-12',q:'Chiến thắng Điện Biên Phủ lịch sử diễn ra vào ngày nào?',opts:['19/8/1945','2/9/1945','7/5/1954','30/4/1975'],ans:2},
  {subject:'su',diff:3,grade:'Lớp 10-12',q:'Chiến dịch Hồ Chí Minh toàn thắng giải phóng hoàn toàn miền Nam diễn ra ngày nào?',opts:['17/4/1975','26/4/1975','30/4/1975','1/5/1975'],ans:2},
  {subject:'su',diff:3,grade:'Lớp 10-12',q:'Đại hội Đảng lần thứ VI (năm 1986) đề ra đường lối trọng tâm nào cho Việt Nam?',opts:['Đổi mới toàn diện đất nước','Tổng tiến công mùa Xuân','Cải cách ruộng đất','Xây dựng kinh tế kế hoạch'],ans:0},

  // === 6. ĐỊA LÝ VIỆT NAM (44 câu: Lớp 1-5, 6-9, 10-12) ===
  {subject:'dia',diff:1,grade:'Lớp 1-5',q:'Đỉnh Fansipan thuộc dãy núi nào?',opts:['Trường Sơn','Hoàng Liên Sơn','Tam Đảo','Bạch Mã'],ans:1},
  {subject:'dia',diff:1,grade:'Lớp 1-5',q:'Đảo Phú Quốc nằm trong vịnh nào?',opts:['Vịnh Bắc Bộ','Vịnh Vân Phong','Vịnh Thái Lan','Vịnh Cam Ranh'],ans:2},
  {subject:'dia',diff:1,grade:'Lớp 1-5',q:'Vịnh Hạ Long và quần đảo nào cùng nằm trong một di sản thế giới?',opts:['Côn Đảo','Cát Bà','Nam Du','Trường Sa'],ans:1},
  {subject:'dia',diff:1,grade:'Lớp 1-5',q:'Thành phố nào được mệnh danh là "Thành phố ngàn hoa"?',opts:['Sa Pa','Đà Lạt','Buôn Ma Thuột','Huế'],ans:1},
  {subject:'dia',diff:1,grade:'Lớp 1-5',q:'Sông Hồng chảy qua thủ đô nào của Việt Nam?',opts:['TP. Hồ Chí Minh','Đà Nẵng','Hà Nội','Huế'],ans:2},
  {subject:'dia',diff:2,grade:'Lớp 6-9',q:'Cột cờ Lũng Cú nằm trên cao nguyên đá nào?',opts:['Mộc Châu','Di Linh','Đồng Văn','Kon Hà Nừng'],ans:2},
  {subject:'dia',diff:2,grade:'Lớp 6-9',q:'Mũi Đôi thuộc vùng địa lý ven biển nào?',opts:['Đồng bằng sông Hồng','Duyên hải Nam Trung Bộ','Bắc Trung Bộ','Đồng bằng sông Cửu Long'],ans:1},
  {subject:'dia',diff:2,grade:'Lớp 6-9',q:'Đèo Hải Vân nối hai đô thị nào?',opts:['Huế và Đông Hà','Hội An và Tam Kỳ','Huế và Đà Nẵng','Đà Nẵng và Quảng Ngãi'],ans:2},
  {subject:'dia',diff:2,grade:'Lớp 6-9',q:'Cặp địa danh nào cùng thuộc hệ thống hang động Phong Nha – Kẻ Bàng?',opts:['Tam Cốc và Bích Động','Hang Én và Sơn Đoòng','Động Ngườm Ngao và hang Pác Bó','Động Hương Tích và động Thiên Cung'],ans:1},
  {subject:'dia',diff:2,grade:'Lớp 6-9',q:'Kiểu địa hình nào chiếm phần lớn diện tích đất liền Việt Nam?',opts:['Đồng bằng','Đồi núi','Bãi triều','Cồn cát'],ans:1},
  {subject:'dia',diff:2,grade:'Lớp 6-9',q:'Hồ Ba Bể là kiểu thủy vực nào?',opts:['Hồ nước ngọt tự nhiên','Đầm phá nước lợ','Hồ chứa thủy điện','Vịnh biển'],ans:0},
  {subject:'dia',diff:3,grade:'Lớp 10-12',q:'Đảo Lý Sơn (nổi tiếng với đặc sản tỏi) thuộc tỉnh nào?',opts:['Gia Lai','Quảng Ngãi','Đắk Lắk','Đà Nẵng'],ans:1},
  {subject:'dia',diff:3,grade:'Lớp 10-12',q:'Thác Bản Giốc nằm trên dòng sông nào?',opts:['Sông Gâm','Sông Bằng','Sông Quây Sơn','Sông Lô'],ans:2},
  {subject:'dia',diff:3,grade:'Lớp 10-12',q:'Chợ nổi Cái Răng — nét văn hóa sông nước đặc trưng nằm ở đâu?',opts:['An Giang','Đồng Tháp','Cần Thơ','Vĩnh Long'],ans:2},
  {subject:'dia',diff:3,grade:'Lớp 10-12',q:'Vùng đồng bằng nào có diện tích lớn nhất nước ta?',opts:['Đồng bằng sông Hồng','Đồng bằng sông Cửu Long','Đồng bằng Thanh - Nghệ - Tĩnh','Đồng bằng duyên hải miền Trung'],ans:1},
  {subject:'dia',diff:3,grade:'Lớp 10-12',q:'Trên đất liền, Việt Nam có chung đường biên giới với 3 quốc gia nào?',opts:['Trung Quốc, Lào, Thái Lan','Trung Quốc, Lào, Campuchia','Lào, Campuchia, Myanmar','Trung Quốc, Campuchia, Malaysia'],ans:1},

  // 24 câu bổ sung: địa danh, sông ngòi, địa mạo và hệ sinh thái Việt Nam.
  // Nguồn đối chiếu (UNESCO, Ramsar, MRC và cơ quan Việt Nam):
  // https://whc.unesco.org/en/statesparties/vn/
  // https://whc.unesco.org/en/list/1438/
  // https://whc.unesco.org/en/list/672/
  // https://whc.unesco.org/en/list/948/
  // https://whc.unesco.org/en/list/949/
  // https://whc.unesco.org/en/list/951/
  // https://www.unesco.org/en/iggp/dong-van-karst-plateau-unesco-global-geopark
  // https://www.unesco.org/en/iggp/dak-nong-unesco-global-geopark
  // https://www.unesco.org/en/iggp/non-nuoc-cao-bang-unesco-global-geopark
  // https://www.mrcmekong.org/geography/
  // https://rsis.ramsar.org/ris/409
  // https://nbca.gov.vn/he-sinh-thai-rung-tram-tren-dat-than-bun-tai-u-minh-thuong/
  // https://vnmha.mae.gov.vn/pho-bien-kien-thuc/nang-nong-hieu-ung-phon-gio-lao-15830.htm
  // https://vietnam.travel/things-to-do/ly-son-island-vietnams-next-must-visit-island-destination/
  // https://vietnam.travel/place-to-go/south-central-coast-central-highlands/phu-yen/

  // Nhận biết
  {subject:'dia',diff:1,grade:'Lớp 1-5',q:'Hồ Hoàn Kiếm là địa danh nổi tiếng của thành phố nào?',opts:['Hà Nội','Huế','Đà Nẵng','Cần Thơ'],ans:0},
  {subject:'dia',diff:1,grade:'Lớp 1-5',q:'Chùa Cầu là biểu tượng của phố cổ nào?',opts:['Đồng Văn','Phố Hiến','Bao Vinh','Hội An'],ans:3},
  {subject:'dia',diff:1,grade:'Lớp 1-5',q:'Mũi Cà Mau đánh dấu hướng cực nào của phần đất liền Việt Nam?',opts:['Cực Bắc','Cực Đông','Cực Nam','Cực Tây'],ans:2},
  {subject:'dia',diff:1,grade:'Lớp 1-5',q:'Thánh địa Mỹ Sơn gắn với công trình đền tháp của nền văn hóa nào?',opts:['Đông Sơn','Chăm Pa','Sa Huỳnh','Đại Việt'],ans:1},
  {subject:'dia',diff:1,grade:'Lớp 1-5',q:'Danh thắng Ngũ Hành Sơn nằm ở thành phố nào?',opts:['Đà Nẵng','Hải Phòng','Hà Nội','Cần Thơ'],ans:0},
  {subject:'dia',diff:1,grade:'Lớp 1-5',q:'Cà phê là cây trồng đặc trưng của vùng cao nguyên nào?',opts:['Đồng Văn','Mộc Châu','Bắc Hà','Tây Nguyên'],ans:3},
  {subject:'dia',diff:1,grade:'Lớp 1-5',q:'Hồ Xuân Hương là danh thắng ở đô thị nào?',opts:['Sa Pa','Tam Đảo','Đà Lạt','Buôn Ma Thuột'],ans:2},
  {subject:'dia',diff:1,grade:'Lớp 1-5',q:'Sông Hương chảy qua cố đô nào?',opts:['Hoa Lư','Huế','Thăng Long','Tây Đô'],ans:1},
  // Thông hiểu
  {subject:'dia',diff:2,grade:'Lớp 6-9',q:'Sông Tiền và sông Hậu là hai nhánh lớn của hệ thống sông nào?',opts:['Sông Đồng Nai','Sông Mê Kông','Sông Hồng','Sông Thu Bồn'],ans:1},
  {subject:'dia',diff:2,grade:'Lớp 6-9',q:'Các cột đá đa giác ở Gành Đá Đĩa chủ yếu là loại đá nào?',opts:['Đá bazan','Đá vôi','Đá phiến','Đá granit'],ans:0},
  {subject:'dia',diff:2,grade:'Lớp 6-9',q:'Cụm đảo nào nằm ngoài khơi vùng biển Hội An?',opts:['Cô Tô','Nam Du','Cù Lao Chàm','Côn Đảo'],ans:2},
  {subject:'dia',diff:2,grade:'Lớp 6-9',q:'Vịnh Lan Hạ nằm liền kề quần đảo nào?',opts:['Quần đảo Nam Du','Quần đảo Côn Đảo','Quần đảo Cô Tô','Quần đảo Cát Bà'],ans:3},
  {subject:'dia',diff:2,grade:'Lớp 6-9',q:'Địa hình và miệng núi đặc trưng trên đảo Lý Sơn có nguồn gốc gì?',opts:['Sóng biển tạo cồn cát','Hoạt động núi lửa','Sông bồi phù sa','Băng hà bào mòn'],ans:1},
  {subject:'dia',diff:2,grade:'Lớp 6-9',q:'Nhà máy Thủy điện Hòa Bình nằm trên dòng sông nào?',opts:['Sông Đà','Sông Lô','Sông Gâm','Sông Mã'],ans:0},
  {subject:'dia',diff:2,grade:'Lớp 6-9',q:'Phố cổ Hội An phát triển trong quá khứ với vai trò chính nào?',opts:['Điểm khai thác quặng','Đầu mối đường sắt','Thương cảng','Kinh đô và thành lũy'],ans:2},
  {subject:'dia',diff:2,grade:'Lớp 6-9',q:'Việt Nam và quốc gia nào cùng có đoạn biên giới đi qua thác Bản Giốc?',opts:['Lào','Campuchia','Thái Lan','Trung Quốc'],ans:3},
  // Nâng cao
  {subject:'dia',diff:3,grade:'Lớp 10-12',q:'Địa danh nào sau đây là di sản thế giới hỗn hợp (văn hóa và thiên nhiên)?',opts:['Phố cổ Hội An','Thánh địa Mỹ Sơn','Vịnh Hạ Long – Quần đảo Cát Bà','Quần thể danh thắng Tràng An'],ans:3},
  {subject:'dia',diff:3,grade:'Lớp 10-12',q:'Vườn quốc gia Xuân Thủy nằm gần cửa sông nào của hệ thống sông Hồng?',opts:['Cửa Ba Lạt','Cửa Đại','Cửa Định An','Cửa Nhật Lệ'],ans:0},
  {subject:'dia',diff:3,grade:'Lớp 10-12',q:'Hệ sinh thái nào đặc trưng cho Vườn quốc gia U Minh Thượng?',opts:['Rừng thông trên đất đỏ','Rừng tràm trên đất than bùn','Rừng lùn trên núi đá vôi','Thảm cỏ biển trên đáy cát'],ans:1},
  {subject:'dia',diff:3,grade:'Lớp 10-12',q:'Vì sao gió phơn Tây Nam xuống sườn đông Trường Sơn thường nóng và khô?',opts:['Hơi nước biển ngưng tụ ở chân núi','Khối khí lạnh đi từ phía bắc xuống','Không khí mất ẩm khi vượt núi rồi nóng lên lúc hạ xuống','Bức xạ mặt trời ở sườn đông yếu hơn'],ans:2},
  {subject:'dia',diff:3,grade:'Lớp 10-12',q:'Hệ thống hang Krông Nô ở Công viên địa chất Đắk Nông hình thành do quá trình nào?',opts:['Hòa tan đá vôi trong nước mưa','Sóng biển khoét vách đá','Băng hà rút khỏi thung lũng','Dòng dung nham tạo ống rỗng khi nguội'],ans:3},
  {subject:'dia',diff:3,grade:'Lớp 10-12',q:'Quá trình nào góp phần chính tạo nên Đồng bằng sông Cửu Long?',opts:['Sông Mê Kông bồi tụ phù sa','Núi lửa tích tụ tro trên bờ biển','Băng hà để lại vật liệu','Đá granit trồi lên từ lòng đất'],ans:0},
  {subject:'dia',diff:3,grade:'Lớp 10-12',q:'Những đảo và tháp đá đặc trưng ở Vịnh Hạ Long chủ yếu là địa hình gì?',opts:['Cồn cát ven biển','Karst đá vôi bị biển ngập một phần','Miệng núi lửa ven bờ','Rạn san hô nổi lên'],ans:1},
  {subject:'dia',diff:3,grade:'Lớp 10-12',q:'Kiểu địa hình nổi bật tại Công viên địa chất cao nguyên đá Đồng Văn là gì?',opts:['Đồng bằng bồi tụ','Đồi cát duyên hải','Cao nguyên karst đá vôi','Cao nguyên dung nham bazan'],ans:2},

  // Địa giới cấp tỉnh từ năm 2025: Nghị quyết 202/2025/QH15 (Cổng Thông tin điện tử Chính phủ).
  {subject:'dia',diff:1,grade:'Lớp 1-5',q:'Sau đợt sắp xếp năm 2025, Việt Nam có bao nhiêu tỉnh và thành phố trực thuộc trung ương?',opts:['24','28','34','63'],ans:2},
  {subject:'dia',diff:2,grade:'Lớp 6-9',q:'Trong 34 đơn vị hành chính cấp tỉnh sau sắp xếp năm 2025, có bao nhiêu thành phố trực thuộc trung ương?',opts:['4','5','6','8'],ans:2},
  {subject:'dia',diff:2,grade:'Lớp 6-9',q:'Sau sắp xếp năm 2025, địa bàn tỉnh Hà Giang trước đây thuộc tỉnh nào?',opts:['Tuyên Quang','Cao Bằng','Lào Cai','Thái Nguyên'],ans:0},
  {subject:'dia',diff:3,grade:'Lớp 10-12',q:'Hai tỉnh cũ nào sáp nhập với TP. Hồ Chí Minh trong năm 2025?',opts:['Long An và Tây Ninh','Đồng Nai và Bình Phước','An Giang và Kiên Giang','Bình Dương và Bà Rịa – Vũng Tàu'],ans:3},

  // === 7. SINH HỌC (16 câu: Lớp 1-5, 6-9, 10-12) ===
  {subject:'sinh',diff:1,grade:'Lớp 1-5',q:'Bộ phận nào của cây xanh thực hiện quá trình quang hợp nhiều nhất?',opts:['Rễ','Thân','Lá','Hoa'],ans:2},
  {subject:'sinh',diff:1,grade:'Lớp 1-5',q:'Động vật nào sau đây là động vật có vú (lớp Thú)?',opts:['Cá mập','Cá voi','Chim cánh cụt','Rùa biển'],ans:1},
  {subject:'sinh',diff:1,grade:'Lớp 1-5',q:'Cơ quan nào bơm máu đi khắp cơ thể người?',opts:['Phổi','Tim','Gan','Dạ dày'],ans:1},
  {subject:'sinh',diff:1,grade:'Lớp 1-5',q:'Trong quá trình quang hợp dưới ánh sáng, cây xanh hấp thụ khí nào để tạo chất hữu cơ?',opts:['Oxy (O₂)','Cacbonic (CO₂)','Nitơ (N₂)','Hidro (H₂)'],ans:1},
  {subject:'sinh',diff:1,grade:'Lớp 1-5',q:'Loài vật nào trải qua biến thái hoàn toàn từ sâu thành bướm?',opts:['Châu chấu','Bướm','Gián','Chuồn chuồn'],ans:1},
  {subject:'sinh',diff:2,grade:'Lớp 6-9',q:'Đơn vị cấu tạo và chức năng cơ bản của mọi cơ thể sống là gì?',opts:['Mô','Cơ quan','Tế bào','Hệ cơ quan'],ans:2},
  {subject:'sinh',diff:2,grade:'Lớp 6-9',q:'Trong máu người, loại tế bào nào làm nhiệm vụ chính vận chuyển khí oxy?',opts:['Hồng cầu','Bạch cầu','Tiểu cầu','Huyết tương'],ans:0},
  {subject:'sinh',diff:2,grade:'Lớp 6-9',q:'Bộ nhiễm sắc thể lưỡng bội bình thường ở người có bao nhiêu chiếc?',opts:['23 chiếc','44 chiếc','46 chiếc','48 chiếc'],ans:2},
  {subject:'sinh',diff:2,grade:'Lớp 6-9',q:'Vitamin nào giúp phòng ngừa bệnh quáng gà và bảo vệ thị lực?',opts:['Vitamin A','Vitamin B1','Vitamin C','Vitamin D'],ans:0},
  {subject:'sinh',diff:2,grade:'Lớp 6-9',q:'Nhóm máu nào ở người có thể truyền hồng cầu cho tất cả các nhóm máu khác trong hệ ABO (theo nguyên tắc truyền tối thiểu)?',opts:['Nhóm AB','Nhóm O','Nhóm A','Nhóm B'],ans:1},
  {subject:'sinh',diff:2,grade:'Lớp 6-9',q:'Bào quan nào được mệnh danh là "nhà máy năng lượng" (tổng hợp ATP) của tế bào nhân thực?',opts:['Lưới nội chất','Ti thể','Bộ máy Golgi','Không bào'],ans:1},
  {subject:'sinh',diff:3,grade:'Lớp 10-12',q:'Trong phân tử ADN, bazơ nitơ Ađênin (A) liên kết bổ sung với loại nào?',opts:['Guanin (G)','Xitozin (C)','Timin (T)','Uraxin (U)'],ans:2},
  {subject:'sinh',diff:3,grade:'Lớp 10-12',q:'Quá trình tổng hợp mARN từ mạch khuôn ADN được gọi là:',opts:['Nhân đôi ADN','Phiên mã','Dịch mã','Đột biến'],ans:1},
  {subject:'sinh',diff:3,grade:'Lớp 10-12',q:'Quá trình phân bào tạo ra 4 tế bào con có bộ NST giảm đi một nửa (n) là:',opts:['Nguyên phân','Giảm phân','Trực phân','Thụ tinh'],ans:1},
  {subject:'sinh',diff:3,grade:'Lớp 10-12',q:'Ai là người đặt nền móng cho Di truyền học với các thí nghiệm trên cây đậu Hà Lan?',opts:['Charles Darwin','Gregor Mendel','Louis Pasteur','Thomas Morgan'],ans:1},
  {subject:'sinh',diff:3,grade:'Lớp 10-12',q:'Enzim nào tham gia trực tiếp tổng hợp chuỗi polinucleotit mới trong nhân đôi ADN?',opts:['ADN polimeraza','Amilaza','Pepsin','Lipaza'],ans:0},

  // === 8. LẬP TRÌNH: PYTHON, C/C++, JS, THUẬT TOÁN (16 câu) ===
  {subject:'code',diff:1,grade:'Cơ bản',q:'Trong Python, hàm nào dùng để in dữ liệu ra màn hình?',opts:['echo()','print()','console.log()','printf()'],ans:1},
  {subject:'code',diff:1,grade:'Cơ bản',q:'Trong JavaScript, toán tử so sánh bằng cả giá trị lẫn kiểu dữ liệu là:',opts:['=','==','===','!='],ans:2},
  {subject:'code',diff:1,grade:'Cơ bản',q:'Trong C/C++, kiểu dữ liệu nào lưu số nguyên?',opts:['float','char','int','bool'],ans:2},
  {subject:'code',diff:1,grade:'Cơ bản',q:'Chỉ số (index) phần tử đầu tiên của mảng trong C++, Python và JavaScript là:',opts:['-1','0','1','2'],ans:1},
  {subject:'code',diff:1,grade:'Cơ bản',q:'Cấu trúc dữ liệu nào hoạt động theo nguyên tắc LIFO (Vào sau ra trước)?',opts:['Hàng đợi (Queue)','Ngăn xếp (Stack)','Danh sách liên kết','Cây nhị phân'],ans:1},
  {subject:'code',diff:2,grade:'Trung cấp',q:'Trong Python, kết quả của biểu thức len([10, 20, 30, 40]) là:',opts:['3','4','40','100'],ans:1},
  {subject:'code',diff:2,grade:'Trung cấp',q:'Trong JavaScript, kết quả của typeof [] là gì?',opts:['"array"','"list"','"object"','"undefined"'],ans:2},
  {subject:'code',diff:2,grade:'Trung cấp',q:'Trong C++, từ khóa nào dùng để giải phóng bộ nhớ đã cấp phát động bằng new?',opts:['free','remove','delete','clear'],ans:2},
  {subject:'code',diff:2,grade:'Trung cấp',q:'Thuật toán tìm kiếm nhị phân (Binary Search) trên mảng đã sắp xếp có độ phức tạp thời gian là:',opts:['O(1)','O(log n)','O(n)','O(n²)'],ans:1},
  {subject:'code',diff:2,grade:'Trung cấp',q:'Trong Python, biểu thức [x*2 for x in range(3)] cho kết quả:',opts:['[0, 2, 4]','[2, 4, 6]','[0, 1, 2]','[1, 2, 3]'],ans:0},
  {subject:'code',diff:2,grade:'Trung cấp',q:'Cấu trúc dữ liệu nào hoạt động theo nguyên tắc FIFO (Vào trước ra trước)?',opts:['Stack','Queue','Heap','Hash Table'],ans:1},
  {subject:'code',diff:3,grade:'Nâng cao',q:'Độ phức tạp thời gian trường hợp trung bình và xấu nhất của Merge Sort trên n phần tử là:',opts:['O(n)','O(n log n)','O(n²)','O(log n)'],ans:1},
  {subject:'code',diff:3,grade:'Nâng cao',q:'Trong JavaScript, câu lệnh JSON.parse(\'{"a":1}\') trả về kiểu gì?',opts:['string','object','number','array'],ans:1},
  {subject:'code',diff:3,grade:'Nâng cao',q:'Thuật toán Dijkstra dùng để giải quyết bài toán nào?',opts:['Sắp xếp mảng','Tìm đường đi ngắn nhất từ 1 đỉnh (trọng số không âm)','Tìm chu trình Hamilton','Nén dữ liệu'],ans:1},
  {subject:'code',diff:3,grade:'Nâng cao',q:'Trong C/C++, nếu int a = 5; int *p = &a; thì giá trị của *p là:',opts:['Địa chỉ của a','5','0','Lỗi biên dịch'],ans:1},
  {subject:'code',diff:3,grade:'Nâng cao',q:'Trong Python, phép toán 7 // 2 cho kết quả là:',opts:['3.5','3','4','1'],ans:1},

  // === 9. TIẾNG ANH (16 câu: Từ vựng, Ngữ pháp, Dịch) ===
  {subject:'anh',diff:1,grade:'Cơ bản',q:'Từ "library" trong tiếng Anh có nghĩa tiếng Việt là gì?',opts:['Hiệu sách','Thư viện','Trường học','Bảo tàng'],ans:1},
  {subject:'anh',diff:1,grade:'Cơ bản',q:'Chọn câu đúng: "She ___ a doctor."',opts:['am','is','are','be'],ans:1},
  {subject:'anh',diff:1,grade:'Cơ bản',q:'Từ trái nghĩa của "expensive" (đắt đỏ) là:',opts:['cheap','big','fast','heavy'],ans:0},
  {subject:'anh',diff:1,grade:'Cơ bản',q:'Dịch sang tiếng Anh: "Tôi thích đi du lịch Việt Nam."',opts:['I like traveling around Vietnam.','I am travel Vietnam.','I liking travel Vietnam.','Me like Vietnam travel.'],ans:0},
  {subject:'anh',diff:1,grade:'Cơ bản',q:'Số nhiều đúng của danh từ "child" là:',opts:['childs','childes','children','childrens'],ans:2},
  {subject:'anh',diff:2,grade:'Trung cấp',q:'Hoàn thành câu: "We ___ to Da Nang last summer."',opts:['go','goes','went','gone'],ans:2},
  {subject:'anh',diff:2,grade:'Trung cấp',q:'Chọn từ đúng: "This city is ___ than my hometown."',opts:['big','biger','bigger','biggest'],ans:2},
  {subject:'anh',diff:2,grade:'Trung cấp',q:'"Opportunity" trong ngữ cảnh trò chơi có nghĩa là gì?',opts:['Cơ hội','Thuế','Thử thách','Tài sản'],ans:0},
  {subject:'anh',diff:2,grade:'Trung cấp',q:'Hoàn thành câu điều kiện loại 1: "If it rains tomorrow, we ___ at home."',opts:['stay','stayed','will stay','would stay'],ans:2},
  {subject:'anh',diff:2,grade:'Trung cấp',q:'Giới từ đúng trong cụm: "interested ___ history"',opts:['on','at','in','for'],ans:2},
  {subject:'anh',diff:2,grade:'Trung cấp',q:'Dịch cụm từ "pay rent" sang tiếng Việt:',opts:['Mua nhà','Trả tiền thuê','Thu thuế','Đấu giá'],ans:1},
  {subject:'anh',diff:3,grade:'Nâng cao',q:'Chọn dạng đúng: "By the time we arrived, the train ___."',opts:['leaves','left','had left','has left'],ans:2},
  {subject:'anh',diff:3,grade:'Nâng cao',q:'Từ đồng nghĩa gần nhất với "abundant" là:',opts:['scarce','plentiful','tiny','fragile'],ans:1},
  {subject:'anh',diff:3,grade:'Nâng cao',q:'Chọn câu bị động đúng của "They built this bridge in 2020.":',opts:['This bridge built in 2020.','This bridge was built in 2020.','This bridge is build in 2020.','This bridge were built in 2020.'],ans:1},
  {subject:'anh',diff:3,grade:'Nâng cao',q:'Thành ngữ "break a leg" dùng để chúc ai điều gì?',opts:['Cẩn thận ngã','Chúc may mắn','Đi nhanh lên','Nghỉ ngơi đi'],ans:1},
  {subject:'anh',diff:3,grade:'Nâng cao',q:'Hoàn thành câu: "Not only ___ fluent in English, but she also speaks German."',opts:['she is','is she','does she','she does'],ans:1},

  // === 10. TIẾNG ĐỨC (16 câu: Từ vựng, Ngữ pháp, Dịch) ===
  {subject:'duc',diff:1,grade:'Cơ bản',q:'Lời chào "Guten Morgen!" trong tiếng Đức có nghĩa là gì?',opts:['Chúc ngủ ngon','Chào buổi sáng','Tạm biệt','Cảm ơn'],ans:1},
  {subject:'duc',diff:1,grade:'Cơ bản',q:'Từ "Danke schön!" dùng để nói gì?',opts:['Xin lỗi','Làm ơn','Cảm ơn nhiều','Xin chào'],ans:2},
  {subject:'duc',diff:1,grade:'Cơ bản',q:'Số đếm "drei" trong tiếng Đức là số mấy?',opts:['1','2','3','4'],ans:2},
  {subject:'duc',diff:1,grade:'Cơ bản',q:'Mạo từ xác định đúng của "Haus" (ngôi nhà, giống trung) là:',opts:['der Haus','die Haus','das Haus','den Haus'],ans:2},
  {subject:'duc',diff:1,grade:'Cơ bản',q:'Nghĩa tiếng Việt của từ "Wasser" là:',opts:['Lửa','Nước','Đất','Gió'],ans:1},
  {subject:'duc',diff:2,grade:'Trung cấp',q:'Chia động từ "sein" (to be) cho ngôi "ich": "Ich ___ Student."',opts:['bist','ist','bin','sind'],ans:2},
  {subject:'duc',diff:2,grade:'Trung cấp',q:'Dịch sang tiếng Việt: "Ich wohne in Hanoi."',opts:['Tôi làm việc ở Hà Nội.','Tôi sống ở Hà Nội.','Tôi đi đến Hà Nội.','Tôi thích Hà Nội.'],ans:1},
  {subject:'duc',diff:2,grade:'Trung cấp',q:'Từ "die Stadt" có nghĩa là gì?',opts:['Ngôi làng','Thành phố','Con đường','Ngọn núi'],ans:1},
  {subject:'duc',diff:2,grade:'Trung cấp',q:'Chọn câu hỏi đúng: "___ heißt du?" (Bạn tên là gì?)',opts:['Was','Wer','Wie','Wo'],ans:2},
  {subject:'duc',diff:2,grade:'Trung cấp',q:'Từ trái nghĩa của "groß" (lớn) là:',opts:['klein','alt','neu','gut'],ans:0},
  {subject:'duc',diff:2,grade:'Trung cấp',q:'Trong tiếng Đức, "Bahnhof" nghĩa là gì?',opts:['Sân bay','Nhà ga','Bệnh viện','Ngân hàng'],ans:1},
  {subject:'duc',diff:3,grade:'Nâng cao',q:'Chia động từ khuyết thiếu "können": "Wir ___ Deutsch sprechen."',opts:['kann','kannst','können','könnt'],ans:2},
  {subject:'duc',diff:3,grade:'Nâng cao',q:'Hoàn thành câu ở thì quá khứ Perfekt: "Gestern ___ ich ein Buch gelesen."',opts:['bin','habe','hat','seid'],ans:1},
  {subject:'duc',diff:3,grade:'Nâng cao',q:'Dịch cụm từ "Herzlichen Glückwunsch!" sang tiếng Việt:',opts:['Chúc mừng!','Xin lỗi nhé!','Hẹn gặp lại!','Chúc ngon miệng!'],ans:0},
  {subject:'duc',diff:3,grade:'Nâng cao',q:'Giới từ nào luôn đi với cách 3 (Dativ)?',opts:['für','ohne','mit','durch'],ans:2},
  {subject:'duc',diff:3,grade:'Nâng cao',q:'Trong mệnh đề phụ bắt đầu bằng "weil" (bởi vì), động từ chia đứng ở đâu?',opts:['Đầu câu','Vị trí thứ hai','Cuối mệnh đề phụ','Sau giới từ'],ans:2}
];
