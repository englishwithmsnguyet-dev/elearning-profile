/**
 * ============================================================================
 * MÈO QUẢN LÝ NA NA – TRỢ LÝ NHẮC BÀI TẬP THÔNG MINH
 * Tự động phát hiện bài tập mới Miss Nguyệt giao, đếm hạn nộp, chúc mừng khi
 * hoàn thành và hỗ trợ mở bài học ngay trong 1 cú nhấp chuột.
 * ============================================================================
 */
(function () {
  'use strict';

  const SEEN_HW_PREFIX = 'vstep_cat_seen_hw_v1_';
  const SEEN_FB_PREFIX = 'vstep_cat_seen_fb_v1_';

  const CAT_DESK_IMG = 'assets/pet/cat_manager_desk.png';
  const CAT_HAPPY_IMG = 'assets/pet/cat_manager_happy.png';

  const PET_QUOTES = [
    'Meo~ Chăm chỉ ghi chép mỗi ngày một chút là điểm VSTEP lên vù vù luôn! 📝✨',
    'Mèo Quản Lý luôn đồng hành và nhắc bài đúng giờ cho bạn nhé! Cố lên nào! 💙🐾',
    'Cô Miss Nguyệt đang theo dõi tiến độ mỗi ngày đó — làm xong bài sớm cho nhẹ đầu nha! 🌟',
    'Hoàn thành bài tập rồi ghé Vườn Hoa chăm cây lấy thêm năng lượng nhé! 🌱✨',
    'Bạn học rất nghiêm túc! Mèo Quản Lý chấm 10/10 tinh thần chăm chỉ! 🏆🐾'
  ];

  const catState = {
    mounted: false,
    open: false,
    mode: null, // 'student' | 'teacher'
    student: null,
    assignments: [],
    feedbacks: [],
    teacherSummary: null,
    isPreview: false,
    onLaunchSite: null,
    onGoOverview: null,
    onGoTeacherHw: null,
    happyTimer: null
  };

  function esc(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function getSeenSet(prefix, key) {
    try {
      const raw = localStorage.getItem(prefix + key);
      const arr = JSON.parse(raw || '[]');
      return new Set(Array.isArray(arr) ? arr : []);
    } catch (_) {
      return new Set();
    }
  }

  function saveSeenSet(prefix, key, set) {
    try {
      localStorage.setItem(prefix + key, JSON.stringify(Array.from(set).slice(-80)));
    } catch (_) {}
  }

  function playGentleMeowChime() {
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(660, now);
      osc.frequency.exponentialRampToValueAtTime(880, now + 0.14);
      osc.frequency.exponentialRampToValueAtTime(740, now + 0.28);
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.exponentialRampToValueAtTime(0.08, now + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.32);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.34);
    } catch (_) {}
  }

  function resolveSiteTitle(siteId, rawSiteName) {
    const catalog = window.LEARNING_CATALOG || [];
    const norm = (s) => String(s || '')
      .normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[đĐ]/g, 'd')
      .toLowerCase().replace(/[^a-z0-9]/g, '');
    const idStr = String(siteId || '').trim();
    const rawStr = String(rawSiteName || '').trim();
    const tok = norm(rawStr);
    const idTok = norm(idStr);
    const mod = catalog.find((m) =>
      (idStr && m.id === idStr) ||
      (tok && norm(m.siteName) === tok) ||
      (tok && norm(m.id) === tok) ||
      (idTok && norm(m.id) === idTok)
    );
    if (mod) {
      if (/^SPEAKING PART 0?\d/i.test(mod.title) && (mod.level === 'B1' || mod.level === 'B2') && !/\bB[12]\b/.test(mod.title)) {
        return `${mod.title} (${mod.level})`;
      }
      return mod.title;
    }
    return rawStr || idStr;
  }

  function parseDueDaysLeft(dueStr) {
    if (!dueStr) return null;
    const s = String(dueStr).trim();
    let due = null;
    const mIso = s.match(/^(\d{4})-(\d{2})-(\d{2})/);
    const mVn = s.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
    if (mIso) {
      due = new Date(Number(mIso[1]), Number(mIso[2]) - 1, Number(mIso[3]), 23, 59, 59);
    } else if (mVn) {
      due = new Date(Number(mVn[3]), Number(mVn[2]) - 1, Number(mVn[1]), 23, 59, 59);
    } else {
      const parsed = new Date(s);
      if (!isNaN(parsed.getTime())) {
        due = new Date(parsed.getFullYear(), parsed.getMonth(), parsed.getDate(), 23, 59, 59);
      }
    }
    if (!due) return null;
    const diffMs = due.getTime() - Date.now();
    return Math.ceil(diffMs / (1000 * 60 * 60 * 24));
  }

  function ensureDom() {
    if (catState.mounted && document.getElementById('cat-manager-root')) return;
    const root = document.createElement('div');
    root.id = 'cat-manager-root';
    root.className = 'cat-mgr-root hidden';
    root.innerHTML = `
      <div id="cat-mgr-panel" class="cat-mgr-panel hidden" role="dialog" aria-label="Mèo Quản Lý">
        <div class="cat-mgr-head">
          <div class="cat-mgr-head-id">
            <img src="${CAT_DESK_IMG}" alt="Mèo Quản Lý" class="cat-mgr-thumb" />
            <div>
              <strong>MÈO QUẢN LÝ HỌC TẬP 🐾</strong>
              <span id="cat-mgr-subtitle">Trợ lý nhắc bài tập – English with Miss Nguyet</span>
            </div>
          </div>
          <button type="button" class="cat-mgr-close" id="cat-mgr-close-btn" title="Thu gọn">
            <i class="fa-solid fa-xmark"></i>
          </button>
        </div>

        <div class="cat-mgr-body">
          <div class="cat-mgr-speech" id="cat-mgr-speech"></div>
          <div class="cat-mgr-list" id="cat-mgr-list"></div>
        </div>

        <div class="cat-mgr-foot">
          <button type="button" class="cat-mgr-pet-btn" id="cat-mgr-pet-btn">
            🐾 Động viên mình chút
          </button>
          <button type="button" class="cat-mgr-ok-btn" id="cat-mgr-ack-btn">
            Đã hiểu ✓
          </button>
        </div>
      </div>

      <button type="button" id="cat-mgr-fab" class="cat-mgr-fab" title="Mở Mèo Quản Lý">
        <span id="cat-mgr-mini-bubble" class="cat-mgr-mini-bubble hidden"></span>
        <div class="cat-mgr-avatar-ring">
          <img id="cat-mgr-avatar-img" src="${CAT_DESK_IMG}" alt="Mèo Quản Lý" />
        </div>
        <span class="cat-mgr-tag">Mèo Quản Lý</span>
        <span id="cat-mgr-badge" class="cat-mgr-badge hidden">0</span>
      </button>
    `;
    document.body.appendChild(root);
    catState.mounted = true;

    document.getElementById('cat-mgr-fab').addEventListener('click', () => {
      togglePanel(!catState.open);
    });
    document.getElementById('cat-mgr-close-btn').addEventListener('click', () => {
      markCurrentAsSeen();
      togglePanel(false);
    });
    document.getElementById('cat-mgr-ack-btn').addEventListener('click', () => {
      markCurrentAsSeen();
      togglePanel(false);
    });
    document.getElementById('cat-mgr-pet-btn').addEventListener('click', () => {
      petCat();
    });
  }

  function spawnHeart() {
    const fab = document.getElementById('cat-mgr-fab');
    if (!fab) return;
    const h = document.createElement('span');
    h.className = 'cat-heart-float';
    h.textContent = ['💖', '🐾', '✨', '💕'][Math.floor(Math.random() * 4)];
    h.style.left = (20 + Math.random() * 55) + '%';
    fab.appendChild(h);
    setTimeout(() => h.remove(), 1100);
  }

  function petCat() {
    const img = document.getElementById('cat-mgr-avatar-img');
    const speech = document.getElementById('cat-mgr-speech');
    if (img) img.src = CAT_HAPPY_IMG;
    for (let i = 0; i < 3; i++) setTimeout(spawnHeart, i * 120);
    playGentleMeowChime();
    if (speech) {
      const q = PET_QUOTES[Math.floor(Math.random() * PET_QUOTES.length)];
      speech.innerHTML = `<div class="cat-speech-happy">${esc(q)}</div>`;
    }
    if (catState.happyTimer) clearTimeout(catState.happyTimer);
    catState.happyTimer = setTimeout(() => {
      renderCurrent();
    }, 3200);
  }

  function markCurrentAsSeen() {
    if (catState.mode !== 'student' || !catState.student || catState.isPreview) return;
    const key = catState.student.studentKey || catState.student.classCode;
    const seenHw = getSeenSet(SEEN_HW_PREFIX, key);
    (catState.assignments || []).forEach(a => { if (a.id) seenHw.add(a.id); });
    saveSeenSet(SEEN_HW_PREFIX, key, seenHw);

    const seenFb = getSeenSet(SEEN_FB_PREFIX, key);
    (catState.feedbacks || []).forEach(f => { if (f.id) seenFb.add(f.id); });
    saveSeenSet(SEEN_FB_PREFIX, key, seenFb);
  }

  function togglePanel(open) {
    catState.open = !!open;
    const panel = document.getElementById('cat-mgr-panel');
    const mini = document.getElementById('cat-mgr-mini-bubble');
    if (panel) panel.classList.toggle('hidden', !catState.open);
    if (mini && catState.open) mini.classList.add('hidden');
  }

  function renderCurrent() {
    ensureDom();
    const root = document.getElementById('cat-manager-root');
    if (!catState.mode) {
      root.classList.add('hidden');
      return;
    }
    root.classList.remove('hidden');

    if (catState.mode === 'student') {
      renderStudentCat();
    } else if (catState.mode === 'teacher') {
      renderTeacherCat();
    }
  }

  function renderStudentCat() {
    const st = catState.student || {};
    const assigns = catState.assignments || [];
    const feedbacks = catState.feedbacks || [];
    const pending = assigns.filter(a => !a.progress || a.progress.status !== 'done');
    const doneCount = assigns.length - pending.length;

    const seenKey = st.studentKey || st.classCode || 'guest';
    const seenHw = catState.isPreview ? new Set() : getSeenSet(SEEN_HW_PREFIX, seenKey);
    const seenFb = catState.isPreview ? new Set() : getSeenSet(SEEN_FB_PREFIX, seenKey);

    const unseenPending = pending.filter(a => a.id && !seenHw.has(a.id));
    const unseenFb = feedbacks.filter(f => f.id && !seenFb.has(f.id));

    const badge = document.getElementById('cat-mgr-badge');
    const img = document.getElementById('cat-mgr-avatar-img');
    const fab = document.getElementById('cat-mgr-fab');
    const mini = document.getElementById('cat-mgr-mini-bubble');
    const speech = document.getElementById('cat-mgr-speech');
    const listEl = document.getElementById('cat-mgr-list');
    const subEl = document.getElementById('cat-mgr-subtitle');

    subEl.textContent = `Lớp ${st.classCode || ''} • Nhắc bài tập từ Miss Nguyệt`;

    const alertCount = pending.length + unseenFb.length;
    if (alertCount > 0) {
      badge.textContent = String(alertCount);
      badge.classList.remove('hidden');
      fab.classList.toggle('has-new', unseenPending.length > 0 || unseenFb.length > 0);
      img.src = CAT_DESK_IMG;
    } else {
      badge.classList.add('hidden');
      fab.classList.remove('has-new');
      img.src = assigns.length > 0 ? CAT_HAPPY_IMG : CAT_DESK_IMG;
    }

    // Mini floating preview pill when panel is closed
    if (!catState.open && pending.length > 0) {
      mini.textContent = unseenPending.length > 0
        ? `Có ${unseenPending.length} bài tập mới cô vừa giao!`
        : `Còn ${pending.length} bài tập cô giao chưa làm!`;
      mini.classList.remove('hidden');
    } else {
      mini.classList.add('hidden');
    }

    // Main speech text
    const shortName = String(st.studentName || 'bạn').trim().split(/\s+/).slice(-2).join(' ');
    if (pending.length > 0) {
      const hasNew = unseenPending.length > 0;
      speech.innerHTML = `
        <div class="cat-speech-alert">
          <strong>${hasNew ? '📢 Thông báo: Cô Miss Nguyệt vừa giao bài tập MỚI!' : `📝 ${esc(shortName)} ơi, đừng quên bài tập cô giao nhé!`}</strong>
          <p>Lớp <strong>${esc(st.classCode)}</strong> hiện còn <strong>${pending.length} bài tập</strong> chưa hoàn thành${doneCount > 0 ? ` (bạn đã xong ${doneCount} bài rồi, cố thêm xíu nữa nhé!)` : '. Bấm vào từng bài bên dưới để làm ngay nha!'}</p>
        </div>
      `;
    } else if (assigns.length > 0) {
      speech.innerHTML = `
        <div class="cat-speech-happy">
          <strong>🎉 Xuất sắc quá ${esc(shortName)} ơi!</strong>
          <p>Bạn đã hoàn thành đủ <strong>${doneCount}/${assigns.length} bài tập</strong> cô Miss Nguyệt giao rồi! Mèo Quản Lý ghi nhận thành tích xuất sắc của bạn! 💙🐾</p>
        </div>
      `;
    } else {
      speech.innerHTML = `
        <div class="cat-speech-calm">
          <strong>Xin chào ${esc(shortName)}! 🐾</strong>
          <p>Hiện chưa có bài tập bắt buộc mới nào từ cô Miss Nguyệt. Bạn tranh thủ vào mục <strong>Chọn Kỹ Năng</strong> luyện thêm 15 phút mỗi ngày nhé!</p>
        </div>
      `;
    }

    // List of pending assignments + new teacher feedbacks
    let itemsHtml = '';
    if (unseenFb.length > 0) {
      itemsHtml += unseenFb.slice(0, 2).map(fb => `
        <div class="cat-hw-row cat-fb-row">
          <div class="cat-hw-info">
            <span class="cat-new-tag fb">💌 Nhận xét mới của Miss Nguyệt</span>
            <p class="cat-hw-note">“${esc(fb.note)}”</p>
          </div>
        </div>
      `).join('');
    }

    if (pending.length > 0) {
      itemsHtml += pending.slice(0, 5).map((a) => {
        const isNew = a.id && !seenHw.has(a.id);
        const daysLeft = parseDueDaysLeft(a.dueDate);
        let dueBadge = '';
        if (daysLeft !== null) {
          if (daysLeft < 0) dueBadge = `<span class="cat-due overdue">Quá hạn ${Math.abs(daysLeft)} ngày</span>`;
          else if (daysLeft <= 2) dueBadge = `<span class="cat-due soon">Sắp hết hạn (${a.dueDate})</span>`;
          else dueBadge = `<span class="cat-due">Hạn: ${esc(a.dueDate)}</span>`;
        } else if (a.dueDate) {
          dueBadge = `<span class="cat-due">Hạn: ${esc(a.dueDate)}</span>`;
        }
        return `
          <div class="cat-hw-row">
            <div class="cat-hw-info">
              <div class="cat-hw-top">
                ${isNew ? '<span class="cat-new-tag">✨ MỚI</span>' : ''}
                <strong>${esc(a.title)}</strong>
              </div>
              <div class="cat-hw-meta">
                <span>${esc(resolveSiteTitle(a.siteId, a.siteName))}</span>
                ${dueBadge}
              </div>
            </div>
            <button type="button" class="cat-do-btn" data-cat-launch="${esc(a.siteId || '')}" data-cat-sitename="${esc(a.siteName || '')}">
              Làm ngay →
            </button>
          </div>
        `;
      }).join('');
    }

    listEl.innerHTML = itemsHtml;
    listEl.querySelectorAll('[data-cat-launch]').forEach((btn) => {
      btn.addEventListener('click', () => {
        markCurrentAsSeen();
        const siteId = btn.getAttribute('data-cat-launch');
        const siteName = btn.getAttribute('data-cat-sitename');
        if (typeof catState.onLaunchSite === 'function') {
          catState.onLaunchSite(siteId, siteName);
        }
      });
    });

    // Tự động bật nhắc khi phát hiện bài tập MỚI chưa xem (hoặc khi cô bật chế độ Xem thử có bài tập)
    if (unseenPending.length > 0 || unseenFb.length > 0) {
      togglePanel(true);
      if (!catState.isPreview) playGentleMeowChime();
    }
  }

  function renderTeacherCat() {
    const sum = catState.teacherSummary || { activeAssignments: 0, pendingSubmissions: 0, zeroMinStudents: 0 };
    const badge = document.getElementById('cat-mgr-badge');
    const img = document.getElementById('cat-mgr-avatar-img');
    const fab = document.getElementById('cat-mgr-fab');
    const mini = document.getElementById('cat-mgr-mini-bubble');
    const speech = document.getElementById('cat-mgr-speech');
    const listEl = document.getElementById('cat-mgr-list');
    const subEl = document.getElementById('cat-mgr-subtitle');

    subEl.textContent = 'Trợ lý theo dõi bài tập cho Miss Nguyệt';
    img.src = CAT_DESK_IMG;
    fab.classList.remove('has-new');

    if (sum.activeAssignments > 0) {
      badge.textContent = String(sum.activeAssignments);
      badge.classList.remove('hidden');
    } else {
      badge.classList.add('hidden');
    }
    mini.classList.add('hidden');

    speech.innerHTML = `
      <div class="cat-speech-calm">
        <strong>Chào cô Miss Nguyệt! 🐾</strong>
        <p>Khi cô giao bài tập mới ở tab <strong>Giao bài tập</strong>, Mèo Quản Lý sẽ <strong>tự động bật nhắc nhở</strong> ngay trên màn hình của tất cả học viên thuộc lớp đó ạ!</p>
      </div>
    `;

    listEl.innerHTML = `
      <div class="cat-hw-row">
        <div class="cat-hw-info">
          <strong>📌 Bài tập đang giao: ${sum.activeAssignments} bài</strong>
          <div class="cat-hw-meta">
            <span>Cảnh báo 0 phút tuần này: <strong>${sum.zeroMinStudents} học viên</strong></span>
          </div>
        </div>
        <button type="button" class="cat-do-btn" id="cat-teacher-go-hw">Giao bài →</button>
      </div>
    `;

    const goHw = document.getElementById('cat-teacher-go-hw');
    if (goHw) {
      goHw.addEventListener('click', () => {
        togglePanel(false);
        if (typeof catState.onGoTeacherHw === 'function') catState.onGoTeacherHw();
      });
    }
  }

  window.CatManager = {
    updateStudent(opts) {
      catState.mode = 'student';
      catState.student = opts.student || null;
      catState.assignments = opts.assignments || [];
      catState.feedbacks = opts.feedbacks || [];
      catState.isPreview = !!opts.isPreview;
      catState.onLaunchSite = opts.onLaunchSite || null;
      catState.onGoOverview = opts.onGoOverview || null;
      renderCurrent();
    },
    updateTeacher(opts) {
      catState.mode = 'teacher';
      catState.teacherSummary = opts.summary || null;
      catState.onGoTeacherHw = opts.onGoTeacherHw || null;
      catState.isPreview = false;
      catState.open = false;
      renderCurrent();
      togglePanel(false);
    },
    hide() {
      catState.mode = null;
      catState.open = false;
      const root = document.getElementById('cat-manager-root');
      if (root) root.classList.add('hidden');
    },
    open() {
      togglePanel(true);
    }
  };
})();
