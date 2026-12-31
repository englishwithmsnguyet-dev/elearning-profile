/**
 * ============================================================================
 * EXERCISE PRESETS CATALOG – ENGLISH WITH MISS NGUYET
 * Danh sách bài tập chính xác 1-1 với từng trang web kỹ năng để:
 * 1) Cô chọn bài giao chỉ trong 1 click (không cần gõ tay)
 * 2) Hệ thống đối chiếu chính xác 100% bài nộp điểm của học viên
 * ============================================================================
 */
window.EXERCISE_PRESETS = {
  vstepbasicwriting: [
    // Chương 1: Thành phần & Cấu trúc câu
    { group: 'Chương 1 • Thành phần câu cơ bản', title: 'CHƯƠNG 1 (THÀNH PHẦN CÂU) – TẤT CẢ BÀI TẬP (BÀI 1–5)', requireAll: true, match: ['BÀI 1: XÁC ĐỊNH CHỦ NGỮ', 'BÀI 2: XÁC ĐỊNH TÂN NGỮ', 'BÀI 3: PHÂN BIỆT TÂN NGỮ', 'BÀI 4: NHẬN DIỆN TRẠNG NGỮ', 'BÀI 5: PHÂN TÍCH ĐẦY ĐỦ CẤU TRÚC CÂU'] },
    { group: 'Chương 1 • Thành phần câu cơ bản', title: 'CHƯƠNG 1 (THÀNH PHẦN CÂU) – BÀI TẬP 1: XÁC ĐỊNH CHỦ NGỮ (SUBJECT)', match: ['BÀI 1: XÁC ĐỊNH CHỦ NGỮ'] },
    { group: 'Chương 1 • Thành phần câu cơ bản', title: 'CHƯƠNG 1 (THÀNH PHẦN CÂU) – BÀI TẬP 2: XÁC ĐỊNH TÂN NGỮ (OBJECT)', match: ['BÀI 2: XÁC ĐỊNH TÂN NGỮ'] },
    { group: 'Chương 1 • Thành phần câu cơ bản', title: 'CHƯƠNG 1 (THÀNH PHẦN CÂU) – BÀI TẬP 3: PHÂN BIỆT TÂN NGỮ (O) & BỔ NGỮ (C)', match: ['BÀI 3: PHÂN BIỆT TÂN NGỮ'] },
    { group: 'Chương 1 • Thành phần câu cơ bản', title: 'CHƯƠNG 1 (THÀNH PHẦN CÂU) – BÀI TẬP 4: NHẬN DIỆN TRẠNG NGỮ (ADVERBIAL)', match: ['BÀI 4: NHẬN DIỆN TRẠNG NGỮ'] },
    { group: 'Chương 1 • Thành phần câu cơ bản', title: 'CHƯƠNG 1 (THÀNH PHẦN CÂU) – BÀI TẬP 5: PHÂN TÍCH CẤU TRÚC CÂU S-V-O-C-A', match: ['BÀI 5: PHÂN TÍCH ĐẦY ĐỦ CẤU TRÚC CÂU'] },

    // Chủ điểm 01: Danh từ
    { group: 'Chủ điểm 01 • Danh từ (Nouns)', title: 'CHỦ ĐIỂM 01 (DANH TỪ) – TẤT CẢ BÀI TẬP TRONG TÀI LIỆU (BÀI 1–3)', requireAll: true, match: ['BÀI 1 (TRONG TÀI LIỆU)', 'BÀI 2 (TRONG TÀI LIỆU)', 'BÀI 3 (TRONG TÀI LIỆU)'] },
    { group: 'Chủ điểm 01 • Danh từ (Nouns)', title: 'CHỦ ĐIỂM 01 (DANH TỪ) – TẤT CẢ BÀI TẬP LÀM THÊM (BÀI 1–3)', requireAll: true, match: ['BÀI TẬP THÊM 1 (DANH TỪ)', 'BÀI TẬP THÊM 2 (DANH TỪ)', 'BÀI TẬP THÊM 3 (DANH TỪ)'] },
    { group: 'Chủ điểm 01 • Danh từ (Nouns)', title: 'CHỦ ĐIỂM 01 (DANH TỪ) – BÀI TẬP TRONG TÀI LIỆU • BÀI 1: PHÂN LOẠI DANH TỪ', match: ['BÀI 1 (TRONG TÀI LIỆU)'] },
    { group: 'Chủ điểm 01 • Danh từ (Nouns)', title: 'CHỦ ĐIỂM 01 (DANH TỪ) – BÀI TẬP TRONG TÀI LIỆU • BÀI 2: XÁC ĐỊNH & SỬA LỖI', match: ['BÀI 2 (TRONG TÀI LIỆU)'] },
    { group: 'Chủ điểm 01 • Danh từ (Nouns)', title: 'CHỦ ĐIỂM 01 (DANH TỪ) – BÀI TẬP TRONG TÀI LIỆU • BÀI 3: DỊCH CỤM DANH TỪ', match: ['BÀI 3 (TRONG TÀI LIỆU)'] },
    { group: 'Chủ điểm 01 • Danh từ (Nouns)', title: 'CHỦ ĐIỂM 01 (DANH TỪ) – BÀI TẬP THÊM • BÀI 1: PHÂN LOẠI DANH TỪ', match: ['BÀI TẬP THÊM 1 (DANH TỪ)'] },
    { group: 'Chủ điểm 01 • Danh từ (Nouns)', title: 'CHỦ ĐIỂM 01 (DANH TỪ) – BÀI TẬP THÊM • BÀI 2: DỊCH CỤM DANH TỪ', match: ['BÀI TẬP THÊM 2 (DANH TỪ)'] },
    { group: 'Chủ điểm 01 • Danh từ (Nouns)', title: 'CHỦ ĐIỂM 01 (DANH TỪ) – BÀI TẬP THÊM • BÀI 3: DỊCH CÂU (CỤM DANH TỪ)', match: ['BÀI TẬP THÊM 3 (DANH TỪ)'] },

    // Chủ điểm 02: Đại từ
    { group: 'Chủ điểm 02 • Đại từ (Pronouns)', title: 'CHỦ ĐIỂM 02 (ĐẠI TỪ) – TẤT CẢ BÀI TẬP LÀM THÊM (BÀI 1–3)', requireAll: true, match: ['BÀI TẬP THÊM 1 (ĐẠI TỪ)', 'BÀI TẬP THÊM 2 (ĐẠI TỪ)', 'BÀI TẬP THÊM 3 (ĐIỀN LÁ THƯ)'] },
    { group: 'Chủ điểm 02 • Đại từ (Pronouns)', title: 'CHỦ ĐIỂM 02 (ĐẠI TỪ) – TẤT CẢ BÀI TẬP (TÀI LIỆU + THÊM)', match: ['BÀI TẬP ÁP DỤNG (TRONG TÀI LIỆU)', 'BÀI TẬP THÊM 1 (ĐẠI TỪ)', 'BÀI TẬP THÊM 2 (ĐẠI TỪ)', 'BÀI TẬP THÊM 3 (ĐIỀN LÁ THƯ)', 'ĐẠI TỪ'] },
    { group: 'Chủ điểm 02 • Đại từ (Pronouns)', title: 'CHỦ ĐIỂM 02 (ĐẠI TỪ) – BÀI TẬP TRONG TÀI LIỆU • BÀI ÁP DỤNG 1 (ĐIỀN ĐẠI TỪ)', match: ['BÀI TẬP ÁP DỤNG (TRONG TÀI LIỆU)'] },
    { group: 'Chủ điểm 02 • Đại từ (Pronouns)', title: 'CHỦ ĐIỂM 02 (ĐẠI TỪ) – BÀI TẬP THÊM • BÀI 1: TRẮC NGHIỆM ĐẠI TỪ & SỞ HỮU', match: ['BÀI TẬP THÊM 1 (ĐẠI TỪ)'] },
    { group: 'Chủ điểm 02 • Đại từ (Pronouns)', title: 'CHỦ ĐIỂM 02 (ĐẠI TỪ) – BÀI TẬP THÊM • BÀI 2: DÙNG THIS / THESE NỐI CÂU', match: ['BÀI TẬP THÊM 2 (ĐẠI TỪ)'] },
    { group: 'Chủ điểm 02 • Đại từ (Pronouns)', title: 'CHỦ ĐIỂM 02 (ĐẠI TỪ) – BÀI TẬP THÊM • BÀI 3: ĐIỀN ĐẠI TỪ VÀO LÁ THƯ', match: ['BÀI TẬP THÊM 3 (ĐIỀN LÁ THƯ)'] },

    // Chủ điểm 03: Động từ & 5 Thì
    { group: 'Chủ điểm 03 • Động từ (Verbs)', title: 'CHỦ ĐIỂM 03 (ĐỘNG TỪ) – TẤT CẢ BÀI TẬP TRONG TÀI LIỆU (BÀI 1–4)', requireAll: true, match: ['BÀI 1 (ĐỘNG TỪ TRONG SÁCH)', 'BÀI 2 (ĐỘNG TỪ TRONG SÁCH)', 'BÀI 3 (ĐỘNG TỪ TRONG SÁCH)', 'BÀI 4 (LUYỆN TẬP CHUNG)'] },
    { group: 'Chủ điểm 03 • Động từ (Verbs)', title: 'CHỦ ĐIỂM 03 (ĐỘNG TỪ) – TẤT CẢ BÀI TẬP LÀM THÊM (BÀI 1–4)', requireAll: true, match: ['BÀI 4 (ĐỘNG TỪ)', 'BÀI 5 (ĐỘNG TỪ)', 'BÀI 3 (ĐỘNG TỪ KHIẾM KHUYẾT)', 'BÀI 6 (ĐỘNG TỪ)'] },
    { group: 'Chủ điểm 03 • Động từ (Verbs)', title: 'CHỦ ĐIỂM 03 (ĐỘNG TỪ) – TẤT CẢ 5 BÀI THÌ (EXERCISE 01–05)', requireAll: true, match: ['EXERCISE 01: PRESENT SIMPLE TENSE', 'EXERCISE 02: PRESENT CONTINUOUS TENSE', 'EXERCISE 03: SIMPLE PAST TENSE', 'EXERCISE 04: PRESENT PERFECT TENSE', 'EXERCISE 05: SIMPLE FUTURE TENSE'] },
    { group: 'Chủ điểm 03 • Động từ (Verbs)', title: 'CHỦ ĐIỂM 03 (ĐỘNG TỪ) – BÀI TẬP TRONG TÀI LIỆU • BÀI 1: ĐỘNG TỪ THƯỜNG', match: ['BÀI 1 (ĐỘNG TỪ TRONG SÁCH)'] },
    { group: 'Chủ điểm 03 • Động từ (Verbs)', title: 'CHỦ ĐIỂM 03 (ĐỘNG TỪ) – BÀI TẬP TRONG TÀI LIỆU • BÀI 2: ĐỘNG TỪ TO-BE', match: ['BÀI 2 (ĐỘNG TỪ TRONG SÁCH)'] },
    { group: 'Chủ điểm 03 • Động từ (Verbs)', title: 'CHỦ ĐIỂM 03 (ĐỘNG TỪ) – BÀI TẬP TRONG TÀI LIỆU • BÀI 3: ĐỘNG TỪ KHIẾM KHUYẾT', match: ['BÀI 3 (ĐỘNG TỪ TRONG SÁCH)'] },
    { group: 'Chủ điểm 03 • Động từ (Verbs)', title: 'CHỦ ĐIỂM 03 (ĐỘNG TỪ) – BÀI TẬP TRONG TÀI LIỆU • BÀI 4: LUYỆN TẬP CHUNG', match: ['BÀI 4 (LUYỆN TẬP CHUNG)'] },
    { group: 'Chủ điểm 03 • Động từ (Verbs)', title: 'CHỦ ĐIỂM 03 (ĐỘNG TỪ) – BÀI TẬP THÊM • EXERCISE 01: THÌ HIỆN TẠI ĐƠN', match: ['EXERCISE 01: PRESENT SIMPLE TENSE'] },
    { group: 'Chủ điểm 03 • Động từ (Verbs)', title: 'CHỦ ĐIỂM 03 (ĐỘNG TỪ) – BÀI TẬP THÊM • EXERCISE 02: THÌ HIỆN TẠI TIẾP DIỄN', match: ['EXERCISE 02: PRESENT CONTINUOUS TENSE'] },
    { group: 'Chủ điểm 03 • Động từ (Verbs)', title: 'CHỦ ĐIỂM 03 (ĐỘNG TỪ) – BÀI TẬP THÊM • EXERCISE 03: THÌ QUÁ KHỨ ĐƠN', match: ['EXERCISE 03: SIMPLE PAST TENSE'] },
    { group: 'Chủ điểm 03 • Động từ (Verbs)', title: 'CHỦ ĐIỂM 03 (ĐỘNG TỪ) – BÀI TẬP THÊM • EXERCISE 04: THÌ HIỆN TẠI HOÀN THÀNH', match: ['EXERCISE 04: PRESENT PERFECT TENSE'] },
    { group: 'Chủ điểm 03 • Động từ (Verbs)', title: 'CHỦ ĐIỂM 03 (ĐỘNG TỪ) – BÀI TẬP THÊM • EXERCISE 05: THÌ TƯƠNG LAI ĐƠN', match: ['EXERCISE 05: SIMPLE FUTURE TENSE'] },
    { group: 'Chủ điểm 03 • Động từ (Verbs)', title: 'CHỦ ĐIỂM 03 (ĐỘNG TỪ) – BÀI TẬP THÊM • BÀI 1: SỰ HÒA HỢP CHỦ - VỊ', match: ['BÀI 4 (ĐỘNG TỪ)'] },
    { group: 'Chủ điểm 03 • Động từ (Verbs)', title: 'CHỦ ĐIỂM 03 (ĐỘNG TỪ) – BÀI TẬP THÊM • BÀI 2: SỬA LỖI SAI THÌ / ĐỘNG TỪ', match: ['BÀI 5 (ĐỘNG TỪ)'] },
    { group: 'Chủ điểm 03 • Động từ (Verbs)', title: 'CHỦ ĐIỂM 03 (ĐỘNG TỪ) – BÀI TẬP THÊM • BÀI 3: ĐỘNG TỪ KHIẾM KHUYẾT', match: ['BÀI 3 (ĐỘNG TỪ KHIẾM KHUYẾT)'] },
    { group: 'Chủ điểm 03 • Động từ (Verbs)', title: 'CHỦ ĐIỂM 03 (ĐỘNG TỪ) – BÀI TẬP THÊM • BÀI 4: ĐIỀN TỪ VÀO ĐOẠN VĂN', match: ['BÀI 6 (ĐỘNG TỪ)'] },

    // Chủ điểm 04: Giới từ
    { group: 'Chủ điểm 04 • Giới từ (Prepositions)', title: 'CHỦ ĐIỂM 04 (GIỚI TỪ) – TẤT CẢ BÀI TẬP TRONG TÀI LIỆU (BÀI ÁP DỤNG 1–2)', requireAll: true, match: ['BÀI ÁP DỤNG 1 (GIỚI TỪ)', 'BÀI ÁP DỤNG 2 (GIỚI TỪ)'] },
    { group: 'Chủ điểm 04 • Giới từ (Prepositions)', title: 'CHỦ ĐIỂM 04 (GIỚI TỪ) – TẤT CẢ BÀI TẬP LÀM THÊM (BÀI 1–7)', requireAll: true, match: ['BÀI 1 (GIỚI TỪ)', 'BÀI 2 (GIỚI TỪ)', 'BÀI 3 (GIỚI TỪ)', 'BÀI 4 (GIỚI TỪ)', 'BÀI 5 (GIỚI TỪ)', 'BÀI 6 (GIỚI TỪ)', 'BÀI 7 (GIỚI TỪ)'] },
    { group: 'Chủ điểm 04 • Giới từ (Prepositions)', title: 'CHỦ ĐIỂM 04 (GIỚI TỪ) – BÀI TẬP LÀM THÊM • PHẦN A (BÀI 1–5)', requireAll: true, match: ['BÀI 1 (GIỚI TỪ)', 'BÀI 2 (GIỚI TỪ)', 'BÀI 3 (GIỚI TỪ)', 'BÀI 4 (GIỚI TỪ)', 'BÀI 5 (GIỚI TỪ)'] },
    { group: 'Chủ điểm 04 • Giới từ (Prepositions)', title: 'CHỦ ĐIỂM 04 (GIỚI TỪ) – BÀI TẬP LÀM THÊM • PHẦN B (BÀI 6–7)', requireAll: true, match: ['BÀI 6 (GIỚI TỪ)', 'BÀI 7 (GIỚI TỪ)'] },
    { group: 'Chủ điểm 04 • Giới từ (Prepositions)', title: 'CHỦ ĐIỂM 04 (GIỚI TỪ) – BÀI TẬP TRONG TÀI LIỆU • BÀI ÁP DỤNG 1 (THỜI GIAN)', match: ['BÀI ÁP DỤNG 1 (GIỚI TỪ)'] },
    { group: 'Chủ điểm 04 • Giới từ (Prepositions)', title: 'CHỦ ĐIỂM 04 (GIỚI TỪ) – BÀI TẬP TRONG TÀI LIỆU • BÀI ÁP DỤNG 2 (NƠI CHỐN)', match: ['BÀI ÁP DỤNG 2 (GIỚI TỪ)'] },
    { group: 'Chủ điểm 04 • Giới từ (Prepositions)', title: 'CHỦ ĐIỂM 04 (GIỚI TỪ) – BÀI TẬP THÊM • BÀI 1: THỜI GIAN & ĐỊA ĐIỂM', match: ['BÀI 1 (GIỚI TỪ)', 'EXERCISE 01: THỜI GIAN & ĐỊA ĐIỂM', 'EXERCISE 01: GIỚI TỪ'] },
    { group: 'Chủ điểm 04 • Giới từ (Prepositions)', title: 'CHỦ ĐIỂM 04 (GIỚI TỪ) – BÀI TẬP THÊM • BÀI 2: HƯỚNG ĐI & LÝ DO / MỤC ĐÍCH', match: ['BÀI 2 (GIỚI TỪ)', 'EXERCISE 02: HƯỚNG ĐI & LÝ DO', 'EXERCISE 02: GIỚI TỪ'] },
    { group: 'Chủ điểm 04 • Giới từ (Prepositions)', title: 'CHỦ ĐIỂM 04 (GIỚI TỪ) – BÀI TẬP THÊM • BÀI 3: ĐỘNG TỪ + GIỚI TỪ', match: ['BÀI 3 (GIỚI TỪ)', 'EXERCISE 03: VERB + PREPOSITION', 'EXERCISE 03: CỤM ĐỘNG TỪ'] },
    { group: 'Chủ điểm 04 • Giới từ (Prepositions)', title: 'CHỦ ĐIỂM 04 (GIỚI TỪ) – BÀI TẬP THÊM • BÀI 4: GIỚI TỪ + V-ING', match: ['BÀI 4 (GIỚI TỪ)', 'EXERCISE 04: GIỚI TỪ + V-ING', 'EXERCISE 04: CẤU TRÚC GIỚI TỪ'] },
    { group: 'Chủ điểm 04 • Giới từ (Prepositions)', title: 'CHỦ ĐIỂM 04 (GIỚI TỪ) – BÀI TẬP THÊM • BÀI 5: CHỌN GIỚI TỪ ĐÚNG', match: ['BÀI 5 (GIỚI TỪ)', 'BÀI THÊM 1 (CHỌN TỪ)'] },
    { group: 'Chủ điểm 04 • Giới từ (Prepositions)', title: 'CHỦ ĐIỂM 04 (GIỚI TỪ) – BÀI TẬP THÊM • BÀI 6: DỊCH CÂU TỔNG HỢP 1', match: ['BÀI 6 (GIỚI TỪ)', 'LUYỆN TẬP CHUNG 1'] },
    { group: 'Chủ điểm 04 • Giới từ (Prepositions)', title: 'CHỦ ĐIỂM 04 (GIỚI TỪ) – BÀI TẬP THÊM • BÀI 7: DỊCH CÂU TỔNG HỢP 2', match: ['BÀI 7 (GIỚI TỪ)', 'LUYỆN TẬP CHUNG 2'] },

    // Chủ điểm 05: Tính từ
    { group: 'Chủ điểm 05 • Tính từ (Adjectives)', title: 'CHỦ ĐIỂM 05 (TÍNH TỪ) – TẤT CẢ BÀI TẬP TRONG TÀI LIỆU (BÀI 1–2)', requireAll: true, match: ['BÀI 1 (TÍNH TỪ TRONG TÀI LIỆU)', 'BÀI 2 (TÍNH TỪ TRONG TÀI LIỆU)'] },
    { group: 'Chủ điểm 05 • Tính từ (Adjectives)', title: 'CHỦ ĐIỂM 05 (TÍNH TỪ) – TẤT CẢ BÀI TẬP LÀM THÊM (BÀI 1–2)', requireAll: true, match: ['BÀI TẬP THÊM 1 (TÍNH TỪ)', 'BÀI TẬP THÊM 2 (TÍNH TỪ)'] },
    { group: 'Chủ điểm 05 • Tính từ (Adjectives)', title: 'CHỦ ĐIỂM 05 (TÍNH TỪ) – BÀI TẬP TRONG TÀI LIỆU • BÀI 1: CỤM DANH TỪ', match: ['BÀI 1 (TÍNH TỪ TRONG TÀI LIỆU)'] },
    { group: 'Chủ điểm 05 • Tính từ (Adjectives)', title: 'CHỦ ĐIỂM 05 (TÍNH TỪ) – BÀI TẬP TRONG TÀI LIỆU • BÀI 2: DỊCH CÂU', match: ['BÀI 2 (TÍNH TỪ TRONG TÀI LIỆU)'] },
    { group: 'Chủ điểm 05 • Tính từ (Adjectives)', title: 'CHỦ ĐIỂM 05 (TÍNH TỪ) – BÀI TẬP THÊM • BÀI 1: CHỌN TỪ ĐÚNG', match: ['BÀI TẬP THÊM 1 (TÍNH TỪ)'] },
    { group: 'Chủ điểm 05 • Tính từ (Adjectives)', title: 'CHỦ ĐIỂM 05 (TÍNH TỪ) – BÀI TẬP THÊM • BÀI 2: DỊCH CÂU', match: ['BÀI TẬP THÊM 2 (TÍNH TỪ)'] },

    // Chủ điểm 06: Trạng từ
    { group: 'Chủ điểm 06 • Trạng từ (Adverbs)', title: 'CHỦ ĐIỂM 06 (TRẠNG TỪ) – TẤT CẢ BÀI TẬP TRONG TÀI LIỆU (4 BÀI)', requireAll: true, match: ['BÀI 1 (TRẠNG TỪ TRONG TÀI LIỆU)', 'BÀI TẬP ÁP DỤNG 2 (CHỌN TRẠNG TỪ)', 'EXERCISE 1 (TRẠNG TỪ)', 'EXERCISE 2 (TRẠNG TỪ)'] },
    { group: 'Chủ điểm 06 • Trạng từ (Adverbs)', title: 'CHỦ ĐIỂM 06 (TRẠNG TỪ) – TẤT CẢ BÀI TẬP LÀM THÊM (BÀI 1–3)', requireAll: true, match: ['BÀI TẬP THÊM 1 (TRẠNG TỪ)', 'BÀI TẬP THÊM 2 (TRẠNG TỪ)', 'BÀI TẬP THÊM 3 (TRẠNG TỪ)'] },
    { group: 'Chủ điểm 06 • Trạng từ (Adverbs)', title: 'CHỦ ĐIỂM 06 (TRẠNG TỪ) – BÀI TẬP TRONG TÀI LIỆU • BÀI ÁP DỤNG 1: DỊCH CÂU', match: ['BÀI 1 (TRẠNG TỪ TRONG TÀI LIỆU)'] },
    { group: 'Chủ điểm 06 • Trạng từ (Adverbs)', title: 'CHỦ ĐIỂM 06 (TRẠNG TỪ) – BÀI TẬP TRONG TÀI LIỆU • BÀI ÁP DỤNG 2: CHỌN TRẠNG TỪ', match: ['BÀI TẬP ÁP DỤNG 2 (CHỌN TRẠNG TỪ)'] },
    { group: 'Chủ điểm 06 • Trạng từ (Adverbs)', title: 'CHỦ ĐIỂM 06 (TRẠNG TỪ) – BÀI TẬP TRONG TÀI LIỆU • LUYỆN TẬP CHUNG (EXERCISE 1)', match: ['EXERCISE 1 (TRẠNG TỪ)'] },
    { group: 'Chủ điểm 06 • Trạng từ (Adverbs)', title: 'CHỦ ĐIỂM 06 (TRẠNG TỪ) – BÀI TẬP TRONG TÀI LIỆU • LUYỆN TẬP CHUNG (EXERCISE 2)', match: ['EXERCISE 2 (TRẠNG TỪ)'] },
    { group: 'Chủ điểm 06 • Trạng từ (Adverbs)', title: 'CHỦ ĐIỂM 06 (TRẠNG TỪ) – BÀI TẬP TRONG TÀI LIỆU • LUYỆN TẬP CHUNG (CẢ 2 BÀI)', match: ['EXERCISE 1 (TRẠNG TỪ)', 'EXERCISE 2 (TRẠNG TỪ)'] },
    { group: 'Chủ điểm 06 • Trạng từ (Adverbs)', title: 'CHỦ ĐIỂM 06 (TRẠNG TỪ) – BÀI TẬP THÊM • BÀI 1: TRẮC NGHIỆM', match: ['BÀI TẬP THÊM 1 (TRẠNG TỪ)'] },
    { group: 'Chủ điểm 06 • Trạng từ (Adverbs)', title: 'CHỦ ĐIỂM 06 (TRẠNG TỪ) – BÀI TẬP THÊM • BÀI 2: DỊCH CÂU', match: ['BÀI TẬP THÊM 2 (TRẠNG TỪ)'] },
    { group: 'Chủ điểm 06 • Trạng từ (Adverbs)', title: 'CHỦ ĐIỂM 06 (TRẠNG TỪ) – BÀI TẬP THÊM • BÀI 3: TÌM LỖI SAI', match: ['BÀI TẬP THÊM 3 (TRẠNG TỪ)'] },

    // Chủ điểm 07: Từ nối / Liên từ
    { group: 'Chủ điểm 07 • Từ nối / Liên từ', title: 'CHỦ ĐIỂM 07 (TỪ NỐI) – TẤT CẢ BÀI TẬP TRONG TÀI LIỆU (BÀI 1–3)', requireAll: true, match: ['BÀI 1 (LIÊN TỪ)', 'BÀI 2 (HOÀN THÀNH CÂU)', 'BÀI 3 (TỪ LIÊN KẾT)'] },
    { group: 'Chủ điểm 07 • Từ nối / Liên từ', title: 'CHỦ ĐIỂM 07 (TỪ NỐI) – TẤT CẢ BÀI TẬP LÀM THÊM (BÀI 1–2)', requireAll: true, match: ['BÀI 1 (TRẮC NGHIỆM TỪ NỐI)', 'BÀI 2 (DỊCH CÂU NÂNG CAO)'] },
    { group: 'Chủ điểm 07 • Từ nối / Liên từ', title: 'CHỦ ĐIỂM 07 (TỪ NỐI) – BÀI TẬP TRONG TÀI LIỆU • BÀI 1: DỊCH CÂU LIÊN TỪ', match: ['BÀI 1 (LIÊN TỪ)'] },
    { group: 'Chủ điểm 07 • Từ nối / Liên từ', title: 'CHỦ ĐIỂM 07 (TỪ NỐI) – BÀI TẬP TRONG TÀI LIỆU • BÀI 2: HOÀN THÀNH CÂU', match: ['BÀI 2 (HOÀN THÀNH CÂU)'] },
    { group: 'Chủ điểm 07 • Từ nối / Liên từ', title: 'CHỦ ĐIỂM 07 (TỪ NỐI) – BÀI TẬP TRONG TÀI LIỆU • BÀI 3: NỐI CÂU TỪ LIÊN KẾT', match: ['BÀI 3 (TỪ LIÊN KẾT)'] },
    { group: 'Chủ điểm 07 • Từ nối / Liên từ', title: 'CHỦ ĐIỂM 07 (TỪ NỐI) – BÀI TẬP THÊM • BÀI 1: TRẮC NGHIỆM TỪ NỐI', match: ['BÀI 1 (TRẮC NGHIỆM TỪ NỐI)'] },
    { group: 'Chủ điểm 07 • Từ nối / Liên từ', title: 'CHỦ ĐIỂM 07 (TỪ NỐI) – BÀI TẬP THÊM • BÀI 2: DỊCH CÂU NÂNG CAO', match: ['BÀI 2 (DỊCH CÂU NÂNG CAO)'] }
  ],

  vsteplistening: [
    ...Array.from({ length: 4 }, (_, i) => {
      const n = String(i + 1).padStart(2, '0');
      return { group: 'PART 01 • Short Talks', title: `PART 01 – PRACTICE ${n}`, match: [`PART 01 - PRACTICE ${n}`] };
    }),
    ...Array.from({ length: 8 }, (_, i) => {
      const n = String(i + 1).padStart(2, '0');
      return { group: 'PART 02 • Long Conversations', title: `PART 02 – PRACTICE ${n}`, match: [`PART 02 - PRACTICE ${n}`] };
    }),
    ...Array.from({ length: 5 }, (_, i) => {
      const n = String(i + 1).padStart(2, '0');
      return { group: 'PART 03 • Talks & Lectures', title: `PART 03 – PRACTICE ${n}`, match: [`PART 03 - PRACTICE ${n}`] };
    })
  ],

  vstepreadingskills: [],

  vstepspeakingmocktests: Array.from({ length: 20 }, (_, i) => {
    const n = String(i + 1).padStart(2, '0');
    return { group: 'Bộ đề Speaking Mock Tests (20 đề)', title: `SPEAKING MOCK TEST ${n}`, match: [`TEST ${n}`] };
  }),
  vstepwritingmocktests: Array.from({ length: 15 }, (_, i) => {
    const n = String(i + 1).padStart(2, '0');
    return { group: 'Bộ đề Writing Mock Tests', title: `WRITING MOCK TEST ${n}`, match: [`TEST ${n}`] };
  }),
  vsteplisteningmocktests: Array.from({ length: 15 }, (_, i) => {
    const n = String(i + 1).padStart(2, '0');
    return { group: 'Bộ đề Listening Mock Tests', title: `LISTENING MOCK TEST ${n}`, match: [`TEST ${n}`] };
  }),
  vstepreadingmocktests: Array.from({ length: 15 }, (_, i) => {
    const n = String(i + 1).padStart(2, '0');
    return { group: 'Bộ đề Reading Mock Tests', title: `READING MOCK TEST ${n}`, match: [`TEST ${n}`] };
  }),
  vstepmocktests: Array.from({ length: 10 }, (_, i) => {
    const n = String(i + 1).padStart(2, '0');
    return { group: 'Đề thi thử 4 kỹ năng', title: `VSTEP FULL MOCK TEST ${n}`, match: [`TEST ${n}`] };
  }),
  toeicplacementtest: Array.from({ length: 6 }, (_, i) => {
    const n = String(i + 1).padStart(2, '0');
    return { group: 'Đề thi thử TOEIC 2 kỹ năng', title: `TOEIC TEST ${n}`, match: [`TEST ${n}`] };
  }),
  toeicreadingpart5: [
    // PART 05 • 13 Chủ điểm kiến thức & BTVN
    { group: 'PART 05 • Kiến thức & BTVN (13 chủ điểm)', title: 'PART 05 – CHỦ ĐIỂM 01: DANH TỪ (NOUNS)', match: ['DANH TỪ (NOUNS)', 'DANH TỪ', 'NOUNS'] },
    { group: 'PART 05 • Kiến thức & BTVN (13 chủ điểm)', title: 'PART 05 – CHỦ ĐIỂM 02: ĐỘNG TỪ (VERBS)', match: ['ĐỘNG TỪ (VERBS)', 'ĐỘNG TỪ', 'VERBS'] },
    { group: 'PART 05 • Kiến thức & BTVN (13 chủ điểm)', title: 'PART 05 – CHỦ ĐIỂM 03: TÍNH TỪ (ADJECTIVES)', match: ['TÍNH TỪ (ADJECTIVES)', 'TÍNH TỪ', 'ADJECTIVES'] },
    { group: 'PART 05 • Kiến thức & BTVN (13 chủ điểm)', title: 'PART 05 – CHỦ ĐIỂM 04: TRẠNG TỪ (ADVERBS)', match: ['TRẠNG TỪ (ADVERBS)', 'TRẠNG TỪ', 'ADVERBS'] },
    { group: 'PART 05 • Kiến thức & BTVN (13 chủ điểm)', title: 'PART 05 – CHỦ ĐIỂM 05: CÂU BỊ ĐỘNG (PASSIVE VOICE)', match: ['CÂU BỊ ĐỘNG', 'PASSIVE VOICE'] },
    { group: 'PART 05 • Kiến thức & BTVN (13 chủ điểm)', title: 'PART 05 – CHỦ ĐIỂM 06: MỆNH ĐỀ QUAN HỆ (RELATIVE CLAUSES)', match: ['MỆNH ĐỀ QUAN HỆ', 'RELATIVE CLAUSES'] },
    { group: 'PART 05 • Kiến thức & BTVN (13 chủ điểm)', title: 'PART 05 – CHỦ ĐIỂM 07: SỰ HÒA HỢP CHỦ - VỊ (S-V AGREEMENT)', match: ['HÒA HỢP CHỦ', 'SUBJECT-VERB AGREEMENT'] },
    { group: 'PART 05 • Kiến thức & BTVN (13 chủ điểm)', title: 'PART 05 – CHỦ ĐIỂM 08: GERUNDS & INFINITIVES (V-ING / TO-V)', match: ['DANH ĐỘNG TỪ', 'GERUNDS', 'INFINITIVES'] },
    { group: 'PART 05 • Kiến thức & BTVN (13 chủ điểm)', title: 'PART 05 – CHỦ ĐIỂM 09: LIÊN TỪ (CONJUNCTIONS)', match: ['LIÊN TỪ (CONJUNCTIONS)', 'LIÊN TỪ', 'CONJUNCTIONS'] },
    { group: 'PART 05 • Kiến thức & BTVN (13 chủ điểm)', title: 'PART 05 – CHỦ ĐIỂM 10: GIỚI TỪ (PREPOSITIONS)', match: ['GIỚI TỪ (PREPOSITIONS)', 'GIỚI TỪ', 'PREPOSITIONS'] },
    { group: 'PART 05 • Kiến thức & BTVN (13 chủ điểm)', title: 'PART 05 – CHỦ ĐIỂM 11: TỪ HẠN ĐỊNH & SỐ LƯỢNG (DETERMINERS)', match: ['TỪ HẠN ĐỊNH', 'DETERMINERS', 'QUANTIFIERS'] },
    { group: 'PART 05 • Kiến thức & BTVN (13 chủ điểm)', title: 'PART 05 – CHỦ ĐIỂM 12: SO SÁNH (COMPARISONS)', match: ['SO SÁNH (COMPARISONS)', 'SO SÁNH', 'COMPARISONS'] },
    { group: 'PART 05 • Kiến thức & BTVN (13 chủ điểm)', title: 'PART 05 – CHỦ ĐIỂM 13: LỰA CHỌN TỪ VỰNG (WORD CHOICE)', match: ['LỰA CHỌN TỪ VỰNG', 'WORD CHOICE'] },

    // PART 05 • 4 Bài ôn tập + 10 Đề ETS 2024
    ...Array.from({ length: 4 }, (_, i) => {
      const n = String(i + 1).padStart(2, '0');
      return { group: 'PART 05 • Luyện tập & Đề thi thử (14 bài)', title: `PART 05 – BÀI ÔN TẬP ${n}`, match: [`BÀI ÔN TẬP ${n}`] };
    }),
    ...Array.from({ length: 10 }, (_, i) => {
      const n = String(i + 1).padStart(2, '0');
      return { group: 'PART 05 • Luyện tập & Đề thi thử (14 bài)', title: `PART 05 – ETS 2024 TEST ${n}`, match: [`PART 05 - ETS 2024 - TEST ${n}`, `ETS 2024 - TEST ${n}`, `ETS 2024 – TEST ${n}`, `ETS 2024 TEST ${n}`] };
    }),

    // PART 06 • 7 Chủ điểm kiến thức (khớp 1-1 web mới nhất)
    { group: 'PART 06 • Kiến thức trọng tâm (7 chủ điểm)', title: 'PART 06 – CHỦ ĐIỂM 01: DẠNG VĂN BẢN & ĐỌC LƯỚT', match: ['DẠNG VĂN BẢN', 'TEXT TYPES'] },
    { group: 'PART 06 • Kiến thức trọng tâm (7 chủ điểm)', title: 'PART 06 – CHỦ ĐIỂM 02: NGỮ PHÁP ĐẶC THÙ ĐOẠN', match: ['NGỮ PHÁP ĐẶC THÙ', 'GRAMMAR IN CONTEXT'] },
    { group: 'PART 06 • Kiến thức trọng tâm (7 chủ điểm)', title: 'PART 06 – CHỦ ĐIỂM 03: TỪ VỰNG & CỤM TỪ', match: ['TỪ VỰNG & CỤM TỪ', 'VOCABULARY & COLLOCATIONS'] },
    { group: 'PART 06 • Kiến thức trọng tâm (7 chủ điểm)', title: 'PART 06 – CHỦ ĐIỂM 04: NGỮ CẢNH & SẮC THÁI', match: ['NGỮ CẢNH & SẮC THÁI', 'CONTEXTUAL MEANING'] },
    { group: 'PART 06 • Kiến thức trọng tâm (7 chủ điểm)', title: 'PART 06 – CHỦ ĐIỂM 05: TỪ NỐI & ĐẠI TỪ THAY THẾ', match: ['TỪ NỐI & ĐẠI TỪ', 'ĐẠI TỪ THAY THẾ'] },
    { group: 'PART 06 • Kiến thức trọng tâm (7 chủ điểm)', title: 'PART 06 – CHỦ ĐIỂM 06: ĐIỀN CÂU HOÀN CHỈNH', match: ['ĐIỀN CÂU HOÀN CHỈNH', 'SENTENCE INSERTION'] },
    { group: 'PART 06 • Kiến thức trọng tâm (7 chủ điểm)', title: 'PART 06 – CHỦ ĐIỂM 07: CHIẾN THUẬT & THỰC CHIẾN', match: ['CHIẾN THUẬT & THỰC CHIẾN', 'TEST STRATEGIES'] },

    // PART 06 • 10 Đề ETS 2024
    ...Array.from({ length: 10 }, (_, i) => {
      const n = String(i + 1).padStart(2, '0');
      return { group: 'PART 06 • Luyện đề ETS 2024 (10 đề)', title: `PART 06 – ETS 2024 TEST ${n} (CÂU 131–146)`, match: [`PART 06 - ETS 2024 – TEST ${n}`, `PART 06 - ETS 2024 - TEST ${n}`, `ETS 2024 – TEST ${n}`, `ETS 2024 TEST ${n}`] };
    }),

    // PART 07 • Reading Comprehension
    { group: 'PART 07 • Reading Comprehension', title: 'PART 07 – TỔNG QUAN', match: ['PART 07 - TỔNG QUAN', 'PART 7 - TỔNG QUAN'] },
    { group: 'PART 07 • Reading Comprehension', title: 'PART 07 – NỘI DUNG KIẾN THỨC', match: ['PART 07 - NỘI DUNG KIẾN THỨC', 'PART 7 - NỘI DUNG KIẾN THỨC'] },
    { group: 'PART 07 • Reading Comprehension', title: 'PART 07 – LUYỆN TẬP', match: ['PART 07 - LUYỆN TẬP', 'PART 7 - LUYỆN TẬP', 'PART 7'] }
  ],
  toeicgrammar: [
    { group: 'Chặng 1 • Nền tảng cụm danh từ', title: 'CHỦ ĐIỂM 01: TỪ LOẠI (WORD FORMS)', match: ['TỪ LOẠI', 'WORD FORMS'] },
    { group: 'Chặng 1 • Nền tảng cụm danh từ', title: 'CHỦ ĐIỂM 02: ĐẠI TỪ (PRONOUNS)', match: ['ĐẠI TỪ', 'PRONOUNS'] },
    { group: 'Chặng 1 • Nền tảng cụm danh từ', title: 'CHỦ ĐIỂM 03: TỪ HẠN ĐỊNH & TỪ CHỈ SỐ LƯỢNG', match: ['TỪ HẠN ĐỊNH', 'DETERMINERS'] },
    { group: 'Chặng 2 • Trục động từ', title: 'CHỦ ĐIỂM 04: CÁC THÌ (VERB TENSES)', match: ['CÁC THÌ', 'VERB TENSES'] },
    { group: 'Chặng 2 • Trục động từ', title: 'CHỦ ĐIỂM 05: SỰ HÒA HỢP CHỦ NGỮ – ĐỘNG TỪ', match: ['HÒA HỢP', 'AGREEMENT'] },
    { group: 'Chặng 2 • Trục động từ', title: 'CHỦ ĐIỂM 06: CÂU BỊ ĐỘNG (PASSIVE VOICE)', match: ['BỊ ĐỘNG', 'PASSIVE'] },
    { group: 'Chặng 2 • Trục động từ', title: 'CHỦ ĐIỂM 07: DANH ĐỘNG TỪ & ĐỘNG TỪ NGUYÊN MẪU', match: ['GERUNDS', 'INFINITIVES', 'DANH ĐỘNG TỪ'] },
    { group: 'Chặng 2 • Trục động từ', title: 'CHỦ ĐIỂM 08: PHÂN TỪ & RÚT GỌN MỆNH ĐỀ', match: ['PHÂN TỪ', 'PARTICIPLES'] },
    { group: 'Chặng 3 • Liên kết & cấu trúc câu', title: 'CHỦ ĐIỂM 09: GIỚI TỪ (PREPOSITIONS)', match: ['GIỚI TỪ', 'PREPOSITIONS'] },
    { group: 'Chặng 3 • Liên kết & cấu trúc câu', title: 'CHỦ ĐIỂM 10: LIÊN TỪ & TRẠNG TỪ LIÊN KẾT', match: ['LIÊN TỪ', 'CONJUNCTIONS', 'TRANSITIONS'] },
    { group: 'Chặng 3 • Liên kết & cấu trúc câu', title: 'CHỦ ĐIỂM 11: MỆNH ĐỀ QUAN HỆ (RELATIVE CLAUSES)', match: ['MỆNH ĐỀ QUAN HỆ', 'RELATIVE CLAUSES'] },
    { group: 'Chặng 3 • Liên kết & cấu trúc câu', title: 'CHỦ ĐIỂM 12: SO SÁNH (COMPARISONS)', match: ['SO SÁNH', 'COMPARISONS'] },
    { group: 'Chặng 3 • Liên kết & cấu trúc câu', title: 'CHỦ ĐIỂM 13: CÂU ĐIỀU KIỆN & CÂU GIẢ ĐỊNH', match: ['ĐIỀU KIỆN', 'CONDITIONALS', 'SUBJUNCTIVE'] },
    { group: 'Chặng 4 • Nghĩa & Collocation', title: 'CHỦ ĐIỂM 14: LỰA CHỌN TỪ VỰNG (WORD CHOICE)', match: ['LỰA CHỌN TỪ VỰNG', 'WORD CHOICE', 'COLLOCATIONS'] }
  ],
  gettingtoknoweachother: [
    { group: 'Nhập môn • Làm quen & Giới thiệu', title: 'PERSONAL INFORMATION – THÔNG TIN CÁ NHÂN', match: ['PERSONAL INFORMATION', 'NAME'] },
    { group: 'Nhập môn • Làm quen & Giới thiệu', title: 'VOCABULARY – TỪ VỰNG GIỚI THIỆU BẢN THÂN', match: ['VOCABULARY'] },
    { group: 'Nhập môn • Làm quen & Giới thiệu', title: 'SELF-INTRODUCTION BUILDER – BÀI GIỚI THIỆU MẪU', match: ['SELF-INTRODUCTION', 'SAMPLE TEMPLATE'] }
  ],
  toeicspeaking: [
    { group: 'PART 01 (Q1–Q2) • Read a Text Aloud (6 bài)', title: 'PART 01 (Q1–Q2) – TẤT CẢ (BÀI 01–06)', match: ['PART 01', 'READ A TEXT ALOUD'] },
    ...Array.from({ length: 6 }, (_, i) => {
      const n = String(i + 1).padStart(2, '0');
      return { group: 'PART 01 (Q1–Q2) • Read a Text Aloud (6 bài)', title: `PART 01 (Q1–Q2) – BÀI ${n}`, match: ['PART 01', 'READ A TEXT ALOUD'] };
    }),
    { group: 'PART 02 (Q3–Q4) • Describe a Picture (19 tranh)', title: 'PART 02 (Q3–Q4) – TẤT CẢ (TRANH 01–19)', match: ['PART 02', 'DESCRIBE A PICTURE'] },
    ...Array.from({ length: 19 }, (_, i) => {
      const n = String(i + 1).padStart(2, '0');
      return { group: 'PART 02 (Q3–Q4) • Describe a Picture (19 tranh)', title: `PART 02 (Q3–Q4) – TRANH ${n}`, match: ['PART 02', 'DESCRIBE A PICTURE'] };
    })
  ],
  toeiclistening: Array.from({ length: 4 }, (_, i) => {
    const n = String(i + 1).padStart(2, '0');
    return { group: 'TOEIC Listening', title: `TOEIC LISTENING – PART ${n}`, match: [`PART ${n}`] };
  })
};

(function () {
  var sp1Items = [
    { group: '3 Dạng câu hỏi Speaking Part 01', title: 'YES / NO QUESTIONS', match: ['YES / NO', 'YES/NO'] },
    { group: '3 Dạng câu hỏi Speaking Part 01', title: 'CHOICE QUESTIONS', match: ['CHOICE QUESTIONS'] },
    { group: '3 Dạng câu hỏi Speaking Part 01', title: 'WH- QUESTIONS', match: ['WH- QUESTIONS', 'WH-QUESTIONS'] },
    { group: 'WH- Questions (6 từ để hỏi)', title: 'WH- QUESTIONS – WHAT', match: ['WH- QUESTIONS', 'WHAT'] },
    { group: 'WH- Questions (6 từ để hỏi)', title: 'WH- QUESTIONS – WHO', match: ['WH- QUESTIONS', 'WHO'] },
    { group: 'WH- Questions (6 từ để hỏi)', title: 'WH- QUESTIONS – WHEN', match: ['WH- QUESTIONS', 'WHEN'] },
    { group: 'WH- Questions (6 từ để hỏi)', title: 'WH- QUESTIONS – WHERE', match: ['WH- QUESTIONS', 'WHERE'] },
    { group: 'WH- Questions (6 từ để hỏi)', title: 'WH- QUESTIONS – WHY', match: ['WH- QUESTIONS', 'WHY'] },
    { group: 'WH- Questions (6 từ để hỏi)', title: 'WH- QUESTIONS – HOW', match: ['WH- QUESTIONS', 'HOW'] },
    { group: 'Tài liệu bổ trợ (Extra Materials)', title: 'BẢNG LỢI ÍCH', match: ['BẢNG LỢI ÍCH'] },
    { group: 'Tài liệu bổ trợ (Extra Materials)', title: 'BẢNG HOẠT ĐỘNG', match: ['BẢNG HOẠT ĐỘNG'] },
    { group: 'Tài liệu bổ trợ (Extra Materials)', title: 'TỪ VỰNG THEO CHỦ ĐỀ', match: ['TỪ VỰNG THEO CHỦ ĐỀ'] },
    { group: 'Luyện tập theo chủ đề (15 Đề)', title: 'TEST 01: STREET FOOD & COFFEE SHOPS', match: ['TEST 01', 'STREET FOOD'] },
    { group: 'Luyện tập theo chủ đề (15 Đề)', title: 'TEST 02: CHILDHOOD HOBBIES & FREE TIME ACTIVITIES', match: ['TEST 02', 'CHILDHOOD HOBBIES'] },
    { group: 'Luyện tập theo chủ đề (15 Đề)', title: 'TEST 03: GAME SHOWS & BUSES', match: ['TEST 03', 'GAME SHOWS'] },
    { group: 'Luyện tập theo chủ đề (15 Đề)', title: 'TEST 04: FAVORITE SINGER & VIETNAMESE ACTORS', match: ['TEST 04', 'FAVORITE SINGER'] },
    { group: 'Luyện tập theo chủ đề (15 Đề)', title: 'TEST 05: GREEN TEA & CROWDED PLACES', match: ['TEST 05', 'GREEN TEA'] },
    { group: 'Luyện tập theo chủ đề (15 Đề)', title: 'TEST 06: TRAVELING & RECYCLING', match: ['TEST 06', 'RECYCLING'] },
    { group: 'Luyện tập theo chủ đề (15 Đề)', title: 'TEST 07: PHONE CALLS & CLOTHES', match: ['TEST 07', 'PHONE CALLS'] },
    { group: 'Luyện tập theo chủ đề (15 Đề)', title: 'TEST 08: FAVORITE COLOR & THE LIBRARY', match: ['TEST 08', 'FAVORITE COLOR'] },
    { group: 'Luyện tập theo chủ đề (15 Đề)', title: 'TEST 09: FEELING SAD & USING AI TOOLS', match: ['TEST 09', 'USING AI TOOLS'] },
    { group: 'Luyện tập theo chủ đề (15 Đề)', title: 'TEST 10: ONLINE BLOGS & ONLINE LEARNING', match: ['TEST 10', 'ONLINE BLOGS'] },
    { group: 'Luyện tập theo chủ đề (15 Đề)', title: 'TEST 11: REMEMBERING THINGS & PUBLIC TRANSPORT', match: ['TEST 11', 'REMEMBERING THINGS'] },
    { group: 'Luyện tập theo chủ đề (15 Đề)', title: 'TEST 12: HOLIDAYS & MEMORIES', match: ['TEST 12', 'HOLIDAYS'] },
    { group: 'Luyện tập theo chủ đề (15 Đề)', title: 'TEST 13: EMAILS & WORK / STUDY', match: ['TEST 13', 'EMAILS'] },
    { group: 'Luyện tập theo chủ đề (15 Đề)', title: 'TEST 14: TRIPS & HOBBIES', match: ['TEST 14', 'TRIPS'] },
    { group: 'Luyện tập theo chủ đề (15 Đề)', title: 'TEST 15: GOING TO RESTAURANTS & THE INTERNET', match: ['TEST 15', 'GOING TO RESTAURANTS'] }
  ];
  var pad2 = function (n) { return String(n).padStart(2, '0'); };
  var sp2Groups = [];
  [
    { group: 'Nhóm 01 • Chọn quà tặng (22 đề)', prefix: 'NHÓM 01 (CHỌN QUÀ TẶNG)', full: 'NHÓM 01 – CHỌN QUÀ TẶNG (22 ĐỀ)', count: 22, match: ['CHỌN QUÀ TẶNG', 'NHÓM 1', 'NHÓM 01', 'GROUP 01'] },
    { group: 'Nhóm 02 • Chọn hoạt động (20 đề)', prefix: 'NHÓM 02 (CHỌN HOẠT ĐỘNG)', full: 'NHÓM 02 – CHỌN HOẠT ĐỘNG (20 ĐỀ)', count: 20, match: ['CHỌN HOẠT ĐỘNG', 'NHÓM 2', 'NHÓM 02', 'GROUP 02'] },
    { group: 'Nhóm 03 • Chọn địa điểm (22 đề)', prefix: 'NHÓM 03 (CHỌN ĐỊA ĐIỂM)', full: 'NHÓM 03 – CHỌN ĐỊA ĐIỂM (22 ĐỀ)', count: 22, match: ['CHỌN ĐỊA ĐIỂM', 'NHÓM 3', 'NHÓM 03', 'GROUP 03'] },
    { group: 'Nhóm 04 • Chọn phương tiện (7 đề)', prefix: 'NHÓM 04 (CHỌN PHƯƠNG TIỆN)', full: 'NHÓM 04 – CHỌN PHƯƠNG TIỆN (7 ĐỀ)', count: 7, match: ['CHỌN PHƯƠNG TIỆN', 'NHÓM 4', 'NHÓM 04', 'GROUP 04'] },
    { group: 'Nhóm 05 • Chọn nghề nghiệp (10 đề)', prefix: 'NHÓM 05 (CHỌN NGHỀ NGHIỆP)', full: 'NHÓM 05 – CHỌN NGHỀ NGHIỆP (10 ĐỀ)', count: 10, match: ['CHỌN NGHỀ NGHIỆP', 'NHÓM 5', 'NHÓM 05', 'GROUP 05'] },
    { group: 'Nhóm 06 • Chọn yếu tố (10 đề)', prefix: 'NHÓM 06 (CHỌN YẾU TỐ)', full: 'NHÓM 06 – CHỌN YẾU TỐ (10 ĐỀ)', count: 10, match: ['CHỌN YẾU TỐ', 'NHÓM 6', 'NHÓM 06', 'GROUP 06'] },
    { group: 'Nhóm 07 • Chọn giải pháp (18 đề)', prefix: 'NHÓM 07 (CHỌN GIẢI PHÁP)', full: 'NHÓM 07 – CHỌN GIẢI PHÁP (18 ĐỀ)', count: 18, match: ['CHỌN GIẢI PHÁP', 'NHÓM 7', 'NHÓM 07', 'GROUP 07'] },
    { group: 'Nhóm 08 • Chọn hình thức (13 đề)', prefix: 'NHÓM 08 (CHỌN HÌNH THỨC)', full: 'NHÓM 08 – CHỌN HÌNH THỨC (13 ĐỀ)', count: 13, match: ['CHỌN HÌNH THỨC', 'NHÓM 8', 'NHÓM 08', 'GROUP 08'] },
    { group: 'Nhóm 09 • Những đề khó khác (24 đề)', prefix: 'NHÓM 09 (NHỮNG ĐỀ KHÓ KHÁC)', full: 'NHÓM 09 – NHỮNG ĐỀ KHÓ KHÁC (24 ĐỀ)', count: 24, match: ['NHỮNG ĐỀ KHÓ KHÁC', 'ĐỀ KHÓ KHÁC', 'NHÓM 9', 'NHÓM 09', 'GROUP 09'] }
  ].forEach(function (g) {
    sp2Groups.push({ group: g.group, title: g.full, match: g.match });
    for (var i = 1; i <= g.count; i++) {
      sp2Groups.push({ group: g.group, title: g.prefix + ' – ĐỀ ' + pad2(i), match: g.match });
    }
  });
  var sp3Groups = [];
  [
    { group: 'Nhóm 01 • Lợi ích (47 đề)', prefix: 'NHÓM 01 (LỢI ÍCH)', full: 'NHÓM 01 – LỢI ÍCH / TÁC ĐỘNG TÍCH CỰC (47 ĐỀ)', count: 47, match: ['NHÓM LỢI ÍCH', 'LỢI ÍCH', 'NHÓM DẠNG ĐỀ 01', 'NHÓM 01'] },
    { group: 'Nhóm 02 • Bất lợi (12 đề)', prefix: 'NHÓM 02 (BẤT LỢI)', full: 'NHÓM 02 – BẤT LỢI / TÁC ĐỘNG TIÊU CỰC (12 ĐỀ)', count: 12, match: ['NHÓM BẤT LỢI', 'BẤT LỢI', 'NHÓM DẠNG ĐỀ 02', 'NHÓM 02'] },
    { group: 'Nhóm 03 • Nguyên nhân / Lý do (15 đề)', prefix: 'NHÓM 03 (NGUYÊN NHÂN)', full: 'NHÓM 03 – NGUYÊN NHÂN / LÝ DO (15 ĐỀ)', count: 15, match: ['NGUYÊN NHÂN', 'LÝ DO', 'NHÓM DẠNG ĐỀ 03', 'NHÓM 03'] },
    { group: 'Nhóm 04 • Cách thức / Giải pháp (15 đề)', prefix: 'NHÓM 04 (CÁCH THỨC)', full: 'NHÓM 04 – CÁCH THỨC / PHƯƠNG PHÁP (15 ĐỀ)', count: 15, match: ['NHÓM CÁCH THỨC', 'CÁCH THỨC', 'PHƯƠNG PHÁP', 'NHÓM DẠNG ĐỀ 04', 'NHÓM 04'] },
    { group: 'Nhóm 05 • Đặc điểm / Phẩm chất (6 đề)', prefix: 'NHÓM 05 (PHẨM CHẤT)', full: 'NHÓM 05 – ĐẶC ĐIỂM / PHẨM CHẤT (6 ĐỀ)', count: 6, match: ['ĐẶC ĐIỂM', 'PHẨM CHẤT', 'NHÓM DẠNG ĐỀ 05', 'NHÓM 05'] },
    { group: 'Nhóm 06 • Yếu tố cân nhắc (3 đề)', prefix: 'NHÓM 06 (YẾU TỐ)', full: 'NHÓM 06 – YẾU TỐ CẦN CÂN NHẮC (3 ĐỀ)', count: 3, match: ['NHÓM YẾU TỐ', 'YẾU TỐ CẦN CÂN NHẮC', 'NHÓM DẠNG ĐỀ 06', 'NHÓM 06'] }
  ].forEach(function (g) {
    sp3Groups.push({ group: g.group, title: g.full, match: g.match });
    for (var i = 1; i <= g.count; i++) {
      sp3Groups.push({ group: g.group, title: g.prefix + ' – ĐỀ ' + pad2(i), match: g.match });
    }
  });
  var readingItems = [];
  var readingSections = [
    { group: 'Kỹ năng 01 • Skimming (10 bài)', keyTitle: 'SKIMMING', matchKey: 'SKIMMING', count: 10 },
    { group: 'Kỹ năng 02 • Scanning (10 bài)', keyTitle: 'SCANNING', matchKey: 'SCANNING', count: 10 },
    { group: 'Dạng 01 • Câu hỏi tìm ý chính (12 bài)', keyTitle: 'DẠNG 01 (TÌM Ý CHÍNH)', matchKey: 'DẠNG 01', count: 12 },
    { group: 'Dạng 02 • Câu hỏi chi tiết cụ thể (12 bài)', keyTitle: 'DẠNG 02 (CHI TIẾT CỤ THỂ)', matchKey: 'DẠNG 02', count: 12 },
    { group: 'Dạng 03 • Câu hỏi từ vựng (12 bài)', keyTitle: 'DẠNG 03 (TỪ VỰNG)', matchKey: 'DẠNG 03', count: 12 },
    { group: 'Dạng 04 • Câu hỏi phủ định (12 bài)', keyTitle: 'DẠNG 04 (CÂU HỎI PHỦ ĐỊNH)', matchKey: 'DẠNG 04', count: 12 },
    { group: 'Dạng 05 • Câu hỏi suy luận (12 bài)', keyTitle: 'DẠNG 05 (SUY LUẬN)', matchKey: 'DẠNG 05', count: 12 },
    { group: 'Dạng 06 • Thái độ / Mục đích tác giả (12 bài)', keyTitle: 'DẠNG 06 (MỤC ĐÍCH / THÁI ĐỘ)', matchKey: 'DẠNG 06', count: 12 },
    { group: 'Dạng 07 • Chèn câu vào văn bản (16 bài)', keyTitle: 'DẠNG 07 (CHÈN CÂU)', matchKey: 'DẠNG 07', count: 16 },
    { group: 'Dạng 08 • Tìm câu đồng nghĩa (12 bài)', keyTitle: 'DẠNG 08 (CÂU ĐỒNG NGHĨA)', matchKey: 'DẠNG 08', count: 12 }
  ];
  var rangeNums = function (from, to) {
    var out = [];
    for (var n = from; n <= to; n++) out.push(n);
    return out;
  };
  var pad2 = function (n) { return String(n).padStart(2, '0'); };
  readingSections.forEach(function (sec) {
    var half = Math.ceil(sec.count / 2);
    readingItems.push(
      { group: sec.group, title: sec.keyTitle + ' – TẤT CẢ (PRACTICE 01–' + pad2(sec.count) + ')', requireAll: true, match: [sec.matchKey], practiceNums: rangeNums(1, sec.count) },
      { group: sec.group, title: sec.keyTitle + ' – NỬA ĐẦU (PRACTICE 01–' + pad2(half) + ')', requireAll: true, match: [sec.matchKey], practiceNums: rangeNums(1, half), searchExtra: 'nua dau tu practice 01 den ' + pad2(half) },
      { group: sec.group, title: sec.keyTitle + ' – NỬA SAU (PRACTICE ' + pad2(half + 1) + '–' + pad2(sec.count) + ')', requireAll: true, match: [sec.matchKey], practiceNums: rangeNums(half + 1, sec.count), searchExtra: 'nua sau tu practice ' + pad2(half + 1) + ' den het' }
    );
    for (var i = 1; i <= sec.count; i++) {
      readingItems.push({ group: sec.group, title: sec.keyTitle + ' – PRACTICE ' + pad2(i), match: [sec.matchKey], practiceNums: [i] });
    }
  });
  readingItems.push(
    { group: 'Thực hành & Thi thử Reading', title: 'READING PRACTICE 01: MOUNT RUSHMORE', match: ['READING PRACTICE 01', 'MOUNT RUSHMORE'] },
    { group: 'Thực hành & Thi thử Reading', title: 'READING PRACTICE 02: NARCOLEPSY', match: ['READING PRACTICE 02', 'NARCOLEPSY'] },
    { group: 'Thực hành & Thi thử Reading', title: 'READING PRACTICE 03: THE CINEMA', match: ['READING PRACTICE 03', 'THE CINEMA'] },
    { group: 'Thực hành & Thi thử Reading', title: 'READING PRACTICE 04: DESERTIFICATION', match: ['READING PRACTICE 04', 'DESERTIFICATION'] },
    { group: 'Thực hành & Thi thử Reading', title: 'READING MOCK TEST (FULL 4 PASSAGES)', match: ['READING MOCK TEST'] }
  );
  window.EXERCISE_PRESETS.vstepreadingskills = readingItems;
  window.EXERCISE_PRESETS.vstepspeakingpart1b1 = sp1Items;
  window.EXERCISE_PRESETS.vstepspeakingpart1b2 = sp1Items;
  window.EXERCISE_PRESETS.speakingpart2b1 = sp2Groups;
  window.EXERCISE_PRESETS.speakingpart2b2 = sp2Groups;
  window.EXERCISE_PRESETS.speakingpart3b1 = sp3Groups;
  window.EXERCISE_PRESETS.speakingpart3b2 = sp3Groups;
})();
