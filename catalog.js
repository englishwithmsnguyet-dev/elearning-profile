/**
 * ============================================================================
 * E-LEARNING PROFILE - ENGLISH WITH MISS NGUYET
 * Danh mục chuẩn 30 website kỹ năng, cấu hình lớp B1/B2 & thông điệp học tập
 * ============================================================================
 */
window.ELEARNING_CONFIG = {
  API_URL: 'https://script.google.com/macros/s/AKfycbyV8efK2p2EuHl24OVW3njDJfAl12OOsArvvxgXVX0du1aM1_EbmtkUrkac9d9uZLmL/exec',
  TEACHER_KEY: 'PTMN_VSTEP_2026',
  PORTAL_URL: 'https://englishwithmsnguyet-dev.github.io/elearning-profile/',
  CLASSES_APP_URL: 'https://englishwithmsnguyet-dev.github.io/classmanagement/',
  FACEBOOK_URL: 'https://www.facebook.com/nguyetpham28',
  SSO_STORAGE_KEY: 'vstep_elearning_sso_v1',
  TEACHER_SESSION_KEY: 'vstep_elearning_teacher_v1'
};

window.CLASS_META = {
  CB210: { code: 'CB210', level: 'B1', active: true,  schedule: 'Khóa B1' },
  CB211: { code: 'CB211', level: 'B1', active: true,  schedule: 'Khóa B1' },
  CB213: { code: 'CB213', level: 'B1', active: true,  schedule: 'Khóa B1' },
  CB219: { code: 'CB219', level: 'B1', active: true,  schedule: 'Tối 2-4-6 • 20h15 - 21h45' },
  CB220: { code: 'CB220', level: 'B1', active: true,  schedule: 'Tối 2-4-6 • 18h30 - 20h00' },
  B212:  { code: 'B212',  level: 'B2',    active: true,  schedule: 'Tối 3-5-7 • Khóa B2' },
  ONB103:{ code: 'ONB103',level: 'B1',    active: true,  schedule: 'Khóa B1 Online' },
  TOEIC: { code: 'TOEIC', level: 'TOEIC', active: true,  schedule: 'Khóa TOEIC' }
};

window.DEFAULT_ROSTERS = {
  CB219: [
    'Lưu Thị Vân Anh', 'Nguyễn Tuấn Anh', 'Trần Thị Huỳnh Duy', 'Duy Thị Quỳnh Hân',
    'Trần Thị Xuân Hoa', 'Nguyễn Phạm Khang', 'Đặng Văn Khánh', 'Chim Nhật Luân',
    'Nguyễn Chí Thiện',
    'Thị Thu Trinh', 'Nguyễn Thị Mỹ Xuyên', 'Nguyễn Như Ý'
  ],
  CB220: [
    'Lý Quốc Dũng', 'Phan Minh Khôi', 'Huỳnh Văn My', 'Mai Thúy Ngân',
    'Võ Huỳnh Thảo Nguyên', 'Đặng Dũ Nguyên', 'Nguyễn Gia Nguyễn', 'Trương Thị Thảo Như',
    'Huỳnh Nhật Phát', 'Nguyễn Huỳnh Thanh Sơn', 'Thái Nhựt Thịnh', 'Trần Nguyễn Huỳnh Trâm',
    'Nguyễn Thị Tường Vi', 'Lê Tường Vy'
  ],
  B212: [
    'Nguyễn Duy Hồng Anh', 'Nguyễn Ngọc Minh Anh', 'Nguyễn Lê Mỹ Hân', 'Nguyễn Hồng Minh Huy',
    'Nguyễn Quốc Khải', 'Đoàn Nguyễn Đình Khang', 'Lê Nguyễn Gia Khánh', 'Nguyễn Hữu Khánh', 'Hồ Thị Ngọc Lan',
    'Trần Thị Hồng Lỉnh', 'Võ Thị Triệu Minh', 'Hứa Đình Nghi', 'Võ Thị Bảo Ngọc',
    'Lê Tiến Phát', 'Trần Hoàng Thông', 'Nguyễn Kim Tiền', 'Lê Thị Bảo Trân', 'Võ Thị Diễm Trinh',
    'Nguyễn Tiến Trung', 'Đặng Nguyễn Khánh Uyên', 'Nguyễn Thị Chúc Yến'
  ],
  CB210: [
    'Nguyễn Võ Thành Đạt', 'Nguyễn Cao Kỳ Duyên', 'Đào Ngọc Hân',
    'Trần Văn Hữu', 'Trần Văn Kim Khoa', 'Nguyễn Thanh Nâng', 'Huỳnh Kỳ Nguyên',
    'Võ Thị Kim Nguyên', 'Võ Hùng Sanh', 'Tiền Thị Thanh Thảo',
    'Đặng Thị Kim Thoa', 'Trần Thị Tiên Tiên', 'Lê Kim Tuyền'
  ],
  CB211: [
    'Lê Thành Nghiệp', 'Lê Khánh Lâm', 'Huỳnh Thị Ngọc Thắm',
    'Mai Trần Xuân Mai', 'Lê Thị Uyển Nhi', 'Nguyễn Thụy Thanh Trúc'
  ],
  CB213: [
    'Trần Minh Tuệ Mẩn', 'Phạm Nguyễn Tâm Như', 'Phạm Nhựt Tiến'
  ],
  ONB103: [
    'Nguyễn Thị Duy', 'Phạm Trần Mỹ Hân', 'Trịnh Thị Thu Hiền', 'Nguyễn Hoàng Kha',
    'Lê Huỳnh Diễm My', 'Nguyễn Thị Ngọc Mỹ', 'Huỳnh Thị Kim Ngân',
    'Trần Thị Kim Ngân', 'Nguyễn Thị Tiểu Phụng', 'Trần Yến Phụng',
    'Trần Phạm Phương Uyên', 'Trần Ngô Mỹ Vy'
  ],
  TOEIC: [
    'Nguyễn Hoàng Caty', 'Lương Thị Yến Nhi', 'Phạm Thị Hồng Phấn', 'Phạm Thị Thu Trang'
  ]
};

window.SKILL_GROUPS = [
  { id: 'all',        label: 'Tất cả kỹ năng',       short: 'Tất cả',   icon: 'fa-solid fa-layer-group',      color: '#4338ca' },
  { id: 'speaking',   label: 'Speaking (Nói)',        short: 'Speaking', icon: 'fa-solid fa-microphone-lines', color: '#e11d48' },
  { id: 'writing',    label: 'Writing (Viết)',        short: 'Writing',  icon: 'fa-solid fa-pen-nib',          color: '#7c3aed' },
  { id: 'listening',  label: 'Listening (Nghe)',      short: 'Listening',icon: 'fa-solid fa-headphones',       color: '#0284c7' },
  { id: 'reading',    label: 'Reading (Đọc)',         short: 'Reading',  icon: 'fa-solid fa-book-open-reader', color: '#059669' },
  { id: 'foundation', label: 'Nền tảng (Ngữ âm)',     short: 'Ngữ âm',   icon: 'fa-solid fa-spell-check',      color: '#d97706' },
  { id: 'mocktest',   label: 'Thi thử (Mock Tests)',  short: 'Thi thử',  icon: 'fa-solid fa-trophy',           color: '#b45309' }
];

/**
 * Toàn bộ 30 trang web GitHub Pages của English with Miss Nguyet
 * level:
 *   - 'B1'   : Chỉ dành cho học viên lớp B1 (bị khóa với lớp B2)
 *   - 'B2'   : Chỉ dành cho học viên lớp B2 (bị khóa với lớp B1)
 *   - 'BOTH' : Kỹ năng chung dành cho cả B1 và B2
 */
window.LEARNING_CATALOG = [
  // ===================== SPEAKING (8) =====================
  {
    id: 'gettingtoknoweachother',
    siteName: 'SPEAKING LESSON 01',
    title: 'NHẬP MÔN – LÀM QUEN & GIỚI THIỆU',
    subtitle: 'Tập giới thiệu bản thân, sở thích và bắt chuyện tự nhiên ngay từ buổi đầu.',
    skill: 'speaking',
    level: 'BOTH',
    url: 'https://englishwithmsnguyet-dev.github.io/gettingtoknoweachother-/',
    tags: ['speaking', 'giao tiep', 'gioi thieu', 'b1', 'b2', 'co ban'],
    storageKeys: []
  },
  {
    id: 'vstepspeakingpart1b1',
    siteName: 'SPEAKING PART 1 B1',
    title: 'SPEAKING PART 01 – SOCIAL INTERACTION',
    subtitle: 'Bỏ túi công thức trả lời nhanh, từ vựng dễ dùng và câu mẫu tự nhiên cho mọi chủ đề quen thuộc.',
    skill: 'speaking',
    level: 'B1',
    url: 'https://englishwithmsnguyet-dev.github.io/vstepspeakingpart1b1/',
    tags: ['speaking', 'part 1', 'b1', 'social interaction', 'noi'],
    storageKeys: []
  },
  {
    id: 'speakingpart2b1',
    siteName: 'SPEAKING PART 2 B1',
    title: 'SPEAKING PART 02 – SOLUTION DISCUSSION',
    subtitle: 'Biết cách chọn ý, so sánh 3 phương án rõ ràng rồi bấm ghi âm luyện nói ngay trên trang.',
    skill: 'speaking',
    level: 'B1',
    url: 'https://englishwithmsnguyet-dev.github.io/vstepspeakingpart2b1/',
    tags: ['speaking', 'part 2', 'b1', 'solution discussion', 'tinh huong'],
    storageKeys: ['pair:vstep_sp2_name|vstep_sp2_class']
  },
  {
    id: 'speakingpart3b1',
    siteName: 'SPEAKING PART 3 B1',
    title: 'SPEAKING PART 03 – TOPIC DEVELOPMENT',
    subtitle: 'Học cách triển khai ý mạch lạc theo sơ đồ tư duy để không bao giờ bị bí câu trả lời.',
    skill: 'speaking',
    level: 'B1',
    url: 'https://englishwithmsnguyet-dev.github.io/vstepspeakingpart3b1/',
    tags: ['speaking', 'part 3', 'b1', 'topic development', 'mindmap'],
    storageKeys: ['pair:vstep_student_name|vstep_student_class']
  },
  {
    id: 'vstepspeakingpart1b2',
    siteName: 'SPEAKING PART 1 B2',
    title: 'SPEAKING PART 01 – SOCIAL INTERACTION',
    subtitle: 'Luyện bật câu tự nhiên với từ vựng nâng cao và nghe mẫu từng chủ đề để ghi điểm mượt mà hơn.',
    skill: 'speaking',
    level: 'B2',
    url: 'https://englishwithmsnguyet-dev.github.io/vstepspeakingpart1b2/',
    tags: ['speaking', 'part 1', 'b2', 'collocations', 'noi'],
    storageKeys: []
  },
  {
    id: 'speakingpart2b2',
    siteName: 'SPEAKING PART 2 B2',
    title: 'SPEAKING PART 02 – SOLUTION DISCUSSION',
    subtitle: 'Rèn cách lập luận thuyết phục khi chọn phương án, kèm ghi âm để tự nghe lại và sửa ngay.',
    skill: 'speaking',
    level: 'B2',
    url: 'https://englishwithmsnguyet-dev.github.io/vstepspeakingpart2b2/',
    tags: ['speaking', 'part 2', 'b2', 'solution discussion'],
    storageKeys: ['pair:vstep_sp2_b2_name|vstep_sp2_b2_class']
  },
  {
    id: 'speakingpart3b2',
    siteName: 'SPEAKING PART 3 B2',
    title: 'SPEAKING PART 03 – TOPIC DEVELOPMENT',
    subtitle: 'Mở rộng ý sâu hơn và xử lý trơn tru câu hỏi xoáy phía sau để bứt lên band B2.',
    skill: 'speaking',
    level: 'B2',
    url: 'https://englishwithmsnguyet-dev.github.io/vstepspeakingpart3b2/',
    tags: ['speaking', 'part 3', 'b2', 'topic development', 'follow up'],
    storageKeys: ['pair:vstep_sp3_b2_name|vstep_sp3_b2_class']
  },

  // ===================== WRITING (12 + 1 mock) =====================
  {
    id: 'vstepbasicwriting',
    siteName: 'BASIC WRITING B1',
    title: 'VSTEP WRITING – KIẾN THỨC VIẾT CÂU CƠ BẢN',
    subtitle: 'Học từ gốc cách ghép một câu tiếng Anh đúng và gọn: chủ ngữ, động từ, giới từ, từ nối...',
    skill: 'writing',
    level: 'BOTH',
    url: 'https://englishwithmsnguyet-dev.github.io/vstepbasicwriting/',
    tags: ['writing', 'basic', 'cau co ban', 'ngu phap', 'b1', 'b2'],
    storageKeys: ['pair:studentName|studentClass', 'json:studentInfo']
  },
  {
    id: 'sentencewritingpractice',
    siteName: 'LUYEN VIET CAU B1-B2',
    title: 'PHÒNG LUYỆN VIẾT CÂU B1 – B2',
    subtitle: 'Tự tay viết từng câu theo chủ đề để quen diễn đạt trước khi bắt đầu viết cả bài thư hay luận.',
    skill: 'writing',
    level: 'BOTH',
    url: 'https://englishwithmsnguyet-dev.github.io/sentencewritingpractice/',
    tags: ['writing', 'viet cau', 'phong luyen viet cau', 'sentence', 'b1', 'b2'],
    storageKeys: ['json:miss_nguyet_sentence_prefs_v2']
  },
  {
    id: 'vstepwritingtask1b1',
    siteName: 'ON TAP THU B1',
    title: 'PHÒNG ÔN TẬP THƯ B1',
    subtitle: 'Nắm sẵn bố cục thư trang trọng và thân mật, kèm mẫu câu dễ áp dụng vào nhiều đề khác nhau.',
    skill: 'writing',
    level: 'B1',
    url: 'https://englishwithmsnguyet-dev.github.io/vstepwritingtask1b1/',
    tags: ['writing', 'task 1', 'viet thu', 'letter', 'email', 'b1', 'on tap'],
    storageKeys: ['pair:vstep_student_name|vstep_student_class']
  },
  {
    id: 'vstepwritingtask1practice-b1',
    siteName: 'VIET THU PRACTICE B1',
    title: 'PHÒNG VIẾT THƯ B1',
    subtitle: 'Vào đề luyện viết thư trực tiếp, có đếm chữ sẵn và tự động lưu lại bài của bạn.',
    skill: 'writing',
    level: 'B1',
    url: 'https://englishwithmsnguyet-dev.github.io/vstepwritingtask1practice-b1/',
    tags: ['writing', 'task 1', 'practice', 'thuc hanh', 'viet thu', 'b1'],
    storageKeys: ['json:letter_student_profile']
  },
  {
    id: 'vstepwritingtask2b1',
    siteName: 'ON TAP LUAN B1',
    title: 'PHÒNG ÔN TẬP LUẬN B1',
    subtitle: 'Hiểu rõ 4 dạng bài luận hay gặp cùng khung viết gọn gàng, dễ nhớ để tự tin vào phòng thi.',
    skill: 'writing',
    level: 'B1',
    url: 'https://englishwithmsnguyet-dev.github.io/vstepwritingtask2b1/',
    tags: ['writing', 'task 2', 'essay', 'viet luan', 'b1', 'on tap'],
    storageKeys: ['json:vstep_student_info']
  },
  {
    id: 'vstepwritingpractice-b1',
    siteName: 'VIET LUAN PRACTICE B1',
    title: 'PHÒNG VIẾT LUẬN B1',
    subtitle: 'Thực hành viết trọn một bài luận hoàn chỉnh theo gợi ý dàn ý và nộp thẳng về hồ sơ.',
    skill: 'writing',
    level: 'B1',
    url: 'https://englishwithmsnguyet-dev.github.io/vstepwritingpractice-b1/',
    tags: ['writing', 'task 2', 'essay', 'practice', 'thuc hanh', 'b1'],
    storageKeys: []
  },
  {
    id: 'vstepwritingtask1b2',
    siteName: 'ON TAP THU B2',
    title: 'PHÒNG ÔN TẬP THƯ B2',
    subtitle: 'Kho thư mẫu tự nhiên cùng những cách diễn đạt ăn điểm để bài viết nghe chuyên nghiệp hơn.',
    skill: 'writing',
    level: 'B2',
    url: 'https://englishwithmsnguyet-dev.github.io/vstepwritingtask1b2/',
    tags: ['writing', 'task 1', 'viet thu', 'letter', 'b2', 'on tap'],
    storageKeys: ['json:vstep_b2_student_info', 'pair:vstep_student_name|vstep_student_class']
  },
  {
    id: 'vstepwritingtask1practice-b2',
    siteName: 'VIET THU PRACTICE B2',
    title: 'PHÒNG VIẾT THƯ B2',
    subtitle: 'Luyện viết thư theo đề thực tế, tự động kiểm tra từ vựng và gửi bài cho cô xem ngay.',
    skill: 'writing',
    level: 'B2',
    url: 'https://englishwithmsnguyet-dev.github.io/vstepwritingtask1practice-b2/',
    tags: ['writing', 'task 1', 'practice', 'viet thu', 'b2'],
    storageKeys: ['json:letter_student_profile']
  },
  {
    id: 'vstepwritingtask2b2',
    siteName: 'ON TAP LUAN B2',
    title: 'PHÒNG ÔN TẬP LUẬN B2',
    subtitle: 'Gom trọn cách lập luận chặt chẽ, từ nối tự nhiên và bài mẫu hay để kéo điểm Writing lên cao.',
    skill: 'writing',
    level: 'B2',
    url: 'https://englishwithmsnguyet-dev.github.io/vstepwritingtask2b2/',
    tags: ['writing', 'task 2', 'essay', 'viet luan', 'b2', 'on tap'],
    storageKeys: ['json:vstep_b2_student_info', 'pair:vstep_b2_student_name|vstep_b2_student_class']
  },
  {
    id: 'vstepwritingpractice-b2',
    siteName: 'VIET LUAN PRACTICE B2',
    title: 'PHÒNG VIẾT LUẬN B2',
    subtitle: 'Bắt tay viết trọn bài luận theo đề sát thi thật, bài làm được lưu tự động cho cô theo dõi.',
    skill: 'writing',
    level: 'B2',
    url: 'https://englishwithmsnguyet-dev.github.io/vstepwritingpractice-b2/',
    tags: ['writing', 'task 2', 'essay', 'practice', 'b2'],
    storageKeys: []
  },

  // ===================== LISTENING (4 + 1 mock) =====================
  {
    id: 'luyennghechongdiec',
    siteName: 'LUYEN NGHE CHONG DIEC',
    title: 'LUYỆN NGHE CHỐNG ĐIẾC – ĐỂ KHÔNG HỐI TIẾC',
    subtitle: 'Mỗi ngày luyện một chút: nghe một lượt như đi thi, làm bài rồi nghe kỹ lại cho quen tai.',
    skill: 'listening',
    level: 'BOTH',
    url: 'https://englishwithmsnguyet-dev.github.io/luyennghechongdiec/',
    tags: ['listening', 'nghe', 'chong diec', 'vstep', 'lo trinh'],
    storageKeys: ['pair:vstep_student_name|vstep_student_class']
  },
  {
    id: 'luyennghetangcuong',
    siteName: 'LUYEN NGHE TANG CUONG',
    title: 'LUYỆN NGHE TĂNG CƯỜNG – TIẾN BỘ KHÔNG TƯỞNG',
    subtitle: 'Tăng tốc luyện tai với bài nghe đều đặn theo từng ngày để bắt từ khóa nhanh hơn hẳn.',
    skill: 'listening',
    level: 'BOTH',
    url: 'https://englishwithmsnguyet-dev.github.io/luyennghetangcuong/',
    tags: ['listening', 'nghe', 'tang cuong', 'intensive', 'vstep'],
    storageKeys: ['pair:vstep_student_name|vstep_student_class']
  },
  {
    id: 'vsteplistening',
    siteName: 'LISTENING VSTEP',
    title: 'VSTEP LISTENING',
    subtitle: 'Làm quen đủ 3 phần nghe cùng mẹo tránh bẫy, có sẵn lời thoại và giải thích dễ hiểu.',
    skill: 'listening',
    level: 'BOTH',
    url: 'https://englishwithmsnguyet-dev.github.io/vsteplistening/',
    tags: ['listening', 'vstep', '3 parts', 'nghe hieu'],
    storageKeys: ['pair:vstep_student_name|vstep_student_class']
  },

  // ===================== READING (1 + 1 mock) =====================
  {
    id: 'vstepreadingskills',
    siteName: 'VSTEP READING SKILLS',
    title: 'VSTEP READING',
    subtitle: 'Luyện đọc lướt, quét từ khóa và trị gọn từng dạng câu hỏi đọc hiểu mà không bị rối chữ.',
    skill: 'reading',
    level: 'BOTH',
    url: 'https://englishwithmsnguyet-dev.github.io/vstepreadingskills/',
    tags: ['reading', 'doc hieu', 'skills', 'ky nang doc'],
    storageKeys: ['pair:vstep_student_name|vstep_student_class']
  },

  // ===================== FOUNDATION (1 – DÀNH CHO B1, B2 & TOEIC) =====================
  {
    id: 'pronunciation',
    siteName: 'PRONUNCIATION',
    title: 'NGỮ ÂM CHUẨN IPA (PRONUNCIATION)',
    subtitle: 'Tập phát âm rõ ràng đủ 44 âm IPA và nhấn trọng âm đúng để nói nghe tự nhiên hơn.',
    skill: 'foundation',
    level: 'ALL',
    url: 'https://englishwithmsnguyet-dev.github.io/pronunciation/',
    tags: ['pronunciation', 'ngu am', 'ipa', 'phat am', 'nen tang', 'toeic'],
    storageKeys: ['pair:miss_nguyet_student_name|']
  },

  // ===================== MOCK TESTS (5 – CHỈ HIỆN Ở MỤC THI THỬ) =====================
  {
    id: 'vstepspeakingmocktests',
    siteName: 'SPEAKING MOCK TESTS',
    title: 'SPEAKING MOCK TESTS',
    subtitle: 'Thử cảm giác phòng thi nói 3 phần có bấm giờ thật, ghi âm được lưu lại để tự xem tiến bộ.',
    skill: 'mocktest',
    skills: ['mocktest'],
    level: 'BOTH',
    url: 'https://englishwithmsnguyet-dev.github.io/vstepspeakingmocktests/',
    tags: ['mock test', 'thi thu', 'speaking', 'noi'],
    storageKeys: ['pair:vstep_student_name|vstep_student_class']
  },
  {
    id: 'vstepwritingmocktests',
    siteName: 'WRITING MOCK TESTS',
    title: 'WRITING MOCK TESTS',
    subtitle: 'Canh đúng 60 phút viết cả thư lẫn luận như đi thi thật, xong bài là gửi thẳng cho cô.',
    skill: 'mocktest',
    skills: ['mocktest'],
    level: 'BOTH',
    url: 'https://englishwithmsnguyet-dev.github.io/vstepwritingmocktests/',
    tags: ['mock test', 'thi thu', 'writing', 'viet'],
    storageKeys: ['pair:vstep_student_name|vstep_student_class']
  },
  {
    id: 'vsteplisteningmocktests',
    siteName: 'LISTENING MOCK TESTS',
    title: 'LISTENING MOCK TESTS',
    subtitle: 'Thử sức trọn bộ 35 câu nghe sát đề thật, nộp xong biết điểm ngay để đo độ vững của mình.',
    skill: 'mocktest',
    skills: ['mocktest'],
    level: 'BOTH',
    url: 'https://englishwithmsnguyet-dev.github.io/vsteplisteningmocktests/',
    tags: ['mock test', 'thi thu', 'listening', 'nghe'],
    storageKeys: ['pair:vstep_student_name|vstep_student_class', 'json:vstep_user_session']
  },
  {
    id: 'vstepreadingmocktests',
    siteName: 'READING MOCK TESTS',
    title: 'READING MOCK TESTS',
    subtitle: 'Đọc đủ 4 bài và trả lời 40 câu như thi thật, có giải thích đáp án rõ ràng kèm quy đổi điểm.',
    skill: 'mocktest',
    skills: ['mocktest'],
    level: 'BOTH',
    url: 'https://englishwithmsnguyet-dev.github.io/vstepreadingmocktests/',
    tags: ['mock test', 'thi thu', 'reading', 'doc'],
    storageKeys: ['pair:vstep_student_name|vstep_student_class']
  },
  {
    id: 'vstepmocktests',
    siteName: 'VSTEP MOCK TESTS',
    title: 'VSTEP FULL MOCK TESTS',
    subtitle: 'Trải nghiệm trọn một kỳ thi cả 4 kỹ năng ngay tại nhà để bớt run khi bước vào phòng thi thật.',
    skill: 'mocktest',
    skills: ['mocktest'],
    level: 'BOTH',
    url: 'https://englishwithmsnguyet-dev.github.io/vstepmocktests/',
    tags: ['mock test', 'thi thu', 'full', '4 ky nang', 'vstep'],
    storageKeys: ['pair:vstep_student_name|vstep_student_class']
  },

  // ===================== KHÓA TOEIC (CHỈ HỌC VIÊN TOEIC ĐƯỢC VÀO) =====================
  {
    id: 'toeicspeaking',
    siteName: 'TOEIC SPEAKING',
    title: 'TOEIC SPEAKING',
    subtitle: 'Luyện đọc thành tiếng và miêu tả tranh theo đúng cấu trúc IIG, có ghi âm trực tiếp và xem bài sửa ngay trên trang.',
    skill: 'speaking',
    level: 'TOEIC',
    url: 'https://englishwithmsnguyet-dev.github.io/toeicspeaking/',
    tags: ['toeic', 'speaking', 'noi', 'read a text aloud', 'describe a picture', 'toeic speaking'],
    storageKeys: ['pair:vstep_student_name|vstep_student_class']
  },
  {
    id: 'toeiclistening',
    siteName: 'TOEIC LISTENING',
    title: 'TOEIC LISTENING',
    subtitle: 'Luyện nghe từng phần theo đúng nhịp đề TOEIC, quen giọng đọc và tránh mấy bẫy hay sai.',
    skill: 'listening',
    level: 'TOEIC',
    url: 'https://englishwithmsnguyet-dev.github.io/toeiclistening/',
    tags: ['toeic', 'listening', 'nghe', 'toeic listening'],
    storageKeys: ['pair:vstep_student_name|vstep_student_class']
  },
  {
    id: 'toeicgrammar',
    siteName: 'TOEIC GRAMMAR',
    title: 'TOEIC GRAMMAR – PART 5 & 6',
    subtitle: 'Luyện trọn 14 chủ điểm ngữ pháp TOEIC với 2.800 câu trắc nghiệm, có giải thích tiếng Việt và dịch nghĩa chi tiết từng câu.',
    skill: 'reading',
    level: 'TOEIC',
    url: 'https://englishwithmsnguyet-dev.github.io/toeicgrammar/',
    tags: ['toeic', 'grammar', 'ngu phap', 'part 5', 'part 6', 'tu loai', 'collocations', 'toeic grammar'],
    storageKeys: ['pair:studentName|studentClass']
  },
  {
    id: 'toeicreadingpart5',
    siteName: 'TOEIC READING PART 5',
    title: 'TOEIC READING',
    subtitle: 'Rèn ngữ pháp và đọc hiểu đủ Part 5, 6, 7 kèm lời giải ngắn gọn, đọc là hiểu ngay.',
    skill: 'reading',
    level: 'TOEIC',
    url: 'https://englishwithmsnguyet-dev.github.io/toeicreadingpart5/',
    tags: ['toeic', 'reading', 'doc hieu', 'part 5', 'part 6', 'part 7', 'toeic reading'],
    storageKeys: ['pair:vstep_student_name|vstep_student_class']
  },
  {
    id: 'toeicwriting',
    siteName: 'TOEIC WRITING',
    title: 'TOEIC WRITING',
    subtitle: 'Tập viết câu và email công việc gọn gàng, đúng ý và tự nhiên theo đúng kiểu đề TOEIC.',
    skill: 'writing',
    level: 'TOEIC',
    url: 'https://englishwithmsnguyet-dev.github.io/toeicwriting/',
    tags: ['toeic', 'writing', 'viet', 'toeic writing'],
    storageKeys: ['pair:vstep_student_name|vstep_student_class']
  },
  {
    id: 'toeicplacementtest',
    siteName: 'TOEIC PLACEMENT TEST',
    title: 'TOEIC MOCK TESTS',
    subtitle: 'Làm thử bài TOEIC 200 câu trong 120 phút để biết mình đang ở mức điểm nào và cần ôn gì trước.',
    skill: 'mocktest',
    skills: ['mocktest'],
    level: 'TOEIC',
    url: 'https://englishwithmsnguyet-dev.github.io/toeicplacementtest/',
    tags: ['toeic', 'phong thi thu', '2 ky nang', 'listening', 'reading', 'mock test', 'thi thu', 'placement test'],
    storageKeys: ['pair:vstep_student_name|vstep_student_class']
  }
];

window.DAILY_QUOTES = [
  {
    en: 'Small daily progress leads to big results. Keep showing up for yourself!',
    vi: 'Mỗi ngày tiến bộ một chút sẽ tạo nên kết quả lớn. Cứ kiên trì nhé!'
  },
  {
    en: 'Success is the sum of small efforts, repeated day in and day out.',
    vi: 'Thành công là tổng hòa của những nỗ lực nhỏ bé được lặp đi lặp lại mỗi ngày.'
  },
  {
    en: 'Believe you can and you are halfway there.',
    vi: 'Hãy tin rằng bạn làm được, là bạn đã đi được nửa chặng đường rồi.'
  },
  {
    en: 'Every new word you learn today is a step closer to your VSTEP goal.',
    vi: 'Mỗi từ mới bạn học hôm nay là một bước tiến gần hơn tới mục tiêu VSTEP.'
  },
  {
    en: 'Consistency beats intensity. 20 minutes every day works wonders!',
    vi: 'Sự đều đặn chiến thắng sự vội vã. 20 phút mỗi ngày sẽ tạo nên kỳ tích!'
  }
];
