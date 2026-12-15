// Existing credited landmark photos. Each correct name comes from LANDMARK_PHOTOS.
const QUIZ_PHOTO_ROWS=[
 ['Hà Nội','Hồ Ba Bể','Hồ Núi Cốc','Hồ Tam Chúc'],
 ['Quảng Ninh','Vịnh Vĩnh Hy','Quần đảo Cát Bà','Đảo Phú Quốc'],
 ['Cao Bằng','Thác Đray Sáp','Gành Đá Đĩa','Cửa động Phong Nha'],
 ['Yên Bái','Chè Mộc Châu','Mai Châu','Tam Đảo'],
 ['Hà Giang','Đèo Ô Quy Hồ','Di tích Đồi A1','Cầu Hiền Lương'],
 ['Phú Thọ','Chùa Bút Tháp','Chùa Dơi','Chùa Keo'],
 ['Bắc Kạn','Hồ Tam Chúc','Hồ Núi Cốc','Hồ Lắk'],
 ['Lào Cai','Núi Mẫu Sơn','Núi Bà Đen','Ngũ Hành Sơn'],
 ['Hải Phòng','Vịnh Hạ Long','Đảo Lý Sơn','Đảo Phú Quốc'],
 ['Ninh Bình','Cửa động Phong Nha','Vịnh Hạ Long','Vịnh Vĩnh Hy'],
 ['Thanh Hóa','Đại Nội Huế','Tháp Bánh Ít','Tháp Bà Ponagar'],
 ['Quảng Bình','Gành Đá Đĩa','Thác Đray Sáp','Tràng An'],
 ['Quảng Trị','Chợ nổi Cái Răng','Văn miếu Xích Đằng','Côn Sơn – Kiếp Bạc'],
 ['Thừa Thiên Huế','Thành nhà Hồ','Đền Hùng','Nhà Công tử Bạc Liêu'],
 ['Đà Nẵng','Núi Bà Đen','Núi Mẫu Sơn','Đèo Ô Quy Hồ'],
 ['Quảng Nam','Đà Lạt','Tam Đảo','Cồn Phụng'],
 ['Quảng Ngãi','Đảo Phú Quốc','Quần đảo Cát Bà','Gành Đá Đĩa'],
 ['Bình Định','Tháp Bà Ponagar','Đại Nội Huế','Thành nhà Hồ'],
 ['Phú Yên','Vịnh Vĩnh Hy','Mũi Né','Cửa động Phong Nha'],
 ['Khánh Hòa','Tháp Bánh Ít','Chùa Dơi','Chùa Vĩnh Tràng'],
 ['Ninh Thuận','Vịnh Hạ Long','Mũi Né','Quần đảo Cát Bà'],
 ['Bình Thuận','Gành Đá Đĩa','Đảo Lý Sơn','Vịnh Vĩnh Hy'],
 ['Kon Tum','Bưu điện Trung tâm Sài Gòn','Nhà Công tử Bạc Liêu','Chùa Dơi'],
 ['Gia Lai','Hồ Lắk','Hồ Ba Bể','Hồ Núi Cốc'],
 ['Đắk Lắk','Hồ Hoàn Kiếm','Hồ Núi Cốc','Biển Hồ (hồ T’Nưng)'],
 ['Lâm Đồng','Tam Đảo','Mũi Né','Phố cổ Hội An'],
 ['Tây Ninh','Ngũ Hành Sơn','Núi Mẫu Sơn','Tam Đảo'],
 ['Bà Rịa - Vũng Tàu','Cột cờ Lũng Cú','Mốc Mũi Cà Mau','Tượng Phật nằm ở chùa Hội Khánh'],
 ['TP. Hồ Chí Minh','Nhà Công tử Bạc Liêu','Nhà thờ Gỗ Kon Tum','Văn miếu Xích Đằng'],
 ['Cần Thơ','Cồn Phụng','Làng nổi Tân Lập','Cù lao An Bình'],
 ['Kiên Giang','Đảo Lý Sơn','Quần đảo Cát Bà','Vịnh Vĩnh Hy'],
 ['Cà Mau','Cột cờ Lũng Cú','Di tích Đồi A1','Cầu Hiền Lương'],
];
function quizPhotoQuestion([photoKey,...other]){
 const photo=LANDMARK_PHOTOS[photoKey];
 if(!photo)return null;
 const opts=shuffleBell([photo.name,...other]);
 return {key:'photo:'+photoKey,photoKey,subject:'dia',diff:2,grade:'Nhìn ảnh',q:'Địa danh nào xuất hiện trong ảnh?',opts,ans:opts.indexOf(photo.name)};
}
function quizPhotoHtml(key,reveal=false){
 if(typeof key!=='string'||!Object.hasOwn(LANDMARK_PHOTOS,key))return '';
 const p=LANDMARK_PHOTOS[key],src=landmarkImageUrl(p.image);
 if(!src)return '';
 return `<figure class="quiz-photo"><img src="${esc(src)}" alt="${reveal?esc(p.name):'Ảnh địa danh Việt Nam để đoán'}">${reveal?`<figcaption>${renderLandmarkCredits(p)}</figcaption>`:''}</figure>`;
}
