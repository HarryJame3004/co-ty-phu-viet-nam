const KEY='sb_publishable_x7hq8_8kXdmnfF4yu2ma-g_pL_JG5QR';
const URLBASE='wss://wkdsnaxbtbumrgxecjzd.supabase.co/realtime/v1/websocket?apikey=';

const COLORS={
  brown:'#7c2d12',light:'#06b6d4',pink:'#ec4899',orange:'#f97316',
  red:'#ef4444',yellow:'#ffdf48',green:'#16a34a',dark:'#1d4ed8',
  station:'#1e293b',company:'#0d9488',
  taybac:'#0ea5e9',dongbac:'#10b981',dbsh:'#e11d48',bactrungbo:'#f97316',
  namtrungbo:'#f6d248',taynguyen:'#7c2d12',dongnambo:'#a855f7',taynambo:'#16a34a'
};

const REGION_NAMES={
  brown:'Khu Nam Bộ cũ',light:'Khu Gia Định',pink:'Khu Trung tâm cũ',orange:'Khu Đại lộ',
  red:'Khu Phố lớn',yellow:'Khu Thương mại',green:'Khu Đô thị',dark:'Khu Danh thắng',
  taybac:'Tây Bắc',dongbac:'Đông Bắc',dbsh:'Đồng bằng sông Hồng',bactrungbo:'Bắc Trung Bộ',
  namtrungbo:'Nam Trung Bộ',taynguyen:'Tây Nguyên',dongnambo:'Đông Nam Bộ',taynambo:'Tây Nam Bộ'
};

const SUB_FACTORS=[0.8,1.0,1.3];
const SUB_LABELS=['Vùng ven (0.8x)','Trung tâm (1.0x)','Điểm nhấn (1.3x)'];

// Bàn 72 ô chỉ giữ để khách vào được phòng cũ đang chơi.
// Each entry: [fullName, kind, price, colorGroup, shortName]
const VN63_LEGACY=[
  ['Trạm khởi hành','start',0,null,'KHỞI HÀNH'],
  ['Hòa Bình','property',120,'taybac','Hòa Bình'],
  ['Sơn La','property',110,'taybac','Sơn La'],
  ['Điện Biên','property',100,'taybac','Điện Biên'],
  ['Lai Châu','property',90,'taybac','Lai Châu'],
  ['Lào Cai','property',240,'taybac','Lào Cai'],
  ['Yên Bái','property',110,'taybac','Yên Bái'],
  ['Phú Thọ','property',150,'dongbac','Phú Thọ'],
  ['Hà Giang','property',140,'dongbac','Hà Giang'],
  ['Cơ hội','chance',0,null,'CƠ HỘI'],
  ['Tuyên Quang','property',110,'dongbac','Tuyên Quang'],
  ['Cao Bằng','property',130,'dongbac','Cao Bằng'],
  ['Bắc Kạn','property',90,'dongbac','Bắc Kạn'],
  ['Thái Nguyên','property',170,'dongbac','Thái Nguyên'],
  ['Lạng Sơn','property',150,'dongbac','Lạng Sơn'],
  ['Bắc Giang','property',160,'dongbac','Bắc Giang'],
  ['Quảng Ninh','property',320,'dongbac','Q.Ninh'],
  ['Vĩnh Phúc','property',170,'dbsh','Vĩnh Phúc'],
  ['Thăm tù','jail',0,null,'THĂM TÙ'],
  ['Hà Nội','property',400,'dbsh','Hà Nội'],
  ['Bắc Ninh','property',200,'dbsh','Bắc Ninh'],
  ['Hải Dương','property',180,'dbsh','H.Dương'],
  ['Hải Phòng','property',320,'dbsh','H.Phòng'],
  ['Hưng Yên','property',160,'dbsh','Hưng Yên'],
  ['Khí vận','luck',0,null,'KHÍ VẬN'],
  ['Thái Bình','property',150,'dbsh','Thái Bình'],
  ['Hà Nam','property',140,'dbsh','Hà Nam'],
  ['Nam Định','property',160,'dbsh','Nam Định'],
  ['Ninh Bình','property',260,'dbsh','Ninh Bình'],
  ['Thanh Hóa','property',220,'bactrungbo','Thanh Hóa'],
  ['Thuế tài sản','tax',150,null,'THUẾ 150₫'],
  ['Nghệ An','property',210,'bactrungbo','Nghệ An'],
  ['Hà Tĩnh','property',140,'bactrungbo','Hà Tĩnh'],
  ['Quảng Bình','property',200,'bactrungbo','Q.Bình'],
  ['Quảng Trị','property',130,'bactrungbo','Q.Trị'],
  ['Thừa Thiên Huế','property',300,'bactrungbo','TT.Huế'],
  ['Kỳ nghỉ','vacation',0,null,'KỲ NGHỈ'],
  ['Đà Nẵng','property',360,'namtrungbo','Đà Nẵng'],
  ['Quảng Nam','property',260,'namtrungbo','Q.Nam'],
  ['Quảng Ngãi','property',150,'namtrungbo','Q.Ngãi'],
  ['Bình Định','property',200,'namtrungbo','B.Định'],
  ['Phú Yên','property',180,'namtrungbo','Phú Yên'],
  ['Khánh Hòa','property',340,'namtrungbo','Khánh Hòa'],
  ['Ninh Thuận','property',150,'namtrungbo','N.Thuận'],
  ['Bình Thuận','property',210,'namtrungbo','B.Thuận'],
  ['Nhân phẩm','nhanpham',0,null,'NHÂN PHẨM'],
  ['Kon Tum','property',110,'taynguyen','Kon Tum'],
  ['Gia Lai','property',140,'taynguyen','Gia Lai'],
  ['Đắk Lắk','property',190,'taynguyen','Đắk Lắk'],
  ['Đắk Nông','property',100,'taynguyen','Đắk Nông'],
  ['Lâm Đồng','property',300,'taynguyen','Lâm Đồng'],
  ['Bình Phước','property',140,'dongnambo','B.Phước'],
  ['Tây Ninh','property',180,'dongnambo','Tây Ninh'],
  ['Bình Dương','property',240,'dongnambo','B.Dương'],
  ['Vô tù','gotojail',0,null,'VÔ TÙ'],
  ['Đồng Nai','property',240,'dongnambo','Đồng Nai'],
  ['Bà Rịa - Vũng Tàu','property',260,'dongnambo','BR-VT'],
  ['TP. Hồ Chí Minh','property',420,'dongnambo','TP.HCM'],
  ['Long An','property',170,'taynambo','Long An'],
  ['Tiền Giang','property',160,'taynambo','T.Giang'],
  ['Bến Tre','property',150,'taynambo','Bến Tre'],
  ['Trà Vinh','property',120,'taynambo','Trà Vinh'],
  ['Vĩnh Long','property',140,'taynambo','Vĩnh Long'],
  ['Du lịch','travel',0,null,'DU LỊCH'],
  ['Đồng Tháp','property',150,'taynambo','Đ.Tháp'],
  ['An Giang','property',180,'taynambo','An Giang'],
  ['Kiên Giang','property',300,'taynambo','K.Giang'],
  ['Cần Thơ','property',280,'taynambo','Cần Thơ'],
  ['Hậu Giang','property',110,'taynambo','H.Giang'],
  ['Sóc Trăng','property',130,'taynambo','Sóc Trăng'],
  ['Bạc Liêu','property',130,'taynambo','Bạc Liêu'],
  ['Cà Mau','property',170,'taynambo','Cà Mau']
];

// Hai ô mới mỗi cạnh giữ các góc và đủ 63 ô tỉnh thành.
const EXTRA_TILES_BEFORE=new Map([
  [4,'luck'],[15,'chance'],[19,'chance'],[32,'luck'],
  [39,'lottery'],[51,'chance'],[59,'luck'],[68,'luck']
]);
const NEW_SPECIALS={
  chance:['Cơ hội','chance',0,null,'CƠ HỘI'],
  luck:['Khí vận','luck',0,null,'KHÍ VẬN'],
  lottery:['Cửa hàng vé số','lottery',0,null,'VÉ SỐ']
};
let propertyRank=0;
const VN63_PROGRESSIVE=VN63_LEGACY.flatMap((tile,index)=>{
  const extra=EXTRA_TILES_BEFORE.get(index);
  const price=tile[1]==='property'?90+5*Math.round(52*(propertyRank++/62)**1.2):tile[2];
  const next=[tile[0],tile[1],price,tile[3],tile[4]];
  return extra?[NEW_SPECIALS[extra],next]:[next];
});

// Giá game (triệu đồng) theo vị trí trên bàn và sức hút địa phương.
// Tham chiếu thị trường chỉ để đặt tương quan; xem LAND-PRICE-NOTES.md.
const MARKET_CENTERS=[
  490,440,425,380,600,490,540,525,505,540,490,665,630,660,950,
  720,1400,840,755,1030,715,695,680,720,850,
  740,760,670,760,725,910,
  1160,960,740,920,840,1100,760,940,
  770,805,860,810,1060,
  890,900,1070,1110,1250,1550,
  875,860,815,790,845,895,930,1080,1010,840,865,880,850
];
const MARKET_EXAMPLES={
  'Hòa Bình':[310,490,690],'Lào Cai':[350,600,900],
  'Hà Nội':[500,1400,2100],'Hải Phòng':[520,1030,1560],
  'Đà Nẵng':[480,1160,1720],'TP. Hồ Chí Minh':[550,1550,2300],
  'Cần Thơ':[490,1010,1490],'Cà Mau':[430,850,1160]
};
let marketRank=0;
const MARKET_EXTRA_TILES=new Map([[13,'chance'],[30,'lottery'],[47,'luck'],[73,'lottery']]);
const VN63_MARKET_V3=VN63_PROGRESSIVE.flatMap((tile,index)=>{
  const kind=MARKET_EXTRA_TILES.get(index);
  const before=kind?[NEW_SPECIALS[kind]]:[];
  if(tile[1]!=='property')return [...before,tile];
  const center=MARKET_CENTERS[marketRank++];
  const round10=n=>Math.round(n/10)*10;
  const quoted=MARKET_EXAMPLES[tile[0]]||[round10(center*(center>=900?.56:.62)),center,round10(center*(center>=900?1.48:1.39))];
  return [...before,[tile[0],tile[1],quoted[1],tile[3],tile[4],quoted]];
});

// Hai đô thị biểu tượng đối xứng qua tâm. Trạm là điểm xuất phát/về đích.
const VN63_DATA=(()=>{
  const board=VN63_MARKET_V3.slice();
  for(const [name,dest,price] of [
    ['Hà Nội',39,[1050,3200,5200]],
    ['TP. Hồ Chí Minh',81,[1200,3500,5800]]
  ]){
    const from=board.findIndex(t=>t[0]===name);
    const tile=board[from];
    board[from]=board[dest];
    board[dest]=[tile[0],tile[1],price[1],tile[3],tile[4],price];
  }
  return board;
})();

// 34 đơn vị cấp tỉnh theo Quyết định 19/2025/QĐ-TTg; giá nội bộ (triệu ₫ game).
// 4 cạnh x 13 ô. Hà Nội (22) đối xứng TP.HCM (48).
const VN34_DATA=(()=>{
  const old=name=>VN63_DATA.find(tile=>tile[0]===name);
  const place=(name,center,prior=name)=>{
    const [,kind,,region,label]=old(prior);
    const round5=n=>Math.round(n/5)*5;
    const prices=name==='Hà Nội'?[205,320,420]:name==='TP. Hồ Chí Minh'?[220,340,450]:[round5(center*.67),center,round5(center*1.38)];
    return [name,kind,prices[1],region,name==='Huế'?'Huế':label,prices];
  };
  const C=NEW_SPECIALS.chance,L=NEW_SPECIALS.luck,T=NEW_SPECIALS.lottery;
  return [
    old('Trạm khởi hành'),place('Lai Châu',85),place('Điện Biên',95),place('Sơn La',105),C,place('Lào Cai',155),place('Tuyên Quang',110),place('Cao Bằng',100),L,place('Lạng Sơn',125),place('Thái Nguyên',145),['Thuế tài sản','tax',65,null,'THUẾ'],T,
    old('Thăm tù'),place('Phú Thọ',140),place('Bắc Ninh',175),L,place('Hưng Yên',155),place('Hải Phòng',220),place('Quảng Ninh',205),C,place('Ninh Bình',175),place('Hà Nội',320),place('Thanh Hóa',150),L,place('Nghệ An',150),
    old('Kỳ nghỉ'),place('Hà Tĩnh',115),place('Quảng Trị',120),place('Huế',180,'Thừa Thiên Huế'),L,place('Đà Nẵng',240),place('Quảng Ngãi',130),old('Du lịch'),place('Gia Lai',135),place('Đắk Lắk',155),T,place('Khánh Hòa',215),old('Nhân phẩm'),
    old('Vô tù'),place('Lâm Đồng',190),place('Đồng Nai',195),C,place('Tây Ninh',150),place('Đồng Tháp',130),place('Vĩnh Long',135),T,place('Cần Thơ',190),place('TP. Hồ Chí Minh',340),place('An Giang',160),C,place('Cà Mau',125)
  ];
})();
const VN34_AREAS={
  'Tuyên Quang':['Tân Trào','Khu trung tâm Tuyên Quang','Cao nguyên đá Đồng Văn'],
  'Lào Cai':['Mù Cang Chải','Khu trung tâm Lào Cai','Sa Pa – Fansipan'],
  'Thái Nguyên':['Hồ Ba Bể','Khu trung tâm Thái Nguyên','Đồi chè Tân Cương'],
  'Phú Thọ':['Thung lũng Mai Châu','Khu trung tâm Việt Trì','Đền Hùng'],
  'Bắc Ninh':['Tây Yên Tử','Khu trung tâm Bắc Ninh','Làng quan họ Lim'],
  'Hưng Yên':['Biển Cồn Vành','Khu trung tâm Hưng Yên','Phố Hiến'],
  'Ninh Bình':['Biển Thịnh Long','Khu trung tâm Hoa Lư','Tràng An – Tam Cốc'],
  'Quảng Trị':['Thành cổ Quảng Trị','Khu trung tâm Đồng Hới','Phong Nha – Kẻ Bàng'],
  'Huế':['Phá Tam Giang','Lăng Tự Đức','Kinh thành Huế'],
  'Đà Nẵng':['Thánh địa Mỹ Sơn','Cầu Rồng','Phố cổ Hội An'],
  'Quảng Ngãi':['Măng Đen','Khu trung tâm Quảng Ngãi','Đảo Lý Sơn'],
  'Gia Lai':['Biển Hồ T’Nưng','Khu trung tâm Pleiku','Kỳ Co – Eo Gió'],
  'Đắk Lắk':['Hồ Lắk','Khu trung tâm Buôn Ma Thuột','Gành Đá Đĩa'],
  'Khánh Hòa':['Vịnh Vĩnh Hy','Cam Ranh','Biển Nha Trang'],
  'Lâm Đồng':['Hồ Tà Đùng','Khu trung tâm Đà Lạt','Mũi Né'],
  'Đồng Nai':['Bù Gia Mập','Khu trung tâm Biên Hòa','Vườn quốc gia Cát Tiên'],
  'Tây Ninh':['Làng nổi Tân Lập','Khu trung tâm Tây Ninh','Núi Bà Đen'],
  'TP. Hồ Chí Minh':['Cần Giờ','Chợ Bến Thành','Côn Đảo'],
  'Đồng Tháp':['Vườn quốc gia Tràm Chim','Sa Đéc','Cù lao Thới Sơn'],
  'Vĩnh Long':['Cồn Phụng','Khu trung tâm Vĩnh Long','Chùa Âng'],
  'Cần Thơ':['Chùa Dơi','Bến Ninh Kiều','Chợ nổi Cái Răng'],
  'An Giang':['Châu Đốc – Núi Sam','Khu trung tâm Long Xuyên','Đảo Phú Quốc'],
  'Cà Mau':['U Minh','Khu trung tâm Cà Mau','Đất Mũi Cà Mau']
};

// 3 sub-areas per property: [0.8x, 1.0x, 1.3x]
const SUB_AREAS={
  // Classic 40-tile streets
  'Phú Lâm':['Vòng xoay Phú Lâm','Chợ Phú Lâm','Khu Cư xá Phú Lâm'],
  'Nhà bè Phú Xuân':['Rạch Phú Xuân','Phà Bình Khánh','Khu đô thị Nhà Bè'],
  'Thị Nghè':['Cầu Thị Nghè','Chợ Thị Nghè','Bờ kè Trường Sa'],
  'Hàng Xanh':['Ngã tư Hàng Xanh','Bến xe cũ Văn Thánh','Khu vực Bạch Đằng'],
  'Cầu Kiệu':['Rạch Nhiêu Lộc','Cầu Kiệu','Phan Xích Long'],
  'Phan Đình Phùng':['Hẻm ẩm thực','Đường Phan Đình Phùng','Ngã tư Phú Nhuận'],
  'Trịnh Minh Thế':['Bến Vân Đồn','Đường Trịnh Minh Thế','Cầu Calmette'],
  'Lý Thái Tổ':['Vòng xoay Ngã Bảy','Đường Lý Thái Tổ','Khu phố hoa'],
  'Đại lộ Hùng Vương':['Công viên Văn Lang','Đại lộ Hùng Vương','Ngã sáu An Dương Vương'],
  'Đại lộ Gia Long':['Khu phố cũ','Đại lộ Gia Long','Nhà hát Thành phố'],
  'Nguyễn Huệ':['Bến Bạch Đằng','Thương xá Tax cũ','Phố đi bộ Nguyễn Huệ'],
  'Đường Công Lý':['Rạch Bùng Binh','Đường Công Lý','Dinh Độc Lập'],
  'Đại lộ Thống Nhất':['Thảo Cầm Viên','Đại lộ Thống Nhất','Nhà thờ Đức Bà'],
  'Đại lộ Cộng Hòa':['Mũi tàu Cộng Hòa','Đường Cộng Hòa','Khu sân bay Tân Sơn Nhất'],
  'Đại lộ Hồng Thập Tự':['Hồ Con Rùa','Đại lộ Hồng Thập Tự','Công viên Tao Đàn'],
  'Hai Bà Trưng':['Chợ Tân Định','Đường Hai Bà Trưng','Nhà hát Lớn'],
  'Xa lộ Biên Hòa':['Ngã tư Thủ Đức','Xa lộ Hà Nội','Suối Tiên'],
  'Phan Thanh Giản':['Cầu Điện Biên Phủ','Đường Phan Thanh Giản','Khu Đa Kao'],
  'Lê Văn Duyệt':['Lăng Ông Bà Chiểu','Đường Lê Văn Duyệt','Chợ Bà Chiểu'],
  'Nguyễn Thái Học':['Cầu Ông Lãnh','Đường Nguyễn Thái Học','Chợ Bến Thành'],
  'Nha Trang':['Ninh Hòa','Cam Ranh','Biển Trần Phú Nha Trang'],
  'Cố đô Huế':['Phá Tam Giang','Lăng Tự Đức','Kinh thành Huế'],

  // 63 Provinces
  'Hòa Bình':['Hồ Hòa Bình','TP Hòa Bình','Thung lũng Mai Châu'],
  'Sơn La':['Thuận Châu','TP Sơn La','Cao nguyên Mộc Châu'],
  'Điện Biên':['Mường Nhé','TP Điện Biên Phủ','Đồi A1 - Mường Thanh'],
  'Lai Châu':['Phong Thổ','TP Lai Châu','Đèo Ô Quy Hồ'],
  'Lào Cai':['Bắc Hà','TP Lào Cai','Sa Pa - Fansipan'],
  'Yên Bái':['Văn Chấn','TP Yên Bái','Mù Cang Chải'],
  'Phú Thọ':['Thanh Sơn','TP Việt Trì','Khu di tích Đền Hùng'],
  'Hà Giang':['Quản Bạ','TP Hà Giang','Đồng Văn - Lũng Cú'],
  'Tuyên Quang':['Na Hang','TP Tuyên Quang','Tân Trào'],
  'Cao Bằng':['Trùng Khánh','TP Cao Bằng','Thác Bản Giốc'],
  'Bắc Kạn':['Chợ Mới','TP Bắc Kạn','Hồ Ba Bể'],
  'Thái Nguyên':['Đại Từ','TP Thái Nguyên','Đồi chè Tân Cương'],
  'Lạng Sơn':['Hữu Lũng','TP Lạng Sơn','Đỉnh Mẫu Sơn'],
  'Bắc Giang':['Lục Ngạn','TP Bắc Giang','Tây Yên Tử'],
  'Quảng Ninh':['Vân Đồn','TP Hạ Long','Vịnh Hạ Long - Bãi Cháy'],
  'Vĩnh Phúc':['Lập Thạch','TP Vĩnh Yên','Khu du lịch Tam Đảo'],
  'Hà Nội':['Ba Vì','Quận Cầu Giấy','Phố cổ Hoàn Kiếm'],
  'Bắc Ninh':['Từ Sơn','TP Bắc Ninh','Làng quan họ Lim'],
  'Hải Dương':['Chí Linh','TP Hải Dương','Côn Sơn - Kiếp Bạc'],
  'Hải Phòng':['Đồ Sơn','Trung tâm Hải Phòng','Đảo Cát Bà'],
  'Hưng Yên':['Văn Giang','TP Hưng Yên','Phố Hiến'],
  'Thái Bình':['Tiền Hải','TP Thái Bình','Biển Cồn Vành'],
  'Hà Nam':['Kim Bảng','TP Phủ Lý','Quần thể Tam Chúc'],
  'Nam Định':['Giao Thủy','TP Nam Định','Biển Thịnh Long'],
  'Ninh Bình':['Kim Sơn','TP Ninh Bình','Tràng An - Tam Cốc'],
  'Thanh Hóa':['Pù Luông','TP Thanh Hóa','Biển Sầm Sơn'],
  'Nghệ An':['Cửa Lò','TP Vinh','Làng Sen Kim Liên'],
  'Hà Tĩnh':['Hương Sơn','TP Hà Tĩnh','Biển Thiên Cầm'],
  'Quảng Bình':['Lệ Thủy','TP Đồng Hới','Phong Nha - Kẻ Bàng'],
  'Quảng Trị':['Cửa Tùng','TP Đông Hà','Thành cổ Quảng Trị'],
  'Thừa Thiên Huế':['Phá Tam Giang','Lăng Tự Đức','Kinh thành Huế'],
  'Đà Nẵng':['Hòa Vang','Bán đảo Sơn Trà','Cầu Rồng - Mỹ Khê'],
  'Quảng Nam':['Tam Kỳ','Thánh địa Mỹ Sơn','Phố cổ Hội An'],
  'Quảng Ngãi':['Đức Phổ','TP Quảng Ngãi','Đảo Lý Sơn'],
  'Bình Định':['Tây Sơn','TP Quy Nhơn','Eo Gió - Kỳ Co'],
  'Phú Yên':['Sông Cầu','TP Tuy Hòa','Gành Đá Đĩa'],
  'Khánh Hòa':['Ninh Hòa','Cam Ranh','TP Nha Trang'],
  'Ninh Thuận':['Ninh Hải','TP Phan Rang','Vịnh Vĩnh Hy'],
  'Bình Thuận':['La Gi','TP Phan Thiết','Mũi Né'],
  'Kon Tum':['Ngọc Hồi','TP Kon Tum','Măng Đen'],
  'Gia Lai':['Chư Păh','TP Pleiku','Biển Hồ T\'Nưng'],
  'Đắk Lắk':['Hồ Lắk','TP Buôn Ma Thuột','Buôn Đôn'],
  'Đắk Nông':['Đắk Mil','TP Gia Nghĩa','Hồ Tà Đùng'],
  'Lâm Đồng':['Bảo Lộc','Lạc Dương','Đà Lạt - Hồ Xuân Hương'],
  'Bình Phước':['Chơn Thành','TP Đồng Xoài','Bù Gia Mập'],
  'Tây Ninh':['Trảng Bàng','TP Tây Ninh','Núi Bà Đen'],
  'Bình Dương':['Bến Cát','TP Thủ Dầu Một','Thành phố mới'],
  'Đồng Nai':['Long Khánh','TP Biên Hòa','Rừng Cát Tiên'],
  'Bà Rịa - Vũng Tàu':['Phú Mỹ','TP Vũng Tàu','Côn Đảo'],
  'TP. Hồ Chí Minh':['Cần Giờ','TP Thủ Đức','Quận 1 - Bến Thành'],
  'Long An':['Đức Hòa','TP Tân An','Làng nổi Tân Lập'],
  'Tiền Giang':['Gò Công','TP Mỹ Tho','Cù lao Thới Sơn'],
  'Bến Tre':['Ba Tri','TP Bến Tre','Cồn Phụng'],
  'Trà Vinh':['Duyên Hải','TP Trà Vinh','Biển Ba Động'],
  'Vĩnh Long':['Bình Minh','TP Vĩnh Long','Cù lao An Bình'],
  'Đồng Tháp':['Sa Đéc','TP Cao Lãnh','Vườn quốc gia Tràm Chim'],
  'An Giang':['Tri Tôn','TP Long Xuyên','Châu Đốc - Núi Sam'],
  'Kiên Giang':['Hà Tiên','TP Rạch Giá','Đảo Phú Quốc'],
  'Cần Thơ':['Phong Điền','Quận Ninh Kiều','Chợ nổi Cái Răng'],
  'Hậu Giang':['Ngã Bảy','TP Vị Thanh','Chợ nổi Ngã Bảy'],
  'Sóc Trăng':['Vĩnh Châu','TP Sóc Trăng','Chùa Dơi'],
  'Bạc Liêu':['Giá Rai','TP Bạc Liêu','Nhà Công tử Bạc Liêu'],
  'Cà Mau':['U Minh','TP Cà Mau','Đất Mũi Cà Mau']
};

const PLACE_CAPTIONS={
  hue:'Thừa Thiên Huế — Kinh thành',
  nhatrang:'Khánh Hòa — Biển Nha Trang',
  halong:'Quảng Ninh — Vịnh Hạ Long',
  danang:'Đà Nẵng — Cầu Rồng',
  hoian:'Quảng Nam — Phố cổ Hội An',
  sapa:'Lào Cai — Ruộng bậc thang Sa Pa',
  dalat:'Lâm Đồng — Thành phố Đà Lạt',
  cantho:'Cần Thơ — Chợ nổi miền Tây',
  hanoi:'Hà Nội — Phố cổ nghìn năm',
  saigon:'TP. Hồ Chí Minh — Đô thị sôi động',
  ninhbinh:'Ninh Bình — Non nước Tràng An',
  phuquoc:'Kiên Giang — Đảo ngọc Phú Quốc'
};

function matchPlaceImageKey(name){
  let s=String(name||'').toLowerCase();
  if(s.includes('huế')||s.includes('hue'))return 'hue';
  if(s.includes('nha trang')||s.includes('khánh hòa'))return 'nhatrang';
  if(s.includes('hạ long')||s.includes('quảng ninh'))return 'halong';
  if(s.includes('đà nẵng'))return 'danang';
  if(s.includes('hội an')||s.includes('quảng nam'))return 'hoian';
  if(s.includes('sa pa')||s.includes('lào cai'))return 'sapa';
  if(s.includes('đà lạt')||s.includes('lâm đồng'))return 'dalat';
  if(s.includes('cần thơ'))return 'cantho';
  if(s.includes('hà nội'))return 'hanoi';
  if(s.includes('hồ chí minh')||s.includes('sài gòn')||s.includes('nguyễn huệ')||s.includes('cộng hòa')||s.includes('thống nhất')||s.includes('bến thành'))return 'saigon';
  if(s.includes('ninh bình'))return 'ninhbinh';
  if(s.includes('phú quốc')||s.includes('kiên giang'))return 'phuquoc';
  return null;
}

const BOARD_MODE='vn34-v5';
const VN34_PREVIOUS_PRICES_MODE='vn34-v4';
const VN34_BELL_MODE='vn34-v3';
const VN63_COLOR_MODE='vn63-v7';
const VN63_PREVIOUS_PRICES_MODE='vn63-v6';
const VN34_COLOR_MODE='vn34-v2';
const VN34_LOTS_MODE='vn34-v1';
const SET_NAMES=['Xanh dương','Xanh lá','Tím','Cam','Hồng','Đỏ','Xanh ngọc','Vàng','Chàm','Nâu','Xanh chanh'];
const SET_COLORS=['#0284c7','#15803d','#9333ea','#ea580c','#db2777','#dc2626','#0f766e','#eab308','#4338ca','#92400e','#b7f32b'];
SET_NAMES.forEach((name,i)=>{REGION_NAMES['bo'+i]=name;COLORS['bo'+i]=SET_COLORS[i];});
const VN34_COLOR_DATA=(()=>{
 const premium=new Set(['Hà Nội','TP. Hồ Chí Minh','Đà Nẵng']);
 let rank=0;
 return VN34_DATA.map(t=>{
  if(t[1]!=='property')return t;
  const group=premium.has(t[0])?10:Math.min(9,Math.floor(rank++/3));
  return [t[0],t[1],t[2],'bo'+group,t[4]];
 });
})();
const VN34_BELL_DATA=VN34_COLOR_DATA.map((t,i)=>i===50?['Rung chuông vàng','bell',0,null,'CHUÔNG VÀNG']:t);
const PREMIUM_LAND_PRICES={'Hà Nội':390,'TP. Hồ Chí Minh':410,'Đà Nẵng':320};
const VN34_CURRENT_DATA=VN34_BELL_DATA.map(t=>Object.hasOwn(PREMIUM_LAND_PRICES,t[0])
  ?[t[0],t[1],PREMIUM_LAND_PRICES[t[0]],t[3],t[4]]:t);
const VN63_COLOR_DATA=(()=>{
  const premium=new Set(['Hà Nội','TP. Hồ Chí Minh','Đà Nẵng']);
  const extras=[
    ['Bạc','#64748b'],['Bạc hà','#34d399'],['Mận','#86198f'],['Xanh trời','#38bdf8'],
    ['San hô','#fb7185'],['Ô liu','#4d7c0f'],['Tím nhạt','#a78bfa'],['Gạch nung','#9a3412'],
    ['Đỏ rượu','#9f1239'],['Xanh biển sâu','#164e63']
  ];
  extras.forEach(([name,color],i)=>{REGION_NAMES['bo'+(11+i)]=name;COLORS['bo'+(11+i)]=color;});
  const groups=Array.from({length:21},(_,i)=>i).filter(i=>i!==10);
  let rank=0,bell=false;
  return VN63_DATA.map(t=>{
    if(t[1]==='tax')return [t[0],t[1],65,null,'THUẾ'];
    if(t[1]==='chance'&&!bell){bell=true;return ['Rung chuông vàng','bell',0,null,'CHUÔNG VÀNG'];}
    if(t[1]!=='property')return t;
    const prestige=premium.has(t[0]);
    const price=prestige ? PREMIUM_LAND_PRICES[t[0]] :
      Math.round(Math.min(300,Math.max(85,t[2]*.19))/5)*5;
    return [t[0],'property',price,'bo'+(prestige?10:groups[Math.floor(rank++/3)]),t[4]];
  });
})();
// Only newly created rooms use this price schedule. Preserve earlier board IDs.
const CURRENT_PREMIUM_LAND={'TP. Hồ Chí Minh':480,'Hà Nội':455,'Đà Nẵng':410};
function balancedLandBoard(board){
  return board.map((tile,i)=>{
    if(tile[1]!=='property')return tile;
    const progress=i/(board.length-1);
    const price=CURRENT_PREMIUM_LAND[tile[0]]??Math.min(375,Math.round((tile[2]*1.15+45+50*progress)/5)*5);
    return [tile[0],tile[1],price,...tile.slice(3)];
  });
}
const VN34_REBALANCED_DATA=balancedLandBoard(VN34_CURRENT_DATA);
const VN63_REBALANCED_DATA=balancedLandBoard(VN63_COLOR_DATA);
const CURRENT_RENT_MODES=[BOARD_MODE,VN63_COLOR_MODE,VN34_PREVIOUS_PRICES_MODE,VN63_PREVIOUS_PRICES_MODE];
let selectedBoardMode=BOARD_MODE;
function usesColorSets(state=game){return !state||[...CURRENT_RENT_MODES,VN34_BELL_MODE,VN34_COLOR_MODE].includes(state.boardMode);}
function colorSetMembers(color,state=game){return activeBoard(state).flatMap((t,i)=>t[1]==='property'&&t[3]===color?[i]:[]);}
function colorSetOwned(color,pi,state=game){return colorSetMembers(color,state).filter(i=>state?.owners[i]===pi&&!state.mortgaged[i]);}

const PREVIOUS_LOTS_BOARD_MODE='vn63-v5';
const PRESTIGE_BOARD_MODE='vn63-v4';
const PREVIOUS_MARKET_BOARD_MODE='vn63-v3';
const PROGRESSIVE_BOARD_MODE='vn63-v2';
const LEGACY_BOARD_MODE='vn63';
function getActiveMode(){return 'vn63';} // Cùng luật sở hữu ba tỉnh, khác phiên bản bố cục.
function activeBoard(state=game){return state?.boardMode===LEGACY_BOARD_MODE?VN63_LEGACY:state?.boardMode===PROGRESSIVE_BOARD_MODE?VN63_PROGRESSIVE:state?.boardMode===PREVIOUS_MARKET_BOARD_MODE?VN63_MARKET_V3:[PRESTIGE_BOARD_MODE,PREVIOUS_LOTS_BOARD_MODE].includes(state?.boardMode)?VN63_DATA:state?.boardMode===VN34_LOTS_MODE?VN34_DATA:state?.boardMode===VN34_COLOR_MODE?VN34_COLOR_DATA:state?.boardMode===VN34_BELL_MODE?VN34_BELL_DATA:state?.boardMode===VN63_PREVIOUS_PRICES_MODE?VN63_COLOR_DATA:state?.boardMode===VN34_PREVIOUS_PRICES_MODE?VN34_CURRENT_DATA:state?.boardMode===VN63_COLOR_MODE?VN63_REBALANCED_DATA:VN34_REBALANCED_DATA;}
function usesMarketPrices(state=game){return !state||[...CURRENT_RENT_MODES,VN34_BELL_MODE,VN34_COLOR_MODE,VN34_LOTS_MODE,PREVIOUS_LOTS_BOARD_MODE,PRESTIGE_BOARD_MODE,PREVIOUS_MARKET_BOARD_MODE].includes(state.boardMode);}
function boardVersionKey(board){return board===VN63_LEGACY?LEGACY_BOARD_MODE:board===VN63_PROGRESSIVE?PROGRESSIVE_BOARD_MODE:board===VN63_MARKET_V3?PREVIOUS_MARKET_BOARD_MODE:board===VN63_DATA?PREVIOUS_LOTS_BOARD_MODE:board===VN34_DATA?VN34_LOTS_MODE:board===VN34_COLOR_DATA?VN34_COLOR_MODE:board===VN34_BELL_DATA?VN34_BELL_MODE:board===VN63_COLOR_DATA?VN63_PREVIOUS_PRICES_MODE:board===VN34_CURRENT_DATA?VN34_PREVIOUS_PRICES_MODE:board===VN63_REBALANCED_DATA?VN63_COLOR_MODE:BOARD_MODE;}
function boardTitle(state=game){return ([VN34_DATA,VN34_COLOR_DATA,VN34_BELL_DATA,VN34_CURRENT_DATA,VN34_REBALANCED_DATA].includes(activeBoard(state))?'34':'63')+' tỉnh, thành';}
const AREA_NAMES=['Vùng ven','Trung tâm','Điểm nhấn'];
function compatibleBoardState(state){
  return [...CURRENT_RENT_MODES,VN34_BELL_MODE,VN34_COLOR_MODE,VN34_LOTS_MODE,PREVIOUS_LOTS_BOARD_MODE,PRESTIGE_BOARD_MODE,PREVIOUS_MARKET_BOARD_MODE,PROGRESSIVE_BOARD_MODE,LEGACY_BOARD_MODE].includes(state?.boardMode)&&['owners','houses','mortgaged'].every(k=>state[k]?.length===assetSlots(state));
}
function usesLegacyMoney(state=game){return state?.boardMode===LEGACY_BOARD_MODE;}
function moneyNumber(amount,state=game){return Number(amount)*(usesLegacyMoney(state)?1:1_000_000);}
const moneyDigits=new Intl.NumberFormat('vi-VN',{maximumFractionDigits:3});
function formatMoney(amount,{compact=false,full=false,state=game}={}){
  const n=moneyNumber(amount,state);
  if(usesLegacyMoney(state)||!n||full)return moneyDigits.format(n)+'₫';
  const unit=Math.abs(n)>=1_000_000_000?1_000_000_000:1_000_000;
  const suffix=unit===1_000_000_000?'tỷ':compact?'tr':'triệu';
  return moneyDigits.format(n/unit)+(compact?'':' ')+suffix+(compact?'':' ₫');
}
function formatMoneyRange(min,max){return `${formatMoney(min)} – ${formatMoney(max)}`;}
function moneyText(text){
  return text.replace(/(\d+)–(\d+)₫|(\d+)₫/gu,(_,a,b,n)=>n===undefined?formatMoneyRange(+a,+b):formatMoney(+n));
}
function basePropertyRent(i,state=game){
  return Math.max(2,Math.round(activeBoard(state)[i][2]*(usesLegacyMoney(state)?0.10:0.09)));
}
function boardLen(state=game){
  return activeBoard(state).length;
}
function boardSpecial(kind,state=game){
  let b=activeBoard(state);
  let idx=b.findIndex(d=>d[1]===kind);
  return idx>=0?idx:0;
}
function getSubAreas(i,state=game){
  let d=activeBoard(state)[i];
  if(!d||d[1]!=='property')return null;
  let list=(activeBoard(state)===VN34_DATA?VN34_AREAS[d[0]]:null)||SUB_AREAS[d[0]];
  if(list&&list.length===3)return list;
  return [`Khu dân cư ${d[0]}`,`Trung tâm ${d[0]}`,`Điểm du lịch ${d[0]}`];
}
function subAreaFactor(i,state=game){
  let s=state&&state.subAreas?state.subAreas[i]:null;
  return s!=null&&SUB_FACTORS[s]?SUB_FACTORS[s]:1.0;
}
function tilePurchasePrice(i,subIdx=1,state=game){
  let d=activeBoard(state)[i];
  if(!d||!d[2])return 0;
  if(d[1]!=='property')return d[2];
  if(usesColorSets(state))return d[2];
  if(usesMarketPrices(state)&&d[5])return d[5][subIdx]??d[5][1];
  let f=SUB_FACTORS[subIdx]??1.0;
  return Math.max(10,Math.round((d[2]*f)/5)*5);
}

// Giá đang sở hữu bám theo khu vực đã mua, không dùng nhầm giá Trung tâm.
function landValue(i,state=game){
  const d=assetEntry(i,state);
  return usesMarketPrices(state)&&d?.[1]==='property'?tilePurchasePrice(lotProvince(i,state),assetArea(i,state),state):d?.[2]||0;
}
// New boards only: each rent tier stays unlocked once reached.
const RENT_PHASE_FACTORS=[1,2,2.5,3];
const RENT_PHASE_LABELS=['×1','×2','×2,5','×3'];
const PREMIUM_RENT_MARGINS={'TP. Hồ Chí Minh':35,'Hà Nội':30,'Đà Nẵng':25};
function usesRentPhases(state=game){return [BOARD_MODE,VN63_COLOR_MODE].includes(state?.boardMode);}
function marketRentProgress(state=game){
  if(!usesRentPhases(state))return {owned:0,total:0,phase:0};
  let owned=0,total=0;
  activeBoard(state).forEach((t,i)=>{
    if(t[1]!=='property')return;
    total++;
    if(state.owners?.[i]!=null)owned++;
  });
  // Once a majority is sold, very long games can advance even if buying slows down.
  const turnsPerSeat=(state.round||0)/Math.max(1,state.players?.length||1);
  let phase=0;
  [75,85,95].forEach((percent,index)=>{
    if(100*owned>=percent*total||(100*owned>=60*total&&turnsPerSeat>=[12,16,20][index]))phase=index+1;
  });
  const saved=Number.isInteger(state.rentPhase)&&state.rentPhase>=0&&state.rentPhase<RENT_PHASE_FACTORS.length?state.rentPhase:0;
  return {owned,total,phase:Math.max(saved,phase)};
}
function colorRentBeforeMarket(i,level,set,state){
  const tile=activeBoard(state)[i];
  const modern=CURRENT_RENT_MODES.includes(state?.boardMode);
  const hotel=usesRentPhases(state)&&Object.hasOwn(PREMIUM_RENT_MARGINS,tile?.[0])?1:.8;
  const rates=modern?[set ? .05 : .035,.07,.105,.16,.25,hotel]:[set ? .05 : .035,.065,.095,.13,.17,.23];
  return Math.max(1,Math.round(tilePurchasePrice(i,1,state)*rates[level]));
}
function highestOrdinaryRent(state){
  const board=activeBoard(state);
  let highest=0;
  board.forEach((tile,i)=>{
    const owner=state.owners?.[i];
    if(tile[1]!=='property'||Object.hasOwn(PREMIUM_RENT_MARGINS,tile[0])||owner==null||state.mortgaged?.[i]||state.players?.[owner]?.out)return;
    const level=state.houses?.[i]||0;
    const set=level===0&&colorSetOwned(tile[3],owner,state).length>=3;
    highest=Math.max(highest,colorRentBeforeMarket(i,level,set,state));
  });
  return highest;
}
function rentWithCurrentEvent(amount,kind,state=game){
  if(state?.event==='festival')amount=Math.ceil(amount*1.5);
  if(state?.event==='storm'&&kind==='property')amount=Math.ceil(amount*.5);
  if(state?.event==='traffic'&&kind==='station')amount=Math.max(0,amount-30);
  return amount;
}
function colorPropertyRentText(i,state=game){
  if(state?.mortgaged?.[i])return 'tạm ngừng';
  const tile=activeBoard(state)[i],owner=state?.owners?.[i];
  const set=owner!=null&&colorSetOwned(tile[3],owner,state).length>=3;
  let quote=quoteRent(i,1,state?.houses?.[i]||0,{set,state});
  if(usesRentPhases(state))quote=rentWithCurrentEvent(quote,tile[1],state);
  return formatMoney(quote-rocketRentReduction(i,quote,state),{state});
}
function quoteRent(i,area=1,level=0,{set=false,full=false,state=game}={}){
  if(usesColorSets(state)){
    let amount=colorRentBeforeMarket(i,level,set,state);
    if(!usesRentPhases(state))return amount;
    const name=activeBoard(state)[i]?.[0];
    if(Object.hasOwn(PREMIUM_RENT_MARGINS,name)){
      // Premium sites stay ahead of all ordinary rent currently on the board, even unbuilt.
      amount=Math.max(amount,highestOrdinaryRent(state)+PREMIUM_RENT_MARGINS[name]+level*5);
    }
    return Math.round(amount*RENT_PHASE_FACTORS[marketRentProgress(state).phase]);
  }
  if(usesLots(state))return Math.round(tilePurchasePrice(i,area,state)*[.035,.065,.095,.13,.17,.23][level]);
  const market=usesMarketPrices(state);
  const base=market?Math.min(72,Math.max(9,Math.round(tilePurchasePrice(i,area,state)*0.035))):basePropertyRent(i,state);
  const factor=market?1:(SUB_FACTORS[area]??1);
  if(!level)return Math.round(base*factor*(full?2.5:set?2:1));
  const levels=market?[0,3,5,7,10,14]:[0,5,10,15,20,30];
  return Math.round(base*levels[level]*factor*(full?1.25:1));
}
function areaTag(i,state=game){
  const area=assetArea(i,state);
  return usesLots(state)?LOT_TIER_NAMES[area]:usesMarketPrices(state)?AREA_NAMES[area]:SUB_FACTORS[area]+'x';
}

const LOT_TIER_NAMES=['Bình thường','Trung bình','Cao cấp'];
const LOT_BUILD_NAMES=['Đất trống','Nhà cấp 1','Nhà cấp 2','Nhà cấp 3','Nhà cấp 4','Khách sạn'];
function usesLots(state=game){return [VN34_LOTS_MODE,PREVIOUS_LOTS_BOARD_MODE].includes(state?.boardMode);}
function assetSlots(state=game){return boardLen(state)*(usesLots(state)?3:1);}
function lotProvince(id,state=game){
  const len=boardLen(state);
  if(!Number.isInteger(id)||id<0||id>=assetSlots(state))return -1;
  const tile=id%len;
  return id>=len&&activeBoard(state)[tile]?.[1]!=='property'?-1:tile;
}
function assetEntry(id,state=game){return activeBoard(state)[lotProvince(id,state)];}
function assetArea(id,state=game){
  if(!usesLots(state))return state?.subAreas?.[id]??1;
  return [1,0,2][Math.floor(id/boardLen(state))]??1;
}
function lotsAt(i,state=game){
  if(activeBoard(state)[i]?.[1]!=='property')return [];
  const len=boardLen(state);
  return usesLots(state)?[i+len,i,i+2*len]:[i];
}
function assetName(id,state=game){
  const d=assetEntry(id,state);
  return !d?'':d[0]+(usesLots(state)&&d[1]==='property'?' · '+LOT_TIER_NAMES[assetArea(id,state)]:'');
}
function provinceLevel(i,state=game){
  return Math.max(0,...lotsAt(i,state).map(n=>state?.houses?.[n]||0));
}
function completeProvince(i,pi,state=game){
  const ids=lotsAt(i,state);
  return usesLots(state)&&ids.length===3&&ids.every(id=>state.owners[id]===pi);
}
function provinceBuildCost(i,level,state=game){
  const ratio=[0,.18,.22,.27,.33,.45][level];
  return ratio?Math.max(5,Math.round(tilePurchasePrice(i,1,state)*ratio/5)*5):0;
}
function openLotsOn(i,state=game){return lotsAt(i,state).filter(id=>state?.owners?.[id]===null);}
function propertyArrival(pi){
  const i=game.players[pi].pos;
  const ids=lotsAt(i);
  return ids[Math.floor(Math.random()*ids.length)];
}

const colors=['🚗','⛵','🏠','🪙','👒','🐉','🚲','🛶'];
const MAX_PLAYERS=8;
const $=s=>document.querySelector(s);
const el=(tag,cls,html)=>{let x=document.createElement(tag);if(cls)x.className=cls;if(html!==undefined)x.innerHTML=html;return x};

let game=null,muted=false,audio=null,ws=null,online=false,room='',isHost=false,myId='',toastTimer=null;
let netSeq=0,connectTimer=null,joinFallbackTimer=null,helloRetryTimer=null,heartbeatTimer=null;
let isConnecting=false,joined=false,gotState=false,lastConnectIsHost=false,lastConnectCode='';
let selectedAuction=true,selectedSubPick=1,miniTimerInterval=null,hostQuizSecret=null,hostRpsSecrets=null,hostMiniTimeout=null;
let lastAutoDetailKey='',lastShownCardSeq=0,lastConfettiSeq=0;
let selectedCharId=(typeof CHARACTER_CATALOG!=='undefined'&&CHARACTER_CATALOG[0]?.id)||'bac-si-tu';
let selectedCharCat='all',charSearchQuery='';
