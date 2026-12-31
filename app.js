/**
 * ============================================================================
 * E-LEARNING PROFILE – ENGLISH WITH MISS NGUYET (Frontend Application v1.0)
 * - Đăng nhập Học viên bằng Lớp (B1/B2) + Họ tên + Email cá nhân
 * - Khóa chéo trình độ tuyệt đối: Lớp B1 không truy cập B2, Lớp B2 không truy cập B1
 * - Đồng bộ SSO 1 lần cho toàn bộ 30 web kỹ năng trên englishwithmsnguyet-dev.github.io
 * - Trung tâm Quản lý, Giao bài tập & Theo dõi sát sao cho Miss Nguyệt
 * ============================================================================
 */
(function () {
  'use strict';

  const CFG = window.ELEARNING_CONFIG;
  const CATALOG = window.LEARNING_CATALOG || [];
  const SKILL_GROUPS = window.SKILL_GROUPS || [];
  const QUOTES = window.DAILY_QUOTES || [];

  // ==========================================================================
  // STATE
  // ==========================================================================
  const state = {
    mode: null, // 'student' | 'teacher'
    apiReadyV4: true,
    portalConfig: null, // { classes, registeredMap, activeAssignCount }
    rosters: JSON.parse(JSON.stringify(window.DEFAULT_ROSTERS || {})),
    classMeta: JSON.parse(JSON.stringify(window.CLASS_META || {})),
    registeredMap: {},

    // Login screen state
    selectedLevel: 'B1',
    pendingConfirmEmail: null,

    // Student state
    student: null, // { studentKey, studentName, classCode, level, email }
    studentProfile: null,
    cloudProgressBySite: {},
    cloudProgressSlug: '',
    studentTab: 'st-overview',
    studentSkillFilter: 'all',
    studentSearch: '',
    stNbTab: 'report', // 'report' | 'journal'
    stNbWeekOffset: 0,
    stNbScope: 'week', // 'week' | 'all'
    stNbSkill: 'all',

    // Teacher state
    teacher: null, // { id, key }
    teacherData: null,
    teacherTab: 'tc-radar',
    teacherPreview: false,
    tcDays: 7,
    tcClass: 'ALL',
    tcStatus: 'ALL',
    tcSearch: '',
    tcSubClass: 'ALL',
    tcSubSkill: 'ALL',
    tcSubSearch: '',
    tcAccClass: 'ALL',
    tcLibLevel: 'ALL',
    tcLibSkill: 'all',
    tcLibSearch: '',
    tcLpClass: 'ALL',
    tcLpSort: 'newest', // 'newest' | 'oldest'
    tcHwView: 'active', // 'active' | 'archived'
    tcMsgClass: 'ALL',
    tcMsgSearch: '',
    tcMsgFilter: 'all', // 'all' | 'has_msg'
    tcMsgSelectedKey: '',
    stMsgTag: '❓ Hỏi bài',
    tcMsgTag: '💖 Động viên',
    tcLastSyncedAt: '',
    tcSyncInFlight: false,
    homeworkSourceStudents: null,
    homeworkSourceUpdatedAt: 0,
    homeworkSourceInFlight: false,
    hwReminderShown: false,
    unlockCfgMap: {},
    unlockCfgSavedAt: {}
  };

  // ==========================================================================
  // EXCLUDED CLASSES & DROPPED-OUT STUDENTS
  // ==========================================================================
  const EXCLUDED_CLASSES = new Set(['CB206', 'CHUARO', 'KHAC', 'GV', 'PTMN', 'ADMIN', 'TEST']);
  const EXCLUDED_STUDENT_KEYS = new Set([
    'CB210|tran thi thanh thao',
    'CB210|le huynh thanh duy',
    'CB211|ho anh quan',
    'CB219|tran thi ngoc tho',
    'CB219|lu vinh phuc',
    'CB219|huynh yen trang',
    'CB219|nguyen minh test live',
    'CB220|bui ngoc nhu y',
    'ONB103|huynh thi kim',
    'ONB103|nguyen t',
    'ONB103|nguyen thi thanh tuyen',
    'ONB103|pham ngoc thach',
    'ONB103|pham thi ut lua',
    'ONB103|cao thi thu trang',
    'B212|tran thi anh tuyet',
    'CB213|nguyen quoc anh',
    'CB213|hoang hop minh chau',
    'CB213|dang chau gia huy',
    'CB213|dang thi truc mang',
    'CB213|ngo diem my',
    'CB213|truong thi kha my',
    'CB213|chiem chuc ngan',
    'CB213|huynh thi yen nhi',
    'CB213|le thi tu trinh',
    'CB213|tran ngoc vinh'
  ]);
  // Học viên đã hoàn thành kỳ thi – khóa quyền truy cập nhưng vẫn giữ lịch sử cũ cho Giáo viên xem lại
  const LOCKED_EXAM_STUDENT_KEYS = new Set([
    'CB213|pham nhut tien',
    'CB210|tran thi tien tien',
    'CB210|nguyen cao ky duyen',
    'CB210|nguyen vo thanh dat',
    'CB210|dao ngoc han',
    'CB210|tran van huu',
    'CB210|tran van kim khoa',
    'CB210|nguyen thanh nang',
    'CB210|huynh ky nguyen',
    'CB210|vo thi kim nguyen',
    'CB210|vo hung sanh'
  ]);
  // Lịch tự động khóa lớp sau khi hết thời hạn mở truy cập (giờ Việt Nam GMT+7)
  // 4 lớp này đã kết khóa giảng dạy (ẩn khỏi thanh chọn lớp điểm danh/giao bài chính), vẫn mở web ôn tập đến hết 31/12/2026
  const FINISHED_TEACHING_CLASSES = new Set(['CB210', 'CB211', 'CB213', 'ONB103']);
  const CLASS_AUTO_LOCK_AFTER = {
    'CB210':  { lockAtIso: '2027-01-01T00:00:00+07:00', displayUntil: '31/12/2026' },
    'CB211':  { lockAtIso: '2027-01-01T00:00:00+07:00', displayUntil: '31/12/2026' },
    'CB213':  { lockAtIso: '2027-01-01T00:00:00+07:00', displayUntil: '31/12/2026' },
    'ONB103': { lockAtIso: '2027-01-01T00:00:00+07:00', displayUntil: '31/12/2026' }
  };
  function getExpiredClassInfo(classCode) {
    const cls = String(classCode || '').toUpperCase().trim();
    const cfg = CLASS_AUTO_LOCK_AFTER[cls];
    if (!cfg) return null;
    return Date.now() >= new Date(cfg.lockAtIso).getTime() ? cfg : null;
  }
  const STUDENT_NAME_ALIASES = {
    'B212|nguyen tan trung': 'Nguyễn Tiến Trung',
    'B212|nguyen hoang thong': 'Trần Hoàng Thông'
  };

  const LESSON_LOG_SITE_ID = '__LESSON_LOG__';
  const HW_ARCHIVE_SITE_ID = '__HW_ARCHIVE__';
  const UNLOCK_CFG_SITE_ID = '__UNLOCK_CFG__';
  const SUB_UNLOCK_SCHEMAS = {
    vsteplistening: {
      siteTitle: 'VSTEP LISTENING',
      sections: [
        { key: 'p1t', label: 'PART 01 • Lý thuyết (6 dạng)', type: 'bool' },
        { key: 'p1v', label: 'PART 01 • Từ vựng', type: 'bool' },
        { key: 'p1', label: 'PART 01 • Practice (01–04)', type: 'range', count: 4 },
        { key: 'p2t', label: 'PART 02 • Lý thuyết & Từ vựng', type: 'bool' },
        { key: 'p2', label: 'PART 02 • Practice (01–08)', type: 'range', count: 8 },
        { key: 'p3t', label: 'PART 03 • Lý thuyết & Từ vựng', type: 'bool' },
        { key: 'p3', label: 'PART 03 • Practice (01–05)', type: 'range', count: 5 },
        { key: 'mock', label: 'LISTENING MOCK TEST', type: 'bool' }
      ]
    },
    vstepreadingskills: {
      siteTitle: 'VSTEP READING',
      sections: [
        {
          key: 'lvl',
          label: 'Mở khóa đến phần',
          type: 'level',
          options: [
            { val: 0, text: 'Khóa hết' },
            { val: 0.5, text: 'Skim/Scan (LT)' },
            { val: 0.8, text: 'Skim/Scan (TH)' },
            { val: 1, text: 'Dạng 01' },
            { val: 2, text: 'Dạng 02' },
            { val: 3, text: 'Dạng 03' },
            { val: 4, text: 'Dạng 04' },
            { val: 5, text: 'Dạng 05' },
            { val: 6, text: 'Dạng 06' },
            { val: 7, text: 'Dạng 07' },
            { val: 8, text: 'Dạng 08' },
            { val: 9, text: 'Reading P01' },
            { val: 10, text: 'Reading P02' },
            { val: 11, text: 'Reading P03' },
            { val: 12, text: 'Reading P04' },
            { val: 13, text: 'Mock Test' },
            { val: 99, text: 'Mở tất cả' }
          ]
        }
      ]
    },
    vstepbasicwriting: {
      siteTitle: 'VSTEP WRITING – KIẾN THỨC VIẾT CÂU CƠ BẢN',
      sections: [
        {
          key: 'topics',
          label: 'Chủ điểm được mở (Chương 1 & Chương 2)',
          type: 'tags',
          items: [
            { id: 'components', label: 'C1 • Thành phần câu' },
            { id: 'structures', label: 'C1 • Cấu trúc câu' },
            { id: 'nouns', label: 'C2 • Danh từ' },
            { id: 'pronouns', label: 'C2 • Đại từ' },
            { id: 'verbs', label: 'C2 • Động từ' },
            { id: 'prepositions', label: 'C2 • Giới từ' },
            { id: 'adjectives', label: 'C2 • Tính từ' },
            { id: 'adverbs', label: 'C2 • Trạng từ' },
            { id: 'conjunctions', label: 'C2 • Từ nối' }
          ]
        }
      ]
    },
    speakingpart2b1: {
      siteTitle: 'SPEAKING PART 02 (B1)',
      sections: [
        {
          key: 'groups',
          label: '9 Nhóm tình huống',
          type: 'tags',
          items: [
            { id: 'group-gift', label: 'N01 • Chọn quà tặng' },
            { id: 'group-activity', label: 'N02 • Chọn hoạt động' },
            { id: 'group-location', label: 'N03 • Chọn địa điểm' },
            { id: 'group-transport', label: 'N04 • Chọn phương tiện' },
            { id: 'group-career', label: 'N05 • Chọn nghề nghiệp' },
            { id: 'group-factor', label: 'N06 • Chọn yếu tố' },
            { id: 'group-solution', label: 'N07 • Chọn giải pháp' },
            { id: 'group-form', label: 'N08 • Chọn hình thức' },
            { id: 'group-other', label: 'N09 • Đề khó khác' }
          ]
        },
        { key: 'practiceAll', label: 'Mở toàn bộ tab Thực hành trong các nhóm đã mở', type: 'bool' }
      ]
    },
    speakingpart2b2: {
      siteTitle: 'SPEAKING PART 02 (B2)',
      sections: [
        {
          key: 'groups',
          label: '9 Nhóm tình huống (B2)',
          type: 'tags',
          items: [
            { id: 'group-gift', label: 'N01 • Chọn quà tặng' },
            { id: 'group-activity', label: 'N02 • Chọn hoạt động' },
            { id: 'group-location', label: 'N03 • Chọn địa điểm' },
            { id: 'group-transport', label: 'N04 • Chọn phương tiện' },
            { id: 'group-career', label: 'N05 • Chọn nghề nghiệp' },
            { id: 'group-factor', label: 'N06 • Chọn yếu tố' },
            { id: 'group-solution', label: 'N07 • Chọn giải pháp' },
            { id: 'group-form', label: 'N08 • Chọn hình thức' },
            { id: 'group-other', label: 'N09 • Đề khó khác' }
          ]
        }
      ]
    },
    speakingpart3b1: {
      siteTitle: 'SPEAKING PART 03 (B1)',
      sections: [
        {
          key: 'groups',
          label: '6 Nhóm dạng đề (B1)',
          type: 'tags',
          items: [
            { id: 'group-benefits', label: 'N01 • Lợi ích' },
            { id: 'group-drawbacks', label: 'N02 • Bất lợi' },
            { id: 'group-causes', label: 'N03 • Nguyên nhân' },
            { id: 'group-ways', label: 'N04 • Cách thức' },
            { id: 'group-qualities', label: 'N05 • Đặc điểm / Phẩm chất' },
            { id: 'group-factors', label: 'N06 • Yếu tố cân nhắc' }
          ]
        }
      ]
    },
    speakingpart3b2: {
      siteTitle: 'SPEAKING PART 03 (B2)',
      sections: [
        {
          key: 'groups',
          label: '6 Nhóm dạng đề (B2)',
          type: 'tags',
          items: [
            { id: 'group-benefits', label: 'N01 • Lợi ích' },
            { id: 'group-drawbacks', label: 'N02 • Bất lợi' },
            { id: 'group-causes', label: 'N03 • Nguyên nhân' },
            { id: 'group-ways', label: 'N04 • Cách thức' },
            { id: 'group-qualities', label: 'N05 • Đặc điểm / Phẩm chất' },
            { id: 'group-factors', label: 'N06 • Yếu tố cân nhắc' }
          ]
        }
      ]
    },
    vstepreadingmocktests: {
      siteTitle: 'READING MOCK TESTS',
      sections: [
        { key: 'tests', label: 'Bộ đề thi thử (Đề 01–33)', type: 'range', count: 33 }
      ]
    },
    toeiclistening: {
      siteTitle: 'TOEIC LISTENING',
      perToeicGroup: true,
      sections: [
        { key: 'parts', label: 'Mở khóa PART (01–04)', type: 'range', count: 4 }
      ]
    },
    toeicreadingpart5: {
      siteTitle: 'TOEIC READING',
      perToeicGroup: true,
      sections: [
        { key: 'p6', label: 'PART 06 • Text Completion (Kiến thức + 10 đề ETS 2024)', type: 'bool' },
        { key: 'p7', label: 'PART 07 • Reading Comprehension', type: 'bool' }
      ]
    }
  };
  const HW_ARCHIVE_STORAGE_KEY = 'elearning_hw_archive_v1';
  const STUDENT_MSG_SITE_ID = 'hop_thu_loi_nhan';
  const STUDENT_MSG_SITE_NAME = '__STUDENT_MSG__';
  const QUICK_HEART_TAG = '❤️ Khích lệ';
  const QUICK_HEART_TEXT = 'Keep trying!';
  const LESSON_SKILLS_ROTATION = ['SPEAKING', 'LISTENING', 'WRITING', 'READING'];
  const LESSON_SKILL_TEMPLATES = {
    SPEAKING: {
      label: 'Speaking',
      cls: 'lp-pill-speaking',
      icon: 'fa-comments',
      contents: [
        'GETTING TO KNOW EACH OTHER & SPEAKING PART 01',
        'SPEAKING PART 01: SOCIAL INTERACTION (CÔNG THỨC ANSWER + REASON + EXAMPLE)',
        'SPEAKING PART 02: SOLUTION DISCUSSION (3 BƯỚC PHÂN TÍCH & QUY TẮC VÀNG)',
        'SPEAKING PART 03: TOPIC DEVELOPMENT (TRIỂN KHAI SƠ ĐỒ TƯ DUY 3 BƯỚC)'
      ],
      homework: 'Thực hành luyện nói & ghi âm trên web kỹ năng.',
      note: 'Các bạn nhớ xem lại nội dung bài đã học và vào web luyện nói nhé!'
    },
    LISTENING: {
      label: 'Listening',
      cls: 'lp-pill-listening',
      icon: 'fa-headphones',
      contents: [
        'PART 01: SHORT TALKS/CONVERSATIONS - DẠNG 01: MỤC ĐÍCH GIAO TIẾP',
        'PART 01: SHORT TALKS/CONVERSATIONS - DẠNG 02: CÂU HỎI Ý CHÍNH',
        'PART 01: SHORT TALKS/CONVERSATIONS - DẠNG 03: CÂU HỎI CHI TIẾT',
        'PART 02: CONVERSATIONS - BẮT TỪ KHÓA & NHẬN DIỆN MỐI QUAN HỆ',
        'PART 03: TALKS/LECTURES - KỸ THUẬT NOTE-TAKING THEO TỪ NỐI'
      ],
      homework: 'Nghe lại các ví dụ và làm bài tập Practice trên web Listening.',
      note: 'Các bạn nhớ nghe lại ví dụ, ghi chú câu chứa đáp án vào tài liệu và làm bài trên web nhé.'
    },
    WRITING: {
      label: 'Writing',
      cls: 'lp-pill-writing',
      icon: 'fa-pen-fancy',
      contents: [
        'CÁC THÀNH PHẦN CÂU CƠ BẢN (S-V-O-C-A) & CẤU TRÚC CÂU',
        'TASK 01: HƯỚNG DẪN 7 DẠNG THƯ & CÔNG THỨC MỞ BÀI / KẾT THƯ',
        'TASK 02: HƯỚNG DẪN 4 DẠNG BÀI LUẬN & DÀN BÀI 3 PHÚT',
        'CHỮA BÀI VIẾT & NÂNG CẤP TỪ VỰNG / CẤU TRÚC BAND B1-B2'
      ],
      homework: 'Làm bài luyện viết trên web Phòng Viết Thư / Phòng Viết Luận.',
      note: 'Các bạn vào web ôn lý thuyết và nộp bài viết đầy đủ trước buổi sau nhé.'
    },
    READING: {
      label: 'Reading',
      cls: 'lp-pill-reading',
      icon: 'fa-book-open',
      contents: [
        'TỔNG QUAN READING & CHIẾN LƯỢC QUẢN LÝ THỜI GIAN 15 PHÚT/BÀI',
        'SKIMMING (ĐỌC LƯỚT Ý CHÍNH) & SCANNING (TÌM TỪ KHÓA)',
        'DẠNG 01: CÂU HỎI TÌM Ý CHÍNH (MAIN IDEA / TITLE)',
        'DẠNG 02: CÂU HỎI TÌM CHI TIẾT (FACTS & DETAILS / EXCEPT)',
        'DẠNG 03: TỪ VỰNG NGỮ CẢNH & SUY LUẬN (VOCABULARY / INFERENCE)'
      ],
      homework: 'Làm bài tập đọc hiểu trên web Reading Skills & học từ vựng.',
      note: 'Các bạn nhớ xem lại lý thuyết, làm bài tập và ôn từ vựng nhé!'
    }
  };

  function isLessonLogRecord(raw) {
    return !!(raw && String(raw.siteId || '').trim() === LESSON_LOG_SITE_ID);
  }

  function isHomeworkArchiveRecord(raw) {
    return !!(raw && String(raw.siteId || '').trim() === HW_ARCHIVE_SITE_ID);
  }

  function isUnlockCfgRecord(raw) {
    return !!(raw && String(raw.siteId || '').trim() === UNLOCK_CFG_SITE_ID);
  }

  function getDefaultSubUnlockCfg(classCode, siteId) {
    const cls = String(classCode || '').toUpperCase().trim();
    if (siteId === 'vsteplistening') {
      if (['CB210', 'CB211', 'CB213'].includes(cls)) {
        return { p1t: true, p1v: true, p1: [1, 2, 3, 4], p2t: true, p2: [1, 2, 3, 4, 5, 6, 7, 8], p3t: true, p3: [1, 2, 3, 4, 5], mock: true };
      }
      if (cls === 'CB219' || cls === 'B212') {
        return { p1t: true, p1v: true, p1: [1, 2, 3, 4], p2t: true, p2: [1, 2, 3, 4, 5, 6, 7, 8], p3t: true, p3: [1, 2, 3], mock: false };
      }
      if (cls === 'ONB103') {
        return { p1t: true, p1v: true, p1: [1, 2, 3, 4], p2t: true, p2: [1, 2, 3, 4, 5, 6, 7, 8], p3t: true, p3: [1, 2, 3], mock: true };
      }
      if (cls === 'CB220') {
        return { p1t: true, p1v: true, p1: [1, 2, 3, 4], p2t: true, p2: [1, 2, 3, 4, 5, 6, 7, 8], p3t: false, p3: [], mock: false };
      }
      return { p1t: true, p1v: true, p1: [1, 2, 3, 4], p2t: false, p2: [], p3t: false, p3: [], mock: false };
    }
    if (siteId === 'vstepreadingskills') {
      if (['CB210', 'CB206'].includes(cls)) return { lvl: 99 };
      if (['CB211', 'ONB103'].includes(cls)) return { lvl: 13 };
      if (['B212', 'CB213'].includes(cls)) return { lvl: 12 };
      if (cls === 'CB219') return { lvl: 7 };
      if (cls === 'CB220') return { lvl: 5 };
      return { lvl: 0.5 };
    }
    if (siteId === 'vstepbasicwriting') {
      const allTopics = ['components', 'structures', 'nouns', 'pronouns', 'verbs', 'adjectives', 'adverbs', 'prepositions', 'conjunctions'];
      if (['CB206', 'CB211', 'CB210', 'CB212', 'CB213', 'CB219', 'ONB103', 'B212'].includes(cls)) return { topics: allTopics };
      if (cls === 'CB220') return { topics: ['components', 'structures', 'nouns', 'pronouns', 'verbs'] };
      return { topics: ['components', 'structures'] };
    }
    if (siteId === 'speakingpart2b1') {
      const allG = ['group-gift', 'group-activity', 'group-location', 'group-transport', 'group-career', 'group-factor', 'group-solution', 'group-form', 'group-other'];
      if (['CB210', 'CB211', 'ONB103', 'CB213'].includes(cls)) return { groups: allG, practiceAll: true };
      if (cls === 'CB219') return { groups: ['group-gift', 'group-activity'], practiceAll: false };
      if (cls === 'CB220') return { groups: ['group-gift'], practiceAll: false };
      return { groups: ['group-gift'], practiceAll: false };
    }
    if (siteId === 'speakingpart2b2') {
      return { groups: ['group-gift', 'group-activity', 'group-location', 'group-transport', 'group-career', 'group-factor', 'group-solution', 'group-form', 'group-other'] };
    }
    if (siteId === 'speakingpart3b1') {
      if (cls === 'CB219' || cls === 'CB220') return { groups: ['group-benefits'] };
      return { groups: ['group-benefits', 'group-drawbacks', 'group-causes', 'group-ways', 'group-qualities', 'group-factors'] };
    }
    if (siteId === 'speakingpart3b2') {
      return { groups: ['group-benefits', 'group-drawbacks', 'group-causes', 'group-ways', 'group-qualities', 'group-factors'] };
    }
    if (siteId === 'vstepreadingmocktests') {
      if (cls === 'B212') return { tests: [1] };
      return { tests: Array.from({ length: 33 }, (_, i) => i + 1) };
    }
    if (siteId === 'toeiclistening') {
      if (cls === 'TOEIC-G1') return { parts: [1, 2, 3] };
      if (cls === 'TOEIC-G2') return { parts: [1, 2] };
      return { parts: [1] };
    }
    if (siteId === 'toeicreadingpart5') {
      if (cls === 'TOEIC-G1') return { p6: true, p7: true };
      if (cls === 'TOEIC-G2') return { p6: false, p7: false };
      return { p6: false, p7: true };
    }
    return {};
  }

  function parseUnlockCfgRecord(raw) {
    const rawCls = String(raw && raw.classCode || '').toUpperCase().trim();
    const sid = String(raw && raw.siteName || '').trim();
    let cfg = null;
    try { cfg = JSON.parse(String(raw && raw.instructions || '{}')); } catch (_) { cfg = null; }
    if (!rawCls || !sid || !cfg || typeof cfg !== 'object') return null;
    const keyCls = (cfg.g && getToeicGroup(cfg.g)) ? String(cfg.g).toUpperCase().trim() : rawCls;
    return { classCode: keyCls, siteId: sid, cfg };
  }

  function getSubUnlockCfg(classCode, siteId) {
    const cls = String(classCode || '').toUpperCase().trim();
    const hit = state.unlockCfgMap && state.unlockCfgMap[cls + '|' + siteId];
    return hit ? JSON.parse(JSON.stringify(hit)) : getDefaultSubUnlockCfg(cls, siteId);
  }

  function isStudentMessageSub(sub) {
    if (!sub) return false;
    const sn = String(sub.siteName || '').trim().toUpperCase();
    const sk = String(sub.skillType || sub.skill || '').trim().toUpperCase();
    return sn === STUDENT_MSG_SITE_NAME || sn === 'HỘP THƯ LỜI NHẮN' || sk === 'MESSAGE' || String(sub.result || '').trim() === 'STUDENT_MSG';
  }

  function parseTaggedMessageNote(raw) {
    const s = String(raw || '').trim();
    const m = s.match(/^\[([^\]]{1,40})\]\s*([\s\S]*)$/);
    if (m) return { tag: m[1].trim(), text: m[2].trim() };
    return { tag: '', text: s };
  }

  function isHeartEncouragementMsg(tag, text) {
    const t = String(tag || '').trim();
    const body = String(text || '').trim();
    return t === QUICK_HEART_TAG || (t.includes('❤️') && /keep trying/i.test(body));
  }

  function formatStudentMsgObject(sub) {
    const tFmt = sub.time ? formatDisplayVnDateTime(sub.time) : '';
    const parsed = parseTaggedMessageNote(sub.workText || '');
    const rawTopic = String(sub.topic || '').trim();
    const tag = parsed.tag || (rawTopic && rawTopic !== 'Bài làm' && rawTopic !== 'Lời nhắn gửi Miss Nguyệt' ? rawTopic : '');
    return {
      id: sub.submissionId || ('sm_' + (sub.tsMs || Date.now())),
      direction: 'student',
      studentKey: sub.studentKey || '',
      studentName: sub.studentName || '',
      classCode: sub.classCode || '',
      tag,
      text: parsed.text || rawTopic,
      time: tFmt,
      tsMs: parseFlexibleTsMs(tFmt) || Number(sub.tsMs) || 0
    };
  }

  function formatTeacherFbMessage(fb, stInfo) {
    const tFmt = formatDisplayVnDateTime(fb.createdAt || fb.time || '');
    const parsed = parseTaggedMessageNote(fb.note || '');
    return {
      id: fb.id || ('tf_' + Date.now()),
      direction: 'teacher',
      studentKey: fb.studentKey || (stInfo && stInfo.studentKey) || '',
      studentName: fb.studentName || (stInfo && stInfo.studentName) || '',
      classCode: fb.classCode || (stInfo && stInfo.classCode) || '',
      tag: parsed.tag,
      text: parsed.text,
      time: tFmt,
      tsMs: parseFlexibleTsMs(tFmt) || Number(fb.tsMs) || 0
    };
  }

  function buildMergedConversation(studentMsgs, teacherFeedbacks, stInfo) {
    const list = [];
    (studentMsgs || []).forEach((m) => {
      if (!m) return;
      list.push(m.direction === 'student' ? m : formatStudentMsgObject(m));
    });
    (teacherFeedbacks || []).forEach((fb) => {
      if (!fb || !String(fb.note || fb.text || '').trim()) return;
      list.push(fb.direction === 'teacher' ? fb : formatTeacherFbMessage(fb, stInfo));
    });
    return list.sort((a, b) => (a.tsMs || 0) - (b.tsMs || 0));
  }

  function getUnreadMessageCountForCurrentUser() {
    if (state.mode === 'student' && state.student && state.studentProfile) {
      const seenKey = 'elearning_msg_seen_st_' + state.student.studentKey;
      const seenMs = Number(localStorage.getItem(seenKey) || 0);
      const fbs = state.studentProfile.feedbacks || [];
      return fbs.filter(fb => {
        const ms = parseFlexibleTsMs(fb.createdAt || fb.time || '') || 0;
        return ms > seenMs;
      }).length;
    }
    if (state.mode === 'teacher' && !state.teacherPreview && state.teacherData) {
      const seenMs = Number(localStorage.getItem('elearning_msg_seen_tc') || 0);
      let cnt = 0;
      (state.teacherData.students || []).forEach((st) => {
        (st.studentMessages || []).forEach((m) => {
          if ((m.tsMs || 0) > seenMs) cnt++;
        });
      });
      return cnt;
    }
    return 0;
  }

  function markCurrentMessagesSeen() {
    if (state.mode === 'student' && state.student && !state.teacherPreview) {
      try { localStorage.setItem('elearning_msg_seen_st_' + state.student.studentKey, String(Date.now())); } catch (_) {}
    } else if (state.mode === 'teacher' && !state.teacherPreview) {
      try { localStorage.setItem('elearning_msg_seen_tc', String(Date.now())); } catch (_) {}
    }
    updateTopbarMessagesBadge();
  }

  function updateTopbarMessagesBadge() {
    const btn = $('btn-topbar-messages');
    const badge = $('topbar-msg-badge');
    if (!btn || !badge) return;
    const isMsgTab = (state.mode === 'student' && state.studentTab === 'st-messages') ||
                     (state.mode === 'teacher' && !state.teacherPreview && state.teacherTab === 'tc-messages');
    btn.classList.toggle('active', isMsgTab);
    const unread = getUnreadMessageCountForCurrentUser();
    if (unread > 0 && !isMsgTab) {
      badge.textContent = unread > 99 ? '99+' : String(unread);
      badge.classList.remove('hidden');
    } else {
      badge.classList.add('hidden');
    }
  }

  function readLocalHomeworkArchive() {
    try {
      const raw = localStorage.getItem(HW_ARCHIVE_STORAGE_KEY);
      const arr = raw ? JSON.parse(raw) : [];
      return Array.isArray(arr) ? arr : [];
    } catch (_) {
      return [];
    }
  }

  function saveLocalHomeworkArchive(list) {
    try {
      localStorage.setItem(HW_ARCHIVE_STORAGE_KEY, JSON.stringify(Array.isArray(list) ? list : []));
    } catch (_) {}
  }

  // Đóng gói snapshot tiến độ bài tập vào BaiTapGiao.instructions (<= 950 ký tự) để đồng bộ mọi thiết bị
  function serializeHomeworkArchiveInstructions(snap) {
    const clip = (s, n) => String(s || '').trim().slice(0, n);
    const fmtDone = (arr, maxN) => {
      const list = Array.isArray(arr) ? arr : [];
      const out = list.slice(0, maxN).map(x => {
        const nm = String(x.studentName || x || '').trim();
        const m = Number(x.minutes) || 0;
        return m > 0 ? `${nm} (${m}p)` : nm;
      }).filter(Boolean);
      if (list.length > maxN) out.push(`+${list.length - maxN} bạn`);
      return out;
    };
    const fmtNames = (arr, maxN) => {
      const list = Array.isArray(arr) ? arr : [];
      const out = list.slice(0, maxN).map(x => String(x.studentName || x || '').trim()).filter(Boolean);
      if (list.length > maxN) out.push(`+${list.length - maxN} bạn`);
      return out;
    };
    const build = (insLen, maxDone, maxPend) => JSON.stringify({
      oId: String(snap.origId || '').slice(0, 60),
      sId: String(snap.siteId || '').slice(0, 48),
      sNm: String(snap.siteName || '').slice(0, 60),
      ins: clip(snap.instructions, insLen),
      at: String(snap.archivedAt || ''),
      dc: Number(snap.doneCount) || 0,
      ic: Number(snap.inProgressCount) || 0,
      pc: Number(snap.pendingCount) || 0,
      tt: Number(snap.totalTargets) || 0,
      d: fmtDone(snap.doneList, maxDone),
      i: fmtDone(snap.inProgressList, 8),
      p: fmtNames(snap.pendingList, maxPend)
    });
    const plans = [[140, 35, 35], [80, 22, 22], [40, 14, 14], [0, 8, 8], [0, 4, 4]];
    for (let k = 0; k < plans.length; k++) {
      const j = build(plans[k][0], plans[k][1], plans[k][2]);
      if (j.length <= 950) return j;
    }
    return build(0, 0, 0);
  }

  function parseHomeworkArchiveRecord(raw) {
    let p = {};
    const inst = String(raw.instructions || '').trim();
    if (inst.startsWith('{')) { try { p = JSON.parse(inst); } catch (_) { p = {}; } }
    const unpackEntry = (x) => {
      if (x && typeof x === 'object') return x;
      const s = String(x || '').trim();
      const m = s.match(/^(.+?)\s*\((\d+(?:\.\d+)?)p\)$/);
      return m ? { studentName: m[1].trim(), minutes: Number(m[2]) || 0 } : { studentName: s, minutes: 0 };
    };
    const doneList = Array.isArray(p.d) ? p.d.map(unpackEntry).filter(x => x.studentName) : [];
    const inProgressList = Array.isArray(p.i) ? p.i.map(unpackEntry).filter(x => x.studentName) : [];
    const pendingList = Array.isArray(p.p) ? p.p.map(unpackEntry).filter(x => x.studentName) : [];
    const archivedAt = String(p.at || formatDisplayVnDateTime(raw.createdAt || '') || '').trim();
    return {
      id: raw.id,
      origId: String(p.oId || '').trim(),
      classCode: String(raw.classCode || '').toUpperCase().trim(),
      level: raw.level || inferClassLevel(raw.classCode),
      title: String(raw.title || '').trim(),
      siteId: String(p.sId || '').trim(),
      siteName: String(p.sNm || raw.siteName || '').trim(),
      instructions: String(p.ins || '').trim(),
      dueDate: formatCleanDueDate(raw.dueDate || ''),
      archivedAt,
      archivedMs: parseFlexibleTsMs(archivedAt) || parseFlexibleTsMs(raw.createdAt) || 0,
      doneCount: Number(p.dc) || doneList.length,
      inProgressCount: Number(p.ic) || inProgressList.length,
      pendingCount: Number(p.pc) || pendingList.length,
      totalTargets: Number(p.tt) || (doneList.length + inProgressList.length + pendingList.length),
      doneList,
      inProgressList,
      pendingList,
      source: 'cloud'
    };
  }

  function mergeHomeworkArchiveLists(cloudList, localList) {
    const byId = {};
    (cloudList || []).forEach((item) => {
      if (item && item.id) byId[item.id] = item;
    });
    (localList || []).forEach((loc) => {
      if (!loc || !loc.id) return;
      const prev = byId[loc.id];
      if (!prev) {
        byId[loc.id] = loc;
      } else {
        // Bản cục bộ giữ đầy đủ danh sách học viên không bị cắt ngắn nếu lớp quá đông
        const locTotal = (loc.doneList || []).length + (loc.pendingList || []).length;
        const prevTotal = (prev.doneList || []).length + (prev.pendingList || []).length;
        byId[loc.id] = Object.assign({}, prev, locTotal >= prevTotal ? {
          instructions: loc.instructions || prev.instructions,
          doneList: loc.doneList || prev.doneList,
          inProgressList: loc.inProgressList || prev.inProgressList,
          pendingList: loc.pendingList || prev.pendingList
        } : {});
      }
    });
    return Object.values(byId).sort((a, b) => (b.archivedMs || 0) - (a.archivedMs || 0));
  }

  function detectLessonSkill(text) {
    const t = stripTones(text).toUpperCase();
    if (t.includes('SPEAKING') || t.includes('NOI')) return 'SPEAKING';
    if (t.includes('LISTENING') || t.includes('NGHE')) return 'LISTENING';
    if (t.includes('WRITING') || t.includes('VIET') || t.includes('LUAN') || t.includes('THU')) return 'WRITING';
    if (t.includes('READING') || t.includes('DOC')) return 'READING';
    return '';
  }

  function getNextRotationSkill(currSkill) {
    const idx = LESSON_SKILLS_ROTATION.indexOf(currSkill);
    return idx >= 0 ? LESSON_SKILLS_ROTATION[(idx + 1) % LESSON_SKILLS_ROTATION.length] : 'SPEAKING';
  }

  // shortcut: packs into BaiTapGiao.instructions (1000-char limit in Apps Script cleanText_), move to dedicated sheet if notes + attendance exceed ~950 chars
  const TOEIC_GROUPS = [
    { code: 'TOEIC-G1', label: 'TOEIC GROUP 1', short: 'GROUP 1', members: ['Nguyễn Hoàng Caty', 'Lương Thị Yến Nhi'] },
    { code: 'TOEIC-G2', label: 'TOEIC GROUP 2', short: 'GROUP 2', members: ['Phạm Thị Thu Trang'] },
    { code: 'TOEIC-G3', label: 'TOEIC GROUP 3', short: 'GROUP 3', members: ['Phạm Thị Hồng Phấn'] }
  ];
  const getToeicGroup = (code) => TOEIC_GROUPS.find(g => g.code === String(code || '').toUpperCase().trim()) || null;
  const formatDisplayClassLabel = (code) => {
    const g = getToeicGroup(code);
    return g ? g.label : (code ? `Lớp ${code}` : '');
  };
  const isStudentInToeicGroup = (groupCode, studentName) => {
    const g = getToeicGroup(groupCode);
    if (!g) return true;
    const sk = slugKey(studentName);
    return g.members.some(n => slugKey(n) === sk);
  };
  const extractHwGroupTag = (rawInst) => {
    const s = String(rawInst || '');
    const m = s.match(/^\[\[(TOEIC-G[1-3])\]\]\s*/i);
    return m ? { groupCode: m[1].toUpperCase(), text: s.slice(m[0].length) } : { groupCode: '', text: s };
  };

  function serializeLessonProgressInstructions(fields) {
    const clip = (s, n) => {
      const str = String(s || '').trim();
      return (n && str.length > n) ? (str.slice(0, Math.max(0, n - 1)).trimEnd() + '…') : str;
    };
    const cleanArr = (arr) => Array.isArray(arr) ? arr.map(x => String(x || '').trim()).filter(Boolean) : [];
    const num = Math.max(1, parseInt(fields.lessonNum, 10) || 1);
    const dIso = /^\d{4}-\d{2}-\d{2}$/.test(String(fields.dateIso || '')) ? String(fields.dateIso) : '';
    const sk = String(fields.skill || detectLessonSkill(fields.topic || fields.content) || '').toUpperCase();
    const nx = clip(fields.next, 80);
    const v = cleanArr(fields.absent);
    const b = cleanArr(fields.noHw);
    const t = cleanArr(fields.noLesson);
    const pc = Math.max(0, parseInt(fields.photoCount, 10) || 0);
    const u = Number(fields.updatedAt) || Date.now();
    const build = (cLen, hLen, ntLen) => {
      const obj = { n: num, sk, c: clip(fields.content, cLen), h: clip(fields.homework, hLen), nt: clip(fields.note, ntLen), nx, u };
      if (dIso) obj.d = dIso;
      if (fields.groupCode && getToeicGroup(fields.groupCode)) obj.g = fields.groupCode;
      if (v.length) obj.v = v;
      if (b.length) obj.b = b;
      if (t.length) obj.t = t;
      if (pc > 0) obj.pc = pc;
      return JSON.stringify(obj);
    };
    // Ưu tiên giữ nguyên 100% nội dung + bài tập + lưu ý nếu tổng JSON <= 980 ký tự (giới hạn 1000 của Apps Script)
    const budgets = [[0, 0, 0], [500, 600, 350], [360, 480, 260], [260, 380, 200], [180, 280, 140], [120, 180, 100]];
    for (let i = 0; i < budgets.length; i++) {
      const j = build(budgets[i][0], budgets[i][1], budgets[i][2]);
      if (j.length <= 980) return j;
    }
    return build(80, 120, 60);
  }

  function parseLessonProgressRecord(raw) {
    let payload = {};
    const inst = String(raw.instructions || '').trim();
    if (inst.startsWith('{')) {
      try { payload = JSON.parse(inst); } catch (_) { payload = { c: inst }; }
    } else if (inst) {
      payload = { c: inst };
    }
    const metaMatch = String(raw.siteName || '').match(/Buổi\s*(\d+)/i);
    const lessonNum = Number(payload.n) || (metaMatch ? Number(metaMatch[1]) : 1);
    const idDateMatch = String(raw.id || '').match(/(\d{4}-\d{2}-\d{2})/);
    const payloadDateIso = (payload.d && /^\d{4}-\d{2}-\d{2}$/.test(String(payload.d).trim())) ? String(payload.d).trim() : '';
    const cleanedDue = formatCleanDueDate(raw.dueDate);
    let dateIso = payloadDateIso;
    if (!dateIso) {
      const mVnDue = cleanedDue.match(/^(\d{2})\/(\d{2})\/(\d{4})$/);
      if (mVnDue) dateIso = `${mVnDue[3]}-${mVnDue[2]}-${mVnDue[1]}`;
      else if (idDateMatch) dateIso = idDateMatch[1];
    }
    const dateDisplay = dateIso
      ? formatCleanDueDate(dateIso)
      : (cleanedDue || String(raw.createdAt || '').slice(0, 10));
    let dateMs = 0;
    if (dateIso) {
      const pIso = dateIso.split('-');
      dateMs = new Date(Number(pIso[0]), Number(pIso[1]) - 1, Number(pIso[2])).getTime();
    } else {
      dateMs = parseFlexibleTsMs(dateDisplay) || parseFlexibleTsMs(raw.createdAt) || 0;
    }
    const skill = String(payload.sk || detectLessonSkill(raw.title || payload.c || '') || '').toUpperCase();
    const gCode = (payload.g && getToeicGroup(payload.g)) ? payload.g : '';
    const effCls = gCode || String(raw.classCode || '').toUpperCase().trim();
    return {
      id: raw.id,
      classCode: effCls,
      groupCode: gCode,
      level: raw.level || inferClassLevel(effCls),
      lessonNum,
      dateDisplay,
      dateIso,
      dateMs,
      topic: String(raw.title || '').trim(),
      skill,
      content: String(payload.c || '').trim(),
      homework: String(payload.h || '').trim(),
      note: String(payload.nt || '').trim(),
      next: String(payload.nx || '').trim(),
      absent: Array.isArray(payload.v) ? payload.v : [],
      noHw: Array.isArray(payload.b) ? payload.b : [],
      noLesson: Array.isArray(payload.t) ? payload.t : [],
      photoCount: Math.max(0, Number(payload.pc) || 0),
      updatedAt: Number(payload.u) || parseFlexibleTsMs(raw.createdAt) || 0,
      createdAt: formatDisplayVnDateTime(raw.createdAt || '')
    };
  }

  function sortLessonProgressList(list, direction) {
    // Khử trùng cùng lớp + cùng ngày (ưu tiên bản mới cập nhật hơn hoặc nhiều nội dung hơn)
    const byDay = new Map();
    const noDate = [];
    (list || []).forEach((item) => {
      if (!item) return;
      if (item.classCode && item.dateIso) {
        const k = `${item.classCode}|${item.dateIso}`;
        const prev = byDay.get(k);
        if (!prev) {
          byDay.set(k, item);
        } else {
          const score = (x) => (x.updatedAt || 0) + ((x.content || '').length + (x.note || '').length + (x.absent || []).length * 20);
          if (score(item) >= score(prev)) byDay.set(k, item);
        }
      } else {
        noDate.push(item);
      }
    });
    const deduped = Array.from(byDay.values()).concat(noDate);
    const asc = direction === 'oldest';
    return deduped.sort((a, b) => {
      const da = a.dateMs || 0;
      const db = b.dateMs || 0;
      if (da !== db) return asc ? (da - db) : (db - da);
      const na = a.lessonNum || 0;
      const nb = b.lessonNum || 0;
      if (na !== nb) return asc ? (na - nb) : (nb - na);
      return String(a.classCode || '').localeCompare(String(b.classCode || ''));
    });
  }

  function formatEnglishDateStr(dateIso) {
    const m = String(dateIso || '').match(/^(\d{4})-(\d{2})-(\d{2})$/);
    const d = m ? new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3])) : new Date();
    if (isNaN(d.getTime())) return String(dateIso || '');
    const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    const months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
    const dn = d.getDate();
    const suf = (dn % 10 === 1 && dn !== 11) ? 'st' : ((dn % 10 === 2 && dn !== 12) ? 'nd' : ((dn % 10 === 3 && dn !== 13) ? 'rd' : 'th'));
    return `${days[d.getDay()]}, ${months[d.getMonth()]} ${dn}${suf}, ${d.getFullYear()}`;
  }

  function formatZaloField(prefix, val, fallback) {
    const lines = String(val || '').split(/\r?\n/).map(s => s.trim()).filter(Boolean);
    if (!lines.length) return `${prefix}: ${fallback}\n`;
    if (lines.length === 1) return `${prefix}: ${lines[0]}\n`;
    const bulletRe = /^([-•*+–—]|\d+[.)]|[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}])/u;
    return `${prefix}:\n` + lines.map(l => (bulletRe.test(l) ? l : `- ${l}`)).join('\n') + '\n';
  }

  function formatLessonZaloText(lp) {
    const engDate = lp.dateIso ? formatEnglishDateStr(lp.dateIso) : (lp.dateDisplay || '');
    const displayTopic = lp.topic ? ` - ${lp.topic}` : '';
    const abs = Array.isArray(lp.absent) ? lp.absent : [];
    const noHw = Array.isArray(lp.noHw) ? lp.noHw : [];
    const noLs = Array.isArray(lp.noLesson) ? lp.noLesson : [];

    let out = `${formatDisplayClassLabel(lp.classCode)}${displayTopic}${engDate ? ` - ${engDate}` : ''}\n`;
    out += `🍄 Vắng: ${abs.length ? abs.join(', ') : 'Không có'}\n`;
    if (noHw.length) out += `🍄 Không làm bài: ${noHw.join(', ')}\n`;
    if (noLs.length) out += `🍄 Không thuộc bài: ${noLs.join(', ')}\n`;
    out += formatZaloField('🍄 Nội dung buổi học', lp.content, 'Không có');
    out += formatZaloField('🍄 Bài tập', compactLegacyLessonHomeworkText(lp.homework), 'Không.');
    out += formatZaloField('🍄 Lưu ý chung', lp.note, 'Không có.');
    if (lp.next) out += `🌱 Tiết tới chúng ta sẽ học ${lp.next}.\n`;
    out += `👉 Xem lại tiến độ & làm bài tại E-Learning Profile: ${CFG.PORTAL_URL}`;
    return out;
  }

  // Chuyển đổi dữ liệu từ CLASS MANAGEMENT (attendance_app_v2) hoặc file Sao lưu JSON của E-Learning Profile
  function extractSessionsFromClassManagementData(rawData) {
    if (!rawData || typeof rawData !== 'object') return [];
    // Định dạng 1: File sao lưu JSON của chính E-Learning Profile
    if (Array.isArray(rawData.lessons)) {
      return rawData.lessons.map((x) => ({
        classCode: String(x.classCode || '').toUpperCase().trim(),
        dateIso: String(x.dateIso || '').trim(),
        lessonNum: Math.max(1, Number(x.lessonNum) || 1),
        topic: String(x.topic || `BUỔI ${x.lessonNum || 1}`).trim(),
        skill: String(x.skill || detectLessonSkill(x.topic || x.content || '') || '').toUpperCase(),
        content: String(x.content || '').trim(),
        homework: String(x.homework || '').trim(),
        note: String(x.note || '').trim(),
        next: String(x.next || '').trim(),
        absent: Array.isArray(x.absent) ? x.absent : [],
        noHw: Array.isArray(x.noHw) ? x.noHw : [],
        noLesson: Array.isArray(x.noLesson) ? x.noLesson : [],
        photos: Array.isArray(x.photos) ? x.photos : [],
        oldPhotoKey: ''
      })).filter(s => s.classCode && s.dateIso);
    }
    // Định dạng 2: CLASS MANAGEMENT (attendance_app_v2: { classes: [{ id, name, students, attendance }] })
    if (!Array.isArray(rawData.classes)) return [];
    const out = [];
    rawData.classes.forEach((cls) => {
      if (!cls || !cls.name || !cls.attendance || typeof cls.attendance !== 'object') return;
      const clsCode = String(cls.name).replace(/^(LỚP|LOP|CLASS)\s*/i, '').replace(/\s+/g, '').toUpperCase().trim();
      if (!clsCode || EXCLUDED_CLASSES.has(clsCode)) return;
      const idToName = {};
      (cls.students || []).forEach((s) => { if (s && s.id && s.name) idToName[s.id] = String(s.name).trim(); });
      // Tính số buổi đúng theo lịch học của CLASS MANAGEMENT (thay vì đếm 1, 2, 3...)
      const scheduleDates = [];
      if (cls.schedule && cls.schedule.startDate && Array.isArray(cls.schedule.daysOfWeek)) {
        const d = new Date(cls.schedule.startDate);
        if (!isNaN(d.getTime())) {
          d.setHours(0, 0, 0, 0);
          const hasEnd = !!(cls.schedule.endDate && /^\d{4}-\d{2}-\d{2}$/.test(cls.schedule.endDate));
          const maxL = Number(cls.schedule.totalLessons) || 90;
          let guard = 0;
          while ((hasEnd ? true : scheduleDates.length < maxL) && guard < 1500) {
            const iso = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
            if (hasEnd && iso > cls.schedule.endDate) break;
            let dow = cls.schedule.daysOfWeek;
            if (Array.isArray(cls.schedule.scheduleChanges)) {
              cls.schedule.scheduleChanges.forEach((ch) => { if (ch && iso >= ch.effectiveDate && Array.isArray(ch.daysOfWeek)) dow = ch.daysOfWeek; });
            }
            if (dow.includes(d.getDay())) scheduleDates.push(iso);
            d.setDate(d.getDate() + 1);
            guard++;
          }
        }
      }
      const dates = Object.keys(cls.attendance).filter(d => /^\d{4}-\d{2}-\d{2}$/.test(d)).sort();
      let seq = 0;
      dates.forEach((dateIso) => {
        const rec = cls.attendance[dateIso];
        if (!rec || typeof rec !== 'object') return;
        const det = rec.details || {};
        const absent = (rec.absentIds || []).map(id => idToName[id]).filter(Boolean);
        const noHw = (rec.noHomeworkIds || []).map(id => idToName[id]).filter(Boolean);
        const noLesson = (rec.noLessonIds || []).map(id => idToName[id]).filter(Boolean);
        const hasDetails = !!(String(det.topic || '').trim() || String(det.content || '').trim() || String(det.homework || '').trim() || String(det.note || '').trim() || String(det.next || '').trim());
        const hasAtt = absent.length > 0 || noHw.length > 0 || noLesson.length > 0;
        const hasPhotos = (Number(rec.photoCount) || 0) > 0 || (Array.isArray(rec.images) && rec.images.length > 0);
        if (!hasDetails && !hasAtt && !hasPhotos) return;
        seq++;
        const schedIdx = scheduleDates.indexOf(dateIso);
        const lessonNum = schedIdx >= 0 ? (schedIdx + 1) : seq;
        const topic = String(det.topic || '').trim() || `BUỔI ${lessonNum} (${formatCleanDueDate(dateIso)})`;
        out.push({
          classCode: clsCode,
          dateIso,
          lessonNum,
          topic,
          skill: detectLessonSkill(topic) || detectLessonSkill(det.content || ''),
          content: String(det.content || '').trim(),
          homework: String(det.homework || '').trim(),
          note: String(det.note || '').trim(),
          next: String(det.next || '').trim(),
          absent,
          noHw,
          noLesson,
          photos: Array.isArray(rec.images) ? rec.images : [],
          oldPhotoKey: cls.id ? `${cls.id}_${dateIso}` : '',
          photoCountHint: Number(rec.photoCount) || (Array.isArray(rec.images) ? rec.images.length : 0),
          updatedAt: Number(rec.updatedAt) || 0
        });
      });
    });
    return out;
  }

  // ==========================================================================
  // UTILITIES
  // ==========================================================================
  function $(id) { return document.getElementById(id); }

  function esc(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function stripTones(str) {
    return String(str || '')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[đĐ]/g, 'd')
      .toLowerCase()
      .trim();
  }

  function slugKey(str) {
    return stripTones(str).replace(/[^a-z0-9]+/g, ' ').trim();
  }

  function isExcludedStudent(classCode, studentName, rawKey) {
    const keyParts = rawKey ? String(rawKey).split('|') : [];
    const cls = String(classCode || keyParts[0] || '').toUpperCase().trim();
    if (cls && EXCLUDED_CLASSES.has(cls)) return true;
    const namePart = studentName || keyParts.slice(1).join(' ');
    const normKey = cls + '|' + slugKey(namePart);
    return EXCLUDED_STUDENT_KEYS.has(normKey);
  }

  function formatCleanDueDate(raw) {
    const s = String(raw == null ? '' : raw).trim();
    if (!s) return '';
    const mIso = s.match(/^(\d{4})-(\d{2})-(\d{2})/);
    if (mIso) return `${mIso[3]}/${mIso[2]}/${mIso[1]}`;
    const mVn = s.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
    if (mVn) return `${mVn[1].padStart(2, '0')}/${mVn[2].padStart(2, '0')}/${mVn[3]}`;
    // Xử lý an toàn chuỗi Date bị Google Apps Script cắt ngắn (vd: "Wed Nov 04 2026 00:00:00 GMT+0700 (Giờ Đ...") trên cả Safari & Chrome
    const mEng = s.match(/^[A-Za-z]{3}\s+([A-Za-z]{3})\s+(\d{1,2})\s+(\d{4})/);
    if (mEng) {
      const monMap = { jan: '01', feb: '02', mar: '03', apr: '04', may: '05', jun: '06', jul: '07', aug: '08', sep: '09', oct: '10', nov: '11', dec: '12' };
      const mm = monMap[mEng[1].toLowerCase()];
      if (mm) return `${mEng[2].padStart(2, '0')}/${mm}/${mEng[3]}`;
    }
    if (/GMT|^\w{3}\s+\w{3}\s+\d{1,2}\s+\d{4}/i.test(s)) {
      const d = new Date(s);
      if (!isNaN(d.getTime())) {
        const dd = String(d.getDate()).padStart(2, '0');
        const mm = String(d.getMonth() + 1).padStart(2, '0');
        return `${dd}/${mm}/${d.getFullYear()}`;
      }
    }
    return s;
  }

  function fixLegacyLogTimestamp(rawTs, siteName, rawContextText) {
    const s = String(rawTs == null ? '' : rawTs).trim();
    if (!s) return s;
    const isLegacySite = /vstep\s*websites\s*-\s*miss\s*nguyet/i.test(String(siteName || ''))
      || String(rawContextText || '').length > 60;
    if (!isLegacySite) return s;

    const mTs = s.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})(.*)$/);
    if (!mTs) return s;
    const p1 = Number(mTs[1]);
    const p2 = Number(mTs[2]);
    const yyyy = mTs[3];
    const rest = mTs[4] || '';

    // 1. Nếu nội dung Form cũ có ghi rõ ngày kiểu Việt Nam (vd: "THỜI GIAN: 15:29:15 12/11/2026")
    const ctx = String(rawContextText || '');
    const mEmb = ctx.match(/(?:THỜI\s*GIAN|THỜI\s*ĐIỂM\s*NỘP|NGÀY)[^\d\n]{0,20}(?:\d{1,2}:\d{2}(?::\d{2})?\s+)?(\d{1,2})\/(\d{1,2})\/(20\d{2})/i)
      || ctx.match(/\b(\d{1,2})\/(\d{1,2})\/(20\d{2})\b/);
    if (mEmb) {
      const ed = Number(mEmb[1]);
      const em = Number(mEmb[2]);
      const ey = mEmb[3];
      if (ed >= 1 && ed <= 31 && em >= 1 && em <= 12 && ey === yyyy) {
        if (p1 === em && p2 === ed && ed !== em) {
          return `${String(ed).padStart(2, '0')}/${String(em).padStart(2, '0')}/${ey}${rest}`;
        }
        if (p1 === ed && p2 === em) {
          return s;
        }
      }
    }

    // 2. Các dòng Form cũ "VSTEP WEBSITES - MISS NGUYET" ngày 12 các tháng 7, 8, 9, 10, 11/2026
    // từng bị Google Sheet lưu kiểu Mỹ MM/DD/YYYY thành 07/12, 08/12, 09/12, 10/12, 11/12/2026
    // (đã đối chiếu toàn bộ 485/485 dòng thuộc 12/07, 12/08, 12/09, 12/10, 12/11/2026; hệ thống cũ dừng ghi từ 05/12/2026)
    if (/vstep\s*websites\s*-\s*miss\s*nguyet/i.test(String(siteName || '')) && p1 >= 7 && p1 <= 11 && p2 === 12 && yyyy === '2026') {
      return `12/${String(p1).padStart(2, '0')}/2026${rest}`;
    }

    return s;
  }

  function parseFlexibleTsMs(raw) {
    const s = String(raw == null ? '' : raw).trim();
    if (!s) return 0;
    const m = s.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})(?:\s+(\d{1,2}):(\d{2})(?::(\d{2}))?)?/);
    if (m) {
      const a = Number(m[1]);
      const b = Number(m[2]);
      const y = Number(m[3]);
      const hh = Number(m[4] || 0);
      const mm = Number(m[5] || 0);
      const ss = Number(m[6] || 0);
      const maxFuture = Date.now() + 10 * 60 * 1000;
      const vnMs = (b >= 1 && b <= 12 && a >= 1 && a <= 31)
        ? new Date(y, b - 1, a, hh, mm, ss).getTime()
        : NaN;
      const usMs = (a >= 1 && a <= 12 && b >= 1 && b <= 31)
        ? new Date(y, a - 1, b, hh, mm, ss).getTime()
        : NaN;
      if (!isNaN(vnMs) && vnMs <= maxFuture) return vnMs;
      if (!isNaN(usMs) && usMs <= maxFuture) return usMs;
      if (!isNaN(vnMs)) return vnMs;
      if (!isNaN(usMs)) return usMs;
    }
    const dt = new Date(s);
    return isNaN(dt.getTime()) ? 0 : dt.getTime();
  }

  function formatDisplayVnDateTime(raw) {
    const s = String(raw == null ? '' : raw).trim();
    if (!s || s === '—') return s;
    const ms = parseFlexibleTsMs(s);
    if (!ms) return s;
    const d = new Date(ms);
    const dd = String(d.getDate()).padStart(2, '0');
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    const yyyy = d.getFullYear();
    if (!/\d{1,2}:\d{2}/.test(s)) return `${dd}/${mm}/${yyyy}`;
    const hh = String(d.getHours()).padStart(2, '0');
    const mi = String(d.getMinutes()).padStart(2, '0');
    const ss = String(d.getSeconds()).padStart(2, '0');
    return `${dd}/${mm}/${yyyy} ${hh}:${mi}:${ss}`;
  }

  function normalizeAndDedupeSubmissions(list, fallbackLevel) {
    if (!Array.isArray(list)) return [];
    const mapped = list.map((sub) => {
      if (!sub) return null;
      const timeFmt = sub.time ? formatDisplayVnDateTime(sub.time) : sub.time;
      const ms = parseFlexibleTsMs(sub.time);
      const next = Object.assign({}, sub, { time: timeFmt, _ms: ms });
      if (next.result && /\/990\/990/.test(String(next.result))) {
        next.result = String(next.result).replace(/\/990\/990/g, '/990');
      }

      // Sửa các bài "Lịch sử cũ trên máy" từng bị đồng bộ nhầm sang tên web Speaking / Listening / Mock Test
      const isLegacyBackfill = /lich su cu tren may/i.test(stripTones(next.topic || ''));
      if (isLegacyBackfill) {
        const curTok = normalizeSiteToken(next.siteName);
        const isAlreadyWritingPractice = curTok.includes('vietluanpractice') || curTok.includes('vietthupractice');
        if (!isAlreadyWritingPractice) {
          const txt = String(next.workText || '').trim();
          const isLetter = /^\s*dear\b/i.test(txt) || /\b(sincerely|yours faithfully|best regards|warm regards)\b/i.test(txt);
          const lvl = (next.classCode ? inferClassLevel(next.classCode) : (fallbackLevel || 'B1')) === 'B2' ? 'B2' : 'B1';
          next.siteName = isLetter ? `VIET THU PRACTICE ${lvl}` : `VIET LUAN PRACTICE ${lvl}`;
          next.siteId = isLetter ? `vstepwritingtask1practice-${lvl.toLowerCase()}` : `vstepwritingpractice-${lvl.toLowerCase()}`;
          next.skill = 'Writing';
          next.skillType = 'Writing';
        }
      }
      return next;
    }).filter(Boolean);

    mapped.sort((a, b) => (b._ms || 0) - (a._ms || 0));

    // Khử trùng các bản sao "Lịch sử cũ trên máy", bản chụp đúp TOEIC Placement Test và các lần bấm nộp lặp cùng 1 câu trong vòng 10 phút
    const detailedToeicSubMs = [];
    mapped.forEach((s) => {
      const sTok = normalizeSiteToken(s.siteName);
      const tTok = normalizeSiteToken(s.topic);
      if ((sTok.includes('toeicplacementtest') || sTok.includes('phongthithutoeic')) && tTok && tTok !== sTok && s._ms) {
        detailedToeicSubMs.push({ sk: s.studentKey || '', ms: s._ms });
      }
    });
    const seenLegacy = new Set();
    const seenRecent = new Map();
    return mapped.filter((sub) => {
      const sTok = normalizeSiteToken(sub.siteName);
      const tTok = normalizeSiteToken(sub.topic);
      if ((sTok.includes('toeicplacementtest') || sTok.includes('phongthithutoeic')) && (!tTok || tTok === sTok) && sub._ms) {
        const hasDetailed = detailedToeicSubMs.some((d) => d.sk === (sub.studentKey || '') && Math.abs(d.ms - sub._ms) <= 60 * 1000);
        if (hasDetailed) return false;
      }
      const isLegacy = /lich su cu tren may/i.test(stripTones(sub.topic || ''));
      if (isLegacy) {
        const topicBase = stripTones(String(sub.topic || '').replace(/\(lịch sử cũ trên máy\)/ig, ''));
        const textHead = stripTones(String(sub.workText || '').slice(0, 90));
        const dedupeKey = `${sub.studentKey || ''}|${topicBase}|${textHead}`;
        if (seenLegacy.has(dedupeKey)) return false;
        seenLegacy.add(dedupeKey);
        return true;
      }
      // Không gộp các bài có audio ghi âm khác nhau
      if (Array.isArray(sub.audioLinks) && sub.audioLinks.length > 0) return true;
      const recentKey = [
        sub.studentKey || '',
        normalizeSiteToken(sub.siteName),
        stripTones(sub.topic || ''),
        stripTones(String(sub.workText || '').slice(0, 120))
      ].join('|');
      const prevMs = seenRecent.get(recentKey);
      if (prevMs && sub._ms && Math.abs(prevMs - sub._ms) <= 10 * 60 * 1000) {
        return false;
      }
      if (sub._ms) seenRecent.set(recentKey, sub._ms);
      return true;
    });
  }

  function extractTestNumber(str) {
    const s = stripTones(str);
    const m = s.match(/(?:mock\s*tests?|writing\s*tests?|speaking\s*tests?|listening\s*tests?|reading\s*tests?|\btests?|\bde(?:\s*so)?)\s*0*(\d{1,3})\b/);
    return m ? Number(m[1]) : null;
  }

  function extractPracticeNumbers(str) {
    const s = stripTones(str);
    const out = [];
    const re = /\b(?:practice|lesson|unit|bai|phan|part|dang)\s*0*(\d{1,3})\b/g;
    let m;
    while ((m = re.exec(s)) !== null) {
      out.push({ kind: m[0].split(/\s+/)[0], num: Number(m[1]) });
    }
    return out;
  }

  const GRAMMAR_TOPIC_RULES = [
    { key: 'dai_tu', kws: ['dai tu', 'pronoun'] },
    { key: 'danh_tu', kws: ['danh tu', 'noun'] },
    { key: 'dong_tu', kws: ['dong tu', 'verb'] },
    { key: 'tinh_tu', kws: ['tinh tu', 'adjective'] },
    { key: 'trang_tu', kws: ['trang tu', 'adverb'] },
    { key: 'gioi_tu', kws: ['gioi tu', 'preposition'] },
    { key: 'lien_tu', kws: ['lien tu', 'tu noi', 'conjunction', 'connector', 'transition'] },
    { key: 'mao_tu', kws: ['mao tu', 'article'] },
    { key: 'bi_dong', kws: ['bi dong', 'passive'] },
    { key: 'quan_he', kws: ['menh de quan he', 'relative clause', 'relative'] },
    { key: 'dieu_kien', kws: ['cau dieu kien', 'conditional'] },
    { key: 'so_sanh', kws: ['so sanh', 'comparison', 'comparative', 'superlative'] },
    { key: 'tong_on', kws: ['tong on', 'review'] }
  ];

  function detectGrammarTopics(str) {
    const s = stripTones(str);
    const hits = [];
    GRAMMAR_TOPIC_RULES.forEach((r) => {
      if (r.kws.some((kw) => s.includes(kw))) hits.push(r);
    });
    return hits;
  }

  const ESSAY_STOPWORDS = new Set([
    'the', 'and', 'for', 'with', 'that', 'this', 'from', 'into', 'about', 'their', 'there',
    'people', 'young', 'should', 'would', 'could', 'more', 'most', 'some', 'many', 'very',
    'have', 'been', 'being', 'will', 'than', 'what', 'when', 'where', 'which', 'while',
    'dang', 'de', 'so', 'bai', 'luan', 'viet', 'task', 'essay', 'vstep', 'level', 'b1', 'b2',
    'cua', 'cho', 'voi', 'trong', 'ngay', 'nay', 'nhung', 'nguoi', 'cac', 'mot', 'nhieu', 'hay', 'khong', 'nen'
  ]);

  function getMeaningfulWords(str) {
    return stripTones(str)
      .replace(/[^a-z0-9\s]/g, ' ')
      .split(/\s+/)
      .filter((w) => w.length >= 2 && !ESSAY_STOPWORDS.has(w));
  }

  function resolveEssayTopicsForAssignment(asg) {
    const idx = Array.isArray(window.ESSAY_TOPIC_INDEX) ? window.ESSAY_TOPIC_INDEX : [];
    if (!idx.length) return [];
    const siteTok = normalizeSiteToken(asg.siteName || asg.siteId || '');
    if (!siteTok.includes('vietluanpractice') && !siteTok.includes('vstepwritingpractice')) return [];

    const rawTitle = stripTones(asg.title || '');
    if (!rawTitle) return [];

    const catM = rawTitle.match(/\bdang\s*0*([1-4])\b/);
    const catNum = catM ? Number(catM[1]) : null;
    const deM = rawTitle.match(/\bde(?:\s*so)?\s*0*(\d{1,3})\b/);
    const deNum = deM ? Number(deM[1]) : null;

    // Phần mô tả tên chủ đề (bỏ "DẠNG 02", "ĐỀ 21")
    const descOnly = rawTitle
      .replace(/\bdang\s*0*[1-4]\b/g, ' ')
      .replace(/\bde(?:\s*so)?\s*0*\d{1,3}\b/g, ' ')
      .replace(/[^a-z0-9\s]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
    const descWords = getMeaningfulWords(descOnly);

    const scored = [];
    idx.forEach((row) => {
      const cat = row[0];
      const num = row[1];
      const en = String(row[2] || '');
      const vi = String(row[3] || '');
      const enNorm = stripTones(en);
      const viNorm = stripTones(vi);
      const enWords = getMeaningfulWords(enNorm);
      const viWords = getMeaningfulWords(viNorm);

      let score = 0;
      if (catNum != null && deNum != null && cat === catNum && num === deNum) {
        score += 100;
      } else if (deNum != null && num === deNum) {
        score += 35;
      }

      if (descOnly.length >= 4) {
        if (enNorm.includes(descOnly) || viNorm.includes(descOnly)) {
          score += 80;
        } else if (descWords.length >= 1) {
          const overlapVi = descWords.filter((w) => viWords.includes(w) || viNorm.includes(w)).length;
          const overlapEn = descWords.filter((w) => enWords.includes(w) || enNorm.includes(w)).length;
          const bestOverlap = Math.max(overlapVi, overlapEn);
          const ratio = bestOverlap / descWords.length;
          if (bestOverlap >= 2 && ratio >= 0.6) score += Math.round(70 * ratio);
          else if (bestOverlap === 1 && descWords.length === 1 && descWords[0].length >= 5) score += 60;
        }
      }

      if (score >= 70) {
        scored.push({ cat, num, en, vi, enNorm, viNorm, enWords, score });
      }
    });

    if (!scored.length) return [];
    scored.sort((a, b) => b.score - a.score);
    const topScore = scored[0].score;
    return scored.filter((x) => x.score >= Math.max(70, topScore - 15)).slice(0, 4);
  }

  function matchesEssayTopicText(rawText, matchedTopics) {
    const t = stripTones(rawText);
    if (!t) return false;
    return matchedTopics.some((mt) => {
      if (mt.enNorm.length >= 5 && t.includes(mt.enNorm)) return true;
      if (mt.viNorm.length >= 5 && t.includes(mt.viNorm)) return true;
      // Hỗ trợ tên đề dài bị cắt bớt đuôi (vd "YOUNG PEOPLE LEAVING THEIR COMPANIES TO START THEIR OWN BUSIN...")
      if (mt.enNorm.length >= 26 && t.includes(mt.enNorm.slice(0, 24))) return true;
      // Kiểm tra tỷ lệ từ khóa tiếng Anh chính (chỉ cho topic rõ >= 2 từ khóa)
      if (mt.enWords.length >= 2) {
        const hits = mt.enWords.filter((w) => w.length >= 4 && t.includes(w)).length;
        if (hits >= Math.min(3, mt.enWords.length)) return true;
      }
      return false;
    });
  }

  function matchesEssayWorkBody(workText, matchedTopics) {
    const t = stripTones(workText);
    if (!t || t.length < 80) return false;
    return matchedTopics.some((mt) => {
      const strongWords = mt.enWords.filter((w) => w.length >= 5);
      if (!strongWords.length) return false;
      const hits = strongWords.filter((w) => t.includes(w)).length;
      return strongWords.length === 1 ? hits >= 1 : hits >= Math.min(2, strongWords.length);
    });
  }

  function getExercisePresetsForSite(siteId) {
    const id = String(siteId || '').trim();
    if (!id) return [];
    if (id === 'vstepwritingpractice-b1' || id === 'vstepwritingpractice-b2') {
      const idx = Array.isArray(window.ESSAY_TOPIC_INDEX) ? window.ESSAY_TOPIC_INDEX : [];
      const catNames = {
        1: 'Dạng 01 • Discussion (Bàn luận 2 mặt)',
        2: 'Dạng 02 • Opinion (Đồng ý / Không đồng ý)',
        3: 'Dạng 03 • Advantages & Disadvantages',
        4: 'Dạng 04 • Causes / Effects / Solutions'
      };
      return idx.map((row) => ({
        group: catNames[row[0]] || `Dạng 0${row[0]}`,
        title: `DẠNG 0${row[0]} – ĐỀ ${row[1]}: ${String(row[3] || row[2] || '').toUpperCase()}`,
        searchExtra: `${row[2] || ''} ${row[3] || ''} de ${row[1]}`,
        match: [String(row[2] || ''), String(row[3] || '')].filter(Boolean)
      }));
    }
    const base = window.EXERCISE_PRESETS && window.EXERCISE_PRESETS[id];
    return Array.isArray(base) ? base : [];
  }

  function formatPracticeRanges(nums) {
    const sorted = Array.from(new Set((nums || []).map(Number).filter(n => n > 0))).sort((a, b) => a - b);
    if (!sorted.length) return '';
    const pad2 = (n) => String(n).padStart(2, '0');
    const parts = [];
    let s = sorted[0], e = sorted[0];
    for (let i = 1; i <= sorted.length; i++) {
      if (i < sorted.length && sorted[i] === e + 1) {
        e = sorted[i];
      } else {
        parts.push(s === e ? pad2(s) : `${pad2(s)} - ${pad2(e)}`);
        s = e = sorted[i];
      }
    }
    return parts.join(', ');
  }

  function parsePracticeRangeExpr(str) {
    const m = String(str || '').match(/\bpractice\s+([0-9,\s\-–—]+)/i);
    if (!m) return [];
    const set = new Set();
    m[1].split(',').forEach((tok) => {
      const rm = tok.trim().match(/^0*(\d+)\s*[-–—]\s*0*(\d+)$/);
      if (rm) {
        const a = Math.min(Number(rm[1]), Number(rm[2]));
        const b = Math.max(Number(rm[1]), Number(rm[2]));
        for (let n = a; n <= b && n - a <= 50; n++) set.add(n);
      } else {
        const sm = tok.trim().match(/^0*(\d+)$/);
        if (sm) set.add(Number(sm[1]));
      }
    });
    return Array.from(set).sort((a, b) => a - b);
  }

  function getPracticeSectionsForSite(siteId) {
    if (siteId === 'vstepbasicwriting') return [];
    const presets = getExercisePresetsForSite(siteId);
    if (!presets.length) return [];
    const map = new Map();
    presets.forEach((p) => {
      if (p.requireAll) return;
      const t = String(p.title || '');
      let m = t.match(/^(.+?)\s*[–-]\s*(PRACTICE|TEST|ĐỀ|BÀI|TRANH)\s*0*(\d+)\s*$/i);
      let prefix, unit, num;
      if (m) {
        prefix = m[1].trim();
        unit = m[2].toUpperCase();
        num = Number(m[3]);
      } else if ((m = t.match(/^(TEST)\s*0*(\d+)\s*:/i))) {
        prefix = 'LUYỆN TẬP THEO CHỦ ĐỀ';
        unit = 'TEST';
        num = Number(m[2]);
      } else if ((m = t.match(/^(.+?)\s+(TEST)\s*0*(\d+)\s*$/i)) && /MOCK/i.test(m[1])) {
        prefix = m[1].trim();
        unit = 'TEST';
        num = Number(m[3]);
      } else {
        return;
      }
      const key = `${prefix}|${unit}`;
      if (!map.has(key)) {
        const matchKey = (Array.isArray(p.match) && p.match[0]) ? p.match[0] : prefix;
        map.set(key, { key, prefix, unit, groupLabel: p.group || prefix, matchKey, nums: [] });
      }
      const sec = map.get(key);
      if (!sec.nums.includes(num)) sec.nums.push(num);
    });
    const out = Array.from(map.values())
      .filter(s => s.nums.length >= 4)
      .map(s => Object.assign({}, s, { nums: s.nums.sort((a, b) => a - b) }));
    if (siteId === 'vstepspeakingpart1b1' || siteId === 'vstepspeakingpart1b2') {
      out.unshift(
        {
          key: 'DẠNG CÂU HỎI|TAG',
          prefix: 'DẠNG CÂU HỎI',
          unit: 'TAG',
          groupLabel: '3 Dạng câu hỏi (YES/NO • CHOICE • WH-)',
          matchKey: 'YES / NO',
          nums: [],
          items: [
            { id: 'YES / NO', label: 'YES / NO' },
            { id: 'CHOICE', label: 'CHOICE' },
            { id: 'WH- QUESTIONS', label: 'WH-' }
          ]
        },
        {
          key: 'WH- QUESTIONS|TAG',
          prefix: 'WH- QUESTIONS',
          unit: 'TAG',
          groupLabel: 'WH- Questions (6 từ để hỏi)',
          matchKey: 'WH- QUESTIONS',
          nums: [],
          items: ['WHAT', 'WHO', 'WHEN', 'WHERE', 'WHY', 'HOW'].map(w => ({ id: w, label: w }))
        }
      );
    }
    return out;
  }

  const hwPracticePickerState = { siteId: '', prefix: '', unit: 'PRACTICE', nums: new Set() };
  const lpPracticePickerState = { siteId: '', prefix: '', unit: 'PRACTICE', nums: new Set() };

  function buildPracticePickerTitle(st) {
    if (!st || !st.prefix || !st.nums || !st.nums.size) return '';
    if (st.unit === 'TAG') return `${st.prefix} – ${Array.from(st.nums).join(', ')}`;
    return `${st.prefix} – ${st.unit || 'PRACTICE'} ${formatPracticeRanges(Array.from(st.nums))}`;
  }

  function renderPracticeTickPicker(containerId, siteId, st, onChange) {
    const el = $(containerId);
    if (!el) return;
    const secs = getPracticeSectionsForSite(siteId);
    if (!secs.length) {
      st.siteId = siteId;
      st.prefix = '';
      st.unit = 'PRACTICE';
      st.nums = new Set();
      el.classList.add('hidden');
      el.innerHTML = '';
      return;
    }
    if (st.siteId !== siteId || !secs.some(s => s.key === `${st.prefix}|${st.unit}`)) {
      st.siteId = siteId;
      st.prefix = secs[0].prefix;
      st.unit = secs[0].unit;
      st.nums = new Set();
    }
    const sec = secs.find(s => s.key === `${st.prefix}|${st.unit}`) || secs[0];
    const isTag = Array.isArray(sec.items) && sec.items.length > 0;
    const pool = isTag ? sec.items.map(it => it.id) : sec.nums;
    const half = Math.ceil(pool.length / 2);
    const pad2 = (n) => String(n).padStart(2, '0');
    const title = buildPracticePickerTitle(st);

    el.classList.remove('hidden');
    el.innerHTML = `
      <div class="hw-pp-head">
        <select class="form-control sm" data-pp-sec aria-label="Chọn nhóm bài có nhiều mục nhỏ">
          ${secs.map(s => `<option value="${esc(s.key)}" ${s.key === sec.key ? 'selected' : ''}>${esc(s.groupLabel)}</option>`).join('')}
        </select>
        <div class="sub-ul-quick">
          <button type="button" class="sub-ul-qbtn" data-pp-q="all">Tất cả</button>
          ${isTag ? '' : '<button type="button" class="sub-ul-qbtn" data-pp-q="first">Nửa đầu</button><button type="button" class="sub-ul-qbtn" data-pp-q="second">Nửa sau</button>'}
          <button type="button" class="sub-ul-qbtn" data-pp-q="none">Bỏ chọn</button>
        </div>
      </div>
      <div class="hw-pp-chips">
        ${isTag
          ? sec.items.map(it => `<button type="button" class="sub-ul-chip ${st.nums.has(it.id) ? 'is-on' : ''}" data-pp-n="${esc(it.id)}">${esc(it.label)}</button>`).join('')
          : sec.nums.map(n => `<button type="button" class="sub-ul-chip ${st.nums.has(n) ? 'is-on' : ''}" data-pp-n="${n}">${pad2(n)}</button>`).join('')}
      </div>
      <div class="hw-pp-preview ${title ? '' : 'is-empty'}">
        ${title ? `✅ Sẽ giao: ${esc(title)}` : (isTag
          ? `☑️ Stick chọn 1 hoặc nhiều dạng câu hỏi ở trên (VD: ${esc(sec.items.slice(0, 2).map(x => x.label).join(', '))})`
          : `☑️ Stick chọn nhiều ô ${esc(sec.unit)} ở trên để tự gộp (VD: 01, 02, 03, 04 → ${esc(sec.unit)} 01 - 04)`)}
      </div>
    `;

    el.querySelector('[data-pp-sec]').addEventListener('change', (e) => {
      const picked = secs.find(s => s.key === e.target.value) || secs[0];
      st.prefix = picked.prefix;
      st.unit = picked.unit;
      st.nums = new Set();
      renderPracticeTickPicker(containerId, siteId, st, onChange);
      if (onChange) onChange('');
    });
    el.querySelectorAll('[data-pp-n]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const val = isTag ? btn.getAttribute('data-pp-n') : Number(btn.getAttribute('data-pp-n'));
        if (st.nums.has(val)) st.nums.delete(val); else st.nums.add(val);
        renderPracticeTickPicker(containerId, siteId, st, onChange);
        if (onChange) onChange(buildPracticePickerTitle(st));
      });
    });
    el.querySelectorAll('[data-pp-q]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const q = btn.getAttribute('data-pp-q');
        if (q === 'all') st.nums = new Set(pool);
        else if (q === 'first') st.nums = new Set(pool.slice(0, half));
        else if (q === 'second') st.nums = new Set(pool.slice(half));
        else st.nums = new Set();
        renderPracticeTickPicker(containerId, siteId, st, onChange);
        if (onChange) onChange(buildPracticePickerTitle(st));
      });
    });
  }

  function resolveExercisePresetForAssignment(asg) {
    const siteTok = normalizeSiteToken(asg.siteId || '');
    const siteNameTok = normalizeSiteToken(asg.siteName || '');
    let siteKey = asg.siteId || '';
    if (!siteKey || !(window.EXERCISE_PRESETS && window.EXERCISE_PRESETS[siteKey])) {
      if (siteTok.includes('basicwriting') || siteNameTok.includes('basicwriting')) siteKey = 'vstepbasicwriting';
      else if (siteTok === 'vsteplistening' || siteNameTok === 'listeningvstep') siteKey = 'vsteplistening';
      else if (siteTok === 'vstepreadingskills' || siteNameTok.includes('readingskills')) siteKey = 'vstepreadingskills';
    }
    const presets = (window.EXERCISE_PRESETS && window.EXERCISE_PRESETS[siteKey]) || [];
    if (!presets.length) return null;

    const cleanNorm = (s) => stripTones(s).replace(/[^a-z0-9]+/g, ' ').trim();
    const asgNorm = cleanNorm(asg.title || '');
    if (!asgNorm) return null;

    // 1. Khớp chính xác tiêu đề chuẩn từ danh sách bài có sẵn
    const exact = presets.find((p) => cleanNorm(p.title) === asgNorm);
    if (exact) return exact;

    // 1B. Khớp dải PRACTICE do cô tự stick (VD: "DẠNG 06 (MỤC ĐÍCH / THÁI ĐỘ) – PRACTICE 09 - 12")
    if (siteKey === 'vstepreadingskills' || siteKey === 'vsteplistening') {
      const rangeNums = parsePracticeRangeExpr(asg.title || '');
      if (rangeNums.length > 0) {
        const sec = getPracticeSectionsForSite(siteKey).find((s) => asgNorm.startsWith(cleanNorm(s.prefix)));
        if (sec) {
          return {
            group: sec.groupLabel,
            title: asg.title,
            requireAll: rangeNums.length > 1,
            match: [siteKey === 'vsteplistening' ? sec.prefix.replace(/\s+/g, ' ') : sec.matchKey],
            practiceNums: rangeNums
          };
        }
      }
    }

    // 2. Khớp khi cô gõ tên bài trùng khớp với chuỗi match của bài tập lẻ (bỏ qua gói requireAll và các bài Reading có practiceNums riêng)
    const matchHit = presets.find((p) => !p.requireAll && !p.practiceNums && (p.match || []).some((m) => {
      const mn = cleanNorm(m);
      return mn.length >= 7 && (asgNorm === mn || asgNorm.includes(mn));
    }));
    if (matchHit) return matchHit;

    // 3. Đối chiếu chuẩn 1-1 các kiểu tên quen thuộc trên Basic Writing (vd: "BÀI TẬP ÁP DỤNG 2 (GIỚI TỪ CHỈ NƠI CHỐN)" -> "BÀI ÁP DỤNG 2 (GIỚI TỪ)")
    if (siteKey === 'vstepbasicwriting') {
      const mApDung = asgNorm.match(/\bbai(?:\s+tap)?\s+ap\s+dung\s*0*([1-3])\b/);
      if (mApDung) {
        const num = Number(mApDung[1]);
        const targetG = detectGrammarTopics(asg.title);
        if (targetG.length) {
          const hit = presets.find((p) => {
            const pt = cleanNorm(p.title);
            return new RegExp(`\\bbai(?:\\s+tap)?\\s+ap\\s+dung\\s*0*${num}\\b`).test(pt)
              && detectGrammarTopics(p.title).some(g => targetG.some(tg => tg.key === g.key));
          });
          if (hit) return hit;
        }
      }
      if (/\bluyen\s+tap\s+chung\b/.test(asgNorm)) {
        const targetG = detectGrammarTopics(asg.title);
        if (targetG.length) {
          const exNumM = asgNorm.match(/\b(?:exercise|bai)\s*0*([1-4])\b/);
          const hit = presets.find((p) => {
            const pt = cleanNorm(p.title);
            if (!/\bluyen\s+tap\s+chung\b/.test(pt)) return false;
            if (!detectGrammarTopics(p.title).some(g => targetG.some(tg => tg.key === g.key))) return false;
            if (exNumM) return new RegExp(`\\b(?:exercise|bai)\\s*0*${Number(exNumM[1])}\\b`).test(pt);
            return !/\bexercise\s*0*[1-4]\b/.test(pt) || targetG.some(tg => tg.key === 'dong_tu');
          });
          if (hit) return hit;
        }
      }
    }
    return null;
  }

  function matchesBasicWritingCustomExercise(asgTitle, subTopic) {
    const cleanNorm = (s) => stripTones(s).replace(/[^a-z0-9]+/g, ' ').trim();
    const tNorm = cleanNorm(asgTitle);
    const sNorm = cleanNorm(subTopic);
    if (!tNorm || !sNorm) return false;

    const targetG = detectGrammarTopics(asgTitle);
    if (targetG.length > 0) {
      const foundG = detectGrammarTopics(subTopic);
      const targetKeys = new Set(targetG.map(g => g.key));
      if (foundG.length > 0 && !foundG.some(f => targetKeys.has(f.key))) return false;
      // Nếu bài giao yêu cầu chủ điểm cụ thể (vd: GIỚI TỪ) thì bài nộp phải có đúng chủ điểm đó (trừ các bài tên không ghi chủ điểm như "EXERCISE 01: THỜI GIAN & ĐỊA ĐIỂM")
      if (foundG.length === 0) {
        const extraTopicHints = {
          gioi_tu: /\b(thoi gian|dia diem|noi chon|huong di|muc dich|cum dong tu|v ing|luyen tap chung [12])\b/,
          dong_tu: /\b(present simple|present continuous|simple past|present perfect|simple future|khiem khuyet)\b/,
          dai_tu: /\b(dien la thu|this these)\b/
        };
        const hasHint = targetG.some(tg => extraTopicHints[tg.key] && extraTopicHints[tg.key].test(sNorm));
        if (!hasHint) return false;
      }
    }

    // Nếu tiêu đề chỉ định loại bài tập cụ thể -> phải khớp ĐÚNG loại & số đó, không gom nhầm sang bài khác cùng chủ điểm!
    const patterns = [
      { re: /\bbai(?:\s+tap)?\s+ap\s+dung\s*0*(\d+)\b/, test: (n) => new RegExp(`\\bbai(?:\\s+tap)?\\s+ap\\s+dung\\s*0*${n}\\b`) },
      { re: /\bbai(?:\s+tap)?\s+them\s*0*(\d+)\b/, test: (n) => new RegExp(`\\bbai(?:\\s+tap)?\\s+them\\s*0*${n}\\b`) },
      { re: /\bexercise\s*0*(\d+)\b/, test: (n) => new RegExp(`\\bexercise\\s*0*${n}\\b`) },
      { re: /\bluyen\s+tap\s+chung(?:\s*0*(\d+))?\b/, test: (n) => n ? new RegExp(`\\bluyen\\s+tap\\s+chung\\s*0*${n}\\b`) : /\b(luyen\s+tap\s+chung|exercise\s*0*[12]\s*\(trang\s+tu\)|exercise\s*0*[12]\s+trang\s+tu)\b/ },
      { re: /\bbai\s*0*(\d+)\b/, test: (n) => new RegExp(`\\bbai\\s*0*${n}\\b`) }
    ];
    let hasSpecificPattern = false;
    for (let i = 0; i < patterns.length; i++) {
      const m = tNorm.match(patterns[i].re);
      if (m) {
        hasSpecificPattern = true;
        const num = m[1] ? Number(m[1]) : null;
        if (!patterns[i].test(num).test(sNorm)) return false;
        break;
      }
    }
    return hasSpecificPattern || targetG.length > 0;
  }

  function evaluateAssignmentProgressLocal(asg, studentLogs, studentSubs, fallbackBackend) {
    const asgSiteTok = normalizeSiteToken(asg.siteName);
    const asgIdTok = normalizeSiteToken(asg.siteId);
    const matchesSite = (rawName) => {
      const tok = normalizeSiteToken(rawName);
      return !!tok && ((asgSiteTok && tok === asgSiteTok) || (asgIdTok && tok === asgIdTok));
    };

    const idMatch = String(asg.id || '').match(/^hw_(\d{13})/);
    const createdMs = idMatch ? Number(idMatch[1]) : parseFlexibleTsMs(asg.createdAt);
    const isMockSite = /MOCK/i.test(asg.siteName || '') || /MOCK/i.test(asg.title || '');
    const targetTestNum = isMockSite ? extractTestNumber(asg.title) : null;

    const siteSubs = (studentSubs || []).filter((sub) =>
      matchesSite(sub.siteName) && !/lich su cu tren may/i.test(stripTones(sub.topic))
    );
    const siteLogs = (studentLogs || []).filter((l) => matchesSite(l.siteName));

    // 1. BÀI THI THỬ MOCK TEST (khớp chính xác số Đề / Test XX)
    if (targetTestNum != null) {
      const exactSubs = siteSubs.filter((sub) => extractTestNumber(sub.topic) === targetTestNum);
      const exactLogs = siteLogs.filter((l) => extractTestNumber(l.content) === targetTestNum);
      const recentLogs = siteLogs.filter((l) => {
        const t = parseFlexibleTsMs(l.startTime || l.lastSeen);
        return !createdMs || !t || t >= createdMs - 5 * 60 * 1000;
      });
      const recentMins = Math.round((exactLogs.length ? exactLogs : recentLogs).reduce((acc, l) => acc + (Number(l.durationMin) || 0), 0) * 10) / 10;

      const otherTestSubsAfter = siteSubs.filter((sub) => {
        const tn = extractTestNumber(sub.topic);
        const t = parseFlexibleTsMs(sub.time);
        return tn != null && tn !== targetTestNum && (!createdMs || !t || t >= createdMs - 5 * 60 * 1000);
      });
      const afterLogs = recentLogs.filter((l) => {
        const tn = extractTestNumber(l.content);
        return tn == null || tn === targetTestNum;
      });
      const afterMins = Math.round(afterLogs.reduce((acc, l) => acc + (Number(l.durationMin) || 0), 0) * 10) / 10;

      if (exactSubs.length > 0) {
        return {
          status: 'done',
          minutes: recentMins,
          submissionsCount: exactSubs.length,
          lastSeen: (exactSubs[0] && exactSubs[0].time) || ''
        };
      }
      if (exactLogs.length > 0) {
        const eMins = Math.round(exactLogs.reduce((acc, l) => acc + (Number(l.durationMin) || 0), 0) * 10) / 10;
        return { status: eMins >= 5 ? 'done' : 'in_progress', minutes: eMins, submissionsCount: 0, lastSeen: '' };
      }
      if (otherTestSubsAfter.length === 0 && afterMins >= 5) {
        return { status: 'done', minutes: afterMins, submissionsCount: 0, lastSeen: '' };
      }
      if (otherTestSubsAfter.length === 0 && (afterLogs.length > 0 || afterMins > 0)) {
        return { status: 'in_progress', minutes: afterMins, submissionsCount: 0, lastSeen: '' };
      }
      if (fallbackBackend && fallbackBackend.status === 'done' && createdMs > 0 && createdMs < Date.now() - 28 * 24 * 3600 * 1000) {
        return fallbackBackend;
      }
      return { status: 'pending', minutes: 0, submissionsCount: 0, lastSeen: '' };
    }

    // 2. BÀI PHÒNG VIẾT LUẬN B1 / B2 (khớp ĐÚNG TÊN ĐỀ / CHỦ ĐỀ trong 195 đề VSTEP!)
    const essayTopics = resolveEssayTopicsForAssignment(asg);
    if (essayTopics.length > 0) {
      const matchedSubs = siteSubs.filter((sub) => {
        if (matchesEssayTopicText(sub.topic, essayTopics)) return true;
        // Hỗ trợ bài nộp trên phiên bản cũ chỉ lưu nhãn chung "VIET LUAN PRACTICE B2" -> kiểm tra nội dung bài viết
        const t = parseFlexibleTsMs(sub.time);
        const isGenericTopic = /^(viet luan practice|phong luyen viet luan)/i.test(stripTones(sub.topic || ''));
        if (isGenericTopic && (!createdMs || !t || t >= createdMs - 24 * 3600 * 1000) && matchesEssayWorkBody(sub.workText, essayTopics)) {
          return true;
        }
        return false;
      });

      const matchedLogs = siteLogs.filter((l) => matchesEssayTopicText(l.content, essayTopics));
      const matchedMins = Math.round(matchedLogs.reduce((acc, l) => acc + (Number(l.durationMin) || 0), 0) * 10) / 10;
      const reachedStep4Or5 = matchedLogs.some((l) => {
        const c = stripTones(l.content || '');
        return /buoc\s*0?[45]/.test(c) && matchesEssayTopicText(c, essayTopics);
      });

      if (matchedSubs.length > 0) {
        return {
          status: 'done',
          minutes: matchedMins,
          submissionsCount: matchedSubs.length,
          lastSeen: (matchedSubs[0] && matchedSubs[0].time) || ''
        };
      }
      if (matchedLogs.length > 0) {
        if (reachedStep4Or5 || matchedMins >= 15) {
          return { status: 'done', minutes: matchedMins, submissionsCount: 0, lastSeen: (matchedLogs[0] && matchedLogs[0].lastSeen) || '' };
        }
        return { status: 'in_progress', minutes: matchedMins, submissionsCount: 0, lastSeen: (matchedLogs[0] && matchedLogs[0].lastSeen) || '' };
      }
      return { status: 'pending', minutes: 0, submissionsCount: 0, lastSeen: '' };
    }

    // 3. CÁC BÀI TẬP KHÁC (Basic Writing, Listening, Reading, Speaking, TOEIC...)
    // Bỏ lùi -24 giờ (chỉ cho phép sai lệch đồng hồ 5 phút) để không nhận nhầm bài học hôm trước!
    const minMs = createdMs ? (createdMs - 5 * 60 * 1000) : 0;
    const isBasicWritingSite = asgIdTok === 'vstepbasicwriting' || asgSiteTok.includes('basicwriting');
    const isReadingSkillsSite = asgIdTok === 'vstepreadingskills' || asgSiteTok.includes('readingskills');
    const isListeningSkillsSite = asgIdTok === 'vsteplistening' || asgSiteTok === 'listeningvstep';
    const matchedPreset = resolveExercisePresetForAssignment(asg);
    const cleanNorm = (s) => stripTones(s).replace(/[^a-z0-9]+/g, ' ').trim();

    const matchesPresetText = (rawText) => {
      if (!matchedPreset || !Array.isArray(matchedPreset.match) || !matchedPreset.match.length) return false;
      const norm = cleanNorm(rawText);
      if (!norm) return false;
      return matchedPreset.match.some((m) => {
        const mn = cleanNorm(m);
        return mn && norm.includes(mn);
      });
    };

    // 3A. SIẾT CHẶT CHO BASIC WRITING:
    // - CHỈ chấm "✅ Đã xong" khi học viên CÓ BÀI NỘP ĐIỂM (siteSubs) khớp đúng bài tập / chủ điểm đã giao!
    // - Tuyệt đối KHÔNG chấm "✅ Đã xong" khi học viên mới chỉ mở xem lý thuyết >= 5 phút (chỉ báo "⏳ Đang làm" nếu có mở học sau khi giao).
    if (isBasicWritingSite) {
      const targetG = detectGrammarTopics(asg.title);
      const matchedSubs = siteSubs.filter((sub) => {
        if (matchedPreset) return matchesPresetText(sub.topic);
        if (matchesBasicWritingCustomExercise(asg.title, sub.topic)) return true;
        // Nếu cô giao tiêu đề tự do không có chủ điểm/số bài -> chỉ nhận bài nộp sau thời điểm giao
        if (!targetG.length && !/\b(bai|exercise|luyen tap)\b/.test(cleanNorm(asg.title))) {
          const t = parseFlexibleTsMs(sub.time);
          return !minMs || !t || t >= minMs;
        }
        return false;
      });

      // Bổ sung: nếu bài nộp cũ bị đẩy quá giới hạn 25 bài/HV trên sheet nhưng nhật ký phiên vẫn còn ghi "PHIẾU BÁO CÁO KẾT QUẢ ..." có điểm khớp đúng bài -> vẫn tính Đã xong!
      const gradedResultLogs = siteLogs.filter((l) => {
        const resTxt = String(l.result || '').trim();
        if (!resTxt || !/(\d+\s*\/\s*\d+|\d+\s*%|phi[eế]u\s+b[aá]o\s+c[aá]o\s+k[eế]t\s+qu[aả])/i.test(resTxt)) return false;
        if (matchedPreset) return matchesPresetText(resTxt);
        return matchesBasicWritingCustomExercise(asg.title, resTxt);
      });

      const relevantLogs = siteLogs.filter((l) => {
        if (matchedPreset && matchesPresetText(l.content)) return true;
        const t = parseFlexibleTsMs(l.lastSeen || l.startTime);
        if (minMs && t && t < minMs) return false;
        if (targetG.length > 0) {
          const foundG = detectGrammarTopics((l.content || '') + ' ' + (l.result || ''));
          const targetKeys = new Set(targetG.map(g => g.key));
          if (!foundG.some(f => targetKeys.has(f.key))) return false;
        }
        return true;
      });
      const mins = Math.round(relevantLogs.reduce((acc, l) => acc + (Number(l.durationMin) || 0), 0) * 10) / 10;

      if (matchedPreset && matchedPreset.requireAll && Array.isArray(matchedPreset.match) && matchedPreset.match.length > 1) {
        const reqCount = matchedPreset.match.length;
        const doneReq = matchedPreset.match.filter((m) => {
          const mn = cleanNorm(m);
          return mn && (
            siteSubs.some((sub) => cleanNorm(sub.topic).includes(mn))
            || gradedResultLogs.some((l) => cleanNorm(l.result).includes(mn))
          );
        });
        if (doneReq.length >= reqCount) {
          return {
            status: 'done',
            minutes: mins,
            submissionsCount: doneReq.length,
            requiredCount: reqCount,
            lastSeen: (matchedSubs[0] && matchedSubs[0].time) || (gradedResultLogs[0] && gradedResultLogs[0].lastSeen) || ''
          };
        }
        if (doneReq.length > 0 || relevantLogs.length > 0 || mins > 0) {
          return { status: 'in_progress', minutes: mins, submissionsCount: doneReq.length, requiredCount: reqCount, lastSeen: (matchedSubs[0] && matchedSubs[0].time) || '' };
        }
        return { status: 'pending', minutes: 0, submissionsCount: 0, requiredCount: reqCount, lastSeen: '' };
      }

      if (matchedSubs.length > 0 || gradedResultLogs.length > 0) {
        return {
          status: 'done',
          minutes: mins,
          submissionsCount: Math.max(matchedSubs.length, gradedResultLogs.length),
          lastSeen: (matchedSubs[0] && matchedSubs[0].time) || (gradedResultLogs[0] && gradedResultLogs[0].lastSeen) || ''
        };
      }
      if (relevantLogs.length > 0 || mins > 0) {
        return { status: 'in_progress', minutes: mins, submissionsCount: 0, lastSeen: '' };
      }
      return { status: 'pending', minutes: 0, submissionsCount: 0, lastSeen: '' };
    }

    const targetGrammar = detectGrammarTopics(asg.title);
    const targetPractices = extractPracticeNumbers(asg.title);

    const isCompatibleText = (rawText) => {
      const txt = String(rawText || '').trim();
      if (!txt) return true;
      if (targetGrammar.length > 0) {
        const found = detectGrammarTopics(txt);
        if (found.length > 0) {
          const targetKeys = new Set(targetGrammar.map((g) => g.key));
          if (!found.some((f) => targetKeys.has(f.key))) return false;
        }
      }
      if (targetPractices.length > 0) {
        const foundP = extractPracticeNumbers(txt);
        if (foundP.length > 0) {
          for (let ti = 0; ti < targetPractices.length; ti++) {
            const tp = targetPractices[ti];
            const sameKindFound = foundP.filter((fp) => fp.kind === tp.kind);
            if (sameKindFound.length > 0 && !sameKindFound.some((fp) => fp.num === tp.num)) {
              return false;
            }
          }
        }
      }
      return true;
    };

    const specificTargets = targetPractices.filter((tp) => tp.kind !== 'part' && tp.kind !== 'phan');

    // 3B. SIẾT CHẶT CHO READING SKILLS: khi giao đúng DẠNG XX / SKIMMING / SCANNING
    // -> Chỉ tính "✅ Đã xong" khi có bài nộp khớp hoặc log thực sự làm PRACTICE của đúng Dạng/Kỹ năng đó (loại hoàn toàn các log mở Trang chủ / Chăm Hoa!)
    if (isReadingSkillsSite && (matchedPreset || specificTargets.length > 0 || /\b(skimming|scanning)\b/i.test(asg.title || ''))) {
      const readingKeyMatch = (txt) => {
        if (matchedPreset) return matchesPresetText(txt);
        if (specificTargets.length > 0) {
          const foundP = extractPracticeNumbers(txt);
          if (foundP.length > 0 && specificTargets.every((tp) => foundP.some((fp) => fp.kind === tp.kind && fp.num === tp.num))) return true;
        }
        if (/\bskimming\b/i.test(asg.title || '') && /\bskimming\b/i.test(String(txt || ''))) return true;
        if (/\bscanning\b/i.test(asg.title || '') && /\bscanning\b/i.test(String(txt || ''))) return true;
        return false;
      };
      const matchedSubs = siteSubs.filter((sub) => readingKeyMatch(sub.topic));
      const matchedPracticeLogs = siteLogs.filter((l) => readingKeyMatch(l.content) && /\bpractice\b/i.test(String(l.content || '')));

      const reqNums = (matchedPreset && Array.isArray(matchedPreset.practiceNums) && matchedPreset.practiceNums.length)
        ? matchedPreset.practiceNums
        : null;
      if (reqNums) {
        const extractPNums = (txt) => {
          const set = new Set();
          const re = /\bpractice\s*0*(\d+)\b/gi;
          let m;
          while ((m = re.exec(String(txt || ''))) !== null) set.add(Number(m[1]));
          return set;
        };
        const doneSet = new Set();
        matchedSubs.forEach((sub) => extractPNums(sub.topic).forEach((n) => doneSet.add(n)));
        const reqLogs = matchedPracticeLogs.filter((l) => {
          const segs = String(l.content || '').split(/\s*[→>]\s*/).filter((seg) => readingKeyMatch(seg));
          const nums = new Set();
          segs.forEach((seg) => extractPNums(seg).forEach((n) => nums.add(n)));
          nums.forEach((n) => doneSet.add(n));
          return reqNums.some((n) => nums.has(n));
        });
        const mins = Math.round(reqLogs.reduce((acc, l) => acc + (Number(l.durationMin) || 0), 0) * 10) / 10;
        const doneCount = reqNums.filter((n) => doneSet.has(n)).length;
        if (doneCount >= reqNums.length) {
          return { status: 'done', minutes: mins, submissionsCount: doneCount, requiredCount: reqNums.length, lastSeen: (matchedSubs[0] && matchedSubs[0].time) || '' };
        }
        if (doneCount > 0) {
          return { status: 'in_progress', minutes: mins, submissionsCount: doneCount, requiredCount: reqNums.length, lastSeen: (matchedSubs[0] && matchedSubs[0].time) || '' };
        }
        return { status: 'pending', minutes: 0, submissionsCount: 0, requiredCount: reqNums.length, lastSeen: '' };
      }

      const mins = Math.round(matchedPracticeLogs.reduce((acc, l) => acc + (Number(l.durationMin) || 0), 0) * 10) / 10;
      if (matchedSubs.length > 0 || (matchedPracticeLogs.length > 0 && mins >= 3)) {
        return { status: 'done', minutes: mins, submissionsCount: matchedSubs.length, lastSeen: (matchedSubs[0] && matchedSubs[0].time) || '' };
      }
      if (matchedPracticeLogs.length > 0) {
        return { status: 'in_progress', minutes: mins, submissionsCount: 0, lastSeen: '' };
      }
      return { status: 'pending', minutes: 0, submissionsCount: 0, lastSeen: '' };
    }

    // 3B2. Dải nhiều PRACTICE của VSTEP Listening (VD: "PART 02 – PRACTICE 01 - 04")
    if (isListeningSkillsSite && matchedPreset && Array.isArray(matchedPreset.practiceNums) && matchedPreset.practiceNums.length > 0) {
      const reqNums = matchedPreset.practiceNums;
      const partKey = cleanNorm(matchedPreset.match[0] || '');
      const extractPNums = (txt) => {
        const set = new Set();
        const re = /\bpractice\s*0*(\d+)\b/gi;
        let m;
        while ((m = re.exec(String(txt || ''))) !== null) set.add(Number(m[1]));
        return set;
      };
      const doneSet = new Set();
      const touchedSet = new Set();
      const matchedSubs = siteSubs.filter((sub) => {
        const nt = cleanNorm(sub.topic);
        if (partKey && !nt.includes(partKey)) return false;
        const nums = extractPNums(sub.topic);
        if (!reqNums.some((n) => nums.has(n))) return false;
        nums.forEach((n) => doneSet.add(n));
        return true;
      });
      const reqLogs = siteLogs.filter((l) => {
        const segs = String(l.content || '').split(/\s*[→>]\s*/).filter((seg) => !partKey || cleanNorm(seg).includes(partKey));
        const nums = new Set();
        segs.forEach((seg) => extractPNums(seg).forEach((n) => nums.add(n)));
        nums.forEach((n) => touchedSet.add(n));
        return reqNums.some((n) => nums.has(n));
      });
      const mins = Math.round(reqLogs.reduce((acc, l) => acc + (Number(l.durationMin) || 0), 0) * 10) / 10;
      const doneCount = reqNums.filter((n) => doneSet.has(n)).length;
      const touchedCount = reqNums.filter((n) => touchedSet.has(n)).length;
      if (doneCount >= reqNums.length) {
        return { status: 'done', minutes: mins, submissionsCount: doneCount, requiredCount: reqNums.length, lastSeen: (matchedSubs[0] && matchedSubs[0].time) || '' };
      }
      if (doneCount > 0 || touchedCount > 0) {
        return { status: 'in_progress', minutes: mins, submissionsCount: doneCount, requiredCount: reqNums.length, lastSeen: (matchedSubs[0] && matchedSubs[0].time) || '' };
      }
      return { status: 'pending', minutes: 0, submissionsCount: 0, requiredCount: reqNums.length, lastSeen: '' };
    }

    // 3C. Khớp ĐÍCH DANH số bài (vd: PRACTICE 08 / DẠNG 03 / LESSON 05)
    // -> Nếu học viên đã làm ĐÚNG bài này TRƯỚC lúc cô bấm giao lên web thì vẫn tự động ghi nhận!
    const isExplicitMatch = (rawText) => {
      const txt = String(rawText || '').trim();
      if (!txt || !isCompatibleText(txt)) return false;
      if (matchedPreset && matchesPresetText(txt)) return true;
      if (specificTargets.length > 0) {
        const foundP = extractPracticeNumbers(txt);
        if (foundP.length > 0 && specificTargets.every((tp) => foundP.some((fp) => fp.kind === tp.kind && fp.num === tp.num))) {
          return true;
        }
      }
      return false;
    };

    const matchedSubs = siteSubs.filter((sub) => {
      if (isExplicitMatch(sub.topic)) return true;
      const t = parseFlexibleTsMs(sub.time);
      if (minMs && t && t < minMs) return false;
      return isCompatibleText(sub.topic);
    });
    const matchedLogs = siteLogs.filter((l) => {
      if (isExplicitMatch(l.content)) return true;
      const t = parseFlexibleTsMs(l.lastSeen || l.startTime);
      if (minMs && t && t < minMs) return false;
      // Trên Listening Skills nếu bài giao có chỉ định số PRACTICE cụ thể -> log chỉ mở Home/Lý thuyết không ghi số PRACTICE chỉ tính Đang làm
      if (isListeningSkillsSite && specificTargets.length > 0) {
        const foundP = extractPracticeNumbers(l.content);
        if (!foundP.some(fp => fp.kind === 'practice')) return false;
      }
      return isCompatibleText(l.content);
    });
    const mins = Math.round(matchedLogs.reduce((acc, l) => acc + (Number(l.durationMin) || 0), 0) * 10) / 10;

    if (matchedSubs.length > 0) {
      return { status: 'done', minutes: mins, submissionsCount: matchedSubs.length, lastSeen: (matchedSubs[0] && matchedSubs[0].time) || '' };
    }
    if (isListeningSkillsSite && specificTargets.length > 0) {
      // Listening Practice cụ thể: nếu có log đúng PRACTICE XX nhưng chưa bấm nộp -> Đang làm (chỉ tính Xong khi bấm nộp có điểm!)
      if (matchedLogs.length > 0 || mins > 0) {
        return { status: 'in_progress', minutes: mins, submissionsCount: 0, lastSeen: '' };
      }
      return { status: 'pending', minutes: 0, submissionsCount: 0, lastSeen: '' };
    }
    if (mins >= 5 || matchedLogs.length >= 2) {
      return { status: 'done', minutes: mins, submissionsCount: 0, lastSeen: '' };
    }
    if (matchedLogs.length > 0 || mins > 0) {
      return { status: 'in_progress', minutes: mins, submissionsCount: 0, lastSeen: '' };
    }
    // Chỉ giữ trạng thái backend cho bài giao rất cũ (> 28 ngày, ngoài cửa sổ 30 ngày)
    if (fallbackBackend && fallbackBackend.status === 'done' && createdMs > 0 && createdMs < Date.now() - 28 * 24 * 3600 * 1000) {
      return fallbackBackend;
    }
    return { status: 'pending', minutes: 0, submissionsCount: 0, lastSeen: '' };
  }

  function normalizeSiteToken(str) {
    return stripTones(str).replace(/[^a-z0-9]/g, '');
  }

  function getDisplaySiteTitle(siteId, rawSiteName) {
    const idStr = String(siteId || '').trim();
    const rawStr = String(rawSiteName || '').trim();
    const tok = normalizeSiteToken(rawStr);
    const idTok = normalizeSiteToken(idStr);
    const mod = CATALOG.find((m) =>
      (idStr && m.id === idStr) ||
      (tok && normalizeSiteToken(m.siteName) === tok) ||
      (tok && normalizeSiteToken(m.id) === tok) ||
      (idTok && normalizeSiteToken(m.id) === idTok)
    );
    if (mod) {
      if (/^SPEAKING PART 0?\d/i.test(mod.title) && (mod.level === 'B1' || mod.level === 'B2') && !/\bB[12]\b/.test(mod.title)) {
        return `${mod.title} (${mod.level})`;
      }
      return mod.title;
    }
    return rawStr || idStr;
  }

  function inferClassLevel(code) {
    const c = String(code || '').toUpperCase().trim();
    if (/^(TOEIC|TC|TO)/i.test(c)) return 'TOEIC';
    if (state.classMeta[c] && state.classMeta[c].level) return state.classMeta[c].level;
    return /^B2/i.test(c) ? 'B2' : 'B1';
  }

  function getSkillMeta(skillId) {
    return SKILL_GROUPS.find(s => s.id === skillId) || SKILL_GROUPS[0];
  }

  function canStudentAccess(mod, studentLevel) {
    if (!mod) return false;
    if (mod.level === 'ALL') return true;
    if (mod.level === 'BOTH') return studentLevel === 'B1' || studentLevel === 'B2';
    return mod.level === studentLevel;
  }

  function parseAllowedSitesSet(rawAllowed) {
    const s = String(rawAllowed == null ? 'ALL' : rawAllowed).trim();
    if (!s || s.toUpperCase() === 'ALL') return null; // null = mở tất cả web thuộc khóa
    if (s.toUpperCase() === 'NONE') return new Set();
    return new Set(s.split(',').map(x => x.trim()).filter(Boolean));
  }

  function isModuleUnlockedForStudent(mod, student) {
    if (!mod || !student) return false;
    if (!canStudentAccess(mod, student.level)) return false;
    const set = parseAllowedSitesSet(student.allowedSites);
    if (set === null) return true;
    return set.has(mod.id);
  }

  function showToast(msg, type = 'info') {
    const wrap = $('toast-container');
    if (!wrap) return;
    const el = document.createElement('div');
    el.className = 'toast ' + type;
    const icon = type === 'success' ? 'fa-circle-check' : (type === 'error' ? 'fa-circle-exclamation' : 'fa-circle-info');
    el.innerHTML = `<i class="fa-solid ${icon}"></i><span>${esc(msg)}</span>`;
    wrap.appendChild(el);
    setTimeout(() => {
      el.style.opacity = '0';
      el.style.transform = 'translateX(16px)';
      el.style.transition = 'all 0.2s';
      setTimeout(() => el.remove(), 220);
    }, 3400);
  }

  // ==========================================================================
  // API CLIENT (FETCH JSON + JSONP FALLBACK FOR GOOGLE APPS SCRIPT)
  // ==========================================================================
  function fetchViaJsonp(url) {
    return new Promise((resolve, reject) => {
      const cb = '__elpCb_' + Date.now() + '_' + Math.floor(Math.random() * 100000);
      const script = document.createElement('script');
      let done = false;
      const cleanup = () => {
        try { delete window[cb]; } catch (_) { window[cb] = undefined; }
        if (script.parentNode) script.parentNode.removeChild(script);
      };
      const timer = setTimeout(() => {
        if (!done) {
          done = true;
          cleanup();
          reject(new Error('Kết nối tới máy chủ Google Sheet quá thời gian chờ.'));
        }
      }, 22000);
      window[cb] = (data) => {
        if (!done) {
          done = true;
          clearTimeout(timer);
          cleanup();
          resolve(data);
        }
      };
      script.onerror = () => {
        if (!done) {
          done = true;
          clearTimeout(timer);
          cleanup();
          reject(new Error('Không thể kết nối tới Google Apps Script.'));
        }
      };
      script.src = url + (url.indexOf('?') === -1 ? '?' : '&') + 'callback=' + encodeURIComponent(cb);
      document.head.appendChild(script);
    });
  }

  async function apiGet(params) {
    const qs = new URLSearchParams();
    Object.keys(params || {}).forEach((k) => {
      if (params[k] !== undefined && params[k] !== null) {
        qs.set(k, String(params[k]));
      }
    });
    qs.set('_t', String(Date.now()));
    const url = CFG.API_URL + '?' + qs.toString();
    try {
      const res = await fetch(url, { method: 'GET', redirect: 'follow' });
      if (!res.ok) throw new Error('HTTP ' + res.status);
      return await res.json();
    } catch (_) {
      return await fetchViaJsonp(url);
    }
  }

  async function apiPost(payload) {
    try {
      const res = await fetch(CFG.API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify(payload || {}),
        redirect: 'follow'
      });
      if (!res.ok) throw new Error('HTTP ' + res.status);
      const data = await res.json();
      if (data && typeof data === 'object') return data;
    } catch (_) {}
    return await apiGet(payload);
  }

  // ==========================================================================
  // SAME-ORIGIN SSO STORAGE FOR ALL 30 GITHUB PAGES SITES
  // ==========================================================================
  function writeStudentSSO(student) {
    try {
      const payload = {
        studentKey: student.studentKey,
        studentName: student.studentName,
        classCode: student.classCode,
        classPassword: student.classPassword || '',
        level: student.level,
        email: student.email,
        allowedSites: student.allowedSites || 'ALL',
        isDemo: !!(student.isDemo || String(student.classCode || '').toUpperCase() === 'DEMO'),
        isTeacher: false,
        updatedAt: Date.now()
      };
      localStorage.setItem(CFG.SSO_STORAGE_KEY, JSON.stringify(payload));
    } catch (_) {}
  }

  function writeTeacherSSO(teacher) {
    try {
      const payload = {
        studentName: teacher.id || 'PTMN',
        classCode: 'GV',
        level: 'ALL',
        email: '',
        isTeacher: true,
        updatedAt: Date.now()
      };
      localStorage.setItem(CFG.SSO_STORAGE_KEY, JSON.stringify(payload));
      if (teacher.remember) {
        localStorage.setItem(CFG.TEACHER_SESSION_KEY, JSON.stringify({ id: teacher.id, key: teacher.key, savedAt: Date.now() }));
      }
    } catch (_) {}
  }

  function clearSSO() {
    try {
      localStorage.removeItem(CFG.SSO_STORAGE_KEY);
      localStorage.removeItem(CFG.TEACHER_SESSION_KEY);
    } catch (_) {}
  }

  function seedChildSiteLocalStorage(mod, identity) {
    if (!mod || !identity) return;
    const name = identity.studentName || '';
    const cls = identity.classCode || '';
    if (!name) return;

    try {
      // Seed các key riêng của trang web đích trên cùng origin github.io
      (mod.storageKeys || []).forEach((spec) => {
        if (spec.indexOf('pair:') === 0) {
          const parts = spec.slice(5).split('|');
          if (parts[0]) localStorage.setItem(parts[0], name);
          if (parts[1] && cls) localStorage.setItem(parts[1], cls);
        } else if (spec.indexOf('json:') === 0) {
          const k = spec.slice(5);
          const existing = JSON.parse(localStorage.getItem(k) || '{}');
          existing.name = name;
          existing.studentName = name;
          existing.fullName = name;
          existing.class = cls;
          existing.classCode = cls;
          existing.className = cls;
          existing.studentClass = cls;
          localStorage.setItem(k, JSON.stringify(existing));
        }
      });

      // Seed luôn cache tab của vstep_access_tracker cho site đích
      if (!identity.isTeacher) {
        sessionStorage.setItem('vstep_unified_login_cache_' + mod.id, JSON.stringify({
          studentName: name,
          classCode: cls,
          updatedAt: Date.now()
        }));
      } else {
        localStorage.setItem('vstep_unified_teacher_flag_' + mod.id, '1');
      }
    } catch (_) {}
  }

  function launchModule(modId, openInNewTab) {
    const mod = CATALOG.find(m => m.id === modId);
    if (!mod) return;

    // CHẶN TUYỆT ĐỐI HỌC VIÊN TRUY CẬP TRÁI TRÌNH ĐỘ HOẶC CHƯA ĐƯỢC MỞ CHO LỚP
    if (state.mode === 'student' && state.student) {
      if (!canStudentAccess(mod, state.student.level)) {
        showToast(
          `Nội dung này chỉ dành cho Khóa ${mod.level}. Tài khoản của bạn thuộc Khóa ${state.student.level}!`,
          'error'
        );
        return;
      }
      if (!isModuleUnlockedForStudent(mod, state.student)) {
        showToast(
          `Trang "${mod.title}" chưa được Miss Nguyệt mở khóa cho Lớp ${state.student.classCode}!`,
          'error'
        );
        return;
      }
      // Trong chế độ Xem thử của Giáo viên -> giữ nguyên SSO Giáo viên để không bị khóa ngược
      if (state.teacherPreview && state.teacher) {
        writeTeacherSSO(state.teacher);
        openInNewTab = true;
      } else {
        writeStudentSSO(state.student);
        seedChildSiteLocalStorage(mod, state.student);
      }
    } else if (state.mode === 'teacher' && state.teacher) {
      writeTeacherSSO(state.teacher);
      seedChildSiteLocalStorage(mod, { studentName: state.teacher.id, classCode: 'GV', isTeacher: true });
    }

    const targetUrl = mod.url + (mod.url.indexOf('#') === -1 ? '#from=elearning-profile' : '');
    if (openInNewTab) {
      window.open(targetUrl, '_blank', 'noopener');
    } else {
      window.location.href = targetUrl;
    }
  }

  // ==========================================================================
  // BOOTSTRAP & PORTAL CONFIG
  // ==========================================================================
  async function loadPortalConfig() {
    try {
      const res = await apiGet({ action: 'portal_config' });
      if (res && res.ok && Array.isArray(res.classes)) {
        state.apiReadyV4 = true;
        state.portalConfig = res;
        state.registeredMap = res.registeredMap || {};
        res.classes.forEach((c) => {
          const code = String(c.code || '').toUpperCase().trim();
          if (!code || EXCLUDED_CLASSES.has(code)) return;
          const seenSlugs = new Set();
          const mergedRoster = [];
          const pushRosterName = (rawName) => {
            let name = String(rawName || '').replace(/\s+/g, ' ').trim();
            if (!name) return;
            const aliasHit = STUDENT_NAME_ALIASES[code + '|' + slugKey(name)];
            if (aliasHit) name = aliasHit;
            const slug = slugKey(name);
            if (!slug || seenSlugs.has(slug)) return;
            if (EXCLUDED_STUDENT_KEYS.has(code + '|' + slug) || LOCKED_EXAM_STUDENT_KEYS.has(code + '|' + slug)) return;
            seenSlugs.add(slug);
            mergedRoster.push(name);
          };
          ((window.DEFAULT_ROSTERS && window.DEFAULT_ROSTERS[code]) || []).forEach(pushRosterName);
          (c.students || []).forEach(pushRosterName);
          state.rosters[c.code] = mergedRoster;
          state.classMeta[c.code] = Object.assign({}, state.classMeta[c.code] || {}, {
            code: c.code,
            level: c.level || inferClassLevel(c.code),
            active: !!c.active
          });
        });
        $('api-version-notice').classList.add('hidden');
      } else {
        // Apps Script chưa cập nhật lên v4.0 (vẫn đang chạy v3.1)
        state.apiReadyV4 = false;
        showApiUpgradeNotice();
      }
    } catch (_) {
      // Mạng chậm hoặc chưa cập nhật
    }
    updateLoginClassPlaceholder();
  }

  function showApiUpgradeNotice() {
    const el = $('api-version-notice');
    if (!el) return;
    el.innerHTML = `
      <i class="fa-solid fa-triangle-exclamation"></i>
      <strong>Lưu ý cho Miss Nguyệt:</strong> Google Apps Script đang chạy bản cũ (v3.1).
      Cô hãy dán file <code>GOOGLE_SHEET_ACCESS_LOGGER.gs</code> bản <strong>v4.0</strong> vào Google Sheet Tổng và bấm <em>Deploy → New version</em> để kích hoạt đăng nhập Email & Giao bài tập nhé!
    `;
    el.classList.remove('hidden');
  }

  function renderLoginQuote() {
    if (!QUOTES.length) return;
    const idx = Math.floor(Date.now() / (1000 * 60 * 60 * 24)) % QUOTES.length;
    const q = QUOTES[idx];
    $('login-quote-en').textContent = `"${q.en}"`;
    $('login-quote-vi').textContent = `"${q.vi}"`;
  }

  function normalizeClassInput(raw) {
    return String(raw || '').replace(/^(LỚP|LOP|CLASS)\s*/i, '').replace(/\s+/g, '').toUpperCase().trim();
  }

  function getLoginRosterForClass(classCode) {
    const cls = normalizeClassInput(classCode);
    if (!cls || EXCLUDED_CLASSES.has(cls)) return [];
    const raw = (state.rosters && state.rosters[cls]) || (window.DEFAULT_ROSTERS && window.DEFAULT_ROSTERS[cls]) || [];
    const seen = new Set();
    const out = [];
    raw.forEach((rawName) => {
      let name = String(rawName || '').replace(/\s+/g, ' ').trim();
      if (!name) return;
      const aliasHit = STUDENT_NAME_ALIASES[cls + '|' + slugKey(name)];
      if (aliasHit) name = aliasHit;
      const slug = slugKey(name);
      if (!slug || seen.has(slug)) return;
      if (EXCLUDED_STUDENT_KEYS.has(cls + '|' + slug) || LOCKED_EXAM_STUDENT_KEYS.has(cls + '|' + slug)) return;
      seen.add(slug);
      out.push(name);
    });
    return out;
  }

  function getSelectedLoginStudentName() {
    const selWrap = $('login-student-select-wrap');
    const sel = $('login-student-select');
    const inp = $('login-student-input');
    if (selWrap && !selWrap.classList.contains('hidden') && sel) {
      return String(sel.value || '').replace(/\s+/g, ' ').trim();
    }
    return String((inp && inp.value) || '').replace(/\s+/g, ' ').trim();
  }

  function populateLoginStudentDropdown() {
    const selWrap = $('login-student-select-wrap');
    const inpWrap = $('login-student-input-wrap');
    const sel = $('login-student-select');
    const inp = $('login-student-input');
    if (!sel || !inp || !selWrap || !inpWrap) return;

    const cls = normalizeClassInput($('login-class-input').value);
    const roster = getLoginRosterForClass(cls);
    const isToeicClass = !!(cls && inferClassLevel(cls) === 'TOEIC');
    const isCustomFallback = cls === 'DEMO' || isToeicClass || (cls && state.classMeta && state.classMeta[cls] && roster.length === 0);

    if (isCustomFallback) {
      selWrap.classList.add('hidden');
      sel.required = false;
      inpWrap.classList.remove('hidden');
      inp.required = true;
      inp.placeholder = isToeicClass ? 'Nhập đúng họ và tên đầy đủ có dấu...' : 'Ví dụ: Nguyễn Văn An';
      updateStudentEmailPill();
      return;
    }

    inpWrap.classList.add('hidden');
    inp.required = false;
    selWrap.classList.remove('hidden');
    sel.required = true;

    const prevVal = sel.value;
    if (!cls) {
      sel.disabled = true;
      sel.innerHTML = `<option value="">-- Nhập Mã lớp ở bước 2 trước để chọn tên --</option>`;
    } else if (!roster.length) {
      sel.disabled = true;
      sel.innerHTML = `<option value="">-- Nhập đúng Mã lớp (VD: CB219, CB220, B212, TOEIC) --</option>`;
    } else {
      sel.disabled = false;
      sel.innerHTML = `<option value="">-- Chọn Họ và tên của bạn (${roster.length} học viên) --</option>` +
        roster.map(name => `<option value="${esc(name)}">${esc(name)}</option>`).join('');
      if (prevVal && roster.includes(prevVal)) {
        sel.value = prevVal;
      }
    }
    updateStudentEmailPill();
  }

  function updateLoginClassPlaceholder() {
    const clsInput = $('login-class-input');
    if (!clsInput) return;
    if (state.selectedLevel === 'TOEIC') {
      clsInput.placeholder = 'Ví dụ: TOEIC';
    } else if (state.selectedLevel === 'B2') {
      clsInput.placeholder = 'Ví dụ: B212';
    } else {
      clsInput.placeholder = 'Ví dụ: CB219, CB220, ONB103...';
    }
    populateLoginStudentDropdown();
  }

  function updateStudentEmailPill() {
    const cls = normalizeClassInput($('login-class-input').value);
    const name = getSelectedLoginStudentName();
    const pill = $('student-email-status-pill');
    const hint = $('login-email-hint');
    hideFirstLoginConfirm();

    if (!cls || name.length < 2) {
      pill.classList.add('hidden');
      return;
    }
    const key = cls + '|' + slugKey(name);
    if (state.registeredMap[key]) {
      pill.className = 'email-status-pill registered';
      pill.innerHTML = '<i class="fa-solid fa-lock"></i> Đã đăng ký email';
      hint.textContent = 'Nhập đúng địa chỉ email bạn đã đăng ký ở lần đầu để mở hồ sơ.';
    } else {
      pill.className = 'email-status-pill new';
      pill.innerHTML = '<i class="fa-solid fa-sparkles"></i> Đăng nhập lần đầu';
      hint.textContent = 'Lần đầu đăng nhập: nhập email cá nhân của bạn (VD: @gmail.com) để kích hoạt & bảo vệ hồ sơ.';
    }
  }

  function hideFirstLoginConfirm() {
    state.pendingConfirmEmail = null;
    $('first-login-confirm-box').classList.add('hidden');
  }

  function showLoginError(elId, msg) {
    const el = $(elId);
    if (!msg) {
      el.classList.add('hidden');
      el.textContent = '';
      return;
    }
    el.innerHTML = `<i class="fa-solid fa-circle-exclamation"></i><span>${esc(msg)}</span>`;
    el.classList.remove('hidden');
  }

  // ==========================================================================
  // STUDENT LOGIN FLOW (WITH EMAIL VERIFICATION & FIRST-TIME BINDING)
  // ==========================================================================
  async function submitStudentLogin(registerMode) {
    showLoginError('student-login-error', '');
    const level = state.selectedLevel;
    const classCode = normalizeClassInput($('login-class-input').value);
    const classPassword = ($('login-class-password-input').value || '').trim();
    let studentName = getSelectedLoginStudentName();
    const email = ($('login-email-input').value || '').trim().toLowerCase();

    if (!classCode || classCode.length < 2) {
      showLoginError('student-login-error', 'Vui lòng nhập Mã lớp của bạn (ví dụ: CB219, B212).');
      return;
    }
    if (!classPassword) {
      showLoginError('student-login-error', 'Vui lòng nhập Mật khẩu lớp do Miss Nguyệt cấp.');
      return;
    }
    if (!studentName || studentName.length < 2) {
      showLoginError('student-login-error', 'Vui lòng chọn Họ và tên của bạn trong danh sách lớp.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
      showLoginError('student-login-error', 'Vui lòng nhập đúng định dạng Email (ví dụ: tenban@gmail.com).');
      return;
    }
    const studentLoginKey = classCode + '|' + slugKey(studentName);
    const expiredCls = getExpiredClassInfo(classCode);
    if (expiredCls) {
      showLoginError('student-login-error', `Lớp ${classCode} đã hết thời hạn truy cập (đến hết ngày ${expiredCls.displayUntil}) và đã được tự động khóa. Vui lòng liên hệ Miss Nguyệt nếu cần gia hạn.`);
      return;
    }
    if (LOCKED_EXAM_STUDENT_KEYS.has(studentLoginKey)) {
      showLoginError('student-login-error', 'Tài khoản của bạn đã được Miss Nguyệt khóa quyền truy cập sau khi hoàn thành kỳ thi. Nếu cần hỗ trợ thêm, vui lòng liên hệ Miss Nguyệt.');
      return;
    }
    if (EXCLUDED_CLASSES.has(classCode) || EXCLUDED_STUDENT_KEYS.has(studentLoginKey)) {
      showLoginError('student-login-error', 'Tài khoản này không còn nằm trong danh sách lớp hiện tại. Vui lòng liên hệ Miss Nguyệt nếu cần hỗ trợ.');
      return;
    }

    // Tài khoản Học viên Giả định (DEMO) dành riêng cho Miss Nguyệt kiểm thử (không ghi Google Sheet học viên thật)
    if (classCode === 'DEMO') {
      if (classPassword.toUpperCase() !== 'DEMO@2026') {
        showLoginError('student-login-error', 'Mật khẩu tài khoản học viên giả định (DEMO) là: DEMO@2026');
        return;
      }
      hideFirstLoginConfirm();
      state.mode = 'student';
      state.student = {
        studentKey: 'DEMO|' + slugKey(studentName),
        studentName: studentName || 'Học Viên Mẫu (Test)',
        classCode: 'DEMO',
        classPassword: 'DEMO@2026',
        level: level || 'B1',
        email: email || 'demo@missnguyet.test',
        allowedSites: 'ALL',
        isDemo: true
      };
      writeStudentSSO(state.student);
      showToast(`🧪 Đã vào chế độ Học viên giả định (${state.student.studentName} – Khóa ${state.student.level})! Dữ liệu không ghi vào Google Sheet học viên thật.`, 'success');
      enterStudentApp();
      return;
    }

    const expectedClassLevel = inferClassLevel(classCode);
    if (level !== expectedClassLevel) {
      showLoginError(
        'student-login-error',
        `Lớp ${classCode} thuộc Khóa ${expectedClassLevel}, không thuộc Khóa ${level}. Vui lòng chọn đúng Khóa học!`
      );
      return;
    }

    // Với lớp nhập tay có sẵn danh sách (VD: Khóa TOEIC): bắt buộc nhập đúng họ tên trong danh sách (không phân biệt hoa/thường & chuẩn hóa dấu NFC)
    const inpWrap = $('login-student-input-wrap');
    if (inpWrap && !inpWrap.classList.contains('hidden')) {
      const roster = getLoginRosterForClass(classCode);
      if (roster.length > 0) {
        const normExact = (s) => String(s || '').normalize('NFC').replace(/\s+/g, ' ').trim().toLowerCase();
        const exactMatch = roster.find((n) => normExact(n) === normExact(studentName));
        if (!exactMatch) {
          showLoginError(
            'student-login-error',
            `Họ và tên "${studentName}" không khớp với danh sách lớp ${classCode}. Vui lòng nhập đúng họ tên đầy đủ (có dấu) như trong danh sách hoặc liên hệ Miss Nguyệt!`
          );
          return;
        }
        studentName = exactMatch;
      }
    }

    const btn = $('btn-student-submit');
    const confirmBtn = $('btn-confirm-register-email');
    btn.disabled = true;
    if (confirmBtn) confirmBtn.disabled = true;
    btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Đang xác thực Mật khẩu lớp & Email...';

    try {
      const res = await apiGet({
        action: 'student_login',
        level,
        classCode,
        classPassword,
        studentName,
        email,
        registerMode: registerMode ? '1' : '0'
      });

      if (!res || (!res.ok && !res.code && res.service)) {
        showApiUpgradeNotice();
        showLoginError(
          'student-login-error',
          'Hệ thống Google Sheet chưa được nâng cấp lên bản mới nhất nên chưa thể xác thực Mật khẩu lớp & Email. Vui lòng báo Miss Nguyệt cập nhật Apps Script (mất 1 phút).'
        );
        return;
      }

      if (res.ok && res.student) {
        hideFirstLoginConfirm();
        state.mode = 'student';
        const effectiveLevel = /^(TOEIC|TC|TO)/i.test(res.student.classCode || classCode)
          ? 'TOEIC'
          : (res.student.level || inferClassLevel(classCode));
        state.student = Object.assign({}, res.student, { level: effectiveLevel, classPassword });
        writeStudentSSO(state.student);
        showToast(
          res.isNew
            ? `Đã kích hoạt hồ sơ với email ${res.student.email}!`
            : `Chào mừng ${res.student.studentName} quay trở lại!`,
          'success'
        );
        enterStudentApp();
        return;
      }

      if (res.code === 'NEEDS_CONFIRM') {
        state.pendingConfirmEmail = email;
        $('confirm-email-desc').innerHTML = `
          Đây là lần đăng nhập đầu tiên của <strong>${esc(studentName)} (${esc(classCode)} – Khóa ${esc(level)})</strong>.<br>
          Vui lòng kiểm tra kỹ địa chỉ email: <strong>${esc(email)}</strong>. Sau khi xác nhận, bạn sẽ dùng đúng email này cho các lần đăng nhập sau.
        `;
        $('first-login-confirm-box').classList.remove('hidden');
        return;
      }

      showLoginError('student-login-error', res.error || 'Không thể đăng nhập. Vui lòng thử lại.');
    } catch (err) {
      showLoginError('student-login-error', err.message || 'Lỗi kết nối máy chủ.');
    } finally {
      btn.disabled = false;
      if (confirmBtn) confirmBtn.disabled = false;
      btn.innerHTML = '<i class="fa-solid fa-right-to-bracket"></i> Mở Hồ Sơ Học Tập';
    }
  }

  // ==========================================================================
  // TEACHER LOGIN FLOW
  // ==========================================================================
  async function submitTeacherLogin(evt) {
    if (evt) evt.preventDefault();
    showLoginError('teacher-login-error', '');
    const id = ($('teacher-id-input').value || '').trim().toUpperCase();
    const key = ($('teacher-key-input').value || '').trim();
    const remember = $('teacher-remember-check').checked;

    if (!['PTMN', 'GV', 'MISSNGUYET', 'ADMIN'].includes(id)) {
      showLoginError('teacher-login-error', 'Mã giáo viên không đúng (nhập PTMN hoặc GV).');
      return;
    }
    if (key !== CFG.TEACHER_KEY) {
      showLoginError('teacher-login-error', 'Mật mã quản lý chưa chính xác.');
      return;
    }

    state.mode = 'teacher';
    state.teacher = { id, key, remember };
    writeTeacherSSO(state.teacher);
    showToast('Đăng nhập chế độ Giáo viên thành công!', 'success');
    enterTeacherApp();
  }

  // ==========================================================================
  // FLOWER GARDEN ("CHĂM HOA CHĂM HỌC") BRIDGE
  // ==========================================================================
  window.showToast = showToast;

  window.ELEARNING_GARDEN_IDENTITY = function () {
    if ((state.mode === 'teacher' || state.teacherPreview) && state.teacher) {
      return { isTeacher: true, studentName: 'Cô Nguyệt', classCode: 'GV' };
    }
    if (state.mode === 'student' && state.student) {
      return {
        isTeacher: false,
        studentName: state.student.studentName || '',
        classCode: state.student.classCode || ''
      };
    }
    return null;
  };

  window.VSTEP_CURRENT_SCREEN = function () {
    if (state.mode === 'student' && state.studentTab === 'st-garden') return 'garden';
    if (state.mode === 'teacher' && state.teacherTab === 'tc-garden') return 'garden';
    return 'other';
  };

  window.VSTEP_OPEN_GARDEN = function () {
    if (state.mode === 'student') switchStudentTab('st-garden');
    else if (state.mode === 'teacher') switchTeacherTab('tc-garden');
  };

  function mountFlowerGarden(hostId) {
    const stHost = $('st-garden-host');
    const tcHost = $('tc-garden-host');
    if (stHost) stHost.classList.remove('garden-dedicated-view');
    if (tcHost) tcHost.classList.remove('garden-dedicated-view');

    const activeHost = $(hostId);
    if (!activeHost) return;
    activeHost.classList.add('garden-dedicated-view');

    if (window.FlowerGarden) {
      try {
        if (typeof window.FlowerGarden.ensureGardenContainerDom === 'function') {
          window.FlowerGarden.ensureGardenContainerDom();
        }
        if (typeof window.FlowerGarden.checkAccountChange === 'function') {
          window.FlowerGarden.checkAccountChange();
        } else if (typeof window.FlowerGarden.loadState === 'function') {
          window.FlowerGarden.loadState();
        }
        if (typeof window.FlowerGarden.checkDailyLoginReward === 'function') {
          window.FlowerGarden.checkDailyLoginReward();
        }
        if (typeof window.FlowerGarden.render === 'function') {
          window.FlowerGarden.render();
        }
      } catch (e) {
        console.warn('FlowerGarden mount warning:', e);
      }
    }
  }

  function syncFlowerGardenAccount() {
    if (window.FlowerGarden && typeof window.FlowerGarden.checkAccountChange === 'function') {
      try {
        window.FlowerGarden.checkAccountChange();
      } catch (e) {}
    }
  }

  // ==========================================================================
  // STUDENT APPLICATION VIEW
  // ==========================================================================
  function enterStudentApp() {
    $('login-screen').classList.add('hidden');
    $('app-shell').classList.remove('hidden');
    $('student-workspace').classList.remove('hidden');
    $('teacher-workspace').classList.add('hidden');

    const st = state.student;
    const badge = $('topbar-identity-badge');
    badge.className = 'identity-pill ' + (st.level === 'B2' ? 'b2' : 'b1');
    badge.innerHTML = `
      <i class="fa-solid fa-user-graduate"></i>
      <span>${esc(st.studentName)}</span>
      <span>•</span>
      <span>${esc(st.classCode)} (${esc(st.level)})</span>
    `;

    renderStudentNav();
    state.hwReminderShown = false;
    switchStudentTab('st-overview');
    // Hiển thị lời chào ngay lập tức trong lúc chờ Google Sheet tải thống kê chi tiết
    const hero = $('st-hero-card');
    if (hero) {
      hero.className = 'hero-card ' + (st.level === 'B2' ? 'level-b2' : 'level-b1');
      hero.innerHTML = `
        <div>
          <span class="hero-pill"><i class="fa-solid fa-shield-check"></i> LỘ TRÌNH KHÓA ${esc(st.level)} • LỚP ${esc(st.classCode)}</span>
          <h1>Xin chào, ${esc(st.studentName)}! 👋</h1>
          <p><i class="fa-solid fa-spinner fa-spin"></i> Đang đồng bộ hồ sơ học tập & bài tập của bạn từ Google Sheet...</p>
        </div>
        <div class="hero-actions">
          <button type="button" class="hero-btn" id="hero-go-skills">
            <i class="fa-solid fa-rocket"></i> Chọn Kỹ Năng Để Học Ngay
          </button>
          <button type="button" class="hero-btn hero-btn-garden" id="hero-go-garden">
            <span>🌱</span> Chăm Hoa Chăm Học
          </button>
        </div>
      `;
      const goBtn = $('hero-go-skills');
      if (goBtn) goBtn.addEventListener('click', () => switchStudentTab('st-skills'));
      const goGardenBtn = $('hero-go-garden');
      if (goGardenBtn) goGardenBtn.addEventListener('click', () => switchStudentTab('st-garden'));
    }
    syncFlowerGardenAccount();
    renderStudentSkillPills();
    renderStudentCatalog(); // Hiện ngay các kỹ năng trong lúc tải thống kê
    loadStudentProfileData();
  }

  function renderStudentNav() {
    const pendingHw = (state.studentProfile && state.studentProfile.assignments || [])
      .filter(a => a.progress && a.progress.status !== 'done').length;
    const lessonCount = (state.studentProfile && state.studentProfile.lessonProgress && state.studentProfile.lessonProgress.length) || 0;
    const unreadMsg = getUnreadMessageCountForCurrentUser();
    const nav = $('main-nav-bar');
    nav.innerHTML = `
      <button type="button" class="nav-tab ${state.studentTab === 'st-overview' ? 'active' : ''}" data-sttab="st-overview">
        <i class="fa-solid fa-house-user"></i> Hồ sơ & Bài tập
        ${pendingHw > 0 ? `<span class="nav-badge">${pendingHw}</span>` : ''}
      </button>
      <button type="button" class="nav-tab ${state.studentTab === 'st-lessons' ? 'active' : ''}" data-sttab="st-lessons">
        <i class="fa-solid fa-book-open-reader"></i> Tiến độ bài học
        ${lessonCount > 0 ? `<span class="nav-badge" style="background:var(--indigo-600);">${lessonCount}</span>` : ''}
      </button>
      <button type="button" class="nav-tab ${state.studentTab === 'st-skills' ? 'active' : ''}" data-sttab="st-skills">
        <i class="fa-solid fa-compass"></i> Kỹ năng (${esc(state.student.level)})
      </button>
      <button type="button" class="nav-tab ${state.studentTab === 'st-notebook' ? 'active' : ''}" data-sttab="st-notebook">
        <i class="fa-solid fa-book-bookmark" style="color:#4f46e5;"></i> Sổ tay học tập
      </button>
      <button type="button" class="nav-tab ${state.studentTab === 'st-portfolio' ? 'active' : ''}" data-sttab="st-portfolio">
        <i class="fa-solid fa-folder-open"></i> Bài đã nộp
      </button>
      <button type="button" class="nav-tab ${state.studentTab === 'st-messages' ? 'active' : ''}" data-sttab="st-messages">
        <i class="fa-solid fa-envelope-open-text" style="color:#e11d48;"></i> Lời nhắn
        ${unreadMsg > 0 && state.studentTab !== 'st-messages' ? `<span class="nav-badge" style="background:#e11d48;">${unreadMsg}</span>` : ''}
      </button>
      <button type="button" class="nav-tab nav-tab-garden ${state.studentTab === 'st-garden' ? 'active' : ''}" data-sttab="st-garden">
        <span>🌱</span> Chăm Hoa
      </button>
    `;
    nav.querySelectorAll('[data-sttab]').forEach((btn) => {
      btn.addEventListener('click', () => switchStudentTab(btn.getAttribute('data-sttab')));
    });
    updateTopbarMessagesBadge();
  }

  function switchStudentTab(tabId) {
    state.studentTab = tabId;
    document.querySelectorAll('#student-workspace .tab-view').forEach(v => v.classList.add('hidden'));
    const map = {
      'st-overview': 'st-view-overview',
      'st-lessons': 'st-view-lessons',
      'st-skills': 'st-view-skills',
      'st-notebook': 'st-view-notebook',
      'st-portfolio': 'st-view-portfolio',
      'st-messages': 'st-view-messages',
      'st-garden': 'st-view-garden'
    };
    const target = $(map[tabId]);
    if (target) target.classList.remove('hidden');
    if (tabId === 'st-messages') {
      markCurrentMessagesSeen();
      renderStudentMessages();
    }
    if (tabId === 'st-notebook') {
      renderStudentNotebook();
    }
    renderStudentNav();
    if (tabId === 'st-garden') {
      mountFlowerGarden('st-garden-host');
    }
  }

  function backfillLocalListeningHistoryForStudent(st, existingSubs) {
    if (!st || !st.studentName || !st.classCode) return [];
    const added = [];
    try {
      const raw = localStorage.getItem('vstep-listening-progress');
      if (!raw) return [];
      const prog = JSON.parse(raw);
      const completed = (prog && prog.completedTests) || {};
      const history = (prog && Array.isArray(prog.history)) ? prog.history : [];
      const ids = Object.keys(completed).filter(k => /^p[123]_practice_\d+$/i.test(k));
      if (!ids.length) return [];

      const syncKey = 'vstep_listening_cloud_backfill_v1';
      let syncedMap = {};
      try { syncedMap = JSON.parse(localStorage.getItem(syncKey) || '{}') || {}; } catch (_) { syncedMap = {}; }

      const normStudent = String(st.studentName).trim().toLowerCase().replace(/\s+/g, ' ');
      const existing = Array.isArray(existingSubs) ? existingSubs : [];
      let mapChanged = false;

      ids.forEach((id) => {
        const m = id.match(/^p(\d)_practice_(\d+)$/i);
        if (!m) return;
        const partNum = Number(m[1]);
        const pNum = Number(m[2]);
        const pNumStr = String(pNum).padStart(2, '0');
        const topic = `PART 0${partNum} - PRACTICE ${pNumStr}`;

        const alreadyInCloud = existing.some((sub) => {
          if (!sub || !/listen/i.test(String(sub.siteName || ''))) return false;
          const t = stripTones(sub.topic || '');
          return new RegExp(`\\bpart\\s*0*${partNum}\\b`).test(t) && new RegExp(`\\bpractice\\s*0*${pNum}\\b`).test(t);
        });
        if (alreadyInCloud) return;

        const histHit = history.find(h =>
          h && Number(h.part) === partNum && new RegExp(`practice\\s*0*${pNum}\\b`, 'i').test(String(h.title || ''))
        );
        const result = histHit
          ? `${String(histHit.score || '').replace(/\s+/g, '')}${histHit.percent != null ? ` (${histHit.percent}%)` : ''}`
          : `${completed[id]} câu đúng`;
        const tsNote = histHit && histHit.timestamp ? ` (Lần làm: ${histHit.timestamp})` : '';
        const workText = `${topic}: ${result}${tsNote} — Tự động đồng bộ từ lịch sử đã làm trên thiết bị.`;
        const nowVn = formatDisplayVnDateTime(new Date().toISOString());

        added.push({
          time: nowVn,
          siteName: 'LISTENING VSTEP',
          skill: 'LISTENING',
          topic,
          result,
          workText
        });

        const dedupeKey = `${normStudent}|${id.toLowerCase()}`;
        if (!syncedMap[dedupeKey]) {
          syncedMap[dedupeKey] = Date.now();
          mapChanged = true;
          apiPost({
            action: 'submission',
            submissionId: `sub_bf_${slugKey(st.studentName).replace(/\s+/g, '_')}_${st.classCode}_${id.toLowerCase()}`,
            studentName: st.studentName,
            classCode: st.classCode,
            siteId: 'vsteplistening',
            siteName: 'LISTENING VSTEP',
            skillType: 'LISTENING',
            topic,
            result,
            workText
          }).catch(() => {});
        }
      });

      if (mapChanged) {
        try { localStorage.setItem(syncKey, JSON.stringify(syncedMap)); } catch (_) {}
      }
    } catch (_) {}
    return added;
  }

  async function loadStudentProfileData() {
    const st = state.student;
    if (!st) return;

    if (!state.teacherPreview) {
      const expCls = getExpiredClassInfo(st.classCode);
      if (expCls) {
        showToast(`Lớp ${st.classCode} đã hết thời hạn truy cập (hết ngày ${expCls.displayUntil}) và đã được tự động khóa.`, 'error');
        logoutAll();
        return;
      }
    }

    // Tài khoản Học viên Giả định (DEMO): tải hồ sơ mẫu cục bộ, không ghi/đọc nhầm Google Sheet học viên thật
    if (st.isDemo || String(st.classCode || '').toUpperCase() === 'DEMO') {
      const demoProfile = {
        ok: true,
        student: st,
        summary: {
          totalMinutes: 0,
          totalMinutes7d: 0,
          sessions: 0,
          activeDays: 0,
          submissionsCount: 0,
          assignmentsTotal: 0,
          assignmentsDone: 0
        },
        skillStats: {
          SPEAKING: { minutes: 0, sessions: 0, submissions: 0 },
          WRITING: { minutes: 0, sessions: 0, submissions: 0 },
          READING: { minutes: 0, sessions: 0, submissions: 0 },
          LISTENING: { minutes: 0, sessions: 0, submissions: 0 },
          MOCK: { minutes: 0, sessions: 0, submissions: 0 },
          FOUNDATION: { minutes: 0, sessions: 0, submissions: 0 }
        },
        websites: [],
        assignments: [],
        feedbacks: [{
          time: 'Chế độ thử nghiệm',
          note: '🧪 Đây là tài khoản Học viên Giả định (DEMO) dành riêng cho Miss Nguyệt. Cô có thể mở bất kỳ trang web nào để thử gõ bài, ghi âm và xem trực tiếp trên Mode LIVE mà KHÔNG làm ảnh hưởng đến báo cáo Google Sheet của học viên thật!'
        }],
        logs: [],
        submissions: []
      };
      state.studentProfile = demoProfile;
      renderStudentDashboard();
      const refreshBtn = $('btn-refresh-data');
      if (refreshBtn) refreshBtn.innerHTML = '<i class="fa-solid fa-arrows-rotate"></i> <span class="hide-sm">Làm mới</span>';
      return;
    }

    const refreshBtn = $('btn-refresh-data');
    refreshBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> <span class="hide-sm">Đang tải...</span>';

    try {
      const res = await apiGet({
        action: 'student_profile',
        classCode: st.classCode,
        classPassword: st.classPassword || '',
        studentName: st.studentName,
        email: st.email
      });

      if (res && res.ok) {
        const studentLogs = Array.isArray(res.recentLogs)
          ? res.recentLogs
          : (Array.isArray(res.logs) ? res.logs : []);
        studentLogs.forEach((l) => {
          if (!l) return;
          const ctx = String(l.content || '');
          if (l.startTime) l.startTime = formatDisplayVnDateTime(fixLegacyLogTimestamp(l.startTime, l.siteName, ctx));
          if (l.lastSeen) l.lastSeen = formatDisplayVnDateTime(fixLegacyLogTimestamp(l.lastSeen, l.siteName, ctx));
        });
        if (Array.isArray(res.submissions)) {
          const stMsgs = [];
          const realSubs = [];
          res.submissions.forEach((sub) => {
            if (!sub) return;
            if (isStudentMessageSub(sub)) stMsgs.push(formatStudentMsgObject(sub));
            else realSubs.push(sub);
          });
          res.studentMessages = stMsgs;
          res.submissions = normalizeAndDedupeSubmissions(realSubs, st.level);
        } else {
          res.studentMessages = [];
          res.submissions = [];
        }
        if (res.summary) {
          res.summary.submissionsCount = res.submissions.length;
        }
        // Tự động truy ngược lịch sử các bài LISTENING SKILLS học viên đã làm trên cùng thiết bị (vstep-listening-progress)
        if (!state.teacherPreview && !st.isDemo) {
          const backfilled = backfillLocalListeningHistoryForStudent(st, res.submissions);
          if (backfilled.length) {
            res.submissions = normalizeAndDedupeSubmissions(backfilled.concat(res.submissions), st.level);
          }
        }
        if (Array.isArray(res.feedbacks)) {
          res.feedbacks.forEach((fb) => {
            if (!fb) return;
            if (fb.time) fb.time = formatDisplayVnDateTime(fb.time);
            if (fb.createdAt) fb.createdAt = formatDisplayVnDateTime(fb.createdAt);
          });
        }
        if (Array.isArray(res.assignments)) {
          const lessonRows = [];
          const realAssigns = [];
          let recomputedDone = 0;
          res.assignments.forEach((a) => {
            if (!a) return;
            if (isLessonLogRecord(a)) {
              const parsedLp = parseLessonProgressRecord(a);
              if (parsedLp.groupCode && !isStudentInToeicGroup(parsedLp.groupCode, st.studentName)) return;
              lessonRows.push(parsedLp);
              return;
            }
            if (isHomeworkArchiveRecord(a) || isUnlockCfgRecord(a)) return;
            const gTag = extractHwGroupTag(a.instructions);
            if (gTag.groupCode && !isStudentInToeicGroup(gTag.groupCode, st.studentName)) return;
            a.groupCode = gTag.groupCode;
            a.instructions = gTag.text;
            if (a.dueDate) a.dueDate = formatCleanDueDate(a.dueDate);
            const recomputed = evaluateAssignmentProgressLocal(a, studentLogs, res.submissions || [], a.progress);
            a.progress = Object.assign({}, a.progress || {}, recomputed);
            if (a.progress.status === 'done') recomputedDone++;
            realAssigns.push(a);
          });
          res.assignments = realAssigns;
          res.lessonProgress = sortLessonProgressList(lessonRows);
          if (res.summary) {
            res.summary.assignmentsTotal = realAssigns.length;
            res.summary.assignmentsDone = recomputedDone;
          }
        } else {
          res.lessonProgress = [];
        }
        state.studentProfile = res;
        if (res.student) {
          const effLvl = /^(TOEIC|TC|TO)/i.test(res.student.classCode || state.student.classCode)
            ? 'TOEIC'
            : (res.student.level || state.student.level);
          if (effLvl) state.student.level = effLvl;
          state.student.allowedSites = res.student.allowedSites || 'ALL';
          writeStudentSSO(state.student);
        }
        renderStudentDashboard();
        renderStudentCatalog();
        loadStudentCloudProgress(state.student);
      } else if (res && res.code === 'AUTH_INVALID') {
        showToast(res.error || 'Phiên đăng nhập đã hết hạn.', 'error');
        logoutAll();
      } else {
        showToast((res && res.error) || 'Không tải được dữ liệu hồ sơ từ Google Sheet.', 'error');
      }
    } catch (err) {
      showToast('Không thể kết nối Google Sheet: ' + err.message, 'error');
    } finally {
      refreshBtn.innerHTML = '<i class="fa-solid fa-arrows-rotate"></i> <span class="hide-sm">Làm mới</span>';
    }
  }

  function renderStudentDashboard() {
    const st = state.student;
    const p = state.studentProfile;
    if (!st || !p) return;

    const sum = p.summary || {};
    const lvl = st.level;

    // 1. Hero Card
    const hero = $('st-hero-card');
    hero.className = 'hero-card ' + (lvl === 'B2' ? 'level-b2' : 'level-b1');
    const unlockedCount = CATALOG.filter(m => isModuleUnlockedForStudent(m, st)).length;
    const totalLevelCount = CATALOG.filter(m => canStudentAccess(m, lvl)).length;
    hero.innerHTML = `
      <div>
        <span class="hero-pill">
          <i class="fa-solid fa-shield-check"></i> LỘ TRÌNH KHÓA ${esc(lvl)} • LỚP ${esc(st.classCode)}
        </span>
        <h1>Xin chào, ${esc(st.studentName)}! 👋</h1>
        <p>Email hồ sơ: <strong>${esc(st.email)}</strong> • Lớp ${esc(st.classCode)} đang được mở <strong>${unlockedCount}/${totalLevelCount}</strong> trang học liệu của Khóa ${esc(lvl)}.</p>
      </div>
      <div class="hero-actions">
        <button type="button" class="hero-btn" id="hero-go-skills">
          <i class="fa-solid fa-rocket"></i> Chọn Kỹ Năng Để Học Ngay
        </button>
        <button type="button" class="hero-btn hero-btn-garden" id="hero-go-garden">
          <span>🌱</span> Chăm Hoa Chăm Học
        </button>
      </div>
    `;
    $('hero-go-skills').addEventListener('click', () => switchStudentTab('st-skills'));
    const heroGardenBtn = $('hero-go-garden');
    if (heroGardenBtn) heroGardenBtn.addEventListener('click', () => switchStudentTab('st-garden'));

    // 2. KPI Grid
    const hwTotal = sum.assignmentsTotal || 0;
    const hwDone = sum.assignmentsDone || 0;
    $('st-kpi-grid').innerHTML = `
      <div class="kpi-card indigo">
        <span class="kpi-label"><i class="fa-solid fa-clock"></i> Tuần này (7 ngày)</span>
        <span class="kpi-val">${esc(sum.totalTime7Text || '0 phút')}</span>
        <span class="kpi-sub">${sum.totalSessions7 || 0} phiên • ${sum.activeDays7 || 0}/7 ngày có học</span>
      </div>
      <div class="kpi-card emerald">
        <span class="kpi-label"><i class="fa-solid fa-fire"></i> Chuỗi học đều</span>
        <span class="kpi-val">${sum.streakDays || 0} ngày</span>
        <span class="kpi-sub">Tổng tích lũy: ${esc(sum.totalTimeAllText || '0 phút')}</span>
      </div>
      <div class="kpi-card amber">
        <span class="kpi-label"><i class="fa-solid fa-list-check"></i> Bài tập cô giao</span>
        <span class="kpi-val">${hwDone} / ${hwTotal}</span>
        <span class="kpi-sub">${hwTotal === 0 ? 'Chưa có bài giao mới' : (hwDone === hwTotal ? 'Tuyệt vời! Đã xong hết 🎉' : `Còn ${hwTotal - hwDone} bài cần hoàn thành`)}</span>
      </div>
      <div class="kpi-card rose">
        <span class="kpi-label"><i class="fa-solid fa-file-audio"></i> Bài đã lưu hồ sơ</span>
        <span class="kpi-val">${sum.submissionsCount || 0} bài</span>
        <span class="kpi-sub" id="st-cloud-prog-kpi-sub">${Object.keys(state.cloudProgressBySite || {}).length > 0 ? `☁️ Đang lưu tiến độ trên ${Object.keys(state.cloudProgressBySite).length} web` : 'Writing, ghi âm Speaking & điểm thi'}</span>
      </div>
    `;

    // 3. Assignments List
    const assigns = p.assignments || [];
    $('st-assign-badge').textContent = `${assigns.length} bài`;
    const assignWrap = $('st-assignments-list');
    if (!assigns.length) {
      assignWrap.innerHTML = `
        <div class="empty-box">
          <i class="fa-solid fa-circle-check"></i>
          Hiện chưa có bài tập bắt buộc nào từ Miss Nguyệt. Bạn hãy vào mục <strong>Chọn Kỹ Năng</strong> để tự luyện thêm nhé!
        </div>
      `;
    } else {
      assignWrap.innerHTML = assigns.map((a) => {
        const pr = a.progress || { status: 'pending', minutes: 0, submissionsCount: 0 };
        const stLabel = pr.status === 'done'
          ? '<span class="status-badge done"><i class="fa-solid fa-circle-check"></i> Đã hoàn thành</span>'
          : (pr.status === 'in_progress'
            ? '<span class="status-badge in_progress"><i class="fa-solid fa-hourglass-half"></i> Đang làm</span>'
            : '<span class="status-badge pending"><i class="fa-regular fa-circle"></i> Chưa làm</span>');
        const mod = CATALOG.find(m => m.id === a.siteId || normalizeSiteToken(m.siteName) === normalizeSiteToken(a.siteName));
        const canOpen = mod && isModuleUnlockedForStudent(mod, st);

        return `
          <div class="hw-card ${pr.status}">
            <div class="hw-card-top">
              <div>
                <div class="hw-title">${esc(a.title)}</div>
                <span class="hw-site-tag"><i class="fa-solid fa-globe"></i> ${esc(getDisplaySiteTitle(a.siteId, a.siteName))}</span>
              </div>
              ${stLabel}
            </div>
            ${a.instructions ? `<p class="hw-desc">${esc(a.instructions)}</p>` : ''}
            <div class="hw-footer">
              <div class="hw-meta">
                <span><i class="fa-regular fa-calendar"></i> Hạn: <strong>${esc(a.dueDate || 'Trong tuần')}</strong></span>
                <span><i class="fa-regular fa-clock"></i> Đã học: <strong>${pr.minutes || 0} phút</strong>${(pr.submissionsCount || pr.requiredCount > 1) ? ` • ${pr.requiredCount > 1 ? `${pr.submissionsCount || 0}/${pr.requiredCount}` : pr.submissionsCount} bài nộp` : ''}</span>
              </div>
              ${canOpen ? `
                <button type="button" class="btn btn-primary btn-sm" data-launch-mod="${esc(mod.id)}">
                  <i class="fa-solid fa-arrow-up-right-from-square"></i> Vào làm bài ngay
                </button>
              ` : ''}
            </div>
          </div>
        `;
      }).join('');
      assignWrap.querySelectorAll('[data-launch-mod]').forEach((b) => {
        b.addEventListener('click', () => launchModule(b.getAttribute('data-launch-mod'), false));
      });
    }

    // 4. Teacher Feedbacks
    const fbs = p.feedbacks || [];
    const fbWrap = $('st-feedback-list');
    if (!fbs.length) {
      fbWrap.innerHTML = `<div class="empty-box" style="padding: 18px 10px;"><i class="fa-regular fa-comment-dots"></i>Chưa có lời nhắn mới từ Miss Nguyệt.</div>`;
    } else {
      fbWrap.innerHTML = fbs.slice(0, 4).map((fb) => {
        const parsed = parseTaggedMessageNote(fb.note);
        const isHeart = isHeartEncouragementMsg(parsed.tag, parsed.text);
        return `
        <div class="fb-item${isHeart ? ' fb-heart-item' : ''}">
          ${isHeart ? `
            <div class="heart-msg-banner">
              <span class="heart-pulse-big">❤️</span>
              <span class="heart-msg-phrase">${esc(parsed.text || QUICK_HEART_TEXT)}</span>
            </div>
          ` : `
            ${parsed.tag ? `<span class="msg-bubble-tag" style="margin-bottom:5px; display:inline-block;">${esc(parsed.tag)}</span>` : ''}
            <p class="fb-note" style="white-space:pre-line;">“${esc(parsed.text)}”</p>
          `}
          <span class="fb-time"><i class="fa-solid fa-heart"></i> Miss Nguyệt • ${esc(fb.createdAt)}</span>
        </div>
      `;
      }).join('');
    }

    // 5. Skill Balance Bars
    const skStats = p.skillStats || {};
    const skillsToPlot = SKILL_GROUPS.filter(g => g.id !== 'all');
    const maxMin = Math.max(30, ...skillsToPlot.map(g => (skStats[g.id] && skStats[g.id].minutes) || 0));
    $('st-skill-bars').innerHTML = skillsToPlot.map((g) => {
      const d = skStats[g.id] || { minutes: 0, sessions: 0 };
      const pct = Math.min(100, Math.round((d.minutes / maxMin) * 100));
      return `
        <div class="sb-row">
          <div class="sb-top">
            <span><i class="${g.icon}" style="color:${g.color}; width:18px;"></i> ${esc(g.short)}</span>
            <span style="color:var(--text-muted);">${d.minutes} phút (${d.sessions} buổi)</span>
          </div>
          <div class="sb-track">
            <div class="sb-fill" style="width:${pct}%; background:${g.color};"></div>
          </div>
        </div>
      `;
    }).join('');

    // 6. Recently Studied Modules
    renderStudentRecentModules();

    // 7. Re-render Catalog (with live studied stats & assigned badges), Lesson Progress, Notebook, Messages & Portfolio
    renderStudentLessons();
    renderStudentNotebook();
    renderStudentMessages();
    renderStudentCatalog();
    renderStudentPortfolio();
    renderStudentNav();

    // 8. Cập nhật Mèo Quản Lý Na Na nhắc bài tập mới & nhận xét từ Miss Nguyệt
    if (window.CatManager) {
      window.CatManager.updateStudent({
        student: st,
        assignments: assigns,
        feedbacks: fbs,
        isPreview: !!state.teacherPreview,
        onLaunchSite: (siteId, siteName) => {
          const mod = CATALOG.find(m => m.id === siteId || normalizeSiteToken(m.siteName) === normalizeSiteToken(siteName));
          if (mod) {
            launchModule(mod.id, !!state.teacherPreview);
          } else {
            switchStudentTab('st-overview');
          }
        },
        onGoOverview: () => switchStudentTab('st-overview')
      });
    }

    // 9. Popup nhắc nhở bài tập chưa làm ngay khi học viên đăng nhập / mở E-learning
    maybeShowPendingHomeworkReminder(st, assigns);
  }

  function parseDueDateMs(dueStr) {
    const m = String(dueStr || '').trim().match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
    if (!m) return Infinity;
    return new Date(Number(m[3]), Number(m[2]) - 1, Number(m[1]), 23, 59, 59, 999).getTime();
  }

  function maybeShowPendingHomeworkReminder(st, assigns) {
    if (!st || !Array.isArray(assigns) || state.hwReminderShown || state.teacherPreview || st.isDemo) return;
    const modal = $('app-modal');
    if (modal && !modal.classList.contains('hidden')) return;

    const pending = assigns.filter((a) => !a.progress || a.progress.status !== 'done');
    state.hwReminderShown = true;
    if (!pending.length) return;

    const now = new Date();
    const todayStartMs = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
    const todayEndMs = todayStartMs + 24 * 60 * 60 * 1000 - 1;

    const enriched = pending.map((a) => {
      const dueMs = parseDueDateMs(a.dueDate);
      const isOverdue = isFinite(dueMs) && dueMs < todayStartMs;
      const isDueToday = isFinite(dueMs) && dueMs >= todayStartMs && dueMs <= todayEndMs;
      const mod = CATALOG.find(m => m.id === a.siteId || normalizeSiteToken(m.siteName) === normalizeSiteToken(a.siteName));
      const canOpen = !!(mod && isModuleUnlockedForStudent(mod, st));
      return { a, dueMs, isOverdue, isDueToday, mod, canOpen };
    }).sort((x, y) => x.dueMs - y.dueMs);

    const overdueCount = enriched.filter(x => x.isOverdue).length;
    const inProgCount = enriched.filter(x => x.a.progress && x.a.progress.status === 'in_progress').length;
    const bannerCls = overdueCount > 0 ? 'hw-remind-banner overdue' : 'hw-remind-banner';
    const bannerMsg = overdueCount > 0
      ? `Bạn đang có <strong>${pending.length} bài tập</strong> chưa hoàn thành (trong đó có <strong>${overdueCount} bài quá hạn</strong>). Hoàn thành sớm nhé!`
      : `Bạn đang có <strong>${pending.length} bài tập</strong> cô Miss Nguyệt giao chưa hoàn thành${inProgCount > 0 ? ` (${inProgCount} bài đang làm dở)` : ''}. Tranh thủ làm ngay nhé!`;

    const listHtml = enriched.map(({ a, isOverdue, isDueToday, mod, canOpen }) => {
      const stCls = (a.progress && a.progress.status === 'in_progress') ? 'in_progress' : 'pending';
      const stText = stCls === 'in_progress'
        ? '<i class="fa-solid fa-hourglass-half"></i> Đang làm'
        : '<i class="fa-regular fa-circle"></i> Chưa làm';
      const dueTag = a.dueDate
        ? `<span class="hw-remind-due ${isOverdue ? 'overdue' : (isDueToday ? 'today' : '')}">
            <i class="fa-regular fa-calendar"></i> ${isOverdue ? 'Quá hạn • ' : (isDueToday ? 'Hôm nay • ' : 'Hạn: ')}${esc(a.dueDate)}
          </span>`
        : '<span class="hw-remind-due"><i class="fa-regular fa-calendar"></i> Trong tuần</span>';
      return `
        <div class="hw-remind-item ${isOverdue ? 'overdue' : ''}">
          <div class="hw-remind-main">
            <div class="hw-remind-title">${esc(a.title)}</div>
            <div class="hw-remind-meta">
              <span class="hw-site-tag"><i class="fa-solid fa-globe"></i> ${esc(getDisplaySiteTitle(a.siteId, a.siteName))}</span>
              <span class="status-badge ${stCls}">${stText}</span>
              ${dueTag}
            </div>
          </div>
          ${canOpen ? `
            <button type="button" class="btn btn-primary btn-sm hw-remind-go" data-remind-launch="${esc(mod.id)}">
              <i class="fa-solid fa-arrow-up-right-from-square"></i> Làm ngay
            </button>
          ` : ''}
        </div>
      `;
    }).join('');

    openModal(
      '🔔 Nhắc nhở bài tập chưa hoàn thành',
      `${st.studentName} (${st.classCode}) • Còn ${pending.length}/${assigns.length} bài cần hoàn thành`,
      `
        <div class="${bannerCls}">
          <i class="fa-solid ${overdueCount > 0 ? 'fa-triangle-exclamation' : 'fa-bell'}"></i>
          <div>${bannerMsg}</div>
        </div>
        <div class="hw-remind-list">${listHtml}</div>
        <div class="hw-remind-actions">
          <button type="button" class="btn btn-ghost" id="btn-remind-later">Để sau</button>
          <button type="button" class="btn btn-primary" id="btn-remind-view-all">
            <i class="fa-solid fa-list-check"></i> Xem tất cả bài tập
          </button>
        </div>
      `
    );

    const bodyEl = $('modal-body');
    if (!bodyEl) return;
    bodyEl.querySelectorAll('[data-remind-launch]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const modId = btn.getAttribute('data-remind-launch');
        closeModal();
        launchModule(modId, false);
      });
    });
    const laterBtn = $('btn-remind-later');
    if (laterBtn) laterBtn.addEventListener('click', closeModal);
    const allBtn = $('btn-remind-view-all');
    if (allBtn) {
      allBtn.addEventListener('click', () => {
        closeModal();
        switchStudentTab('st-overview');
        const wrap = $('st-assignments-list');
        if (wrap && typeof wrap.scrollIntoView === 'function') wrap.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    }
  }

  function renderStudentRecentModules() {
    const st = state.student;
    const p = state.studentProfile;
    const wrap = $('st-recent-modules');
    const websites = (p && p.websites) || [];

    const matchedMods = [];
    websites.forEach((w) => {
      const tok = normalizeSiteToken(w.siteName);
      const mod = CATALOG.find(m => normalizeSiteToken(m.siteName) === tok || normalizeSiteToken(m.id) === tok);
      if (mod && isModuleUnlockedForStudent(mod, st) && !matchedMods.some(x => x.mod.id === mod.id)) {
        matchedMods.push({ mod, stat: w });
      }
    });

    if (!matchedMods.length) {
      // Gợi ý 3 bài khởi đầu đang được mở cho lớp
      const starter = CATALOG.filter(m => isModuleUnlockedForStudent(m, st)).slice(0, 3);
      wrap.innerHTML = starter.length
        ? starter.map(m => renderModuleCardHtml(m, null, false, false, false)).join('')
        : `<div class="empty-box" style="grid-column:1/-1;">Chưa có trang học liệu nào được mở khóa cho lớp ${esc(st.classCode)}.</div>`;
    } else {
      wrap.innerHTML = matchedMods.slice(0, 3).map(x => renderModuleCardHtml(x.mod, x.stat, false, false, false)).join('');
    }

    wrap.querySelectorAll('[data-launch-mod]').forEach((btn) => {
      btn.addEventListener('click', () => launchModule(btn.getAttribute('data-launch-mod'), btn.getAttribute('data-newtab') === '1'));
    });
  }

  function moduleMatchesSkill(mod, skillFilter) {
    if (!skillFilter || skillFilter === 'all') return true;
    if (Array.isArray(mod.skills)) return mod.skills.includes(skillFilter);
    return mod.skill === skillFilter;
  }

  function renderStudentSkillPills() {
    const wrap = $('st-skill-pills');
    const lvl = state.student ? state.student.level : 'B1';
    const eligibleAll = CATALOG.filter(m => canStudentAccess(m, lvl));
    wrap.innerHTML = SKILL_GROUPS.map((g) => {
      const cnt = g.id === 'all'
        ? eligibleAll.length
        : eligibleAll.filter(m => moduleMatchesSkill(m, g.id)).length;
      if (g.id !== 'all' && cnt === 0) return '';
      return `
        <button type="button" class="pill ${state.studentSkillFilter === g.id ? 'active' : ''}" data-stskill="${g.id}">
          <span class="pill-svg-wrap">${getSkillSvgIcon(g.id, 20)}</span> ${esc(g.short)} <span style="opacity:0.75; font-size:0.76rem;">(${cnt})</span>
        </button>
      `;
    }).join('');
    wrap.querySelectorAll('[data-stskill]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.studentSkillFilter = btn.getAttribute('data-stskill');
        renderStudentSkillPills();
        renderStudentCatalog();
      });
    });
  }

  // ==========================================================================
  // ĐỌC TIẾN ĐỘ ĐÁM MÂY THEO TÊN + LỚP (FIREBASE RTDB) CHO E-LEARNING PROFILE
  // ==========================================================================
  const CLOUD_PROGRESS_RTDB = 'https://vstep6868-default-rtdb.firebaseio.com';

  function buildPortalProgressSlug(studentName, classCode) {
    const cleanName = stripTones(studentName || '').replace(/[^a-z0-9]+/g, '_').replace(/^_+|_+$/g, '');
    const cleanCls = stripTones(String(classCode || '').replace(/^(LỚP|LOP|CLASS)\s*/i, '').replace(/\s+/g, '')).replace(/[^a-z0-9]+/g, '_').replace(/^_+|_+$/g, '');
    if (!cleanName) return '';
    return cleanCls ? `${cleanCls}__${cleanName}` : cleanName;
  }

  function formatCloudShortTime(ms) {
    const n = Number(ms);
    if (!n || isNaN(n)) return '';
    const d = new Date(n);
    const pad = x => (x < 10 ? '0' + x : '' + x);
    return `${pad(d.getDate())}/${pad(d.getMonth() + 1)} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
  }

  function getStudentCloudProgressForMod(mod) {
    if (!mod || !state.cloudProgressBySite) return null;
    const idLow = String(mod.id || '').toLowerCase();
    if (state.cloudProgressBySite[idLow]) return state.cloudProgressBySite[idLow];
    const urlSlug = String(mod.url || '').replace(/\/+$/, '').split('/').pop().toLowerCase();
    if (urlSlug && state.cloudProgressBySite[urlSlug]) return state.cloudProgressBySite[urlSlug];
    return null;
  }

  async function loadStudentCloudProgress(st) {
    if (!st || !st.studentName || st.isDemo) {
      state.cloudProgressBySite = {};
      state.cloudProgressSlug = '';
      return;
    }
    const slug = buildPortalProgressSlug(st.studentName, st.classCode);
    const nameOnly = stripTones(st.studentName).replace(/[^a-z0-9]+/g, '_').replace(/^_+|_+$/g, '');
    if (!slug) return;
    state.cloudProgressSlug = slug;

    const safeGet = (url) => fetch(url, { cache: 'no-store' })
      .then(r => (r.ok ? r.json() : null))
      .catch(() => null);

    try {
      const [idxData, sentenceData] = await Promise.all([
        safeGet(`${CLOUD_PROGRESS_RTDB}/vstep_progress_index_v1/${encodeURIComponent(slug)}.json`),
        nameOnly ? safeGet(`${CLOUD_PROGRESS_RTDB}/sentence_writing_progress/${encodeURIComponent(nameOnly)}.json`) : Promise.resolve(null)
      ]);
      if (state.cloudProgressSlug !== slug) return;

      const map = {};
      if (idxData && typeof idxData === 'object') {
        Object.keys(idxData).forEach((sid) => {
          const item = idxData[sid];
          if (item && typeof item === 'object' && item.summaryText) {
            map[String(sid).toLowerCase()] = {
              summaryText: String(item.summaryText),
              updatedAt: Number(item.updatedAt) || 0,
              keyCount: Number(item.keyCount) || 0
            };
          }
        });
      }
      if (sentenceData && typeof sentenceData === 'object' && sentenceData.progress && typeof sentenceData.progress === 'object') {
        const cnt = Object.keys(sentenceData.progress).length;
        if (cnt > 0) {
          map['sentencewritingpractice'] = {
            summaryText: `${cnt} câu đã luyện`,
            updatedAt: Number(sentenceData.updatedAt) || 0,
            keyCount: cnt
          };
        }
      }

      state.cloudProgressBySite = map;
      const savedCount = Object.keys(map).length;
      const kpiSub = $('st-cloud-prog-kpi-sub');
      if (kpiSub && savedCount > 0) {
        kpiSub.textContent = `☁️ Đang lưu tiến độ trên ${savedCount} web`;
      }
      if (state.mode === 'student' && state.student) {
        renderStudentCatalog();
        if (typeof renderRecentModules === 'function') {
          try { renderRecentModules(); } catch (_) {}
        }
      }
    } catch (_) {}
  }

  function getStudentSiteStatMap() {
    const map = {};
    const list = (state.studentProfile && state.studentProfile.websites) || [];
    list.forEach((w) => {
      map[normalizeSiteToken(w.siteName)] = w;
    });
    return map;
  }

  function getStudentAssignedSiteTokens() {
    const set = {};
    const assigns = (state.studentProfile && state.studentProfile.assignments) || [];
    assigns.forEach((a) => {
      if (a.progress && a.progress.status === 'done') return;
      if (a.siteId) set[normalizeSiteToken(a.siteId)] = true;
      if (a.siteName) set[normalizeSiteToken(a.siteName)] = true;
    });
    return set;
  }

  // Signature "Miss Nguyệt Studio" icon set: plum-indigo ink (#2e2252), warm pastel-to-rich gradients & custom VSTEP/TOEIC metaphors
  const MN_INK = '#2e2252';
  const makeCbtSvg = (gid, scr1, scr2, cup1, cup2) =>
    `<defs>` +
      `<linearGradient id="mn-g-${gid}s" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="${scr1}"/><stop offset="100%" stop-color="${scr2}"/></linearGradient>` +
      `<linearGradient id="mn-g-${gid}h" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="${cup1}"/><stop offset="100%" stop-color="${cup2}"/></linearGradient>` +
    `</defs>` +
    // Laptop (left): lid + glossy screen with diagonal sheen + angled base with trackpad
    `<rect x="3" y="9.5" width="17" height="12" rx="2.4" fill="#eef2ff" stroke="${MN_INK}" stroke-width="1.8"/>` +
    `<rect x="5" y="11.5" width="13" height="8" rx="1.2" fill="url(#mn-g-${gid}s)"/>` +
    `<path d="M7 19.5l4-8h2.6l-4 8H7ZM11.8 19.5l3.2-6.4h1.6l-3.2 6.4h-1.6Z" fill="#fff" opacity="0.32"/>` +
    `<path d="M2.2 21.5h18.6l1.7 3.2c.3.6-.1 1.3-.8 1.3H1.3c-.7 0-1.1-.7-.8-1.3l1.7-3.2Z" fill="#e2e8f0" stroke="${MN_INK}" stroke-width="1.8" stroke-linejoin="round"/>` +
    `<rect x="9" y="23.1" width="5" height="1.3" rx="0.65" fill="#94a3b8"/>` +
    // Plump angled headphones (right)
    `<path d="M26.5 18.8v-2.4a5.5 5.5 0 0 1 11 0v2.4" fill="none" stroke="${MN_INK}" stroke-width="3.6" stroke-linecap="round"/>` +
    `<path d="M26.5 18.8v-2.4a5.5 5.5 0 0 1 11 0v2.4" fill="none" stroke="url(#mn-g-${gid}h)" stroke-width="1.8" stroke-linecap="round"/>` +
    `<ellipse cx="26.5" cy="21.5" rx="2.7" ry="4.3" transform="rotate(-14 26.5 21.5)" fill="url(#mn-g-${gid}h)" stroke="${MN_INK}" stroke-width="1.7"/>` +
    `<ellipse cx="27.3" cy="21.4" rx="1.2" ry="2.7" transform="rotate(-14 27.3 21.4)" fill="#fff" opacity="0.72"/>` +
    `<ellipse cx="37.5" cy="21.5" rx="2.7" ry="4.3" transform="rotate(14 37.5 21.5)" fill="url(#mn-g-${gid}h)" stroke="${MN_INK}" stroke-width="1.7"/>` +
    `<ellipse cx="36.7" cy="21.4" rx="1.2" ry="2.7" transform="rotate(14 36.7 21.4)" fill="#fff" opacity="0.72"/>` +
    // 3 playful golden sound rays
    `<path d="M35.5 7.2l-.2-2.6M38.2 8.9l2-1.8M39.3 12l2.5-.5" stroke="#f59e0b" stroke-width="2" stroke-linecap="round"/>`;
  const makeMicSvg = (gid, c1, c2, stand, wave) =>
    `<defs><linearGradient id="mn-g-${gid}" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="${c1}"/><stop offset="100%" stop-color="${c2}"/></linearGradient></defs>` +
    `<rect x="11.5" y="4.5" width="9" height="13" rx="4.5" fill="url(#mn-g-${gid})" stroke="${MN_INK}" stroke-width="1.9"/>` +
    `<path d="M14 8.5h4M14 11.8h4" stroke="#fff" stroke-width="1.6" stroke-linecap="round"/>` +
    `<path d="M8.5 14a7.5 7.5 0 0 0 15 0" fill="none" stroke="${MN_INK}" stroke-width="2" stroke-linecap="round"/>` +
    `<path d="M16 21.5v5M12 26.8h8" stroke="${stand}" stroke-width="2.3" stroke-linecap="round"/>` +
    `<path d="M5.5 10.5v3.5M26.5 10.5v3.5M3 11.7v1.1M29 11.7v1.1" stroke="${wave}" stroke-width="1.9" stroke-linecap="round"/>`;
  const FLAT_SVGS = {
    headphones: `<defs><linearGradient id="mn-g-hp" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#7dd3fc"/><stop offset="100%" stop-color="#4f46e5"/></linearGradient></defs><path d="M7.5 17v-1.5a8.5 8.5 0 0 1 17 0V17" fill="none" stroke="${MN_INK}" stroke-width="2.3" stroke-linecap="round"/><rect x="5" y="15.5" width="5.2" height="8.8" rx="2.6" fill="url(#mn-g-hp)" stroke="${MN_INK}" stroke-width="1.9"/><rect x="21.8" y="15.5" width="5.2" height="8.8" rx="2.6" fill="url(#mn-g-hp)" stroke="${MN_INK}" stroke-width="1.9"/><path d="M12.5 21.5v-3.5M16 23v-6.5M19.5 21.5v-3.5" stroke="#f43f5e" stroke-width="2.1" stroke-linecap="round"/><circle cx="25.5" cy="7.5" r="1.4" fill="#fbbf24"/>`,
    shadowing: `<defs><linearGradient id="mn-g-sh" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#6ee7b7"/><stop offset="100%" stop-color="#0d9488"/></linearGradient></defs><path d="M6 12.5A6.5 6.5 0 0 1 12.5 6h7A6.5 6.5 0 0 1 26 12.5v4A6.5 6.5 0 0 1 19.5 23h-4.2L10 26.8V23h-.5A3.5 3.5 0 0 1 6 19.5Z" fill="url(#mn-g-sh)" stroke="${MN_INK}" stroke-width="1.9" stroke-linejoin="round"/><path d="M11.5 14.5c1.1-2 2.4 2 3.5 0s2.4 2 3.5 0" fill="none" stroke="#fff" stroke-width="2.1" stroke-linecap="round"/><path d="M21 11.5c1.2 1.8 1.2 4.2 0 6" fill="none" stroke="#fef08a" stroke-width="2" stroke-linecap="round"/><circle cx="25.5" cy="6.5" r="1.4" fill="#fbbf24"/>`,
    play: `<defs><linearGradient id="mn-g-pl" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#fda4af"/><stop offset="100%" stop-color="#e11d48"/></linearGradient></defs><rect x="4" y="8" width="24" height="16.5" rx="4.5" fill="url(#mn-g-pl)" stroke="${MN_INK}" stroke-width="1.9"/><circle cx="11.5" cy="16.2" r="3.4" fill="#fff" stroke="${MN_INK}" stroke-width="1.7"/><circle cx="20.5" cy="16.2" r="3.4" fill="#fff" stroke="${MN_INK}" stroke-width="1.7"/><path d="M11.5 16.2h9" stroke="${MN_INK}" stroke-width="1.6"/><path d="M14.8 9.2l2.2-4.2h-2.5l1.5-2.5" fill="none" stroke="#facc15" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><path d="M11.5 16.2l0 0" stroke="#e11d48" stroke-width="2.5" stroke-linecap="round"/><path d="M20.5 16.2l0 0" stroke="#e11d48" stroke-width="2.5" stroke-linecap="round"/>`,
    blocks: `<rect x="4.5" y="16.5" width="11" height="10" rx="2.4" fill="#fdba74" stroke="${MN_INK}" stroke-width="1.9"/><rect x="16.5" y="16.5" width="11" height="10" rx="2.4" fill="#93c5fd" stroke="${MN_INK}" stroke-width="1.9"/><rect x="10.5" y="5.5" width="11" height="10" rx="2.4" fill="#fde047" stroke="${MN_INK}" stroke-width="1.9"/><text x="16" y="12.7" text-anchor="middle" font-size="6.8" font-weight="800" fill="${MN_INK}">S</text><text x="10" y="23.7" text-anchor="middle" font-size="6.8" font-weight="800" fill="${MN_INK}">V</text><text x="22" y="23.7" text-anchor="middle" font-size="6.8" font-weight="800" fill="${MN_INK}">O</text>`,
    flashcards: `<rect x="12" y="5" width="13.5" height="17" rx="3" transform="rotate(11 18.7 13.5)" fill="#fed7aa" stroke="${MN_INK}" stroke-width="1.8"/><rect x="6.5" y="9" width="14.5" height="18" rx="3" transform="rotate(-7 13.7 18)" fill="#fffbeb" stroke="${MN_INK}" stroke-width="1.9"/><path d="M9.5 15.5l7.5-.9M10 19.5l5.5-.7" stroke="#f59e0b" stroke-width="2" stroke-linecap="round"/><circle cx="13" cy="9.2" r="2.2" fill="#f43f5e" stroke="${MN_INK}" stroke-width="1.5"/>`,
    write: `<defs><linearGradient id="mn-g-wr" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#c4b5fd"/><stop offset="100%" stop-color="#6366f1"/></linearGradient></defs><rect x="5" y="5.5" width="17" height="21" rx="3.2" fill="#fff" stroke="${MN_INK}" stroke-width="1.9"/><path d="M8.5 11.5h8.5M8.5 16h6.5M8.5 20.5h5" stroke="#a5b4fc" stroke-width="2" stroke-linecap="round"/><path d="M24 6.5l3.5 3.5-9.5 11-4.8 1.4 1.3-4.9L24 6.5Z" fill="url(#mn-g-wr)" stroke="${MN_INK}" stroke-width="1.8" stroke-linejoin="round"/><circle cx="22.8" cy="11.2" r="1.2" fill="#fef08a"/>`,
    mail: `<rect x="4.5" y="9" width="23" height="16.5" rx="3.2" fill="#fef3c7" stroke="${MN_INK}" stroke-width="1.9"/><path d="M5.5 10.5L16 18.2l10.5-7.7" fill="none" stroke="${MN_INK}" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/><circle cx="16" cy="18.2" r="3.2" fill="#f43f5e" stroke="${MN_INK}" stroke-width="1.6"/><path d="M21 5c2.2-.8 4.8.4 5.2 2.4-2.1 1-4.1.6-5.2-.3l-3.4 4" fill="#a78bfa" stroke="${MN_INK}" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>`,
    essaybook: `<path d="M4.5 9.5C7 8 12.5 8 16 10.5 19.5 8 25 8 27.5 9.5v14.8c-2.5-1.5-8-1.5-11.5 1-3.5-2.5-9-2.5-11.5-1V9.5Z" fill="#ecfdf5" stroke="${MN_INK}" stroke-width="1.9" stroke-linejoin="round"/><path d="M16 10.5v14.8" stroke="${MN_INK}" stroke-width="1.8"/><path d="M7.8 13.5h5.2M7.8 17h4.5M19 13.5h5.2M19 17h4" stroke="#10b981" stroke-width="1.8" stroke-linecap="round"/><path d="M21.5 7.5v5l1.6-1.2 1.6 1.2v-5" fill="#fbbf24" stroke="${MN_INK}" stroke-width="1.4" stroke-linejoin="round"/>`,
    mic: makeMicSvg('mcp', '#fda4af', '#ec4899', '#f59e0b', '#6366f1'),
    micintro: makeMicSvg('mci', '#7dd3fc', '#0284c7', '#f59e0b', '#0ea5e9'),
    micp1b1: makeMicSvg('m1a', '#fda4af', '#ec4899', '#f59e0b', '#6366f1'),
    micp1b2: makeMicSvg('m1b', '#f9a8d4', '#db2777', '#8b5cf6', '#f43f5e'),
    micp2b1: makeMicSvg('m2a', '#fbbf24', '#ea580c', '#be123c', '#d97706'),
    micp2b2: makeMicSvg('m2b', '#fdba74', '#ea580c', '#6366f1', '#ea580c'),
    micp3b1: makeMicSvg('m3a', '#c4b5fd', '#6366f1', '#0ea5e9', '#8b5cf6'),
    micp3b2: makeMicSvg('m3b', '#6ee7b7', '#0d9488', '#6366f1', '#0d9488'),
    mictoeic: makeMicSvg('mtsp', '#a5f3fc', '#0891b2', '#f59e0b', '#0284c7'),
    bulb: `<defs><linearGradient id="mn-g-bl" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#fef08a"/><stop offset="100%" stop-color="#f59e0b"/></linearGradient></defs><path d="M16 5a7.2 7.2 0 0 0-4.6 12.7c.9.8 1.4 1.6 1.6 2.6h6c.2-1 .7-1.8 1.6-2.6A7.2 7.2 0 0 0 16 5Z" fill="url(#mn-g-bl)" stroke="${MN_INK}" stroke-width="1.9" stroke-linejoin="round"/><rect x="12.8" y="20.5" width="6.4" height="4.5" rx="1.8" fill="#c4b5fd" stroke="${MN_INK}" stroke-width="1.8"/><circle cx="5.8" cy="11.5" r="2.2" fill="#38bdf8" stroke="${MN_INK}" stroke-width="1.4"/><circle cx="26.2" cy="11.5" r="2.2" fill="#34d399" stroke="${MN_INK}" stroke-width="1.4"/><circle cx="16" cy="27.2" r="1.5" fill="#fb7185"/>`,
    chat: `<defs><linearGradient id="mn-g-ch" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#bae6fd"/><stop offset="100%" stop-color="#0ea5e9"/></linearGradient></defs><path d="M4.5 10.5A4.5 4.5 0 0 1 9 6h8.5a4.5 4.5 0 0 1 4.5 4.5v3.8a4.5 4.5 0 0 1-4.5 4.5h-6.2L6.2 22.5v-3.8A4.4 4.4 0 0 1 4.5 15Z" fill="url(#mn-g-ch)" stroke="${MN_INK}" stroke-width="1.9" stroke-linejoin="round"/><path d="M10.5 13.5c1.4 1.5 3.6 1.5 5 0" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round"/><path d="M15.5 21.5c0 1.9 1.6 3.3 3.5 3.3h3.2l3.6 2.5v-2.7a3.2 3.2 0 0 0 2-3v-2.8a3.2 3.2 0 0 0-3.2-3.2H23" fill="#a7f3d0" stroke="${MN_INK}" stroke-width="1.8" stroke-linejoin="round"/><path d="M24.5 5.2l.8 1.7 1.7.8-1.7.8-.8 1.7-.8-1.7-1.7-.8 1.7-.8.8-1.7Z" fill="#fbbf24"/>`,
    mindmap: `<path d="M16 16l-6.8-6.2M16 16l6.8-6.2M16 16l-6.8 6.8M16 16l6.8 6.8" stroke="${MN_INK}" stroke-width="1.9" stroke-linecap="round"/><circle cx="8.2" cy="8.8" r="3.4" fill="#fde047" stroke="${MN_INK}" stroke-width="1.7"/><circle cx="23.8" cy="8.8" r="3.4" fill="#7dd3fc" stroke="${MN_INK}" stroke-width="1.7"/><circle cx="8.2" cy="23.2" r="3.4" fill="#6ee7b7" stroke="${MN_INK}" stroke-width="1.7"/><circle cx="23.8" cy="23.2" r="3.4" fill="#fda4af" stroke="${MN_INK}" stroke-width="1.7"/><polygon points="16,10.8 20.5,13.4 20.5,18.6 16,21.2 11.5,18.6 11.5,13.4" fill="#8b5cf6" stroke="${MN_INK}" stroke-width="1.8" stroke-linejoin="round"/><circle cx="16" cy="16" r="1.7" fill="#fff"/>`,
    readingbook: `<path d="M4.5 8.8c2.6-1.4 8-1.4 11.5 1 3.5-2.4 8.9-2.4 11.5-1v14.2c-2.6-1.4-8-1.4-11.5 1-3.5-2.4-8.9-2.4-11.5-1V8.8Z" fill="#dcfce7" stroke="${MN_INK}" stroke-width="1.9" stroke-linejoin="round"/><path d="M16 9.8v14.2" stroke="${MN_INK}" stroke-width="1.7"/><path d="M7.8 13h5M7.8 16.5h4.5M7.8 20h3.5" stroke="#059669" stroke-width="1.7" stroke-linecap="round"/><circle cx="21.5" cy="15.8" r="4.8" fill="#e0f2fe" stroke="${MN_INK}" stroke-width="1.9"/><path d="M25 19.3l3.2 3.2" stroke="#f43f5e" stroke-width="2.6" stroke-linecap="round"/><path d="M19.8 14.3a2.2 2.2 0 0 1 2.8-.6" fill="none" stroke="#fff" stroke-width="1.5" stroke-linecap="round"/>`,
    clipboard: `<rect x="6" y="6" width="20" height="21" rx="3.8" fill="#fff" stroke="${MN_INK}" stroke-width="1.9"/><rect x="11.5" y="3.8" width="9" height="4.8" rx="2" fill="#a78bfa" stroke="${MN_INK}" stroke-width="1.8"/><circle cx="10.8" cy="12.5" r="1.5" fill="#cbd5e1"/><path d="M14.2 12.5h7.5" stroke="#94a3b8" stroke-width="1.8" stroke-linecap="round"/><circle cx="10.8" cy="17.2" r="1.8" fill="#10b981"/><path d="M14.2 17.2h7.5" stroke="#10b981" stroke-width="2" stroke-linecap="round"/><circle cx="10.8" cy="21.9" r="1.5" fill="#fbbf24"/><path d="M14.2 21.9h5.2" stroke="#cbd5e1" stroke-width="1.8" stroke-linecap="round"/><path d="M20.5 20.8l2 2 3.8-4.2" fill="none" stroke="#f43f5e" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>`,
    podcast: `<defs><linearGradient id="mn-g-pd" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#fdba74"/><stop offset="100%" stop-color="#f43f5e"/></linearGradient></defs><path d="M7.5 16c2.6-3.8 5.2-5 8.5-2.6 3.3-2.4 5.9-1.2 8.5 2.6-2.4 4.2-5.2 6.5-8.5 6.5s-6.1-2.3-8.5-6.5Z" fill="url(#mn-g-pd)" stroke="${MN_INK}" stroke-width="1.9" stroke-linejoin="round"/><path d="M8.8 16h14.4" stroke="${MN_INK}" stroke-width="1.6"/><path d="M12.5 16.5c1.5 1.8 5.5 1.8 7 0" fill="#fff"/><path d="M10.5 8.5a7.5 7.5 0 0 1 11 0M13 6.2a4.5 4.5 0 0 1 6 0" fill="none" stroke="#4f46e5" stroke-width="1.9" stroke-linecap="round"/><circle cx="26" cy="23.5" r="1.6" fill="#fbbf24"/>`,
    gradcap: `<defs><linearGradient id="mn-g-gc" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#a78bfa"/><stop offset="100%" stop-color="#4338ca"/></linearGradient></defs><path d="M3.5 12.2L16 6.2l12.5 6L16 18.2 3.5 12.2Z" fill="url(#mn-g-gc)" stroke="${MN_INK}" stroke-width="1.9" stroke-linejoin="round"/><path d="M9.5 15.2v4.6c0 1.6 2.9 3 6.5 3s6.5-1.4 6.5-3v-4.6" fill="#6366f1" stroke="${MN_INK}" stroke-width="1.8" stroke-linejoin="round"/><path d="M27.2 13v6.5" stroke="#fbbf24" stroke-width="2.2" stroke-linecap="round"/><circle cx="27.2" cy="20.2" r="1.7" fill="#fbbf24" stroke="${MN_INK}" stroke-width="1.2"/><rect x="8.5" y="23.5" width="15" height="3.8" rx="1.9" fill="#fef3c7" stroke="${MN_INK}" stroke-width="1.6"/><path d="M16 23.5v3.8" stroke="#f43f5e" stroke-width="2"/>`,
    trophy: `<defs><linearGradient id="mn-g-tr" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#fde047"/><stop offset="100%" stop-color="#f59e0b"/></linearGradient></defs><path d="M10.5 4.5h11l1.8 6.8H8.7l1.8-6.8Z" fill="#f43f5e" stroke="${MN_INK}" stroke-width="1.7" stroke-linejoin="round"/><path d="M14 4.5h4v6.8h-4Z" fill="#fff" opacity="0.85"/><circle cx="16" cy="18.2" r="8.2" fill="url(#mn-g-tr)" stroke="${MN_INK}" stroke-width="1.9"/><circle cx="16" cy="18.2" r="5.5" fill="none" stroke="#fff" stroke-width="1.4" opacity="0.8"/><path d="M16 14.3l1.1 2.3 2.5.3-1.9 1.7.5 2.5-2.2-1.2-2.2 1.2.5-2.5-1.9-1.7 2.5-.3 1.1-2.3Z" fill="#fff"/>`,
    mocksp: makeCbtSvg('msp', '#fda4af', '#fb7185', '#f472b6', '#be185d'),
    mockwr: makeCbtSvg('mwr', '#c4b5fd', '#8b5cf6', '#a78bfa', '#5b21b6'),
    mockls: makeCbtSvg('mls', '#93c5fd', '#3b82f6', '#60a5fa', '#2563eb'),
    mockrd: makeCbtSvg('mrd', '#6ee7b7', '#10b981', '#34d399', '#047857'),
    mockfull: makeCbtSvg('mfl', '#93c5fd', '#60a5fa', '#6366f1', '#3730a3'),
    mocktoeic: makeCbtSvg('mtc', '#fde68a', '#f59e0b', '#38bdf8', '#0284c7'),
    layers: `<rect x="5" y="5" width="9.5" height="9.5" rx="3" fill="#fda4af" stroke="${MN_INK}" stroke-width="1.8"/><rect x="17.5" y="5" width="9.5" height="9.5" rx="3" fill="#7dd3fc" stroke="${MN_INK}" stroke-width="1.8"/><rect x="5" y="17.5" width="9.5" height="9.5" rx="3" fill="#fde047" stroke="${MN_INK}" stroke-width="1.8"/><rect x="17.5" y="17.5" width="9.5" height="9.5" rx="3" fill="#6ee7b7" stroke="${MN_INK}" stroke-width="1.8"/>`
  };

  const MODULE_ICON_MAP = {
    gettingtoknoweachother: ['micintro', 'linear-gradient(135deg,#e0f2fe,#ede9fe)'],
    vstepspeakingpart1b1: ['micp1b1', 'linear-gradient(135deg,#ffe4e6,#fce7f3)'],
    vstepspeakingpart1b2: ['micp1b2', 'linear-gradient(135deg,#fce7f3,#fae8ff)'],
    speakingpart2b1: ['micp2b1', 'linear-gradient(135deg,#fffbeb,#e0f2fe)'],
    speakingpart2b2: ['micp2b2', 'linear-gradient(135deg,#fff7ed,#ede9fe)'],
    speakingpart3b1: ['micp3b1', 'linear-gradient(135deg,#ede9fe,#e0f2fe)'],
    speakingpart3b2: ['micp3b2', 'linear-gradient(135deg,#d1fae5,#ccfbf1)'],
    toeicspeaking: ['mictoeic', 'linear-gradient(135deg,#cffafe,#fef3c7)'],
    vstepbasicwriting: ['blocks', 'linear-gradient(135deg,#ffedd5,#fef9c3)'],
    sentencewritingpractice: ['write', 'linear-gradient(135deg,#ede9fe,#dbeafe)'],
    vstepwritingtask1b1: ['flashcards', 'linear-gradient(135deg,#fff7ed,#ede9fe)'],
    vstepwritingtask1b2: ['flashcards', 'linear-gradient(135deg,#ffedd5,#e0f2fe)'],
    'vstepwritingtask1practice-b1': ['mail', 'linear-gradient(135deg,#e0e7ff,#fce7f3)'],
    'vstepwritingtask1practice-b2': ['mail', 'linear-gradient(135deg,#e0f2fe,#ede9fe)'],
    vstepwritingtask2b1: ['essaybook', 'linear-gradient(135deg,#dcfce7,#e0f2fe)'],
    vstepwritingtask2b2: ['essaybook', 'linear-gradient(135deg,#d1fae5,#ede9fe)'],
    'vstepwritingpractice-b1': ['write', 'linear-gradient(135deg,#ede9fe,#fce7f3)'],
    'vstepwritingpractice-b2': ['write', 'linear-gradient(135deg,#e0e7ff,#fae8ff)'],
    toeicwriting: ['write', 'linear-gradient(135deg,#e0f2fe,#ede9fe)'],
    luyennghechongdiec: ['shadowing', 'linear-gradient(135deg,#d1fae5,#ccfbf1)'],
    luyennghetangcuong: ['play', 'linear-gradient(135deg,#ffe4e6,#ffedd5)'],
    vsteplistening: ['headphones', 'linear-gradient(135deg,#dbeafe,#ede9fe)'],
    toeiclistening: ['headphones', 'linear-gradient(135deg,#cffafe,#e0e7ff)'],
    vstepreadingskills: ['readingbook', 'linear-gradient(135deg,#dcfce7,#e0f2fe)'],
    toeicreadingpart5: ['clipboard', 'linear-gradient(135deg,#fef3c7,#e0e7ff)'],
    toeicgrammar: ['blocks', 'linear-gradient(135deg,#dcfce7,#fef9c3)'],
    pronunciation: ['podcast', 'linear-gradient(135deg,#e0f2fe,#ede9fe)'],
    vstepspeakingmocktests: ['mocksp', 'linear-gradient(135deg,#ffe4e6,#fef9c3)'],
    vstepwritingmocktests: ['mockwr', 'linear-gradient(135deg,#ede9fe,#fce7f3)'],
    vsteplisteningmocktests: ['mockls', 'linear-gradient(135deg,#dbeafe,#e0f2fe)'],
    vstepreadingmocktests: ['mockrd', 'linear-gradient(135deg,#dcfce7,#e0f2fe)'],
    vstepmocktests: ['mockfull', 'linear-gradient(135deg,#ede9fe,#dbeafe)'],
    toeicplacementtest: ['mocktoeic', 'linear-gradient(135deg,#fef3c7,#dcfce7)']
  };

  const SKILL_ICON_MAP = {
    all: 'layers',
    speaking: 'mic',
    writing: 'write',
    listening: 'headphones',
    reading: 'readingbook',
    foundation: 'podcast',
    mocktest: 'mockfull'
  };

  let __svgUid = 0;
  function renderFlatSvg(key, size) {
    const raw = FLAT_SVGS[key] || FLAT_SVGS.layers;
    const s = size || 28;
    const uid = ++__svgUid;
    // Namespace gradient IDs per instance so duplicate icons never conflict in the DOM
    const inner = raw.replace(/mn-g-([a-z0-9]+)/g, `mn-g-$1-${uid}`);
    if (String(key || '').startsWith('mock')) {
      return `<svg viewBox="0 0 43 30" width="${Math.round(s * 1.28)}" height="${Math.round(s * 0.9)}" aria-hidden="true">${inner}</svg>`;
    }
    return `<svg viewBox="0 0 32 32" width="${s}" height="${s}" aria-hidden="true">${inner}</svg>`;
  }

  function getSkillSvgIcon(skillId, size) {
    return renderFlatSvg(SKILL_ICON_MAP[skillId] || 'layers', size || 20);
  }

  function getModuleIconSpec(mod) {
    const hit = mod && MODULE_ICON_MAP[mod.id];
    if (hit) return { key: hit[0], bg: hit[1] };
    return { key: SKILL_ICON_MAP[mod && mod.skill] || 'layers', bg: '#eef2ff' };
  }

  function renderModuleCardHtml(mod, stat, isAssigned, isTeacherView, isLockedByClass) {
    const sk = getSkillMeta(mod.skill);
    const iconSpec = getModuleIconSpec(mod);
    const lvlText = mod.level === 'ALL'
      ? 'B1 • B2 • TOEIC'
      : (mod.level === 'BOTH' ? 'B1 - B2' : `Khóa ${mod.level}`);
    const footerLevelTag = mod.level === 'ALL'
      ? 'B1 • B2 • TOEIC'
      : (mod.level === 'BOTH' ? 'B1 - B2' : mod.level);
    const teacherFootText = `${sk.short} • ${footerLevelTag}`;

    if (isLockedByClass) {
      const clsName = (state.student && state.student.classCode) || '';
      return `
        <div class="module-card locked-class" title="Miss Nguyệt sẽ mở khóa khi lớp ${esc(clsName)} học tới phần này">
          <div class="mod-head">
            <div class="mod-icon mod-icon-svg" style="background:${iconSpec.bg};">${renderFlatSvg(iconSpec.key, 28)}<span class="mod-lock-dot"><i class="fa-solid fa-lock"></i></span></div>
            <div class="mod-badges">
              <span class="lvl-tag ${mod.level}">${lvlText}</span>
            </div>
          </div>
          <h3 class="mod-title">${esc(mod.title)}</h3>
          <p class="mod-sub">${esc(mod.subtitle)}</p>
          <div class="mod-foot">
            <span class="mod-stat">Sẽ mở theo lộ trình lớp ${esc(clsName)}</span>
            <span class="locked-pill-btn"><i class="fa-solid fa-lock"></i> Chưa mở khóa</span>
          </div>
        </div>
      `;
    }

    const statHtml = stat
      ? `<span class="mod-stat studied"><i class="fa-solid fa-circle-check"></i> Đã học ${stat.minutes}p (${stat.sessions} buổi) • ${footerLevelTag}</span>`
      : `<span class="mod-stat">${isTeacherView ? esc(teacherFootText) : `${footerLevelTag} • Chưa vào học`}</span>`;

    const cloudProg = !isTeacherView ? getStudentCloudProgressForMod(mod) : null;
    const cloudHtml = cloudProg
      ? `<div style="margin:6px 0 10px;padding:5px 10px;border-radius:8px;background:rgba(16,185,129,0.09);border:1px solid rgba(16,185,129,0.28);color:#047857;font-size:0.78rem;font-weight:700;display:flex;align-items:center;justify-content:space-between;gap:6px;flex-wrap:wrap;"><span><i class="fa-solid fa-cloud-arrow-up"></i> Đã lưu: ${esc(cloudProg.summaryText)}</span>${cloudProg.updatedAt ? `<span style="opacity:0.78;font-weight:600;font-size:0.72rem;">${esc(formatCloudShortTime(cloudProg.updatedAt))}</span>` : ''}</div>`
      : '';

    return `
      <div class="module-card ${isAssigned ? 'assigned' : ''}">
        <div class="mod-head">
          <div class="mod-icon mod-icon-svg" style="background:${iconSpec.bg};">${renderFlatSvg(iconSpec.key, 29)}</div>
          <div class="mod-badges">
            ${isAssigned ? '<span class="hw-ribbon"><i class="fa-solid fa-thumbtack"></i> Bài cô giao</span>' : ''}
            <span class="lvl-tag ${mod.level}">${lvlText}</span>
          </div>
        </div>
        <h3 class="mod-title">${esc(mod.title)}</h3>
        <p class="mod-sub">${esc(mod.subtitle)}</p>
        ${cloudHtml}
        <div class="mod-foot">
          ${statHtml}
          <div style="display:flex; gap:6px;">
            <button type="button" class="btn btn-primary btn-xs" data-launch-mod="${esc(mod.id)}" data-newtab="${isTeacherView ? '1' : '0'}">
              Vào học <i class="fa-solid fa-arrow-right"></i>
            </button>
            <button type="button" class="btn btn-ghost btn-xs" data-launch-mod="${esc(mod.id)}" data-newtab="1" title="Mở trong tab mới">
              <i class="fa-solid fa-up-right-from-square"></i>
            </button>
          </div>
        </div>
      </div>
    `;
  }

  function renderStudentCatalog() {
    const st = state.student;
    if (!st) return;
    const lvl = st.level;
    const blockedLvl = lvl === 'B1' ? 'B2' : 'B1';
    const levelTotal = CATALOG.filter(m => canStudentAccess(m, lvl)).length;
    const unlockedTotal = CATALOG.filter(m => isModuleUnlockedForStudent(m, st)).length;

    const banner = $('st-level-guard-banner');
    banner.className = 'level-banner ' + (lvl === 'TOEIC' ? 'toeic' : (lvl === 'B2' ? 'b2' : 'b1'));
    banner.innerHTML = `
      <div>
        <i class="fa-solid fa-shield-halved"></i>
        <strong>Lộ trình Lớp ${esc(st.classCode)} (Khóa ${esc(lvl)}):</strong>
        Miss Nguyệt đã mở <strong>${unlockedTotal}/${levelTotal}</strong> trang học liệu cho lớp bạn. Các mục chưa học tới sẽ có biểu tượng 🔒 và tự mở khi cô dạy tới phần đó.
      </div>
      <span class="count-pill">🔓 Đang mở ${unlockedTotal}/${levelTotal} trang</span>
    `;

    const statMap = getStudentSiteStatMap();
    const assignedSet = getStudentAssignedSiteTokens();
    const q = stripTones(state.studentSearch);

    // Lọc học liệu thuộc khóa của học viên, xếp các bài ĐÃ MỞ lên trước, các bài CHƯA MỞ (khóa theo lớp) xuống sau
    const levelMods = CATALOG.filter((m) => {
      if (!canStudentAccess(m, lvl)) return false;
      if (!moduleMatchesSkill(m, state.studentSkillFilter)) return false;
      if (q) {
        const hay = stripTones(`${m.title} ${m.subtitle} ${m.siteName} ${(m.tags || []).join(' ')}`);
        if (!hay.includes(q)) return false;
      }
      return true;
    });
    levelMods.sort((a, b) => {
      const ua = isModuleUnlockedForStudent(a, st) ? 0 : 1;
      const ub = isModuleUnlockedForStudent(b, st) ? 0 : 1;
      return ua - ub;
    });

    const grid = $('st-catalog-grid');
    if (!levelMods.length) {
      grid.innerHTML = `<div class="panel-card empty-box" style="grid-column:1/-1;"><i class="fa-solid fa-magnifying-glass"></i>Không tìm thấy nội dung phù hợp với từ khóa của bạn.</div>`;
    } else {
      grid.innerHTML = levelMods.map((m) => {
        const unlocked = isModuleUnlockedForStudent(m, st);
        const stat = statMap[normalizeSiteToken(m.siteName)] || statMap[normalizeSiteToken(m.id)] || null;
        const isAss = unlocked && !!(assignedSet[normalizeSiteToken(m.id)] || assignedSet[normalizeSiteToken(m.siteName)]);
        return renderModuleCardHtml(m, stat, isAss, false, !unlocked);
      }).join('');

      grid.querySelectorAll('[data-launch-mod]').forEach((btn) => {
        btn.addEventListener('click', () => launchModule(btn.getAttribute('data-launch-mod'), btn.getAttribute('data-newtab') === '1'));
      });
    }

    // Khu vực thông báo các nội dung thuộc trình độ đối lập ĐÃ BỊ KHÓA (tuyệt đối không gắn URL!)
    const lockedMods = CATALOG.filter(m => !canStudentAccess(m, lvl));
    $('st-locked-section').innerHTML = `
      <div class="locked-head">
        <i class="fa-solid fa-lock"></i>
        <span>Nội dung dành riêng cho Khóa ${blockedLvl} (${lockedMods.length} trang – Đã khóa với tài khoản ${esc(lvl)})</span>
      </div>
      <div class="locked-chips">
        ${lockedMods.map(m => `<span class="locked-chip" title="Chỉ mở cho học viên Khóa ${blockedLvl}"><i class="fa-solid fa-lock"></i> ${esc(m.title)}</span>`).join('')}
      </div>
    `;
  }

  function renderStudentPortfolio() {
    const p = state.studentProfile;
    if (!p) return;

    // Submissions
    const subs = p.submissions || [];
    const subWrap = $('st-submissions-list');
    if (!subs.length) {
      subWrap.innerHTML = `<div class="empty-box"><i class="fa-regular fa-folder-open"></i>Chưa có bài nộp chi tiết nào được ghi nhận. Khi bạn viết bài Writing, ghi âm Speaking hoặc làm bài Listening/Reading, kết quả sẽ tự động lưu tại đây!</div>`;
    } else {
      subWrap.innerHTML = subs.map((s) => renderSubmissionCardHtml(s, false)).join('');
      bindSubmissionModalTriggers(subWrap, subs);
    }

    // Logs
    const logs = p.recentLogs || [];
    const tbody = $('st-logs-tbody');
    if (!logs.length) {
      tbody.innerHTML = `<tr><td colspan="5" style="text-align:center; padding:28px; color:var(--text-muted);">Chưa có lịch sử phiên học nào.</td></tr>`;
    } else {
      tbody.innerHTML = logs.map((l) => `
        <tr>
          <td style="white-space:nowrap;"><strong>${esc(l.startTime)}</strong></td>
          <td><span class="hw-site-tag">${esc(getFriendlySiteInfo(l.siteName).label)}</span></td>
          <td style="white-space:nowrap; font-weight:700; color:var(--emerald);">${esc(l.durationMin > 0 ? formatMinutesShort(l.durationMin) : (l.durationText || '1 lượt'))}</td>
          <td>${esc(l.content || '—')}</td>
          <td>${esc(l.result || '—')}</td>
        </tr>
      `).join('');
    }
  }

  function renderSubmissionCardHtml(s, showStudentHeader) {
    const audioHtml = (s.audioLinks || []).map((a, idx) => `
      <button type="button" class="btn btn-soft btn-xs" data-play-audio="${esc(a.previewUrl)}" data-audio-label="${esc(a.label || 'Bản ghi âm ' + (idx + 1))}">
        <i class="fa-solid fa-play"></i> Nghe: ${esc(a.label || 'Ghi âm ' + (idx + 1))}
      </button>
      <a href="${esc(a.viewUrl)}" target="_blank" rel="noopener noreferrer" class="btn btn-ghost btn-xs">
        <i class="fa-brands fa-google-drive"></i> Mở Drive
      </a>
    `).join('');

    return `
      <div class="sub-card">
        <div class="sub-card-top">
          <div>
            <strong>${showStudentHeader ? `${esc(s.studentName)} (${esc(s.classCode)}) • ` : ''}${esc(getDisplaySiteTitle(s.siteId, s.siteName))}</strong>
            <div class="sub-meta-line">
              <i class="fa-regular fa-clock"></i> ${esc(s.time)}
              ${s.skill ? ` • <strong>${esc(s.skill)}</strong>` : ''}
              ${s.topic ? ` • ${esc(s.topic)}` : ''}
            </div>
          </div>
          ${s.result ? `<span class="status-badge done">${esc(s.result)}</span>` : ''}
        </div>
        ${s.workText ? `<div class="sub-work-preview">${esc(s.workText)}</div>` : ''}
        ${audioHtml ? `<div class="audio-links-row">${audioHtml}</div>` : ''}
      </div>
    `;
  }

  function bindSubmissionModalTriggers(container) {
    container.querySelectorAll('[data-play-audio]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const previewUrl = btn.getAttribute('data-play-audio');
        const label = btn.getAttribute('data-audio-label') || 'Bản ghi âm Speaking';
        openModal(label, 'Nghe trực tiếp bản ghi âm lưu trên Google Drive', `
          <iframe src="${esc(previewUrl)}" class="drive-audio-frame" allow="autoplay"></iframe>
          <div style="text-align:right;">
            <a href="${esc(previewUrl.replace('/preview', '/view'))}" target="_blank" rel="noopener noreferrer" class="btn btn-soft btn-sm">
              <i class="fa-brands fa-google-drive"></i> Mở toàn màn hình trên Google Drive
            </a>
          </div>
        `);
      });
    });
  }

  // ==========================================================================
  // TEACHER APPLICATION VIEW
  // ==========================================================================
  function enterTeacherApp() {
    state.teacherPreview = false;
    $('login-screen').classList.add('hidden');
    $('app-shell').classList.remove('hidden');
    $('student-workspace').classList.add('hidden');
    $('teacher-workspace').classList.remove('hidden');
    $('teacher-preview-bar').classList.add('hidden');
    $('btn-teacher-preview-student').classList.remove('hidden');

    const badge = $('topbar-identity-badge');
    badge.className = 'identity-pill teacher';
    badge.innerHTML = `<i class="fa-solid fa-chalkboard-user"></i> <span>Miss Nguyệt (Quản lý)</span>`;

    renderTeacherNav();
    syncFlowerGardenAccount();
    populateTeacherClassDropdowns();
    renderTeacherLibrarySkills();
    renderTeacherLibrary();
    switchTeacherTab('tc-radar');
    loadTeacherDashboardData();

    if (window.VstepLiveMonitor) {
      window.VstepLiveMonitor.start({
        containerId: 'tc-live-host',
        getClasses: () => Object.keys(state.rosters || {}),
        getCatalog: () => CATALOG || [],
        onCountChange: (count) => {
          state.liveOnlineCount = count;
          const badgeEl = $('tc-live-nav-badge');
          if (badgeEl) {
            badgeEl.textContent = count > 0 ? String(count) : '';
            badgeEl.classList.toggle('hidden', count <= 0);
          }
        }
      });
    }
  }

  // ==========================================================================
  // TEACHER -> STUDENT PREVIEW MODE (XEM THỬ GIAO DIỆN HỌC VIÊN THEO TỪNG LỚP)
  // ==========================================================================
  function populatePreviewClassSelect(selectedClass) {
    const sel = $('preview-class-select');
    const cpList = (state.teacherData && state.teacherData.classPasswords) || [];
    const codes = cpList.length
      ? cpList.map(c => c.classCode)
      : Object.keys(state.classMeta);
    const uniqueCodes = Array.from(new Set(codes)).filter(c => c && c !== 'CB206');

    sel.innerHTML = uniqueCodes.map((code) => {
      const cp = cpList.find(x => x.classCode === code);
      const lvl = (cp && cp.level) || inferClassLevel(code);
      return `<option value="${esc(code)}">Lớp ${esc(code)} (Khóa ${lvl})</option>`;
    }).join('');

    if (selectedClass && uniqueCodes.includes(selectedClass)) {
      sel.value = selectedClass;
    } else if (uniqueCodes.length) {
      sel.value = uniqueCodes[0];
    }
  }

  function populatePreviewStudentSelect(classCode, selectedKey) {
    const sel = $('preview-student-select');
    const allSt = (state.teacherData && state.teacherData.students) || [];
    const inClass = allSt.filter(s => s.classCode === classCode);
    sel.innerHTML = `<option value="__SAMPLE__">👤 Học viên mẫu (Lớp ${esc(classCode)})</option>` +
      inClass.map(s => `<option value="${esc(s.studentKey)}">${esc(s.studentName)}${s.totalMinutes > 0 ? ` (${formatMinutesShort(s.totalMinutes)})` : ''}</option>`).join('');
    if (selectedKey && inClass.some(s => s.studentKey === selectedKey)) {
      sel.value = selectedKey;
    } else {
      sel.value = '__SAMPLE__';
    }
  }

  function buildPreviewProfilePayload(classCode, studentKey) {
    const data = state.teacherData || {};
    const cpList = data.classPasswords || [];
    const cp = cpList.find(x => x.classCode === classCode);
    const level = (cp && cp.level) || inferClassLevel(classCode);
    const allowedSites = (cp && cp.allowedSites) || 'ALL';

    const realSt = studentKey && studentKey !== '__SAMPLE__'
      ? (data.students || []).find(s => s.studentKey === studentKey)
      : null;

    const studentObj = {
      studentKey: realSt ? realSt.studentKey : (classCode + '|hoc vien mau'),
      studentName: realSt ? realSt.studentName : `Học viên mẫu (${classCode})`,
      classCode,
      level,
      email: (realSt && realSt.email) || `hocvien.${classCode.toLowerCase()}@gmail.com`,
      allowedSites
    };

    const rawAssigns = (data.assignments || []).filter((a) => {
      if (getToeicGroup(a.classCode)) return classCode === 'TOEIC' && (!realSt || isStudentInToeicGroup(a.classCode, realSt.studentName));
      if (a.classCode === classCode || a.classCode === 'ALL') return true;
      if (a.classCode === 'ALL_B1' && level === 'B1') return true;
      if (a.classCode === 'ALL_B2' && level === 'B2') return true;
      if (a.classCode === 'ALL_TOEIC' && level === 'TOEIC') return true;
      return false;
    });

    const mappedAssigns = rawAssigns.map((a) => {
      let pr = { status: 'pending', minutes: 0, submissionsCount: 0 };
      if (realSt) {
        const dHit = (a.doneList || []).find(x => x.studentKey === realSt.studentKey);
        const iHit = (a.inProgressList || []).find(x => x.studentKey === realSt.studentKey);
        if (dHit) pr = { status: 'done', minutes: dHit.minutes || 0, submissionsCount: dHit.submissionsCount || 0 };
        else if (iHit) pr = { status: 'in_progress', minutes: iHit.minutes || 0, submissionsCount: iHit.submissionsCount || 0 };
      }
      return {
        id: a.id,
        classCode: a.classCode,
        level: a.level,
        title: a.title,
        siteId: a.siteId,
        siteName: a.siteName,
        instructions: a.instructions,
        dueDate: a.dueDate,
        createdAt: a.createdAt,
        progress: pr
      };
    });

    const skillStats = {
      speaking: { minutes: 0, sessions: 0 },
      writing: { minutes: 0, sessions: 0 },
      listening: { minutes: 0, sessions: 0 },
      reading: { minutes: 0, sessions: 0 },
      foundation: { minutes: 0, sessions: 0 },
      mocktest: { minutes: 0, sessions: 0 }
    };
    if (realSt && Array.isArray(realSt.websites)) {
      realSt.websites.forEach((w) => {
        const info = getFriendlySiteInfo(w.siteName);
        const k = skillStats[info.skill] ? info.skill : 'foundation';
        skillStats[k].minutes = Math.round((skillStats[k].minutes + (Number(w.minutes) || 0)) * 10) / 10;
        skillStats[k].sessions += (Number(w.sessions) || 0);
      });
    }

    const totalMin = realSt ? (Number(realSt.totalMinutes) || 0) : 0;
    const doneCount = mappedAssigns.filter(a => a.progress.status === 'done').length;

    return {
      student: studentObj,
      profile: {
        ok: true,
        student: studentObj,
        summary: {
          totalSessions: realSt ? (realSt.sessions || 0) : 0,
          totalMinutesAll: totalMin,
          totalTimeAllText: formatMinutesShort(totalMin),
          totalMinutes7: totalMin,
          totalTime7Text: formatMinutesShort(totalMin),
          totalSessions7: realSt ? (realSt.sessions || 0) : 0,
          activeDays7: realSt ? (realSt.activeDays || 0) : 0,
          streakDays: realSt ? (realSt.activeDays || 0) : 0,
          submissionsCount: realSt ? ((realSt.submissions || []).length) : 0,
          assignmentsTotal: mappedAssigns.length,
          assignmentsDone: doneCount
        },
        skillStats,
        websites: realSt ? (realSt.websites || []) : [],
        assignments: mappedAssigns,
        lessonProgress: sortLessonProgressList(((state.teacherData && state.teacherData.lessonProgress) || []).filter(lp => {
          if (lp.classCode === classCode) return true;
          return classCode === 'TOEIC' && lp.groupCode && (!realSt || isStudentInToeicGroup(lp.groupCode, realSt.studentName));
        })),
        feedbacks: realSt ? (realSt.feedbacks || []) : [],
        studentMessages: realSt ? (realSt.studentMessages || []) : [],
        recentLogs: realSt ? (realSt.logs || []) : [],
        submissions: realSt ? (realSt.submissions || []) : []
      }
    };
  }

  function enterStudentPreviewMode(classCode, studentKey) {
    if (!state.teacher) return;
    if (window.VstepLiveMonitor) window.VstepLiveMonitor.stop();
    populatePreviewClassSelect(classCode);
    const activeCls = $('preview-class-select').value;
    populatePreviewStudentSelect(activeCls, studentKey);
    const activeStKey = $('preview-student-select').value;

    const built = buildPreviewProfilePayload(activeCls, activeStKey);
    const targetTab = (state.teacherPreview && state.studentTab) ? state.studentTab : 'st-overview';
    state.teacherPreview = true;
    state.mode = 'student';
    state.student = built.student;
    state.studentProfile = built.profile;
    state.studentSkillFilter = 'all';
    state.studentSearch = '';
    if ($('st-catalog-search')) $('st-catalog-search').value = '';

    $('teacher-workspace').classList.add('hidden');
    $('student-workspace').classList.remove('hidden');
    $('teacher-preview-bar').classList.remove('hidden');
    $('btn-teacher-preview-student').classList.add('hidden');

    const st = state.student;
    const badge = $('topbar-identity-badge');
    badge.className = 'identity-pill ' + (st.level === 'B2' ? 'b2' : 'b1');
    badge.innerHTML = `
      <i class="fa-solid fa-eye"></i>
      <span>Xem thử: ${esc(st.studentName)}</span>
      <span>•</span>
      <span>${esc(st.classCode)} (${esc(st.level)})</span>
    `;

    renderStudentNav();
    switchStudentTab(targetTab);
    renderStudentSkillPills();
    renderStudentDashboard();
    loadStudentCloudProgress(st);
    showToast(`Đang xem giao diện Học viên – Lớp ${st.classCode} (Khóa ${st.level})`, 'info');
  }

  function exitStudentPreviewMode() {
    if (!state.teacher) return;
    state.teacherPreview = false;
    state.mode = 'teacher';
    state.student = null;
    state.studentProfile = null;

    $('teacher-preview-bar').classList.add('hidden');
    $('student-workspace').classList.add('hidden');
    $('teacher-workspace').classList.remove('hidden');
    $('btn-teacher-preview-student').classList.remove('hidden');

    const badge = $('topbar-identity-badge');
    badge.className = 'identity-pill teacher';
    badge.innerHTML = `<i class="fa-solid fa-chalkboard-user"></i> <span>Miss Nguyệt (Quản lý)</span>`;

    renderTeacherNav();
    switchTeacherTab(state.teacherTab || 'tc-radar');
    updateTeacherCatWidget();
    showToast('Đã quay về chế độ Giáo viên!', 'success');
  }

  function updateTeacherCatWidget() {
    if (!window.CatManager || state.mode !== 'teacher' || state.teacherPreview) return;
    const data = state.teacherData || {};
    const students = data.students || [];
    const zeroCount = students.filter(s => s.sessions === 0).length;
    const activeAssignments = (data.assignments || []).length;
    window.CatManager.updateTeacher({
      summary: { activeAssignments, zeroMinStudents: zeroCount },
      onGoTeacherHw: () => switchTeacherTab('tc-homework')
    });
  }

  function renderTeacherNav() {
    const nav = $('main-nav-bar');
    const activeHwCount = (state.teacherData && state.teacherData.assignments && state.teacherData.assignments.length) || 0;
    const liveCount = (window.VstepLiveMonitor && window.VstepLiveMonitor.getOnlineCount()) || state.liveOnlineCount || 0;
    nav.innerHTML = `
      <button type="button" class="nav-tab ${state.teacherTab === 'tc-radar' ? 'active' : ''}" data-tctab="tc-radar">
        <i class="fa-solid fa-chart-line"></i> Theo dõi lớp
      </button>
      <button type="button" class="nav-tab nav-tab-live ${state.teacherTab === 'tc-live' ? 'active' : ''}" data-tctab="tc-live">
        <span class="nav-live-dot"></span> LIVE
        <span id="tc-live-nav-badge" class="nav-badge nav-badge-live ${liveCount > 0 ? '' : 'hidden'}">${liveCount > 0 ? liveCount : ''}</span>
      </button>
      <button type="button" class="nav-tab ${state.teacherTab === 'tc-homework' ? 'active' : ''}" data-tctab="tc-homework">
        <i class="fa-solid fa-clipboard-list"></i> Giao bài tập ${activeHwCount ? `<span class="nav-badge" style="background:var(--indigo-600);">${activeHwCount}</span>` : ''}
      </button>
      <button type="button" class="nav-tab ${state.teacherTab === 'tc-lessons' ? 'active' : ''}" data-tctab="tc-lessons">
        <i class="fa-solid fa-clipboard-user"></i> Điểm danh & Tiến độ
      </button>
      <button type="button" class="nav-tab ${state.teacherTab === 'tc-submissions' ? 'active' : ''}" data-tctab="tc-submissions">
        <i class="fa-solid fa-inbox"></i> Bài nộp
      </button>
      <button type="button" class="nav-tab ${state.teacherTab === 'tc-accounts' ? 'active' : ''}" data-tctab="tc-accounts">
        <i class="fa-solid fa-key"></i> Mật khẩu & Email
      </button>
      <button type="button" class="nav-tab ${state.teacherTab === 'tc-library' ? 'active' : ''}" data-tctab="tc-library">
        <i class="fa-solid fa-grid-2"></i> Kho ${CATALOG.length} Web
      </button>
      <button type="button" class="nav-tab nav-tab-garden ${state.teacherTab === 'tc-garden' ? 'active' : ''}" data-tctab="tc-garden">
        <span>🌱</span> Chăm Hoa
      </button>
    `;
    nav.querySelectorAll('[data-tctab]').forEach((btn) => {
      btn.addEventListener('click', () => switchTeacherTab(btn.getAttribute('data-tctab')));
    });
  }

  function switchTeacherTab(tabId) {
    state.teacherTab = tabId;
    document.querySelectorAll('#teacher-workspace .tab-view').forEach(v => v.classList.add('hidden'));
    const map = {
      'tc-radar': 'tc-view-radar',
      'tc-live': 'tc-view-live',
      'tc-homework': 'tc-view-homework',
      'tc-lessons': 'tc-view-lessons',
      'tc-submissions': 'tc-view-submissions',
      'tc-accounts': 'tc-view-accounts',
      'tc-library': 'tc-view-library',
      'tc-garden': 'tc-view-garden',
      'tc-messages': 'tc-view-messages'
    };
    const target = $(map[tabId]);
    if (target) target.classList.remove('hidden');
    if (tabId === 'tc-messages') {
      markCurrentMessagesSeen();
      renderTeacherMessages();
    }
    renderTeacherNav();
    updateTopbarMessagesBadge();
    if (window.VstepLiveMonitor) {
      window.VstepLiveMonitor.setWatching(tabId === 'tc-live');
    }
    if (tabId === 'tc-garden') {
      mountFlowerGarden('tc-garden-host');
    }
  }

  function populateTeacherClassDropdowns() {
    const codes = Object.keys(state.rosters).sort((a, b) => {
      const actA = (state.classMeta[a] && state.classMeta[a].active) ? 0 : 1;
      const actB = (state.classMeta[b] && state.classMeta[b].active) ? 0 : 1;
      if (actA !== actB) return actA - actB;
      return a.localeCompare(b);
    });

    const optsAll = '<option value="ALL">Tất cả các lớp</option>' + codes.map((c) => {
      const lvl = inferClassLevel(c);
      const act = state.classMeta[c] && state.classMeta[c].active === false ? ' (Lưu trữ)' : '';
      return `<option value="${esc(c)}">${esc(c)} (${lvl})${act}</option>`;
    }).join('');

    $('tc-class-filter').innerHTML = optsAll;
    $('tc-sub-class-filter').innerHTML = optsAll;
    $('tc-acc-class-filter').innerHTML = optsAll;
    if ($('tc-msg-class-filter')) {
      const prevMsgCls = state.tcMsgClass || 'ALL';
      $('tc-msg-class-filter').innerHTML = optsAll;
      $('tc-msg-class-filter').value = codes.includes(prevMsgCls) ? prevMsgCls : 'ALL';
    }
    if ($('lp-filter-class')) {
      const prevLpFilter = state.tcLpClass || 'ALL';
      const lpFilterCodes = [];
      codes.forEach((c) => {
        if (c === 'TOEIC') TOEIC_GROUPS.forEach(g => lpFilterCodes.push(g));
        else lpFilterCodes.push({ code: c, label: `Lớp ${c}` });
      });
      const hasLegacyToeicLp = ((state.teacherData && state.teacherData.lessonProgress) || []).some(x => x.classCode === 'TOEIC');
      if (hasLegacyToeicLp && !lpFilterCodes.some(x => x.code === 'TOEIC')) {
        lpFilterCodes.push({ code: 'TOEIC', label: 'TOEIC (cũ - chung)' });
      }
      $('lp-filter-class').innerHTML = `<option value="ALL">Tất cả lớp</option>` + lpFilterCodes.map(x => `<option value="${esc(x.code)}">${esc(x.label)}</option>`).join('');
      const validFilter = ['ALL'].concat(lpFilterCodes.map(x => x.code));
      $('lp-filter-class').value = validFilter.includes(prevLpFilter) ? prevLpFilter : 'ALL';
    }
    if ($('lp-class-select')) {
      const prevLpCls = $('lp-class-select').value;
      const expandForLessons = (arr) => {
        const out = [];
        arr.forEach((c) => {
          if (c === 'TOEIC') TOEIC_GROUPS.forEach(g => out.push(g.code));
          else out.push(c);
        });
        return out;
      };
      const activeCodes = expandForLessons(codes.filter(c => !FINISHED_TEACHING_CLASSES.has(c) && (!state.classMeta[c] || state.classMeta[c].active !== false)));
      const inactiveCodes = expandForLessons(codes.filter(c => FINISHED_TEACHING_CLASSES.has(c) || (state.classMeta[c] && state.classMeta[c].active === false)));
      const fmtLpOpt = (c) => {
        const g = getToeicGroup(c);
        if (g) return `<option value="${esc(g.code)}">${esc(g.label)} (${esc(g.members.map(n => n.split(' ').pop()).join(' & '))})</option>`;
        return `<option value="${esc(c)}">Lớp ${esc(c)} (${inferClassLevel(c)})</option>`;
      };
      $('lp-class-select').innerHTML =
        `<optgroup label="Lớp đang giảng dạy">${activeCodes.map(fmtLpOpt).join('')}</optgroup>` +
        (inactiveCodes.length ? `<optgroup label="Lớp đã kết khóa">${inactiveCodes.map(fmtLpOpt).join('')}</optgroup>` : '');
      const selectedCls = (prevLpCls && activeCodes.includes(prevLpCls)) ? prevLpCls : (activeCodes[0] || codes[0] || '');
      if (selectedCls) $('lp-class-select').value = selectedCls;
      renderLessonClassPills(activeCodes, selectedCls);
      if (!$('lp-edit-id').value && selectedCls) syncLessonFormDefaultsForClass(selectedCls);
    }

    // Dropdown giao bài tập
    const expandForHw = (arr) => {
      const out = [];
      arr.forEach((c) => {
        if (c === 'TOEIC') TOEIC_GROUPS.forEach(g => out.push(g.code));
        else out.push(c);
      });
      return out;
    };
    const fmtHwOpt = (c) => {
      const g = getToeicGroup(c);
      if (g) return `<option value="${esc(g.code)}">${esc(g.label)} (${esc(g.members.map(n => n.split(' ').pop()).join(' & '))})</option>`;
      return `<option value="${esc(c)}">Lớp ${esc(c)} (Khóa ${inferClassLevel(c)})</option>`;
    };
    $('hw-class-select').innerHTML = `
      <optgroup label="Lớp đang giảng dạy">
        ${expandForHw(codes.filter(c => !FINISHED_TEACHING_CLASSES.has(c) && (!state.classMeta[c] || state.classMeta[c].active !== false))).map(fmtHwOpt).join('')}
      </optgroup>
      <optgroup label="Giao hàng loạt theo Khóa">
        <option value="ALL_B1">Tất cả các lớp Khóa B1</option>
        <option value="ALL_B2">Tất cả các lớp Khóa B2</option>
        <option value="ALL_TOEIC">Tất cả các nhóm TOEIC (4 bạn)</option>
        <option value="ALL">Tất cả các lớp (VSTEP B1 - B2)</option>
      </optgroup>
      <optgroup label="Lớp đã kết khóa">
        ${expandForHw(codes.filter(c => FINISHED_TEACHING_CLASSES.has(c) || (state.classMeta[c] && state.classMeta[c].active === false))).map(fmtHwOpt).join('')}
      </optgroup>
    `;
    populateHomeworkSiteSelect();
  }

  function populateHomeworkSiteSelect() {
    const targetCls = $('hw-class-select').value || 'ALL';
    let targetLevel = 'BOTH';
    if (targetCls === 'ALL_B1') targetLevel = 'B1';
    else if (targetCls === 'ALL_B2') targetLevel = 'B2';
    else if (targetCls === 'ALL_TOEIC') targetLevel = 'TOEIC';
    else if (targetCls !== 'ALL') targetLevel = inferClassLevel(targetCls);

    const eligible = CATALOG.filter((m) => {
      if (targetLevel === 'BOTH') return m.level === 'BOTH' || m.level === 'ALL';
      return canStudentAccess(m, targetLevel);
    });

    $('hw-site-select').innerHTML = eligible.map((m) => {
      const sk = getSkillMeta(m.skill);
      const lvl = m.level === 'ALL' ? 'B1-B2-TOEIC' : (m.level === 'BOTH' ? 'B1-B2' : m.level);
      return `<option value="${esc(m.id)}">[${sk.short} • ${lvl}] ${esc(m.title)}</option>`;
    }).join('');

    $('hw-site-level-hint').textContent = targetLevel === 'BOTH'
      ? `Đang hiện ${eligible.length} trang web trình độ B1 - B2.`
      : `Đang lọc đúng ${eligible.length} trang web hợp lệ cho Khóa ${targetLevel} (ẩn web của khóa khác).`;
    populateHomeworkPresetSelect();
  }

  function populateHomeworkPresetSelect() {
    const block = $('hw-preset-block');
    const sel = $('hw-preset-select');
    const searchEl = $('hw-preset-search');
    const hintEl = $('hw-preset-hint');
    if (!block || !sel) return;

    const siteId = $('hw-site-select') ? $('hw-site-select').value : '';
    const allPresets = getExercisePresetsForSite(siteId);
    if (!allPresets.length) {
      block.classList.add('hidden');
      sel.innerHTML = '';
      return;
    }

    block.classList.remove('hidden');
    if (searchEl) {
      searchEl.classList.toggle('hidden', allPresets.length <= 15);
    }
    const q = stripTones((searchEl && searchEl.value) || '');
    const filtered = q
      ? allPresets.filter((p) => stripTones(`${p.group || ''} ${p.title} ${p.searchExtra || ''}`).includes(q))
      : allPresets;

    const groups = new Map();
    filtered.forEach((p) => {
      const g = p.group || 'Danh sách bài tập';
      if (!groups.has(g)) groups.set(g, []);
      groups.get(g).push(p);
    });

    let html = `<option value="">✏️ Tự nhập tiêu đề bài tập khác (${filtered.length} bài có sẵn)...</option>`;
    groups.forEach((items, gName) => {
      html += `<optgroup label="${esc(gName)}">` +
        items.map((p) => `<option value="${esc(p.title)}">${esc(p.title)}</option>`).join('') +
        `</optgroup>`;
    });
    sel.innerHTML = html;
    if (hintEl) {
      hintEl.textContent = q
        ? `Tìm thấy ${filtered.length}/${allPresets.length} bài khớp từ khóa — chọn 1 bài để tự điền chuẩn 1-1.`
        : `Có sẵn ${allPresets.length} bài của trang web này — cô chỉ cần chọn 1 click, hệ thống sẽ tự đối chiếu đúng bài nộp điểm!`;
    }
    renderPracticeTickPicker('hw-practice-picker', siteId, hwPracticePickerState, (builtTitle) => {
      if (builtTitle && $('hw-title-input')) {
        $('hw-title-input').value = builtTitle;
        if (sel) sel.value = '';
      }
    });
  }

  function formatShortNowClock() {
    const d = new Date();
    const p = (n) => String(n).padStart(2, '0');
    return `${p(d.getHours())}:${p(d.getMinutes())}:${p(d.getSeconds())}`;
  }

  function updateTeacherSyncBadge() {
    const badge = $('tc-hw-sync-badge');
    if (!badge) return;
    if (state.tcLastSyncedAt) {
      badge.textContent = `🟢 Cập nhật lúc ${state.tcLastSyncedAt} • Tự động 2 phút`;
    } else {
      badge.textContent = '🟢 Tự động cập nhật mỗi 2 phút';
    }
  }

  function mergeExtraSubmissionsIntoStudents(students, extraSubs) {
    if (!Array.isArray(students) || !students.length || !Array.isArray(extraSubs) || !extraSubs.length) return 0;
    const byKey = {};
    students.forEach((s) => { if (s && s.studentKey) byKey[s.studentKey] = s; });
    const touched = new Set();
    let added = 0;
    extraSubs.forEach((raw) => {
      if (!raw || isStudentMessageSub(raw)) return;
      const clean = extractCleanIdentity(raw.studentName, raw.classCode);
      if (!clean) return;
      const st = byKey[clean.studentKey];
      if (!st) return;
      if (!Array.isArray(st.submissions)) st.submissions = [];
      st.submissions.push(Object.assign({}, raw, {
        studentKey: clean.studentKey,
        classCode: clean.classCode,
        studentName: clean.studentName
      }));
      touched.add(st);
    });
    touched.forEach((st) => {
      const before = st.submissions.length;
      st.submissions = normalizeAndDedupeSubmissions(st.submissions, st.level || inferClassLevel(st.classCode));
      if (st.submissions.length > 0 && before > 0) added++;
    });
    return added;
  }

  async function enrichHomeworkSubmissionsByActiveSites(assignments, targetStudentLists) {
    if (!state.teacher || !Array.isArray(assignments) || !assignments.length) return false;
    const uniqueSites = [];
    const seen = new Set();
    assignments.forEach((a) => {
      if (!a || !a.siteId || isLessonLogRecord(a) || isHomeworkArchiveRecord(a) || isUnlockCfgRecord(a)) return;
      const sid = String(a.siteId).trim();
      if (!sid || seen.has(sid)) return;
      seen.add(sid);
      uniqueSites.push({ siteId: sid, siteName: a.siteName || sid });
    });
    if (!uniqueSites.length) return false;
    // Bổ sung bài nộp riêng theo từng trang đang giao bài để khắc phục giới hạn 25 bài/học viên của teacher_dashboard
    const results = await Promise.all(uniqueSites.slice(0, 6).map((u) =>
      apiGet({
        action: 'site_manage',
        siteId: u.siteId,
        siteName: u.siteName,
        days: 30,
        key: state.teacher.key
      }).catch(() => null)
    ));
    let totalAdded = 0;
    results.forEach((r) => {
      if (!r || !r.ok || !Array.isArray(r.submissions) || !r.submissions.length) return;
      targetStudentLists.forEach((list) => {
        if (Array.isArray(list)) totalAdded += mergeExtraSubmissionsIntoStudents(list, r.submissions);
      });
    });
    return totalAdded > 0;
  }

  async function refreshHomeworkSourceStudents30d(forceRefresh) {
    if (!state.teacher || state.homeworkSourceInFlight) return;
    if (!forceRefresh && state.homeworkSourceStudents && (Date.now() - state.homeworkSourceUpdatedAt) < 110 * 1000) {
      return;
    }
    state.homeworkSourceInFlight = true;
    try {
      const res30 = await apiGet({
        action: 'teacher_dashboard',
        days: 30,
        classCode: 'ALL',
        key: state.teacher.key
      });
      if (res30 && res30.ok && Array.isArray(res30.students)) {
        sanitizeTeacherPayload(res30, { windowDaysOverride: 30, skipAssignments: true });
        state.homeworkSourceStudents = res30.students || [];
        state.homeworkSourceUpdatedAt = Date.now();
        const activeAssigns = (state.teacherData && Array.isArray(state.teacherData.assignments))
          ? state.teacherData.assignments
          : [];
        if (activeAssigns.length) {
          await enrichHomeworkSubmissionsByActiveSites(
            activeAssigns,
            [state.homeworkSourceStudents, state.teacherData && state.teacherData.students]
          );
          recomputeAssignmentsWithSource(activeAssigns, state.homeworkSourceStudents);
          state.tcLastSyncedAt = formatShortNowClock();
          renderTeacherHomeworks();
          updateTeacherCatWidget();
        }
      }
    } catch (_) {
      // Bỏ qua lỗi mạng nền để không làm gián đoạn giáo viên
    } finally {
      state.homeworkSourceInFlight = false;
    }
  }

  async function loadTeacherDashboardData(opts) {
    if (!state.teacher) return;
    const silent = !!(opts && opts.silent);
    if (state.tcSyncInFlight) return;
    state.tcSyncInFlight = true;

    const refreshBtn = $('btn-refresh-data');
    if (!silent && refreshBtn) {
      refreshBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> <span class="hide-sm">Đang tải...</span>';
    }

    try {
      let res = await apiGet({
        action: 'teacher_dashboard',
        days: state.tcDays,
        classCode: 'ALL',
        key: state.teacher.key
      });

      // Fallback về action=stats nếu cô chưa cập nhật Apps Script lên v4.0
      if (!res || (!res.ok && res.service)) {
        state.apiReadyV4 = false;
        res = await apiGet({
          action: 'stats',
          days: state.tcDays,
          classCode: 'ALL',
          key: state.teacher.key
        });
        if (res && res.ok && !silent) {
          showToast('Đang tải dữ liệu từ Apps Script v3.1. Hãy cập nhật lên v4.0 để dùng Giao bài tập & Email!', 'info');
        }
      } else {
        state.apiReadyV4 = true;
      }

      if (res && res.ok) {
        // Loại bỏ hoàn toàn lớp CB206 khỏi danh sách lớp & mật khẩu
        if (Array.isArray(res.classPasswords)) {
          res.classPasswords = res.classPasswords.filter(cp => String(cp.classCode || '').toUpperCase() !== 'CB206');
        }
        // Đồng bộ danh sách lớp mới từ MatKhauLop vào dropdown toàn hệ thống (trước khi lọc dữ liệu học viên)
        (res.classPasswords || []).forEach((cp) => {
          if (/^(TOEIC|TC|TO)/i.test(cp.classCode || '')) cp.level = 'TOEIC';
          if (!state.rosters[cp.classCode]) state.rosters[cp.classCode] = [];
          state.classMeta[cp.classCode] = {
            code: cp.classCode,
            level: cp.level || inferClassLevel(cp.classCode),
            active: cp.status === 'ACTIVE',
            schedule: cp.note || ''
          };
        });
        sanitizeTeacherPayload(res);
        // Nếu cô đang xem 30 ngày / tất cả -> cập nhật luôn nguồn 30 ngày cho bài tập (không cần gọi thêm)
        if (state.tcDays === 0 || state.tcDays >= 30) {
          state.homeworkSourceStudents = res.students || [];
          state.homeworkSourceUpdatedAt = Date.now();
        }
        state.teacherData = res;
        state.tcLastSyncedAt = formatShortNowClock();
        if (!silent) populateTeacherClassDropdowns();
        if (res.masterSheetUrl) {
          const link = $('tc-master-sheet-link');
          link.href = res.masterSheetUrl;
          link.classList.remove('hidden');
        }
        renderTeacherRadar();
        renderTeacherHomeworks();
        renderTeacherLessons();
        renderTeacherSubmissions();
        renderTeacherMessages();
        if (!silent) {
          renderTeacherClassPasswords();
          renderTeacherAccounts();
        }
        renderTeacherNav();
        updateTopbarMessagesBadge();
        autoSyncFromClassManagementLocal();

        // Tách riêng tiến độ bài tập khỏi bộ lọc Radar (Hôm nay / 7 ngày): luôn đồng bộ nguồn 30 ngày + bài nộp chuyên trang ở chế độ nền
        if (Array.isArray(res.assignments) && res.assignments.length > 0) {
          if (state.tcDays > 0 && state.tcDays < 30) {
            refreshHomeworkSourceStudents30d(!silent || (Date.now() - state.homeworkSourceUpdatedAt) >= 110 * 1000);
          } else {
            enrichHomeworkSubmissionsByActiveSites(
              res.assignments,
              [state.homeworkSourceStudents, state.teacherData && state.teacherData.students]
            ).then((changed) => {
              if (changed && state.teacherData && Array.isArray(state.teacherData.assignments)) {
                recomputeAssignmentsWithSource(state.teacherData.assignments, state.homeworkSourceStudents || state.teacherData.students || []);
                renderTeacherHomeworks();
                updateTeacherCatWidget();
              }
            });
          }
        }
      } else if (!silent) {
        showToast((res && res.error) || 'Không tải được dữ liệu giáo viên.', 'error');
      }
    } catch (err) {
      if (!silent) showToast('Lỗi tải dữ liệu: ' + err.message, 'error');
    } finally {
      state.tcSyncInFlight = false;
      if (!silent && refreshBtn) {
        refreshBtn.innerHTML = '<i class="fa-solid fa-arrows-rotate"></i> <span class="hide-sm">Làm mới</span>';
      }
    }
  }

  function isKnownAllowedClass(cls) {
    if (!cls || EXCLUDED_CLASSES.has(cls)) return false;
    if (state.classMeta[cls] || state.rosters[cls]) return true;
    // Cho phép các lớp mới chuẩn dạng CB..., B1..., B2..., ONB..., TOEIC..., TC..., TO...
    if (cls.includes('-')) return false;
    return /^(CB|B1|B2|ONB|TOEIC|TC|TO)[A-Z0-9]{0,6}$/i.test(cls);
  }

  function editDistanceShort(a, b) {
    if (a === b) return 0;
    const al = a.length;
    const bl = b.length;
    if (Math.abs(al - bl) > 2) return 3;
    let prev = new Array(bl + 1);
    let curr = new Array(bl + 1);
    for (let j = 0; j <= bl; j++) prev[j] = j;
    for (let i = 1; i <= al; i++) {
      curr[0] = i;
      for (let j = 1; j <= bl; j++) {
        const cost = a[i - 1] === b[j - 1] ? 0 : 1;
        curr[j] = Math.min(prev[j] + 1, curr[j - 1] + 1, prev[j - 1] + cost);
      }
      const tmp = prev; prev = curr; curr = tmp;
    }
    return prev[bl];
  }

  function extractCleanIdentity(rawName, rawClass) {
    let name = String(rawName || '').replace(/\s+/g, ' ').trim();
    let cls = String(rawClass || '').replace(/^(LỚP|LOP|CLASS)\s*/i, '').replace(/\s+/g, '').toUpperCase().trim();
    if (cls === 'TOEIC2026' || cls === 'TOEIC@2026') cls = 'TOEIC';

    // Nhận diện dữ liệu rác từ Google Form cũ dạng: "[BÀI LUYỆN TẬP...]: Học viên Lê Thị Bảo Trân (Lớp B212) | [CHỦ ĐỀ]: ..."
    const combined = `${name} ${rawClass || ''}`;
    const mHv = combined.match(/Học\s*viên\s+([^(\[|:]{2,45}?)\s*\(\s*(?:Lớp\s*)?([A-Za-z0-9_-]{2,12})\s*\)/i);
    if (mHv) {
      name = mHv[1].replace(/\s+/g, ' ').trim();
      cls = mHv[2].toUpperCase().trim();
    } else {
      const mParen = name.match(/^([^(\[|:]{2,45}?)\s*\(\s*(?:Lớp\s*)?([A-Za-z0-9_-]{2,12})\s*\)/i);
      if (mParen && !isKnownAllowedClass(cls)) {
        name = mParen[1].replace(/\s+/g, ' ').trim();
        cls = mParen[2].toUpperCase().trim();
      }
    }

    // Loại bỏ chuỗi ngày giờ bị ghi nhầm vào cột tên (vd: "Mon Nov 30 2026 00:00:00 GMT+0700")
    // Lưu ý: KHÔNG khớp từ đơn "Thu" (tên đệm tiếng Việt như Trịnh Thị Thu Hiền, Thị Thu Trinh)
    const isDateGarbage = /GMT[+-]|\d{2}:\d{2}:\d{2}|\b(Mon|Tue|Wed|Thu|Fri|Sat|Sun)\s+(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)\b|\b20\d{2}\b/i.test(name);
    // Loại bỏ tài khoản thử nghiệm / viết tắt 1 từ (vd: "TIỂN", "MN", "VY")
    const wordCount = name.split(/\s+/).filter(Boolean).length;
    const isTestOrShort = wordCount < 2 || /^(MN|PTMN|GV|ADMIN|TEST|DEMO|MISS\s*NGUYET)$/i.test(stripTones(name)) || /\b(test\s*live|test\s*system|hoc\s*vien\s*mau|test\s*account)\b/i.test(stripTones(name));
    // Kiểm tra hợp lệ: tên không chứa ký hiệu bài thi/báo cáo rác
    const isDirtyName = !name || name.length > 48 || isDateGarbage || isTestOrShort || /[\[\]|✓•]|CHỦ ĐỀ|ĐIỂM\s*TASK|BÀI\s*LUYỆN|LETTER\s*OF|ESSAY|http/i.test(name);
    if (isDirtyName) {
      return null;
    }

    // Nếu học viên bỏ trống ô lớp (CHƯARÕ) hoặc ghi nhầm tên vào ô lớp (vd: TRANNGOMYVY) -> đối chiếu duy nhất trong danh sách 7 lớp để khôi phục bài nộp
    if (!isKnownAllowedClass(cls)) {
      const nSlugLookup = slugKey(name);
      const rosterMatches = [];
      Object.keys(state.rosters || {}).forEach((rCls) => {
        if (EXCLUDED_CLASSES.has(rCls)) return;
        const list = state.rosters[rCls] || [];
        for (let i = 0; i < list.length; i++) {
          if (slugKey(list[i]) === nSlugLookup) {
            rosterMatches.push({ cls: rCls, name: list[i] });
            break;
          }
        }
      });
      if (rosterMatches.length === 1) {
        cls = rosterMatches[0].cls;
        name = rosterMatches[0].name;
      } else {
        return null;
      }
    }

    // Chuẩn hóa tên sửa chính tả chính thức (vd: Nguyễn Tấn Trung -> Nguyễn Tiến Trung)
    const aliasName = STUDENT_NAME_ALIASES[cls + '|' + slugKey(name)];
    if (aliasName) name = aliasName;

    // Khớp chuẩn chính tả nếu có trong danh sách lớp sẵn có (kể cả lỗi gõ thiếu 1 ký tự như "Võ Thị ảo Ngọc" -> "Võ Thị Bảo Ngọc")
    const roster = state.rosters[cls] || [];
    const nSlug = slugKey(name);
    let exactMatched = false;
    for (let i = 0; i < roster.length; i++) {
      if (slugKey(roster[i]) === nSlug) {
        name = roster[i];
        exactMatched = true;
        break;
      }
    }
    if (!exactMatched && nSlug.length >= 10 && roster.length) {
      const nWords = nSlug.split(' ');
      const fuzzyHits = [];
      for (let i = 0; i < roster.length; i++) {
        const rSlug = slugKey(roster[i]);
        const d = editDistanceShort(nSlug, rSlug);
        const rWords = rSlug.split(' ');
        const sameEnds = nWords[0] === rWords[0] && nWords[nWords.length - 1] === rWords[rWords.length - 1];
        if (d <= 1 || (d === 2 && sameEnds)) {
          fuzzyHits.push(roster[i]);
        }
      }
      if (fuzzyHits.length === 1) {
        name = fuzzyHits[0];
      }
    }
    const studentKey = cls + '|' + slugKey(name);
    if (EXCLUDED_STUDENT_KEYS.has(studentKey)) return null;
    return { studentName: name, classCode: cls, studentKey };
  }

  function formatMinutesShort(mins) {
    const raw = Number(mins) || 0;
    if (raw <= 0) return '0 phút';
    if (raw < 1) return '< 1 phút';
    const m = Math.round(raw);
    if (m < 60) return `${m} phút`;
    const h = Math.floor(m / 60);
    const rem = m % 60;
    return rem ? `${h}g ${rem}p` : `${h} giờ`;
  }

  function getFriendlySiteInfo(rawSiteName) {
    const raw = String(rawSiteName || '').trim();
    const tok = normalizeSiteToken(raw);

    // 1. Tra cứu trực tiếp từ danh mục chuẩn CATALOG
    const mod = CATALOG.find(m => normalizeSiteToken(m.siteName) === tok || normalizeSiteToken(m.id) === tok);
    if (mod) {
      let shortTitle = mod.title
        .replace(/^PHÒNG\s+/i, 'Phòng ')
        .replace(/^LUYỆN NGHE CHỐNG ĐIẾC.*/i, 'Luyện Nghe Chống Điếc')
        .replace(/^LUYỆN NGHE TĂNG CƯỜNG.*/i, 'Luyện Nghe Tăng Cường')
        .replace(/^BASIC WRITING.*/i, 'Basic Writing')
        .replace(/^NHẬP MÔN.*/i, 'Nhập môn Speaking')
        .replace(/^KỸ NĂNG ĐỌC HIỂU.*/i, 'Reading Skills')
        .replace(/^KỸ NĂNG LISTENING.*/i, 'Listening VSTEP (3 Parts)')
        .replace(/^NGỮ ÂM CHUẨN.*/i, 'Ngữ âm IPA')
        .replace(/^SPEAKING PART 0?(\d).*/i, (_, n) => `Speaking Part ${n} (${mod.level})`)
        .replace(/^VSTEP FULL MOCK TESTS.*/i, 'Full Mock Tests (4 kỹ năng)');

      // Chuyển Title Case gọn đẹp dễ đọc nếu còn toàn chữ hoa
      if (shortTitle === shortTitle.toUpperCase() && !/MOCK TESTS|IPA|B1|B2/.test(shortTitle)) {
        shortTitle = shortTitle.charAt(0) + shortTitle.slice(1).toLowerCase();
      } else if (/^Phòng /i.test(shortTitle)) {
        // Ví dụ: "Phòng VIẾT LUẬN B2" -> "Phòng Viết Luận B2"
        const mapNice = {
          'vstepwritingtask1b1': 'Phòng Ôn Tập Thư B1',
          'vstepwritingtask1practice-b1': 'Phòng Viết Thư B1',
          'vstepwritingtask2b1': 'Phòng Ôn Tập Luận B1',
          'vstepwritingpractice-b1': 'Phòng Viết Luận B1',
          'vstepwritingtask1b2': 'Phòng Ôn Tập Thư B2',
          'vstepwritingtask1practice-b2': 'Phòng Viết Thư B2',
          'vstepwritingtask2b2': 'Phòng Ôn Tập Luận B2',
          'vstepwritingpractice-b2': 'Phòng Viết Luận B2',
          'sentencewritingpractice': 'Phòng Luyện Viết Câu B1–B2'
        };
        if (mapNice[mod.id]) shortTitle = mapNice[mod.id];
      }
      return { label: shortTitle, skill: mod.skill, isLegacyGeneric: false };
    }

    // 2. Các tên nguồn cũ hoặc đã gộp
    if (tok.includes('vstepwebsitesmissnguyet') || tok === 'vstepweb') {
      return { label: 'Bài cũ trên hệ thống', skill: 'legacy', isLegacyGeneric: true };
    }
    if (tok.includes('vietluanpractice')) return { label: 'Phòng Viết Luận (Chung)', skill: 'writing', isLegacyGeneric: false };
    if (tok.includes('vietthupractice')) return { label: 'Phòng Viết Thư (Chung)', skill: 'writing', isLegacyGeneric: false };
    if (tok.includes('b2nangcao')) return { label: 'Phòng Viết Thư B2 Nâng Cao', skill: 'writing', isLegacyGeneric: false };
    if (tok.includes('listeningpart')) return { label: 'Listening Part 1', skill: 'listening', isLegacyGeneric: false };
    if (tok.includes('speaking')) return { label: raw, skill: 'speaking', isLegacyGeneric: false };
    if (tok.includes('writing') || tok.includes('viet')) return { label: raw, skill: 'writing', isLegacyGeneric: false };
    if (tok.includes('listening') || tok.includes('nghe')) return { label: raw, skill: 'listening', isLegacyGeneric: false };
    if (tok.includes('reading') || tok.includes('doc')) return { label: raw, skill: 'reading', isLegacyGeneric: false };
    return { label: raw || 'Trang học liệu', skill: 'foundation', isLegacyGeneric: false };
  }

  function renderWebsitesChipsHtml(websites) {
    const list = Array.isArray(websites) ? websites : [];
    if (!list.length) {
      return '<span style="color:var(--text-muted); font-size:0.8rem;">Chưa vào trang nào</span>';
    }
    // Gộp các web có cùng nhãn thân thiện
    const grouped = {};
    list.forEach((w) => {
      const info = getFriendlySiteInfo(w.siteName);
      if (!grouped[info.label]) {
        grouped[info.label] = {
          label: info.label,
          skill: info.skill,
          isLegacyGeneric: info.isLegacyGeneric,
          sessions: 0,
          minutes: 0
        };
      }
      grouped[info.label].sessions += (Number(w.sessions) || 0);
      grouped[info.label].minutes += (Number(w.minutes) || 0);
    });

    let items = Object.values(grouped);
    // Ưu tiên hiển thị web có tên kỹ năng rõ ràng lên trước, đẩy mục "Bài cũ trên hệ thống (0p)" xuống cuối (hoặc ẩn nếu đã có nhiều web rõ)
    items.sort((a, b) => {
      if (a.isLegacyGeneric !== b.isLegacyGeneric) return a.isLegacyGeneric ? 1 : -1;
      return b.minutes - a.minutes || b.sessions - a.sessions;
    });

    const visible = items.slice(0, 4);
    const extraCount = items.length - visible.length;
    const iconMap = {
      speaking: 'fa-microphone-lines',
      writing: 'fa-pen-nib',
      listening: 'fa-headphones',
      reading: 'fa-book-open-reader',
      foundation: 'fa-spell-check',
      mocktest: 'fa-trophy',
      legacy: 'fa-clock-rotate-left'
    };

    return `<div class="site-chips-wrap">` + visible.map((it) => {
      const detail = it.minutes > 0
        ? `${formatMinutesShort(it.minutes)}${it.sessions > 1 ? ` · ${it.sessions} buổi` : ''}`
        : `${it.sessions} lượt`;
      const ic = iconMap[it.skill] || 'fa-globe';
      return `<span class="site-skill-chip sk-${it.skill}" title="${esc(it.label)} (${esc(detail)})"><i class="fa-solid ${ic}"></i> <strong>${esc(it.label)}</strong> <em>${esc(detail)}</em></span>`;
    }).join('') + (extraCount > 0 ? `<span class="site-skill-chip sk-legacy">+${extraCount} mục khác</span>` : '') + `</div>`;
  }

  function sanitizeTeacherPayload(res, opts) {
    if (!res) return;
    const effectiveDays = (opts && typeof opts.windowDaysOverride === 'number') ? opts.windowDaysOverride : state.tcDays;
    const skipAssignments = !!(opts && opts.skipAssignments);

    // 1. Làm sạch & gộp trùng học viên (khôi phục luôn các dòng Form cũ bị lẫn vào tên học viên thật)
    const mergedMap = {};
    (res.students || []).forEach((s) => {
      const clean = extractCleanIdentity(s.studentName, s.classCode);
      if (!clean) return; // Loại bỏ dòng rác không hợp lệ làm vỡ bảng

      const rawCtx = `${s.studentName || ''} ${s.classCode || ''}`;
      const fixedLogs = Array.isArray(s.logs)
        ? s.logs.map((l) => {
            if (!l) return l;
            const lCtx = `${rawCtx} ${l.content || ''}`;
            return Object.assign({}, l, {
              startTime: l.startTime ? fixLegacyLogTimestamp(l.startTime, l.siteName, lCtx) : l.startTime,
              lastSeen: l.lastSeen ? fixLegacyLogTimestamp(l.lastSeen, l.siteName, lCtx) : l.lastSeen
            });
          })
        : [];
      const primarySite = (fixedLogs[0] && fixedLogs[0].siteName) || (Array.isArray(s.websites) && s.websites[0] && s.websites[0].siteName) || '';
      const fixedLatestSeen = s.latestSeen ? fixLegacyLogTimestamp(s.latestSeen, primarySite, rawCtx) : s.latestSeen;

      const key = clean.studentKey;
      if (!mergedMap[key]) {
        mergedMap[key] = Object.assign({}, s, {
          studentKey: key,
          studentName: clean.studentName,
          classCode: clean.classCode,
          level: inferClassLevel(clean.classCode),
          sessions: Number(s.sessions) || 0,
          activeDays: Number(s.activeDays) || 0,
          totalMinutes: Math.round((Number(s.totalMinutes) || 0) * 10) / 10,
          latestSeen: fixedLatestSeen,
          websites: Array.isArray(s.websites) ? s.websites.slice() : [],
          logs: fixedLogs,
          submissions: Array.isArray(s.submissions) ? s.submissions.slice() : [],
          feedbacks: Array.isArray(s.feedbacks) ? s.feedbacks.slice() : []
        });
      } else {
        const dst = mergedMap[key];
        dst.level = inferClassLevel(clean.classCode);
        dst.sessions += (Number(s.sessions) || 0);
        dst.activeDays = Math.max(dst.activeDays, Number(s.activeDays) || 0);
        dst.totalMinutes = Math.round((dst.totalMinutes + (Number(s.totalMinutes) || 0)) * 10) / 10;
        if (!dst.email && s.email) dst.email = s.email;
        if (!dst.lastLogin && s.lastLogin) dst.lastLogin = s.lastLogin;
        if (fixedLatestSeen && fixedLatestSeen !== '—') {
          if (!dst.latestSeen || dst.latestSeen === '—' || parseFlexibleTsMs(fixedLatestSeen) > parseFlexibleTsMs(dst.latestSeen)) {
            dst.latestSeen = fixedLatestSeen;
          }
        }
        if (fixedLogs.length) dst.logs = dst.logs.concat(fixedLogs).slice(0, 120);
        if (Array.isArray(s.submissions)) dst.submissions = dst.submissions.concat(s.submissions).slice(0, 30);
        if (Array.isArray(s.feedbacks) && !dst.feedbacks.length) dst.feedbacks = s.feedbacks;
        if (Array.isArray(s.websites)) {
          s.websites.forEach((w) => {
            const exW = dst.websites.find(x => x.siteName === w.siteName);
            if (exW) {
              exW.sessions = (exW.sessions || 0) + (w.sessions || 0);
              exW.minutes = Math.round(((exW.minutes || 0) + (w.minutes || 0)) * 10) / 10;
            } else {
              dst.websites.push(Object.assign({}, w));
            }
          });
        }
      }
    });

    // Đảm bảo tất cả học viên chính thức mới bổ sung trong DEFAULT_ROSTERS đều hiện trên Radar
    const defaultRosters = window.DEFAULT_ROSTERS || {};
    Object.keys(defaultRosters).forEach((cls) => {
      if (EXCLUDED_CLASSES.has(cls)) return;
      (defaultRosters[cls] || []).forEach((name) => {
        const key = cls + '|' + slugKey(name);
        if (EXCLUDED_STUDENT_KEYS.has(key) || mergedMap[key]) return;
        mergedMap[key] = {
          studentKey: key,
          studentName: name,
          classCode: cls,
          level: inferClassLevel(cls),
          email: '',
          lastLogin: '',
          sessions: 0,
          activeDays: 0,
          totalMinutes: 0,
          latestSeen: '—',
          websites: [],
          logs: [],
          submissions: [],
          feedbacks: []
        };
      });
    });

    let windowCutoffMs = 0;
    if (effectiveDays === 1) {
      const n = new Date();
      windowCutoffMs = new Date(n.getFullYear(), n.getMonth(), n.getDate()).getTime();
    } else if (effectiveDays > 0) {
      windowCutoffMs = Date.now() - effectiveDays * 24 * 3600 * 1000;
    }

    const cleanList = Object.keys(mergedMap).map((k) => {
      const st = mergedMap[k];
      st.level = inferClassLevel(st.classCode);
      if (st.lastLogin) st.lastLogin = formatDisplayVnDateTime(st.lastLogin);

      const rawLogs = Array.isArray(st.logs) ? st.logs : [];
      const formattedLogs = rawLogs.map((l) => {
        const startFmt = l.startTime ? formatDisplayVnDateTime(l.startTime) : l.startTime;
        const lastFmt = l.lastSeen ? formatDisplayVnDateTime(l.lastSeen) : l.lastSeen;
        const ms = parseFlexibleTsMs(l.lastSeen || l.startTime);
        return Object.assign({}, l, { startTime: startFmt, lastSeen: lastFmt, _ms: ms });
      });
      formattedLogs.sort((a, b) => (b._ms || 0) - (a._ms || 0));

      // Lọc bỏ các log cũ bị lọt vào kỳ do Google Sheet đảo ngày Mỹ/Việt (vd: 12/11 bị hiểu thành 11/12)
      const inWindowLogs = windowCutoffMs > 0
        ? formattedLogs.filter((l) => !l._ms || l._ms >= windowCutoffMs)
        : formattedLogs;
      const droppedStaleLogs = inWindowLogs.length !== formattedLogs.length;
      st.logs = inWindowLogs;

      if (droppedStaleLogs && rawLogs.length < 120) {
        const daySet = new Set();
        const siteMap = {};
        let totalMins = 0;
        inWindowLogs.forEach((l) => {
          const mins = Math.max(0, Number(l.durationMin) || 0);
          totalMins += mins;
          const dayStr = String(l.lastSeen || l.startTime || '').slice(0, 10);
          if (dayStr) daySet.add(dayStr);
          const sName = l.siteName || 'Trang web VSTEP';
          if (!siteMap[sName]) siteMap[sName] = { siteName: sName, sessions: 0, minutes: 0 };
          siteMap[sName].sessions += 1;
          siteMap[sName].minutes = Math.round((siteMap[sName].minutes + mins) * 10) / 10;
        });
        st.sessions = inWindowLogs.length;
        st.activeDays = daySet.size;
        st.totalMinutes = Math.round(totalMins * 10) / 10;
        st.websites = Object.values(siteMap).sort((a, b) => b.minutes - a.minutes || b.sessions - a.sessions);
      }

      const stMsgs = [];
      if (Array.isArray(st.submissions)) {
        const realStSubs = [];
        st.submissions.forEach((sub) => {
          if (!sub) return;
          if (isStudentMessageSub(sub)) {
            stMsgs.push(formatStudentMsgObject(Object.assign({}, sub, {
              studentName: st.studentName,
              classCode: st.classCode,
              studentKey: st.studentKey
            })));
          } else {
            realStSubs.push(sub);
          }
        });
        st.submissions = normalizeAndDedupeSubmissions(realStSubs, st.level);
      }
      st.studentMessages = stMsgs;
      if (Array.isArray(st.feedbacks)) {
        st.feedbacks = st.feedbacks.map((fb) => Object.assign({}, fb, {
          createdAt: formatDisplayVnDateTime(fb.createdAt || fb.time || '')
        }));
      }

      // Tính lại "Lần học cuối" chính xác nhất từ log & bài nộp thật trong kỳ
      let bestMs = 0;
      let bestStr = '—';
      inWindowLogs.forEach((l) => {
        if (l._ms > bestMs) {
          bestMs = l._ms;
          bestStr = l.lastSeen || l.startTime || bestStr;
        }
      });
      (st.submissions || []).forEach((sub) => {
        if (!/lich su cu tren may/i.test(stripTones(sub.topic))) {
          if (sub._ms > bestMs && (!windowCutoffMs || sub._ms >= windowCutoffMs)) {
            bestMs = sub._ms;
            bestStr = sub.time || bestStr;
          }
        }
      });
      if (!bestMs && !droppedStaleLogs && st.latestSeen && st.latestSeen !== '—') {
        const fallbackMs = parseFlexibleTsMs(st.latestSeen);
        if (!windowCutoffMs || !fallbackMs || fallbackMs >= windowCutoffMs) {
          bestStr = formatDisplayVnDateTime(st.latestSeen);
        }
      }
      st.latestSeen = bestStr || '—';

      st.totalTimeText = formatMinutesShort(st.totalMinutes);
      st.submissionCount = (st.submissions || []).length;
      if (st.sessions > 0) {
        if (st.totalMinutes >= 45 || st.activeDays >= 3) {
          st.status = 'good';
          st.statusLabel = '🟢 Chăm chỉ';
        } else {
          st.status = 'low';
          st.statusLabel = '🟡 Học ít';
        }
      } else {
        st.status = 'none';
        st.statusLabel = '🔴 Chưa học';
      }
      st.websitesSummary = st.websites.length
        ? st.websites.slice(0, 4).map(w => `${w.siteName} (${w.sessions} buổi - ${w.minutes}p)`).join('; ') + (st.websites.length > 4 ? ` (+${st.websites.length - 4} web)` : '')
        : 'Chưa vào trang web nào';
      return st;
    });

    // Loại bỏ dòng gõ dở tên (0 phút, 0 bài nộp, chưa gắn email) mà là đoạn đầu của tên học viên thật trong cùng lớp
    // Ví dụ: "Huỳnh Thị Kim" (gõ dở "Huỳnh Thị Kim Ngân") hoặc "Nguyen T" (gõ dở "Nguyễn Thị...")
    const finalCleanList = cleanList.filter((st) => {
      if (st.totalMinutes > 0 || (st.submissions && st.submissions.length > 0) || st.email) return true;
      const roster = state.rosters[st.classCode] || [];
      const stSlug = slugKey(st.studentName);
      if (roster.some((rName) => slugKey(rName) === stSlug)) return true;
      const isPrefixOfOfficial = roster.some((rName) => {
        const rSlug = slugKey(rName);
        return rSlug.length > stSlug.length && (rSlug.startsWith(stSlug + ' ') || (stSlug.split(' ').pop().length === 1 && rSlug.startsWith(stSlug)));
      });
      return !isPrefixOfOfficial;
    });

    finalCleanList.sort((a, b) => {
      const actA = (state.classMeta[a.classCode] && state.classMeta[a.classCode].active !== false) ? 0 : 1;
      const actB = (state.classMeta[b.classCode] && state.classMeta[b.classCode].active !== false) ? 0 : 1;
      if (actA !== actB) return actA - actB;
      if (a.classCode !== b.classCode) return a.classCode.localeCompare(b.classCode);
      if (b.totalMinutes !== a.totalMinutes) return b.totalMinutes - a.totalMinutes;
      return a.studentName.localeCompare(b.studentName, 'vi');
    });

    res.students = finalCleanList;

    // 2. Làm sạch tên & lớp trong danh sách Bài nộp chi tiết (tách riêng Hộp thư Lời nhắn học viên khỏi Bài nộp)
    if (Array.isArray(res.submissions)) {
      const cleanedSubs = [];
      const studentByKey = {};
      finalCleanList.forEach((st) => { studentByKey[st.studentKey] = st; });
      res.submissions.forEach((sub) => {
        const clean = extractCleanIdentity(sub.studentName, sub.classCode);
        if (!clean) return;
        const normed = Object.assign({}, sub, {
          studentName: clean.studentName,
          classCode: clean.classCode,
          studentKey: clean.studentKey
        });
        if (isStudentMessageSub(normed)) {
          const stObj = studentByKey[clean.studentKey];
          if (stObj) {
            const msgObj = formatStudentMsgObject(normed);
            const exists = (stObj.studentMessages || []).some(m => m.id === msgObj.id || (m.time === msgObj.time && m.text === msgObj.text));
            if (!exists) stObj.studentMessages.push(msgObj);
          }
          return;
        }
        cleanedSubs.push(normed);
      });
      res.submissions = normalizeAndDedupeSubmissions(cleanedSubs, 'B1');
      mergeExtraSubmissionsIntoStudents(res.students || [], res.submissions);
    }
    // 3. Tách riêng Tiến độ bài học (__LESSON_LOG__), Kho lưu trữ bài tập (__HW_ARCHIVE__ + các bài ARCHIVED cũ) & tính tiến độ bài tập
    const hwStudents = (effectiveDays > 0 && effectiveDays < 30 && Array.isArray(state.homeworkSourceStudents) && state.homeworkSourceStudents.length)
      ? state.homeworkSourceStudents
      : (res.students || []);
    const legacyArchived = Array.isArray(res.legacyArchivedAssignments)
      ? res.legacyArchivedAssignments.filter(a => a && !isLessonLogRecord(a) && !isHomeworkArchiveRecord(a) && !isUnlockCfgRecord(a))
      : [];
    if (legacyArchived.length && !skipAssignments) {
      recomputeAssignmentsWithSource(legacyArchived, hwStudents);
    }
    const mappedLegacy = legacyArchived.map((a) => ({
      id: a.id,
      origId: a.id,
      classCode: String(a.classCode || '').toUpperCase().trim(),
      level: a.level || inferClassLevel(a.classCode),
      title: String(a.title || '').trim(),
      siteId: a.siteId,
      siteName: a.siteName,
      instructions: String(a.instructions || '').trim(),
      dueDate: formatCleanDueDate(a.dueDate || ''),
      archivedAt: formatDisplayVnDateTime(a.createdAt || '') || formatCleanDueDate(a.dueDate || '') || 'Đã lưu trữ trước đó',
      archivedMs: parseFlexibleTsMs(a.createdAt) || parseFlexibleTsMs(a.dueDate) || 0,
      doneCount: Number(a.doneCount) || 0,
      inProgressCount: Number(a.inProgressCount) || 0,
      pendingCount: Number(a.pendingCount) || 0,
      totalTargets: Number(a.totalTargets) || 0,
      doneList: a.doneList || [],
      inProgressList: a.inProgressList || [],
      pendingList: a.pendingList || [],
      isLegacyArchived: true
    }));

    if (Array.isArray(res.assignments)) {
      const lessonRows = [];
      const archivedRows = [];
      const realAssigns = [];
      const nextUnlockMap = {};
      res.assignments.forEach((a) => {
        if (!a) return;
        if (isLessonLogRecord(a)) lessonRows.push(parseLessonProgressRecord(a));
        else if (isHomeworkArchiveRecord(a)) archivedRows.push(parseHomeworkArchiveRecord(a));
        else if (isUnlockCfgRecord(a)) {
          const parsedU = parseUnlockCfgRecord(a);
          if (parsedU) nextUnlockMap[parsedU.classCode + '|' + parsedU.siteId] = parsedU.cfg;
        } else {
          const gTag = extractHwGroupTag(a.instructions);
          if (gTag.groupCode) {
            a.groupCode = gTag.groupCode;
            a.classCode = gTag.groupCode;
            a.instructions = gTag.text;
          }
          realAssigns.push(a);
        }
      });
      if (!skipAssignments) {
        // Không ghi đè cấu hình vừa lưu trong vòng 3 phút bởi dữ liệu cũ từ request nền
        const merged = Object.assign({}, nextUnlockMap);
        const nowTs = Date.now();
        const savedAt = state.unlockCfgSavedAt || {};
        Object.keys(savedAt).forEach((k) => {
          if (nowTs - savedAt[k] < 3 * 60 * 1000 && state.unlockCfgMap && state.unlockCfgMap[k]) {
            merged[k] = state.unlockCfgMap[k];
          }
        });
        state.unlockCfgMap = merged;
      }
      res.lessonProgress = sortLessonProgressList(lessonRows);
      const snapArchived = mergeHomeworkArchiveLists(archivedRows, readLocalHomeworkArchive());
      const coveredOrigIds = new Set(snapArchived.map(x => x.origId).filter(Boolean));
      const coveredSigs = new Set(snapArchived.map(x => `${x.classCode}|${slugKey(x.title)}|${x.dueDate || ''}`));
      const extraLegacy = mappedLegacy.filter(x =>
        !coveredOrigIds.has(x.id) && !coveredSigs.has(`${x.classCode}|${slugKey(x.title)}|${x.dueDate || ''}`)
      );
      res.archivedAssignments = snapArchived.concat(extraLegacy).sort((a, b) => (b.archivedMs || 0) - (a.archivedMs || 0));
      res.assignments = realAssigns;
      if (!skipAssignments) {
        recomputeAssignmentsWithSource(res.assignments, hwStudents);
      }
    } else {
      res.lessonProgress = [];
      res.archivedAssignments = mergeHomeworkArchiveLists(mappedLegacy, readLocalHomeworkArchive());
    }
  }

  function recomputeAssignmentsWithSource(assignments, sourceStudents) {
    if (!Array.isArray(assignments)) return;
    const studentsList = Array.isArray(sourceStudents) ? sourceStudents : [];
    assignments.forEach((a) => {
      if (a.dueDate) a.dueDate = formatCleanDueDate(a.dueDate);
      const aCls = String(a.classCode || '').toUpperCase().trim();

      // Lưu lại trạng thái backend gốc lần đầu tiên (phòng trường hợp bài giao > 28 ngày)
      if (!a._origBackendByKey) {
        const backendByNormKey = {};
        [].concat(a.doneList || [], a.inProgressList || [], a.pendingList || []).forEach((x) => {
          if (!x || isExcludedStudent(x.classCode || aCls, x.studentName, x.studentKey)) return;
          const c = String(x.classCode || aCls || '').toUpperCase().trim();
          const n = x.studentName || String(x.studentKey || '').split('|').slice(1).join(' ');
          backendByNormKey[c + '|' + slugKey(n)] = x;
        });
        a._origBackendByKey = backendByNormKey;
      }

      const doneList = [];
      const inProgressList = [];
      const pendingList = [];

      const targetStudents = studentsList.filter((st) => {
        if (!st || EXCLUDED_CLASSES.has(st.classCode) || EXCLUDED_STUDENT_KEYS.has(st.studentKey) || LOCKED_EXAM_STUDENT_KEYS.has(st.studentKey)) return false;
        const lvl = st.level || inferClassLevel(st.classCode);
        if (getToeicGroup(aCls)) return st.classCode === 'TOEIC' && isStudentInToeicGroup(aCls, st.studentName);
        return (aCls === 'ALL') || (aCls === 'ALL_B1' && lvl === 'B1') || (aCls === 'ALL_B2' && lvl === 'B2') || (aCls === 'ALL_TOEIC' && lvl === 'TOEIC') || (aCls === st.classCode);
      });

      targetStudents.forEach((st) => {
        const ev = evaluateAssignmentProgressLocal(
          a,
          st.logs || [],
          st.submissions || [],
          (a._origBackendByKey && a._origBackendByKey[st.studentKey]) || null
        );
        const item = {
          studentKey: st.studentKey,
          studentName: st.studentName,
          classCode: st.classCode,
          status: ev.status,
          minutes: ev.minutes || 0,
          submissionsCount: ev.submissionsCount || 0,
          requiredCount: ev.requiredCount || 0
        };
        if (ev.status === 'done') doneList.push(item);
        else if (ev.status === 'in_progress') inProgressList.push(item);
        else pendingList.push(item);
      });

      a.doneList = doneList;
      a.inProgressList = inProgressList;
      a.pendingList = pendingList;
      a.doneCount = doneList.length;
      a.inProgressCount = inProgressList.length;
      a.pendingCount = pendingList.length;
      a.totalTargets = a.doneCount + a.inProgressCount + a.pendingCount;
    });
  }

  function getFilteredTeacherStudents() {
    const all = (state.teacherData && state.teacherData.students) || [];
    const q = stripTones(state.tcSearch);
    return all.filter((s) => {
      if (state.tcClass !== 'ALL' && s.classCode !== state.tcClass) return false;
      if (state.tcStatus !== 'ALL' && s.status !== state.tcStatus) return false;
      if (q) {
        const hay = stripTones(`${s.studentName} ${s.classCode} ${s.email || ''}`);
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }

  function renderTeacherRadar() {
    const data = state.teacherData;
    if (!data) return;
    const filtered = getFilteredTeacherStudents();
    const activeCount = filtered.filter(s => s.sessions > 0).length;
    const zeroCount = filtered.filter(s => s.sessions === 0).length;
    const totalMins = Math.round(filtered.reduce((acc, s) => acc + (s.totalMinutes || 0), 0) * 10) / 10;
    const totalHrs = (totalMins / 60).toFixed(1);
    const assigns = data.assignments || [];
    updateTeacherCatWidget();

    $('tc-kpi-grid').innerHTML = `
      <div class="kpi-card emerald">
        <span class="kpi-label"><i class="fa-solid fa-user-check"></i> Học viên có học</span>
        <span class="kpi-val">${activeCount} / ${filtered.length}</span>
        <span class="kpi-sub">Tỷ lệ tích cực: ${filtered.length ? Math.round((activeCount / filtered.length) * 100) : 0}%</span>
      </div>
      <div class="kpi-card rose">
        <span class="kpi-label"><i class="fa-solid fa-triangle-exclamation"></i> Cảnh báo 0 phút</span>
        <span class="kpi-val">${zeroCount} bạn</span>
        <span class="kpi-sub">Cần nhắc nhở trong kỳ đang xem</span>
      </div>
      <div class="kpi-card indigo">
        <span class="kpi-label"><i class="fa-solid fa-stopwatch"></i> Tổng thời lượng học</span>
        <span class="kpi-val">${totalMins} phút</span>
        <span class="kpi-sub">Tương đương ~${totalHrs} giờ tự học</span>
      </div>
      <div class="kpi-card amber">
        <span class="kpi-label"><i class="fa-solid fa-clipboard-check"></i> Bài tập đang giao</span>
        <span class="kpi-val">${assigns.length} bài</span>
        <span class="kpi-sub">${(data.submissions || []).length} bài nộp chi tiết gần đây</span>
      </div>
    `;

    const tbody = $('tc-students-tbody');
    if (!filtered.length) {
      tbody.innerHTML = `<tr><td colspan="7" style="text-align:center; padding:32px; color:var(--text-muted);">Không có học viên nào khớp bộ lọc.</td></tr>`;
      return;
    }

    tbody.innerHTML = filtered.map((s) => {
      const lvl = s.level || inferClassLevel(s.classCode);
      const isExamLocked = LOCKED_EXAM_STUDENT_KEYS.has(s.studentKey) || !!getExpiredClassInfo(s.classCode);
      return `
        <tr>
          <td>
            <strong>${esc(s.studentName)}</strong>${isExamLocked ? '<span style="display:inline-block;margin-left:6px;padding:2px 7px;border-radius:999px;background:#fee2e2;color:#b91c1c;font-size:0.7rem;font-weight:800;">🔒 ĐÃ KẾT THÚC KHOÁ</span>' : ''}
            <div style="font-size:0.75rem; color:var(--text-muted);">
              ${s.email ? `<i class="fa-regular fa-envelope"></i> ${esc(s.email)}` : (isExamLocked ? '<span style="color:#64748b; font-weight:600;">ĐÃ KẾT THÚC KHOÁ</span>' : '<span style="color:#d97706;">Chưa gắn email</span>')}
            </div>
          </td>
          <td style="white-space:nowrap;">
            <strong>${esc(s.classCode)}</strong>
            <span class="lvl-tag ${lvl}" style="margin-left:4px;">${lvl}</span>
          </td>
          <td><span class="status-badge ${s.status}">${esc(s.statusLabel)}</span></td>
          <td style="white-space:nowrap;">
            <strong>${esc(s.totalTimeText || '0 phút')}</strong>
            <div style="font-size:0.75rem; color:var(--text-muted);">${s.sessions} buổi • ${s.activeDays} ngày</div>
          </td>
          <td style="min-width:250px; max-width:340px;">${renderWebsitesChipsHtml(s.websites)}</td>
          <td style="white-space:nowrap; font-size:0.8rem; color:var(--text-muted);">${esc(s.latestSeen || '—')}</td>
          <td style="white-space:nowrap;">
            <div style="display:inline-flex; align-items:center; gap:6px;">
              <button type="button" class="btn-heart-mini" data-send-heart="${esc(s.studentKey)}" title="Gửi 1 trái tim khích lệ: Keep trying!">❤️</button>
              <button type="button" class="btn btn-soft btn-xs" data-inspect-student="${esc(s.studentKey)}">
                <i class="fa-solid fa-magnifying-glass-chart"></i> Hồ sơ 360°
              </button>
            </div>
          </td>
        </tr>
      `;
    }).join('');

    tbody.querySelectorAll('[data-inspect-student]').forEach((btn) => {
      btn.addEventListener('click', () => openTeacherStudent360(btn.getAttribute('data-inspect-student')));
    });
    tbody.querySelectorAll('[data-send-heart]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const stKey = btn.getAttribute('data-send-heart');
        const stObj = ((state.teacherData && state.teacherData.students) || []).find(x => x.studentKey === stKey);
        if (stObj) sendQuickHeartToStudent(stObj, btn);
      });
    });
  }

  function openTeacherStudent360(studentKey) {
    const all = (state.teacherData && state.teacherData.students) || [];
    const st = all.find(s => s.studentKey === studentKey);
    if (!st) return;

    const lvl = st.level || inferClassLevel(st.classCode);
    const logsHtml = (st.logs || []).length
      ? `<div class="table-wrap"><table class="data-table"><thead><tr><th>Thời gian</th><th>Trang web</th><th>Thời lượng</th><th>Nội dung & Kết quả</th></tr></thead><tbody>
          ${st.logs.slice(0, 20).map(l => `
            <tr>
              <td style="white-space:nowrap;">${esc(l.lastSeen || l.startTime)}</td>
              <td><strong>${esc(getFriendlySiteInfo(l.siteName).label)}</strong></td>
              <td style="white-space:nowrap;">${esc(l.durationMin > 0 ? formatMinutesShort(l.durationMin) : '1 lượt')}</td>
              <td>${esc(l.content)}${l.result ? `<br><strong style="color:var(--emerald);">${esc(l.result)}</strong>` : ''}</td>
            </tr>
          `).join('')}
        </tbody></table></div>`
      : '<div class="empty-box" style="padding:16px;">Chưa có phiên học nào trong kỳ đang xem.</div>';

    const subsHtml = (st.submissions || []).length
      ? st.submissions.map(s => renderSubmissionCardHtml(s, false)).join('')
      : '<div class="empty-box" style="padding:16px;">Chưa có bài viết / bản ghi âm nào được nộp.</div>';

    const fbListHtml = (st.feedbacks || []).length
      ? st.feedbacks.map(f => `<div class="fb-item"><p class="fb-note">${esc(f.note)}</p><span class="fb-time">${esc(f.createdAt)}</span></div>`).join('')
      : '<p style="font-size:0.83rem; color:var(--text-muted); margin:0;">Chưa gửi nhận xét nào cho học viên này.</p>';

    const isStFinished = LOCKED_EXAM_STUDENT_KEYS.has(st.studentKey) || !!getExpiredClassInfo(st.classCode);
    openModal(
      `${st.studentName} — Lớp ${st.classCode} (Khóa ${lvl})`,
      `${st.email ? `Email: ${st.email}` : (isStFinished ? 'Trạng thái: ĐÃ KẾT THÚC KHOÁ' : 'Email: Chưa đăng ký')} • Tổng thời gian kỳ này: ${st.totalTimeText} (${st.sessions} buổi)`,
      `
        <div class="panel-card" style="background:#fff1f2; border-color:#fecdd3; padding:16px;">
          <h4 style="margin:0 0 8px; font-size:0.94rem; color:#9f1239;"><i class="fa-solid fa-heart"></i> Gửi lời nhận xét trực tiếp vào Hồ sơ học viên</h4>
          <textarea id="modal-fb-input" class="form-control" rows="2" placeholder="VD: Tuần này em luyện Speaking rất tiến bộ, cần tăng thêm phần Listening Part 2 nhé!"></textarea>
          <div style="margin-top:8px; display:flex; justify-content:space-between; align-items:center; gap:10px; flex-wrap:wrap;">
            <span style="font-size:0.78rem; color:#881337;">Học viên đăng nhập E-Learning Profile sẽ thấy ngay lời nhắn này.</span>
            <button type="button" class="btn btn-primary btn-sm" id="modal-btn-send-fb">
              <i class="fa-solid fa-paper-plane"></i> Lưu Nhận Xét
            </button>
          </div>
          <div id="modal-fb-history" class="feedback-stack" style="margin-top:12px;">${fbListHtml}</div>
        </div>

        <div>
          <h4 style="margin:0 0 10px; font-size:0.96rem;"><i class="fa-solid fa-folder-open text-indigo"></i> Bài làm đã nộp (${(st.submissions || []).length})</h4>
          <div id="modal-subs-wrap" class="submissions-list">${subsHtml}</div>
        </div>

        <div>
          <h4 style="margin:0 0 10px; font-size:0.96rem;"><i class="fa-solid fa-clock-rotate-left text-emerald"></i> Lịch sử truy cập gần nhất</h4>
          ${logsHtml}
        </div>
      `
    );

    bindSubmissionModalTriggers($('modal-subs-wrap'));

    $('modal-btn-send-fb').addEventListener('click', async () => {
      const note = ($('modal-fb-input').value || '').trim();
      if (!note) {
        showToast('Vui lòng nhập nội dung nhận xét.', 'error');
        return;
      }
      const btn = $('modal-btn-send-fb');
      btn.disabled = true;
      btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Đang gửi...';
      try {
        const res = await apiGet({
          action: 'save_feedback',
          key: state.teacher.key,
          classCode: st.classCode,
          studentName: st.studentName,
          note
        });
        if (res && res.ok) {
          showToast('Đã lưu nhận xét vào hồ sơ học viên!', 'success');
          $('modal-fb-input').value = '';
          const newFb = { note, createdAt: res.createdAt || 'Vừa xong' };
          st.feedbacks = [newFb].concat(st.feedbacks || []);
          $('modal-fb-history').innerHTML = st.feedbacks.map(f => `<div class="fb-item"><p class="fb-note">${esc(f.note)}</p><span class="fb-time">${esc(f.createdAt)}</span></div>`).join('');
        } else {
          showToast((res && res.error) || 'Chưa lưu được nhận xét (kiểm tra Apps Script v4.0).', 'error');
        }
      } catch (err) {
        showToast('Lỗi kết nối: ' + err.message, 'error');
      } finally {
        btn.disabled = false;
        btn.innerHTML = '<i class="fa-solid fa-paper-plane"></i> Lưu Nhận Xét';
      }
    });
  }

  function copyZaloWeeklyReport() {
    const list = getFilteredTeacherStudents();
    if (!list.length) {
      showToast('Không có dữ liệu học viên để sao chép.', 'error');
      return;
    }
    const clsTitle = state.tcClass === 'ALL' ? 'TẤT CẢ CÁC LỚP' : `LỚP ${state.tcClass}`;
    const daysLabel = state.tcDays === 0 ? 'Toàn khóa' : (state.tcDays === 1 ? 'Hôm nay' : `${state.tcDays} ngày qua`);
    const good = list.filter(s => s.status === 'good');
    const low = list.filter(s => s.status === 'low');
    const none = list.filter(s => s.status === 'none');

    let text = `📊 BÁO CÁO TỰ HỌC E-LEARNING – ${clsTitle} (${daysLabel})\n`;
    text += `👩‍🏫 English with Miss Nguyet\n`;
    text += `━━━━━━━━━━━━━━━━━━━━\n`;
    text += `✅ Có học: ${good.length + low.length}/${list.length} bạn | ⚠️ Chưa học: ${none.length} bạn\n\n`;

    if (good.length) {
      text += `🌟 TUYÊN DƯƠNG CHĂM CHỈ (${good.length} bạn):\n`;
      good.forEach((s, i) => { text += `${i + 1}. ${s.studentName} – ${s.totalTimeText} (${s.sessions} buổi)\n`; });
      text += '\n';
    }
    if (low.length) {
      text += `🟡 CẦN TĂNG TỐC THÊM (${low.length} bạn):\n`;
      low.forEach((s, i) => { text += `${i + 1}. ${s.studentName} – ${s.totalTimeText}\n`; });
      text += '\n';
    }
    if (none.length) {
      text += `🔴 CHƯA VÀO HỌC (0 PHÚT – ${none.length} bạn):\n`;
      none.forEach((s, i) => { text += `${i + 1}. ${s.studentName}\n`; });
      text += '\n';
    }
    text += `👉 Các em đăng nhập Hồ sơ học tập tại: ${CFG.PORTAL_URL}`;

    navigator.clipboard.writeText(text)
      .then(() => showToast('Đã copy Báo cáo Zalo! Cô chỉ cần dán (Ctrl+V / Cmd+V) vào nhóm lớp.', 'success'))
      .catch(() => openModal('Báo cáo Zalo (Copy thủ công)', 'Bôi đen và sao chép đoạn dưới đây', `<textarea class="form-control" rows="14">${esc(text)}</textarea>`));
  }

  // ---------- TEACHER & STUDENT LESSON PROGRESS (TIẾN ĐỘ BÀI HỌC) ----------
  function getTodayIsoLocal() {
    const d = new Date();
    const p = (n) => String(n).padStart(2, '0');
    return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
  }

  function getActiveStudentsForAttendance(classCode) {
    const cls = String(classCode || '').toUpperCase().trim();
    const tGroup = getToeicGroup(cls);
    if (tGroup) return tGroup.members.slice();
    const seen = new Set();
    const out = [];
    const pushName = (raw) => {
      const name = String(raw || '').replace(/\s+/g, ' ').trim();
      if (!name) return;
      const key = cls + '|' + slugKey(name);
      if (seen.has(key) || EXCLUDED_STUDENT_KEYS.has(key) || LOCKED_EXAM_STUDENT_KEYS.has(key)) return;
      seen.add(key);
      out.push(name);
    };
    ((state.rosters && state.rosters[cls]) || []).forEach(pushName);
    ((window.DEFAULT_ROSTERS && window.DEFAULT_ROSTERS[cls]) || []).forEach(pushName);
    ((state.teacherData && state.teacherData.students) || [])
      .filter(s => s && s.classCode === cls)
      .forEach(s => pushName(s.studentName));
    // Sắp xếp theo tên (từ cuối cùng trong họ tên tiếng Việt) giống CLASS MANAGEMENT
    return out.sort((a, b) => {
      const fa = a.split(' ').pop() || a;
      const fb = b.split(' ').pop() || b;
      const cmp = fa.localeCompare(fb, 'vi');
      return cmp !== 0 ? cmp : a.localeCompare(b, 'vi');
    });
  }

  function renderLessonClassPills(codes, activeCls) {
    const wrap = $('lp-class-pills');
    if (!wrap) return;
    const list = (codes && codes.length) ? codes : Object.keys(state.rosters || {});
    const activeOnly = list.filter(c => !FINISHED_TEACHING_CLASSES.has(c) && (!state.classMeta[c] || state.classMeta[c].active !== false));
    const expanded = [];
    (activeOnly.length ? activeOnly : list).forEach((c) => {
      if (c === 'TOEIC') TOEIC_GROUPS.forEach(g => expanded.push(g.code));
      else expanded.push(c);
    });
    const preferredOrder = ['CB219', 'CB220', 'B212', 'TOEIC-G1', 'TOEIC-G2', 'TOEIC-G3'];
    const ordered = expanded.slice().sort((a, b) => {
      const ia = preferredOrder.indexOf(a), ib = preferredOrder.indexOf(b);
      if (ia !== -1 || ib !== -1) return (ia === -1 ? 99 : ia) - (ib === -1 ? 99 : ib);
      return a.localeCompare(b);
    });
    wrap.innerHTML = ordered.map((c) => {
      const g = getToeicGroup(c);
      const pillLabel = g ? g.short : c;
      return `
      <button type="button" class="lp-cls-pill ${c === activeCls ? 'active' : ''}" data-lp-pick-cls="${esc(c)}" title="${g ? esc(g.label + ' • ' + g.members.join(', ')) : esc('Lớp ' + c)}">
        ${esc(pillLabel)} <span class="lp-cls-lvl">${inferClassLevel(c)}</span>
      </button>
    `;
    }).join('');
    wrap.querySelectorAll('[data-lp-pick-cls]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const cls = btn.getAttribute('data-lp-pick-cls');
        const prevCls = $('lp-class-select') ? $('lp-class-select').value : '';
        if ($('lp-class-select')) $('lp-class-select').value = cls;
        wrap.querySelectorAll('.lp-cls-pill').forEach(b => b.classList.toggle('active', b === btn));
        if (cls !== prevCls && lpQueuedHomeworks.length) {
          lpQueuedHomeworks = [];
          lpLastGeneratedHwBlock = '';
          renderLessonQueuedHomeworks();
        }
        if (!$('lp-edit-id').value) {
          syncLessonFormDefaultsForClass(cls);
        } else {
          renderLessonAttendanceChecklist(cls, null);
          populateLessonHomeworkSiteSelect(cls);
        }
        state.tcLpClass = cls;
        renderTeacherLessons();
      });
    });
  }

  function updateLessonAttendanceSummary() {
    const listEl = $('lp-att-list');
    const sumEl = $('lp-att-summary');
    if (!listEl || !sumEl) return;
    const total = listEl.querySelectorAll('.lp-att-row').length;
    const vCount = listEl.querySelectorAll('.lp-cb.v.checked').length;
    const bCount = listEl.querySelectorAll('.lp-cb.b.checked').length;
    const tCount = listEl.querySelectorAll('.lp-cb.t.checked').length;
    const present = Math.max(0, total - vCount);
    sumEl.innerHTML = `
      <div class="lp-att-kpi ok"><span class="num">${present}/${total}</span><span class="lbl">Có mặt</span></div>
      <div class="lp-att-kpi v"><span class="num">${vCount}</span><span class="lbl">Vắng (V)</span></div>
      <div class="lp-att-kpi b"><span class="num">${bCount}</span><span class="lbl">Chưa làm bài (B)</span></div>
      <div class="lp-att-kpi t"><span class="num">${tCount}</span><span class="lbl">Chưa thuộc bài (T)</span></div>
    `;
  }

  function syncAttendanceRowStyle(row) {
    if (!row) return;
    const hasV = !!row.querySelector('.lp-cb.v.checked');
    const hasWarn = !!(row.querySelector('.lp-cb.b.checked') || row.querySelector('.lp-cb.t.checked'));
    row.classList.toggle('is-absent', hasV);
    row.classList.toggle('is-warn', !hasV && hasWarn);
  }

  function renderLessonAttendanceChecklist(classCode, preset) {
    const listEl = $('lp-att-list');
    if (!listEl) return;
    if ($('lp-att-heading')) {
      $('lp-att-heading').innerHTML = `<i class="fa-solid fa-user-check text-indigo"></i> Điểm danh ${esc(formatDisplayClassLabel(classCode))}`;
    }
    const names = getActiveStudentsForAttendance(classCode);
    const vSet = new Set(((preset && preset.absent) || []).map(slugKey));
    const bSet = new Set(((preset && preset.noHw) || []).map(slugKey));
    const tSet = new Set(((preset && preset.noLesson) || []).map(slugKey));

    if (!names.length) {
      listEl.innerHTML = `<div style="padding:18px; text-align:center; font-size:0.82rem; color:var(--text-muted);">Chưa có danh sách học viên cho lớp ${esc(classCode)}.</div>`;
      updateLessonAttendanceSummary();
      return;
    }

    listEl.innerHTML = names.map((name, i) => {
      const sk = slugKey(name);
      const isV = vSet.has(sk), isB = bSet.has(sk), isT = tSet.has(sk);
      const rowCls = isV ? ' is-absent' : ((isB || isT) ? ' is-warn' : '');
      return `
        <div class="lp-att-row${rowCls}" data-att-name="${esc(name)}">
          <div class="lp-att-name"><span class="lp-att-idx">${i + 1}.</span>${esc(name)}</div>
          <div class="lp-att-btns">
            <button type="button" class="lp-cb v ${isV ? 'checked' : ''}" data-att-type="v" title="Vắng">V</button>
            <button type="button" class="lp-cb b ${isB ? 'checked' : ''}" data-att-type="b" title="Không làm bài">B</button>
            <button type="button" class="lp-cb t ${isT ? 'checked' : ''}" data-att-type="t" title="Không thuộc bài">T</button>
          </div>
        </div>
      `;
    }).join('');

    listEl.querySelectorAll('.lp-cb').forEach((btn) => {
      btn.addEventListener('click', () => {
        btn.classList.toggle('checked');
        syncAttendanceRowStyle(btn.closest('.lp-att-row'));
        updateLessonAttendanceSummary();
      });
    });
    updateLessonAttendanceSummary();
  }

  function readCurrentLessonAttendance() {
    const listEl = $('lp-att-list');
    const absent = [], noHw = [], noLesson = [];
    if (!listEl) return { absent, noHw, noLesson };
    listEl.querySelectorAll('.lp-att-row').forEach((row) => {
      const name = row.getAttribute('data-att-name');
      if (!name) return;
      if (row.querySelector('.lp-cb.v.checked')) absent.push(name);
      if (row.querySelector('.lp-cb.b.checked')) noHw.push(name);
      if (row.querySelector('.lp-cb.t.checked')) noLesson.push(name);
    });
    return { absent, noHw, noLesson };
  }

  function syncLessonFormDefaultsForClass(classCode) {
    const all = (state.teacherData && state.teacherData.lessonProgress) || [];
    const clsLessons = all.filter(x => x.classCode === classCode);
    const maxNum = clsLessons.reduce((m, x) => Math.max(m, Number(x.lessonNum) || 0), 0);
    if ($('lp-num-input')) $('lp-num-input').value = maxNum + 1;
    if ($('lp-date-input') && !$('lp-date-input').value) $('lp-date-input').value = getTodayIsoLocal();
    if (clsLessons.length && $('lp-next-input') && !$('lp-next-input').value.trim()) {
      const latest = clsLessons[0];
      const suggestedCurr = detectLessonSkill(latest.next) || getNextRotationSkill(latest.skill);
      $('lp-next-input').value = getNextRotationSkill(suggestedCurr);
    }
    renderLessonAttendanceChecklist(classCode, null);
    populateLessonHomeworkSiteSelect(classCode);
  }

  let lpQueuedHomeworks = [];
  let lpLastGeneratedHwBlock = '';

  function populateLessonHomeworkSiteSelect(classCode) {
    const sel = $('lp-hw-site-select');
    if (!sel) return;
    const cls = classCode || ($('lp-class-select') && $('lp-class-select').value) || '';
    const lvl = cls ? inferClassLevel(cls) : 'B1';
    const eligible = CATALOG.filter(m => canStudentAccess(m, lvl));
    const prev = sel.value;
    sel.innerHTML = eligible.map((m) => {
      const sk = getSkillMeta(m.skill);
      return `<option value="${esc(m.id)}">[${sk.short}] ${esc(m.title)}</option>`;
    }).join('');
    if (prev && eligible.some(m => m.id === prev)) sel.value = prev;
    if ($('lp-hw-preset-search')) $('lp-hw-preset-search').value = '';
    populateLessonHomeworkPresetSelect();
  }

  function populateLessonHomeworkPresetSelect() {
    const siteSel = $('lp-hw-site-select');
    const preSel = $('lp-hw-preset-select');
    const searchEl = $('lp-hw-preset-search');
    if (!siteSel || !preSel) return;
    const siteId = siteSel.value || '';
    const mod = CATALOG.find(m => m.id === siteId);
    const allPresets = getExercisePresetsForSite(siteId);

    if (searchEl) searchEl.classList.toggle('hidden', allPresets.length <= 15);
    if (!allPresets.length) {
      const fallbackTitle = mod ? `Ôn luyện ${mod.title}` : 'Bài tập trên trang kỹ năng';
      preSel.innerHTML = `<option value="${esc(fallbackTitle)}">${esc(fallbackTitle)}</option>`;
      renderPracticeTickPicker('lp-hw-practice-picker', '', lpPracticePickerState);
      return;
    }

    const q = stripTones((searchEl && searchEl.value) || '');
    const filtered = q
      ? allPresets.filter(p => stripTones(`${p.group || ''} ${p.title} ${p.searchExtra || ''}`).includes(q))
      : allPresets;

    const groups = new Map();
    filtered.forEach((p) => {
      const g = p.group || 'Danh sách bài tập';
      if (!groups.has(g)) groups.set(g, []);
      groups.get(g).push(p);
    });

    let html = `<option value="">-- Chọn bài tập cụ thể (${filtered.length} bài) --</option>`;
    groups.forEach((items, gName) => {
      html += `<optgroup label="${esc(gName)}">` +
        items.map(p => `<option value="${esc(p.title)}">${esc(p.title)}</option>`).join('') +
        `</optgroup>`;
    });
    preSel.innerHTML = html;
    renderPracticeTickPicker('lp-hw-practice-picker', siteId, lpPracticePickerState, (builtTitle) => {
      if (builtTitle && preSel) preSel.value = '';
    });
  }

  function formatGroupedLessonHomeworks(items) {
    if (!items || !items.length) return '';
    const shortSite = (s) => {
      const t = String(s || '').trim();
      return t.length > 26 ? t.split(/\s*[–-]\s*/)[0].trim() : t;
    };
    const tidyItem = (s) => {
      const t = String(s || '').trim();
      const m = t.match(/^([^:]+):\s*(.+)$/);
      return (m && !m[2].includes('(')) ? `${m[1].trim()} (${m[2].trim()})` : t;
    };
    const sectionNice = (s) => (/TÀI LIỆU/i.test(s) ? 'Bài tập trong tài liệu' : (/THÊM/i.test(s) ? 'Bài tập thêm' : s));

    // Gom theo (Trang web + Chủ điểm/Chương), rồi gom tiếp theo (Bài tập trong tài liệu / Bài tập thêm)
    const groups = new Map();
    items.forEach((hw) => {
      const siteShort = shortSite(hw.siteTitle);
      const mSub = String(hw.title || '').match(/^((?:CHỦ ĐIỂM|CHƯƠNG)\s+\d+\s*\([^)]+\))\s*[–-]\s*(BÀI TẬP TRONG TÀI LIỆU|BÀI TẬP THÊM)\s*•\s*(.+)$/i);
      const mTopic = !mSub && String(hw.title || '').match(/^((?:(?:CHỦ ĐIỂM|CHƯƠNG|DẠNG|NHÓM)\s+\d+\s*\([^)]+\))|SKIMMING|SCANNING|PART\s+\d+(?:\s*\([^)]+\))?|LUYỆN TẬP THEO CHỦ ĐỀ|DẠNG CÂU HỎI|WH-\s*QUESTIONS)\s*[–-]\s*(.+)$/i);
      const header = mSub ? `${siteShort} – ${mSub[1]}` : (mTopic ? `${siteShort} – ${mTopic[1]}` : siteShort);
      const section = mSub ? sectionNice(mSub[2]) : '';
      const label = mSub ? tidyItem(mSub[3]) : (mTopic ? tidyItem(mTopic[2]) : hw.title);
      if (!groups.has(header)) groups.set(header, { entries: [], dues: new Set() });
      const g = groups.get(header);
      g.entries.push({ section, label, dueDate: hw.dueDate || '' });
      if (hw.dueDate) g.dues.add(hw.dueDate);
    });

    const lines = [];
    groups.forEach((g, header) => {
      const sharedDue = (g.dues.size === 1 && g.entries.every(e => e.dueDate)) ? Array.from(g.dues)[0] : '';
      const dueHead = sharedDue ? ` (Hạn ${formatCleanDueDate(sharedDue)})` : '';
      const itemText = (e) => e.label + (!sharedDue && e.dueDate ? ` (Hạn ${formatCleanDueDate(e.dueDate).slice(0, 5)})` : '');
      const hasSections = g.entries.some(e => e.section);
      if (!hasSections) {
        lines.push(`📌 ${header}${dueHead}: ${g.entries.map(itemText).join(', ')}`);
        return;
      }
      lines.push(`📌 ${header}${dueHead}:`);
      const bySec = new Map();
      g.entries.forEach((e) => {
        const k = e.section || '';
        if (!bySec.has(k)) bySec.set(k, []);
        bySec.get(k).push(itemText(e));
      });
      bySec.forEach((arr, sec) => lines.push(sec ? `- ${sec}: ${arr.join(', ')}` : `- ${arr.join(', ')}`));
    });
    return lines.join('\n');
  }

  function compactLegacyLessonHomeworkText(raw) {
    const text = String(raw || '').trim();
    if (!text) return '';
    const lines = text.split(/\r?\n/).map(s => s.trim()).filter(Boolean);
    const catalogTitles = new Set((CATALOG || []).map(m => stripTones(m.title)));
    const parsedItems = [];
    const plainLines = [];
    lines.forEach((line) => {
      const m = line.match(/^[-•*]?\s*(.+)\s+\(([^()]+)\)\s*$/);
      if (m) {
        let sitePart = m[2].trim();
        let dueDate = '';
        const dm = sitePart.match(/\s*[–-]\s*Hạn\s+(\d{1,2})\/(\d{1,2})\/(\d{4})\s*$/i);
        if (dm) {
          dueDate = `${dm[3]}-${dm[2].padStart(2, '0')}-${dm[1].padStart(2, '0')}`;
          sitePart = sitePart.slice(0, dm.index).trim();
        }
        if (catalogTitles.has(stripTones(sitePart))) {
          parsedItems.push({ siteTitle: sitePart, title: m[1].trim(), dueDate });
          return;
        }
      }
      plainLines.push(line);
    });
    if (!parsedItems.length) return text;
    return [plainLines.join('\n'), formatGroupedLessonHomeworks(parsedItems)].filter(Boolean).join('\n');
  }

  function syncLessonHomeworkTextarea() {
    const hwBox = $('lp-homework-input');
    if (!hwBox) return;
    let cur = (hwBox.value || '').trim();
    if (lpLastGeneratedHwBlock && cur.includes(lpLastGeneratedHwBlock)) {
      cur = cur.replace(lpLastGeneratedHwBlock, '').replace(/\n{3,}/g, '\n\n').trim();
    }
    if (/^không\.?$/i.test(cur)) cur = '';
    const nextBlock = formatGroupedLessonHomeworks(lpQueuedHomeworks);
    lpLastGeneratedHwBlock = nextBlock;
    hwBox.value = [cur, nextBlock].filter(Boolean).join('\n');
  }

  function renderLessonQueuedHomeworks() {
    const wrap = $('lp-hw-queue-wrap');
    const listEl = $('lp-hw-queue-list');
    if (!wrap || !listEl) return;
    if (!lpQueuedHomeworks.length) {
      wrap.classList.add('hidden');
      listEl.innerHTML = '';
      return;
    }
    wrap.classList.remove('hidden');
    listEl.innerHTML = lpQueuedHomeworks.map((hw, idx) => `
      <span class="lp-hw-chip">
        <i class="fa-solid fa-thumbtack"></i>
        <span>${esc(hw.title)}${hw.dueDate ? ` • Hạn ${esc(formatCleanDueDate(hw.dueDate).slice(0, 5))}` : ''}</span>
        <button type="button" class="lp-hw-chip-rm" data-lp-rm-hw="${idx}" title="Bỏ bài này">&times;</button>
      </span>
    `).join('');
    listEl.querySelectorAll('[data-lp-rm-hw]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const i = Number(btn.getAttribute('data-lp-rm-hw'));
        lpQueuedHomeworks.splice(i, 1);
        syncLessonHomeworkTextarea();
        renderLessonQueuedHomeworks();
      });
    });
  }

  function handleAddLessonQueuedHomework() {
    const siteId = $('lp-hw-site-select') ? $('lp-hw-site-select').value : '';
    const mod = CATALOG.find(m => m.id === siteId);
    const title = ($('lp-hw-preset-select') ? $('lp-hw-preset-select').value : '').trim() || buildPracticePickerTitle(lpPracticePickerState);
    const dueDate = ($('lp-hw-due-input') ? $('lp-hw-due-input').value : '').trim();
    if (!mod) {
      showToast('Cô hãy chọn Trang web kỹ năng trước nhé.', 'error');
      return;
    }
    if (!title) {
      showToast('Cô hãy chọn 1 bài hoặc stick các ô PRACTICE trước khi bấm Thêm nhé.', 'error');
      return;
    }
    const exists = lpQueuedHomeworks.some(x => x.siteId === mod.id && stripTones(x.title) === stripTones(title));
    if (exists) {
      showToast('Bài tập này đã có trong danh sách giao của buổi học này rồi.', 'info');
      return;
    }
    lpQueuedHomeworks.push({
      siteId: mod.id,
      siteName: mod.siteName,
      siteTitle: mod.title,
      title,
      dueDate
    });
    renderLessonQueuedHomeworks();
    syncLessonHomeworkTextarea();
    if ($('lp-hw-preset-select')) $('lp-hw-preset-select').value = '';
    if (lpPracticePickerState.nums && lpPracticePickerState.nums.size) {
      lpPracticePickerState.nums = new Set();
      renderPracticeTickPicker('lp-hw-practice-picker', mod.id, lpPracticePickerState);
    }
    showToast(`Đã thêm bài tập — tự gom gọn theo chủ điểm & giao lên lớp khi cô bấm Đăng!`, 'success');
  }

  function applyLessonTopicSkill(skill) {
    const tpl = LESSON_SKILL_TEMPLATES[skill];
    if (!tpl) return;
    const topicEl = $('lp-topic-input');
    const cur = (topicEl.value || '').trim();
    if (!cur || /^(SPEAKING|LISTENING|WRITING|READING)\b/i.test(cur)) {
      const cls = $('lp-class-select').value;
      const all = (state.teacherData && state.teacherData.lessonProgress) || [];
      const skillCount = all.filter(x => x.classCode === cls && x.skill === skill).length;
      topicEl.value = `${skill} LESSON ${String(skillCount + 1).padStart(2, '0')}`;
    } else {
      topicEl.value = `${skill} - ${cur}`;
    }
    if ($('lp-next-input')) $('lp-next-input').value = getNextRotationSkill(skill);
    if ($('lp-homework-input') && !$('lp-homework-input').value.trim()) $('lp-homework-input').value = tpl.homework;
    if ($('lp-note-input') && !$('lp-note-input').value.trim()) $('lp-note-input').value = tpl.note;
    const box = $('lp-suggestions-box');
    if (box && !box.classList.contains('hidden')) renderLessonSuggestionsBox(skill);
  }

  function renderLessonSuggestionsBox(skillOverride) {
    const box = $('lp-suggestions-box');
    if (!box) return;
    const sk = skillOverride || detectLessonSkill($('lp-topic-input').value) || 'SPEAKING';
    const tpl = LESSON_SKILL_TEMPLATES[sk] || LESSON_SKILL_TEMPLATES.SPEAKING;
    box.innerHTML = tpl.contents.map((txt) => `
      <button type="button" class="lp-suggest-item" data-lp-pick="${esc(txt)}">${esc(txt)}</button>
    `).join('');
    box.querySelectorAll('[data-lp-pick]').forEach((b) => {
      b.addEventListener('click', () => {
        $('lp-content-input').value = b.getAttribute('data-lp-pick');
        box.classList.add('hidden');
      });
    });
  }

  function toggleLessonSuggestions() {
    const box = $('lp-suggestions-box');
    if (!box) return;
    if (box.classList.contains('hidden')) {
      renderLessonSuggestionsBox();
      box.classList.remove('hidden');
    } else {
      box.classList.add('hidden');
    }
  }

  // ---------- LESSON PHOTOS (INDEXEDDB CHUNG AttendancePhotosDB VỚI CLASS MANAGEMENT) ----------
  const LP_PHOTO_DB_NAME = 'AttendancePhotosDB';
  const LP_PHOTO_STORE = 'photos';
  let lpPhotoDbPromise = null;
  let lpEditingPhotos = [];

  function getLessonPhotoDB() {
    if (lpPhotoDbPromise) return lpPhotoDbPromise;
    lpPhotoDbPromise = new Promise((resolve) => {
      if (!window.indexedDB) { resolve(null); return; }
      const req = indexedDB.open(LP_PHOTO_DB_NAME, 1);
      req.onupgradeneeded = (e) => {
        const db = e.target.result;
        if (!db.objectStoreNames.contains(LP_PHOTO_STORE)) {
          db.createObjectStore(LP_PHOTO_STORE, { keyPath: 'key' });
        }
      };
      req.onsuccess = (e) => resolve(e.target.result);
      req.onerror = () => resolve(null);
    });
    return lpPhotoDbPromise;
  }

  function makeLessonPhotoKey(classCode, dateIso) {
    return `lp_${String(classCode || '').toUpperCase().trim()}_${String(dateIso || '').trim()}`;
  }

  async function saveLessonPhotos(key, photos) {
    const db = await getLessonPhotoDB();
    if (!db) return false;
    return new Promise((resolve) => {
      try {
        const tx = db.transaction(LP_PHOTO_STORE, 'readwrite');
        const store = tx.objectStore(LP_PHOTO_STORE);
        if (!photos || !photos.length) store.delete(key);
        else store.put({ key, photos, updatedAt: Date.now() });
        tx.oncomplete = () => resolve(true);
        tx.onerror = () => resolve(false);
      } catch (_) { resolve(false); }
    });
  }

  async function loadLessonPhotosByKey(key) {
    const db = await getLessonPhotoDB();
    if (!db || !key) return [];
    return new Promise((resolve) => {
      try {
        const tx = db.transaction(LP_PHOTO_STORE, 'readonly');
        const req = tx.objectStore(LP_PHOTO_STORE).get(key);
        req.onsuccess = () => resolve((req.result && Array.isArray(req.result.photos)) ? req.result.photos : []);
        req.onerror = () => resolve([]);
      } catch (_) { resolve([]); }
    });
  }

  function compressLessonImage(file, maxW, quality) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = (e) => {
        const img = new Image();
        img.onload = () => {
          let w = img.width, h = img.height;
          if (w > maxW) { h = Math.round((h * maxW) / w); w = maxW; }
          const cv = document.createElement('canvas');
          cv.width = w; cv.height = h;
          cv.getContext('2d').drawImage(img, 0, 0, w, h);
          resolve(cv.toDataURL('image/jpeg', quality));
        };
        img.onerror = reject;
        img.src = e.target.result;
      };
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  }

  function renderEditingLessonPhotos() {
    const grid = $('lp-photo-grid');
    if (!grid) return;
    if (!lpEditingPhotos.length) { grid.innerHTML = ''; return; }
    grid.innerHTML = lpEditingPhotos.map((src, idx) => `
      <div class="lp-photo-thumb">
        <img src="${src}" alt="Ảnh ${idx + 1}" data-lp-zoom-edit="${idx}" title="Bấm xem phóng to" />
        <button type="button" class="lp-photo-rm" data-lp-rm-photo="${idx}" title="Xóa ảnh"><i class="fa-solid fa-xmark"></i></button>
      </div>
    `).join('');
    grid.querySelectorAll('[data-lp-zoom-edit]').forEach((img) => {
      img.addEventListener('click', () => openLessonPhotosLightbox(lpEditingPhotos, Number(img.getAttribute('data-lp-zoom-edit')) || 0, 'Ảnh buổi học đang soạn'));
    });
    grid.querySelectorAll('[data-lp-rm-photo]').forEach((btn) => {
      btn.addEventListener('click', () => {
        lpEditingPhotos.splice(Number(btn.getAttribute('data-lp-rm-photo')), 1);
        renderEditingLessonPhotos();
      });
    });
  }

  async function addLessonPhotoFiles(files) {
    const imgs = Array.from(files || []).filter(f => f && f.type && f.type.startsWith('image/'));
    if (!imgs.length) return;
    showToast(`Đang nén ${imgs.length} ảnh buổi học...`, 'info');
    for (let i = 0; i < imgs.length; i++) {
      try {
        const dataUrl = await compressLessonImage(imgs[i], 1280, 0.78);
        lpEditingPhotos.push(dataUrl);
      } catch (_) {}
    }
    renderEditingLessonPhotos();
    showToast(`Đã thêm ${imgs.length} ảnh thành công!`, 'success');
  }

  function openLessonPhotosLightbox(photos, startIdx, title) {
    if (!photos || !photos.length) {
      showToast('Buổi học này chưa có ảnh lưu trên trình duyệt này.', 'info');
      return;
    }
    let idx = Math.max(0, Math.min(startIdx || 0, photos.length - 1));
    const render = () => {
      openModal(
        title || 'Ảnh điểm danh & buổi học',
        `Ảnh ${idx + 1} / ${photos.length}`,
        `
          <img src="${photos[idx]}" class="lp-lightbox-img" alt="Ảnh buổi học" />
          ${photos.length > 1 ? `
            <div style="margin-top:12px; display:flex; justify-content:center; gap:10px;">
              <button type="button" class="btn btn-soft btn-sm" id="btn-lp-lb-prev"><i class="fa-solid fa-chevron-left"></i> Trước</button>
              <button type="button" class="btn btn-soft btn-sm" id="btn-lp-lb-next">Sau <i class="fa-solid fa-chevron-right"></i></button>
            </div>
          ` : ''}
        `
      );
      if ($('btn-lp-lb-prev')) $('btn-lp-lb-prev').addEventListener('click', () => { idx = (idx - 1 + photos.length) % photos.length; render(); });
      if ($('btn-lp-lb-next')) $('btn-lp-lb-next').addEventListener('click', () => { idx = (idx + 1) % photos.length; render(); });
    };
    render();
  }

  async function backupLessonsJson() {
    const all = (state.teacherData && state.teacherData.lessonProgress) || [];
    if (!all.length) {
      showToast('Chưa có buổi học nào để sao lưu.', 'error');
      return;
    }
    showToast('Đang đóng gói dữ liệu & ảnh buổi học...', 'info');
    const lessonsWithPhotos = [];
    for (let i = 0; i < all.length; i++) {
      const lp = all[i];
      const photos = await loadLessonPhotosByKey(makeLessonPhotoKey(lp.classCode, lp.dateIso));
      lessonsWithPhotos.push(Object.assign({}, lp, { photos }));
    }
    const backup = {
      source: 'elearning-profile',
      exportedAt: new Date().toISOString(),
      lessons: lessonsWithPhotos
    };
    const blob = new Blob([JSON.stringify(backup, null, 2)], { type: 'application/json;charset=utf-8;' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `SaoLuu_DiemDanh_TienDo_${getTodayIsoLocal()}.json`;
    a.click();
    showToast(`Đã sao lưu ${lessonsWithPhotos.length} buổi học (kèm ảnh) ra file JSON!`, 'success');
  }

  function openClassManagementImportModal() {
    let parsedLocal = null;
    try {
      const raw = localStorage.getItem('attendance_app_v2');
      if (raw) parsedLocal = JSON.parse(raw);
    } catch (_) {}
    const cloudUrl = (localStorage.getItem('googleAppsScriptUrl') || '').trim();
    let sessions = extractSessionsFromClassManagementData(parsedLocal);

    const renderImportBody = (currentSessions, sourceLabel) => {
      const existing = (state.teacherData && state.teacherData.lessonProgress) || [];
      const existingKeys = new Set(existing.map(x => `${x.classCode}|${x.dateIso}`));
      const byClass = {};
      currentSessions.forEach((s) => {
        if (!byClass[s.classCode]) byClass[s.classCode] = { total: 0, fresh: 0, photos: 0 };
        byClass[s.classCode].total++;
        if (!existingKeys.has(`${s.classCode}|${s.dateIso}`)) byClass[s.classCode].fresh++;
        if (s.photoCountHint || (s.photos && s.photos.length)) byClass[s.classCode].photos++;
      });
      const clsNames = Object.keys(byClass).sort();

      const listHtml = clsNames.length
        ? `<div class="lp-import-list">${clsNames.map((c) => `
            <label class="lp-import-row" style="cursor:pointer;">
              <span>
                <input type="checkbox" class="lp-imp-chk" value="${esc(c)}" ${byClass[c].fresh > 0 ? 'checked' : ''} style="margin-right:8px;" />
                <strong>Lớp ${esc(c)}</strong> (${byClass[c].total} buổi${byClass[c].photos ? ` • 📷 ${byClass[c].photos} buổi có ảnh` : ''})
              </span>
              <span class="status-badge ${byClass[c].fresh > 0 ? 'done' : 'in_progress'}">
                ${byClass[c].fresh > 0 ? `+${byClass[c].fresh} buổi mới` : 'Đã đồng bộ đủ'}
              </span>
            </label>
          `).join('')}</div>`
        : `<div class="empty-box" style="padding:16px; margin:10px 0;">Chưa thấy dữ liệu <strong>CLASS MANAGEMENT</strong> trên trình duyệt này. Cô có thể bấm <strong>Tải từ Đám mây Class Management</strong> (nếu có link) hoặc chọn file <strong>.json</strong> sao lưu ở dưới.</div>`;

      openModal(
        'Trích xuất dữ liệu từ CLASS MANAGEMENT / File sao lưu',
        sourceLabel || 'Tự động đọc trực tiếp từ Sổ Điểm Danh cùng trình duyệt (kèm ảnh điểm danh)',
        `
          <div style="display:flex; gap:8px; flex-wrap:wrap; margin-bottom:10px;">
            ${cloudUrl ? `<button type="button" class="btn btn-soft btn-xs" id="btn-lp-imp-cloud"><i class="fa-solid fa-cloud-arrow-down"></i> Lấy bản mới nhất từ Đám mây Class Management</button>` : ''}
            <label class="btn btn-soft btn-xs" style="cursor:pointer;">
              <i class="fa-solid fa-file-arrow-up"></i> Nạp từ file .json sao lưu
              <input type="file" id="lp-imp-json-file" accept=".json,application/json" class="hidden" />
            </label>
          </div>
          ${listHtml}
          <div id="lp-imp-status" style="font-size:0.82rem; font-weight:700; color:var(--indigo); min-height:20px;"></div>
          <div style="margin-top:12px; display:flex; justify-content:flex-end; gap:8px;">
            <button type="button" class="btn btn-primary" id="btn-lp-imp-run" ${clsNames.length ? '' : 'disabled'}>
              <i class="fa-solid fa-bolt"></i> Trích xuất & Lưu sang E-Learning Profile
            </button>
          </div>
        `
      );

      if ($('btn-lp-imp-cloud')) {
        $('btn-lp-imp-cloud').addEventListener('click', async () => {
          $('lp-imp-status').textContent = 'Đang tải dữ liệu từ Đám mây Class Management...';
          try {
            const data = await fetch(cloudUrl).then(r => r.json());
            sessions = extractSessionsFromClassManagementData(data);
            renderImportBody(sessions, `Đã tải ${sessions.length} buổi học từ Đám mây Class Management`);
          } catch (err) {
            $('lp-imp-status').textContent = 'Không tải được từ Đám mây: ' + err.message;
          }
        });
      }

      if ($('lp-imp-json-file')) {
        $('lp-imp-json-file').addEventListener('change', (e) => {
          const f = e.target.files && e.target.files[0];
          if (!f) return;
          const reader = new FileReader();
          reader.onload = () => {
            try {
              const obj = JSON.parse(String(reader.result || ''));
              sessions = extractSessionsFromClassManagementData(obj);
              renderImportBody(sessions, `Đã đọc ${sessions.length} buổi học từ file ${f.name}`);
            } catch (_) {
              $('lp-imp-status').textContent = 'File JSON không hợp lệ.';
            }
          };
          reader.readAsText(f);
        });
      }

      if ($('btn-lp-imp-run')) {
        $('btn-lp-imp-run').addEventListener('click', async () => {
          const pickedClasses = new Set(Array.from(document.querySelectorAll('.lp-imp-chk:checked')).map(c => c.value));
          const toImport = currentSessions.filter(s => pickedClasses.has(s.classCode) && !existingKeys.has(`${s.classCode}|${s.dateIso}`));
          if (!toImport.length) {
            showToast('Không có buổi học mới nào cần trích xuất (các buổi đã có sẵn rồi).', 'info');
            return;
          }
          const btnRun = $('btn-lp-imp-run');
          btnRun.disabled = true;
          let okCount = 0;
          let photoCopied = 0;
          for (let i = 0; i < toImport.length; i++) {
            const s = toImport[i];
            $('lp-imp-status').textContent = `Đang trích xuất ${i + 1}/${toImport.length}: Lớp ${s.classCode} – Buổi ${s.lessonNum} (${s.dateIso})...`;
            // Chuyển ảnh từ AttendancePhotosDB (nếu có) sang khóa mới của E-Learning Profile
            let photos = Array.isArray(s.photos) && s.photos.length ? s.photos : [];
            if (!photos.length && s.oldPhotoKey) {
              photos = await loadLessonPhotosByKey(s.oldPhotoKey);
            }
            if (photos.length) {
              await saveLessonPhotos(makeLessonPhotoKey(s.classCode, s.dateIso), photos);
              photoCopied += photos.length;
            }
            const instructions = serializeLessonProgressInstructions({
              lessonNum: s.lessonNum, skill: s.skill, content: s.content,
              homework: s.homework, note: s.note, next: s.next, topic: s.topic,
              absent: s.absent, noHw: s.noHw, noLesson: s.noLesson, photoCount: photos.length
            });
            try {
              const res = await apiPost({
                action: 'save_assignment',
                key: state.teacher.key,
                id: 'lp_imp_' + Date.now() + '_' + i,
                classCode: s.classCode,
                level: inferClassLevel(s.classCode),
                title: s.topic,
                siteId: LESSON_LOG_SITE_ID,
                siteName: `Buổi ${s.lessonNum}${s.skill ? ` | ${s.skill}` : ''}`,
                instructions,
                dueDate: s.dateIso
              });
              if (res && res.ok) okCount++;
            } catch (_) {}
          }
          showToast(`Đã trích xuất thành công ${okCount}/${toImport.length} buổi học${photoCopied ? ` và ${photoCopied} ảnh` : ''}!`, 'success');
          closeModal();
          await loadTeacherDashboardData();
        });
      }
    };

    renderImportBody(
      sessions,
      sessions.length
        ? `Tìm thấy ${sessions.length} buổi học từ CLASS MANAGEMENT trên trình duyệt này`
        : 'Chưa phát hiện dữ liệu cục bộ — có thể nạp từ Đám mây hoặc file .json'
    );
  }

  function resetLessonForm() {
    if (!$('tc-lesson-form')) return;
    $('lp-edit-id').value = '';
    $('lp-form-heading').innerHTML = '<i class="fa-solid fa-pen-to-square text-indigo"></i> Nội dung buổi học & Thông báo';
    $('btn-save-lesson').innerHTML = '<i class="fa-solid fa-paper-plane"></i> Đăng Bài Lên Lớp';
    $('btn-cancel-edit-lesson').classList.add('hidden');
    $('lp-date-input').value = getTodayIsoLocal();
    $('lp-topic-input').value = '';
    $('lp-content-input').value = '';
    $('lp-homework-input').value = '';
    $('lp-note-input').value = '';
    $('lp-next-input').value = '';
    lpEditingPhotos = [];
    renderEditingLessonPhotos();
    lpQueuedHomeworks = [];
    lpLastGeneratedHwBlock = '';
    renderLessonQueuedHomeworks();
    if ($('lp-hw-due-input')) $('lp-hw-due-input').value = '';
    if ($('lp-suggestions-box')) $('lp-suggestions-box').classList.add('hidden');
    syncLessonFormDefaultsForClass($('lp-class-select').value);
  }

  function openLessonAnnouncementModal(lp) {
    const text = formatLessonZaloText(lp);
    openModal(
      `Bài Thông Báo Buổi ${lp.lessonNum} – Lớp ${lp.classCode}`,
      'Cô có thể chỉnh sửa nhanh hoặc bấm Copy gửi nhóm Zalo lớp',
      `
        <textarea id="lp-zalo-preview-box" class="form-control" rows="11" style="font-family:inherit; line-height:1.55;">${esc(text)}</textarea>
        <div style="margin-top:12px; display:flex; justify-content:flex-end; gap:8px;">
          <button type="button" class="btn btn-primary" id="btn-lp-modal-copy">
            <i class="fa-regular fa-copy"></i> Copy Nội Dung Gửi Zalo
          </button>
        </div>
      `
    );
    const btn = $('btn-lp-modal-copy');
    if (btn) {
      btn.addEventListener('click', () => {
        const val = ($('lp-zalo-preview-box') && $('lp-zalo-preview-box').value) || text;
        navigator.clipboard.writeText(val)
          .then(() => {
            btn.innerHTML = '<i class="fa-solid fa-check"></i> Đã Copy!';
            showToast('Đã copy bài thông báo gửi Zalo!', 'success');
          })
          .catch(() => showToast('Cô hãy bôi đen ô trên và nhấn Cmd+C / Ctrl+C nhé.', 'info'));
      });
    }
  }

  async function handleSaveLessonProgress(showAnnouncementAfter) {
    if (!state.teacher) return;
    const editId = ($('lp-edit-id').value || '').trim();
    const classCode = $('lp-class-select').value;
    const dateIso = $('lp-date-input').value || getTodayIsoLocal();
    const lessonNum = Math.max(1, parseInt($('lp-num-input').value, 10) || 1);
    const topic = ($('lp-topic-input').value || '').trim();
    const content = ($('lp-content-input').value || '').trim();
    const homework = ($('lp-homework-input').value || '').trim();
    const note = ($('lp-note-input').value || '').trim();
    const next = ($('lp-next-input').value || '').trim();
    const att = readCurrentLessonAttendance();

    if (!classCode || !topic) {
      showToast('Vui lòng chọn Lớp học và nhập Chủ đề bài học.', 'error');
      return;
    }

    const skill = detectLessonSkill(topic) || detectLessonSkill(content);
    const photoCount = lpEditingPhotos.length;
    const nowTs = Date.now();
    const isToeicSub = !!getToeicGroup(classCode);
    const sheetClassCode = isToeicSub ? 'TOEIC' : classCode;
    const instructions = serializeLessonProgressInstructions({
      lessonNum, dateIso, skill, content, homework, note, next, topic,
      groupCode: isToeicSub ? classCode : '',
      absent: att.absent, noHw: att.noHw, noLesson: att.noLesson, photoCount, updatedAt: nowTs
    });
    const siteName = `Buổi ${lessonNum}${skill ? ` | ${skill}` : ''}`;

    const btnSave = $('btn-save-lesson');
    const btnCopy = $('btn-save-copy-lesson');
    btnSave.disabled = true;
    btnCopy.disabled = true;
    btnSave.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Đang lưu...';

    try {
      await saveLessonPhotos(makeLessonPhotoKey(classCode, dateIso), lpEditingPhotos.slice());
      const existingSameDay = !editId
        ? (((state.teacherData && state.teacherData.lessonProgress) || []).find(x => x.classCode === classCode && x.dateIso === dateIso) || null)
        : null;
      const payload = {
        action: 'save_assignment',
        key: state.teacher.key,
        classCode: sheetClassCode,
        level: inferClassLevel(classCode),
        title: topic,
        siteId: LESSON_LOG_SITE_ID,
        siteName,
        instructions,
        dueDate: dateIso
      };
      if (editId) payload.id = editId;
      else if (existingSameDay && existingSameDay.id) payload.id = existingSameDay.id;
      else payload.id = 'lp_' + nowTs + '_' + Math.floor(Math.random() * 1000);

      const res = await apiPost(payload);
      if (res && res.ok) {
        const savedObj = {
          id: payload.id,
          classCode,
          level: inferClassLevel(classCode),
          lessonNum,
          dateIso,
          dateDisplay: formatCleanDueDate(dateIso),
          dateMs: parseFlexibleTsMs(formatCleanDueDate(dateIso)) || nowTs,
          topic,
          skill,
          content,
          homework,
          note,
          next,
          absent: att.absent,
          noHw: att.noHw,
          noLesson: att.noLesson,
          photoCount,
          updatedAt: nowTs,
          createdAt: res.createdAt || formatDisplayVnDateTime(new Date().toISOString())
        };
        // Đồng bộ 2 chiều tức thì sang CLASS MANAGEMENT (localStorage + IndexedDB ảnh + Cloud nếu đã bật)
        syncLessonToClassManagementLocal(savedObj, lpEditingPhotos.slice(), false);
        // Cập nhật NGAY LẬP TỨC vào danh sách Nhật ký bên dưới (không phải đợi 30–40 giây tải lại toàn bộ Dashboard)
        if (!state.teacherData) state.teacherData = { lessonProgress: [], assignments: [] };
        const curList = Array.isArray(state.teacherData.lessonProgress) ? state.teacherData.lessonProgress : [];
        const withoutOld = curList.filter(x => x.id !== savedObj.id);
        state.teacherData.lessonProgress = sortLessonProgressList([savedObj].concat(withoutOld));

        // Tự động giao các bài tập đã chọn trong khung Bài tập về nhà lên mục Giao Bài Tập (chống trùng)
        let autoAssignedCount = 0;
        const shouldAutoAssign = lpQueuedHomeworks.length > 0 && (!$('lp-auto-assign-hw') || $('lp-auto-assign-hw').checked);
        if (shouldAutoAssign) {
          const queuedCopy = lpQueuedHomeworks.slice();
          const curAssigns = Array.isArray(state.teacherData.assignments) ? state.teacherData.assignments : [];
          for (let qi = 0; qi < queuedCopy.length; qi++) {
            const hw = queuedCopy[qi];
            const alreadyOpen = curAssigns.some(a =>
              a && a.classCode === classCode && a.siteId === hw.siteId && stripTones(a.title) === stripTones(hw.title)
            );
            if (alreadyOpen) continue;
            const hwInstRaw = `Giao kèm Buổi ${lessonNum} (${formatCleanDueDate(dateIso)})${note ? ` – ${note.split(/\r?\n/)[0].slice(0, 120)}` : ''}`;
            const hwInstSheet = isToeicSub ? `[[${classCode}]] ${hwInstRaw}` : hwInstRaw;
            try {
              const hwRes = await apiPost({
                action: 'save_assignment',
                key: state.teacher.key,
                classCode: sheetClassCode,
                level: inferClassLevel(classCode),
                title: hw.title,
                siteId: hw.siteId,
                siteName: hw.siteName,
                instructions: hwInstSheet,
                dueDate: hw.dueDate || ''
              });
              if (hwRes && hwRes.ok) {
                autoAssignedCount++;
                const newAsg = {
                  id: hwRes.id || ('hw_' + Date.now() + '_' + qi),
                  classCode,
                  groupCode: isToeicSub ? classCode : '',
                  level: inferClassLevel(classCode),
                  title: hw.title,
                  siteId: hw.siteId,
                  siteName: hw.siteName,
                  instructions: hwInstRaw,
                  dueDate: hw.dueDate ? formatCleanDueDate(hw.dueDate) : '',
                  createdAt: hwRes.createdAt || formatDisplayVnDateTime(new Date().toISOString()),
                  status: 'ACTIVE',
                  doneList: [], inProgressList: [], pendingList: [],
                  doneCount: 0, inProgressCount: 0, pendingCount: 0, totalTargets: 0
                };
                state.teacherData.assignments = [newAsg].concat(state.teacherData.assignments || []);
              }
            } catch (_) {}
          }
          if (autoAssignedCount > 0) {
            const hwStudents = (Array.isArray(state.homeworkSourceStudents) && state.homeworkSourceStudents.length)
              ? state.homeworkSourceStudents
              : (state.teacherData.students || []);
            recomputeAssignmentsWithSource(state.teacherData.assignments, hwStudents);
            renderTeacherHomeworks();
            renderTeacherNav();
          }
        }

        state.tcLpClass = classCode;
        renderTeacherLessons();
        resetLessonForm();

        const hwSuffix = autoAssignedCount > 0 ? ` & tự động giao ${autoAssignedCount} bài tập lên lớp` : '';
        if (showAnnouncementAfter) {
          openLessonAnnouncementModal(savedObj);
          showToast(`Đã đăng Buổi ${lessonNum}${hwSuffix} & tạo thông báo Zalo!`, 'success');
        } else {
          showToast(editId
            ? `Đã cập nhật Buổi ${lessonNum} – Lớp ${classCode}${hwSuffix}!`
            : `Đã đăng Buổi ${lessonNum} lên lớp ${classCode}${hwSuffix}!`, 'success');
        }
        // Đồng bộ nền không chặn giao diện
        loadTeacherDashboardData({ silent: true });
      } else {
        showToast((res && res.error) || 'Không lưu được tiến độ buổi học.', 'error');
      }
    } catch (err) {
      showToast('Lỗi kết nối: ' + err.message, 'error');
    } finally {
      btnSave.disabled = false;
      btnCopy.disabled = false;
      btnSave.innerHTML = editId
        ? '<i class="fa-solid fa-floppy-disk"></i> Cập nhật Bài Đăng'
        : '<i class="fa-solid fa-paper-plane"></i> Đăng Bài Lên Lớp';
    }
  }

  function exportLessonsAttendanceCsv() {
    const all = (state.teacherData && state.teacherData.lessonProgress) || [];
    const clsFilter = state.tcLpClass || 'ALL';
    const rows = clsFilter === 'ALL' ? all : all.filter(x => x.classCode === clsFilter);
    if (!rows.length) {
      showToast('Chưa có dữ liệu điểm danh nào để xuất.', 'error');
      return;
    }
    const csvCell = (v) => '"' + String(v == null ? '' : v).replace(/"/g, '""') + '"';
    const header = ['Lớp', 'Buổi', 'Ngày học', 'Chủ đề', 'Nội dung', 'Bài tập', 'Tiết tới', 'Vắng', 'Không làm bài', 'Không thuộc bài'];
    const lines = [header.map(csvCell).join(',')];
    rows.forEach((lp) => {
      lines.push([
        lp.classCode, `Buổi ${lp.lessonNum}`, lp.dateDisplay, lp.topic,
        lp.content, lp.homework, lp.next,
        (lp.absent || []).join('; '), (lp.noHw || []).join('; '), (lp.noLesson || []).join('; ')
      ].map(csvCell).join(','));
    });
    const blob = new Blob(['\uFEFF' + lines.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `DiemDanh_TienDo_${clsFilter}_${getTodayIsoLocal()}.csv`;
    a.click();
    showToast('Đã tải file CSV điểm danh & tiến độ!', 'success');
  }

  function renderLessonCardHtml(lp, isTeacher, studentNameForBadge) {
    const tpl = LESSON_SKILL_TEMPLATES[lp.skill];
    const skillBadge = tpl
      ? `<span class="lp-pill ${tpl.cls}" style="cursor:default;"><i class="fa-solid ${tpl.icon}"></i> ${tpl.label}</span>`
      : '';
    const abs = lp.absent || [];
    const noHw = lp.noHw || [];
    const noLs = lp.noLesson || [];

    // Trên mode Học viên: hiện trạng thái chuyên cần cá nhân của chính bạn đó
    let myAttHtml = '';
    if (!isTeacher && studentNameForBadge) {
      const mySlug = slugKey(studentNameForBadge);
      const isAbs = abs.some(n => slugKey(n) === mySlug);
      const isNoHw = noHw.some(n => slugKey(n) === mySlug);
      const isNoLs = noLs.some(n => slugKey(n) === mySlug);
      if (isAbs) {
        myAttHtml = '<span class="lp-my-att absent">🔴 Vắng buổi này</span>';
      } else {
        const warns = [];
        if (isNoHw) warns.push('Chưa làm bài');
        if (isNoLs) warns.push('Chưa thuộc bài');
        myAttHtml = warns.length
          ? `<span class="lp-my-att warn">⚠️ Có mặt (${warns.join(' • ')})</span>`
          : '<span class="lp-my-att present">✅ Có mặt</span>';
      }
    }

    // Trên mode Giáo viên: hiện tóm tắt điểm danh lớp (Vắng / Không làm bài / Không thuộc bài)
    const teacherAttHtml = isTeacher ? `
      <div class="lp-att-report">
        <div><strong>🍄 Vắng (${abs.length}):</strong> ${abs.length ? `<span style="color:#b91c1c; font-weight:600;">${esc(abs.join(', '))}</span>` : '<span style="color:#047857; font-weight:600;">Đủ sĩ số (Không có)</span>'}</div>
        ${noHw.length ? `<div><strong>🍄 Không làm bài (${noHw.length}):</strong> <span style="color:#b45309; font-weight:600;">${esc(noHw.join(', '))}</span></div>` : ''}
        ${noLs.length ? `<div><strong>🍄 Không thuộc bài (${noLs.length}):</strong> <span style="color:#6d28d9; font-weight:600;">${esc(noLs.join(', '))}</span></div>` : ''}
      </div>
    ` : '';

    const renderField = (labelHtml, raw) => {
      const lines = String(raw || '').split(/\r?\n/).map(s => s.trim()).filter(Boolean);
      if (!lines.length) return '';
      if (lines.length === 1) return `<div class="lp-field"><strong>${labelHtml}</strong> ${esc(lines[0])}</div>`;
      const bulletRe = /^([-•*+–—]|\d+[.)]|[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}])/u;
      const items = lines.map(l => `<li${bulletRe.test(l) ? ' class="has-bullet"' : ''}>${esc(l)}</li>`).join('');
      return `<div class="lp-field"><strong>${labelHtml}</strong><ul class="lp-lines">${items}</ul></div>`;
    };

    return `
      <div class="lp-card">
        <div class="lp-card-head">
          <div>
            <div class="lp-badges">
              <span class="lp-num-badge">Buổi ${lp.lessonNum}</span>
              ${lp.dateDisplay ? `<span class="lp-date-badge"><i class="fa-regular fa-calendar"></i> ${esc(lp.dateDisplay)}</span>` : ''}
              ${isTeacher ? `<span class="lvl-tag ${lp.level === 'TOEIC' ? 'TOEIC' : (lp.level === 'B2' ? 'B2' : 'B1')}">${esc(formatDisplayClassLabel(lp.classCode))}</span>` : ''}
              ${skillBadge}
              ${myAttHtml}
            </div>
            <div class="lp-topic">${esc(lp.topic)}</div>
          </div>
          ${isTeacher ? `
            <div style="display:flex; gap:6px; flex-wrap:wrap;">
              ${lp.photoCount > 0 ? `<button type="button" class="btn btn-soft btn-xs" data-lp-photos="${esc(lp.id)}" title="Xem ${lp.photoCount} ảnh điểm danh / buổi học"><i class="fa-solid fa-camera"></i> ${lp.photoCount} ảnh</button>` : ''}
              <button type="button" class="btn btn-soft btn-xs" data-lp-copy="${esc(lp.id)}" title="Xem & Copy bài thông báo gửi nhóm Zalo lớp">
                <i class="fa-solid fa-bullhorn"></i> Thông báo
              </button>
              <button type="button" class="btn btn-soft btn-xs" data-lp-edit="${esc(lp.id)}" title="Chỉnh sửa điểm danh & nội dung buổi học này">
                <i class="fa-solid fa-pen"></i> Sửa
              </button>
              <button type="button" class="btn btn-outline-danger btn-xs" data-lp-del="${esc(lp.id)}" title="Xóa buổi học này">
                <i class="fa-solid fa-trash"></i>
              </button>
            </div>
          ` : ''}
        </div>
        <div class="lp-body">
          ${renderField('📝 Nội dung:', lp.content)}
          ${renderField('📚 Bài tập:', compactLegacyLessonHomeworkText(lp.homework))}
          ${renderField('💡 Lưu ý:', lp.note)}
          ${lp.next ? `<div class="lp-next-tag"><i class="fa-solid fa-seedling"></i> Tiết tới học: ${esc(lp.next)}</div>` : ''}
          ${teacherAttHtml}
        </div>
      </div>
    `;
  }

  function renderTeacherLessons() {
    const wrap = $('tc-lessons-list');
    if (!wrap) return;
    const all = (state.teacherData && state.teacherData.lessonProgress) || [];
    const clsFilter = state.tcLpClass || 'ALL';
    const sortDir = state.tcLpSort === 'oldest' ? 'oldest' : 'newest';
    if ($('lp-filter-class') && $('lp-filter-class').value !== clsFilter) {
      $('lp-filter-class').value = clsFilter;
    }
    if ($('lp-sort-order') && $('lp-sort-order').value !== sortDir) {
      $('lp-sort-order').value = sortDir;
    }
    const rawFiltered = clsFilter === 'ALL' ? all : all.filter(x => x.classCode === clsFilter);
    const filtered = sortLessonProgressList(rawFiltered, sortDir);
    $('tc-lp-count').textContent = `${filtered.length} buổi`;

    const summaryEl = $('tc-lp-class-summary');
    if (summaryEl) {
      if (clsFilter !== 'ALL' && filtered.length) {
        const newestFirst = sortLessonProgressList(rawFiltered, 'newest');
        const latest = newestFirst[0];
        const nextPlan = latest.next || getNextRotationSkill(latest.skill);
        const totalAbs = filtered.reduce((acc, x) => acc + (x.absent || []).length, 0);
        summaryEl.classList.remove('hidden');
        summaryEl.innerHTML = `
          <span><i class="fa-solid fa-flag-checkered"></i> Lớp ${esc(clsFilter)}: <strong>${filtered.length} buổi</strong> (Gần nhất: Buổi ${latest.lessonNum} – ${esc(latest.dateDisplay)}) • Tổng lượt vắng: <strong>${totalAbs}</strong></span>
          <span>🌱 Tiết tới: <strong>${esc(nextPlan)}</strong></span>
        `;
      } else {
        summaryEl.classList.add('hidden');
      }
    }

    if (!filtered.length) {
      wrap.innerHTML = `<div class="empty-box" style="grid-column:1 / -1;"><i class="fa-solid fa-clipboard-user"></i>Chưa có nhật ký điểm danh & buổi học nào${clsFilter !== 'ALL' ? ` cho lớp ${esc(clsFilter)}` : ''}. Cô tích điểm danh và ghi nội dung ở phía trên rồi bấm Lưu nhé!</div>`;
      return;
    }

    if (clsFilter === 'ALL') {
      const preferredOrder = ['CB219', 'CB220', 'B212', 'TOEIC-G1', 'TOEIC-G2', 'TOEIC-G3', 'TOEIC'];
      const groupsMap = {};
      filtered.forEach((lp) => {
        if (!groupsMap[lp.classCode]) groupsMap[lp.classCode] = [];
        groupsMap[lp.classCode].push(lp);
      });
      const orderedClasses = Object.keys(groupsMap).sort((a, b) => {
        const ia = preferredOrder.indexOf(a), ib = preferredOrder.indexOf(b);
        if (ia !== -1 || ib !== -1) return (ia === -1 ? 99 : ia) - (ib === -1 ? 99 : ib);
        return a.localeCompare(b);
      });
      wrap.innerHTML = orderedClasses.map((cls) => {
        const items = sortLessonProgressList(groupsMap[cls], sortDir);
        const latestOfCls = sortLessonProgressList(groupsMap[cls], 'newest')[0];
        const lvl = inferClassLevel(cls);
        return `
          <div class="lp-class-group-header">
            <span><i class="fa-solid fa-layer-group"></i> ${esc(formatDisplayClassLabel(cls))} <span class="lvl-tag ${lvl}" style="margin-left:6px;">${lvl}</span></span>
            <span class="lp-class-group-meta">${items.length} buổi • Gần nhất: ${esc(latestOfCls ? latestOfCls.dateDisplay : '—')}</span>
          </div>
          ${items.map(lp => renderLessonCardHtml(lp, true)).join('')}
        `;
      }).join('');
    } else {
      wrap.innerHTML = filtered.map(lp => renderLessonCardHtml(lp, true)).join('');
    }

    wrap.querySelectorAll('[data-lp-photos]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const lp = all.find(x => x.id === btn.getAttribute('data-lp-photos'));
        if (!lp) return;
        const photos = await loadLessonPhotosByKey(makeLessonPhotoKey(lp.classCode, lp.dateIso));
        openLessonPhotosLightbox(photos, 0, `Ảnh Buổi ${lp.lessonNum} – Lớp ${lp.classCode} (${lp.dateDisplay})`);
      });
    });

    wrap.querySelectorAll('[data-lp-copy]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const lp = all.find(x => x.id === btn.getAttribute('data-lp-copy'));
        if (lp) openLessonAnnouncementModal(lp);
      });
    });

    wrap.querySelectorAll('[data-lp-edit]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const lp = all.find(x => x.id === btn.getAttribute('data-lp-edit'));
        if (!lp) return;
        $('lp-edit-id').value = lp.id;
        $('lp-class-select').value = lp.classCode;
        renderLessonClassPills(null, lp.classCode);
        $('lp-date-input').value = lp.dateIso || getTodayIsoLocal();
        $('lp-num-input').value = lp.lessonNum || 1;
        $('lp-topic-input').value = lp.topic || '';
        $('lp-content-input').value = lp.content || '';
        $('lp-homework-input').value = compactLegacyLessonHomeworkText(lp.homework || '');
        $('lp-note-input').value = lp.note || '';
        $('lp-next-input').value = lp.next || '';
        lpEditingPhotos = await loadLessonPhotosByKey(makeLessonPhotoKey(lp.classCode, lp.dateIso));
        renderEditingLessonPhotos();
        lpQueuedHomeworks = [];
        renderLessonQueuedHomeworks();
        populateLessonHomeworkSiteSelect(lp.classCode);
        renderLessonAttendanceChecklist(lp.classCode, {
          absent: lp.absent || [],
          noHw: lp.noHw || [],
          noLesson: lp.noLesson || []
        });
        $('lp-form-heading').innerHTML = `<i class="fa-solid fa-pen text-indigo"></i> Đang sửa Buổi ${lp.lessonNum} – Lớp ${esc(lp.classCode)}`;
        $('btn-save-lesson').innerHTML = '<i class="fa-solid fa-floppy-disk"></i> Cập nhật Buổi Học';
        $('btn-cancel-edit-lesson').classList.remove('hidden');
        $('tc-lesson-form').scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    });

    wrap.querySelectorAll('[data-lp-del]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const id = btn.getAttribute('data-lp-del');
        if (!confirm('Xóa nhật ký buổi học này?')) return;
        const targetLp = ((state.teacherData && state.teacherData.lessonProgress) || []).find(x => x.id === id);
        const res = await apiGet({ action: 'delete_assignment', key: state.teacher.key, id });
        if (res && res.ok) {
          if (targetLp) syncLessonToClassManagementLocal(targetLp, [], true);
          if (state.teacherData && Array.isArray(state.teacherData.lessonProgress)) {
            state.teacherData.lessonProgress = state.teacherData.lessonProgress.filter(x => x.id !== id);
          }
          renderTeacherLessons();
          showToast('Đã xóa buổi học.', 'success');
          if ($('lp-edit-id').value === id) resetLessonForm();
          loadTeacherDashboardData({ silent: true });
        } else {
          showToast((res && res.error) || 'Không xóa được buổi học.', 'error');
        }
      });
    });
  }

  // ---------- 2-WAY AUTO SYNC: E-LEARNING PROFILE <-> CLASS MANAGEMENT ----------
  function syncLessonToClassManagementLocal(lp, photos, isDelete) {
    if (!lp || !lp.classCode || !lp.dateIso) return;
    try {
      const raw = localStorage.getItem('attendance_app_v2');
      if (!raw) return;
      const cmState = JSON.parse(raw);
      if (!cmState || !Array.isArray(cmState.classes)) return;
      const clsObj = cmState.classes.find(c =>
        c && String(c.name || '').replace(/^(LỚP|LOP|CLASS)\s*/i, '').replace(/\s+/g, '').toUpperCase().trim() === lp.classCode
      );
      if (!clsObj) return;
      if (!clsObj.attendance || typeof clsObj.attendance !== 'object') clsObj.attendance = {};

      if (isDelete) {
        delete clsObj.attendance[lp.dateIso];
        if (clsObj.id) saveLessonPhotos(`${clsObj.id}_${lp.dateIso}`, []);
      } else {
        const mapNamesToIds = (names) => {
          const wanted = new Set((names || []).map(slugKey).filter(Boolean));
          return (clsObj.students || []).filter(s => s && wanted.has(slugKey(s.name))).map(s => s.id);
        };
        const prev = clsObj.attendance[lp.dateIso] || {};
        clsObj.attendance[lp.dateIso] = {
          absentIds: mapNamesToIds(lp.absent),
          noHomeworkIds: mapNamesToIds(lp.noHw),
          noLessonIds: mapNamesToIds(lp.noLesson),
          details: {
            topic: lp.topic || '',
            content: lp.content || '',
            homework: lp.homework || '',
            note: lp.note || '',
            next: lp.next || ''
          },
          photoCount: Array.isArray(photos) ? photos.length : (lp.photoCount || prev.photoCount || 0),
          updatedAt: lp.updatedAt || Date.now(),
          elearningId: lp.id
        };
        if (clsObj.id && Array.isArray(photos)) {
          saveLessonPhotos(`${clsObj.id}_${lp.dateIso}`, photos);
        }
      }
      cmState.lastModified = Date.now();
      localStorage.setItem('attendance_app_v2', JSON.stringify(cmState));

      const cmCloudUrl = localStorage.getItem('googleAppsScriptUrl');
      if (cmCloudUrl && /^https?:\/\//i.test(cmCloudUrl)) {
        fetch(cmCloudUrl, { method: 'POST', body: JSON.stringify(cmState) }).catch(() => {});
      }
    } catch (_) {}
  }

  async function autoSyncFromClassManagementLocal() {
    if (!state.teacher || !state.teacherData || state.cmAutoSyncRunning) return;
    state.cmAutoSyncRunning = true;
    try {
      let cmState = null;
      try {
        const raw = localStorage.getItem('attendance_app_v2');
        if (raw) cmState = JSON.parse(raw);
      } catch (_) {}

      // Nếu có link Đám mây CLASS MANAGEMENT trên cùng trình duyệt -> kiểm tra luôn bản mới nhất trên mây
      const cmCloudUrl = (localStorage.getItem('googleAppsScriptUrl') || '').trim();
      if (cmCloudUrl && /^https?:\/\//i.test(cmCloudUrl)) {
        try {
          const cloudData = await fetch(cmCloudUrl).then(r => r.ok ? r.json() : null);
          if (cloudData && Array.isArray(cloudData.classes)) {
            if (!cmState || (cloudData.lastModified || 0) >= (cmState.lastModified || 0)) {
              cmState = cloudData;
              try { localStorage.setItem('attendance_app_v2', JSON.stringify(cloudData)); } catch (_) {}
            }
          }
        } catch (_) {}
      }
      if (!cmState) return;

      const sessions = extractSessionsFromClassManagementData(cmState);
      if (!sessions.length) return;

      const existing = state.teacherData.lessonProgress || [];
      const byDay = {};
      existing.forEach((lp) => {
        if (lp && lp.classCode && lp.dateIso) byDay[`${lp.classCode}|${lp.dateIso}`] = lp;
      });

      // Chỉ tự động kéo các buổi còn thiếu / mới hơn thuộc lớp đang dạy, ưu tiên buổi mới nhất trước
      const toPush = sessions.filter((s) => {
        if (!s.classCode || !s.dateIso || FINISHED_TEACHING_CLASSES.has(s.classCode)) return false;
        const hit = byDay[`${s.classCode}|${s.dateIso}`];
        if (!hit) return true;
        return s.updatedAt > 0 && s.updatedAt > (hit.updatedAt || 0) + 500;
      }).sort((a, b) => b.dateIso.localeCompare(a.dateIso));
      if (!toPush.length) return;

      const total = toPush.length;
      let pushed = 0;
      let cursor = 0;
      if ($('tc-lp-count')) $('tc-lp-count').textContent = `Đang đồng bộ 0/${total}...`;

      const worker = async () => {
        while (cursor < total) {
          const idx = cursor++;
          const s = toPush[idx];
          const hit = byDay[`${s.classCode}|${s.dateIso}`];
          let photos = Array.isArray(s.photos) ? s.photos : [];
          if (!photos.length && s.oldPhotoKey) {
            photos = await loadLessonPhotosByKey(s.oldPhotoKey);
          }
          if (photos.length) {
            await saveLessonPhotos(makeLessonPhotoKey(s.classCode, s.dateIso), photos);
          }
          const photoCount = Math.max(photos.length, Number(s.photoCountHint) || 0);
          const nowTs = s.updatedAt || Date.now();
          const id = (hit && hit.id) || `lp_cm_${s.classCode}_${s.dateIso}`;
          const instructions = serializeLessonProgressInstructions({
            lessonNum: s.lessonNum, dateIso: s.dateIso, skill: s.skill, content: s.content, homework: s.homework,
            note: s.note, next: s.next, topic: s.topic,
            absent: s.absent, noHw: s.noHw, noLesson: s.noLesson, photoCount, updatedAt: nowTs
          });
          const res = await apiPost({
            action: 'save_assignment',
            key: state.teacher.key,
            id,
            classCode: s.classCode,
            level: inferClassLevel(s.classCode),
            title: s.topic,
            siteId: LESSON_LOG_SITE_ID,
            siteName: `Buổi ${s.lessonNum}${s.skill ? ` | ${s.skill}` : ''}`,
            instructions,
            dueDate: s.dateIso
          });
          if (res && res.ok) {
            pushed++;
            const pIso = s.dateIso.split('-');
            const dateMs = new Date(Number(pIso[0]), Number(pIso[1]) - 1, Number(pIso[2])).getTime();
            const savedObj = {
              id,
              classCode: s.classCode,
              level: inferClassLevel(s.classCode),
              lessonNum: s.lessonNum,
              dateIso: s.dateIso,
              dateDisplay: formatCleanDueDate(s.dateIso),
              dateMs: dateMs || nowTs,
              topic: s.topic,
              skill: s.skill,
              content: s.content,
              homework: s.homework,
              note: s.note,
              next: s.next,
              absent: s.absent,
              noHw: s.noHw,
              noLesson: s.noLesson,
              photoCount,
              updatedAt: nowTs,
              createdAt: res.createdAt || formatDisplayVnDateTime(new Date().toISOString())
            };
            const list = Array.isArray(state.teacherData.lessonProgress) ? state.teacherData.lessonProgress : [];
            state.teacherData.lessonProgress = sortLessonProgressList([savedObj].concat(list.filter(x => x.id !== id)));
            if (pushed % 3 === 0 || pushed === total) renderTeacherLessons();
            if ($('tc-lp-count') && pushed < total) $('tc-lp-count').textContent = `Đang đồng bộ ${pushed}/${total}...`;
          }
        }
      };

      await Promise.all([worker(), worker(), worker()]);
      if (pushed > 0) {
        renderTeacherLessons();
        showToast(`Đã đồng bộ đủ ${pushed}/${total} buổi học từ CLASS MANAGEMENT!`, 'success');
      }
    } catch (_) {
    } finally {
      state.cmAutoSyncRunning = false;
    }
  }

  function renderStudentLessons() {
    const list = (state.studentProfile && state.studentProfile.lessonProgress) || [];
    const stName = state.student ? state.student.studentName : '';
    const stCls = state.student ? state.student.classCode : '';
    const isRealStudentName = stName && !/^Học viên mẫu/i.test(stName);

    // 1. Khối "Tiến độ bài học mới nhất của lớp" ngay trên màn hình chính Học viên (Hồ sơ & Bài tập)
    const ovCard = $('st-overview-lessons-card');
    const ovList = $('st-overview-lessons-list');
    if (ovCard && ovList) {
      if (!list.length) {
        ovList.innerHTML = `<div class="empty-box" style="padding:16px;"><i class="fa-solid fa-book-open-reader"></i>Miss Nguyệt chưa đăng nhật ký buổi học mới cho lớp ${esc(stCls)}. Khi cô cập nhật sau buổi học, bài đăng sẽ hiện ngay tại đây!</div>`;
      } else {
        ovList.innerHTML = list.slice(0, 2).map(lp => renderLessonCardHtml(lp, false, isRealStudentName ? stName : '')).join('');
      }
    }

    // 2. Tab đầy đủ "Tiến độ bài học" của Học viên
    const wrap = $('st-lessons-list');
    if (!wrap) return;
    if ($('st-lessons-count')) $('st-lessons-count').textContent = `${list.length} buổi`;
    const sumEl = $('st-lessons-summary');
    if (sumEl) {
      if (list.length) {
        const latest = list[0];
        let myPresentText = '';
        if (isRealStudentName) {
          const mySlug = slugKey(stName);
          const absCnt = list.filter(lp => (lp.absent || []).some(n => slugKey(n) === mySlug)).length;
          myPresentText = ` • Chuyên cần của bạn: <strong>Có mặt ${list.length - absCnt}/${list.length} buổi</strong>`;
        }
        sumEl.classList.remove('hidden');
        sumEl.innerHTML = `
          <span><i class="fa-solid fa-flag-checkered"></i> Lớp ${esc(stCls)}: Đã học <strong>${list.length} buổi</strong> (Mới nhất: Buổi ${latest.lessonNum} – ${esc(latest.dateDisplay)})${myPresentText}</span>
          ${latest.next ? `<span>🌱 Buổi tới học: <strong>${esc(latest.next)}</strong></span>` : ''}
        `;
      } else {
        sumEl.classList.add('hidden');
      }
    }
    if (!list.length) {
      wrap.innerHTML = `<div class="empty-box"><i class="fa-solid fa-book-open-reader"></i>Miss Nguyệt chưa cập nhật nhật ký buổi học nào cho lớp ${esc(stCls)}. Khi cô cập nhật sau buổi học, bạn sẽ xem được ngay tại đây!</div>`;
      return;
    }
    wrap.innerHTML = list.map(lp => renderLessonCardHtml(lp, false, isRealStudentName ? stName : '')).join('');
  }

  // ---------- TEACHER HOMEWORK MANAGER ----------
  async function handleCreateHomework(evt) {
    evt.preventDefault();
    const classCode = $('hw-class-select').value;
    const siteId = $('hw-site-select').value;
    const title = ($('hw-title-input').value || '').trim();
    const instructions = ($('hw-instructions-input').value || '').trim();
    const dueDate = $('hw-due-input').value || '';

    const mod = CATALOG.find(m => m.id === siteId);
    if (!classCode || !mod || !title) {
      showToast('Vui lòng điền đầy đủ thông tin bài tập.', 'error');
      return;
    }

    const btn = $('btn-save-homework');
    btn.disabled = true;
    btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Đang giao bài...';

    try {
      const isToeicSub = !!getToeicGroup(classCode);
      const res = await apiGet({
        action: 'save_assignment',
        key: state.teacher.key,
        classCode: isToeicSub ? 'TOEIC' : classCode,
        level: classCode === 'ALL_TOEIC' ? 'TOEIC' : (classCode === 'ALL_B2' ? 'B2' : (classCode === 'ALL_B1' ? 'B1' : (classCode === 'ALL' ? 'BOTH' : inferClassLevel(classCode)))),
        title,
        siteId: mod.id,
        siteName: mod.siteName,
        instructions: isToeicSub ? `[[${classCode}]] ${instructions}`.trim() : instructions,
        dueDate
      });
      if (res && res.ok) {
        showToast('Đã giao bài tập thành công!', 'success');
        $('hw-title-input').value = '';
        $('hw-instructions-input').value = '';
        await loadTeacherDashboardData();
      } else {
        showToast((res && res.error) || 'Chưa giao được bài (kiểm tra Apps Script v4.0).', 'error');
      }
    } catch (err) {
      showToast('Lỗi kết nối: ' + err.message, 'error');
    } finally {
      btn.disabled = false;
      btn.innerHTML = '<i class="fa-solid fa-paper-plane"></i> Giao Bài Tập Ngay';
    }
  }

  function renderTeacherHomeworks() {
    const assigns = (state.teacherData && state.teacherData.assignments) || [];
    const archived = (state.teacherData && state.teacherData.archivedAssignments) || mergeHomeworkArchiveLists([], readLocalHomeworkArchive());
    const view = state.tcHwView === 'archived' ? 'archived' : 'active';
    $('tc-hw-count').textContent = `${assigns.length} bài đang mở`;
    if ($('tc-hw-active-badge')) $('tc-hw-active-badge').textContent = String(assigns.length);
    if ($('tc-hw-archive-badge')) $('tc-hw-archive-badge').textContent = String(archived.length);
    document.querySelectorAll('#tc-hw-view-tabs [data-hw-view]').forEach((b) => {
      b.classList.toggle('active', b.getAttribute('data-hw-view') === view);
    });
    updateTeacherSyncBadge();
    const wrap = $('tc-homework-list');

    // Ghi nhớ các thẻ <details> đang mở để tự động làm mới không làm thu gọn danh sách cô đang xem
    const openDetailsIds = new Set();
    wrap.querySelectorAll('details[data-hw-details][open]').forEach((el) => {
      openDetailsIds.add(el.getAttribute('data-hw-details'));
    });

    const list = view === 'archived' ? archived : assigns;
    if (!list.length) {
      wrap.innerHTML = view === 'archived'
        ? `<div class="empty-box"><i class="fa-solid fa-box-archive"></i>Chưa có bài tập nào trong Kho lưu trữ. Khi cô bấm <strong>Lưu trữ</strong> ở một bài tập đã giao, toàn bộ kết quả ai đã làm / chưa làm sẽ được bảo lưu tại đây để cô tra cứu lại bất cứ lúc nào!</div>`
        : `<div class="empty-box"><i class="fa-solid fa-clipboard-list"></i>Chưa có bài tập nào đang giao. Cô hãy tạo bài tập đầu tiên ở cột bên trái nhé!</div>`;
      return;
    }

    const renderStudentChips = (a, isOpen) => {
      const dList = a.doneList || [];
      const iList = a.inProgressList || [];
      const pList = a.pendingList || [];
      return `
        <details data-hw-details="${esc(a.id)}" style="margin-top:10px;"${isOpen}>
          <summary style="cursor:pointer; font-size:0.82rem; font-weight:700; color:var(--indigo);">
            Xem chi tiết ai đã làm / chưa làm
          </summary>
          ${dList.length ? `<div style="margin-top:8px; font-size:0.78rem; font-weight:700; color:#065f46;">✅ Đã hoàn thành (${a.doneCount}):</div>
            <div class="tc-hw-student-chips">${dList.map(x => `<span class="st-chip done">${esc(x.studentName)}${x.minutes > 0 ? ` (${x.minutes}p)` : (String(x.studentName || '').startsWith('+') ? '' : ' (Đã nộp)')}</span>`).join('')}</div>` : ''}
          ${iList.length ? `<div style="margin-top:8px; font-size:0.78rem; font-weight:700; color:#92400e;">⏳ Đang làm (${a.inProgressCount}):</div>
            <div class="tc-hw-student-chips">${iList.map(x => {
              const meta = [];
              if (x.requiredCount > 1) meta.push(`${x.submissionsCount || 0}/${x.requiredCount} bài`);
              if (x.minutes > 0) meta.push(`${x.minutes}p`);
              return `<span class="st-chip in_progress">${esc(x.studentName)}${meta.length ? ` (${meta.join(' • ')})` : ''}</span>`;
            }).join('')}</div>` : ''}
          ${pList.length ? `<div style="margin-top:8px; font-size:0.78rem; font-weight:700; color:#9f1239;">🔴 Chưa làm (${a.pendingCount}):</div>
            <div class="tc-hw-student-chips">${pList.map(x => `<span class="st-chip pending">${esc(x.studentName)}</span>`).join('')}</div>` : ''}
        </details>
      `;
    };

    wrap.innerHTML = list.map((a) => {
      const pct = a.totalTargets ? Math.round((a.doneCount / a.totalTargets) * 100) : 0;
      const clsLabel = a.classCode === 'ALL' ? 'Tất cả lớp' : (a.classCode === 'ALL_B1' ? 'Tất cả B1' : (a.classCode === 'ALL_B2' ? 'Tất cả B2' : (a.classCode === 'ALL_TOEIC' ? 'Tất cả TOEIC' : formatDisplayClassLabel(a.classCode))));
      const isOpen = openDetailsIds.has(a.id) ? ' open' : '';
      const isArch = view === 'archived';
      return `
        <div class="tc-hw-item${isArch ? ' is-archived' : ''}">
          <div class="hw-card-top">
            <div>
              <div class="hw-title">${esc(a.title)}</div>
              <div style="display:flex; gap:6px; flex-wrap:wrap; margin-top:4px;">
                <span class="lvl-tag ${a.level === 'TOEIC' ? 'TOEIC' : (a.level === 'B2' ? 'B2' : (a.level === 'B1' ? 'B1' : 'BOTH'))}">${esc(clsLabel)}</span>
                <span class="hw-site-tag">${esc(getDisplaySiteTitle(a.siteId, a.siteName))}</span>
                ${a.dueDate ? `<span class="hw-ribbon">Hạn: ${esc(a.dueDate)}</span>` : ''}
                ${isArch && a.archivedAt ? `<span class="hw-archived-ribbon"><i class="fa-solid fa-box-archive"></i> Lưu trữ: ${esc(a.archivedAt)}</span>` : ''}
              </div>
            </div>
            <div style="display:flex; gap:6px; flex-wrap:wrap;">
              <button type="button" class="btn btn-soft btn-xs" data-copy-hw="${esc(a.id)}" title="Copy báo cáo gửi Zalo">
                <i class="fa-solid fa-copy"></i> Zalo
              </button>
              ${isArch ? `
                <button type="button" class="btn btn-soft btn-xs" data-reopen-hw="${esc(a.id)}" title="Mở lại bài tập này cho học viên làm tiếp">
                  <i class="fa-solid fa-rotate-left"></i> Mở lại
                </button>
                <button type="button" class="btn btn-outline-danger btn-xs" data-purge-hw="${esc(a.id)}" title="Xóa vĩnh viễn khỏi Kho lưu trữ">
                  <i class="fa-solid fa-trash"></i>
                </button>
              ` : `
                <button type="button" class="btn btn-soft btn-xs" data-archive-hw="${esc(a.id)}" title="Đóng bài tập khỏi trang học viên và lưu toàn bộ kết quả vào Kho lưu trữ" style="color:#92400e; background:#fef3c7; border-color:#fde68a;">
                  <i class="fa-solid fa-box-archive"></i> Lưu trữ
                </button>
              `}
            </div>
          </div>

          ${a.instructions ? `<p class="hw-desc" style="margin-top:8px;">${esc(a.instructions)}</p>` : ''}

          <div class="tc-hw-progress-bar"><div class="tc-hw-progress-fill" style="width:${pct}%;"></div></div>
          <div style="display:flex; justify-content:space-between; font-size:0.8rem; font-weight:700; color:var(--text-sub);">
            <span>✅ Đã xong: ${a.doneCount}/${a.totalTargets} (${pct}%)</span>
            <span>⏳ Đang làm: ${a.inProgressCount} • 🔴 Chưa làm: ${a.pendingCount}</span>
          </div>

          ${renderStudentChips(a, isOpen)}
        </div>
      `;
    }).join('');

    // Lưu trữ bài tập (chụp snapshot đầy đủ lên Google Sheet + localStorage rồi mới đóng bài tập đang mở)
    wrap.querySelectorAll('[data-archive-hw]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const id = btn.getAttribute('data-archive-hw');
        const a = assigns.find(x => x.id === id);
        if (!a) return;
        if (!confirm(`Lưu trữ bài tập "${a.title}"?\n\n• Bài tập sẽ đóng khỏi màn hình học viên.\n• Toàn bộ kết quả (${a.doneCount}/${a.totalTargets} đã xong, danh sách ai đã làm / chưa làm) sẽ được lưu an toàn trong Kho lưu trữ để cô tra cứu lại khi cần.`)) return;

        btn.disabled = true;
        btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Đang lưu...';
        try {
          const nowStr = formatDisplayVnDateTime(new Date().toISOString());
          const archId = 'hwa_' + Date.now() + '_' + Math.floor(Math.random() * 1000);
          const snap = {
            id: archId,
            origId: a.id,
            classCode: a.classCode,
            level: a.level,
            title: a.title,
            siteId: a.siteId,
            siteName: a.siteName,
            instructions: a.instructions || '',
            dueDate: a.dueDate || '',
            archivedAt: nowStr,
            archivedMs: Date.now(),
            doneCount: a.doneCount || 0,
            inProgressCount: a.inProgressCount || 0,
            pendingCount: a.pendingCount || 0,
            totalTargets: a.totalTargets || 0,
            doneList: (a.doneList || []).map(x => ({ studentName: x.studentName, minutes: x.minutes || 0, submissionsCount: x.submissionsCount || 0, requiredCount: x.requiredCount || 0 })),
            inProgressList: (a.inProgressList || []).map(x => ({ studentName: x.studentName, minutes: x.minutes || 0, submissionsCount: x.submissionsCount || 0, requiredCount: x.requiredCount || 0 })),
            pendingList: (a.pendingList || []).map(x => ({ studentName: x.studentName, minutes: 0, submissionsCount: 0 }))
          };

          // 1. Lưu bản sao lưu cục bộ đầy đủ (không cắt ngắn)
          const localArch = mergeHomeworkArchiveLists([snap], readLocalHomeworkArchive());
          saveLocalHomeworkArchive(localArch);

          // 2. Đồng bộ snapshot lên Google Sheet (siteId = '__HW_ARCHIVE__') để xem trên mọi máy
          await apiPost({
            action: 'save_assignment',
            key: state.teacher.key,
            id: archId,
            classCode: a.classCode,
            level: a.level || inferClassLevel(a.classCode),
            title: a.title,
            siteId: HW_ARCHIVE_SITE_ID,
            siteName: getDisplaySiteTitle(a.siteId, a.siteName),
            instructions: serializeHomeworkArchiveInstructions(snap),
            dueDate: a.dueDate || ''
          });

          // 3. Đóng bài tập đang mở khỏi danh sách học viên (đặt permanent=1 vì bản snapshot đầy đủ đã lưu riêng ở __HW_ARCHIVE__)
          const res = await apiGet({ action: 'delete_assignment', key: state.teacher.key, id: a.id, permanent: '1' });
          if (res && res.ok) {
            if (state.teacherData) {
              state.teacherData.assignments = (state.teacherData.assignments || []).filter(x => x.id !== a.id);
              state.teacherData.archivedAssignments = mergeHomeworkArchiveLists([snap], state.teacherData.archivedAssignments || localArch);
            }
            renderTeacherHomeworks();
            renderTeacherNav();
            showToast(`Đã lưu trữ "${a.title}"! Xem lại bất cứ lúc nào trong Kho lưu trữ.`, 'success');
            loadTeacherDashboardData({ silent: true });
          } else {
            showToast((res && res.error) || 'Không đóng được bài tập đang mở.', 'error');
          }
        } catch (err) {
          showToast('Lỗi khi lưu trữ bài tập: ' + err.message, 'error');
        } finally {
          btn.disabled = false;
          btn.innerHTML = '<i class="fa-solid fa-box-archive"></i> Lưu trữ';
        }
      });
    });

    // Mở lại bài tập từ Kho lưu trữ
    wrap.querySelectorAll('[data-reopen-hw]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const a = archived.find(x => x.id === btn.getAttribute('data-reopen-hw'));
        if (!a) return;
        if (!confirm(`Mở lại bài tập "${a.title}" cho lớp ${a.classCode}?`)) return;
        btn.disabled = true;
        try {
          const mod = CATALOG.find(m => m.id === a.siteId || normalizeSiteToken(m.siteName) === normalizeSiteToken(a.siteName));
          const res = await apiPost({
            action: 'save_assignment',
            key: state.teacher.key,
            classCode: a.classCode,
            level: a.level || inferClassLevel(a.classCode),
            title: a.title,
            siteId: (mod && mod.id) || a.siteId || 'general',
            siteName: (mod && mod.siteName) || a.siteName || '',
            instructions: a.instructions || '',
            dueDate: a.dueDate || ''
          });
          if (res && res.ok) {
            state.tcHwView = 'active';
            showToast(`Đã mở lại bài tập "${a.title}"!`, 'success');
            loadTeacherDashboardData();
          } else {
            showToast((res && res.error) || 'Không mở lại được bài tập.', 'error');
          }
        } finally {
          btn.disabled = false;
        }
      });
    });

    // Xóa vĩnh viễn một mục khỏi Kho lưu trữ
    wrap.querySelectorAll('[data-purge-hw]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const id = btn.getAttribute('data-purge-hw');
        if (!confirm('Xóa vĩnh viễn bản ghi này khỏi Kho lưu trữ? (Không thể hoàn tác trừ khi cô có file Sao lưu JSON)')) return;
        const localNext = readLocalHomeworkArchive().filter(x => x.id !== id);
        saveLocalHomeworkArchive(localNext);
        await apiGet({ action: 'delete_assignment', key: state.teacher.key, id, permanent: '1' }).catch(() => {});
        if (state.teacherData && Array.isArray(state.teacherData.archivedAssignments)) {
          state.teacherData.archivedAssignments = state.teacherData.archivedAssignments.filter(x => x.id !== id);
        }
        renderTeacherHomeworks();
        showToast('Đã xóa khỏi Kho lưu trữ.', 'success');
      });
    });

    wrap.querySelectorAll('[data-copy-hw]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const a = list.find(x => x.id === btn.getAttribute('data-copy-hw'));
        if (!a) return;
        const pList = a.pendingList || [];
        let msg = view === 'archived'
          ? `📦 TỔNG KẾT BÀI TẬP (LƯU TRỮ) – ${formatDisplayClassLabel(a.classCode)}\n`
          : `📌 NHẮC BÀI TẬP – ${formatDisplayClassLabel(a.classCode)}\n`;
        msg += `📚 Bài tập: ${a.title}\n`;
        if (a.instructions) msg += `📝 Yêu cầu: ${a.instructions}\n`;
        if (a.dueDate) msg += `⏰ Hạn nộp: ${a.dueDate}\n`;
        if (view === 'archived' && a.archivedAt) msg += `🗂️ Chốt lúc: ${a.archivedAt}\n`;
        msg += `✅ Đã hoàn thành: ${a.doneCount}/${a.totalTargets} bạn.\n`;
        if (pList.length) {
          msg += `⚠️ Các bạn chưa làm (${a.pendingCount}): ${pList.map(x => x.studentName).join(', ')}\n`;
        }
        if (view !== 'archived') msg += `👉 Vào làm ngay tại E-Learning Profile: ${CFG.PORTAL_URL}`;
        navigator.clipboard.writeText(msg)
          .then(() => showToast('Đã copy tin báo bài tập Zalo!', 'success'))
          .catch(() => openModal('Tin báo bài Zalo', '', `<textarea class="form-control" rows="10">${esc(msg)}</textarea>`));
      });
    });
  }

  function exportHomeworkBackupJson() {
    const active = (state.teacherData && state.teacherData.assignments) || [];
    const archived = (state.teacherData && state.teacherData.archivedAssignments) || mergeHomeworkArchiveLists([], readLocalHomeworkArchive());
    const payload = {
      format: 'elearning_homework_backup_v1',
      exportedAt: new Date().toISOString(),
      activeCount: active.length,
      archivedCount: archived.length,
      activeAssignments: active.map(a => ({
        id: a.id, classCode: a.classCode, level: a.level, title: a.title,
        siteId: a.siteId, siteName: a.siteName, instructions: a.instructions, dueDate: a.dueDate,
        doneCount: a.doneCount, inProgressCount: a.inProgressCount, pendingCount: a.pendingCount, totalTargets: a.totalTargets,
        doneList: a.doneList || [], inProgressList: a.inProgressList || [], pendingList: a.pendingList || []
      })),
      archivedAssignments: archived
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `SaoLuu_BaiTap_${getTodayIsoLocal()}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    showToast(`Đã tải bản sao lưu ${active.length} bài đang mở + ${archived.length} bài lưu trữ!`, 'success');
  }

  async function importHomeworkBackupJson(file) {
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      const imported = [];
      if (Array.isArray(parsed.archivedAssignments)) imported.push(...parsed.archivedAssignments);
      if (Array.isArray(parsed.activeAssignments)) {
        parsed.activeAssignments.forEach((a) => {
          imported.push(Object.assign({}, a, {
            id: a.id && String(a.id).startsWith('hwa_') ? a.id : ('hwa_imp_' + (a.id || Date.now())),
            archivedAt: a.archivedAt || formatDisplayVnDateTime(parsed.exportedAt || new Date().toISOString()),
            archivedMs: a.archivedMs || Date.now()
          }));
        });
      }
      if (!imported.length) {
        showToast('File JSON không chứa dữ liệu bài tập hợp lệ.', 'error');
        return;
      }
      const merged = mergeHomeworkArchiveLists(imported, readLocalHomeworkArchive());
      saveLocalHomeworkArchive(merged);
      if (state.teacherData) {
        state.teacherData.archivedAssignments = mergeHomeworkArchiveLists(state.teacherData.archivedAssignments || [], merged);
      }
      state.tcHwView = 'archived';
      renderTeacherHomeworks();
      showToast(`Đã nạp ${imported.length} bài tập từ file sao lưu vào Kho lưu trữ!`, 'success');
    } catch (err) {
      showToast('Không đọc được file JSON: ' + err.message, 'error');
    }
  }

  function exportHomeworkReportCsv() {
    const active = (state.teacherData && state.teacherData.assignments) || [];
    const archived = (state.teacherData && state.teacherData.archivedAssignments) || mergeHomeworkArchiveLists([], readLocalHomeworkArchive());
    const all = [
      ...active.map(a => Object.assign({ _status: 'Đang mở', _archivedAt: '' }, a)),
      ...archived.map(a => Object.assign({ _status: 'Đã lưu trữ', _archivedAt: a.archivedAt || '' }, a))
    ];
    if (!all.length) {
      showToast('Chưa có bài tập nào để xuất.', 'error');
      return;
    }
    const cell = (v) => '"' + String(v == null ? '' : v).replace(/"/g, '""') + '"';
    const header = ['Trạng thái', 'Lớp', 'Bài tập', 'Web kỹ năng', 'Hạn nộp', 'Thời điểm lưu trữ', 'Đã xong', 'Đang làm', 'Chưa làm', 'Tổng sĩ số', 'Danh sách đã làm', 'Danh sách chưa làm'];
    const lines = [header.map(cell).join(',')];
    all.forEach((a) => {
      lines.push([
        a._status, a.classCode, a.title, getDisplaySiteTitle(a.siteId, a.siteName), a.dueDate || '', a._archivedAt,
        a.doneCount || 0, a.inProgressCount || 0, a.pendingCount || 0, a.totalTargets || 0,
        (a.doneList || []).map(x => `${x.studentName}${x.minutes > 0 ? ` (${x.minutes}p)` : ''}`).join('; '),
        (a.pendingList || []).map(x => x.studentName).join('; ')
      ].map(cell).join(','));
    });
    const blob = new Blob(['\uFEFF' + lines.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `BaoCao_BaiTap_${getTodayIsoLocal()}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    showToast(`Đã xuất báo cáo ${all.length} bài tập ra Excel/CSV!`, 'success');
  }

  // ---------- TEACHER SUBMISSIONS INBOX ----------
  function renderTeacherSubmissions() {
    const all = (state.teacherData && state.teacherData.submissions) || [];
    const q = stripTones(state.tcSubSearch);
    const filtered = all.filter((s) => {
      if (state.tcSubClass !== 'ALL' && s.classCode !== state.tcSubClass) return false;
      if (state.tcSubSkill !== 'ALL' && !String(s.skill || '').toUpperCase().includes(state.tcSubSkill)) return false;
      if (q) {
        const hay = stripTones(`${s.studentName} ${s.classCode} ${s.siteName} ${s.topic} ${s.result}`);
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    const wrap = $('tc-submissions-list');
    if (!filtered.length) {
      wrap.innerHTML = `<div class="empty-box"><i class="fa-regular fa-folder-open"></i>Chưa có bài nộp nào khớp bộ lọc.</div>`;
      return;
    }
    wrap.innerHTML = filtered.slice(0, 80).map(s => renderSubmissionCardHtml(s, true)).join('');
    bindSubmissionModalTriggers(wrap);
  }

  // ---------- TEACHER CLASS PASSWORDS MANAGER ----------
  function renderTeacherClassPasswords() {
    const list = (state.teacherData && state.teacherData.classPasswords) || [];
    const tbody = $('tc-class-passwords-tbody');
    if (!tbody) return;

    if (!list.length) {
      tbody.innerHTML = `<tr><td colspan="6" style="text-align:center; padding:24px; color:var(--text-muted);">Chưa có dữ liệu mật khẩu lớp (hãy đảm bảo Apps Script đã Deploy phiên bản mới nhất).</td></tr>`;
      return;
    }

    tbody.innerHTML = list.map((c) => {
      const pwInputId = 'clspw-' + c.classCode.replace(/[^a-zA-Z0-9]/g, '');
      const lvlSelectId = 'clslvl-' + c.classCode.replace(/[^a-zA-Z0-9]/g, '');
      const isActive = c.status === 'ACTIVE';
      const autoLockCfg = CLASS_AUTO_LOCK_AFTER[String(c.classCode || '').toUpperCase().trim()] || null;
      const isAutoExpired = !!(autoLockCfg && Date.now() >= new Date(autoLockCfg.lockAtIso).getTime());
      const effectiveActive = isActive && !isAutoExpired;
      const levelMods = CATALOG.filter(m => canStudentAccess(m, c.level));
      const allowedSet = parseAllowedSitesSet(c.allowedSites);
      const openCount = allowedSet === null
        ? levelMods.length
        : levelMods.filter(m => allowedSet.has(m.id)).length;
      const permBadgeCls = openCount === levelMods.length ? 'done' : (openCount === 0 ? 'pending' : 'in_progress');
      return `
        <tr>
          <td>
            <strong>${esc(c.classCode)}</strong>
            ${c.note ? `<div style="font-size:0.72rem; color:var(--text-muted);">${esc(c.note)}</div>` : ''}
            ${autoLockCfg ? `<div style="font-size:0.72rem; margin-top:2px; font-weight:700; color:${isAutoExpired ? '#b91c1c' : '#b45309'};">${isAutoExpired ? `🔒 Đã tự khóa (hết hạn ${autoLockCfg.displayUntil})` : `⏰ Mở đến hết ${autoLockCfg.displayUntil}`}</div>` : ''}
          </td>
          <td>
            <select id="${lvlSelectId}" class="form-control sm" style="min-width:86px;">
              <option value="B1" ${c.level === 'B1' ? 'selected' : ''}>B1</option>
              <option value="B2" ${c.level === 'B2' ? 'selected' : ''}>B2</option>
              <option value="TOEIC" ${c.level === 'TOEIC' ? 'selected' : ''}>TOEIC</option>
            </select>
          </td>
          <td>
            <span class="status-badge ${effectiveActive ? 'done' : 'pending'}">
              ${effectiveActive ? '🟢 Đang mở' : '🔒 Đã khóa'}
            </span>
          </td>
          <td>
            <div class="email-edit-row">
              <input type="text" id="${pwInputId}" class="form-control sm" value="${esc(c.password)}" placeholder="Mật khẩu lớp..." />
              <button type="button" class="btn btn-primary btn-xs" data-save-clspw="${esc(c.classCode)}" data-pw-id="${pwInputId}" data-lvl-id="${lvlSelectId}" data-status="${esc(c.status)}" data-note="${esc(c.note || '')}">
                Đổi MK
              </button>
            </div>
          </td>
          <td style="white-space:nowrap;">
            <div style="display:flex; align-items:center; gap:7px; flex-wrap:wrap;">
              <span class="status-badge ${permBadgeCls}">
                ${openCount === levelMods.length ? '🔓' : '🔐'} ${openCount}/${levelMods.length} web
              </span>
              <button type="button" class="btn btn-soft btn-xs" data-edit-sites="${esc(c.classCode)}">
                <i class="fa-solid fa-sliders"></i> Chọn web mở
              </button>
            </div>
          </td>
          <td style="white-space:nowrap;">
            <div style="display:flex; gap:6px;">
              <button type="button" class="btn btn-soft btn-xs" data-copy-clspw="${esc(c.classCode)}" title="Copy hướng dẫn + mật khẩu gửi nhóm Zalo lớp">
                <i class="fa-solid fa-copy"></i> Zalo
              </button>
              <button type="button" class="btn ${isActive ? 'btn-outline-danger' : 'btn-emerald'} btn-xs" data-toggle-cls="${esc(c.classCode)}" data-pw-id="${pwInputId}" data-lvl-id="${lvlSelectId}" data-next-status="${isActive ? 'LOCKED' : 'ACTIVE'}" data-note="${esc(c.note || '')}">
                ${isActive ? 'Khóa lớp' : 'Mở lớp'}
              </button>
            </div>
          </td>
        </tr>
      `;
    }).join('');

    tbody.querySelectorAll('[data-edit-sites]').forEach((btn) => {
      btn.addEventListener('click', () => openClassSitesModal(btn.getAttribute('data-edit-sites')));
    });

    tbody.querySelectorAll('[data-save-clspw]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const cls = btn.getAttribute('data-save-clspw');
        const pw = ($(btn.getAttribute('data-pw-id')).value || '').trim();
        const lvl = $(btn.getAttribute('data-lvl-id')).value;
        const st = btn.getAttribute('data-status');
        const note = btn.getAttribute('data-note');
        await saveClassPasswordApi(cls, lvl, pw, st, note);
      });
    });

    tbody.querySelectorAll('[data-toggle-cls]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const cls = btn.getAttribute('data-toggle-cls');
        const pw = ($(btn.getAttribute('data-pw-id')).value || '').trim();
        const lvl = $(btn.getAttribute('data-lvl-id')).value;
        const nextStatus = btn.getAttribute('data-next-status');
        const note = btn.getAttribute('data-note');
        await saveClassPasswordApi(cls, lvl, pw, nextStatus, note);
      });
    });

    tbody.querySelectorAll('[data-copy-clspw]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const cls = btn.getAttribute('data-copy-clspw');
        const item = list.find(x => x.classCode === cls);
        if (!item) return;
        const courseLabel = item.level === 'TOEIC' ? 'Khóa TOEIC' : `Khóa VSTEP ${item.level}`;
        const msg =
          `🎓 THÔNG TIN ĐĂNG NHẬP E-LEARNING PROFILE – LỚP ${item.classCode} (${courseLabel.toUpperCase()})\n` +
          `🌐 Link học tập: ${CFG.PORTAL_URL}\n` +
          `📘 Chọn khóa: ${courseLabel}\n` +
          `🏫 Mã lớp: ${item.classCode}\n` +
          `🔑 Mật khẩu lớp: ${item.password}\n` +
          `📧 Nhập đúng Họ tên & Email cá nhân của em (lần đầu nhập để kích hoạt hồ sơ riêng).\n` +
          `👉 Tuyệt đối không chia sẻ mật khẩu lớp ra ngoài nhé các em! ❤️ Miss Nguyệt`;
        navigator.clipboard.writeText(msg)
          .then(() => showToast(`Đã copy thông tin đăng nhập lớp ${item.classCode} để dán Zalo!`, 'success'))
          .catch(() => openModal('Thông tin đăng nhập lớp ' + item.classCode, '', `<textarea class="form-control" rows="9">${esc(msg)}</textarea>`));
      });
    });
  }

  function openClassSitesModal(classCode) {
    const list = (state.teacherData && state.teacherData.classPasswords) || [];
    const cls = list.find(c => c.classCode === classCode);
    if (!cls) return;

    const lvl = cls.level || inferClassLevel(classCode);
    const levelMods = CATALOG.filter(m => canStudentAccess(m, lvl));
    const currentSet = parseAllowedSitesSet(cls.allowedSites);
    const isChecked = (modId) => currentSet === null ? true : currentSet.has(modId);

    const groupsHtml = SKILL_GROUPS.filter(g => g.id !== 'all').map((g) => {
      const mods = levelMods.filter(m => m.skill === g.id);
      if (!mods.length) return '';
      return `
        <div class="site-perm-group">
          <div class="site-perm-group-title"><i class="${g.icon}" style="color:${g.color};"></i> ${esc(g.label)} (${mods.length})</div>
          <div class="site-perm-grid">
            ${mods.map((m) => {
              const checked = isChecked(m.id);
              const hasSub = !!SUB_UNLOCK_SCHEMAS[m.id];
              return `
                <label class="site-perm-item ${checked ? 'checked' : ''}">
                  <input type="checkbox" class="cls-site-chk" value="${esc(m.id)}" ${checked ? 'checked' : ''} />
                  <div style="flex:1; min-width:0;">
                    <strong>${esc(m.title)}</strong>
                    <span>${m.level === 'BOTH' ? 'B1 - B2' : 'Khóa ' + m.level}</span>
                    ${hasSub ? `<button type="button" class="btn btn-soft btn-xs sub-unlock-jump" data-sub-unlock="${esc(m.id)}" style="margin-top:6px;"><i class="fa-solid fa-unlock-keyhole"></i> Mở từng bài / Part</button>` : ''}
                  </div>
                </label>
              `;
            }).join('')}
          </div>
        </div>
      `;
    }).join('');

    openModal(
      `🔐 Chọn Web được mở – Lớp ${classCode} (Khóa ${lvl})`,
      'Chỉ những trang cô tick xanh mới mở cho học viên lớp này; các trang bỏ tick sẽ hiện ổ khóa 🔒 và không bấm được.',
      `
        <div class="site-perm-toolbar">
          <div style="display:flex; gap:8px; flex-wrap:wrap;">
            <button type="button" class="btn btn-emerald btn-xs" id="perm-check-all"><i class="fa-solid fa-check-double"></i> Mở tất cả (${levelMods.length})</button>
            <button type="button" class="btn btn-outline-danger btn-xs" id="perm-uncheck-all"><i class="fa-solid fa-lock"></i> Khóa tất cả</button>
            <button type="button" class="btn btn-soft btn-xs" id="perm-preset-starter"><i class="fa-solid fa-seedling"></i> Chỉ mở Nhập môn + Part 1 + Nền tảng</button>
          </div>
          <span id="perm-selected-counter" class="count-pill"></span>
        </div>
        <div id="perm-groups-wrap">${groupsHtml}</div>
        <div style="display:flex; justify-content:flex-end; gap:10px; padding-top:12px; border-top:1px solid var(--border);">
          <button type="button" class="btn btn-ghost" id="perm-cancel-btn">Đóng</button>
          <button type="button" class="btn btn-primary" id="perm-save-btn">
            <i class="fa-solid fa-floppy-disk"></i> Lưu Quyền Mở Web Cho Lớp ${esc(classCode)}
          </button>
        </div>
      `
    );

    const updateCounter = () => {
      const chks = Array.from(document.querySelectorAll('.cls-site-chk'));
      const checkedCount = chks.filter(c => c.checked).length;
      chks.forEach(c => c.closest('.site-perm-item').classList.toggle('checked', c.checked));
      const el = $('perm-selected-counter');
      if (el) el.textContent = `Đang chọn mở: ${checkedCount}/${chks.length} web`;
    };
    updateCounter();

    document.querySelectorAll('.cls-site-chk').forEach(c => c.addEventListener('change', updateCounter));
    document.querySelectorAll('[data-sub-unlock]').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        openSubItemUnlockModal(classCode, btn.getAttribute('data-sub-unlock'));
      });
    });

    $('perm-check-all').addEventListener('click', () => {
      document.querySelectorAll('.cls-site-chk').forEach(c => { c.checked = true; });
      updateCounter();
    });
    $('perm-uncheck-all').addEventListener('click', () => {
      document.querySelectorAll('.cls-site-chk').forEach(c => { c.checked = false; });
      updateCounter();
    });
    $('perm-preset-starter').addEventListener('click', () => {
      const starterIds = new Set([
        'gettingtoknoweachother', 'vstepspeakingpart1b1', 'vstepspeakingpart1b2',
        'vstepbasicwriting', 'sentencewritingpractice', 'pronunciation', 'luyennghechongdiec'
      ]);
      document.querySelectorAll('.cls-site-chk').forEach(c => { c.checked = starterIds.has(c.value); });
      updateCounter();
    });
    $('perm-cancel-btn').addEventListener('click', closeModal);

    $('perm-save-btn').addEventListener('click', async () => {
      const chks = Array.from(document.querySelectorAll('.cls-site-chk'));
      const checkedIds = chks.filter(c => c.checked).map(c => c.value);
      const allowedVal = checkedIds.length === chks.length
        ? 'ALL'
        : (checkedIds.length === 0 ? 'NONE' : checkedIds.join(','));

      const btn = $('perm-save-btn');
      btn.disabled = true;
      btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Đang lưu...';
      try {
        const res = await apiGet({
          action: 'save_class_sites',
          key: state.teacher.key,
          classCode,
          allowedSites: allowedVal
        });
        if (res && res.ok) {
          // Cập nhật ngay state cục bộ phòng trường hợp loadTeacherDashboardData bị bỏ qua khi đang đồng bộ nền
          cls.allowedSites = res.allowedSites || allowedVal;
          if (res.updatedAt) cls.updatedAt = res.updatedAt;
          renderTeacherClassPasswords();
          showToast(`Đã lưu quyền mở ${checkedIds.length}/${chks.length} web cho lớp ${classCode}!`, 'success');
          closeModal();
          await loadTeacherDashboardData();
        } else {
          showToast((res && res.error) || 'Chưa lưu được (cô nhớ cập nhật Apps Script bản mới nhất nhé!).', 'error');
        }
      } catch (err) {
        showToast('Lỗi kết nối: ' + err.message, 'error');
      } finally {
        btn.disabled = false;
        btn.innerHTML = `<i class="fa-solid fa-floppy-disk"></i> Lưu Quyền Mở Web Cho Lớp ${esc(classCode)}`;
      }
    });
  }

  function openSubItemUnlockModal(classCode, siteId) {
    const cls = String(classCode || '').toUpperCase().trim();
    const isToeicGrp = !!getToeicGroup(cls);
    const sheetCls = isToeicGrp ? 'TOEIC' : cls;
    const lvl = inferClassLevel(cls);
    const availableIds = Object.keys(SUB_UNLOCK_SCHEMAS).filter((sid) => {
      const m = CATALOG.find(x => x.id === sid);
      return !m || canStudentAccess(m, lvl);
    });
    const activeSiteId = (siteId && SUB_UNLOCK_SCHEMAS[siteId] && availableIds.includes(siteId))
      ? siteId
      : (availableIds[0] || Object.keys(SUB_UNLOCK_SCHEMAS)[0]);
    const schema = SUB_UNLOCK_SCHEMAS[activeSiteId];
    if (!cls || !schema) {
      showToast(`Chưa có trang web hỗ trợ mở từng bài cho khóa ${lvl}.`, 'info');
      return;
    }
    const targetCls = (isToeicGrp && schema.perToeicGroup) ? cls : sheetCls;
    const displayCls = formatDisplayClassLabel(targetCls);
    const cfg = getSubUnlockCfg(targetCls, activeSiteId);

    const pickerHtml = `
      <div class="sub-ul-picker-bar">
        <div class="sub-ul-picker-field">
          <label for="sub-ul-site-pick"><i class="fa-solid fa-globe"></i> Chọn trang web cần mở bài</label>
          <select id="sub-ul-site-pick" class="form-control sm">
            ${availableIds.map(sid => `<option value="${esc(sid)}" ${sid === activeSiteId ? 'selected' : ''}>${esc(SUB_UNLOCK_SCHEMAS[sid].siteTitle)}</option>`).join('')}
          </select>
        </div>
        <button type="button" class="btn btn-soft btn-xs" id="sub-ul-open-whole-sites" title="Bật/tắt cả trang web cho lớp này">
          <i class="fa-solid fa-sliders"></i> Khóa/Mở cả web
        </button>
      </div>
    `;

    const sectionsHtml = schema.sections.map((sec) => {
      if (sec.type === 'bool') {
        const on = !!cfg[sec.key];
        return `
          <div class="sub-ul-row">
            <span class="sub-ul-label">${esc(sec.label)}</span>
            <button type="button" class="sub-ul-toggle ${on ? 'is-on' : ''}" data-ul-bool="${esc(sec.key)}">
              ${on ? '🔓 Đang mở' : '🔒 Đang khóa'}
            </button>
          </div>
        `;
      }
      if (sec.type === 'level') {
        const curLvl = Number(cfg[sec.key]);
        const opts = sec.options.map((o) =>
          `<button type="button" class="sub-ul-chip ${curLvl === o.val ? 'is-on is-selected' : (curLvl > o.val && o.val > 0 ? 'is-on' : '')}" data-ul-level="${esc(sec.key)}:${o.val}">${esc(o.text)}</button>`
        ).join('');
        return `
          <div class="sub-ul-block">
            <div class="sub-ul-head">
              <span class="sub-ul-label">${esc(sec.label)}</span>
              <span class="sub-ul-qlabel">Bấm vào mốc cuối cùng muốn mở (mọi mục trước đó tự mở theo)</span>
            </div>
            <div class="sub-ul-chips">${opts}</div>
          </div>
        `;
      }
      if (sec.type === 'tags') {
        const curSet = new Set(Array.isArray(cfg[sec.key]) ? cfg[sec.key] : []);
        const chips = sec.items.map((it) =>
          `<button type="button" class="sub-ul-chip ${curSet.has(it.id) ? 'is-on' : ''}" data-ul-tag="${esc(sec.key)}:${esc(it.id)}">${esc(it.label)}</button>`
        ).join('');
        return `
          <div class="sub-ul-block">
            <div class="sub-ul-head">
              <span class="sub-ul-label">${esc(sec.label)}</span>
              <div class="sub-ul-quick">
                <button type="button" class="sub-ul-qbtn" data-ul-tags-none="${esc(sec.key)}">Khóa hết</button>
                <button type="button" class="sub-ul-qbtn" data-ul-tags-all="${esc(sec.key)}">Mở hết</button>
              </div>
            </div>
            <div class="sub-ul-chips">${chips}</div>
          </div>
        `;
      }
      const curArr = Array.isArray(cfg[sec.key]) ? cfg[sec.key].map(Number) : [];
      const curSet = new Set(curArr);
      const quickBtns = sec.count <= 12
        ? [0].concat(Array.from({ length: sec.count }, (_, i) => i + 1)).map((n) =>
            `<button type="button" class="sub-ul-qbtn" data-ul-upto="${esc(sec.key)}:${n}">${n === 0 ? 'Khóa' : (n === sec.count ? 'Hết' : n)}</button>`
          ).join('')
        : [0, 1, 3, 5, 10, 15, 20, sec.count].filter((v, idx, arr) => v <= sec.count && arr.indexOf(v) === idx).map((n) =>
            `<button type="button" class="sub-ul-qbtn" data-ul-upto="${esc(sec.key)}:${n}">${n === 0 ? 'Khóa' : (n === sec.count ? 'Hết' : n)}</button>`
          ).join('');
      const chips = Array.from({ length: sec.count }, (_, i) => i + 1).map((n) =>
        `<button type="button" class="sub-ul-chip ${curSet.has(n) ? 'is-on' : ''}" data-ul-item="${esc(sec.key)}:${n}">${String(n).padStart(2, '0')}</button>`
      ).join('');
      return `
        <div class="sub-ul-block">
          <div class="sub-ul-head">
            <span class="sub-ul-label">${esc(sec.label)}</span>
            <div class="sub-ul-quick"><span class="sub-ul-qlabel">Mở tới:</span>${quickBtns}</div>
          </div>
          <div class="sub-ul-chips">${chips}</div>
        </div>
      `;
    }).join('');

    openModal(
      `🔓 Mở bài / tiến độ – ${displayCls}`,
      'Chọn trang web phía trên, rồi bấm "Mở tới: ..." hoặc tick lẻ từng bài. Chỉ cần 1 nút duy nhất cho mọi trang!',
      `
        ${pickerHtml}
        <div class="sub-ul-list">${sectionsHtml}</div>
        <div style="display:flex; justify-content:space-between; align-items:center; gap:10px; flex-wrap:wrap; margin-top:16px; padding-top:12px; border-top:1px solid var(--border);">
          <button type="button" class="btn btn-soft btn-xs" id="sub-ul-all"><i class="fa-solid fa-check-double"></i> Mở tất cả</button>
          <div style="display:flex; gap:8px;">
            <button type="button" class="btn btn-ghost" id="sub-ul-cancel">Đóng</button>
            <button type="button" class="btn btn-primary" id="sub-ul-save">
              <i class="fa-solid fa-floppy-disk"></i> Lưu tiến độ mở bài
            </button>
          </div>
        </div>
      `
    );

    const bodyEl = $('modal-body');
    if (!bodyEl) return;
    const sitePick = $('sub-ul-site-pick');
    if (sitePick) {
      sitePick.addEventListener('change', () => openSubItemUnlockModal(cls, sitePick.value));
    }
    const wholeSitesBtn = $('sub-ul-open-whole-sites');
    if (wholeSitesBtn) {
      wholeSitesBtn.addEventListener('click', () => openClassSitesModal(targetCls));
    }
    const syncBoolBtn = (btn, val) => {
      btn.classList.toggle('is-on', !!val);
      btn.textContent = val ? '🔓 Đang mở' : '🔒 Đang khóa';
    };
    const syncRangeChips = (key) => {
      const set = new Set((cfg[key] || []).map(Number));
      bodyEl.querySelectorAll(`[data-ul-item^="${key}:"]`).forEach((b) => {
        const n = Number(b.getAttribute('data-ul-item').split(':')[1]);
        b.classList.toggle('is-on', set.has(n));
      });
    };

    bodyEl.querySelectorAll('[data-ul-bool]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const k = btn.getAttribute('data-ul-bool');
        cfg[k] = !cfg[k];
        syncBoolBtn(btn, cfg[k]);
      });
    });
    bodyEl.querySelectorAll('[data-ul-item]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const [k, rawN] = btn.getAttribute('data-ul-item').split(':');
        const n = Number(rawN);
        const set = new Set((cfg[k] || []).map(Number));
        if (set.has(n)) set.delete(n); else set.add(n);
        cfg[k] = Array.from(set).sort((a, b) => a - b);
        syncRangeChips(k);
      });
    });
    bodyEl.querySelectorAll('[data-ul-upto]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const [k, rawN] = btn.getAttribute('data-ul-upto').split(':');
        const upto = Number(rawN);
        cfg[k] = upto <= 0 ? [] : Array.from({ length: upto }, (_, i) => i + 1);
        syncRangeChips(k);
        // Nếu mở Practice ở Part 02/03 thì tự mở luôn mục Lý thuyết & Từ vựng của Part đó
        if (activeSiteId === 'vsteplistening' && (k === 'p2' || k === 'p3') && upto > 0) {
          const tk = k + 't';
          cfg[tk] = true;
          const tb = bodyEl.querySelector(`[data-ul-bool="${tk}"]`);
          if (tb) syncBoolBtn(tb, true);
        }
      });
    });
    bodyEl.querySelectorAll('[data-ul-level]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const [k, rawV] = btn.getAttribute('data-ul-level').split(':');
        const val = Number(rawV);
        cfg[k] = val;
        bodyEl.querySelectorAll(`[data-ul-level^="${k}:"]`).forEach((b) => {
          const bv = Number(b.getAttribute('data-ul-level').split(':')[1]);
          b.classList.toggle('is-selected', bv === val);
          b.classList.toggle('is-on', bv === val || (val > bv && bv > 0));
        });
      });
    });
    const syncTagChips = (k) => {
      const set = new Set(Array.isArray(cfg[k]) ? cfg[k] : []);
      bodyEl.querySelectorAll(`[data-ul-tag^="${k}:"]`).forEach((b) => {
        const id = b.getAttribute('data-ul-tag').split(':')[1];
        b.classList.toggle('is-on', set.has(id));
      });
    };
    bodyEl.querySelectorAll('[data-ul-tag]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const [k, id] = btn.getAttribute('data-ul-tag').split(':');
        const set = new Set(Array.isArray(cfg[k]) ? cfg[k] : []);
        if (set.has(id)) set.delete(id); else set.add(id);
        cfg[k] = Array.from(set);
        syncTagChips(k);
      });
    });
    bodyEl.querySelectorAll('[data-ul-tags-none]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const k = btn.getAttribute('data-ul-tags-none');
        cfg[k] = [];
        syncTagChips(k);
      });
    });
    bodyEl.querySelectorAll('[data-ul-tags-all]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const k = btn.getAttribute('data-ul-tags-all');
        const sec = schema.sections.find(s => s.key === k);
        cfg[k] = sec ? sec.items.map(it => it.id) : [];
        syncTagChips(k);
      });
    });
    $('sub-ul-all').addEventListener('click', () => {
      schema.sections.forEach((sec) => {
        if (sec.type === 'bool') {
          cfg[sec.key] = true;
          const tb = bodyEl.querySelector(`[data-ul-bool="${sec.key}"]`);
          if (tb) syncBoolBtn(tb, true);
        } else if (sec.type === 'level') {
          const maxV = Math.max(...sec.options.map(o => o.val));
          cfg[sec.key] = maxV;
          bodyEl.querySelectorAll(`[data-ul-level^="${sec.key}:"]`).forEach((b) => {
            const bv = Number(b.getAttribute('data-ul-level').split(':')[1]);
            b.classList.toggle('is-selected', bv === maxV);
            b.classList.toggle('is-on', bv > 0);
          });
        } else if (sec.type === 'tags') {
          cfg[sec.key] = sec.items.map(it => it.id);
          syncTagChips(sec.key);
        } else {
          cfg[sec.key] = Array.from({ length: sec.count }, (_, i) => i + 1);
          syncRangeChips(sec.key);
        }
      });
    });
    $('sub-ul-cancel').addEventListener('click', closeModal);
    $('sub-ul-save').addEventListener('click', async () => {
      const saveBtn = $('sub-ul-save');
      saveBtn.disabled = true;
      saveBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Đang lưu...';
      try {
        const saveCfg = Object.assign({}, cfg);
        if (isToeicGrp && schema.perToeicGroup) saveCfg.g = targetCls;
        const res = await apiPost({
          action: 'save_assignment',
          key: state.teacher.key,
          id: `ul_${targetCls}_${activeSiteId}`,
          classCode: sheetCls,
          level: inferClassLevel(sheetCls),
          title: `UNLOCK_${activeSiteId}_${targetCls}`,
          siteId: UNLOCK_CFG_SITE_ID,
          siteName: activeSiteId,
          instructions: JSON.stringify(saveCfg),
          dueDate: ''
        });
        if (res && res.ok) {
          const mapKey = targetCls + '|' + activeSiteId;
          const ulId = `ul_${targetCls}_${activeSiteId}`;
          state.unlockCfgMap[mapKey] = Object.assign({}, saveCfg);
          if (!state.unlockCfgSavedAt) state.unlockCfgSavedAt = {};
          state.unlockCfgSavedAt[mapKey] = Date.now();
          if (state.teacherData && Array.isArray(state.teacherData.assignments)) {
            const idx = state.teacherData.assignments.findIndex(a => a && a.id === ulId);
            const rec = {
              id: ulId, classCode: sheetCls, level: inferClassLevel(sheetCls),
              title: `UNLOCK_${activeSiteId}_${targetCls}`,
              siteId: UNLOCK_CFG_SITE_ID, siteName: activeSiteId,
              instructions: JSON.stringify(saveCfg), dueDate: '', status: 'ACTIVE'
            };
            if (idx >= 0) state.teacherData.assignments[idx] = rec;
            else state.teacherData.assignments.unshift(rec);
          }
          showToast(`Đã lưu tiến độ mở bài ${schema.siteTitle} cho ${displayCls}!`, 'success');
          closeModal();
        } else {
          showToast((res && res.error) || 'Chưa lưu được tiến độ mở bài.', 'error');
        }
      } catch (err) {
        showToast('Lỗi kết nối: ' + err.message, 'error');
      } finally {
        saveBtn.disabled = false;
        saveBtn.innerHTML = '<i class="fa-solid fa-floppy-disk"></i> Lưu tiến độ mở bài';
      }
    });
  }

  async function saveClassPasswordApi(classCode, level, password, status, note) {
    if (!password || password.length < 3) {
      showToast('Mật khẩu lớp phải có ít nhất 3 ký tự.', 'error');
      return;
    }
    try {
      const res = await apiGet({
        action: 'save_class_password',
        key: state.teacher.key,
        classCode,
        level,
        password,
        status,
        note: note || ''
      });
      if (res && res.ok) {
        showToast(`Đã cập nhật lớp ${classCode} (${status === 'ACTIVE' ? 'Đang mở' : 'Đã khóa'})!`, 'success');
        await loadTeacherDashboardData();
      } else {
        showToast((res && res.error) || 'Chưa lưu được mật khẩu lớp (hãy đảm bảo Apps Script đã Deploy phiên bản mới nhất).', 'error');
      }
    } catch (err) {
      showToast('Lỗi kết nối: ' + err.message, 'error');
    }
  }

  // ---------- TEACHER STUDENT EMAIL ACCOUNTS ----------
  function renderTeacherAccounts() {
    const students = (state.teacherData && state.teacherData.students) || [];
    const filtered = students.filter(s => state.tcAccClass === 'ALL' || s.classCode === state.tcAccClass);
    const tbody = $('tc-accounts-tbody');

    if (!filtered.length) {
      tbody.innerHTML = `<tr><td colspan="6" style="text-align:center; padding:28px; color:var(--text-muted);">Không có học viên nào.</td></tr>`;
      return;
    }

    tbody.innerHTML = filtered.map((s) => {
      const lvl = s.level || inferClassLevel(s.classCode);
      const isFinished = LOCKED_EXAM_STUDENT_KEYS.has(s.studentKey) || !!getExpiredClassInfo(s.classCode);
      const inputId = 'acc-email-' + btoa(unescape(encodeURIComponent(s.studentKey))).replace(/[^a-zA-Z0-9]/g, '');
      const emailCellHtml = isFinished
        ? '<span style="display:inline-block;padding:3px 9px;border-radius:999px;background:#fee2e2;color:#b91c1c;font-size:0.75rem;font-weight:800;">🔒 ĐÃ KẾT THÚC KHOÁ</span>'
        : (s.email ? `<span style="color:var(--emerald); font-weight:700;">${esc(s.email)}</span>` : '<span style="color:var(--text-muted);">Chưa đăng ký</span>');
      return `
        <tr>
          <td><strong>${esc(s.studentName)}</strong></td>
          <td>${esc(s.classCode)}</td>
          <td><span class="lvl-tag ${lvl}">${lvl}</span></td>
          <td>${emailCellHtml}</td>
          <td style="font-size:0.8rem; color:var(--text-muted);">${esc(s.lastLogin || '—')}</td>
          <td>
            <div class="email-edit-row">
              <input type="email" id="${inputId}" class="form-control sm" value="${esc(s.email || '')}" placeholder="${isFinished ? 'ĐÃ KẾT THÚC KHOÁ' : 'Nhập email học viên...'}" />
              <button type="button" class="btn btn-primary btn-xs" data-save-email-input="${inputId}" data-cls="${esc(s.classCode)}" data-name="${esc(s.studentName)}" data-lvl="${lvl}">
                Lưu
              </button>
              ${s.email ? `<button type="button" class="btn btn-outline-danger btn-xs" data-reset-email="1" data-cls="${esc(s.classCode)}" data-name="${esc(s.studentName)}" data-lvl="${lvl}" title="Xóa email để học viên tự đăng ký lại">Reset</button>` : ''}
            </div>
          </td>
        </tr>
      `;
    }).join('');

    tbody.querySelectorAll('[data-save-email-input]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const input = $(btn.getAttribute('data-save-email-input'));
        const email = (input.value || '').trim().toLowerCase();
        await saveTeacherStudentEmail(btn.getAttribute('data-cls'), btn.getAttribute('data-name'), email, btn.getAttribute('data-lvl'));
      });
    });

    tbody.querySelectorAll('[data-reset-email]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const name = btn.getAttribute('data-name');
        if (!confirm(`Đặt lại (xóa) email của "${name}" để học viên tự nhập lại ở lần đăng nhập sau?`)) return;
        await saveTeacherStudentEmail(btn.getAttribute('data-cls'), name, '', btn.getAttribute('data-lvl'));
      });
    });
  }

  async function saveTeacherStudentEmail(classCode, studentName, email, level) {
    try {
      const res = await apiGet({
        action: 'manage_student_email',
        key: state.teacher.key,
        classCode,
        studentName,
        email,
        level
      });
      if (res && res.ok) {
        showToast(email ? `Đã cập nhật email cho ${studentName}!` : `Đã reset email cho ${studentName}!`, 'success');
        await loadTeacherDashboardData();
      } else {
        showToast((res && res.error) || 'Không cập nhật được email.', 'error');
      }
    } catch (err) {
      showToast('Lỗi kết nối: ' + err.message, 'error');
    }
  }

  // ---------- TEACHER ALL WEBSITES LIBRARY ----------
  function matchesTeacherLevelFilter(mod, levelFilter) {
    if (!levelFilter || levelFilter === 'ALL') return true;
    return canStudentAccess(mod, levelFilter);
  }

  function renderTeacherLibrarySkills() {
    const wrap = $('tc-skill-pills');
    const levelPool = CATALOG.filter(m => matchesTeacherLevelFilter(m, state.tcLibLevel));
    wrap.innerHTML = SKILL_GROUPS.map((g) => {
      const cnt = g.id === 'all'
        ? levelPool.length
        : levelPool.filter(m => moduleMatchesSkill(m, g.id)).length;
      return `
        <button type="button" class="pill ${state.tcLibSkill === g.id ? 'active' : ''}" data-tclibskill="${g.id}">
          <span class="pill-svg-wrap">${getSkillSvgIcon(g.id, 20)}</span> ${esc(g.short)} <span style="opacity:0.75; font-size:0.76rem;">(${cnt})</span>
        </button>
      `;
    }).join('');
    wrap.querySelectorAll('[data-tclibskill]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.tcLibSkill = btn.getAttribute('data-tclibskill');
        renderTeacherLibrarySkills();
        renderTeacherLibrary();
      });
    });
  }

  function renderTeacherLibrary() {
    const q = stripTones(state.tcLibSearch);
    const list = CATALOG.filter((m) => {
      if (!matchesTeacherLevelFilter(m, state.tcLibLevel)) return false;
      if (!moduleMatchesSkill(m, state.tcLibSkill)) return false;
      if (q) {
        const hay = stripTones(`${m.title} ${m.subtitle} ${m.siteName} ${(m.tags || []).join(' ')}`);
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    const grid = $('tc-catalog-grid');
    grid.innerHTML = list.map(m => renderModuleCardHtml(m, null, false, true)).join('');
    grid.querySelectorAll('[data-launch-mod]').forEach((btn) => {
      btn.addEventListener('click', () => launchModule(btn.getAttribute('data-launch-mod'), true));
    });
  }

  // ==========================================================================
  // MODAL & LOGOUT
  // ==========================================================================
  function openModal(title, subtitle, bodyHtml) {
    $('modal-title').textContent = title || 'Chi tiết';
    $('modal-subtitle').textContent = subtitle || '';
    $('modal-body').innerHTML = bodyHtml || '';
    $('app-modal').classList.remove('hidden');
  }

  function closeModal() {
    $('app-modal').classList.add('hidden');
    $('modal-body').innerHTML = '';
  }

  function logoutAll() {
    if (window.VstepLiveMonitor) window.VstepLiveMonitor.stop();
    clearSSO();
    state.mode = null;
    state.teacherPreview = false;
    state.student = null;
    state.studentProfile = null;
    state.teacher = null;
    state.teacherData = null;
    state.hwReminderShown = false;
    $('teacher-preview-bar').classList.add('hidden');
    $('btn-teacher-preview-student').classList.add('hidden');
    if (window.CatManager) window.CatManager.hide();
    const stHost = $('st-garden-host');
    const tcHost = $('tc-garden-host');
    if (stHost) stHost.classList.remove('garden-dedicated-view');
    if (tcHost) tcHost.classList.remove('garden-dedicated-view');
    $('app-shell').classList.add('hidden');
    $('login-screen').classList.remove('hidden');
    showToast('Đã đăng xuất an toàn.', 'info');
  }

  // ==========================================================================
  // AUTO-RESTORE SAVED SESSION
  // ==========================================================================
  function tryRestoreSession() {
    try {
      const savedTeacher = JSON.parse(localStorage.getItem(CFG.TEACHER_SESSION_KEY) || 'null');
      if (savedTeacher && savedTeacher.key === CFG.TEACHER_KEY) {
        state.mode = 'teacher';
        state.teacher = { id: savedTeacher.id || 'PTMN', key: savedTeacher.key, remember: true };
        enterTeacherApp();
        return true;
      }
      const sso = JSON.parse(localStorage.getItem(CFG.SSO_STORAGE_KEY) || 'null');
      if (sso && !sso.isTeacher && sso.studentName && sso.classCode && sso.email && sso.classPassword) {
        const ssoCls = String(sso.classCode || '').toUpperCase().trim();
        const ssoKey = ssoCls + '|' + slugKey(sso.studentName);
        if (EXCLUDED_CLASSES.has(ssoCls) || EXCLUDED_STUDENT_KEYS.has(ssoKey) || LOCKED_EXAM_STUDENT_KEYS.has(ssoKey) || getExpiredClassInfo(ssoCls)) {
          clearSSO();
          return false;
        }
        state.mode = 'student';
        state.student = {
          studentKey: ssoKey,
          studentName: sso.studentName,
          classCode: sso.classCode,
          classPassword: sso.classPassword,
          level: sso.level || inferClassLevel(sso.classCode),
          email: sso.email,
          allowedSites: sso.allowedSites || 'ALL',
          isDemo: !!(sso.isDemo || ssoCls === 'DEMO')
        };
        enterStudentApp();
        return true;
      }
    } catch (_) {}
    return false;
  }

  // ==========================================================================
  // EVENT BINDINGS & INIT
  // ==========================================================================
  function bindEvents() {
    // Role tabs
    $('tab-role-student').addEventListener('click', () => {
      $('tab-role-student').classList.add('active');
      $('tab-role-teacher').classList.remove('active');
      $('student-login-form').classList.remove('hidden');
      $('teacher-login-form').classList.add('hidden');
    });
    $('tab-role-teacher').addEventListener('click', () => {
      $('tab-role-teacher').classList.add('active');
      $('tab-role-student').classList.remove('active');
      $('teacher-login-form').classList.remove('hidden');
      $('student-login-form').classList.add('hidden');
    });

    // Level picker B1 / B2 / TOEIC
    ['pick-level-b1', 'pick-level-b2', 'pick-level-toeic'].forEach((id) => {
      const btn = $(id);
      if (!btn) return;
      btn.addEventListener('click', () => {
        state.selectedLevel = btn.getAttribute('data-level');
        $('pick-level-b1').classList.toggle('active', state.selectedLevel === 'B1');
        $('pick-level-b2').classList.toggle('active', state.selectedLevel === 'B2');
        if ($('pick-level-toeic')) $('pick-level-toeic').classList.toggle('active', state.selectedLevel === 'TOEIC');
        updateLoginClassPlaceholder();
      });
    });

    $('login-class-input').addEventListener('input', populateLoginStudentDropdown);
    $('login-class-input').addEventListener('change', populateLoginStudentDropdown);
    if ($('login-student-select')) $('login-student-select').addEventListener('change', updateStudentEmailPill);
    $('login-student-input').addEventListener('input', updateStudentEmailPill);
    $('login-email-input').addEventListener('input', hideFirstLoginConfirm);
    $('btn-toggle-student-pw').addEventListener('click', () => {
      const inp = $('login-class-password-input');
      const isPw = inp.type === 'password';
      inp.type = isPw ? 'text' : 'password';
      $('btn-toggle-student-pw').innerHTML = isPw
        ? '<i class="fa-regular fa-eye-slash"></i>'
        : '<i class="fa-regular fa-eye"></i>';
    });

    $('student-login-form').addEventListener('submit', (e) => {
      e.preventDefault();
      // Đã có Mật khẩu lớp do Miss Nguyệt cấp nên kích hoạt & đăng nhập luôn trong 1 lần bấm
      submitStudentLogin(true);
    });
    $('btn-confirm-register-email').addEventListener('click', () => submitStudentLogin(true));
    $('btn-cancel-register-email').addEventListener('click', () => {
      hideFirstLoginConfirm();
      $('login-email-input').focus();
    });

    $('teacher-login-form').addEventListener('submit', submitTeacherLogin);

    // Topbar actions
    $('btn-logout').addEventListener('click', logoutAll);
    $('btn-refresh-data').addEventListener('click', () => {
      if (state.teacherPreview && state.teacher) {
        const cls = $('preview-class-select').value;
        const stKey = $('preview-student-select').value;
        loadTeacherDashboardData().then(() => enterStudentPreviewMode(cls, stKey));
      } else if (state.mode === 'student') {
        loadStudentProfileData();
      } else if (state.mode === 'teacher') {
        loadTeacherDashboardData();
      }
    });

    // Teacher Student-View Preview controls
    $('btn-teacher-preview-student').addEventListener('click', () => {
      const lpCls = (state.teacherTab === 'tc-lessons' && $('lp-class-select')) ? $('lp-class-select').value : '';
      const preferredCls = lpCls || ((state.tcClass && state.tcClass !== 'ALL') ? state.tcClass : '');
      enterStudentPreviewMode(preferredCls, '__SAMPLE__');
    });
    $('btn-exit-student-preview').addEventListener('click', exitStudentPreviewMode);
    $('preview-class-select').addEventListener('change', (e) => {
      enterStudentPreviewMode(e.target.value, '__SAMPLE__');
    });
    $('preview-student-select').addEventListener('change', (e) => {
      enterStudentPreviewMode($('preview-class-select').value, e.target.value);
    });

    // Jump buttons
    document.querySelectorAll('[data-jump-tab]').forEach((btn) => {
      btn.addEventListener('click', () => switchStudentTab(btn.getAttribute('data-jump-tab')));
    });

    // Student catalog search
    $('st-catalog-search').addEventListener('input', (e) => {
      state.studentSearch = e.target.value;
      renderStudentCatalog();
    });

    // Student portfolio subtabs
    document.querySelectorAll('[data-subtab]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const sub = btn.getAttribute('data-subtab');
        document.querySelectorAll('[data-subtab]').forEach(b => b.classList.toggle('active', b === btn));
        $('st-subpanel-subs').classList.toggle('hidden', sub !== 'st-subs');
        $('st-subpanel-logs').classList.toggle('hidden', sub !== 'st-logs');
      });
    });

    // Teacher radar filters
    $('tc-days-filter').addEventListener('change', (e) => {
      state.tcDays = parseInt(e.target.value, 10) || 0;
      loadTeacherDashboardData();
    });
    $('tc-class-filter').addEventListener('change', (e) => {
      state.tcClass = e.target.value;
      renderTeacherRadar();
    });
    $('tc-status-filter').addEventListener('change', (e) => {
      state.tcStatus = e.target.value;
      renderTeacherRadar();
    });
    $('tc-search-student').addEventListener('input', (e) => {
      state.tcSearch = e.target.value;
      renderTeacherRadar();
    });
    $('btn-copy-zalo-report').addEventListener('click', copyZaloWeeklyReport);

    // Teacher homework form & archive/backup controls
    $('hw-class-select').addEventListener('change', populateHomeworkSiteSelect);
    if ($('hw-site-select')) {
      $('hw-site-select').addEventListener('change', () => {
        if ($('hw-preset-search')) $('hw-preset-search').value = '';
        populateHomeworkPresetSelect();
      });
    }
    if ($('hw-preset-search')) {
      $('hw-preset-search').addEventListener('input', populateHomeworkPresetSelect);
    }
    if ($('hw-preset-select')) {
      $('hw-preset-select').addEventListener('change', (e) => {
        const picked = String(e.target.value || '').trim();
        if (picked && $('hw-title-input')) {
          $('hw-title-input').value = picked;
          if (hwPracticePickerState.nums && hwPracticePickerState.nums.size) {
            hwPracticePickerState.nums = new Set();
            renderPracticeTickPicker('hw-practice-picker', $('hw-site-select') ? $('hw-site-select').value : '', hwPracticePickerState);
          }
        }
      });
    }
    $('tc-homework-form').addEventListener('submit', handleCreateHomework);
    document.querySelectorAll('#tc-hw-view-tabs [data-hw-view]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.tcHwView = btn.getAttribute('data-hw-view') === 'archived' ? 'archived' : 'active';
        renderTeacherHomeworks();
      });
    });
    if ($('btn-backup-hw-json')) $('btn-backup-hw-json').addEventListener('click', exportHomeworkBackupJson);
    if ($('btn-export-hw-csv')) $('btn-export-hw-csv').addEventListener('click', exportHomeworkReportCsv);
    if ($('btn-import-hw-json') && $('hw-import-file')) {
      $('btn-import-hw-json').addEventListener('click', () => $('hw-import-file').click());
      $('hw-import-file').addEventListener('change', async (e) => {
        const f = e.target.files && e.target.files[0];
        if (f) await importHomeworkBackupJson(f);
        $('hw-import-file').value = '';
      });
    }

    // Teacher lesson progress (Tiến độ bài học)
    if ($('tc-lesson-form')) {
      $('lp-date-input').value = getTodayIsoLocal();
      $('lp-class-select').addEventListener('change', (e) => {
        if (!$('lp-edit-id').value) syncLessonFormDefaultsForClass(e.target.value);
      });
      $('lp-filter-class').addEventListener('change', (e) => {
        state.tcLpClass = e.target.value;
        renderTeacherLessons();
      });
      if ($('lp-sort-order')) {
        $('lp-sort-order').addEventListener('change', (e) => {
          state.tcLpSort = e.target.value === 'oldest' ? 'oldest' : 'newest';
          renderTeacherLessons();
        });
      }
      $('tc-lesson-form').addEventListener('submit', (e) => {
        // Chặn tuyệt đối lỡ tay bấm Enter trong ô nhập liệu gây đăng bài khi chưa soạn xong
        e.preventDefault();
      });
      $('btn-save-lesson').addEventListener('click', () => handleSaveLessonProgress(false));
      if ($('btn-lp-quick-unlock')) {
        $('btn-lp-quick-unlock').addEventListener('click', () => {
          const cls = ($('lp-class-select') && $('lp-class-select').value) || 'CB219';
          openSubItemUnlockModal(cls);
        });
      }
      $('btn-save-copy-lesson').addEventListener('click', () => handleSaveLessonProgress(true));
      $('btn-cancel-edit-lesson').addEventListener('click', resetLessonForm);
      if ($('lp-hw-site-select')) {
        $('lp-hw-site-select').addEventListener('change', () => {
          if ($('lp-hw-preset-search')) $('lp-hw-preset-search').value = '';
          populateLessonHomeworkPresetSelect();
        });
      }
      if ($('lp-hw-preset-search')) {
        $('lp-hw-preset-search').addEventListener('input', populateLessonHomeworkPresetSelect);
      }
      if ($('btn-lp-add-hw')) {
        $('btn-lp-add-hw').addEventListener('click', handleAddLessonQueuedHomework);
      }
      if ($('btn-export-lp-csv')) $('btn-export-lp-csv').addEventListener('click', exportLessonsAttendanceCsv);
      if ($('btn-backup-lp-json')) $('btn-backup-lp-json').addEventListener('click', backupLessonsJson);
      if ($('btn-import-classmgmt')) $('btn-import-classmgmt').addEventListener('click', openClassManagementImportModal);

      // Ảnh điểm danh: chọn file, kéo thả, dán trực tiếp Cmd+V / Ctrl+V
      const lpPhotoInput = $('lp-photo-input');
      if (lpPhotoInput) {
        lpPhotoInput.addEventListener('change', async (e) => {
          await addLessonPhotoFiles(e.target.files);
          lpPhotoInput.value = '';
        });
      }
      const lpDropzone = $('lp-photo-dropzone');
      if (lpDropzone) {
        ['dragenter', 'dragover'].forEach((ev) => lpDropzone.addEventListener(ev, (e) => { e.preventDefault(); lpDropzone.classList.add('dragover'); }));
        ['dragleave', 'drop'].forEach((ev) => lpDropzone.addEventListener(ev, (e) => { e.preventDefault(); lpDropzone.classList.remove('dragover'); }));
        lpDropzone.addEventListener('drop', async (e) => {
          if (e.dataTransfer && e.dataTransfer.files) await addLessonPhotoFiles(e.dataTransfer.files);
        });
      }
      window.addEventListener('paste', async (e) => {
        if (state.mode !== 'teacher' || state.teacherTab !== 'tc-lessons') return;
        const items = (e.clipboardData && e.clipboardData.items) || [];
        const imgs = [];
        for (let i = 0; i < items.length; i++) {
          if (items[i].type && items[i].type.startsWith('image/')) {
            const f = items[i].getAsFile();
            if (f) imgs.push(f);
          }
        }
        if (imgs.length) {
          e.preventDefault();
          await addLessonPhotoFiles(imgs);
        }
      });
      $('btn-lp-toggle-suggest').addEventListener('click', toggleLessonSuggestions);
      document.querySelectorAll('[data-lp-topic-skill]').forEach((btn) => {
        btn.addEventListener('click', () => applyLessonTopicSkill(btn.getAttribute('data-lp-topic-skill')));
      });
      document.querySelectorAll('[data-lp-next-skill]').forEach((btn) => {
        btn.addEventListener('click', () => {
          $('lp-next-input').value = btn.getAttribute('data-lp-next-skill');
        });
      });
    }

    // Teacher submissions filters
    $('tc-sub-class-filter').addEventListener('change', (e) => { state.tcSubClass = e.target.value; renderTeacherSubmissions(); });
    $('tc-sub-skill-filter').addEventListener('change', (e) => { state.tcSubSkill = e.target.value; renderTeacherSubmissions(); });
    $('tc-sub-search').addEventListener('input', (e) => { state.tcSubSearch = e.target.value; renderTeacherSubmissions(); });

    // Teacher accounts & class passwords
    $('tc-acc-class-filter').addEventListener('change', (e) => { state.tcAccClass = e.target.value; renderTeacherAccounts(); });
    $('tc-add-class-pw-form').addEventListener('submit', async (e) => {
      e.preventDefault();
      const cls = normalizeClassInput($('new-cls-code').value);
      const lvl = $('new-cls-level').value;
      const pw = ($('new-cls-pw').value || '').trim();
      const note = ($('new-cls-note').value || '').trim();
      if (!cls || !pw) return;
      const btn = $('btn-add-class-pw');
      btn.disabled = true;
      await saveClassPasswordApi(cls, lvl, pw, 'ACTIVE', note);
      btn.disabled = false;
      $('new-cls-code').value = '';
      $('new-cls-pw').value = '';
      $('new-cls-note').value = '';
    });

    // Teacher 30-web library filters
    document.querySelectorAll('[data-tclevel]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.tcLibLevel = btn.getAttribute('data-tclevel');
        document.querySelectorAll('[data-tclevel]').forEach(b => b.classList.toggle('active', b === btn));
        renderTeacherLibrarySkills();
        renderTeacherLibrary();
      });
    });
    $('tc-catalog-search').addEventListener('input', (e) => {
      state.tcLibSearch = e.target.value;
      renderTeacherLibrary();
    });

    // Student Learning Notebook & Weekly Report Card bindings
    if ($('st-nb-mode-tabs')) {
      document.querySelectorAll('#st-nb-mode-tabs [data-nb-tab]').forEach((btn) => {
        btn.addEventListener('click', () => {
          state.stNbTab = btn.getAttribute('data-nb-tab') === 'journal' ? 'journal' : 'report';
          renderStudentNotebook();
        });
      });
    }
    if ($('st-nb-week-select')) {
      $('st-nb-week-select').addEventListener('change', (e) => {
        state.stNbWeekOffset = Math.max(0, parseInt(e.target.value, 10) || 0);
        renderStudentNotebook();
      });
    }
    if ($('st-nb-scope-filter')) {
      $('st-nb-scope-filter').addEventListener('change', (e) => {
        state.stNbScope = e.target.value === 'all' ? 'all' : 'week';
        renderStudentNotebook();
      });
    }
    if ($('st-nb-skill-filter')) {
      $('st-nb-skill-filter').addEventListener('change', (e) => {
        state.stNbSkill = e.target.value || 'all';
        renderStudentNotebook();
      });
    }
    if ($('btn-nb-save-reflection')) {
      $('btn-nb-save-reflection').addEventListener('click', saveWeeklyReflectionNote);
    }
    if ($('st-nb-reflection-input')) {
      $('st-nb-reflection-input').addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
          e.preventDefault();
          saveWeeklyReflectionNote();
        }
      });
    }
    if ($('btn-nb-download-png')) $('btn-nb-download-png').addEventListener('click', downloadWeeklyReportPng);
    if ($('btn-nb-copy-text')) $('btn-nb-copy-text').addEventListener('click', copyWeeklyReportText);
    if ($('btn-nb-submit-teacher')) $('btn-nb-submit-teacher').addEventListener('click', submitWeeklyReportToTeacher);

    // 2-way Messaging Studio (Topbar button + Student & Teacher composers)
    if ($('btn-topbar-messages')) {
      $('btn-topbar-messages').addEventListener('click', () => {
        if (state.mode === 'student') switchStudentTab('st-messages');
        else if (state.mode === 'teacher') switchTeacherTab('tc-messages');
      });
    }
    if ($('st-msg-form')) {
      $('st-msg-form').addEventListener('submit', handleSendStudentMessage);
      document.querySelectorAll('#st-msg-tag-chips [data-msg-tag]').forEach((chip) => {
        chip.addEventListener('click', () => {
          state.stMsgTag = chip.getAttribute('data-msg-tag') || '';
          document.querySelectorAll('#st-msg-tag-chips [data-msg-tag]').forEach(c => c.classList.toggle('active', c === chip));
        });
      });
      if ($('st-msg-input')) {
        $('st-msg-input').addEventListener('input', () => {
          if ($('st-msg-char-count')) $('st-msg-char-count').textContent = `${$('st-msg-input').value.length} / 1000`;
        });
      }
    }
    if ($('tc-msg-form')) {
      $('tc-msg-form').addEventListener('submit', handleSendTeacherMessage);
      if ($('btn-tc-send-heart')) {
        $('btn-tc-send-heart').addEventListener('click', () => {
          const stObj = ((state.teacherData && state.teacherData.students) || []).find(s => s.studentKey === state.tcMsgSelectedKey);
          if (stObj) sendQuickHeartToStudent(stObj, $('btn-tc-send-heart'));
        });
      }
      document.querySelectorAll('#tc-msg-tag-chips [data-tc-msg-tag]').forEach((chip) => {
        chip.addEventListener('click', () => {
          state.tcMsgTag = chip.getAttribute('data-tc-msg-tag') || '';
          document.querySelectorAll('#tc-msg-tag-chips [data-tc-msg-tag]').forEach(c => c.classList.toggle('active', c === chip));
        });
      });
      if ($('tc-msg-input')) {
        $('tc-msg-input').addEventListener('input', () => {
          if ($('tc-msg-char-count')) $('tc-msg-char-count').textContent = `${$('tc-msg-input').value.length} / 1400`;
        });
      }
      if ($('tc-msg-class-filter')) {
        $('tc-msg-class-filter').addEventListener('change', (e) => {
          state.tcMsgClass = e.target.value;
          renderTeacherMessages();
        });
      }
      if ($('tc-msg-search')) {
        $('tc-msg-search').addEventListener('input', (e) => {
          state.tcMsgSearch = e.target.value;
          renderTeacherMessages();
        });
      }
      document.querySelectorAll('#tc-msg-filter-pills [data-tc-msg-filter]').forEach((btn) => {
        btn.addEventListener('click', () => {
          state.tcMsgFilter = btn.getAttribute('data-tc-msg-filter') || 'all';
          document.querySelectorAll('#tc-msg-filter-pills [data-tc-msg-filter]').forEach(b => b.classList.toggle('active', b === btn));
          renderTeacherMessages();
        });
      });
    }

    // Modal close
    $('modal-close-btn').addEventListener('click', closeModal);
    $('app-modal').addEventListener('click', (e) => {
      if (e.target === $('app-modal')) closeModal();
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') closeModal();
    });
  }

  // ==========================================================================
  // STUDENT LEARNING NOTEBOOK & WEEKLY REPORT CARD (SỔ TAY HỌC TẬP & PHIẾU BÁO CÁO TUẦN)
  // ==========================================================================
  function getNotebookWeekRange(weekOffset) {
    const off = Math.max(0, Number(weekOffset) || 0);
    const now = new Date();
    const dayOfWeek = now.getDay(); // 0=CN, 1=T2..6=T7
    const diffToMon = (dayOfWeek === 0 ? -6 : 1 - dayOfWeek) - off * 7;
    const start = new Date(now.getFullYear(), now.getMonth(), now.getDate() + diffToMon, 0, 0, 0, 0);
    const end = new Date(start.getFullYear(), start.getMonth(), start.getDate() + 6, 23, 59, 59, 999);
    const pad = (n) => String(n).padStart(2, '0');
    const toIso = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
    const toShort = (d) => `${pad(d.getDate())}/${pad(d.getMonth() + 1)}`;
    const toVn = (d) => `${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()}`;
    const dayNames = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'];
    const days = [];
    for (let i = 0; i < 7; i++) {
      const d = new Date(start.getFullYear(), start.getMonth(), start.getDate() + i);
      days.push({ label: dayNames[i], iso: toIso(d), shortDate: toShort(d), fullDate: toVn(d) });
    }
    const jan1 = new Date(start.getFullYear(), 0, 1);
    const weekNum = Math.ceil((((start - jan1) / 86400000) + jan1.getDay() + 1) / 7);
    const prefix = off === 0 ? 'Tuần này' : (off === 1 ? 'Tuần trước' : `${off} tuần trước`);
    return {
      offset: off,
      startMs: start.getTime(),
      endMs: end.getTime(),
      startIso: toIso(start),
      endIso: toIso(end),
      rangeLabel: `T2 ${toVn(start)} – CN ${toVn(end)}`,
      shortRange: `${toShort(start)} – ${toShort(end)}`,
      optionLabel: `${prefix} (${toShort(start)} – ${toShort(end)})`,
      weekCode: `W${pad(weekNum)}`,
      days
    };
  }

  function parseLearnedSteps(rawContent) {
    const raw = String(rawContent || '').trim();
    if (!raw) return [];
    const parts = raw.split(/\s*(?:→|->|»|\n)\s*/).map(s => s.trim()).filter(Boolean);
    const noiseRe = /^(đang truy cập trang web|home\s*page\b|trang\s*ch[uủ]\b|🌱\s*chăm hoa|chăm hoa chăm học|tiến độ học tập)$/i;
    const seen = new Set();
    const out = [];
    parts.forEach((p) => {
      const cleaned = p.replace(/^HOME\s*PAGE\s*[-–:]\s*/i, '').trim();
      if (!cleaned || cleaned.length < 2 || noiseRe.test(cleaned)) return;
      if (/^IMPROVE YOUR VSTEP LISTENING SKILLS$/i.test(cleaned)) return;
      const k = stripTones(cleaned);
      if (seen.has(k)) return;
      seen.add(k);
      out.push(cleaned);
    });
    return out;
  }

  function getDateIsoFromTsMs(ms) {
    if (!ms) return '';
    const d = new Date(ms);
    if (isNaN(d.getTime())) return '';
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  }

  function getNotebookStorageKey(kind, suffix) {
    const stKey = (state.student && state.student.studentKey) || 'guest';
    return `elearning_nb_${kind}_${stKey}_${suffix}`;
  }

  function buildStudentWeeklyReportData(weekOffset) {
    const st = state.student || {};
    const p = state.studentProfile || {};
    const wk = getNotebookWeekRange(weekOffset);
    const logs = Array.isArray(p.recentLogs) ? p.recentLogs : [];
    const subs = Array.isArray(p.submissions) ? p.submissions : [];
    const assigns = Array.isArray(p.assignments) ? p.assignments : [];

    const dayMinutes = {};
    wk.days.forEach((d) => { dayMinutes[d.iso] = 0; });

    const weekLogs = [];
    logs.forEach((l) => {
      if (!l) return;
      const ms = parseFlexibleTsMs(l.lastSeen || l.startTime);
      if (!ms || ms < wk.startMs || ms > wk.endMs) return;
      const dateIso = getDateIsoFromTsMs(ms);
      const mins = Math.max(0, Number(l.durationMin) || 0);
      if (dateIso && dayMinutes[dateIso] !== undefined) {
        dayMinutes[dateIso] = Math.round((dayMinutes[dateIso] + mins) * 10) / 10;
      }
      const info = getFriendlySiteInfo(l.siteName);
      weekLogs.push({
        ms,
        dateIso,
        dateShort: dateIso ? formatCleanDueDate(dateIso).slice(0, 5) : '',
        timeStr: formatDisplayVnDateTime(l.startTime || l.lastSeen || ''),
        durationMin: mins,
        siteTitle: info.title,
        skill: info.skill,
        steps: parseLearnedSteps(l.content),
        result: String(l.result || '').trim()
      });
    });

    const weekSubs = [];
    subs.forEach((sub) => {
      if (!sub || /lich su cu tren may/i.test(stripTones(sub.topic))) return;
      const ms = parseFlexibleTsMs(sub.time);
      if (!ms || ms < wk.startMs || ms > wk.endMs) return;
      const dateIso = getDateIsoFromTsMs(ms);
      if (dateIso && dayMinutes[dateIso] !== undefined && dayMinutes[dateIso] === 0) {
        dayMinutes[dateIso] = 1; // Đánh dấu ngày có nộp bài
      }
      const info = getFriendlySiteInfo(sub.siteName);
      weekSubs.push({
        ms,
        dateIso,
        dateShort: dateIso ? formatCleanDueDate(dateIso).slice(0, 5) : '',
        timeStr: formatDisplayVnDateTime(sub.time || ''),
        siteTitle: info.title,
        skill: info.skill,
        topic: String(sub.topic || '').trim(),
        result: String(sub.result || '').trim(),
        hasAudio: Array.isArray(sub.audioLinks) && sub.audioLinks.length > 0
      });
    });

    const totalMinutes = Math.round(weekLogs.reduce((acc, x) => acc + x.durationMin, 0) * 10) / 10;
    const activeDays = wk.days.filter(d => dayMinutes[d.iso] > 0).length;

    const skillMinutes = {};
    weekLogs.forEach((x) => {
      skillMinutes[x.skill] = Math.round(((skillMinutes[x.skill] || 0) + x.durationMin) * 10) / 10;
    });
    weekSubs.forEach((x) => {
      if (!skillMinutes[x.skill]) skillMinutes[x.skill] = 0;
    });

    // Gom danh sách nội dung tiêu biểu đã học & đã nộp trong tuần
    const highlights = [];
    const seenHl = new Set();
    weekSubs.slice().sort((a, b) => b.ms - a.ms).forEach((s) => {
      const label = `${s.siteTitle}${s.topic ? `: ${s.topic}` : ''}`;
      const k = `${s.dateIso}|${stripTones(label)}`;
      if (seenHl.has(k)) return;
      seenHl.add(k);
      highlights.push({
        ms: s.ms,
        dateShort: s.dateShort,
        title: label,
        badge: s.result || (s.hasAudio ? '🎙️ Đã ghi âm' : '✅ Đã nộp bài')
      });
    });
    weekLogs.slice().sort((a, b) => b.ms - a.ms).forEach((l) => {
      const summarySteps = l.steps.length ? l.steps.slice(-2).join(' • ') : 'Ôn luyện trên trang kỹ năng';
      const label = `${l.siteTitle}: ${summarySteps}`;
      const k = `${l.dateIso}|${stripTones(l.siteTitle)}|${stripTones(summarySteps)}`;
      if (seenHl.has(k)) return;
      seenHl.add(k);
      highlights.push({
        ms: l.ms,
        dateShort: l.dateShort,
        title: label,
        badge: l.result || (l.durationMin > 0 ? `${l.durationMin} phút` : 'Đã vào học')
      });
    });
    highlights.sort((a, b) => b.ms - a.ms);

    const hwDone = assigns.filter(a => a.progress && a.progress.status === 'done').length;
    const hwTotal = assigns.length;

    let rank = { cls: 'low', label: '📌 CẦN CỐ GẮNG THÊM' };
    if (totalMinutes >= 90 || activeDays >= 4 || (weekSubs.length >= 3 && totalMinutes >= 45)) {
      rank = { cls: 'excellent', label: '🌟 XUẤT SẮC' };
    } else if (totalMinutes >= 45 || activeDays >= 3 || weekSubs.length >= 2) {
      rank = { cls: 'good', label: '✅ CHĂM CHỈ' };
    } else if (totalMinutes > 0 || weekLogs.length > 0 || weekSubs.length > 0) {
      rank = { cls: 'trying', label: '🌱 ĐANG CỐ GẮNG' };
    }

    let reflection = '';
    try { reflection = String(localStorage.getItem(getNotebookStorageKey('reflect', wk.startIso)) || '').trim(); } catch (_) {}

    const nowVn = formatDisplayVnDateTime(new Date().toISOString());
    const verifyCode = `MSN-${st.classCode || 'VSTEP'}-${wk.weekCode}-${wk.startIso.slice(8, 10)}${wk.startIso.slice(5, 7)}`;

    return {
      student: st,
      week: wk,
      totalMinutes,
      totalTimeText: formatMinutesShort(totalMinutes),
      totalSessions: weekLogs.length,
      submissionsCount: weekSubs.length,
      activeDays,
      dayMinutes,
      skillMinutes,
      hwDone,
      hwTotal,
      highlights: highlights.slice(0, 8),
      weekLogs,
      weekSubs,
      rank,
      reflection,
      verifyCode,
      generatedAt: nowVn
    };
  }

  function populateNotebookWeekSelect() {
    const sel = $('st-nb-week-select');
    if (!sel) return;
    const opts = [0, 1, 2, 3].map((off) => {
      const wk = getNotebookWeekRange(off);
      return `<option value="${off}">${esc(wk.optionLabel)}</option>`;
    }).join('');
    sel.innerHTML = opts;
    sel.value = String(state.stNbWeekOffset || 0);
  }

  function renderStudentNotebook() {
    if (!state.student || !state.studentProfile) return;
    populateNotebookWeekSelect();

    const tab = state.stNbTab === 'journal' ? 'journal' : 'report';
    document.querySelectorAll('#st-nb-mode-tabs [data-nb-tab]').forEach((b) => {
      b.classList.toggle('active', b.getAttribute('data-nb-tab') === tab);
    });
    if ($('st-nb-panel-report')) $('st-nb-panel-report').classList.toggle('hidden', tab !== 'report');
    if ($('st-nb-panel-journal')) $('st-nb-panel-journal').classList.toggle('hidden', tab !== 'journal');

    renderWeeklyReportCard();
    renderStudentJournal();
  }

  function renderWeeklyReportCard() {
    const host = $('st-weekly-report-card');
    if (!host || !state.student) return;
    const r = buildStudentWeeklyReportData(state.stNbWeekOffset);
    const refInput = $('st-nb-reflection-input');
    if (refInput && document.activeElement !== refInput) {
      refInput.value = r.reflection || '';
    }

    const skillChips = SKILL_GROUPS
      .filter(g => g.id !== 'all' && (r.skillMinutes[g.id] !== undefined))
      .map((g) => {
        const m = r.skillMinutes[g.id] || 0;
        return `<span class="wrc-skill-chip"><i class="${g.icon}" style="color:${g.color};"></i> ${esc(g.short)}: <strong>${esc(formatMinutesShort(m))}</strong></span>`;
      }).join('');

    const learnedHtml = r.highlights.length
      ? r.highlights.map((h) => `
          <div class="wrc-learned-item">
            <span class="wrc-learned-date">${esc(h.dateShort)}</span>
            <span style="flex:1;">${esc(h.title)}</span>
            <span class="wrc-learned-res">${esc(h.badge)}</span>
          </div>
        `).join('')
      : `<div style="text-align:center; padding:12px; color:var(--text-muted); font-size:0.82rem;">Chưa ghi nhận lượt tự học nào trong tuần này. Bạn hãy vào mục <strong>Kỹ năng</strong> để học và cập nhật phiếu ngay nhé!</div>`;

    host.innerHTML = `
      <div class="wrc-header">
        <div class="wrc-brand">
          <img src="miss_nguyet.jpg" alt="Miss Nguyệt" class="wrc-avatar" />
          <div>
            <div class="wrc-kicker">ENGLISH WITH MISS NGUYET • E-LEARNING PROFILE</div>
            <h2 class="wrc-title">PHIẾU BÁO CÁO HỌC TẬP TUẦN</h2>
            <div class="wrc-week-sub"><i class="fa-regular fa-calendar"></i> ${esc(r.week.rangeLabel)}</div>
          </div>
        </div>
        <div class="wrc-seal">
          <span class="wrc-rank-pill ${r.rank.cls}">${esc(r.rank.label)}</span>
          <span class="wrc-code">MÃ MINH CHỨNG: ${esc(r.verifyCode)}</span>
        </div>
      </div>

      <div class="wrc-body">
        <div class="wrc-student-bar">
          <div>
            <div class="wrc-st-name"><i class="fa-solid fa-user-graduate text-indigo"></i> ${esc(r.student.studentName)}</div>
            <div class="wrc-st-meta">Email: <strong>${esc(r.student.email || 'Chưa cập nhật')}</strong></div>
          </div>
          <div style="display:flex; gap:6px; flex-wrap:wrap; align-items:center;">
            <span class="lvl-tag ${r.student.level === 'TOEIC' ? 'TOEIC' : (r.student.level === 'B2' ? 'B2' : 'B1')}">Lớp ${esc(r.student.classCode)}</span>
            <span class="lvl-tag BOTH">Khóa ${esc(r.student.level)}</span>
          </div>
        </div>

        <div class="wrc-kpi-grid">
          <div class="wrc-kpi indigo">
            <span class="wrc-kpi-lbl">⏱️ Thời gian học tuần</span>
            <span class="wrc-kpi-val">${esc(r.totalTimeText)}</span>
            <span class="wrc-kpi-sub">${r.totalSessions} phiên học</span>
          </div>
          <div class="wrc-kpi emerald">
            <span class="wrc-kpi-lbl">📅 Số ngày tự học</span>
            <span class="wrc-kpi-val">${r.activeDays} / 7 ngày</span>
            <span class="wrc-kpi-sub">Duy trì đều đặn</span>
          </div>
          <div class="wrc-kpi amber">
            <span class="wrc-kpi-lbl">📝 Bài đã nộp tuần</span>
            <span class="wrc-kpi-val">${r.submissionsCount} bài</span>
            <span class="wrc-kpi-sub">Điểm / Viết / Ghi âm</span>
          </div>
          <div class="wrc-kpi rose">
            <span class="wrc-kpi-lbl">✅ Bài tập cô giao</span>
            <span class="wrc-kpi-val">${r.hwDone} / ${r.hwTotal}</span>
            <span class="wrc-kpi-sub">${r.hwTotal ? `${Math.round((r.hwDone / r.hwTotal) * 100)}% hoàn thành` : 'Chưa có bài mới'}</span>
          </div>
        </div>

        <div>
          <div class="wrc-section-title"><i class="fa-solid fa-calendar-check text-emerald"></i> Điểm danh tự học 7 ngày trong tuần</div>
          <div class="wrc-days-strip">
            ${r.week.days.map((d) => {
              const m = r.dayMinutes[d.iso] || 0;
              const studied = m > 0;
              return `
                <div class="wrc-day-pill${studied ? ' studied' : ''}">
                  <span class="wrc-day-name">${d.label}</span>
                  <span class="wrc-day-date">${d.shortDate}</span>
                  <span class="wrc-day-min">${studied ? `✓ ${m >= 60 ? formatMinutesShort(m) : `${Math.round(m)}p`}` : '—'}</span>
                </div>
              `;
            }).join('')}
          </div>
        </div>

        ${skillChips ? `
          <div>
            <div class="wrc-section-title"><i class="fa-solid fa-layer-group text-indigo"></i> Kỹ năng đã rèn luyện</div>
            <div class="wrc-skills-row">${skillChips}</div>
          </div>
        ` : ''}

        <div>
          <div class="wrc-section-title"><i class="fa-solid fa-book-open text-indigo"></i> Nội dung chi tiết đã học &amp; kết quả trong tuần</div>
          <div class="wrc-learned-list">${learnedHtml}</div>
        </div>

        ${r.reflection ? `
          <div class="wrc-reflection-box">
            <strong>💭 Tự nhận xét của học viên:</strong> “${esc(r.reflection)}”
          </div>
        ` : ''}
      </div>

      <div class="wrc-footer">
        <span><i class="fa-solid fa-shield-check text-emerald"></i> Xác thực tự động từ hệ thống E-Learning Profile – English with Miss Nguyet</span>
        <span>Xuất phiếu lúc: ${esc(r.generatedAt)}</span>
      </div>
    `;
  }

  function saveWeeklyReflectionNote() {
    const input = $('st-nb-reflection-input');
    if (!input || !state.student) return;
    const wk = getNotebookWeekRange(state.stNbWeekOffset);
    try {
      localStorage.setItem(getNotebookStorageKey('reflect', wk.startIso), (input.value || '').trim());
    } catch (_) {}
    renderWeeklyReportCard();
    showToast('Đã cập nhật tự nhận xét lên Phiếu Báo Cáo Tuần!', 'success');
  }

  function formatWeeklyReportPlainText(r) {
    let txt = `🏆 PHIẾU BÁO CÁO HỌC TẬP TUẦN – ENGLISH WITH MISS NGUYET\n`;
    txt += `👤 Học viên: ${r.student.studentName} | Lớp ${r.student.classCode} (Khóa ${r.student.level})\n`;
    txt += `📅 Tuần: ${r.week.rangeLabel}\n`;
    txt += `🎖️ Xếp loại: ${r.rank.label} | Mã: ${r.verifyCode}\n`;
    txt += `⏱️ Thời gian học: ${r.totalTimeText} (${r.totalSessions} phiên • ${r.activeDays}/7 ngày)\n`;
    txt += `📝 Bài đã nộp: ${r.submissionsCount} bài | ✅ Bài tập cô giao: ${r.hwDone}/${r.hwTotal}\n`;
    if (r.highlights.length) {
      txt += `📚 Nội dung đã học & kết quả:\n`;
      r.highlights.forEach((h) => {
        txt += `  • [${h.dateShort}] ${h.title} (${h.badge})\n`;
      });
    }
    if (r.reflection) txt += `💭 Tự nhận xét: ${r.reflection}\n`;
    txt += `✅ Xác thực tự động lúc ${r.generatedAt}`;
    return txt;
  }

  function copyWeeklyReportText() {
    if (!state.student) return;
    const r = buildStudentWeeklyReportData(state.stNbWeekOffset);
    const txt = formatWeeklyReportPlainText(r);
    navigator.clipboard.writeText(txt)
      .then(() => showToast('Đã copy Phiếu báo cáo tuần! Bạn có thể dán gửi Zalo cho cô ngay.', 'success'))
      .catch(() => openModal('Phiếu Báo Cáo Tuần', '', `<textarea class="form-control" rows="12">${esc(txt)}</textarea>`));
  }

  async function submitWeeklyReportToTeacher() {
    if (!state.student) return;
    if (state.teacherPreview || state.student.isDemo) {
      showToast('Chế độ Xem thử / Demo không gửi báo cáo thật lên Google Sheet.', 'info');
      return;
    }
    const r = buildStudentWeeklyReportData(state.stNbWeekOffset);
    const btn = $('btn-nb-submit-teacher');
    btn.disabled = true;
    btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Đang nộp cho cô...';
    const tag = '📊 Phiếu báo cáo tuần';
    const bodyText = formatWeeklyReportPlainText(r);
    const subId = 'wrc_' + Date.now() + '_' + Math.floor(Math.random() * 1000);
    try {
      const res = await apiPost({
        action: 'submission',
        submissionId: subId,
        studentName: state.student.studentName,
        classCode: state.student.classCode,
        siteId: STUDENT_MSG_SITE_ID,
        siteName: STUDENT_MSG_SITE_NAME,
        skillType: 'MESSAGE',
        topic: tag,
        result: 'STUDENT_MSG',
        workText: `[${tag}] ${bodyText}`
      });
      if (res && res.ok) {
        if (!state.studentProfile) state.studentProfile = { studentMessages: [], feedbacks: [] };
        if (!Array.isArray(state.studentProfile.studentMessages)) state.studentProfile.studentMessages = [];
        state.studentProfile.studentMessages.unshift({
          id: subId, direction: 'student',
          studentKey: state.student.studentKey, studentName: state.student.studentName, classCode: state.student.classCode,
          tag, text: bodyText, time: r.generatedAt, tsMs: Date.now()
        });
        showToast('Đã nộp Phiếu Báo Cáo Tuần trực tiếp vào Hộp thư Miss Nguyệt! 🎉', 'success');
      } else {
        showToast((res && res.error) || 'Chưa gửi được phiếu báo cáo.', 'error');
      }
    } catch (err) {
      showToast('Lỗi kết nối: ' + err.message, 'error');
    } finally {
      btn.disabled = false;
      btn.innerHTML = '<i class="fa-solid fa-paper-plane"></i> Nộp thẳng cho cô';
    }
  }

  function downloadWeeklyReportPng() {
    if (!state.student) return;
    try {
      const r = buildStudentWeeklyReportData(state.stNbWeekOffset);
      const W = 1080;
      const items = r.highlights.length ? r.highlights : [{ dateShort: '--/--', title: 'Chưa có lượt tự học nào trong tuần này', badge: '0 phút' }];
      const extraReflectH = r.reflection ? 82 : 0;
      const H = 640 + items.length * 46 + extraReflectH;

      const canvas = document.createElement('canvas');
      const dpr = 2;
      canvas.width = W * dpr;
      canvas.height = H * dpr;
      const ctx = canvas.getContext('2d');
      ctx.scale(dpr, dpr);

      const roundRect = (x, y, w, h, rad) => {
        ctx.beginPath();
        ctx.moveTo(x + rad, y);
        ctx.arcTo(x + w, y, x + w, y + h, rad);
        ctx.arcTo(x + w, y + h, x, y + h, rad);
        ctx.arcTo(x, y + h, x, y, rad);
        ctx.arcTo(x, y, x + w, y, rad);
        ctx.closePath();
      };

      // Background
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, W, H);

      // Header gradient
      const grad = ctx.createLinearGradient(0, 0, W, 160);
      grad.addColorStop(0, '#312e81');
      grad.addColorStop(0.55, '#4338ca');
      grad.addColorStop(1, '#0f766e');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, W, 152);

      ctx.fillStyle = '#a5f3fc';
      ctx.font = '700 15px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
      ctx.fillText('ENGLISH WITH MISS NGUYET • E-LEARNING PROFILE', 44, 46);

      ctx.fillStyle = '#ffffff';
      ctx.font = '800 32px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
      ctx.fillText('PHIẾU BÁO CÁO HỌC TẬP TUẦN', 44, 90);

      ctx.fillStyle = 'rgba(255,255,255,0.92)';
      ctx.font = '600 19px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
      ctx.fillText(`Tuần: ${r.week.rangeLabel}`, 44, 124);

      // Rank pill
      const rankColors = {
        excellent: ['#fef08a', '#854d0e'],
        good: ['#bbf7d0', '#166534'],
        trying: ['#e0e7ff', '#3730a3'],
        low: ['#fee2e2', '#991b1b']
      };
      const [rBg, rFg] = rankColors[r.rank.cls] || ['#fff', '#312e81'];
      ctx.font = '800 18px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
      const rankW = Math.max(210, ctx.measureText(r.rank.label).width + 44);
      roundRect(W - 44 - rankW, 38, rankW, 44, 22);
      ctx.fillStyle = rBg;
      ctx.fill();
      ctx.fillStyle = rFg;
      ctx.textAlign = 'center';
      ctx.fillText(r.rank.label, W - 44 - rankW / 2, 66);
      ctx.fillStyle = 'rgba(255,255,255,0.85)';
      ctx.font = '700 14px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
      ctx.textAlign = 'right';
      ctx.fillText(`MÃ MINH CHỨNG: ${r.verifyCode}`, W - 44, 112);
      ctx.textAlign = 'left';

      // Student bar
      roundRect(44, 174, W - 88, 76, 16);
      ctx.fillStyle = '#f8fafc';
      ctx.fill();
      ctx.strokeStyle = '#e2e8f0';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      ctx.fillStyle = '#0f172a';
      ctx.font = '800 24px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
      ctx.fillText(`${r.student.studentName}  •  Lớp ${r.student.classCode} (Khóa ${r.student.level})`, 66, 208);
      ctx.fillStyle = '#475569';
      ctx.font = '600 16px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
      ctx.fillText(`Email hồ sơ: ${r.student.email || 'Chưa cập nhật'}`, 66, 234);

      // 4 KPI Cards
      const kpis = [
        { bg: '#eef2ff', bd: '#c7d2fe', lbl: 'THỜI GIAN HỌC TUẦN', val: r.totalTimeText, sub: `${r.totalSessions} phiên học` },
        { bg: '#ecfdf5', bd: '#a7f3d0', lbl: 'SỐ NGÀY TỰ HỌC', val: `${r.activeDays} / 7 ngày`, sub: 'Duy trì đều đặn' },
        { bg: '#fffbeb', bd: '#fde68a', lbl: 'BÀI ĐÃ NỘP TUẦN', val: `${r.submissionsCount} bài`, sub: 'Điểm / Viết / Ghi âm' },
        { bg: '#fff1f2', bd: '#fecdd3', lbl: 'BÀI TẬP CÔ GIAO', val: `${r.hwDone} / ${r.hwTotal}`, sub: r.hwTotal ? `${Math.round((r.hwDone / r.hwTotal) * 100)}% hoàn thành` : 'Chưa có bài mới' }
      ];
      const kpiW = (W - 88 - 36) / 4;
      kpis.forEach((k, i) => {
        const x = 44 + i * (kpiW + 12);
        roundRect(x, 268, kpiW, 102, 16);
        ctx.fillStyle = k.bg;
        ctx.fill();
        ctx.strokeStyle = k.bd;
        ctx.stroke();
        ctx.fillStyle = '#475569';
        ctx.font = '700 13px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
        ctx.fillText(k.lbl, x + 16, 294);
        ctx.fillStyle = '#0f172a';
        ctx.font = '800 26px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
        ctx.fillText(k.val, x + 16, 330);
        ctx.fillStyle = '#64748b';
        ctx.font = '600 13px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
        ctx.fillText(k.sub, x + 16, 355);
      });

      // 7-day strip
      ctx.fillStyle = '#0f172a';
      ctx.font = '800 17px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
      ctx.fillText('ĐIỂM DANH TỰ HỌC 7 NGÀY TRONG TUẦN', 44, 404);
      const dayW = (W - 88 - 6 * 10) / 7;
      r.week.days.forEach((d, i) => {
        const m = r.dayMinutes[d.iso] || 0;
        const studied = m > 0;
        const x = 44 + i * (dayW + 10);
        roundRect(x, 418, dayW, 76, 12);
        ctx.fillStyle = studied ? '#dcfce7' : '#f8fafc';
        ctx.fill();
        ctx.strokeStyle = studied ? '#86efac' : '#e2e8f0';
        ctx.stroke();
        ctx.textAlign = 'center';
        ctx.fillStyle = studied ? '#166534' : '#94a3b8';
        ctx.font = '800 16px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
        ctx.fillText(d.label, x + dayW / 2, 442);
        ctx.font = '600 13px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
        ctx.fillText(d.shortDate, x + dayW / 2, 461);
        ctx.font = '800 14px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
        ctx.fillText(studied ? `✓ ${Math.round(m)}p` : '—', x + dayW / 2, 482);
      });
      ctx.textAlign = 'left';

      // Learned items
      ctx.fillStyle = '#0f172a';
      ctx.font = '800 17px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
      ctx.fillText('NỘI DUNG CHI TIẾT ĐÃ HỌC & KẾT QUẢ TRONG TUẦN', 44, 528);

      const listH = items.length * 46 + 18;
      roundRect(44, 542, W - 88, listH, 16);
      ctx.fillStyle = '#fafbff';
      ctx.fill();
      ctx.strokeStyle = '#e0e7ff';
      ctx.stroke();

      items.forEach((it, idx) => {
        const y = 574 + idx * 46;
        roundRect(62, y - 19, 64, 26, 7);
        ctx.fillStyle = '#e0e7ff';
        ctx.fill();
        ctx.fillStyle = '#3730a3';
        ctx.font = '800 14px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(it.dateShort, 94, y - 1);

        ctx.textAlign = 'left';
        ctx.fillStyle = '#0f172a';
        ctx.font = '600 16px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
        const maxTitle = it.title.length > 68 ? it.title.slice(0, 67) + '…' : it.title;
        ctx.fillText(maxTitle, 140, y - 1);

        ctx.font = '800 14px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
        const bText = it.badge.length > 24 ? it.badge.slice(0, 23) + '…' : it.badge;
        const bW = Math.min(200, ctx.measureText(bText).width + 20);
        roundRect(W - 62 - bW, y - 19, bW, 26, 7);
        ctx.fillStyle = '#dcfce7';
        ctx.fill();
        ctx.fillStyle = '#166534';
        ctx.textAlign = 'center';
        ctx.fillText(bText, W - 62 - bW / 2, y - 1);
        ctx.textAlign = 'left';
      });

      let footY = 542 + listH + 20;
      if (r.reflection) {
        roundRect(44, footY, W - 88, 60, 12);
        ctx.fillStyle = '#fffbeb';
        ctx.fill();
        ctx.strokeStyle = '#fcd34d';
        ctx.stroke();
        ctx.fillStyle = '#78350f';
        ctx.font = '600 15px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
        const refText = `Tự nhận xét: “${r.reflection.slice(0, 92)}${r.reflection.length > 92 ? '…' : ''}”`;
        ctx.fillText(refText, 64, footY + 35);
        footY += 76;
      }

      // Footer
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(0, H - 56, W, 56);
      ctx.strokeStyle = '#e2e8f0';
      ctx.beginPath(); ctx.moveTo(0, H - 56); ctx.lineTo(W, H - 56); ctx.stroke();
      ctx.fillStyle = '#475569';
      ctx.font = '700 14px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
      ctx.fillText('✓ Xác thực tự động từ E-Learning Profile – English with Miss Nguyet', 44, H - 23);
      ctx.textAlign = 'right';
      ctx.fillText(`Xuất phiếu lúc: ${r.generatedAt}`, W - 44, H - 23);

      const safeSlug = slugKey(r.student.studentName || 'hocvien').replace(/\s+/g, '_');
      const link = document.createElement('a');
      link.download = `PhieuBaoCaoTuan_${r.student.classCode || 'VSTEP'}_${safeSlug}_${r.week.startIso}.png`;
      link.href = canvas.toDataURL('image/png');
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      showToast('Đã tải ảnh Phiếu Báo Cáo Tuần (PNG) sắc nét! Bạn gửi ảnh này nộp cho cô nhé 📸', 'success');
    } catch (err) {
      showToast('Không tạo được ảnh tự động, bạn có thể chụp màn hình khung Phiếu Báo Cáo bên dưới nhé!', 'info');
    }
  }

  function renderStudentJournal() {
    const wrap = $('st-nb-journal-list');
    if (!wrap || !state.student || !state.studentProfile) return;

    const wk = getNotebookWeekRange(state.stNbWeekOffset);
    const scope = state.stNbScope === 'all' ? 'all' : 'week';
    const skFilter = state.stNbSkill || 'all';
    if ($('st-nb-scope-filter')) $('st-nb-scope-filter').value = scope;
    if ($('st-nb-skill-filter')) $('st-nb-skill-filter').value = skFilter;

    const logs = Array.isArray(state.studentProfile.recentLogs) ? state.studentProfile.recentLogs : [];
    const subs = Array.isArray(state.studentProfile.submissions) ? state.studentProfile.submissions : [];

    const byDate = {};
    const ensureDay = (dateIso) => {
      if (!byDate[dateIso]) byDate[dateIso] = { dateIso, entries: [], totalMin: 0 };
      return byDate[dateIso];
    };

    logs.forEach((l) => {
      if (!l) return;
      const ms = parseFlexibleTsMs(l.lastSeen || l.startTime);
      if (!ms) return;
      if (scope === 'week' && (ms < wk.startMs || ms > wk.endMs)) return;
      const info = getFriendlySiteInfo(l.siteName);
      if (skFilter !== 'all' && info.skill !== skFilter) return;
      const dateIso = getDateIsoFromTsMs(ms);
      if (!dateIso) return;
      const mins = Math.max(0, Number(l.durationMin) || 0);
      const day = ensureDay(dateIso);
      day.totalMin = Math.round((day.totalMin + mins) * 10) / 10;
      day.entries.push({
        type: 'log',
        ms,
        clock: (formatDisplayVnDateTime(l.startTime || l.lastSeen || '').split(' ')[1] || '').slice(0, 5),
        durationMin: mins,
        siteTitle: info.title,
        skill: info.skill,
        steps: parseLearnedSteps(l.content),
        result: String(l.result || '').trim()
      });
    });

    subs.forEach((sub) => {
      if (!sub || /lich su cu tren may/i.test(stripTones(sub.topic))) return;
      const ms = parseFlexibleTsMs(sub.time);
      if (!ms) return;
      if (scope === 'week' && (ms < wk.startMs || ms > wk.endMs)) return;
      const info = getFriendlySiteInfo(sub.siteName);
      if (skFilter !== 'all' && info.skill !== skFilter) return;
      const dateIso = getDateIsoFromTsMs(ms);
      if (!dateIso) return;
      const day = ensureDay(dateIso);
      day.entries.push({
        type: 'sub',
        ms,
        clock: (formatDisplayVnDateTime(sub.time || '').split(' ')[1] || '').slice(0, 5),
        durationMin: 0,
        siteTitle: info.title,
        skill: info.skill,
        steps: sub.topic ? [String(sub.topic).trim()] : ['Đã nộp bài làm'],
        result: String(sub.result || (sub.audioLinks && sub.audioLinks.length ? '🎙️ Đã nộp bản ghi âm' : '✅ Đã nộp bài')).trim()
      });
    });

    const daysList = Object.values(byDate).sort((a, b) => b.dateIso.localeCompare(a.dateIso));
    if (!daysList.length) {
      wrap.innerHTML = `<div class="empty-box" style="padding:28px 16px;"><i class="fa-solid fa-book-open"></i>Chưa có dữ liệu học tập nào khớp bộ lọc${scope === 'week' ? ` trong ${esc(wk.optionLabel)}` : ''}. Bạn hãy thử chuyển sang <strong>Tất cả lịch sử gần đây</strong> hoặc vào học 1 bài ngay nhé!</div>`;
      return;
    }

    const todayIso = getTodayIsoLocal();
    const yest = new Date(); yest.setDate(yest.getDate() - 1);
    const yestIso = `${yest.getFullYear()}-${String(yest.getMonth() + 1).padStart(2, '0')}-${String(yest.getDate()).padStart(2, '0')}`;
    const vnDayNames = ['Chủ Nhật', 'Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Thứ Năm', 'Thứ Sáu', 'Thứ Bảy'];

    wrap.innerHTML = daysList.map((day) => {
      const pIso = day.dateIso.split('-');
      const dObj = new Date(Number(pIso[0]), Number(pIso[1]) - 1, Number(pIso[2]));
      const dayPrefix = day.dateIso === todayIso ? 'Hôm nay' : (day.dateIso === yestIso ? 'Hôm qua' : vnDayNames[dObj.getDay()]);
      const dateLabel = `${dayPrefix} • ${formatCleanDueDate(day.dateIso)}`;
      let savedNote = '';
      try { savedNote = String(localStorage.getItem(getNotebookStorageKey('daynote', day.dateIso)) || '').trim(); } catch (_) {}

      const entriesHtml = day.entries.sort((a, b) => b.ms - a.ms).map((en) => {
        const skMeta = getSkillMeta(en.skill);
        const stepsHtml = en.steps.length
          ? en.steps.map(st => `<span class="nb-step-chip"><i class="fa-solid fa-check text-emerald"></i> ${esc(st)}</span>`).join('')
          : `<span class="nb-step-chip">Ôn luyện trên trang ${esc(en.siteTitle)}</span>`;
        return `
          <div class="nb-entry-card">
            <div class="nb-entry-top">
              <div class="nb-entry-site">
                <span class="hw-site-tag" style="background:${skMeta.color}18; color:${skMeta.color};"><i class="${skMeta.icon}"></i> ${esc(skMeta.short)}</span>
                <span>${esc(en.siteTitle)}</span>
                ${en.type === 'sub' ? '<span class="lvl-tag B1">Nộp bài</span>' : ''}
              </div>
              <span class="nb-entry-time">
                ${en.clock ? `<i class="fa-regular fa-clock"></i> ${esc(en.clock)}` : ''}
                ${en.durationMin > 0 ? ` • <strong>${esc(formatMinutesShort(en.durationMin))}</strong>` : ''}
              </span>
            </div>
            <div class="nb-step-chips">${stepsHtml}</div>
            ${en.result ? `<div class="nb-entry-result"><i class="fa-solid fa-trophy"></i> Kết quả: ${esc(en.result)}</div>` : ''}
          </div>
        `;
      }).join('');

      return `
        <div class="nb-day-group">
          <div class="nb-day-head">
            <span class="nb-day-title"><i class="fa-regular fa-calendar-check text-indigo"></i> ${esc(dateLabel)}</span>
            <span class="nb-day-stats">${day.entries.length} hoạt động${day.totalMin > 0 ? ` • Tổng ${esc(formatMinutesShort(day.totalMin))}` : ''}</span>
          </div>
          <div class="nb-day-entries">${entriesHtml}</div>
          <div class="nb-day-note-box">
            <i class="fa-solid fa-note-sticky" style="color:#d97706;"></i>
            <input type="text" class="form-control sm" data-nb-day-input="${esc(day.dateIso)}" value="${esc(savedNote)}" maxlength="220" placeholder="Ghi chú kiến thức / từ vựng mới bạn rút ra trong ngày ${esc(formatCleanDueDate(day.dateIso))}..." />
            <button type="button" class="btn btn-soft btn-xs" data-nb-day-save="${esc(day.dateIso)}">
              <i class="fa-solid fa-floppy-disk"></i> Lưu ghi chú
            </button>
          </div>
        </div>
      `;
    }).join('');

    wrap.querySelectorAll('[data-nb-day-save]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const iso = btn.getAttribute('data-nb-day-save');
        const inp = wrap.querySelector(`[data-nb-day-input="${iso}"]`);
        if (!inp) return;
        try { localStorage.setItem(getNotebookStorageKey('daynote', iso), (inp.value || '').trim()); } catch (_) {}
        showToast(`Đã lưu ghi chú Sổ tay ngày ${formatCleanDueDate(iso)}!`, 'success');
      });
    });
  }

  // ==========================================================================
  // 2-WAY MESSAGING STUDIO (GỬI & NHẬN LỜI NHẮN GIÁO VIÊN <-> HỌC VIÊN)
  // ==========================================================================
  function getStudentInitials(name) {
    const parts = String(name || 'HV').trim().split(/\s+/).filter(Boolean);
    return parts.length >= 2
      ? (parts[parts.length - 2][0] + parts[parts.length - 1][0]).toUpperCase()
      : String(parts[0] || 'HV').slice(0, 2).toUpperCase();
  }

  function renderMessageBubblesHtml(messages, viewerRole, studentName) {
    if (!messages.length) {
      return viewerRole === 'student'
        ? `<div class="empty-box" style="padding:32px 16px;"><i class="fa-regular fa-envelope-open" style="font-size:1.8rem; color:#f43f5e; margin-bottom:8px;"></i>Chưa có lời nhắn nào. Bạn hãy viết đôi lời gửi Miss Nguyệt ở khung bên trái nhé!</div>`
        : `<div class="empty-box" style="padding:36px 16px;"><i class="fa-regular fa-paper-plane" style="font-size:1.7rem; color:#6366f1; margin-bottom:8px;"></i>Chưa có tin nhắn nào với <strong>${esc(studentName || 'học viên này')}</strong>. Cô hãy viết lời nhắn động viên hoặc nhắc nhở ở khung phía dưới nhé!</div>`;
    }
    const initials = getStudentInitials(studentName);
    return messages.map((m) => {
      const isTeacherMsg = m.direction === 'teacher';
      const isMe = (viewerRole === 'teacher' && isTeacherMsg) || (viewerRole === 'student' && !isTeacherMsg);
      const avatarHtml = isTeacherMsg
        ? `<img src="miss_nguyet.jpg" alt="Miss Nguyệt" class="msg-bubble-avatar" />`
        : `<span class="msg-bubble-avatar student-init">${esc(initials)}</span>`;
      const senderLabel = isTeacherMsg ? 'Miss Nguyệt' : (m.studentName || studentName || 'Học viên');
      const isHeart = isTeacherMsg && isHeartEncouragementMsg(m.tag, m.text);
      return `
        <div class="msg-bubble-row ${isMe ? 'from-me' : 'from-other'}">
          ${!isMe ? avatarHtml : ''}
          <div class="msg-bubble ${isTeacherMsg ? 'from-teacher' : 'from-student'}${isHeart ? ' is-heart-card' : ''}">
            <div class="msg-bubble-top">
              <span class="msg-sender-name">${esc(senderLabel)}</span>
              ${m.tag ? `<span class="msg-bubble-tag">${esc(m.tag)}</span>` : ''}
            </div>
            ${isHeart ? `
              <div class="heart-msg-banner">
                <span class="heart-pulse-big">❤️</span>
                <span class="heart-msg-phrase">${esc(m.text || QUICK_HEART_TEXT)}</span>
              </div>
            ` : `<div class="msg-bubble-text">${esc(m.text)}</div>`}
            <div class="msg-bubble-time">${esc(m.time || 'Vừa xong')}</div>
          </div>
          ${isMe ? avatarHtml : ''}
        </div>
      `;
    }).join('');
  }

  function renderStudentMessages() {
    const wrap = $('st-msg-thread-list');
    if (!wrap || !state.student || !state.studentProfile) return;
    const msgs = buildMergedConversation(
      state.studentProfile.studentMessages || [],
      state.studentProfile.feedbacks || [],
      state.student
    );
    if ($('st-msg-total-pill')) $('st-msg-total-pill').textContent = `${msgs.length} tin nhắn`;
    wrap.innerHTML = renderMessageBubblesHtml(msgs, 'student', state.student.studentName);
    wrap.scrollTop = wrap.scrollHeight;
  }

  async function handleSendStudentMessage(evt) {
    evt.preventDefault();
    if (!state.student) return;
    if (state.teacherPreview || state.student.isDemo) {
      showToast('Chế độ Xem thử / Demo không gửi tin thật vào Google Sheet.', 'info');
      return;
    }
    const input = $('st-msg-input');
    const text = (input.value || '').trim();
    if (!text) {
      showToast('Bạn hãy nhập nội dung lời nhắn trước khi gửi nhé!', 'error');
      return;
    }
    const btn = $('btn-st-send-msg');
    btn.disabled = true;
    btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Đang gửi...';
    const tag = state.stMsgTag || '❓ Hỏi bài';
    const nowStr = formatDisplayVnDateTime(new Date().toISOString());
    const subId = 'msg_' + Date.now() + '_' + Math.floor(Math.random() * 1000);
    const taggedWorkText = tag ? `[${tag}] ${text}` : text;

    try {
      const res = await apiPost({
        action: 'submission',
        submissionId: subId,
        studentName: state.student.studentName,
        classCode: state.student.classCode,
        siteId: STUDENT_MSG_SITE_ID,
        siteName: STUDENT_MSG_SITE_NAME,
        skillType: 'MESSAGE',
        topic: tag || 'Lời nhắn gửi Miss Nguyệt',
        result: 'STUDENT_MSG',
        workText: taggedWorkText
      });
      if (res && res.ok) {
        if (!state.studentProfile) state.studentProfile = { studentMessages: [], feedbacks: [] };
        if (!Array.isArray(state.studentProfile.studentMessages)) state.studentProfile.studentMessages = [];
        state.studentProfile.studentMessages.unshift({
          id: subId,
          direction: 'student',
          studentKey: state.student.studentKey,
          studentName: state.student.studentName,
          classCode: state.student.classCode,
          tag,
          text,
          time: nowStr,
          tsMs: Date.now()
        });
        input.value = '';
        if ($('st-msg-char-count')) $('st-msg-char-count').textContent = '0 / 1000';
        renderStudentMessages();
        showToast('Đã gửi lời nhắn thành công tới Miss Nguyệt! 💌', 'success');
      } else {
        showToast((res && res.error) || 'Chưa gửi được lời nhắn, bạn thử lại nhé.', 'error');
      }
    } catch (err) {
      showToast('Lỗi kết nối: ' + err.message, 'error');
    } finally {
      btn.disabled = false;
      btn.innerHTML = '<i class="fa-solid fa-paper-plane"></i> Gửi lời nhắn cho cô';
    }
  }

  function renderTeacherMessages() {
    const listWrap = $('tc-msg-student-list');
    const threadWrap = $('tc-msg-thread');
    if (!listWrap || !threadWrap || !state.teacherData) return;

    const allStudents = (state.teacherData.students || []).filter(s => !LOCKED_EXAM_STUDENT_KEYS.has(s.studentKey));
    const seenMs = Number(localStorage.getItem('elearning_msg_seen_tc') || 0);
    const q = stripTones(state.tcMsgSearch);

    const enriched = allStudents.map((st) => {
      const conv = buildMergedConversation(st.studentMessages || [], st.feedbacks || [], st);
      const latest = conv.length ? conv[conv.length - 1] : null;
      const unreadSt = (st.studentMessages || []).filter(m => (m.tsMs || 0) > seenMs).length;
      return {
        st,
        conv,
        latest,
        latestMs: latest ? (latest.tsMs || 0) : 0,
        hasAny: conv.length > 0,
        hasStudentMsg: (st.studentMessages || []).length > 0,
        unreadSt
      };
    });

    const totalWithMsg = enriched.filter(x => x.hasAny).length;
    if ($('tc-msg-has-count')) $('tc-msg-has-count').textContent = String(totalWithMsg);

    const filtered = enriched.filter((item) => {
      if (state.tcMsgClass !== 'ALL' && item.st.classCode !== state.tcMsgClass) return false;
      if (state.tcMsgFilter === 'has_msg' && !item.hasAny) return false;
      if (q) {
        const hay = stripTones(`${item.st.studentName} ${item.st.classCode} ${item.latest ? item.latest.text : ''}`);
        if (!hay.includes(q)) return false;
      }
      return true;
    }).sort((a, b) => {
      if (b.unreadSt !== a.unreadSt) return b.unreadSt - a.unreadSt;
      if (b.latestMs !== a.latestMs) return b.latestMs - a.latestMs;
      const actA = FINISHED_TEACHING_CLASSES.has(a.st.classCode) ? 1 : 0;
      const actB = FINISHED_TEACHING_CLASSES.has(b.st.classCode) ? 1 : 0;
      if (actA !== actB) return actA - actB;
      if (a.st.classCode !== b.st.classCode) return a.st.classCode.localeCompare(b.st.classCode);
      return a.st.studentName.localeCompare(b.st.studentName, 'vi');
    });

    if ($('tc-msg-inbox-count')) $('tc-msg-inbox-count').textContent = `${filtered.length} HV`;

    if (!state.tcMsgSelectedKey || !enriched.some(x => x.st.studentKey === state.tcMsgSelectedKey)) {
      state.tcMsgSelectedKey = (filtered[0] && filtered[0].st.studentKey) || (enriched[0] && enriched[0].st.studentKey) || '';
    }

    if (!filtered.length) {
      listWrap.innerHTML = `<div class="empty-box" style="padding:20px 10px;"><i class="fa-regular fa-envelope"></i>Không tìm thấy học viên phù hợp.</div>`;
    } else {
      listWrap.innerHTML = filtered.map((item) => {
        const active = item.st.studentKey === state.tcMsgSelectedKey ? ' active' : '';
        const snippet = item.latest
          ? `${item.latest.direction === 'teacher' ? 'Cô: ' : ''}${item.latest.text}`
          : 'Chưa có lời nhắn — bấm để gửi cho bạn';
        return `
          <button type="button" class="msg-inbox-item${active}" data-tc-msg-st="${esc(item.st.studentKey)}">
            <div class="msg-inbox-row1">
              <span class="msg-inbox-name">
                ${item.unreadSt > 0 ? '<span class="msg-unread-dot" title="Có lời nhắn mới từ học viên"></span>' : ''}
                ${esc(item.st.studentName)}
              </span>
              <span class="lvl-tag ${item.st.level === 'TOEIC' ? 'TOEIC' : (item.st.level === 'B2' ? 'B2' : 'B1')}">${esc(item.st.classCode)}</span>
            </div>
            <div class="msg-inbox-snippet">${esc(snippet)}</div>
          </button>
        `;
      }).join('');

      listWrap.querySelectorAll('[data-tc-msg-st]').forEach((btn) => {
        btn.addEventListener('click', () => {
          state.tcMsgSelectedKey = btn.getAttribute('data-tc-msg-st') || '';
          renderTeacherMessages();
        });
      });
    }

    const activeItem = enriched.find(x => x.st.studentKey === state.tcMsgSelectedKey);
    const heartBtn = $('btn-tc-send-heart');
    if (!activeItem) {
      if (heartBtn) heartBtn.classList.add('hidden');
      $('tc-msg-active-name').textContent = 'Chọn học viên để xem & gửi lời nhắn';
      $('tc-msg-active-meta').textContent = 'Mọi lời nhắn cô gửi sẽ xuất hiện ngay trong Hộp thư & Trang chủ của học viên đó.';
      threadWrap.innerHTML = `<div class="empty-box" style="padding:36px 16px;">Chọn một học viên bên cột trái để bắt đầu trao đổi.</div>`;
      return;
    }

    if (heartBtn) heartBtn.classList.remove('hidden');
    const st = activeItem.st;
    $('tc-msg-active-name').innerHTML = `${esc(st.studentName)} <span class="lvl-tag ${st.level === 'TOEIC' ? 'TOEIC' : (st.level === 'B2' ? 'B2' : 'B1')}" style="vertical-align:middle; margin-left:6px;">Lớp ${esc(st.classCode)}</span>`;
    $('tc-msg-active-meta').textContent = `${st.email ? `Email: ${st.email} • ` : ''}${activeItem.conv.length} tin nhắn trao đổi`;
    threadWrap.innerHTML = renderMessageBubblesHtml(activeItem.conv, 'teacher', st.studentName);
    threadWrap.scrollTop = threadWrap.scrollHeight;
  }

  function spawnFloatingHeart(anchorEl) {
    try {
      const el = document.createElement('span');
      el.className = 'floating-heart-burst';
      el.textContent = '❤️';
      const rect = anchorEl && anchorEl.getBoundingClientRect ? anchorEl.getBoundingClientRect() : null;
      el.style.left = rect ? `${rect.left + rect.width / 2}px` : '50%';
      el.style.top = rect ? `${rect.top}px` : '45%';
      document.body.appendChild(el);
      setTimeout(() => { if (el.parentNode) el.parentNode.removeChild(el); }, 950);
    } catch (_) {}
  }

  async function sendQuickHeartToStudent(st, triggerBtn) {
    if (!state.teacher || !st) return;
    const prevHtml = triggerBtn ? triggerBtn.innerHTML : '';
    if (triggerBtn) {
      triggerBtn.disabled = true;
      triggerBtn.innerHTML = triggerBtn.classList.contains('btn-heart-mini')
        ? '<i class="fa-solid fa-spinner fa-spin" style="color:#e11d48; font-size:0.75rem;"></i>'
        : '<i class="fa-solid fa-spinner fa-spin"></i> Đang gửi...';
    }
    const fullNote = `[${QUICK_HEART_TAG}] ${QUICK_HEART_TEXT}`;
    const nowStr = formatDisplayVnDateTime(new Date().toISOString());
    try {
      const res = await apiPost({
        action: 'save_feedback',
        key: state.teacher.key,
        classCode: st.classCode,
        studentName: st.studentName,
        note: fullNote
      });
      if (res && res.ok) {
        if (!Array.isArray(st.feedbacks)) st.feedbacks = [];
        st.feedbacks.unshift({
          id: res.id || ('fb_' + Date.now()),
          studentKey: st.studentKey,
          classCode: st.classCode,
          studentName: st.studentName,
          note: fullNote,
          createdAt: res.createdAt || nowStr,
          tsMs: Date.now()
        });
        spawnFloatingHeart(triggerBtn);
        if (state.teacherTab === 'tc-messages') renderTeacherMessages();
        showToast(`❤️ Đã gửi 1 trái tim "Keep trying!" khích lệ ${st.studentName} (${st.classCode})!`, 'success');
      } else {
        showToast((res && res.error) || 'Chưa gửi được trái tim khích lệ.', 'error');
      }
    } catch (err) {
      showToast('Lỗi kết nối: ' + err.message, 'error');
    } finally {
      if (triggerBtn) {
        triggerBtn.disabled = false;
        triggerBtn.innerHTML = prevHtml;
      }
    }
  }

  async function handleSendTeacherMessage(evt) {
    evt.preventDefault();
    if (!state.teacher || !state.teacherData) return;
    const st = (state.teacherData.students || []).find(s => s.studentKey === state.tcMsgSelectedKey);
    if (!st) {
      showToast('Cô hãy chọn một học viên ở danh sách bên trái trước nhé!', 'error');
      return;
    }
    const input = $('tc-msg-input');
    const text = (input.value || '').trim();
    if (!text) {
      showToast('Cô hãy nhập nội dung lời nhắn trước khi gửi nhé!', 'error');
      return;
    }
    const btn = $('btn-tc-send-msg');
    btn.disabled = true;
    btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Đang gửi...';
    const tag = state.tcMsgTag || '';
    const fullNote = tag ? `[${tag}] ${text}` : text;
    const nowStr = formatDisplayVnDateTime(new Date().toISOString());

    try {
      const res = await apiPost({
        action: 'save_feedback',
        key: state.teacher.key,
        classCode: st.classCode,
        studentName: st.studentName,
        note: fullNote
      });
      if (res && res.ok) {
        if (!Array.isArray(st.feedbacks)) st.feedbacks = [];
        st.feedbacks.unshift({
          id: res.id || ('fb_' + Date.now()),
          studentKey: st.studentKey,
          classCode: st.classCode,
          studentName: st.studentName,
          note: fullNote,
          createdAt: res.createdAt || nowStr,
          tsMs: Date.now()
        });
        input.value = '';
        if ($('tc-msg-char-count')) $('tc-msg-char-count').textContent = '0 / 1400';
        renderTeacherMessages();
        showToast(`Đã gửi lời nhắn tới ${st.studentName} (${st.classCode})! 💌`, 'success');
      } else {
        showToast((res && res.error) || 'Chưa gửi được lời nhắn.', 'error');
      }
    } catch (err) {
      showToast('Lỗi kết nối: ' + err.message, 'error');
    } finally {
      btn.disabled = false;
      btn.innerHTML = '<i class="fa-solid fa-paper-plane"></i> Gửi lời nhắn cho học viên';
    }
  }

  function init() {
    renderLoginQuote();
    bindEvents();
    updateLoginClassPlaceholder();
    loadPortalConfig();
    tryRestoreSession();

    // Tự động kiểm tra bài tập mới mỗi 3 phút khi học viên đang mở trang để Mèo Quản Lý bật nhắc ngay
    setInterval(() => {
      if (document.visibilityState === 'visible' && state.mode === 'student' && !state.teacherPreview && state.student) {
        loadStudentProfileData();
      }
    }, 3 * 60 * 1000);

    // Tự động cập nhật nền tiến độ làm bài tập & Radar cho Giáo viên mỗi 2 phút (không làm mất nội dung đang gõ / đóng modal)
    setInterval(() => {
      if (document.visibilityState !== 'visible' || state.mode !== 'teacher' || state.teacherPreview || !state.teacher) return;
      const modal = $('app-modal');
      if (modal && !modal.classList.contains('hidden')) return;
      const activeTag = document.activeElement && document.activeElement.tagName;
      if (activeTag === 'INPUT' || activeTag === 'TEXTAREA' || activeTag === 'SELECT') return;
      loadTeacherDashboardData({ silent: true });
    }, 2 * 60 * 1000);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
