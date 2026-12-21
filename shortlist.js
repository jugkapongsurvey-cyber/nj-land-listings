/* ลิงก์รวมแปลงที่ทีมงานส่งให้ลูกค้า (shortlist.html?s=<โทเคน>) · 21 ธ.ค. 69
 *
 * ⚠️ กติกาที่ห้ามผ่อน
 *   · แปลงมาจาก GET /api/public/shortlist/:token เท่านั้น — เซิร์ฟเวอร์คัดจากประกาศที่เปิดอยู่จริง
 *     แปลงที่ขาย/ถอนแล้วหายเอง หน้านี้บอกแค่จำนวน ไม่บอกรหัส
 *   · ปุ่มต้องชื่อ "สนใจแปลงนี้" ตรงตัว — ข้อความที่ทีมคัดลอกส่งลูกค้าอ้างชื่อนี้ (slText ใน app.js ของระบบ)
 *   · ห้ามเก็บโทเคนลง localStorage — เก็บได้แค่ค่าย่อทางเดียว ไว้รู้ว่าเครื่องนี้เคยเปิดแล้ว (ยอด "คน" จะได้ไม่นับซ้ำ)
 *   · &team=1 = ทีมเปิดดูเอง: ส่ง team:true (ไม่นับยอด) และกดสนใจไม่ได้ ไม่งั้นทีมได้แจ้งเตือนปลอมของตัวเอง
 */
(function () {
  'use strict';

  var NJL = window.NJListing, esc = NJL.esc;
  var q = new URLSearchParams(location.search);
  var token = String(q.get('s') || '');
  var team = q.get('team') === '1';
  var picked = [], busy = {};

  function $(id) { return document.getElementById(id); }
  function api() { return (window.NJ_API_BASE || 'https://app.njteedinsure.com') + '/api/public/shortlist/' + encodeURIComponent(token); }
  function post(path, body) {
    return fetch(api() + path, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) })
      .then(function (r) {
        return r.json().catch(function () { return {}; }).then(function (d) {
          if (!r.ok) { var e = new Error(d.error || ''); e.status = r.status; throw e; }
          return d;
        });
      });
  }
  function contacts() {
    return '<span class="slp-acts">' +
      '<a class="slp-btn slp-line" href="' + esc(NJL.LINE) + '" target="_blank" rel="noopener" data-contact="line">ทักไลน์ทีมงาน</a>' +
      '<a class="slp-btn" href="' + esc(NJL.TEL) + '" data-contact="tel">โทร 02-162-0405</a>' +
      '<a class="slp-btn" href="' + esc(NJL.TEL2) + '" data-contact="tel">โทร 084-915-8601</a></span>';
  }
  function state(title, text, extra) {
    $('slp-sum').hidden = true;
    $('slp-root').innerHTML = '<div class="slp-empty"><b>' + esc(title) + '</b><p>' + esc(text) + '</p>' + (extra || '') + contacts() +
      '<a class="slp-all" href="listings.html">ดูประกาศที่ดินทั้งหมด →</a></div>';
  }
  function fail(status) {
    if (status === 404) return state('ไม่พบลิงก์นี้', 'ลิงก์อาจคัดลอกมาไม่ครบ ลองเปิดจากข้อความเดิมอีกครั้ง หรือทักทีมงานเพื่อขอลิงก์ใหม่');
    if (status === 410) return state('ลิงก์นี้ปิดแล้วหรือหมดอายุ', 'ทักทีมงานเพื่อขอลิงก์ใหม่ได้เลย ทีมจะเลือกแปลงที่ยังเปิดขายอยู่ให้');
    state('ตอนนี้โหลดข้อมูลไม่สำเร็จ', 'กรุณาลองใหม่อีกครั้ง หรือติดต่อทีมงานโดยตรง',
      '<button type="button" class="slp-btn slp-main-btn" data-slp-retry>ลองใหม่</button>');
  }

  // ค่าย่อทางเดียวของโทเคน — ย้อนกลับเป็นลิงก์ไม่ได้
  function mark() {
    var h = 5381;
    for (var i = 0; i < token.length; i++) h = ((h * 33) ^ token.charCodeAt(i)) >>> 0;
    return 'nj_sl_' + h.toString(36);
  }
  function sendOpen() {
    var first = false;
    if (!team) {
      try { first = !localStorage.getItem(mark()); localStorage.setItem(mark(), '1'); } catch (e) { first = false; }
    }
    post('/open', team ? { team: true } : { first: first }).catch(function () { /* นับยอดไม่ได้ไม่กระทบลูกค้า */ });
  }

  function dateTh(s) {
    var d = new Date(String(s || '') + 'T00:00:00');
    return isNaN(d) ? '' : d.toLocaleDateString('th-TH', { day: 'numeric', month: 'short', year: 'numeric' });
  }
  function paintBtn(b) {
    var on = picked.indexOf(b.getAttribute('data-slp-pick')) >= 0;
    b.className = 'slp-pick' + (on ? ' on' : '');
    b.setAttribute('aria-pressed', on ? 'true' : 'false');
    b.textContent = on ? '✓ สนใจแล้ว — กดอีกครั้งเพื่อยกเลิก' : 'สนใจแปลงนี้';
    b.setAttribute('aria-label', b.textContent + ' รหัส ' + b.getAttribute('data-slp-pick'));
  }
  function paint() {
    Array.prototype.forEach.call(document.querySelectorAll('[data-slp-pick]'), paintBtn);
    var s = $('slp-sum');
    s.hidden = !picked.length;
    s.innerHTML = picked.length
      ? '<div><b>แปลงที่สนใจ: ' + esc(picked.join(', ')) + '</b><span>ทีมงานเห็นแล้ว — ทักไลน์หรือโทรแจ้งรหัสแปลงเพื่อสอบถามหรือนัดดูที่ดินได้เลย</span></div>' + contacts()
      : '';
  }
  function render(d) {
    var items = (d.listings || []).map(NJL.normalize);
    picked = (d.picked || []).filter(function (id) { return items.some(function (x) { return x.id === id; }); });
    if (d.title) $('slp-title').textContent = d.title;
    $('slp-msg').textContent = d.msg || '';
    $('slp-msg').hidden = !d.msg;
    if (!items.length) return state('แปลงในลิงก์นี้ไม่ได้ประกาศแล้ว', 'อาจขายไปแล้วหรือเจ้าของพักประกาศ ทักทีมงานให้ช่วยหาแปลงอื่นที่ใกล้เคียงได้');
    var until = dateTh(d.until);
    $('slp-meta').textContent = items.length + ' แปลง' + (d.gone > 0 ? ' · อีก ' + d.gone + ' แปลงไม่ได้ประกาศแล้ว' : '') + (until ? ' · เปิดลิงก์นี้ได้ถึง ' + until : '');
    $('slp-meta').hidden = false;
    $('slp-root').innerHTML = '<div class="slp-grid">' + items.map(function (x) {
      return '<div class="slp-cell">' + NJL.card(x) +
        '<button type="button" data-slp-pick="' + esc(x.id) + '"' + (team ? ' disabled' : '') + '></button>' +
        '<p class="slp-err" role="alert" hidden></p></div>';
    }).join('') + '</div>';
    paint();
  }
  function pick(b) {
    var id = b.getAttribute('data-slp-pick');
    if (team || busy[id]) return;
    var err = b.parentNode.querySelector('.slp-err'), on = picked.indexOf(id) < 0;
    busy[id] = true; b.disabled = true; err.hidden = true;
    post('/pick', { id: id, on: on }).then(function (d) {
      picked = d.picked || [];
      paint();
      if (on && window.njTrack) window.njTrack('Contact', { method: 'shortlist_pick', from: 'shortlist' });
    }).catch(function (e) {
      if (e.status === 410) return fail(410);
      err.textContent = e.status === 404 ? 'แปลงนี้ไม่ได้ประกาศแล้ว' : 'บันทึกไม่สำเร็จ กรุณากดอีกครั้ง หรือทักไลน์ทีมงาน';
      err.hidden = false;
    }).then(function () { busy[id] = false; b.disabled = false; });
  }
  function load() {
    if (!/^[A-Za-z0-9_-]{6,64}$/.test(token)) return fail(404);
    $('slp-root').innerHTML = '<div class="slp-note">กำลังโหลดแปลงที่ดิน…</div>';
    fetch(api(), { cache: 'no-store' }).then(function (r) {
      if (!r.ok) { var e = new Error(); e.status = r.status; throw e; }
      return r.json();
    }).then(function (d) { render(d); sendOpen(); }).catch(function (e) { fail(e.status); });
  }
  function boot() {
    $('slp-team').hidden = !team;
    NJL.bindGrid($('main'), 'shortlist');
    $('main').addEventListener('click', function (e) {
      var b = e.target.closest('[data-slp-pick]');
      if (b) return pick(b);
      if (e.target.closest('[data-slp-retry]')) load();
    });
    load();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
