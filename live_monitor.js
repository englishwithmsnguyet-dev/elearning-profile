/**
 * ============================================================================
 * VSTEP LIVE CLASSROOM MONITOR (SUPABASE REALTIME: PRESENCE + BROADCAST)
 * Giáo viên: Miss Nguyệt (English with Miss Nguyet)
 * ============================================================================
 * Cho phép Giáo viên theo dõi học viên đang làm bài TRỰC TIẾP (LIVE):
 *  - Ai đang online, đang mở trang web nào, lớp nào, thiết bị gì
 *  - Xem từng chữ học viên đang gõ (Writing / Chép chính tả / Viết câu) theo thời gian thực
 *  - Xem tiến độ chọn câu hỏi (Reading / Listening) & trạng thái thu âm (Speaking)
 *  - Cảnh báo tức thì khi học viên chuyển tab / rời khỏi trang làm bài
 * ============================================================================
 */
(function () {
  'use strict';

  var SUPABASE_URL = 'https://xznlqsjwumhtidiwwddc.supabase.co';
  var SUPABASE_KEY = 'sb_publishable_2ZXHrGz7ubg2iV_hv7R2LQ_fenYyBCZ';
  var LIVE_CHANNEL_NAME = 'vstep-miss-nguyet-live-v1';
  var SUPABASE_CDN_URLS = [
    'supabase.min.js?v=2',
    'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/dist/umd/supabase.min.js',
    'https://unpkg.com/@supabase/supabase-js@2/dist/umd/supabase.min.js'
  ];

  var client = null;
  var channel = null;
  var teacherPresenceKey = 'teacher_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 6);

  var liveState = {
    started: false,
    sdkLoading: false,
    status: 'idle', // idle | connecting | connected | error
    errorMsg: '',
    watching: false,
    containerId: 'tc-live-host',
    getClasses: null,
    getCatalog: null,
    onCountChange: null,
    students: {}, // sessionId -> merged presence + broadcast snapshot
    audioBuffers: {},
    audios: {},   // sessionId -> [{ audioId, label, topic, url, recordedAt }]
    selectedId: '',
    viewMode: 'focus', // focus | wall
    classFilter: 'ALL',
    siteFilter: 'ALL',
    skillFilter: 'ALL',
    alertOnly: false,
    searchQuery: '',
    autoScroll: true,
    uiMounted: false,
    tickTimer: null,
    presenceSyncTimer: null,
    lastJoinPingAt: 0,
    renderScheduled: false
  };
  var LEAVE_GRACE_MS = 10000;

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
      .replace(/đ/g, 'd')
      .replace(/Đ/g, 'D')
      .toLowerCase();
  }

  function normSiteTok(str) {
    return stripTones(str).replace(/[^a-z0-9]/g, '');
  }

  function getFriendlySiteTitle(siteId, rawSiteName) {
    var catalog = [];
    if (typeof liveState.getCatalog === 'function') {
      try { catalog = liveState.getCatalog() || []; } catch (_) {}
    }
    if (!catalog.length && Array.isArray(window.LEARNING_CATALOG)) {
      catalog = window.LEARNING_CATALOG;
    }
    var idStr = String(siteId || '').trim();
    var rawStr = String(rawSiteName || '').trim();
    var idTok = normSiteTok(idStr);
    var rawTok = normSiteTok(rawStr);
    for (var i = 0; i < catalog.length; i++) {
      var m = catalog[i];
      if (!m) continue;
      if ((idStr && (m.id === idStr || m.siteId === idStr)) ||
          (rawTok && normSiteTok(m.siteName) === rawTok) ||
          (rawTok && normSiteTok(m.id) === rawTok) ||
          (idTok && normSiteTok(m.id) === idTok)) {
        if (/^SPEAKING PART 0?\d/i.test(m.title || '') && (m.level === 'B1' || m.level === 'B2') && !/\bB[12]\b/.test(m.title || '')) {
          return m.title + ' (' + m.level + ')';
        }
        return m.title || rawStr || idStr;
      }
    }
    return rawStr || idStr;
  }

  function formatDuration(sec) {
    var s = Math.max(0, Math.floor(Number(sec) || 0));
    var h = Math.floor(s / 3600);
    var m = Math.floor((s % 3600) / 60);
    var r = s % 60;
    var pad = function (n) { return String(n).padStart(2, '0'); };
    return h > 0 ? (h + ':' + pad(m) + ':' + pad(r)) : (pad(m) + ':' + pad(r));
  }

  function formatAgo(ts) {
    if (!ts) return 'vừa xong';
    var diff = Math.max(0, Math.floor((Date.now() - ts) / 1000));
    if (diff < 3) return 'vừa xong';
    if (diff < 60) return diff + ' giây trước';
    var m = Math.floor(diff / 60);
    if (m < 60) return m + ' phút trước';
    return Math.floor(m / 60) + ' giờ trước';
  }

  function getSkillMeta(skill) {
    var s = String(skill || '').toUpperCase();
    if (s.indexOf('WRITING') !== -1) return { label: 'Writing', icon: '✍️', cls: 'sk-writing' };
    if (s.indexOf('READING') !== -1) return { label: 'Reading', icon: '📖', cls: 'sk-reading' };
    if (s.indexOf('LISTENING') !== -1) return { label: 'Listening', icon: '🎧', cls: 'sk-listening' };
    if (s.indexOf('SPEAKING') !== -1) return { label: 'Speaking', icon: '🗣️', cls: 'sk-speaking' };
    if (s.indexOf('MOCK') !== -1) return { label: 'Mock Test', icon: '🎯', cls: 'sk-mock' };
    return { label: s || 'VSTEP', icon: '📘', cls: 'sk-other' };
  }

  function loadSupabaseSdk(cb) {
    if (window.supabase && typeof window.supabase.createClient === 'function') {
      cb(true);
      return;
    }
    if (liveState.sdkLoading) {
      var waitCount = 0;
      var poll = setInterval(function () {
        waitCount++;
        if (window.supabase && typeof window.supabase.createClient === 'function') {
          clearInterval(poll);
          cb(true);
        } else if (!liveState.sdkLoading || waitCount > 80) {
          clearInterval(poll);
          cb(!!(window.supabase && typeof window.supabase.createClient === 'function'));
        }
      }, 150);
      return;
    }
    liveState.sdkLoading = true;
    var idx = 0;
    function tryNext() {
      if (window.supabase && typeof window.supabase.createClient === 'function') {
        liveState.sdkLoading = false;
        cb(true);
        return;
      }
      if (idx >= SUPABASE_CDN_URLS.length) {
        liveState.sdkLoading = false;
        cb(false);
        return;
      }
      var s = document.createElement('script');
      s.src = SUPABASE_CDN_URLS[idx++];
      s.async = true;
      s.onload = function () {
        liveState.sdkLoading = false;
        cb(!!(window.supabase && typeof window.supabase.createClient === 'function'));
      };
      s.onerror = function () {
        try { s.remove(); } catch (_) {}
        tryNext();
      };
      (document.head || document.documentElement).appendChild(s);
    }
    tryNext();
  }

  function getVietnameseSortKey(name) {
    var clean = String(name || '').trim().replace(/\s+/g, ' ');
    if (!clean) return '';
    var parts = clean.split(' ');
    var given = parts[parts.length - 1] || '';
    return given + ' ' + clean;
  }

  function getStudentList() {
    var arr = Object.keys(liveState.students).map(function (k) {
      return liveState.students[k];
    });
    // Sắp xếp cố định theo tên học viên (A-Z tiếng Việt) để thẻ không nhảy vị trí khi nhiều bạn cùng gõ
    arr.sort(function (a, b) {
      var ka = getVietnameseSortKey(a.studentName);
      var kb = getVietnameseSortKey(b.studentName);
      var cmp = ka.localeCompare(kb, 'vi', { sensitivity: 'base' });
      if (cmp !== 0) return cmp;
      return String(a.sessionId || '').localeCompare(String(b.sessionId || ''));
    });
    return arr;
  }

  function isStudentCurrentlyTyping(st) {
    if (!st) return false;
    if (st.lastTypingAt && (Date.now() - st.lastTypingAt) < 4200) return true;
    if (st.isTyping && st.updatedAt && (Date.now() - st.updatedAt) < 4500) return true;
    return false;
  }

  function getLiveDurationSec(st) {
    if (!st) return 0;
    var base = Number(st.durationSec) || 0;
    if (st.tabVisible !== false && st._receivedAt) {
      var extra = Math.max(0, Math.floor((Date.now() - st._receivedAt) / 1000));
      return base + Math.min(extra, 60);
    }
    return base;
  }

  function getFilteredStudents() {
    var list = getStudentList();
    var q = stripTones(liveState.searchQuery || '').trim();
    return list.filter(function (st) {
      if (liveState.classFilter !== 'ALL' && String(st.classCode || '').toUpperCase() !== liveState.classFilter.toUpperCase()) {
        return false;
      }
      if (liveState.siteFilter !== 'ALL' && String(st.siteId || '').toLowerCase() !== liveState.siteFilter.toLowerCase()) {
        return false;
      }
      if (liveState.skillFilter !== 'ALL') {
        var sk = String(st.skill || '').toUpperCase();
        if (sk.indexOf(liveState.skillFilter) === -1) return false;
      }
      if (liveState.alertOnly) {
        if (st.tabVisible !== false && !(st.tabSwitchCount > 0)) return false;
      }
      if (q) {
        var hay = stripTones([st.studentName, st.classCode, st.siteName, getFriendlySiteTitle(st.siteId, st.siteName), st.content].join(' '));
        if (hay.indexOf(q) === -1) return false;
      }
      return true;
    });
  }

  function notifyOnlineCount() {
    var count = Object.keys(liveState.students).length;
    if (typeof liveState.onCountChange === 'function') {
      try { liveState.onCountChange(count); } catch (_) {}
    }
  }

  function pruneMissingStudents() {
    var now = Date.now();
    var removed = false;
    Object.keys(liveState.students).forEach(function (sid) {
      var st = liveState.students[sid];
      if (!st) return;
      if (st._missingSince && (now - st._missingSince) >= LEAVE_GRACE_MS) {
        if (!st._lastBroadcastAt || (now - st._lastBroadcastAt) >= LEAVE_GRACE_MS) {
          delete liveState.students[sid];
          if (liveState.selectedId === sid) {
            liveState.selectedId = '';
          }
          removed = true;
        }
      }
    });
    return removed;
  }

  function syncPresenceFromChannel() {
    if (!channel) return;
    var stateMap = channel.presenceState() || {};
    var aliveIds = {};
    var now = Date.now();
    var brandNewIds = [];

    Object.keys(stateMap).forEach(function (key) {
      var metas = stateMap[key] || [];
      for (var i = 0; i < metas.length; i++) {
        var m = metas[i];
        if (!m || m.role !== 'student' || !m.sessionId) continue;
        var sid = m.sessionId;
        aliveIds[sid] = true;
        var prev = liveState.students[sid];
        if (!prev) brandNewIds.push(sid);
        prev = prev || {};
        // Giữ nguyên dữ liệu bài làm đầy đủ đã nhận qua Broadcast khi Presence chỉ cập nhật metadata
        liveState.students[sid] = Object.assign({}, prev, m, {
          fields: prev.fields || [],
          inputItems: prev.inputItems || [],
          answers: prev.answers || [],
          recentActions: prev.recentActions || [],
          _missingSince: 0,
          _lastBroadcastAt: prev._lastBroadcastAt || 0,
          _receivedAt: now
        });
      }
    });

    // Không xóa ngay lập tức khi có sự kiện leave (chờ 10 giây tránh nhấp nháy lúc học viên cập nhật Presence)
    Object.keys(liveState.students).forEach(function (sid) {
      if (!aliveIds[sid]) {
        var st = liveState.students[sid];
        if (st && !st._missingSince) {
          st._missingSince = now;
        }
      }
    });
    pruneMissingStudents();

    notifyOnlineCount();
    scheduleRender();

    if (liveState.watching && brandNewIds.length && (now - liveState.lastJoinPingAt) > 2000) {
      liveState.lastJoinPingAt = now;
      brandNewIds.forEach(function (sid) {
        requestSnapshotFromStudents(sid);
      });
    }
  }

  function schedulePresenceSync() {
    if (liveState.presenceSyncTimer) return;
    liveState.presenceSyncTimer = setTimeout(function () {
      liveState.presenceSyncTimer = null;
      syncPresenceFromChannel();
    }, 280);
  }

  function handleBroadcastWorkUpdate(msg) {
    var p = (msg && msg.payload) || null;
    if (!p || !p.sessionId) return;
    var prev = liveState.students[p.sessionId] || {};
    var now = Date.now();
    liveState.students[p.sessionId] = Object.assign({}, prev, p, {
      role: 'student',
      _missingSince: 0,
      _lastBroadcastAt: now,
      _receivedAt: now
    });
    notifyOnlineCount();
    scheduleRender();
  }

  function handleBroadcastAudioChunk(msg) {
    var p = (msg && msg.payload) || null;
    if (!p || !p.audioId || !p.sessionId || typeof p.chunkIndex !== 'number' || !p.totalChunks) return;
    var buf = liveState.audioBuffers[p.audioId];
    if (!buf) {
      buf = {
        chunks: new Array(p.totalChunks),
        total: p.totalChunks,
        received: 0,
        mime: p.mime || 'audio/webm',
        label: p.label || 'Bản ghi âm',
        topic: p.topic || '',
        sessionId: p.sessionId,
        recordedAt: p.recordedAt || Date.now()
      };
      liveState.audioBuffers[p.audioId] = buf;
    }
    if (buf.chunks[p.chunkIndex] == null) {
      buf.chunks[p.chunkIndex] = p.data || '';
      buf.received++;
    }
    if (buf.received >= buf.total) {
      try {
        var b64 = buf.chunks.join('');
        var bin = atob(b64);
        var bytes = new Uint8Array(bin.length);
        for (var i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
        var url = URL.createObjectURL(new Blob([bytes], { type: buf.mime }));
        var list = liveState.audios[buf.sessionId] || [];
        list = list.filter(function (x) { return x.audioId !== p.audioId; });
        list.unshift({ audioId: p.audioId, label: buf.label, topic: buf.topic, url: url, recordedAt: buf.recordedAt });
        liveState.audios[buf.sessionId] = list.slice(0, 4);
        delete liveState.audioBuffers[p.audioId];
        scheduleRender();
      } catch (_) {
        delete liveState.audioBuffers[p.audioId];
      }
    }
  }

  function playPortalLiveAudio(studentName, label, url) {
    var bar = document.getElementById('live-portal-audio-bar');
    var titleEl = document.getElementById('live-portal-audio-title');
    var player = document.getElementById('live-portal-audio-player');
    if (!bar || !player) return;
    if (titleEl) titleEl.textContent = '🎙️ ' + studentName + ' — ' + label;
    player.src = url;
    bar.classList.remove('hidden');
    try { player.play(); } catch (_) {}
  }

  function trackTeacherRole() {
    if (!channel || liveState.status !== 'connected') return;
    try {
      channel.track({
        role: liveState.watching ? 'teacher_watching' : 'teacher_idle',
        updatedAt: Date.now()
      });
    } catch (_) {}
  }

  function requestSnapshotFromStudents(targetSessionId) {
    if (!channel || liveState.status !== 'connected') return;
    try {
      channel.send({
        type: 'broadcast',
        event: 'live_request_snapshot',
        payload: {
          targetSessionId: targetSessionId || '*',
          requestedAt: Date.now()
        }
      });
    } catch (_) {}
  }

  function connectChannel() {
    if (channel) return;
    liveState.status = 'connecting';
    liveState.errorMsg = '';
    scheduleRender();

    loadSupabaseSdk(function (ok) {
      if (!liveState.started) return;
      if (!ok) {
        liveState.status = 'error';
        liveState.errorMsg = 'Không tải được thư viện Supabase Realtime (kiểm tra kết nối mạng).';
        scheduleRender();
        return;
      }

      try {
        client = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY, {
          auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
          realtime: { params: { eventsPerSecond: 15 } }
        });

        channel = client.channel(LIVE_CHANNEL_NAME, {
          config: {
            presence: { key: teacherPresenceKey },
            broadcast: { self: false }
          }
        });

        channel
          .on('presence', { event: 'sync' }, function () {
            schedulePresenceSync();
          })
          .on('presence', { event: 'join' }, function () {
            schedulePresenceSync();
          })
          .on('presence', { event: 'leave' }, function () {
            schedulePresenceSync();
          })
          .on('broadcast', { event: 'live_work_update' }, function (msg) {
            handleBroadcastWorkUpdate(msg);
          })
          .on('broadcast', { event: 'live_audio_chunk' }, function (msg) {
            handleBroadcastAudioChunk(msg);
          })
          .subscribe(function (status) {
            if (!liveState.started) return;
            if (status === 'SUBSCRIBED') {
              liveState.status = 'connected';
              liveState.errorMsg = '';
              trackTeacherRole();
              if (liveState.watching) {
                setTimeout(function () { requestSnapshotFromStudents('*'); }, 250);
              }
            } else if (status === 'CHANNEL_ERROR' || status === 'TIMED_OUT') {
              liveState.status = 'error';
              liveState.errorMsg = 'Mất kết nối kênh Realtime (' + status + '). Bấm "Kết nối lại" để thử lại.';
            } else if (status === 'CLOSED') {
              liveState.status = 'idle';
            }
            scheduleRender();
          });
      } catch (err) {
        liveState.status = 'error';
        liveState.errorMsg = 'Lỗi khởi tạo Realtime: ' + (err && err.message ? err.message : String(err));
        scheduleRender();
      }
    });
  }

  function disconnectChannel() {
    try {
      if (channel) {
        channel.untrack();
        if (client) client.removeChannel(channel);
      }
    } catch (_) {}
    if (liveState.presenceSyncTimer) {
      clearTimeout(liveState.presenceSyncTimer);
      liveState.presenceSyncTimer = null;
    }
    channel = null;
    client = null;
    liveState.status = 'idle';
    liveState.students = {};
    liveState.selectedId = '';
    notifyOnlineCount();
  }

  // ==========================================================================
  // GIAO DIỆN GIÁM SÁT LIVE
  // ==========================================================================

  function ensureShellMounted() {
    var host = document.getElementById(liveState.containerId);
    if (!host) return null;
    if (liveState.uiMounted && document.getElementById('live-monitor-root')) {
      return host;
    }

    host.innerHTML = '' +
      '<div id="live-monitor-root" class="live-root">' +
        '<div class="live-banner">' +
          '<div class="live-banner-left">' +
            '<div class="live-title-row">' +
              '<span class="live-pulse-badge"><span class="live-dot"></span> LIVE</span>' +
              '<h1>Phòng Giám Sát Học Viên Trực Tiếp</h1>' +
            '</div>' +
            '<p>Xem trực tiếp từng chữ học viên đang gõ (Writing / Chép chính tả), tiến độ làm câu hỏi (Reading / Listening), trạng thái ghi âm (Speaking) và cảnh báo chuyển tab trên toàn bộ 29 trang web.</p>' +
          '</div>' +
          '<div class="live-banner-actions">' +
            '<span id="live-conn-pill" class="live-conn-pill connecting">Đang kết nối...</span>' +
            '<button type="button" class="btn btn-soft btn-sm" id="live-btn-refresh" title="Yêu cầu tất cả học viên đang online gửi lại bài đang làm ngay lập tức">' +
              '<i class="fa-solid fa-bolt"></i> Đồng bộ ngay' +
            '</button>' +
            '<button type="button" class="btn btn-soft btn-sm hidden" id="live-btn-reconnect">' +
              '<i class="fa-solid fa-rotate-right"></i> Kết nối lại' +
            '</button>' +
          '</div>' +
        '</div>' +

        '<div id="live-kpi-row" class="live-kpi-row"></div>' +

        '<div class="live-toolbar">' +
          '<div class="live-filters">' +
            '<select id="live-class-filter" class="form-control sm" aria-label="Lọc theo lớp">' +
              '<option value="ALL">Tất cả các lớp</option>' +
            '</select>' +
            '<select id="live-site-filter" class="form-control sm" aria-label="Lọc theo từng trang web">' +
              '<option value="ALL">Tất cả các trang web</option>' +
            '</select>' +
            '<select id="live-skill-filter" class="form-control sm" aria-label="Lọc theo kỹ năng">' +
              '<option value="ALL">Tất cả kỹ năng</option>' +
              '<option value="WRITING">✍️ Writing</option>' +
              '<option value="READING">📖 Reading</option>' +
              '<option value="LISTENING">🎧 Listening</option>' +
              '<option value="SPEAKING">🗣️ Speaking</option>' +
              '<option value="MOCK">🎯 Mock Test</option>' +
            '</select>' +
            '<input type="text" id="live-search-input" class="form-control sm" placeholder="Tìm nhanh học viên hoặc bài học..." />' +
            '<label class="live-check-pill" title="Chỉ hiện các bạn đang rời tab hoặc từng chuyển tab">' +
              '<input type="checkbox" id="live-alert-only" />' +
              '<span>⚠️ Có cảnh báo rời tab</span>' +
            '</label>' +
          '</div>' +
          '<div class="live-mode-switch" role="group" aria-label="Chế độ hiển thị">' +
            '<button type="button" class="live-mode-btn active" data-livemode="focus" id="live-mode-focus">' +
              '<i class="fa-solid fa-columns"></i> Tập trung' +
            '</button>' +
            '<button type="button" class="live-mode-btn" data-livemode="wall" id="live-mode-wall">' +
              '<i class="fa-solid fa-table-cells"></i> Lưới lớp học' +
            '</button>' +
          '</div>' +
        '</div>' +

        '<div id="live-site-pills" class="live-site-pills hidden"></div>' +
        '<div id="live-portal-audio-bar" class="live-portal-audio-bar hidden">' +
          '<div class="live-portal-audio-head">' +
            '<strong id="live-portal-audio-title">🎙️ Đang phát bản ghi âm trực tiếp</strong>' +
            '<button type="button" class="btn btn-xs btn-soft" id="live-portal-audio-close">Đóng ✕</button>' +
          '</div>' +
          '<audio id="live-portal-audio-player" controls style="width:100%;height:38px;"></audio>' +
        '</div>' +
        '<div id="live-stage" class="live-stage"></div>' +
      '</div>';

    // Gắn sự kiện thanh lọc (chỉ gắn 1 lần, không bị reset khi rerender dữ liệu live!)
    var clsEl = document.getElementById('live-class-filter');
    var siteEl = document.getElementById('live-site-filter');
    var skEl = document.getElementById('live-skill-filter');
    var searchEl = document.getElementById('live-search-input');
    var alertEl = document.getElementById('live-alert-only');
    var btnRef = document.getElementById('live-btn-refresh');
    var btnRec = document.getElementById('live-btn-reconnect');
    var btnFocus = document.getElementById('live-mode-focus');
    var btnWall = document.getElementById('live-mode-wall');

    if (clsEl) clsEl.addEventListener('change', function (e) { liveState.classFilter = e.target.value; renderLiveBody(); });
    if (siteEl) siteEl.addEventListener('change', function (e) { liveState.siteFilter = e.target.value; renderLiveBody(); });
    if (skEl) skEl.addEventListener('change', function (e) { liveState.skillFilter = e.target.value; renderLiveBody(); });
    if (searchEl) searchEl.addEventListener('input', function (e) { liveState.searchQuery = e.target.value; renderLiveBody(); });
    if (alertEl) alertEl.addEventListener('change', function (e) { liveState.alertOnly = !!e.target.checked; renderLiveBody(); });
    if (btnRef) {
      btnRef.addEventListener('click', function () {
        requestSnapshotFromStudents('*');
        btnRef.classList.add('is-pulsing');
        setTimeout(function () { btnRef.classList.remove('is-pulsing'); }, 600);
      });
    }
    if (btnRec) {
      btnRec.addEventListener('click', function () {
        disconnectChannel();
        connectChannel();
      });
    }
    if (btnFocus) {
      btnFocus.addEventListener('click', function () {
        liveState.viewMode = 'focus';
        btnFocus.classList.add('active');
        if (btnWall) btnWall.classList.remove('active');
        renderLiveBody();
      });
    }
    if (btnWall) {
      btnWall.addEventListener('click', function () {
        liveState.viewMode = 'wall';
        btnWall.classList.add('active');
        if (btnFocus) btnFocus.classList.remove('active');
        renderLiveBody();
      });
    }
    var closeAudioBtn = document.getElementById('live-portal-audio-close');
    if (closeAudioBtn) {
      closeAudioBtn.addEventListener('click', function () {
        var bar = document.getElementById('live-portal-audio-bar');
        var pl = document.getElementById('live-portal-audio-player');
        if (pl) { try { pl.pause(); } catch (_) {} }
        if (bar) bar.classList.add('hidden');
      });
    }

    liveState.uiMounted = true;
    populateLiveClassOptions();
    populateLiveSiteOptions();
    return host;
  }

  function populateLiveSiteOptions() {
    var sel = document.getElementById('live-site-filter');
    var pillsEl = document.getElementById('live-site-pills');
    var siteCounts = {};
    var siteNames = {};

    if (typeof liveState.getCatalog === 'function') {
      try {
        (liveState.getCatalog() || []).forEach(function (item) {
          var cid = item && (item.siteId || item.id);
          if (cid) {
            siteNames[cid] = item.title || item.name || cid;
          }
        });
      } catch (_) {}
    }

    var allStudents = getStudentList();
    allStudents.forEach(function (st) {
      var sid = st.siteId || 'unknown';
      siteCounts[sid] = (siteCounts[sid] || 0) + 1;
      if (!siteNames[sid]) {
        siteNames[sid] = getFriendlySiteTitle(st.siteId, st.siteName) || sid;
      }
    });

    var activeSites = Object.keys(siteCounts).sort(function (a, b) {
      return (siteCounts[b] - siteCounts[a]) || String(siteNames[a]).localeCompare(String(siteNames[b]));
    });
    var inactiveSites = Object.keys(siteNames).filter(function (id) { return !siteCounts[id]; }).sort(function (a, b) {
      return String(siteNames[a]).localeCompare(String(siteNames[b]));
    });

    if (sel) {
      var sig = activeSites.map(function (id) { return id + ':' + siteCounts[id]; }).join(',') + '|' + inactiveSites.length;
      if (sel.getAttribute('data-opts-sig') !== sig) {
        var html = '<option value="ALL">Tất cả các trang web (' + allStudents.length + ' online)</option>';
        if (activeSites.length) {
          html += '<optgroup label="🟢 Đang có học viên học ngay lúc này">' +
            activeSites.map(function (id) {
              return '<option value="' + esc(id) + '">● ' + esc(siteNames[id]) + ' (' + siteCounts[id] + ' bạn)</option>';
            }).join('') +
            '</optgroup>';
        }
        if (inactiveSites.length) {
          html += '<optgroup label="Các trang web khác (0 online)">' +
            inactiveSites.map(function (id) {
              return '<option value="' + esc(id) + '">' + esc(siteNames[id]) + '</option>';
            }).join('') +
            '</optgroup>';
        }
        sel.innerHTML = html;
        sel.setAttribute('data-opts-sig', sig);
        var validIds = activeSites.concat(inactiveSites);
        sel.value = validIds.indexOf(liveState.siteFilter) !== -1 ? liveState.siteFilter : 'ALL';
      }
    }

    if (pillsEl) {
      if (activeSites.length === 0) {
        pillsEl.classList.add('hidden');
        pillsEl.innerHTML = '';
      } else {
        pillsEl.classList.remove('hidden');
        var pillsHtml =
          '<span class="live-site-pills-label"><i class="fa-solid fa-globe"></i> Đang hoạt động:</span>' +
          '<button type="button" class="live-site-pill ' + (liveState.siteFilter === 'ALL' ? 'active' : '') + '" data-livesite="ALL">' +
            'Tất cả web <span class="lsp-cnt">' + allStudents.length + '</span>' +
          '</button>' +
          activeSites.map(function (id) {
            return '<button type="button" class="live-site-pill ' + (liveState.siteFilter === id ? 'active' : '') + '" data-livesite="' + esc(id) + '">' +
              '<span class="live-dot-inline online"></span> ' + esc(siteNames[id]) +
              ' <span class="lsp-cnt">' + siteCounts[id] + '</span>' +
            '</button>';
          }).join('');
        pillsEl.innerHTML = pillsHtml;
        pillsEl.querySelectorAll('[data-livesite]').forEach(function (btn) {
          btn.addEventListener('click', function () {
            liveState.siteFilter = btn.getAttribute('data-livesite') || 'ALL';
            if (sel) sel.value = liveState.siteFilter;
            renderLiveBody();
          });
        });
      }
    }
  }

  function populateLiveClassOptions() {
    var sel = document.getElementById('live-class-filter');
    if (!sel) return;
    var classSet = {};
    if (typeof liveState.getClasses === 'function') {
      try {
        (liveState.getClasses() || []).forEach(function (c) {
          if (c) classSet[String(c).toUpperCase()] = true;
        });
      } catch (_) {}
    }
    Object.keys(liveState.students).forEach(function (sid) {
      var cc = liveState.students[sid] && liveState.students[sid].classCode;
      if (cc && cc !== 'Chưa rõ') classSet[String(cc).toUpperCase()] = true;
    });

    var sorted = Object.keys(classSet).sort();
    var currentVal = liveState.classFilter || 'ALL';
    var html = '<option value="ALL">Tất cả các lớp</option>' + sorted.map(function (c) {
      return '<option value="' + esc(c) + '">Lớp ' + esc(c) + '</option>';
    }).join('');
    if (sel.getAttribute('data-opts-sig') !== sorted.join(',')) {
      sel.innerHTML = html;
      sel.setAttribute('data-opts-sig', sorted.join(','));
      sel.value = sorted.indexOf(currentVal) !== -1 ? currentVal : 'ALL';
    }
  }

  function scheduleRender() {
    if (!liveState.watching) return;
    if (liveState.renderScheduled) return;
    liveState.renderScheduled = true;
    setTimeout(function () {
      liveState.renderScheduled = false;
      renderLiveBody();
    }, 60);
  }

  function renderFieldsHtml(st, compactMode) {
    var fields = Array.isArray(st.fields) ? st.fields : [];
    var typing = isStudentCurrentlyTyping(st);

    if (fields.length > 0) {
      var listToShow = compactMode ? fields.slice(0, 2) : fields;
      return listToShow.map(function (f, idx) {
        var text = String(f.text || '');
        var displayText = compactMode && text.length > 520 ? ('…' + text.slice(-520)) : text;
        var showCaret = typing && (f.focused || fields.length === 1);
        return '' +
          '<div class="live-field-card ' + (showCaret ? 'is-typing-field' : '') + '">' +
            '<div class="live-field-head">' +
              '<span class="live-field-label">' +
                '<i class="fa-solid fa-pen-nib"></i> ' + esc(f.label || 'Bài viết') +
                (showCaret ? ' <span class="live-typing-chip">đang gõ…</span>' : '') +
              '</span>' +
              '<div class="live-field-meta">' +
                '<span class="live-word-badge">' + (f.words || 0) + ' từ</span>' +
                (!compactMode && text.trim()
                  ? '<button type="button" class="btn btn-xs btn-soft live-copy-field-btn" data-sid="' + esc(st.sessionId) + '" data-fidx="' + idx + '" title="Copy toàn bộ đoạn bài viết này"><i class="fa-regular fa-copy"></i> Copy</button>'
                  : '') +
              '</div>' +
            '</div>' +
            '<div class="live-paper-box ' + (compactMode ? 'compact' : '') + '" data-live-scroll="' + esc(st.sessionId + '_' + idx) + '">' +
              (displayText
                ? '<span class="live-paper-text">' + esc(displayText) + '</span>'
                : '<span class="live-paper-placeholder">Học viên vừa đặt con trỏ vào ô viết, đang chuẩn bị gõ…</span>') +
              (showCaret ? '<span class="live-caret" aria-hidden="true"></span>' : '') +
            '</div>' +
          '</div>';
      }).join('');
    }

    // Nếu chưa nhận Broadcast full fields nhưng Presence có preview ngắn
    if (st.preview) {
      return '' +
        '<div class="live-field-card">' +
          '<div class="live-field-head">' +
            '<span class="live-field-label"><i class="fa-solid fa-pen-nib"></i> Nội dung đang viết (đang đồng bộ bản đầy đủ…)</span>' +
            '<span class="live-word-badge">' + (st.totalWords || 0) + ' từ</span>' +
          '</div>' +
          '<div class="live-paper-box ' + (compactMode ? 'compact' : '') + '">' +
            '<span class="live-paper-text">' + esc(st.preview) + '</span>' +
            (typing ? '<span class="live-caret" aria-hidden="true"></span>' : '') +
          '</div>' +
        '</div>';
    }

    return '';
  }

  function renderQuizAndSpeakingHtml(st, compactMode) {
    var parts = [];

    var clips = liveState.audios[st.sessionId] || [];
    if (st.speakingStatus === 'recording' || st.recordedAudioCount > 0 || clips.length > 0) {
      var isRec = st.speakingStatus === 'recording';
      var recSec = (isRec && st.recordingStartedAt) ? Math.max(0, Math.floor((Date.now() - st.recordingStartedAt) / 1000)) : 0;
      if (isRec) {
        parts.push(
          '<div class="live-activity-box is-recording">' +
            '<div class="live-activity-title" style="justify-content:space-between;flex-wrap:wrap;">' +
              '<span style="display:inline-flex;align-items:center;gap:8px;">' +
                '<span class="live-eq-bars" aria-hidden="true"><span></span><span></span><span></span><span></span><span></span></span>' +
                '<strong>ĐANG GHI ÂM SPEAKING TRỰC TIẾP…</strong>' +
              '</span>' +
              '<span class="live-rec-timer">' + formatDuration(recSec) + '</span>' +
            '</div>' +
            (st.content ? '<div class="live-activity-sub">Chủ đề: ' + esc(st.content) + '</div>' : '') +
          '</div>'
        );
      }
      if (clips.length > 0) {
        parts.push(clips.slice(0, compactMode ? 1 : 4).map(function (c, cidx) {
          return '<div class="live-activity-box is-speaking" style="display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;">' +
            '<span><i class="fa-solid fa-microphone-lines"></i> <strong>' + esc(c.label) + '</strong> · Vừa thu xong</span>' +
            '<button type="button" class="btn btn-xs btn-primary live-play-audio-btn" data-play-sid="' + esc(st.sessionId) + '" data-play-idx="' + cidx + '"><i class="fa-solid fa-play"></i> Nghe ngay</button>' +
          '</div>';
        }).join(''));
      } else if (!isRec && st.recordedAudioCount > 0) {
        parts.push(
          '<div class="live-activity-box is-speaking">' +
            '<div class="live-activity-title"><i class="fa-solid fa-microphone-lines"></i> <strong>Speaking:</strong> Đã thu ' + st.recordedAudioCount + ' bản ghi âm trong phiên này</div>' +
          '</div>'
        );
      }
    }

    if (st.totalQuestions > 0 || st.answeredCount > 0 || (st.answers && st.answers.length)) {
      var pct = st.totalQuestions > 0 ? Math.min(100, Math.round((st.answeredCount / st.totalQuestions) * 100)) : 0;
      var ansChips = (st.answers || []).slice(0, compactMode ? 12 : 45).map(function (a) {
        return '<span class="live-ans-chip">' + esc(a) + '</span>';
      }).join('');
      parts.push(
        '<div class="live-activity-box is-quiz">' +
          '<div class="live-activity-title">' +
            '<i class="fa-solid fa-list-check"></i> ' +
            '<strong>Tiến độ trắc nghiệm: ' + (st.answeredCount || 0) + (st.totalQuestions ? (' / ' + st.totalQuestions + ' câu (' + pct + '%)') : ' câu đã chọn') + '</strong>' +
          '</div>' +
          (st.totalQuestions > 0
            ? '<div class="live-progress-track"><div class="live-progress-fill" style="width:' + pct + '%;"></div></div>'
            : '') +
          (ansChips ? '<div class="live-ans-grid">' + ansChips + '</div>' : '') +
        '</div>'
      );
    }

    if (st.result) {
      parts.push(
        '<div class="live-activity-box is-result">' +
          '<i class="fa-solid fa-award"></i> <strong>Kết quả / Điểm hiện tại:</strong> ' + esc(st.result) +
        '</div>'
      );
    }

    // Hoạt động & bước học hiện tại (hiển thị kể cả khi học viên đang đọc đề / học từ vựng / chưa gõ bài)
    var idleSec = st.lastActivityAt ? Math.max(0, Math.floor((Date.now() - st.lastActivityAt) / 1000)) : 0;
    var typingNow = isStudentCurrentlyTyping(st);
    var recNow = st.speakingStatus === 'recording';
    var acts = Array.isArray(st.recentActions) ? st.recentActions : (st.lastAction ? [{ time: '', text: st.lastAction }] : []);
    if (st.currentStep || st.mediaPlaying || idleSec >= 45 || acts.length > 0) {
      var actRows = acts.slice(0, compactMode ? 2 : 6).map(function (ac) {
        return '<div class="live-act-row">' +
          (ac.time ? '<span class="live-act-time">' + esc(ac.time) + '</span>' : '') +
          '<span>' + esc(ac.text) + '</span>' +
        '</div>';
      }).join('');
      parts.push(
        '<div class="live-activity-box is-timeline">' +
          (st.currentStep ? '<div class="live-step-line"><i class="fa-solid fa-location-dot"></i> <strong>Đang ở bước:</strong> ' + esc(st.currentStep) + '</div>' : '') +
          (st.mediaPlaying ? '<div class="live-media-line"><i class="fa-solid fa-volume-high"></i> <strong>Đang nghe phát âm / audio trên trang</strong></div>' : '') +
          (!typingNow && !recNow && !st.mediaPlaying && st.tabVisible !== false && idleSec >= 45
            ? '<div class="live-idle-line"><i class="fa-solid fa-moon"></i> Đứng yên <strong>' + formatDuration(idleSec) + '</strong> chưa chạm chuột / gõ phím</div>'
            : '') +
          (actRows ? '<div class="live-act-list">' + actRows + '</div>' : '') +
        '</div>'
      );
    }

    return parts.join('');
  }

  function renderFocusInspector(st) {
    if (!st) {
      return '' +
        '<div class="live-inspector-empty">' +
          '<i class="fa-solid fa-hand-pointer"></i>' +
          '<h3>Chọn 1 học viên bên trái để xem trực tiếp</h3>' +
          '<p>Mọi thay đổi khi học viên gõ chữ, chọn đáp án, ghi âm hoặc chuyển tab sẽ hiển thị ngay tại đây.</p>' +
        '</div>';
    }

    var sk = getSkillMeta(st.skill);
    var typing = isStudentCurrentlyTyping(st);
    var isAway = st.tabVisible === false;
    var fieldsHtml = renderFieldsHtml(st, false);
    var actHtml = renderQuizAndSpeakingHtml(st, false);

    var noWorkYet = !fieldsHtml && !actHtml;

    return '' +
      '<div class="live-inspector-card ' + (isAway ? 'is-away' : '') + '">' +
        '<div class="live-inspector-head">' +
          '<div class="live-ins-identity">' +
            '<div class="live-ins-name-row">' +
              '<h2>' + esc(st.studentName) + '</h2>' +
              '<span class="live-class-pill">' + esc(st.classCode || 'Chưa rõ') + '</span>' +
              '<span class="live-skill-pill ' + sk.cls + '">' + sk.icon + ' ' + esc(sk.label) + '</span>' +
            '</div>' +
            '<div class="live-ins-meta">' +
              '<span><i class="fa-solid fa-globe"></i> <strong>' + esc(getFriendlySiteTitle(st.siteId, st.siteName)) + '</strong></span>' +
              '<span><i class="fa-solid fa-book-open"></i> ' + esc(st.content || 'Đang mở trang học') + '</span>' +
              '<span><i class="fa-solid fa-laptop"></i> ' + esc(st.device || 'Thiết bị') + '</span>' +
            '</div>' +
          '</div>' +
          '<div class="live-ins-badges">' +
            (isAway
              ? '<span class="live-status-pill away"><i class="fa-solid fa-triangle-exclamation"></i> ĐANG RỜI TAB!</span>'
              : (typing
                ? '<span class="live-status-pill typing"><span class="live-dot-sm"></span> Đang gõ bài…</span>'
                : '<span class="live-status-pill online"><span class="live-dot-sm"></span> Đang trên trang bài</span>')) +
            '<span class="live-status-pill timer"><i class="fa-regular fa-clock"></i> ' + formatDuration(getLiveDurationSec(st)) + '</span>' +
            '<span class="live-status-pill ' + (st.tabSwitchCount > 0 ? 'warn' : 'muted') + '" title="Số lần học viên chuyển sang tab/cửa sổ khác trong phiên này">' +
              '<i class="fa-solid fa-arrow-right-from-bracket"></i> Rời tab: ' + (st.tabSwitchCount || 0) + ' lần' +
            '</span>' +
          '</div>' +
        '</div>' +

        '<div class="live-inspector-subbar">' +
          '<span class="live-sync-note"><i class="fa-solid fa-satellite-dish"></i> Cập nhật gần nhất: <strong>' + formatAgo(st.updatedAt) + '</strong></span>' +
          '<div class="live-subbar-actions">' +
            '<label class="live-autoscroll-toggle">' +
              '<input type="checkbox" id="live-autoscroll-check" ' + (liveState.autoScroll ? 'checked' : '') + ' />' +
              '<span>Tự cuộn theo dòng đang gõ</span>' +
            '</label>' +
            '<button type="button" class="btn btn-xs btn-soft" id="live-ping-one-btn" data-sid="' + esc(st.sessionId) + '">' +
              '<i class="fa-solid fa-arrows-rotate"></i> Làm mới bài bạn này' +
            '</button>' +
          '</div>' +
        '</div>' +

        '<div class="live-inspector-body">' +
          fieldsHtml +
          actHtml +
          (noWorkYet
            ? '<div class="live-waiting-work">' +
                '<div class="live-waiting-icon">👀</div>' +
                '<h4>Học viên đang xem đề / đọc hướng dẫn</h4>' +
                '<p>Ngay khi <strong>' + esc(st.studentName) + '</strong> bắt đầu gõ vào khung Writing, điền từ, chọn đáp án hoặc bấm ghi âm, nội dung sẽ hiện trực tiếp tại đây trong chưa đầy 1 giây.</p>' +
              '</div>'
            : '') +
        '</div>' +
      '</div>';
  }

  function renderWallCard(st) {
    var sk = getSkillMeta(st.skill);
    var typing = isStudentCurrentlyTyping(st);
    var isAway = st.tabVisible === false;
    var fieldsHtml = renderFieldsHtml(st, true);
    var actHtml = renderQuizAndSpeakingHtml(st, true);

    return '' +
      '<div class="live-wall-card ' + (isAway ? 'is-away' : (typing ? 'is-typing' : '')) + '" data-open-sid="' + esc(st.sessionId) + '">' +
        '<div class="live-wall-head">' +
          '<div>' +
            '<div class="live-wall-name">' +
              '<span class="live-dot-inline ' + (isAway ? 'away' : (typing ? 'typing' : 'online')) + '"></span>' +
              '<strong>' + esc(st.studentName) + '</strong>' +
              '<span class="live-class-pill sm">' + esc(st.classCode || 'Chưa rõ') + '</span>' +
            '</div>' +
            '<div class="live-wall-sub">' + sk.icon + ' ' + esc(getFriendlySiteTitle(st.siteId, st.siteName)) + ' • ' + esc(st.content || '') + '</div>' +
          '</div>' +
          '<div class="live-wall-right">' +
            '<span class="live-wall-time">' + formatDuration(getLiveDurationSec(st)) + '</span>' +
            (isAway
              ? '<span class="live-mini-badge away">RỜI TAB!</span>'
              : (typing ? '<span class="live-mini-badge typing">Đang gõ…</span>' : '')) +
          '</div>' +
        '</div>' +
        '<div class="live-wall-body">' +
          (fieldsHtml || actHtml || '<div class="live-wall-idle">👀 Đang xem đề / đọc bài học…</div>') +
        '</div>' +
        '<div class="live-wall-foot">' +
          '<span>' +
            (st.totalWords > 0 ? ('✍️ ' + st.totalWords + ' từ') : '') +
            (st.totalQuestions > 0 ? (' • 📋 ' + st.answeredCount + '/' + st.totalQuestions + ' câu') : '') +
            (st.tabSwitchCount > 0 ? (' • <strong class="text-rose">⚠️ Rời tab ' + st.tabSwitchCount + ' lần</strong>') : '') +
          '</span>' +
          '<span class="live-wall-zoom">Xem phóng to →</span>' +
        '</div>' +
      '</div>';
  }

  function renderLiveBody() {
    if (!liveState.watching) return;
    ensureShellMounted();
    populateLiveClassOptions();
    populateLiveSiteOptions();

    // 1. Connection status pill
    var connPill = document.getElementById('live-conn-pill');
    var btnRec = document.getElementById('live-btn-reconnect');
    if (connPill) {
      if (liveState.status === 'connected') {
        connPill.className = 'live-conn-pill connected';
        connPill.innerHTML = '<span class="live-dot-sm"></span> Đã kết nối Realtime (Supabase)';
        if (btnRec) btnRec.classList.add('hidden');
      } else if (liveState.status === 'error') {
        connPill.className = 'live-conn-pill error';
        connPill.innerHTML = '<i class="fa-solid fa-circle-exclamation"></i> ' + esc(liveState.errorMsg || 'Lỗi kết nối');
        if (btnRec) btnRec.classList.remove('hidden');
      } else {
        connPill.className = 'live-conn-pill connecting';
        connPill.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Đang kết nối kênh LIVE...';
        if (btnRec) btnRec.classList.add('hidden');
      }
    }

    var allList = getStudentList();
    var filtered = getFilteredStudents();

    // 2. KPI Summary
    var typingCount = allList.filter(isStudentCurrentlyTyping).length;
    var awayCount = allList.filter(function (s) { return s.tabVisible === false; }).length;
    var switchAlertCount = allList.filter(function (s) { return (s.tabSwitchCount || 0) > 0; }).length;
    var totalLiveWords = allList.reduce(function (sum, s) { return sum + (Number(s.totalWords) || 0); }, 0);

    var kpiEl = document.getElementById('live-kpi-row');
    if (kpiEl) {
      kpiEl.innerHTML = '' +
        '<div class="live-kpi-card green">' +
          '<div class="live-kpi-val">' + allList.length + '</div>' +
          '<div class="live-kpi-lbl">🟢 Học viên đang online</div>' +
        '</div>' +
        '<div class="live-kpi-card indigo">' +
          '<div class="live-kpi-val">' + typingCount + '</div>' +
          '<div class="live-kpi-lbl">✍️ Đang gõ bài ngay lúc này</div>' +
        '</div>' +
        '<div class="live-kpi-card ' + (awayCount > 0 ? 'rose-alert' : 'slate') + '">' +
          '<div class="live-kpi-val">' + awayCount + (switchAlertCount > awayCount ? (' <small>(' + switchAlertCount + ' có chuyển tab)</small>') : '') + '</div>' +
          '<div class="live-kpi-lbl">⚠️ Đang rời khỏi tab làm bài</div>' +
        '</div>' +
        '<div class="live-kpi-card violet">' +
          '<div class="live-kpi-val">' + totalLiveWords.toLocaleString('vi-VN') + '</div>' +
          '<div class="live-kpi-lbl">📝 Tổng số từ đang viết trực tiếp</div>' +
        '</div>';
    }

    // 3. Stage content
    var stage = document.getElementById('live-stage');
    if (!stage) return;

    if (allList.length === 0) {
      stage.innerHTML = '' +
        '<div class="live-empty-state">' +
          '<div class="live-empty-radar">' +
            '<span class="radar-ring"></span>' +
            '<span class="radar-core">📡</span>' +
          '</div>' +
          '<h3>Hiện chưa có học viên nào đang mở trang học</h3>' +
          '<p>Màn hình này đang mở sẵn kênh <strong>Supabase Realtime</strong>. Ngay khi bất kỳ học viên nào đăng nhập và mở một trong 29 trang web của cô, tên học viên và <strong>từng chữ các bạn đang gõ</strong> sẽ tự động xuất hiện ngay lập tức mà cô không cần bấm tải lại trang!</p>' +
          '<div class="live-test-tip">' +
            '<strong>💡 Mẹo cô tự thử nghiệm ngay bây giờ:</strong> Mở 1 cửa sổ ẩn danh (Incognito), đăng nhập bằng tài khoản 1 học viên ở E-Learning Profile rồi mở bất kỳ trang Writing nào và thử gõ vài câu — cô sẽ thấy chữ nhảy trực tiếp trên màn hình này luôn!' +
          '</div>' +
        '</div>';
      return;
    }

    if (filtered.length === 0) {
      stage.innerHTML = '' +
        '<div class="live-empty-state compact">' +
          '<h3>Không có học viên online nào khớp bộ lọc hiện tại</h3>' +
          '<p>Đang có <strong>' + allList.length + ' học viên online</strong> ở lớp/kỹ năng khác. Hãy chọn "Tất cả các lớp" hoặc xóa từ khóa tìm kiếm để xem.</p>' +
        '</div>';
      return;
    }

    // Lưu vị trí scroll của các ô live-paper-box nếu tắt autoScroll
    var prevScrollMap = {};
    if (!liveState.autoScroll) {
      stage.querySelectorAll('[data-live-scroll]').forEach(function (box) {
        prevScrollMap[box.getAttribute('data-live-scroll')] = box.scrollTop;
      });
    }

    if (liveState.viewMode === 'wall') {
      stage.innerHTML = '<div class="live-wall-grid">' + filtered.map(renderWallCard).join('') + '</div>';
      stage.querySelectorAll('[data-open-sid]').forEach(function (card) {
        card.addEventListener('click', function () {
          liveState.selectedId = card.getAttribute('data-open-sid');
          liveState.viewMode = 'focus';
          var bf = document.getElementById('live-mode-focus');
          var bw = document.getElementById('live-mode-wall');
          if (bf) bf.classList.add('active');
          if (bw) bw.classList.remove('active');
          requestSnapshotFromStudents(liveState.selectedId);
          renderLiveBody();
        });
      });
    } else {
      // Focus Split View
      if (!liveState.selectedId || !filtered.some(function (s) { return s.sessionId === liveState.selectedId; })) {
        liveState.selectedId = filtered[0].sessionId;
      }
      var selectedStudent = filtered.find(function (s) { return s.sessionId === liveState.selectedId; }) || filtered[0];

      var listHtml = filtered.map(function (st) {
        var active = st.sessionId === selectedStudent.sessionId;
        var typing = isStudentCurrentlyTyping(st);
        var isAway = st.tabVisible === false;
        var sk = getSkillMeta(st.skill);
        return '' +
          '<button type="button" class="live-student-item ' + (active ? 'active' : '') + ' ' + (isAway ? 'is-away' : '') + '" data-select-sid="' + esc(st.sessionId) + '">' +
            '<div class="live-st-top">' +
              '<span class="live-st-name">' +
                '<span class="live-dot-inline ' + (isAway ? 'away' : (typing ? 'typing' : 'online')) + '"></span>' +
                esc(st.studentName) +
              '</span>' +
              '<span class="live-class-pill sm">' + esc(st.classCode || 'Chưa rõ') + '</span>' +
            '</div>' +
            '<div class="live-st-site">' + sk.icon + ' ' + esc(getFriendlySiteTitle(st.siteId, st.siteName)) + '</div>' +
            '<div class="live-st-bottom">' +
              '<span class="live-st-metrics">' +
                (isAway
                  ? '<strong class="text-rose">⚠️ Đang rời tab</strong>'
                  : (typing
                    ? '<strong class="text-emerald">✍️ Đang gõ…</strong>'
                    : (st.speakingStatus === 'recording'
                      ? '<strong class="text-rose">🎙️ Đang ghi âm</strong>'
                      : (st.totalWords > 0
                        ? ('📝 ' + st.totalWords + ' từ')
                        : (st.totalQuestions > 0 ? ('📋 ' + st.answeredCount + '/' + st.totalQuestions + ' câu') : '👀 Đang học'))))) +
              '</span>' +
              '<span class="live-st-timer">' + formatDuration(getLiveDurationSec(st)) + '</span>' +
            '</div>' +
          '</button>';
      }).join('');

      stage.innerHTML = '' +
        '<div class="live-split">' +
          '<aside class="live-sidebar">' +
            '<div class="live-sidebar-head">' +
              '<span>Danh sách đang online</span>' +
              '<span class="live-count-chip">' + filtered.length + '</span>' +
            '</div>' +
            '<div class="live-sidebar-list">' + listHtml + '</div>' +
          '</aside>' +
          '<section class="live-inspector">' +
            renderFocusInspector(selectedStudent) +
          '</section>' +
        '</div>';

      stage.querySelectorAll('[data-select-sid]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          liveState.selectedId = btn.getAttribute('data-select-sid');
          requestSnapshotFromStudents(liveState.selectedId);
          renderLiveBody();
        });
      });

      var autoCheck = document.getElementById('live-autoscroll-check');
      if (autoCheck) {
        autoCheck.addEventListener('change', function (e) {
          liveState.autoScroll = !!e.target.checked;
        });
      }

      var pingBtn = document.getElementById('live-ping-one-btn');
      if (pingBtn) {
        pingBtn.addEventListener('click', function () {
          requestSnapshotFromStudents(pingBtn.getAttribute('data-sid'));
        });
      }

      stage.querySelectorAll('.live-copy-field-btn').forEach(function (btn) {
        btn.addEventListener('click', function () {
          var sid = btn.getAttribute('data-sid');
          var fidx = parseInt(btn.getAttribute('data-fidx'), 10);
          var st = liveState.students[sid];
          var txt = st && st.fields && st.fields[fidx] ? st.fields[fidx].text : '';
          if (!txt) return;
          try {
            navigator.clipboard.writeText(txt).then(function () {
              btn.innerHTML = '<i class="fa-solid fa-check"></i> Đã copy';
              setTimeout(function () { btn.innerHTML = '<i class="fa-regular fa-copy"></i> Copy'; }, 1500);
            });
          } catch (_) {}
        });
      });
    }

    // Gắn nút nghe audio trực tiếp (không bị ngắt khi bài gõ cập nhật)
    stage.querySelectorAll('.live-play-audio-btn').forEach(function (btn) {
      btn.addEventListener('click', function (ev) {
        ev.stopPropagation();
        var sid = btn.getAttribute('data-play-sid');
        var cidx = parseInt(btn.getAttribute('data-play-idx'), 10);
        var st = liveState.students[sid];
        var clip = liveState.audios[sid] && liveState.audios[sid][cidx];
        if (!clip || !clip.url) return;
        playPortalLiveAudio(st ? st.studentName : 'Học viên', clip.label, clip.url);
      });
    });

    // Khôi phục hoặc tự cuộn xuống cuối khung đang gõ
    stage.querySelectorAll('[data-live-scroll]').forEach(function (box) {
      if (liveState.autoScroll) {
        box.scrollTop = box.scrollHeight;
      } else {
        var k = box.getAttribute('data-live-scroll');
        if (prevScrollMap[k] != null) box.scrollTop = prevScrollMap[k];
      }
    });
  }

  function startUiTicker() {
    if (liveState.tickTimer) return;
    liveState.tickTimer = setInterval(function () {
      var pruned = pruneMissingStudents();
      if (pruned) {
        notifyOnlineCount();
        renderLiveBody();
      } else if (liveState.watching && Object.keys(liveState.students).length > 0) {
        renderLiveBody();
      }
    }, 1500);
  }

  function stopUiTicker() {
    if (liveState.tickTimer) {
      clearInterval(liveState.tickTimer);
      liveState.tickTimer = null;
    }
  }

  window.VstepLiveMonitor = {
    start: function (opts) {
      opts = opts || {};
      if (opts.containerId) liveState.containerId = opts.containerId;
      if (typeof opts.getClasses === 'function') liveState.getClasses = opts.getClasses;
      if (typeof opts.getCatalog === 'function') liveState.getCatalog = opts.getCatalog;
      if (typeof opts.onCountChange === 'function') liveState.onCountChange = opts.onCountChange;
      if (liveState.started) {
        notifyOnlineCount();
        return;
      }
      liveState.started = true;
      startUiTicker();
      connectChannel();
    },

    setWatching: function (isWatching) {
      var next = !!isWatching;
      var changed = (liveState.watching !== next);
      liveState.watching = next;
      if (next) {
        if (!liveState.started) {
          this.start();
        }
        ensureShellMounted();
        renderLiveBody();
        if (liveState.status === 'connected') {
          trackTeacherRole();
          if (changed) {
            requestSnapshotFromStudents('*');
          }
        }
      } else if (changed && liveState.status === 'connected') {
        trackTeacherRole();
      }
    },

    getOnlineCount: function () {
      return Object.keys(liveState.students).length;
    },

    stop: function () {
      liveState.started = false;
      liveState.watching = false;
      liveState.uiMounted = false;
      stopUiTicker();
      disconnectChannel();
    }
  };
})();
