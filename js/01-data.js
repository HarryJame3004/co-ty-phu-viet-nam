const KEY='sb_publishable_x7hq8_8kXdmnfF4yu2ma-g_pL_JG5QR';
const URLBASE='wss://wkdsnaxbtbumrgxecjzd.supabase.co/realtime/v1/websocket?apikey=';

const COLORS={
  brown:'#7c2d12',light:'#06b6d4',pink:'#ec4899',orange:'#f97316',
  red:'#ef4444',yellow:'#facc15',green:'#16a34a',dark:'#1d4ed8',
  station:'#1e293b',company:'#0d9488',
  taybac:'#0ea5e9',dongbac:'#10b981',dbsh:'#e11d48',bactrungbo:'#f97316',
  namtrungbo:'#eab308',taynguyen:'#7c2d12',dongnambo:'#a855f7',taynambo:'#16a34a'
};

const REGION_NAMES={
  brown:'Khu Nam Bộ cũ',light:'Khu Gia Định',pink:'Khu Trung tâm cũ',orange:'Khu Đại lộ',
  red:'Khu Phố lớn',yellow:'Khu Thương mại',green:'Khu Đô thị',dark:'Khu Danh thắng',
  taybac:'Tây Bắc',dongbac:'Đông Bắc',dbsh:'Đồng bằng sông Hồng',bactrungbo:'Bắc Trung Bộ',
  namtrungbo:'Nam Trung Bộ',taynguyen:'Tây Nguyên',dongnambo:'Đông Nam Bộ',taynambo:'Tây Nam Bộ'
};

const SUB_FACTORS=[0.8,1.0,1.3];
const SUB_LABELS=['Vùng ven (0.8x)','Trung tâm (1.0x)','Điểm nhấn (1.3x)'];

// Classic 40-tile board: [name, kind, price, colorGroup]
const data=[
  ['Trạm khởi hành','start'],['Phú Lâm','property',60,'brown'],['Khí vận','luck'],['Nhà bè Phú Xuân','property',60,'brown'],
  ['Thuế lợi tức','tax',200],['Bến xe Lục Tỉnh','station',200],['Thị Nghè','property',100,'light'],['Cơ hội','chance'],
  ['Hàng Xanh','property',100,'light'],['Cầu Kiệu','property',120,'light'],['Thăm tù','jail'],['Phan Đình Phùng','property',140,'pink'],
  ['Công ty điện lực','company',150],['Trịnh Minh Thế','property',140,'pink'],['Lý Thái Tổ','property',160,'pink'],['Bến xe lam Chợ Lớn','station',200],
  ['Đại lộ Hùng Vương','property',180,'orange'],['Khí vận','luck'],['Đại lộ Gia Long','property',180,'orange'],['Nguyễn Huệ','property',200,'orange'],
  ['Công viên','free'],['Đường Công Lý','property',220,'red'],['Cơ hội','chance'],['Đại lộ Thống Nhất','property',220,'red'],
  ['Đại lộ Cộng Hòa','property',240,'red'],['Bến xe An Đông','station',200],['Đại lộ Hồng Thập Tự','property',260,'yellow'],['Hai Bà Trưng','property',260,'yellow'],
  ['Công ty thủy cục','company',150],['Xa lộ Biên Hòa','property',280,'yellow'],['Vô tù','gotojail'],['Phan Thanh Giản','property',300,'green'],
  ['Lê Văn Duyệt','property',300,'green'],['Khí vận','luck'],['Nguyễn Thái Học','property',320,'green'],['Bến xe lam Sài Gòn','station',200],
  ['Cơ hội','chance'],['Nha Trang','property',350,'dark'],['Thuế lương bổng','tax',100],['Cố đô Huế','property',400,'dark']
];

// 63 Provinces & Municipalities board (72 tiles = 63 properties + 4 corners + 2 chance + 2 luck + 1 tax)
// Each entry: [fullName, kind, price, colorGroup, shortName]
const VN63_DATA=[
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
  ['Công viên','free',0,null,'CÔNG VIÊN'],
  ['Đà Nẵng','property',360,'namtrungbo','Đà Nẵng'],
  ['Quảng Nam','property',260,'namtrungbo','Q.Nam'],
  ['Quảng Ngãi','property',150,'namtrungbo','Q.Ngãi'],
  ['Bình Định','property',200,'namtrungbo','B.Định'],
  ['Phú Yên','property',180,'namtrungbo','Phú Yên'],
  ['Khánh Hòa','property',340,'namtrungbo','Khánh Hòa'],
  ['Ninh Thuận','property',150,'namtrungbo','N.Thuận'],
  ['Bình Thuận','property',210,'namtrungbo','B.Thuận'],
  ['Cơ hội','chance',0,null,'CƠ HỘI'],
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
  ['Khí vận','luck',0,null,'KHÍ VẬN'],
  ['Đồng Tháp','property',150,'taynambo','Đ.Tháp'],
  ['An Giang','property',180,'taynambo','An Giang'],
  ['Kiên Giang','property',300,'taynambo','K.Giang'],
  ['Cần Thơ','property',280,'taynambo','Cần Thơ'],
  ['Hậu Giang','property',110,'taynambo','H.Giang'],
  ['Sóc Trăng','property',130,'taynambo','Sóc Trăng'],
  ['Bạc Liêu','property',130,'taynambo','Bạc Liêu'],
  ['Cà Mau','property',170,'taynambo','Cà Mau']
];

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

function getActiveMode(state=game){
  return (state&&state.boardMode)?state.boardMode:selectedBoardMode;
}
function activeBoard(state=game){
  return getActiveMode(state)==='vn63'?VN63_DATA:data;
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
  let list=SUB_AREAS[d[0]];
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
  let f=SUB_FACTORS[subIdx]??1.0;
  return Math.max(10,Math.round((d[2]*f)/5)*5);
}

const colors=['🚗','⛵','🏠','🪙','👒','🐉','🚲','🛶'];
const MAX_PLAYERS=8;
const $=s=>document.querySelector(s);
const el=(tag,cls,html)=>{let x=document.createElement(tag);if(cls)x.className=cls;if(html!==undefined)x.innerHTML=html;return x};

let game=null,muted=false,audio=null,ws=null,online=false,room='',isHost=false,myId='',toastTimer=null;
let netSeq=0,connectTimer=null,joinFallbackTimer=null,helloRetryTimer=null,heartbeatTimer=null;
let isConnecting=false,joined=false,gotState=false,lastConnectIsHost=false,lastConnectCode='';
let selectedBoardMode='classic',selectedSubPick=1,miniTimerInterval=null,hostQuizSecret=null,hostRpsSecrets=null,hostMiniTimeout=null;
let lastAutoDetailKey='',lastShownCardSeq=0,lastConfettiSeq=0,tetMusicOn=false,tetMusicTimer=null,tetMusicStep=0;
let selectedCharId=(typeof CHARACTER_CATALOG!=='undefined'&&CHARACTER_CATALOG[0]?.id)||'bac-si-tu';
let selectedCharCat='all',charSearchQuery='';
