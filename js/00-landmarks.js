// Verified Wikimedia Commons photos; see LANDMARK-PHOTO-CREDITS.md.
const LANDMARK_PHOTOS = {
  "Hòa Bình": {
    "name": "Mai Châu nhìn từ cột cờ",
    "image": "landmarks/hoa-binh.webp",
    "source": "https://commons.wikimedia.org/wiki/File:View_from_Mai_Chau_Flag_Tower.jpg",
    "author": "VN.NguyenDucDuy",
    "license": "CC BY-SA 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0",
    "spriteIndex": 0
  },
  "Sơn La": {
    "name": "Chè Mộc Châu",
    "image": "landmarks/son-la.webp",
    "source": "https://commons.wikimedia.org/wiki/File:Chemocchau.jpg",
    "author": "ePi.Longo",
    "license": "CC BY-SA 2.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/2.0",
    "spriteIndex": 1
  },
  "Điện Biên": {
    "name": "Di tích Đồi A1",
    "image": "landmarks/dien-bien.webp",
    "source": "https://commons.wikimedia.org/wiki/File:Binhvam24.jpg",
    "author": "Thái Nhi at vi.wikipedia",
    "license": "Public domain",
    "licenseUrl": "https://commons.wikimedia.org/wiki/File:Binhvam24.jpg#Licensing",
    "spriteIndex": 2
  },
  "Lai Châu": {
    "name": "Đèo Ô Quy Hồ",
    "image": "landmarks/lai-chau.webp",
    "source": "https://commons.wikimedia.org/wiki/File:O_Quy_Ho_pass.jpg",
    "author": "Kiếm Anh",
    "license": "CC BY-SA 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0",
    "spriteIndex": 3
  },
  "Lào Cai": {
    "name": "Dãy Hoàng Liên Sơn nhìn về Fansipan",
    "image": "landmarks/lao-cai.webp",
    "source": "https://commons.wikimedia.org/wiki/File:Fansipan-vietnam.jpg",
    "author": "Hadzunghiep",
    "license": "CC BY-SA 3.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/3.0",
    "spriteIndex": 4,
    "secondary": {
      "name": "Đỉnh Fansipan",
      "image": "landmarks/lao-cai-secondary.webp",
      "source": "https://commons.wikimedia.org/wiki/File:Summit_of_Fansipan.jpg",
      "author": "Christophe95",
      "license": "CC BY-SA 4.0",
      "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0"
    }
  },
  "Yên Bái": {
    "name": "Ruộng bậc thang Mù Cang Chải",
    "image": "landmarks/yen-bai.webp",
    "source": "https://commons.wikimedia.org/wiki/File:Rice_terraces_of_Lim_Mong_valley_seen_from_a_paraglider,_Mu_Cang_Chai.jpg",
    "author": "Mebayluon Paragliding",
    "license": "CC BY-SA 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0",
    "spriteIndex": 5
  },
  "Phú Thọ": {
    "name": "Đền Hùng",
    "image": "landmarks/phu-tho.webp",
    "source": "https://commons.wikimedia.org/wiki/File:C%E1%BB%95ng_%C4%91%E1%BB%81n_H%C3%B9ng_(Ph%C3%BA_Th%E1%BB%8D).jpg",
    "author": "Bùi Thụy Đào Nguyên",
    "license": "CC BY-SA 3.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/3.0",
    "spriteIndex": 6
  },
  "Hà Giang": {
    "name": "Cột cờ Lũng Cú",
    "image": "landmarks/ha-giang.webp",
    "source": "https://commons.wikimedia.org/wiki/File:Lung_Cu_Flag_Tower.jpg",
    "author": "Zennysmile",
    "license": "CC BY-SA 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0",
    "spriteIndex": 7,
    "secondary": {
      "name": "Đèo Mã Pí Lèng",
      "image": "landmarks/ha-giang-secondary.webp",
      "source": "https://commons.wikimedia.org/wiki/File:M%C3%A3_P%C3%AD_L%C3%A8ng_Pass,_Vietnam.jpg",
      "author": "Hoach Le Dinh",
      "license": "CC0",
      "licenseUrl": "https://creativecommons.org/publicdomain/zero/1.0/"
    }
  },
  "Tuyên Quang": {
    "name": "Tân Trào",
    "image": "landmarks/tuyen-quang.webp",
    "source": "https://commons.wikimedia.org/wiki/File:%C4%90%C3%ACnh_T%C3%A2n_Tr%C3%A0o.jpg",
    "author": "Bùi Thụy Đào Nguyên",
    "license": "CC BY-SA 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0",
    "spriteIndex": 8
  },
  "Cao Bằng": {
    "name": "Thác Bản Giốc",
    "image": "landmarks/cao-bang.webp",
    "source": "https://commons.wikimedia.org/wiki/File:Ban_Gioc_Waterfalls_I.jpg",
    "author": "Ekrem Canli",
    "license": "CC BY-SA 3.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/3.0",
    "spriteIndex": 9
  },
  "Bắc Kạn": {
    "name": "Hồ Ba Bể",
    "image": "landmarks/bac-kan.webp",
    "source": "https://commons.wikimedia.org/wiki/File:Babenp_2007_01_3.jpg",
    "author": "Rolf Müller ( User:Rolfmueller )",
    "license": "CC BY-SA 3.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/3.0/",
    "spriteIndex": 10
  },
  "Thái Nguyên": {
    "name": "Hồ Núi Cốc",
    "image": "landmarks/thai-nguyen.webp",
    "source": "https://commons.wikimedia.org/wiki/File:H%E1%BB%93_N%C3%BAi_C%E1%BB%91c.JPG",
    "author": "Nguyễn Thanh Quang",
    "license": "CC BY-SA 3.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/3.0",
    "spriteIndex": 11
  },
  "Lạng Sơn": {
    "name": "Núi Mẫu Sơn",
    "image": "landmarks/lang-son.webp",
    "source": "https://commons.wikimedia.org/wiki/File:Mau_Son.JPG",
    "author": "Viethavvh at vi.wikipedia",
    "license": "Public domain",
    "licenseUrl": "https://commons.wikimedia.org/wiki/File:Mau_Son.JPG#Licensing",
    "spriteIndex": 12
  },
  "Bắc Giang": {
    "name": "Chùa Vĩnh Nghiêm (Bắc Giang)",
    "image": "landmarks/bac-giang.webp",
    "source": "https://commons.wikimedia.org/wiki/File:C%E1%BB%95ng_ch%C3%B9a_V%C4%A9nh_Nghi%C3%AAm.jpg",
    "author": "Bùi Thụy Đào Nguyên",
    "license": "CC BY-SA 3.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/3.0",
    "spriteIndex": 13
  },
  "Quảng Ninh": {
    "name": "Vịnh Hạ Long",
    "image": "landmarks/quang-ninh.webp",
    "source": "https://commons.wikimedia.org/wiki/File:Ha_Long_Bay,_Vietnam.jpg",
    "author": "Vyacheslav Argenberg",
    "license": "CC BY 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by/4.0",
    "spriteIndex": 14,
    "secondary": {
      "name": "Vịnh Hạ Long",
      "image": "landmarks/quang-ninh-secondary.webp",
      "source": "https://commons.wikimedia.org/wiki/File:Ha_Long_Bay_in_2019.jpg",
      "author": "Taewangkorea",
      "license": "CC BY-SA 4.0",
      "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0"
    }
  },
  "Vĩnh Phúc": {
    "name": "Tam Đảo",
    "image": "landmarks/vinh-phuc.webp",
    "source": "https://commons.wikimedia.org/wiki/File:Phong_c%E1%BA%A3nh_Tam_%C4%90%E1%BA%A3o.jpg",
    "author": "Bùi Thụy Đào Nguyên",
    "license": "CC BY-SA 3.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/3.0",
    "spriteIndex": 15
  },
  "Hà Nội": {
    "name": "Hồ Hoàn Kiếm",
    "image": "landmarks/ha-noi.webp",
    "source": "https://commons.wikimedia.org/wiki/File:Hoan_Kiem_Lake_photo.jpg",
    "author": "Tranhuutukkt",
    "license": "CC BY-SA 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0",
    "spriteIndex": 16,
    "secondary": {
      "name": "Làng cổ Đường Lâm",
      "image": "landmarks/ha-noi-secondary.webp",
      "source": "https://commons.wikimedia.org/wiki/File:%C4%90%C6%B0%E1%BB%9Dng_L%C3%A2m.jpg",
      "author": "Bem photography:",
      "license": "CC BY 2.0",
      "licenseUrl": "https://creativecommons.org/licenses/by/2.0"
    }
  },
  "Bắc Ninh": {
    "name": "Chùa Bút Tháp",
    "image": "landmarks/bac-ninh.webp",
    "source": "https://commons.wikimedia.org/wiki/File:Ch%C3%B9a_B%C3%BAt_Th%C3%A1p.jpg",
    "author": "Jean-Pierre Dalbéra",
    "license": "CC BY 2.0",
    "licenseUrl": "https://creativecommons.org/licenses/by/2.0",
    "spriteIndex": 17
  },
  "Hải Dương": {
    "name": "Côn Sơn – Kiếp Bạc",
    "image": "landmarks/hai-duong.webp",
    "source": "https://commons.wikimedia.org/wiki/File:Con_Son_Kiep_Bac_Haiduong.jpg",
    "author": "haiduongtours",
    "license": "CC BY-SA 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0",
    "spriteIndex": 18
  },
  "Hải Phòng": {
    "name": "Quần đảo Cát Bà",
    "image": "landmarks/hai-phong.webp",
    "source": "https://commons.wikimedia.org/wiki/File:Islands_southeast_of_Cat_Ba_Island_in_Vietnam,_20240131_1402_4656.jpg",
    "author": "Jakub Hałun",
    "license": "CC BY 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by/4.0",
    "spriteIndex": 19
  },
  "Hưng Yên": {
    "name": "Văn miếu Xích Đằng",
    "image": "landmarks/hung-yen.webp",
    "source": "https://commons.wikimedia.org/wiki/File:V%C4%83n_mi%E1%BA%BFu_X%C3%ADch_%C4%90%E1%BA%B1ng_01.JPG",
    "author": "Nguyễn Thanh Quang",
    "license": "CC BY-SA 3.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/3.0/",
    "spriteIndex": 20
  },
  "Thái Bình": {
    "name": "Chùa Keo",
    "image": "landmarks/thai-binh.webp",
    "source": "https://commons.wikimedia.org/wiki/File:ChuaKeo.jpg",
    "author": "Casablanca1911",
    "license": "CC BY 3.0",
    "licenseUrl": "https://creativecommons.org/licenses/by/3.0",
    "spriteIndex": 21
  },
  "Hà Nam": {
    "name": "Hồ Tam Chúc",
    "image": "landmarks/ha-nam.webp",
    "source": "https://commons.wikimedia.org/wiki/File:H%E1%BB%93_Tam_Ch%C3%BAc.jpg",
    "author": "Hoangvantoanajc",
    "license": "CC0",
    "licenseUrl": "https://creativecommons.org/publicdomain/zero/1.0/",
    "spriteIndex": 22
  },
  "Nam Định": {
    "name": "Lễ hội Phủ Dầy",
    "image": "landmarks/nam-dinh.webp",
    "source": "https://commons.wikimedia.org/wiki/File:L%E1%BB%85_h%E1%BB%99i_Ph%E1%BB%A7_D%E1%BA%A7y.jpg",
    "author": "Vũ Tiến Lâm",
    "license": "CC BY-SA 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0",
    "spriteIndex": 23
  },
  "Ninh Bình": {
    "name": "Tràng An",
    "image": "landmarks/ninh-binh.webp",
    "source": "https://commons.wikimedia.org/wiki/File:Trang_An_Landscape_Complex,_Ninh_Binh_Province,_Vietnam,_20240202_1429_5277.jpg",
    "author": "Jakub Hałun",
    "license": "CC BY 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by/4.0",
    "spriteIndex": 24,
    "secondary": {
      "name": "Tam Cốc",
      "image": "landmarks/ninh-binh-secondary.webp",
      "source": "https://commons.wikimedia.org/wiki/File:TamCoc-BichDong.jpg",
      "author": "Minh Phượng ( Neweco )",
      "license": "CC BY-SA 3.0",
      "licenseUrl": "https://creativecommons.org/licenses/by-sa/3.0/"
    }
  },
  "Thanh Hóa": {
    "name": "Thành nhà Hồ",
    "image": "landmarks/thanh-hoa.webp",
    "source": "https://commons.wikimedia.org/wiki/File:Ho_dynasty%27s_citadel,_Vietnam.jpg",
    "author": "Loi Nguyen Duc",
    "license": "CC BY 2.0",
    "licenseUrl": "https://creativecommons.org/licenses/by/2.0",
    "spriteIndex": 25
  },
  "Nghệ An": {
    "name": "Khu di tích Kim Liên",
    "image": "landmarks/nghe-an.webp",
    "source": "https://commons.wikimedia.org/wiki/File:Kim_Lien_Monuments_Park.JPG",
    "author": "Liftold at Vietnamese Wikipedia",
    "license": "CC BY-SA 3.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/3.0",
    "spriteIndex": 26
  },
  "Hà Tĩnh": {
    "name": "Chùa Hương Tích (Hà Tĩnh)",
    "image": "landmarks/ha-tinh.webp",
    "source": "https://commons.wikimedia.org/wiki/File:Ch%C3%B9a_H%C6%B0%C6%A1ng_T%C3%ADch,_H%C3%A0_T%C4%A9nh.JPG",
    "author": "Dongson.vmvn ( thảo luận )",
    "license": "CC BY-SA 3.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/3.0",
    "spriteIndex": 27
  },
  "Quảng Bình": {
    "name": "Cửa động Phong Nha",
    "image": "landmarks/quang-binh.webp",
    "source": "https://commons.wikimedia.org/wiki/File:Phong_Nha_cave_entrance.jpg",
    "author": "[Tycho] talk , http://shansov.net",
    "license": "CC BY-SA 3.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/3.0",
    "spriteIndex": 28,
    "secondary": {
      "name": "Hang Sơn Đoòng",
      "image": "landmarks/quang-binh-secondary.webp",
      "source": "https://commons.wikimedia.org/wiki/File:Son_Doong_Cave_DB_(3).jpg",
      "author": "Dave Bunnell",
      "license": "CC BY-SA 4.0",
      "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0"
    }
  },
  "Quảng Trị": {
    "name": "Cầu Hiền Lương",
    "image": "landmarks/quang-tri.webp",
    "source": "https://commons.wikimedia.org/wiki/File:C%E1%BA%A7u_Hi%E1%BB%81n_L%C6%B0%C6%A1ng,_Qu%E1%BA%A3ng_Tr%E1%BB%8B.jpeg",
    "author": "Linhcandng ( thảo luận )",
    "license": "CC BY-SA 3.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/3.0",
    "spriteIndex": 29
  },
  "Thừa Thiên Huế": {
    "name": "Đại Nội Huế",
    "image": "landmarks/thua-thien-hue.webp",
    "source": "https://commons.wikimedia.org/wiki/File:%C4%90%E1%BA%A1i_N%E1%BB%99i,_Hu%E1%BA%BF.jpg",
    "author": "Gurval Le Bouter",
    "license": "CC BY 2.0",
    "licenseUrl": "https://creativecommons.org/licenses/by/2.0",
    "spriteIndex": 30,
    "secondary": {
      "name": "Lăng Minh Mạng",
      "image": "landmarks/thua-thien-hue-secondary.webp",
      "source": "https://commons.wikimedia.org/wiki/File:Hue_Vietnam_Tomb-of-Emperor-Minh-Mang-01.jpg",
      "author": "CEphoto, Uwe Aranas",
      "license": "CC BY-SA 3.0",
      "licenseUrl": "https://creativecommons.org/licenses/by-sa/3.0"
    }
  },
  "Đà Nẵng": {
    "name": "Ngũ Hành Sơn",
    "image": "landmarks/da-nang.webp",
    "source": "https://commons.wikimedia.org/wiki/File:Thuy_Son_Mtn_with_Pagoda.JPG",
    "author": "Dragfyre",
    "license": "CC BY-SA 3.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/3.0",
    "spriteIndex": 31
  },
  "Quảng Nam": {
    "name": "Phố cổ Hội An",
    "image": "landmarks/quang-nam.webp",
    "source": "https://commons.wikimedia.org/wiki/File:Ph%E1%BB%91_c%E1%BB%95_H%E1%BB%99i_An.jpg",
    "author": "Hcxtd",
    "license": "CC BY-SA 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0",
    "spriteIndex": 32,
    "secondary": {
      "name": "Thánh địa Mỹ Sơn",
      "image": "landmarks/quang-nam-secondary.webp",
      "source": "https://commons.wikimedia.org/wiki/File:M%E1%BB%B9_S%C6%A1n_Vietnam_Temple.jpg",
      "author": "Andre Hospers",
      "license": "CC BY 4.0",
      "licenseUrl": "https://creativecommons.org/licenses/by/4.0"
    }
  },
  "Quảng Ngãi": {
    "name": "Đảo Lý Sơn",
    "image": "landmarks/quang-ngai.webp",
    "source": "https://commons.wikimedia.org/wiki/File:Ly_Son2.jpg",
    "author": "BertholdD",
    "license": "CC BY-SA 3.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/3.0",
    "spriteIndex": 33
  },
  "Bình Định": {
    "name": "Tháp Bánh Ít",
    "image": "landmarks/binh-dinh.webp",
    "source": "https://commons.wikimedia.org/wiki/File:0040323_Thap_Banh_It_complex,_Nhon_Hoa,_Binh_Dinh_Vietnam_132.jpg",
    "author": "Ms Sarah Welch",
    "license": "CC0",
    "licenseUrl": "https://creativecommons.org/publicdomain/zero/1.0/",
    "spriteIndex": 34
  },
  "Phú Yên": {
    "name": "Gành Đá Đĩa",
    "image": "landmarks/phu-yen.webp",
    "source": "https://commons.wikimedia.org/wiki/File:G%C3%A0nh_%C4%90%C3%A1_%C4%90%C4%A9a_-_Ph%C3%BA_Y%C3%AAn.jpg",
    "author": "Đông Hồ",
    "license": "CC BY-SA 2.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/2.0",
    "spriteIndex": 35
  },
  "Khánh Hòa": {
    "name": "Tháp Bà Ponagar",
    "image": "landmarks/khanh-hoa.webp",
    "source": "https://commons.wikimedia.org/wiki/File:Th%C3%A1p_b%C3%A0_Ponagar.JPG",
    "author": "Nguyễn Đông Sơn at Vietnamese Wikipedia",
    "license": "CC BY-SA 3.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/3.0",
    "spriteIndex": 36,
    "secondary": {
      "name": "Vịnh Nha Trang",
      "image": "landmarks/khanh-hoa-secondary.webp",
      "source": "https://commons.wikimedia.org/wiki/File:Nha_Trang_Bay_and_Vinwonders._Nha_Trang,_Vietnam._June_2025.jpg",
      "author": "Rayrayokocha",
      "license": "CC BY 4.0",
      "licenseUrl": "https://creativecommons.org/licenses/by/4.0"
    }
  },
  "Ninh Thuận": {
    "name": "Vịnh Vĩnh Hy",
    "image": "landmarks/ninh-thuan.webp",
    "source": "https://commons.wikimedia.org/wiki/File:Vinh_hy_bay.jpg",
    "author": "Karel Bilek",
    "license": "CC BY-SA 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0",
    "spriteIndex": 37
  },
  "Bình Thuận": {
    "name": "Mũi Né",
    "image": "landmarks/binh-thuan.webp",
    "source": "https://commons.wikimedia.org/wiki/File:M%C5%A9i_N%C3%A9.jpg",
    "author": "Takeshi aka. Momotaro from Tokyo, Japan",
    "license": "CC BY 2.0",
    "licenseUrl": "https://creativecommons.org/licenses/by/2.0",
    "spriteIndex": 38
  },
  "Kon Tum": {
    "name": "Nhà thờ Gỗ Kon Tum",
    "image": "landmarks/kon-tum.webp",
    "source": "https://commons.wikimedia.org/wiki/File:Nh%C3%A0_th%E1%BB%9D_g%E1%BB%97_Kon_Tum.jpg",
    "author": "Bùi Thụy Đào Nguyên",
    "license": "CC BY-SA 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0",
    "spriteIndex": 39
  },
  "Gia Lai": {
    "name": "Biển Hồ (hồ T’Nưng)",
    "image": "landmarks/gia-lai.webp",
    "source": "https://commons.wikimedia.org/wiki/File:Ho_T%27Nung_(2).jpg",
    "author": "Phó Nháy ( talk )",
    "license": "CC BY-SA 3.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/3.0",
    "spriteIndex": 40
  },
  "Đắk Lắk": {
    "name": "Hồ Lắk",
    "image": "landmarks/dak-lak.webp",
    "source": "https://commons.wikimedia.org/wiki/File:Lak_Lake.jpg",
    "author": "Nguyễn Đông Sơn at Vietnamese Wikipedia",
    "license": "CC BY-SA 3.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/3.0",
    "spriteIndex": 41
  },
  "Đắk Nông": {
    "name": "Thác Đray Sáp",
    "image": "landmarks/dak-nong.webp",
    "source": "https://commons.wikimedia.org/wiki/File:Draysap02.JPG",
    "author": "Dotuanhungdaklak at Vietnamese Wikipedia",
    "license": "CC BY-SA 3.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/3.0",
    "spriteIndex": 42,
    "secondary": {
      "name": "Phong cảnh Đắk R'Lấp",
      "image": "landmarks/dak-nong-secondary.webp",
      "source": "https://commons.wikimedia.org/wiki/File:%C4%90%C4%83k_R%27L%E1%BA%A5p.jpg",
      "author": "[Tycho] talk , http://shansov.net",
      "license": "CC BY-SA 3.0",
      "licenseUrl": "https://creativecommons.org/licenses/by-sa/3.0"
    }
  },
  "Lâm Đồng": {
    "name": "Đà Lạt",
    "image": "landmarks/lam-dong.webp",
    "source": "https://commons.wikimedia.org/wiki/File:Da_Lat_-_Viet_Nam.jpg",
    "author": "Tuong Lam Photos",
    "license": "CC BY-SA 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0",
    "spriteIndex": 43,
    "secondary": {
      "name": "Hồ Tuyền Lâm",
      "image": "landmarks/lam-dong-secondary.webp",
      "source": "https://commons.wikimedia.org/wiki/File:Ho_Tuyen_Lam.jpg",
      "author": "Mai Trung Dung",
      "license": "Public domain",
      "licenseUrl": "https://commons.wikimedia.org/wiki/File:Ho_Tuyen_Lam.jpg#Licensing"
    }
  },
  "Bình Phước": {
    "name": "Vườn quốc gia Bù Gia Mập",
    "image": "landmarks/binh-phuoc.webp",
    "source": "https://commons.wikimedia.org/wiki/File:B%C3%B9_Gia_M%E1%BA%ADp,_Binh_Phuoc_province,_Vietnam.jpg",
    "author": "TuanUt",
    "license": "CC BY-SA 3.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/3.0",
    "spriteIndex": 44
  },
  "Tây Ninh": {
    "name": "Núi Bà Đen",
    "image": "landmarks/tay-ninh.webp",
    "source": "https://commons.wikimedia.org/wiki/File:Qu%E1%BA%A7n_th%E1%BB%83_ch%C3%B9a_Th%C6%B0%E1%BB%A3ng_%E1%BB%9F_n%C3%BAi_B%C3%A0_%C4%90en.png",
    "author": "Trung Quân",
    "license": "CC BY 2.0",
    "licenseUrl": "https://creativecommons.org/licenses/by/2.0",
    "spriteIndex": 45
  },
  "Bình Dương": {
    "name": "Tượng Phật nằm, chùa Hội Khánh",
    "image": "landmarks/binh-duong.webp",
    "source": "https://commons.wikimedia.org/wiki/File:Reclining_Buddha_at_Hoi_Khanh_Temple.png",
    "author": "ePi.Longgo",
    "license": "CC BY-SA 2.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/2.0",
    "spriteIndex": 46
  },
  "Đồng Nai": {
    "name": "Vườn quốc gia Cát Tiên",
    "image": "landmarks/dong-nai.webp",
    "source": "https://commons.wikimedia.org/wiki/File:Cat_Tien_National_Park,_Vietnam.jpg",
    "author": "Vyacheslav Argenberg",
    "license": "CC BY 2.0",
    "licenseUrl": "https://creativecommons.org/licenses/by/2.0",
    "spriteIndex": 47
  },
  "Bà Rịa - Vũng Tàu": {
    "name": "Tượng Chúa Kitô Vũng Tàu",
    "image": "landmarks/ba-ria-vung-tau.webp",
    "source": "https://commons.wikimedia.org/wiki/File:Statue_of_Jesus_in_Vung_Tau.jpg",
    "author": "Chris Phan from Eugene, Oregon, United States",
    "license": "CC BY-SA 2.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/2.0",
    "spriteIndex": 48
  },
  "TP. Hồ Chí Minh": {
    "name": "Bưu điện Trung tâm Sài Gòn",
    "image": "landmarks/tp-ho-chi-minh.webp",
    "source": "https://commons.wikimedia.org/wiki/File:Saigon_Central_Post_Office_2025.jpg",
    "author": "David Stanley",
    "license": "CC BY 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by/4.0",
    "spriteIndex": 49,
    "secondary": {
      "name": "Địa đạo Củ Chi",
      "image": "landmarks/tp-ho-chi-minh-secondary.webp",
      "source": "https://commons.wikimedia.org/wiki/File:%C4%90%E1%BB%8Ba_%C4%91%E1%BA%A1o_C%E1%BB%A7_Chi.jpg",
      "author": "Lưu Ly ( thảo luận )",
      "license": "Public domain",
      "licenseUrl": "https://commons.wikimedia.org/wiki/File:%C4%90%E1%BB%8Ba_%C4%91%E1%BA%A1o_C%E1%BB%A7_Chi.jpg#Licensing"
    }
  },
  "Long An": {
    "name": "Làng nổi Tân Lập",
    "image": "landmarks/long-an.webp",
    "source": "https://commons.wikimedia.org/wiki/File:L%C3%A0ng_n%E1%BB%95i_T%C3%A2n_L%E1%BA%ADp.jpg",
    "author": "1814lbt",
    "license": "CC BY-SA 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0",
    "spriteIndex": 50
  },
  "Tiền Giang": {
    "name": "Chùa Vĩnh Tràng",
    "image": "landmarks/tien-giang.webp",
    "source": "https://commons.wikimedia.org/wiki/File:Ch%C3%B9a_V%C4%A9nh_Tr%C3%A0ng.jpg",
    "author": "Terry Tran from Ho Chi Minh, Vietnam",
    "license": "CC BY 2.0",
    "licenseUrl": "https://creativecommons.org/licenses/by/2.0",
    "spriteIndex": 51
  },
  "Bến Tre": {
    "name": "Cồn Phụng",
    "image": "landmarks/ben-tre.webp",
    "source": "https://commons.wikimedia.org/wiki/File:C%E1%BB%93n_Ph%E1%BB%A5ng.jpg",
    "author": "Bùi Thụy Đào Nguyên",
    "license": "CC BY-SA 3.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/3.0",
    "spriteIndex": 52
  },
  "Trà Vinh": {
    "name": "Chùa Âng",
    "image": "landmarks/tra-vinh.webp",
    "source": "https://commons.wikimedia.org/wiki/File:Ch%C3%ADnh_%C4%91i%E1%BB%87n_ch%C3%B9a_%C3%82ng.jpg",
    "author": "Bùi Thụy Đào Nguyên",
    "license": "CC BY-SA 3.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/3.0",
    "spriteIndex": 53
  },
  "Vĩnh Long": {
    "name": "Chùa Tiên Châu, cù lao An Bình",
    "image": "landmarks/vinh-long.webp",
    "source": "https://commons.wikimedia.org/wiki/File:B%C3%AAn_h%C3%B4ng_ch%C3%B9a_Ti%C3%AAn_Ch%C3%A2u.jpg",
    "author": "Bùi Thụy Đào Nguyên",
    "license": "CC BY-SA 3.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/3.0",
    "spriteIndex": 54
  },
  "Đồng Tháp": {
    "name": "Vườn quốc gia Tràm Chim",
    "image": "landmarks/dong-thap.webp",
    "source": "https://commons.wikimedia.org/wiki/File:V%C6%B0%E1%BB%9Dn_Qu%E1%BB%91c_Gia_Tr%C3%A0m_Chim,_Ph%C3%BA_Hi%E1%BB%87p,Tam_Nong,_%C4%90%E1%BB%93ng_th%C3%A1p,_Vietnam_-_panoramio.jpg",
    "author": "trungydang",
    "license": "CC BY 3.0",
    "licenseUrl": "https://creativecommons.org/licenses/by/3.0",
    "spriteIndex": 55
  },
  "An Giang": {
    "name": "Rừng tràm Trà Sư",
    "image": "landmarks/an-giang.webp",
    "source": "https://commons.wikimedia.org/wiki/File:R%E1%BB%ABng_tr%C3%A0m_Tr%C3%A0_S%C6%B0.jpg",
    "author": "Bùi Thụy Đào Nguyên",
    "license": "CC BY-SA 3.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/3.0",
    "spriteIndex": 56,
    "secondary": {
      "name": "Núi Sam",
      "image": "landmarks/an-giang-secondary.webp",
      "source": "https://commons.wikimedia.org/wiki/File:Mountain_Nui_Sam,_Chau_Doc.jpg",
      "author": "DXLINH",
      "license": "CC BY-SA 3.0",
      "licenseUrl": "https://creativecommons.org/licenses/by-sa/3.0"
    }
  },
  "Kiên Giang": {
    "name": "Đảo Phú Quốc",
    "image": "landmarks/kien-giang.webp",
    "source": "https://commons.wikimedia.org/wiki/File:Phu_Quoc.jpg",
    "author": "The exiler",
    "license": "CC0",
    "licenseUrl": "https://creativecommons.org/publicdomain/zero/1.0/",
    "spriteIndex": 57,
    "secondary": {
      "name": "Quần đảo Nam Du",
      "image": "landmarks/kien-giang-secondary.webp",
      "source": "https://commons.wikimedia.org/wiki/File:Duong_ven_nui_Dao_Nam_du,_xa_An_S%C6%A1n,huyen_Ki%C3%AAn_H%E1%BA%A3i,_t%E1%BB%89nh_Ki%C3%AAn_Giang,_Vi%E1%BB%87t_Nam,_02-07-2016-Dyt_-_panoramio.jpg",
      "author": "trungydang",
      "license": "CC BY 3.0",
      "licenseUrl": "https://creativecommons.org/licenses/by/3.0"
    }
  },
  "Cần Thơ": {
    "name": "Chợ nổi Cái Răng",
    "image": "landmarks/can-tho.webp",
    "source": "https://commons.wikimedia.org/wiki/File:Chi%E1%BB%81u_%E1%BB%9F_ch%E1%BB%A3_n%E1%BB%95i_C%C3%A1i_R%C4%83ng.jpg",
    "author": "Bùi Thụy Đào Nguyên",
    "license": "CC BY-SA 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0",
    "spriteIndex": 58,
    "secondary": {
      "name": "Nhà cổ Bình Thủy",
      "image": "landmarks/can-tho-secondary.webp",
      "source": "https://commons.wikimedia.org/wiki/File:Nh%C3%A0_c%E1%BB%95_B%C3%ACnh_Th%E1%BB%A7y.jpg",
      "author": "Thuydaonguyen",
      "license": "CC BY 3.0",
      "licenseUrl": "https://creativecommons.org/licenses/by/3.0"
    }
  },
  "Hậu Giang": {
    "name": "Khu bảo tồn Lung Ngọc Hoàng",
    "image": "landmarks/hau-giang.webp",
    "source": "https://commons.wikimedia.org/wiki/File:Lung_Ngoc_Hoang_Trees.jpg",
    "author": "Kantcer",
    "license": "CC BY-SA 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0",
    "spriteIndex": 59
  },
  "Sóc Trăng": {
    "name": "Chùa Dơi",
    "image": "landmarks/soc-trang.webp",
    "source": "https://commons.wikimedia.org/wiki/File:Ch%C3%B9a_Mahat%C3%BAp_2.JPG",
    "author": "Nguyễn Thanh Quang",
    "license": "Public domain",
    "licenseUrl": "https://commons.wikimedia.org/wiki/File:Ch%C3%B9a_Mahat%C3%BAp_2.JPG#Licensing",
    "spriteIndex": 60
  },
  "Bạc Liêu": {
    "name": "Nhà Công tử Bạc Liêu",
    "image": "landmarks/bac-lieu.webp",
    "source": "https://commons.wikimedia.org/wiki/File:Ksctbl.jpg",
    "author": "Bùi Thụy Đào Nguyên",
    "license": "CC BY-SA 3.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/3.0",
    "spriteIndex": 61
  },
  "Cà Mau": {
    "name": "Mốc Mũi Cà Mau",
    "image": "landmarks/ca-mau.webp",
    "source": "https://commons.wikimedia.org/wiki/File:M%C5%A9iC%C3%A0Mau.jpg",
    "author": "HaMinh1997 at Vietnamese Wikipedia",
    "license": "CC BY-SA 3.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/3.0",
    "spriteIndex": 62
  }
};
