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
  B212:  { code: 'B212',  level: 'B2', active: true,  schedule: 'Tối 3-5-7 • Khóa B2' },
  ONB103:{ code: 'ONB103',level: 'B1', active: true,  schedule: 'Khóa B1 Online' },
  CB206: { code: 'CB206', level: 'B1', active: false, schedule: 'Đã hoàn thành khóa' }
};

window.DEFAULT_ROSTERS = {
  CB219: [
    'Lưu Thị Vân Anh', 'Nguyễn Tuấn Anh', 'Trần Thị Huỳnh Duy', 'Duy Thị Quỳnh Hân',
    'Trần Thị Xuân Hoa', 'Nguyễn Phạm Khang', 'Đặng Văn Khánh', 'Chim Nhật Luân',
    'Lư Vĩnh Phúc', 'Nguyễn Chí Thiện', 'Trần Thị Ngọc Thơ', 'Huỳnh Yến Trang',
    'Thị Thu Trinh', 'Nguyễn Thị Mỹ Xuyên', 'Nguyễn Như Ý'
  ],
  CB220: [
    'Lý Quốc Dũng', 'Phan Minh Khôi', 'Huỳnh Văn My', 'Mai Thúy Ngân',
    'Võ Huỳnh Thảo Nguyên', 'Đặng Dũ Nguyên', 'Nguyễn Gia Nguyễn', 'Trương Thị Thảo Như',
    'Huỳnh Nhật Phát', 'Nguyễn Huỳnh Thanh Sơn', 'Thái Nhựt Thịnh', 'Trần Nguyễn Huỳnh Trâm',
    'Nguyễn Thị Tường Vi', 'Lê Tường Vy', 'Bùi Ngọc Như Ý'
  ],
  B212: [
    'Nguyễn Duy Hồng Anh', 'Nguyễn Ngọc Minh Anh', 'Nguyễn Lê Mỹ Hân', 'Nguyễn Hồng Minh Huy',
    'Nguyễn Quốc Khải', 'Lê Nguyễn Gia Khánh', 'Nguyễn Hữu Khánh', 'Hồ Thị Ngọc Lan',
    'Trần Thị Hồng Lỉnh', 'Võ Thị Triệu Minh', 'Hứa Đình Nghi', 'Võ Thị Bảo Ngọc',
    'Lê Tiến Phát', 'Nguyễn Kim Tiền', 'Lê Thị Bảo Trân', 'Võ Thị Diễm Trinh',
    'Nguyễn Tấn Trung', 'Trần Thị Ánh Tuyết', 'Đặng Nguyễn Khánh Uyên', 'Nguyễn Thị Chúc Yến'
  ],
  CB210: [
    'Nguyễn Võ Thành Đạt', 'Lê Huỳnh Thanh Duy', 'Nguyễn Cao Kỳ Duyên', 'Đào Ngọc Hân',
    'Trần Văn Hữu', 'Trần Văn Kim Khoa', 'Nguyễn Thanh Nâng', 'Huỳnh Kỳ Nguyên',
    'Võ Thị Kim Nguyên', 'Võ Hùng Sanh', 'Tiền Thị Thanh Thảo', 'Trần Thị Thanh Thảo',
    'Đặng Thị Kim Thoa', 'Trần Thị Tiên Tiên', 'Lê Kim Tuyền'
  ],
  CB211: [
    'Hồ Anh Quân', 'Lê Thành Nghiệp', 'Lê Khánh Lâm', 'Huỳnh Thị Ngọc Thắm',
    'Mai Trần Xuân Mai', 'Lê Thị Uyển Nhi', 'Nguyễn Thụy Thanh Trúc'
  ],
  CB213: [
    'Nguyễn Quốc Anh', 'Hoàng Hợp Minh Châu', 'Đặng Châu Gia Huy', 'Trần Minh Tuệ Mẩn',
    'Đặng Thị Trúc Măng', 'Trương Thị Kha My', 'Ngô Diễm My', 'Chiêm Chúc Ngân',
    'Huỳnh Thị Yến Nhi', 'Phạm Nguyễn Tâm Như', 'Phạm Nhựt Tiến', 'Lê Thị Tú Trinh',
    'Trần Ngọc Vinh'
  ],
  ONB103: [
    'Nguyễn Thị Duy', 'Phạm Trần Mỹ Hân', 'Trịnh Thị Thu Hiền', 'Nguyễn Hoàng Kha',
    'Phạm Thị Út Lụa', 'Lê Huỳnh Diễm My', 'Nguyễn Thị Ngọc Mỹ', 'Huỳnh Thị Kim Ngân',
    'Trần Thị Kim Ngân', 'Nguyễn Thị Tiểu Phụng', 'Trần Yến Phụng', 'Phạm Ngọc Thạch',
    'Cao Thị Thu Trang', 'Nguyễn Thị Thanh Tuyền', 'Trần Phạm Phương Uyên', 'Trần Ngô Mỹ Vy'
  ],
  CB206: [
    'Văn Như Anh', 'Nguyễn Thị Vân Anh', 'Nguyễn Thị Hồng Duyên', 'Nguyễn Thị Thúy Hồng',
    'Trương Ngọc Nhi', 'Nguyễn Phạm Như Quỳnh', 'Trần Lê Quỳnh', 'Thị Mỹ Tâm', 'Ông Lê Thành',
    'Trần Nguyễn Thanh Thảo', 'Phan Nhật Thiện', 'Nguyễn Mỹ Tiên', 'Trần Thị Cẩm Tiên',
    'Võ Trần Bảo Tính', 'Trương Thanh Toàn', 'Phạm Ngọc Trâm', 'Nguyễn Võ Bảo Trân'
  ]
};

window.SKILL_GROUPS = [
  { id: 'all',        label: 'Tất cả kỹ năng',       short: 'Tất cả',        icon: 'fa-solid fa-layer-group',      color: '#4338ca' },
  { id: 'speaking',   label: 'Speaking (Nói)',        short: 'Speaking',      icon: 'fa-solid fa-microphone-lines', color: '#e11d48' },
  { id: 'writing',    label: 'Writing (Viết)',        short: 'Writing',       icon: 'fa-solid fa-pen-nib',          color: '#7c3aed' },
  { id: 'listening',  label: 'Listening (Nghe)',      short: 'Listening',     icon: 'fa-solid fa-headphones',       color: '#0284c7' },
  { id: 'reading',    label: 'Reading (Đọc)',         short: 'Reading',       icon: 'fa-solid fa-book-open-reader', color: '#059669' },
  { id: 'foundation', label: 'Nền tảng (Ngữ âm)',     short: 'Ngữ âm',        icon: 'fa-solid fa-spell-check',      color: '#d97706' },
  { id: 'mocktest',   label: 'Thi thử (Mock Tests)',  short: 'Thi thử',       icon: 'fa-solid fa-trophy',           color: '#b45309' },
  { id: 'extra',      label: 'TOEIC / APTIS & Khác',  short: 'TOEIC & Khác',  icon: 'fa-solid fa-graduation-cap',   color: '#0f766e' }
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
    title: 'Speaking Lesson 01: Làm quen & Giới thiệu',
    subtitle: 'Bài mở đầu giúp tự tin giới thiệu bản thân, sở thích và giao tiếp cơ bản.',
    skill: 'speaking',
    level: 'B1',
    url: 'https://englishwithmsnguyet-dev.github.io/gettingtoknoweachother-/',
    tags: ['speaking', 'giao tiep', 'gioi thieu', 'b1', 'co ban'],
    storageKeys: []
  },
  {
    id: 'vstepspeakingpart1b1',
    siteName: 'SPEAKING PART 1 B1',
    title: 'Speaking Part 1 – Trình độ B1',
    subtitle: 'Tương tác xã hội (Social Interaction): Công thức, bảng từ vựng & câu mẫu B1 chuẩn.',
    skill: 'speaking',
    level: 'B1',
    url: 'https://englishwithmsnguyet-dev.github.io/vstepspeakingpart1b1/',
    tags: ['speaking', 'part 1', 'b1', 'social interaction', 'noi'],
    storageKeys: []
  },
  {
    id: 'speakingpart2b1',
    siteName: 'SPEAKING PART 2 B1',
    title: 'Speaking Part 2 – Trình độ B1',
    subtitle: 'Thảo luận giải pháp (Solution Discussion): Dàn ý chọn 1 trong 3 phương án + luyện ghi âm.',
    skill: 'speaking',
    level: 'B1',
    url: 'https://englishwithmsnguyet-dev.github.io/vstepspeakingpart2b1/',
    tags: ['speaking', 'part 2', 'b1', 'solution discussion', 'tinh huong'],
    storageKeys: ['pair:vstep_sp2_name|vstep_sp2_class']
  },
  {
    id: 'speakingpart3b1',
    siteName: 'SPEAKING PART 3 B1',
    title: 'Speaking Part 3 – Trình độ B1',
    subtitle: 'Phát triển chủ đề (Topic Development): Sơ đồ tư duy & luyện nói theo khung chuẩn B1.',
    skill: 'speaking',
    level: 'B1',
    url: 'https://englishwithmsnguyet-dev.github.io/vstepspeakingpart3b1/',
    tags: ['speaking', 'part 3', 'b1', 'topic development', 'mindmap'],
    storageKeys: ['pair:vstep_student_name|vstep_student_class']
  },
  {
    id: 'vstepspeakingpart1b2',
    siteName: 'SPEAKING PART 1 B2',
    title: 'Speaking Part 1 – Trình độ B2',
    subtitle: 'Luyện phản xạ Part 1 chuẩn B2 với collocations tự nhiên & audio mẫu từng chủ đề.',
    skill: 'speaking',
    level: 'B2',
    url: 'https://englishwithmsnguyet-dev.github.io/vstepspeakingpart1b2/',
    tags: ['speaking', 'part 1', 'b2', 'collocations', 'noi'],
    storageKeys: []
  },
  {
    id: 'speakingpart2b2',
    siteName: 'SPEAKING PART 2 B2',
    title: 'Speaking Part 2 – Trình độ B2',
    subtitle: 'Phân tích tình huống & lập luận sâu trình độ B2, có ghi âm nộp bài trực tiếp.',
    skill: 'speaking',
    level: 'B2',
    url: 'https://englishwithmsnguyet-dev.github.io/vstepspeakingpart2b2/',
    tags: ['speaking', 'part 2', 'b2', 'solution discussion'],
    storageKeys: ['pair:vstep_sp2_b2_name|vstep_sp2_b2_class']
  },
  {
    id: 'speakingpart3b2',
    siteName: 'SPEAKING PART 3 B2',
    title: 'Speaking Part 3 – Trình độ B2',
    subtitle: 'Phát triển chủ đề & trả lời câu hỏi mở rộng (Follow-up) nâng band B2.',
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
    title: 'Cấu trúc câu cơ bản (Basic Writing)',
    subtitle: 'Nền tảng ghép câu, ngữ pháp ứng dụng cho người mới bắt đầu viết VSTEP B1.',
    skill: 'writing',
    level: 'B1',
    url: 'https://englishwithmsnguyet-dev.github.io/vstepbasicwriting/',
    tags: ['writing', 'basic', 'cau co ban', 'ngu phap', 'b1'],
    storageKeys: ['pair:studentName|studentClass', 'json:studentInfo']
  },
  {
    id: 'sentencewritingpractice',
    siteName: 'LUYEN VIET CAU B1-B2',
    title: 'Luyện Viết Câu B1 – B2',
    subtitle: 'Thực hành dịch và viết câu chuẩn ngữ pháp, mở rộng ý trước khi viết đoạn văn.',
    skill: 'writing',
    level: 'BOTH',
    url: 'https://englishwithmsnguyet-dev.github.io/sentencewritingpractice/',
    tags: ['writing', 'viet cau', 'sentence', 'b1', 'b2'],
    storageKeys: ['json:miss_nguyet_sentence_prefs_v2']
  },
  {
    id: 'vstepwritingtask1b1',
    siteName: 'ON TAP THU B1',
    title: 'Ôn tập Viết Thư (Task 1) – B1',
    subtitle: 'Hệ thống mẫu thư Formal & Informal, khung chuẩn và bài mẫu trọng tâm B1.',
    skill: 'writing',
    level: 'B1',
    url: 'https://englishwithmsnguyet-dev.github.io/vstepwritingtask1b1/',
    tags: ['writing', 'task 1', 'viet thu', 'letter', 'email', 'b1', 'on tap'],
    storageKeys: ['pair:vstep_student_name|vstep_student_class']
  },
  {
    id: 'vstepwritingtask1practice-b1',
    siteName: 'VIET THU PRACTICE B1',
    title: 'Thực hành Viết Thư (Task 1 Practice) – B1',
    subtitle: 'Phòng luyện viết thư tương tác theo từng đề B1, đếm từ và lưu bài làm tự động.',
    skill: 'writing',
    level: 'B1',
    url: 'https://englishwithmsnguyet-dev.github.io/vstepwritingtask1practice-b1/',
    tags: ['writing', 'task 1', 'practice', 'thuc hanh', 'viet thu', 'b1'],
    storageKeys: ['json:letter_student_profile']
  },
  {
    id: 'vstepwritingtask2b1',
    siteName: 'ON TAP LUAN B1',
    title: 'Ôn tập Viết Luận (Task 2) – B1',
    subtitle: '4 dạng bài luận VSTEP (Opinion, Discussion, Advantages, Problem-Solution) mức B1.',
    skill: 'writing',
    level: 'B1',
    url: 'https://englishwithmsnguyet-dev.github.io/vstepwritingtask2b1/',
    tags: ['writing', 'task 2', 'essay', 'viet luan', 'b1', 'on tap'],
    storageKeys: ['json:vstep_student_info']
  },
  {
    id: 'vstepwritingpractice-b1',
    siteName: 'VIET LUAN PRACTICE B1',
    title: 'Thực hành Viết Luận (Task 2 Practice) – B1',
    subtitle: 'Luyện viết bài luận hoàn chỉnh 250+ từ với gợi ý dàn ý và chấm nộp trực tiếp.',
    skill: 'writing',
    level: 'B1',
    url: 'https://englishwithmsnguyet-dev.github.io/vstepwritingpractice-b1/',
    tags: ['writing', 'task 2', 'essay', 'practice', 'thuc hanh', 'b1'],
    storageKeys: []
  },
  {
    id: 'vstepwritingtask1b2',
    siteName: 'ON TAP THU B2',
    title: 'Ôn tập Viết Thư (Task 1) – B2',
    subtitle: 'Lý thuyết & kho thư mẫu chuẩn B2 với văn phong tự nhiên, cấu trúc ăn điểm cao.',
    skill: 'writing',
    level: 'B2',
    url: 'https://englishwithmsnguyet-dev.github.io/vstepwritingtask1b2/',
    tags: ['writing', 'task 1', 'viet thu', 'letter', 'b2', 'on tap'],
    storageKeys: ['json:vstep_b2_student_info', 'pair:vstep_student_name|vstep_student_class']
  },
  {
    id: 'vstepwritingtask1practice-b2',
    siteName: 'VIET THU PRACTICE B2',
    title: 'Thực hành Viết Thư (Task 1 Practice) – B2',
    subtitle: 'Luyện viết thư tương tác bộ đề B2 kèm kiểm tra từ vựng & nộp bài cho cô chấm.',
    skill: 'writing',
    level: 'B2',
    url: 'https://englishwithmsnguyet-dev.github.io/vstepwritingtask1practice-b2/',
    tags: ['writing', 'task 1', 'practice', 'viet thu', 'b2'],
    storageKeys: ['json:letter_student_profile']
  },
  {
    id: 'writingtask1practice-b2nangcao',
    siteName: 'VIET THU B2 NANG CAO',
    title: 'Viết Thư B2 Nâng Cao (Advanced Task 1)',
    subtitle: 'Chuyên đề thư B2 nâng cao: diễn đạt linh hoạt, xử lý tình huống khó sát đề thật.',
    skill: 'writing',
    level: 'B2',
    url: 'https://englishwithmsnguyet-dev.github.io/writingtask1practice-b2nangcao/',
    tags: ['writing', 'task 1', 'b2 nang cao', 'advanced', 'viet thu'],
    storageKeys: ['json:letter_student_profile']
  },
  {
    id: 'vstepwritingtask2b2',
    siteName: 'ON TAP LUAN B2',
    title: 'Ôn tập Viết Luận (Task 2) – B2',
    subtitle: 'Hệ thống lập luận sắc bén, từ nối học thuật và bài luận mẫu band B2.',
    skill: 'writing',
    level: 'B2',
    url: 'https://englishwithmsnguyet-dev.github.io/vstepwritingtask2b2/',
    tags: ['writing', 'task 2', 'essay', 'viet luan', 'b2', 'on tap'],
    storageKeys: ['json:vstep_b2_student_info', 'pair:vstep_b2_student_name|vstep_b2_student_class']
  },
  {
    id: 'vstepwritingpractice-b2',
    siteName: 'VIET LUAN PRACTICE B2',
    title: 'Thực hành Viết Luận (Task 2 Practice) – B2',
    subtitle: 'Phòng luyện viết Essay B2 theo bộ đề thực tế, tự động lưu bài viết về hồ sơ.',
    skill: 'writing',
    level: 'B2',
    url: 'https://englishwithmsnguyet-dev.github.io/vstepwritingpractice-b2/',
    tags: ['writing', 'task 2', 'essay', 'practice', 'b2'],
    storageKeys: []
  },
  {
    id: 'vstepwritingtask1practice',
    siteName: 'VIET THU PRACTICE',
    title: 'Kho Luyện Viết Thư Tổng Hợp',
    subtitle: 'Ngân hàng đề luyện viết thư đa dạng chủ đề cho cả học viên B1 & B2.',
    skill: 'writing',
    level: 'BOTH',
    url: 'https://englishwithmsnguyet-dev.github.io/vstepwritingtask1practice/',
    tags: ['writing', 'task 1', 'viet thu', 'tong hop', 'b1', 'b2'],
    storageKeys: ['json:letter_student_profile']
  },
  {
    id: 'vstepwritingpractice',
    siteName: 'VIET LUAN PRACTICE',
    title: 'Kho Luyện Viết Luận Tổng Hợp (Task 2)',
    subtitle: 'Ngân hàng đề luyện viết luận Task 2 đa chủ đề cho cả trình độ B1 & B2.',
    skill: 'writing',
    level: 'BOTH',
    url: 'https://englishwithmsnguyet-dev.github.io/vstepwritingpractice/',
    tags: ['writing', 'task 2', 'essay', 'viet luan', 'tong hop', 'b1', 'b2'],
    storageKeys: []
  },

  // ===================== LISTENING (4 + 1 mock) =====================
  {
    id: 'luyennghechongdiec',
    siteName: 'LUYEN NGHE CHONG DIEC',
    title: 'Luyện Nghe Chống Điếc (Nghe Chép Chính Tả)',
    subtitle: 'Phá tan nỗi sợ nghe tiếng Anh bằng phương pháp nghe chép chính tả từng câu.',
    skill: 'listening',
    level: 'BOTH',
    url: 'https://englishwithmsnguyet-dev.github.io/luyennghechongdiec/',
    tags: ['listening', 'nghe', 'chong diec', 'dictation', 'chinh ta'],
    storageKeys: ['pair:vstep_student_name|vstep_student_class']
  },
  {
    id: 'luyennghetangcuong',
    siteName: 'LUYEN NGHE TANG CUONG',
    title: 'Luyện Nghe Tăng Cường (Intensive Listening)',
    subtitle: 'Nâng phản xạ bắt từ khóa, nối âm và nghe hiểu hội thoại tốc độ tự nhiên.',
    skill: 'listening',
    level: 'BOTH',
    url: 'https://englishwithmsnguyet-dev.github.io/luyennghetangcuong/',
    tags: ['listening', 'nghe', 'tang cuong', 'intensive'],
    storageKeys: ['pair:vstep_student_name|vstep_student_class']
  },
  {
    id: 'listeningpartpractice',
    siteName: 'LISTENING PART 01',
    title: 'Luyện Nghe VSTEP Part 1',
    subtitle: 'Tập trung chinh phục 8 câu ngắn Part 1 (thông báo, hướng dẫn) để ăn điểm chắc chắn.',
    skill: 'listening',
    level: 'BOTH',
    url: 'https://englishwithmsnguyet-dev.github.io/listeningpartpractice/',
    tags: ['listening', 'part 1', 'nghe', 'vstep'],
    storageKeys: []
  },
  {
    id: 'vsteplistening',
    siteName: 'LISTENING VSTEP',
    title: 'Kỹ năng Listening VSTEP (3 Parts)',
    subtitle: 'Luyện chiến thuật làm đủ 3 phần Listening VSTEP với transcript & giải thích chi tiết.',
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
    title: 'Kỹ năng Đọc Hiểu VSTEP (Reading Skills)',
    subtitle: 'Chiến thuật Skimming, Scanning, tìm ý chính, suy luận & xử lý từng dạng câu hỏi Đọc.',
    skill: 'reading',
    level: 'BOTH',
    url: 'https://englishwithmsnguyet-dev.github.io/vstepreadingskills/',
    tags: ['reading', 'doc hieu', 'skills', 'ky nang doc'],
    storageKeys: ['pair:vstep_student_name|vstep_student_class']
  },

  // ===================== FOUNDATION (1) =====================
  {
    id: 'pronunciation',
    siteName: 'PRONUNCIATION',
    title: 'Ngữ Âm Chuẩn IPA (Pronunciation)',
    subtitle: 'Học chuẩn 44 âm IPA, trọng âm và luyện phát âm với audio trực quan của Miss Nguyệt.',
    skill: 'foundation',
    level: 'BOTH',
    url: 'https://englishwithmsnguyet-dev.github.io/pronunciation/',
    tags: ['pronunciation', 'ngu am', 'ipa', 'phat am', 'nen tang'],
    storageKeys: ['pair:miss_nguyet_student_name|']
  },

  // ===================== MOCK TESTS (5 – HIỆN CẢ Ở TAB KỸ NĂNG TƯƠNG ỨNG) =====================
  {
    id: 'vstepspeakingmocktests',
    siteName: 'SPEAKING MOCK TESTS',
    title: 'Thi Thử Speaking (Mock Tests)',
    subtitle: 'Phòng thi thử Nói đầy đủ 3 phần có đồng hồ bấm giờ & ghi âm tự động lưu về hồ sơ.',
    skill: 'mocktest',
    skills: ['mocktest', 'speaking'],
    level: 'BOTH',
    url: 'https://englishwithmsnguyet-dev.github.io/vstepspeakingmocktests/',
    tags: ['mock test', 'thi thu', 'speaking', 'noi'],
    storageKeys: ['pair:vstep_student_name|vstep_student_class']
  },
  {
    id: 'vstepwritingmocktests',
    siteName: 'WRITING MOCK TESTS',
    title: 'Thi Thử Writing (Mock Tests)',
    subtitle: 'Thi thử Viết 60 phút (Task 1 + Task 2) như thi thật, tự động lưu bài viết cho cô chấm.',
    skill: 'mocktest',
    skills: ['mocktest', 'writing'],
    level: 'BOTH',
    url: 'https://englishwithmsnguyet-dev.github.io/vstepwritingmocktests/',
    tags: ['mock test', 'thi thu', 'writing', 'viet'],
    storageKeys: ['pair:vstep_student_name|vstep_student_class']
  },
  {
    id: 'vsteplisteningmocktests',
    siteName: 'LISTENING MOCK TESTS',
    title: 'Thi Thử Listening (Mock Tests)',
    subtitle: 'Bộ đề thi thử Nghe 35 câu chuẩn định dạng VSTEP, chấm điểm tức thì.',
    skill: 'mocktest',
    skills: ['mocktest', 'listening'],
    level: 'BOTH',
    url: 'https://englishwithmsnguyet-dev.github.io/vsteplisteningmocktests/',
    tags: ['mock test', 'thi thu', 'listening', 'nghe'],
    storageKeys: ['pair:vstep_student_name|vstep_student_class', 'json:vstep_user_session']
  },
  {
    id: 'vstepreadingmocktests',
    siteName: 'READING MOCK TESTS',
    title: 'Thi Thử Reading (Mock Tests)',
    subtitle: 'Bộ đề thi thử Đọc hiểu 4 Passages – 40 câu, phân tích đáp án & quy đổi điểm VSTEP.',
    skill: 'mocktest',
    skills: ['mocktest', 'reading'],
    level: 'BOTH',
    url: 'https://englishwithmsnguyet-dev.github.io/vstepreadingmocktests/',
    tags: ['mock test', 'thi thu', 'reading', 'doc'],
    storageKeys: ['pair:vstep_student_name|vstep_student_class']
  },
  {
    id: 'vstepmocktests',
    siteName: 'VSTEP MOCK TESTS',
    title: 'Thi Thử Tổng Hợp 4 Kỹ Năng (Full Mock Tests)',
    subtitle: 'Trải nghiệm kỳ thi VSTEP trọn vẹn cả 4 kỹ năng trên giao diện sát phòng thi thật.',
    skill: 'mocktest',
    skills: ['mocktest', 'speaking', 'writing', 'listening', 'reading'],
    level: 'BOTH',
    url: 'https://englishwithmsnguyet-dev.github.io/vstepmocktests/',
    tags: ['mock test', 'thi thu', 'full', '4 ky nang', 'vstep'],
    storageKeys: ['pair:vstep_student_name|vstep_student_class']
  },

  // ===================== TOEIC / APTIS / MỞ RỘNG (6) =====================
  {
    id: 'toeiclistening',
    siteName: 'TOEIC LISTENING',
    title: 'TOEIC Listening Practice',
    subtitle: 'Luyện kỹ năng Nghe chuẩn định dạng đề thi TOEIC quốc tế.',
    skill: 'extra',
    skills: ['extra', 'listening'],
    level: 'BOTH',
    url: 'https://englishwithmsnguyet-dev.github.io/toeiclistening/',
    tags: ['toeic', 'listening', 'nghe'],
    storageKeys: []
  },
  {
    id: 'toeicreadingpart5',
    siteName: 'TOEIC READING PART 5',
    title: 'TOEIC Reading Part 5',
    subtitle: 'Luyện ngữ pháp & từ vựng điền câu nhanh Part 5 TOEIC.',
    skill: 'extra',
    skills: ['extra', 'reading'],
    level: 'BOTH',
    url: 'https://englishwithmsnguyet-dev.github.io/toeicreadingpart5/',
    tags: ['toeic', 'reading', 'part 5', 'ngu phap'],
    storageKeys: []
  },
  {
    id: 'toeicwriting',
    siteName: 'TOEIC WRITING',
    title: 'TOEIC Writing Practice',
    subtitle: 'Luyện viết câu, viết email và bài luận theo cấu trúc TOEIC Writing.',
    skill: 'extra',
    skills: ['extra', 'writing'],
    level: 'BOTH',
    url: 'https://englishwithmsnguyet-dev.github.io/toeicwriting/',
    tags: ['toeic', 'writing', 'viet'],
    storageKeys: []
  },
  {
    id: 'toeicplacementtest',
    siteName: 'TOEIC PLACEMENT TEST',
    title: 'TOEIC Placement Test (Kiểm tra đầu vào)',
    subtitle: 'Bài kiểm tra đánh giá năng lực đầu vào TOEIC nhanh chóng.',
    skill: 'extra',
    skills: ['extra', 'mocktest'],
    level: 'BOTH',
    url: 'https://englishwithmsnguyet-dev.github.io/toeicplacementtest/',
    tags: ['toeic', 'placement', 'test', 'dau vao'],
    storageKeys: []
  },
  {
    id: 'luyendeaptiswriting',
    siteName: 'APTIS WRITING',
    title: 'Luyện Đề APTIS Writing',
    subtitle: 'Hệ thống luyện đề viết APTIS ESOL đầy đủ các phần.',
    skill: 'extra',
    skills: ['extra', 'writing'],
    level: 'BOTH',
    url: 'https://englishwithmsnguyet-dev.github.io/luyendeaptiswriting/',
    tags: ['aptis', 'writing', 'viet', 'luyen de'],
    storageKeys: []
  },
  {
    id: 'QUIZ-SLA',
    siteName: 'QUIZ SLA',
    title: 'Quiz SLA (Second Language Acquisition)',
    subtitle: 'Trắc nghiệm ôn tập chuyên ngành Ngôn ngữ học & Thụ đắc ngôn ngữ.',
    skill: 'extra',
    skills: ['extra'],
    level: 'BOTH',
    url: 'https://englishwithmsnguyet-dev.github.io/QUIZ-SLA/',
    tags: ['quiz', 'sla', 'trac nghiem'],
    storageKeys: []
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
