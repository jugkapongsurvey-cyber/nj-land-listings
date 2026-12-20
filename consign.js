// หน้า "ฝากขายที่ดินฟรี" — ปลายทางของโฆษณาฝั่งผู้ขาย
// ส่งฟอร์มเข้า /api/public/consign ของ nj-survey-system → กลายเป็นโอกาสทางธุรกิจขั้นแรกทันที
// (ค่า NJ_API_BASE / njTrack / njTrackInternal มาจาก analytics.js ที่โหลดก่อนไฟล์นี้)

var LINE_OA_URL = 'https://line.me/R/ti/p/@716lffzt';
var COMPANY_TEL = '02-162-0405';
var COMPANY_TEL_ALT = '084-915-8601';

function telHref(t) { return 'tel:' + String(t).replace(/[^0-9+]/g, ''); }
// ค่าที่เอามาต่อเป็น HTML ในไฟล์นี้มาจากตารางราคาของระบบหลังบ้านเรา ไม่ใช่จากผู้ใช้ —
// แต่ยังหนีอักขระเสมอ เพราะกติกาของโปรเจกต์คือชื่อไฟล์/ข้อความจากภายนอกห้ามต่อเป็นสตริง HTML ดิบ
function esc(s) {
  return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
    return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
  });
}
function $(id) { return document.getElementById(id); }

// ---------- ลิงก์ติดต่อทุกจุดในหน้า ----------
// ปลายทาง + ชื่อเหตุการณ์ที่จะนับ แยกตามช่องทาง — เพิ่มช่องทางใหม่ = เพิ่มบรรทัดเดียวตรงนี้
var CONTACT_CHANNELS = {
  line:      { href: function () { return LINE_OA_URL; },        ev: 'line_click',      method: 'line' },
  messenger: { href: function () { return NJ_MESSENGER_URL; },   ev: 'messenger_click', method: 'messenger' },
  tel:       { href: function () { return telHref(COMPANY_TEL); }, ev: 'tel_click',     method: 'phone' },
  // เบอร์มือถือเป็น "ช่องทางโทร" เดียวกับเบอร์สำนักงาน จึงนับเป็น tel_click เหมือนกัน
  // ไม่ตั้งชื่อเหตุการณ์ใหม่ ไม่งั้นต้องไปขึ้นทะเบียนที่ analytics.js + server.js ด้วย (กติกาข้อ 6)
  tel2:      { href: function () { return telHref(COMPANY_TEL_ALT); }, ev: 'tel_click', method: 'phone' }
};
function setupContactLinks() {
  [['cs-line', 'line'], ['cs-done-line', 'line'], ['cs-bar-line', 'line'],
   ['cs-fb', 'messenger'], ['cs-done-fb', 'messenger'], ['cs-bar-fb', 'messenger'],
   ['cs-tel', 'tel'], ['cs-done-tel', 'tel'], ['cs-bar-tel', 'tel'],
   ['cs-tel2', 'tel2'], ['cs-done-tel2', 'tel2'], ['cs-bar-tel2', 'tel2']].forEach(function (pair) {
    var el = $(pair[0]), ch = CONTACT_CHANNELS[pair[1]];
    if (!el || !ch) return;
    el.href = ch.href();
    el.addEventListener('click', function () {
      njTrackInternal(ch.ev);
      njTrack('Contact', { method: ch.method });
    });
  });
}

// ---------- ตรวจฟอร์มฝั่งหน้าเว็บ (เซิร์ฟเวอร์ตรวจซ้ำอีกชั้นเสมอ ห้ามเชื่อฝั่งนี้อย่างเดียว) ----------
// กติกาขั้นต่ำอยู่ใน njform.js ที่เดียว — ทั้งสามฟอร์มใช้ชุดเดียวกัน ห้ามก๊อปมาเขียนซ้ำ
// njform.js โหลดไม่สำเร็จก็ยังตรวจได้ครบเหมือนเดิม แค่ไม่มีข้อความชี้ว่าผิดช่องไหน
function validate(v) {
  if (window.NJForm) return NJForm.checkLead(v);
  if (!v.name) return { field: 'name', msg: 'กรุณากรอกชื่อ–นามสกุล' };
  if (v.phone.replace(/\D/g, '').length < 9) return { field: 'phone', msg: 'กรุณากรอกเบอร์โทรให้ครบถ้วน' };
  if (!v.pdpa) return { field: 'pdpa', msg: 'กรุณากดยินยอมให้เราติดต่อกลับ' };
  return null;
}

// ⚠️ ขึ้นข้อความ **สองที่** — กล่องสรุปบนหัวฟอร์ม และใต้ช่องที่ผิดจริง
// บนมือถือกล่องบนหัวฟอร์มเลื่อนพ้นจอไปแล้วตอนผู้ใช้กดส่ง เขาจึงเห็นแต่ปุ่มที่กดแล้วเงียบ
var csErrs = null;
function showErr(msg, field) {
  if (!csErrs && window.NJForm) csErrs = NJForm.errors($('consign-form'));
  if (csErrs) { csErrs.clear(); if (msg && field) csErrs.set(field, msg); }
  var box = $('cs-err');
  if (!msg) { box.hidden = true; box.textContent = ''; return; }
  box.textContent = msg;
  box.hidden = false;
  // พาไปที่ช่องที่ผิดเลย ดีกว่าเลื่อนไปกล่องสรุปแล้วให้ผู้ใช้ไล่หาเองว่าช่องไหน
  if (csErrs && field && csErrs.focusFirst()) return;
  box.scrollIntoView({ behavior: 'smooth', block: 'center' });
}

// จังหวัดที่บริษัทให้บริการอยู่จริง — ยกขึ้นบนสุดของ dropdown เพราะคนส่วนใหญ่ที่เข้าฟอร์มนี้อยู่ในกลุ่มนี้
var SERVICE_PROVINCES = ['สมุทรปราการ', 'กรุงเทพมหานคร', 'ฉะเชิงเทรา', 'ชลบุรี', 'ระยอง', 'ปทุมธานี', 'นครนายก'];

// ---------- "รังวัดยืนยันเขตและกรรมสิทธิ์ก่อนประกาศ" ----------
//
// ⛔ **ยกเลิกการบังคับรังวัดใน กทม. + ปริมณฑลแล้ว** (เจ้าของกิจการสั่ง 25 ก.ย. 2569)
//    เดิมมีรายชื่อ SURVEY_REQUIRED_PROVINCES 6 จังหวัดที่ล็อกตัวเลือกเหลือ "ต้องการรังวัด" ทางเดียว
//    ตอนนี้ทุกจังหวัดเลือกเองได้ และเซิร์ฟเวอร์เก็บตามที่เลือกจริง · contracts.test.js ล็อกว่าต้องไม่มีรายชื่อนี้กลับมา

// ประกอบข้อความที่ตั้งจากช่องที่เลือกไว้ ให้ทีมขายอ่านรวดเดียวจบในการ์ดโอกาสทางธุรกิจ
// กรุงเทพฯ ใช้ "แขวง/เขต" ต่างจังหวัดใช้ "ต./อ." — ชื่ออำเภอในกรุงเทพฯ มีคำว่า "เขต" นำมาอยู่แล้ว
function locationText(a, detail) {
  var bkk = a.province === 'กรุงเทพมหานคร';
  var parts = [];
  if (a.tambon) parts.push((bkk ? 'แขวง' : 'ต.') + a.tambon);
  if (a.amphoe) parts.push(/^เขต/.test(a.amphoe) ? a.amphoe : 'อ.' + a.amphoe);
  if (a.province) parts.push(bkk ? a.province : 'จ.' + a.province);
  if (a.zip) parts.push(a.zip);
  var s = parts.join(' ');
  if (detail) s = s ? s + ' · ' + detail : detail;
  return s;
}


// ============================================================================
//  ขั้นที่ 2 ของหน้าฝากขาย: บันทึกแล้วยังแก้ได้ ก่อนกดส่งให้ทีมงานตรวจสอบ
// ============================================================================
//
// เดิมกดส่งฟอร์มครั้งเดียวแล้วจบ — ฟอร์มถูกซ่อน แก้อะไรไม่ได้อีกเลย พิมพ์ผิดหรือ
// แนบรูปผิดใบก็ต้องทักไลน์มาบอกทีมงานให้แก้ให้ ตอนนี้เปลี่ยนเป็น 2 จังหวะ:
//
//   จังหวะที่ 1  "บันทึกข้อมูล"  → สร้าง/อัปเดตใบฝากขายในระบบ (ฟอร์มยังอยู่ แก้ซ้ำได้ไม่จำกัด)
//   จังหวะที่ 2  "ส่งให้ทีมงานตรวจสอบ" → ยิงแจ้งเตือนหาทีมงาน = เจ้าของบอกว่ากรอกครบแล้ว
//
// กุญแจของทุกเส้นทางคือ "ตั๋ว" (`uploadToken`) ที่ได้ตอนบันทึกครั้งแรก — ไม่มีระบบสมาชิก
// ไม่มีรหัสผ่าน · เก็บไว้ใน localStorage ของเครื่องนั้นเพื่อให้เปิดหน้านี้ใหม่แล้วกลับมาแก้ต่อได้
// ภายในอายุตั๋ว 14 วัน (ฝั่งเซิร์ฟเวอร์เป็นคนบังคับอายุ ไม่ใช่ฝั่งนี้)
var UPLOAD_MAX_MB = 8;
var LEAD = { id: '', token: '', data: null };

// ---------- ตั๋วของแปลงที่ฝากไว้จากเครื่องนี้ ----------
//
// เดิมเก็บตั๋วไว้ "ใบเดียวต่อเครื่อง" ซึ่งพังเมื่อเจ้าของอยากฝากแปลงที่สอง:
// เปิดหน้ามาเจอตั๋วเดิม → ฟอร์มเข้าโหมดแก้ไข → กดบันทึกกลายเป็น PATCH ทับใบเดิม
// แปลงแรกหายทั้งใบ และรูปของแปลงแรกยังค้างติดอยู่กับข้อมูลแปลงที่สอง
// (พิสูจน์ด้วยการรันจริงเมื่อ 6 ก.ย. 2569 — ฝาก 2 แปลงแล้วเหลือใบเดียว)
//
// ตอนนี้เก็บเป็น "รายการ" หนึ่งรายการต่อหนึ่งแปลง · ตั๋วก้อนเดียวแบบเก่าที่ยังค้าง
// อยู่ในเครื่องลูกค้าถูกย้ายขึ้นรายการให้อัตโนมัติครั้งแรกที่เปิดหน้า ไม่มีใครหลุด
var TICKETS_KEY = 'njConsignTickets';
var TICKET_KEY  = 'njConsignTicket';    // รูปแบบเดิม (ก้อนเดียว) — อ่านเพื่อย้ายขึ้นรายการเท่านั้น
var OWNER_KEY   = 'njConsignOwner';     // ชื่อ+เบอร์ของเจ้าของ เพื่อไม่ต้องพิมพ์ซ้ำตอนฝากแปลงถัดไป
var TICKETS_MAX = 12;

// localStorage โยน exception ได้จริงในโหมดส่วนตัว/เบราว์เซอร์ที่ปิดการเก็บข้อมูลเว็บไซต์
// พังตรงนี้ต้องไม่ทำให้ฟอร์มทั้งหน้าตาย — จำไม่ได้ก็แค่กลับมาแก้ทีหลังไม่ได้เท่านั้น
function lsGet(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
function lsSet(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
function lsDel(k) { try { localStorage.removeItem(k); } catch (e) {} }

function readTickets() {
  var list = [];
  try {
    var arr = JSON.parse(lsGet(TICKETS_KEY) || '[]');
    if (Array.isArray(arr)) list = arr.filter(function (o) { return o && o.id && o.t; });
  } catch (e) {}
  // ย้ายตั๋วรูปแบบเก่าขึ้นรายการ (ทำครั้งเดียว แล้วลบคีย์เดิมทิ้ง)
  var raw = lsGet(TICKET_KEY);
  if (raw) {
    try {
      var o = JSON.parse(raw);
      if (o && o.id && o.t && !list.some(function (x) { return x.id === o.id; })) {
        list.unshift({ id: o.id, t: o.t, at: o.at || Date.now(), label: '' });
      }
    } catch (e) {}
    lsDel(TICKET_KEY);
    writeTickets(list);
  }
  return list;
}
function writeTickets(list) { lsSet(TICKETS_KEY, JSON.stringify((list || []).slice(0, TICKETS_MAX))); }

// บันทึก/อัปเดตตั๋วของแปลงที่กำลังทำอยู่ — เรียกได้ซ้ำ ไม่สร้างรายการซ้ำ
function saveTicket(label) {
  if (!LEAD.id || !LEAD.token) return;
  var list = readTickets();
  var i = -1;
  list.forEach(function (x, n) { if (x.id === LEAD.id) i = n; });
  var item = { id: LEAD.id, t: LEAD.token, at: Date.now(), label: label || (i >= 0 ? list[i].label : '') || '' };
  if (i >= 0) list.splice(i, 1);
  list.unshift(item);
  writeTickets(list);
}
// ลืมเฉพาะแปลงที่กำลังทำอยู่ (ตั๋วหมดอายุ/ใช้ไม่ได้) — แปลงอื่นในเครื่องต้องไม่กระทบ
function clearTicket() {
  if (!LEAD.id) return;
  var id = LEAD.id;
  writeTickets(readTickets().filter(function (x) { return x.id !== id; }));
}
function clearAllTickets() { lsDel(TICKETS_KEY); lsDel(TICKET_KEY); lsDel(OWNER_KEY); }

// ---------- จำชื่อ+เบอร์เจ้าของ ----------
// คนเดิมฝากหลายแปลงจากเครื่องเดียวกันคือเคสปกติ ไม่ควรให้พิมพ์ชื่อกับเบอร์ใหม่ทุกแปลง
// แต่ต้องมีทางออกให้เครื่องที่ใช้ร่วมกัน (คอมออฟฟิศ) — ดูปุ่ม "ไม่ใช่ฉัน" ใน renderMine()
function saveOwner(name, phone) {
  if (!name && !phone) return;
  lsSet(OWNER_KEY, JSON.stringify({ name: name || '', phone: phone || '' }));
}
function readOwner() {
  try {
    var o = JSON.parse(lsGet(OWNER_KEY) || 'null');
    return (o && (o.name || o.phone)) ? o : null;
  } catch (e) { return null; }
}

function leadUrl(suffix, extra) {
  return NJ_API_BASE + '/api/public/consign/' + encodeURIComponent(LEAD.id) + (suffix || '') +
         '?t=' + encodeURIComponent(LEAD.token) + (extra ? '&' + extra : '');
}
// ตัวห่อ fetch ตัวเดียวของหน้านี้ — ดึงข้อความ error ที่เซิร์ฟเวอร์ส่งมาออกมาให้เสมอ
// (ข้อความฝั่งเซิร์ฟเวอร์บอกสาเหตุจริง เช่น "ทีมงานรับเรื่องไปแล้ว" ซึ่งฝั่งนี้เดาเองไม่ได้)
function leadFetch(url, opt) {
  return fetch(url, opt || {}).then(function (r) {
    return r.json().catch(function () { return {}; }).then(function (d) {
      if (!r.ok) {
        var err = new Error(d.error || 'ทำรายการไม่สำเร็จ');
        err.status = r.status;   // ผู้เรียกต้องแยกได้ว่าตั๋วใช้ไม่ได้จริง หรือแค่เน็ต/เซิร์ฟเวอร์มีปัญหาชั่วคราว
        err.code = d.code || '';  // เช่น ACCOUNT_REQUIRED = ฝากขายต้องมีบัญชีก่อน (13 ต.ค. 2569)
        throw err;
      }
      return d;
    });
  });
}

// ---------- ย่อรูปก่อนส่ง ----------
// รูปจากมือถือใบละ 3-8 MB อัปดิบๆ ทั้งชุดคือรอเป็นนาทีบนเน็ตมือถือ
function shrinkImage(file, cb) {
  if (!/^image\//.test(file.type) || /heic|heif/i.test(file.type)) return cb(file);
  var url = URL.createObjectURL(file);
  var img = new Image();
  img.onload = function () {
    var MAX = 1800;
    var w = img.width, h = img.height;
    var s = Math.min(1, MAX / Math.max(w, h));
    if (s === 1 && file.size <= UPLOAD_MAX_MB * 1024 * 1024) { URL.revokeObjectURL(url); return cb(file); }
    var c = document.createElement('canvas');
    c.width = Math.round(w * s); c.height = Math.round(h * s);
    c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
    c.toBlob(function (blob) {
      URL.revokeObjectURL(url);
      cb(blob && blob.size < file.size ? new File([blob], file.name.replace(/\.[^.]+$/, '') + '.jpg', { type: 'image/jpeg' }) : file);
    }, 'image/jpeg', 0.85);
  };
  img.onerror = function () { URL.revokeObjectURL(url); cb(file); };
  img.src = url;
}

// ---------- แสดงไฟล์ที่แนบไว้แล้ว ----------
// แยก 2 สถานะบนหน้าจอชัดเจน เพราะสิทธิ์ต่างกันจริงที่ฝั่งเซิร์ฟเวอร์:
//   รอตรวจ  = ลบเองได้ (มีปุ่ม ✕)
//   ตรวจแล้ว = ลบเองไม่ได้ (ขึ้นแถบเขียว "ทีมงานตรวจแล้ว" ทับ) — รูปที่ผ่านการตรวจอาจขึ้นหน้าประกาศไปแล้ว
function isImageName(n) { return /\.(jpe?g|png|webp|gif|heic|heif)$/i.test(String(n || '')); }
function fileTile(f, kind, locked) {
  var img = isImageName(f.name) || kind === 'photo';
  var inner = img
    ? '<img src="' + NJ_API_BASE + f.url + '" alt="" loading="lazy">'
    : '<span class="cs-thumb-doc"><span class="ico">📄</span><span class="nm"></span></span>';
  var el = document.createElement('div');
  el.className = 'cs-thumb';
  el.innerHTML = inner + (locked
    ? '<span class="cs-thumb-lock">ทีมงานตรวจแล้ว</span>'
    : '<button type="button" class="cs-thumb-del" data-kind="' + kind + '" data-fid="' + f.id +
      '" aria-label="ลบไฟล์นี้" title="ลบไฟล์นี้">✕</button>');
  // ชื่อไฟล์มาจากผู้ใช้ — ใส่ผ่าน textContent เท่านั้น ห้ามต่อเป็น HTML
  var nm = el.querySelector('.nm');
  if (nm) nm.textContent = f.name || 'ไฟล์แนบ';
  return el;
}
function renderFiles() {
  var d = LEAD.data;
  if (!d) return;
  [['photo', 'cs-up-photo-list', 'cs-up-photo-count', d.pendingPhotos, d.approvedPhotos, d.max.photo],
   ['doc',   'cs-up-doc-list',   'cs-up-doc-count',   d.pendingDocs,   [],                d.max.doc]
  ].forEach(function (g) {
    var box = $(g[1]);
    if (!box) return;
    box.innerHTML = '';
    (g[3] || []).forEach(function (f) { box.appendChild(fileTile(f, g[0], false)); });
    (g[4] || []).forEach(function (f) { box.appendChild(fileTile(f, g[0], true)); });
    var cnt = $(g[2]);
    if (cnt) {
      var n = (g[3] || []).length + (g[4] || []).length;
      cnt.textContent = n ? '(' + n + '/' + g[5] + ')' : '';
    }
  });
  // เอกสารที่ตรวจแล้วไม่ส่งรายละเอียดกลับมา (เป็นเอกสารสิทธิ์ ไม่ควรเปิดผ่านลิงก์ซ้ำ) — บอกแค่จำนวน
  var dc = $('cs-up-doc-count');
  if (dc && d.approvedDocs) {
    dc.textContent = '(' + (d.pendingDocs.length + d.approvedDocs) + '/' + d.max.doc + ' · ตรวจแล้ว ' + d.approvedDocs + ')';
  }
}
function setLead(d) {
  LEAD.data = d;
  // อัปเดตรายการแปลงจากข้อมูลจริงที่เพิ่งได้มา แล้ววาดใหม่ — ทางเดียวที่ป้ายสถานะจะไม่เพี้ยน
  var m = MINE.filter(function (x) { return x.id === LEAD.id; })[0];
  if (m) { m.data = d; renderMine(); }
  renderFiles();
  renderReport(d);
  renderKeep(d);
  if (d && d.submittedAt) markSent();
  applyCancelled(d);
  // บริการของใบนี้ตัดสินว่ากล่องบัญชีเป็นทางเลือกหรือขั้นที่จำเป็น — ต้องวาดใหม่ทุกครั้งที่ได้ข้อมูลจริง
  renderClaim();
  // ตัวอย่างประกาศอ่าน LEAD.data ด้วย (รูปที่แนบ · ขึ้นเว็บแล้วหรือยัง · ยกเลิกหรือยัง)
  // เรียกจากที่นี่ที่เดียวเหมือน applyCancelled — ทุกเส้นทางวิ่งผ่าน setLead หมด
  if (PV) PV.paint();
  // การ์ดผู้ลงประกาศ (agentcard.js · ไม่มีไฟล์/สวิตช์ปิด = ไม่ทำอะไร)
  if (window.NJAgentCard) window.NJAgentCard.paint(d);
}

// ---------- บอกวันหมดอายุจริงของลิงก์แก้ไข ----------
//
// เดิมเขียนตายตัวว่า "ภายใน 14 วัน" ซึ่งเจ้าของนับเองไม่ถูกว่าหมดวันไหน
// ทั้งที่เซิร์ฟเวอร์ส่งวันหมดอายุจริงมาให้อยู่แล้ว (d.expiresAt)
//
// อายุลิงก์ถูกต่อให้อัตโนมัติทุกครั้งที่เปิดหน้านี้ (ฝั่งเซิร์ฟเวอร์) — คนที่กลับมาดูเรื่อยๆ
// จึงไม่มีทางโดนตัด · ข้อความจึงต้องไม่ทำให้ตกใจ แต่ต้องบอกทางออกไว้ให้คนที่หายไปนาน
var TH_MONTHS = ['ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.', 'พ.ค.', 'มิ.ย.', 'ก.ค.', 'ส.ค.', 'ก.ย.', 'ต.ค.', 'พ.ย.', 'ธ.ค.'];
function thaiDateShort(ms) {
  var d = new Date(ms);
  if (isNaN(d.getTime())) return '';
  return d.getDate() + ' ' + TH_MONTHS[d.getMonth()] + ' ' + (d.getFullYear() + 543);
}
function renderKeep(d) {
  var box = $('cs-keep-exp');
  if (!box) return;
  var exp = d && Number(d.expiresAt);
  if (!exp) { box.textContent = ''; return; }
  var left = Math.ceil((exp - Date.now()) / 86400000);
  box.textContent = 'ลิงก์นี้ใช้ได้ถึง ' + thaiDateShort(exp) +
    (left <= 3 ? ' — เหลืออีก ' + Math.max(0, left) + ' วัน ถ้าต้องใช้ต่อ ทักไลน์ขอลิงก์ใหม่ได้เลย' : '');
  // เหลือน้อยกว่า 3 วันค่อยเปลี่ยนเป็นสีเตือน — ปกติแล้วเปิดหน้านี้ครั้งเดียวก็ต่ออายุให้แล้ว
  box.className = 'cs-keep-exp' + (left <= 3 ? ' warn' : '');
}

// ---------- รายงาน "แปลงของคุณบนเว็บเป็นยังไงบ้าง" (ระลอก 2) ----------
//
// เดิมเจ้าของที่ฝากขายแล้วไม่มีทางรู้เลยว่าประกาศตัวเองขึ้นหรือยัง มีคนดูไหม ต้องโทรถามอย่างเดียว
// ตัวเลขมาจากเซิร์ฟเวอร์ทั้งหมด (`d.listing`) — หน้านี้ไม่คำนวณอะไรเอง
//
// ⚠️ **ยังไม่ขึ้นเว็บ ห้ามใช้โทนเตือน/สีแดง** — เป็นขั้นตอนปกติของทุกใบ ไม่ใช่ปัญหาของเจ้าของ
// ใช้โทนฟ้าและบอกว่ากำลังอยู่ขั้นไหน พร้อมบอกว่าเขาทำอะไรได้เพื่อให้เร็วขึ้น
var REPORT_WAIT = {
  consent: ['ทีมงานกำลังจัดทำเอกสารให้',
            'ประกาศจะขึ้นเว็บหลังได้รับหนังสือยินยอมเผยแพร่ข้อมูลที่เซ็นกลับมาแล้ว — ทีมงานจะติดต่อไปเรื่องเอกสารนี้ ถ้าอยากให้สะดวกขึ้น ทักไลน์บอกได้เลย'],
  review:  ['ทีมงานกำลังตรวจข้อมูลแปลง',
            'เราจะไม่ลงประกาศจนกว่าจะตรวจข้อมูลและรูปเรียบร้อย — แนบรูปแปลงเพิ่มด้านล่างจะช่วยให้ตรวจได้สะดวกขึ้น'],
  // รหัสจากรูปแบบบริการ (ระบบหลังบ้าน lib/servicemodel.js) — ใบตามเงื่อนไขเดิมไม่เคยได้รหัสเหล่านี้
  inspect_only: ['บริการนี้ไม่ลงประกาศบนเว็บ',
                 'คุณเลือกบริการตรวจทรัพย์อย่างเดียว — ถ้าอยากลงประกาศขายด้วย ทักไลน์ให้ทีมงานเปลี่ยนบริการให้ได้เลย'],
  need_account: ['รอผูกใบนี้กับบัญชีเจ้าของทรัพย์',
                 'บริการที่ลงประกาศต้องมีบัญชีเจ้าของทรัพย์ก่อนขึ้นเว็บ — สมัครด้วยอีเมลแล้วกด "เก็บใบนี้ไว้ในบัญชีของฉัน" ด้านบน'],
  role_buyer: ['ทรัพย์นี้ส่งมาตรวจในฐานะผู้ซื้อ',
               'ทรัพย์ที่ผู้ซื้อส่งมาตรวจลงประกาศไม่ได้ — การลงประกาศต้องมาจากเจ้าของหรือผู้ที่เจ้าของอนุญาต'],
  expired: ['ประกาศครบกำหนดแล้ว',
            'ประกาศไม่แสดงบนเว็บแล้ว — ถ้ายังขายอยู่ เข้าบัญชีเจ้าของทรัพย์แล้วกด "ยังขายอยู่ ต่ออายุประกาศ" หรือทักไลน์ให้ทีมงานต่ออายุให้'],
  // รอบ 5–6 ของระบบ: เจ้าของยืนยันข้อมูล/แจ้งขายแล้ว — ก่อนหน้านี้รหัสเหล่านี้ตกไปที่ข้อความ review (ทำให้เข้าใจผิดว่าทีมงานยังตรวจอยู่)
  sold: ['เจ้าของแจ้งว่าขายแล้ว',
         'ประกาศหยุดแสดงบนเว็บและหยุดรับนัดชมแล้ว — ถ้าแจ้งผิด ทักไลน์บอกทีมงานได้เลย'],
  need_confirm: ['รอเจ้าของยืนยันข้อมูลประกาศ',
                 'ก่อนขึ้นเว็บ เจ้าของต้องยืนยันข้อมูล ราคา และอนุญาตเผยแพร่ — เข้าบัญชีเจ้าของทรัพย์เพื่อยืนยัน หรือทักไลน์ให้ทีมงานช่วย'],
  confirm_stale: ['ข้อมูลประกาศเปลี่ยน รอเจ้าของยืนยันอีกครั้ง',
                  'ข้อมูลหรือราคาเปลี่ยนหลังจากที่ยืนยันไว้ — เข้าบัญชีเจ้าของทรัพย์เพื่อยืนยันข้อมูลชุดใหม่ หรือทักไลน์ให้ทีมงานช่วย'],
  // ลงประกาศเอง (ระบบ 1 พ.ย. 69) — เจ้าของกดลงประกาศเองในบัญชี ไม่ต้องรอทีมงานตรวจ
  self_draft: ['ยังไม่ได้กดลงประกาศ',
               'ลงประกาศเอง: เข้าบัญชีเจ้าของทรัพย์ แนบรูปให้ครบ แล้วกด "ลงประกาศ" ในหน้ารูปและเอกสารของใบนี้'],
  self_incomplete: ['ข้อมูลหรือรูปยังไม่ครบ',
                    'ลงประกาศเอง: เข้าบัญชีเจ้าของทรัพย์เพื่อดูรายการที่ยังขาด แล้วกดลงประกาศอีกครั้ง'],
  self_email: ['รอยืนยันอีเมลของบัญชี',
               'ลงประกาศเอง: กดลิงก์ยืนยันในอีเมลของบัญชีเจ้าของทรัพย์ก่อน ประกาศจึงขึ้นเว็บ'],
  self_off: ['ระบบลงประกาศเองปิดชั่วคราว',
             'ประกาศที่ลงเองยังไม่แสดงบนเว็บตอนนี้ — ทักไลน์สอบถามทีมงานได้'],
  // ลงประกาศเอง รอบ 2 (ระบบ 2 พ.ย. 69) — ระบบพักประกาศไว้ให้ทีมตรวจ (ธงอัตโนมัติหรือมีผู้แจ้ง)
  self_review: ['ทีมงานกำลังตรวจประกาศ',
                'ลงประกาศเอง: ระบบพักประกาศไว้ให้ทีมงานตรวจก่อน — ดูเหตุผลในบัญชีเจ้าของทรัพย์ หรือทักไลน์สอบถามทีมงาน']
};
function renderReport(d) {
  var box = $('cs-report');
  if (!box) return;
  var L = d && d.listing;
  // ไม่มีข้อมูล หรือถูกยกเลิกไปแล้ว = ไม่ต้องแสดงกล่องนี้เลย (แถบ "ยกเลิกแล้ว" พูดแทนอยู่แล้ว)
  if (!L || (L.live === false && L.waiting === 'cancelled')) { box.hidden = true; return; }
  var head = $('cs-report-head'), body = $('cs-report-body');
  box.hidden = false;

  if (!L.live) {
    box.className = 'cs-report wait';
    var w = REPORT_WAIT[L.waiting] || REPORT_WAIT.review;
    head.textContent = '⏳ ' + w[0];
    body.textContent = w[1];
    return;
  }

  box.className = 'cs-report live';
  head.textContent = '✓ ประกาศของคุณขึ้นเว็บแล้ว';
  // ประกอบด้วย DOM ไม่ใช่ innerHTML — ค่าที่มาจากเซิร์ฟเวอร์ไม่ควรถูกต่อเป็นสตริง HTML
  body.textContent = '';
  var nums = document.createElement('div');
  nums.className = 'cs-report-nums';
  [['👁', L.views, L.views30d, 'คนเปิดดูแปลงคุณ'],
   ['📞', L.reveals, L.reveals30d, 'กดดูเบอร์ติดต่อ']].forEach(function (c) {
    var el = document.createElement('div');
    el.className = 'cs-report-num';
    var b = document.createElement('b'); b.textContent = String(c[1] || 0);
    var s2 = document.createElement('span'); s2.textContent = c[0] + ' ' + c[3];
    var s3 = document.createElement('small'); s3.textContent = '30 วันล่าสุด ' + (c[2] || 0);
    el.appendChild(b); el.appendChild(s2); el.appendChild(s3);
    nums.appendChild(el);
  });
  body.appendChild(nums);

  // ---- ผู้ซื้อที่ติดต่อเข้ามาผ่านระบบ (Phase 2) ----
  // ⚠️ **ตัวเลขล้วน** เซิร์ฟเวอร์ส่งมาแค่จำนวน ไม่มีชื่อ เบอร์ หรือข้อความของผู้ซื้อเลย
  //    ผู้ซื้อยินยอมให้ "ทีมงานติดต่อกลับ" ไม่ได้ยินยอมให้ข้อมูลตัวเองถูกส่งต่อให้เจ้าของแปลง
  //    ห้ามเพิ่มรายละเอียดรายบุคคลลงกล่องนี้ไม่ว่ากรณีใด
  var I = d && d.interest;
  if (I && (I.inquiries || I.inspections || I.deals)) {
    var h2 = document.createElement('div');
    h2.className = 'cs-report-sub';
    h2.textContent = 'ผู้ซื้อที่ติดต่อเข้ามาผ่านระบบ';
    body.appendChild(h2);

    var nums2 = document.createElement('div');
    nums2.className = 'cs-report-nums';
    [['✉', I.inquiries, 'สนใจแปลงนี้'],
     ['🔍', I.inspections, 'ขอนัดตรวจแปลง'],
     ['🤝', I.deals, 'เปิดเรื่องซื้อขายแล้ว']].forEach(function (c) {
      var el = document.createElement('div');
      el.className = 'cs-report-num';
      var b = document.createElement('b'); b.textContent = String(c[1] || 0);
      var s2 = document.createElement('span'); s2.textContent = c[0] + ' ' + c[2];
      el.appendChild(b); el.appendChild(s2);
      nums2.appendChild(el);
    });
    body.appendChild(nums2);

    var priv = document.createElement('small');
    priv.className = 'cs-report-priv';
    priv.textContent = 'เราแสดงเป็นจำนวนเท่านั้น ไม่เปิดเผยชื่อหรือเบอร์ของผู้ซื้อ ' +
                       'ทีมงานเป็นผู้ติดต่อและคัดกรองให้ก่อนนัดคุยกับคุณ';
    body.appendChild(priv);
  }

  // อ่านตัวเลขให้ฟัง — เจ้าของส่วนใหญ่ไม่รู้ว่าตัวเลขเท่าไหร่ถึงเรียกว่าดี
  // และต้องไม่จบด้วยการโทษเจ้าของ ทุกกรณีลงท้ายด้วยสิ่งที่เขาทำต่อได้
  var msg = document.createElement('div');
  if (!L.views) msg.textContent = 'ประกาศเพิ่งขึ้น ยังไม่มีคนเปิดดู — ปกติต้องใช้เวลาสักพัก แนบรูปแปลงเพิ่มจะช่วยให้ผู้ซื้อดูข้อมูลได้สะดวกขึ้น';
  else if (!L.reveals) msg.textContent = 'มีคนเปิดดูแล้ว แต่ยังไม่มีใครกดดูเบอร์ — มักแปลว่าราคาหรือข้อมูลยังไม่พอให้ตัดสินใจ ทักไลน์คุยกับทีมงานได้';
  else msg.textContent = 'มีคนกดดูเบอร์ติดต่อแล้ว ' + L.reveals + ' ครั้ง — ทีมงานจะติดต่อกลับถ้ามีผู้สนใจจริง';
  body.appendChild(msg);

  var a = document.createElement('a');
  a.className = 'cs-report-link';
  a.href = 'land.html?id=' + encodeURIComponent(LEAD.id);
  a.target = '_blank'; a.rel = 'noopener';
  a.textContent = 'เปิดดูหน้าประกาศของคุณ →';
  body.appendChild(a);
}

// ---------- สลับหน้าเข้า/ออกจากสถานะ "ยกเลิกฝากขายแล้ว" ----------
// เรียกจาก setLead ที่เดียว — ทุกเส้นทาง (เปิดใบเดิม · บันทึก · แนบไฟล์ · กดยกเลิก) วิ่งผ่านตัวนี้หมด
// จึงไม่มีทางที่หน้าจอจะค้างอยู่ในสถานะ "ยังฝากขายอยู่" ทั้งที่ฝั่งเซิร์ฟเวอร์ยกเลิกไปแล้ว
function applyCancelled(d) {
  var box = $('cs-cancel'), banner = $('cs-cancelled');
  var on = !!(d && d.cancelled);
  if (banner) {
    banner.hidden = !on;
    var when = $('cs-cancelled-when');
    if (when) {
      var at = on ? String(d.cancelled.at || '').slice(0, 10) : '';
      var reason = on ? String(d.cancelled.reason || '') : '';
      when.textContent = (at ? 'ยกเลิกเมื่อ ' + at : '') + (reason ? ' · เหตุผล: ' + reason : '');
    }
  }
  // ปุ่มยกเลิกโผล่เฉพาะตอนที่ยังมีอะไรให้ยกเลิก — ยกเลิกไปแล้วต้องไม่เหลือปุ่มให้กดซ้ำ
  if (box) box.hidden = !d || on;
  if (!on) return;

  // ยกเลิกแล้ว = ปิดทุกทางที่ยัง "เขียน" ข้อมูลได้ ให้ตรงกับที่เซิร์ฟเวอร์ปิดไปแล้ว
  // (ไม่ปิดฝั่งนี้ = กดได้แต่ขึ้น error 409 ทุกครั้ง ซึ่งอ่านแล้วเหมือนระบบพัง ไม่ใช่เหมือนถูกปิด)
  var up = $('cs-up'), send = $('cs-send'), note = $('cs-send-note'), keep = $('cs-keep');
  if (up) up.hidden = true;
  if (send) send.hidden = true;
  if (note) note.hidden = true;
  if (keep) keep.hidden = true;
  var ico = $('cs-done-icon'), ti = $('cs-done-title'), sub = $('cs-done-sub');
  if (ico) ico.textContent = '🚫';
  if (ti) ti.textContent = 'ยกเลิกการฝากขายแล้ว';
  if (sub) sub.textContent = 'ถ้าเปลี่ยนใจอยากกลับมาฝากขายใหม่ ทักไลน์บอกทีมงานได้เลย';
  var form = $('consign-form');
  if (form) {
    Array.prototype.slice.call(form.querySelectorAll('input,select,textarea,button'))
      .forEach(function (el) { el.disabled = true; });
  }
}

// ---------- ยกเลิกการฝากขายด้วยตัวเอง ----------
// ทำได้ทุกขั้น รวมถึงหลังประกาศขึ้นเว็บแล้ว (ดูเหตุผลที่ฝั่งเซิร์ฟเวอร์ — เส้นทาง /cancel)
function cancelLead() {
  var yes = $('cs-cancel-yes'), err = $('cs-cancel-err');
  if (!LEAD.id || !LEAD.token || !yes || yes.disabled) return;
  var reasonEl = $('cs-cancel-reason');
  yes.disabled = true;
  yes.textContent = 'กำลังยกเลิก…';
  if (err) { err.hidden = true; err.textContent = ''; }
  leadFetch(leadUrl('/cancel'), {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ reason: reasonEl ? reasonEl.value : '' })
  })
    .then(function (d) {
      var b = $('cs-cancel-box');
      if (b) b.hidden = true;
      setLead(d);
      $('cs-done').scrollIntoView({ behavior: 'smooth', block: 'center' });
    })
    .catch(function (e) {
      yes.disabled = false;
      yes.textContent = 'ยืนยันยกเลิกฝากขาย';
      // ยกเลิกไม่สำเร็จแล้วปล่อยเงียบ = เจ้าของเข้าใจว่ายกเลิกแล้วทั้งที่ประกาศยังอยู่บนเว็บ
      if (err) {
        err.hidden = false;
        err.textContent = (e.message || 'ยกเลิกไม่สำเร็จ') + ' — กรุณาทักไลน์แจ้งทีมงานให้ถอดประกาศออกให้';
      }
    });
}
function status(id, cls, msg) {
  var box = $(id);
  if (!box) return;
  box.innerHTML = '';
  if (!msg) return;
  var row = document.createElement('div');
  row.className = 'cs-up-item ' + cls;
  row.textContent = msg;
  box.appendChild(row);
}

// ---------- ลบไฟล์ที่ตัวเองแนบมา ----------
function delFile(kind, fid) {
  if (!LEAD.id || !LEAD.token) return;
  if (!confirm(kind === 'doc' ? 'ลบเอกสารไฟล์นี้ออกใช่ไหม' : 'ลบรูปนี้ออกใช่ไหม')) return;
  var sid = kind === 'doc' ? 'cs-up-doc-status' : 'cs-up-photo-status';
  status(sid, 'busy', 'กำลังลบ…');
  leadFetch(leadUrl('/files/' + encodeURIComponent(fid), 'kind=' + kind), { method: 'DELETE' })
    .then(function (d) { setLead(d); status(sid, 'ok', '✓ ลบแล้ว'); })
    .catch(function (e) { status(sid, 'bad', '✕ ' + e.message); });
}

// ---------- แนบไฟล์เพิ่ม ----------
// ต้องมีตั๋วเสมอ (ได้จากการบันทึกฟอร์ม) — ไม่ใช่ช่องอัปโหลดลอยๆ ที่ใครก็ยิงไฟล์เข้ามาได้
var uploadWired = false;
function setupUpload() {
  if (uploadWired) return;
  uploadWired = true;

  function wire(inputId, statusId, kind, label) {
    var input = $(inputId);
    if (!input) return;
    input.addEventListener('change', function () {
      var files = Array.prototype.slice.call(input.files || []);
      input.value = '';
      if (!files.length || !LEAD.id || !LEAD.token) return;
      if (files.length > 10) files = files.slice(0, 10);
      status(statusId, 'busy', 'กำลังส่ง ' + label + ' ' + files.length + ' ไฟล์…');

      var out = [], left = files.length;
      files.forEach(function (f, i) {
        shrinkImage(f, function (small) {
          out[i] = small;
          if (--left) return;
          var fd = new FormData();
          out.forEach(function (o) { if (o) fd.append('files', o, o.name); });
          leadFetch(leadUrl('/files', 'kind=' + kind), { method: 'POST', body: fd })
            .then(function (r) {
              status(statusId, 'ok', '✓ ส่ง' + label + ' ' + r.added + ' ไฟล์แล้ว — ลบออกเองได้จนกว่าทีมงานจะตรวจ');
              njTrackInternal('consign_files');
              return refreshLead();
            })
            .catch(function (e) {
              // บอกทางออกเสมอ — คนที่ส่งไฟล์ไม่ผ่านแล้วไม่รู้จะทำยังไงต่อ คือลีดที่หลุดไปเฉยๆ
              status(statusId, 'bad', '✕ ' + (e.message || 'ส่งไฟล์ไม่สำเร็จ') + ' — ส่งทางไลน์ให้ทีมงานแทนได้เลย');
            });
        });
      });
    });
  }
  wire('cs-up-photo', 'cs-up-photo-status', 'photo', 'รูปที่ดิน');
  wire('cs-up-doc', 'cs-up-doc-status', 'doc', 'เอกสาร');

  // ปุ่มลบใช้ event delegation — การ์ดถูกวาดใหม่ทุกครั้งที่ข้อมูลเปลี่ยน ผูก listener รายใบจะหลุด
  ['cs-up-photo-list', 'cs-up-doc-list'].forEach(function (id) {
    var box = $(id);
    if (!box) return;
    box.addEventListener('click', function (e) {
      var btn = e.target.closest ? e.target.closest('.cs-thumb-del') : null;
      if (!btn) return;
      delFile(btn.dataset.kind, btn.dataset.fid);
    });
  });

  var send = $('cs-send');
  if (send) send.addEventListener('click', sendToTeam);

  // ยกเลิกฝากขาย: กดลิงก์ → เปิดกล่องยืนยัน → ยืนยันอีกครั้งถึงจะยิงจริง
  // สองจังหวะโดยตั้งใจ ปุ่มนี้ถอดประกาศออกจากเว็บทันทีและกดคืนเองไม่ได้
  var cOpen = $('cs-cancel-open'), cBox = $('cs-cancel-box'), cNo = $('cs-cancel-no'), cYes = $('cs-cancel-yes');
  if (cOpen && cBox) cOpen.addEventListener('click', function () {
    cBox.hidden = false;
    cOpen.hidden = true;
    var r = $('cs-cancel-reason');
    if (r) r.focus();
  });
  if (cNo && cBox && cOpen) cNo.addEventListener('click', function () {
    cBox.hidden = true;
    cOpen.hidden = false;
  });
  if (cYes) cYes.addEventListener('click', cancelLead);

  var copy = $('cs-keep-copy');
  if (copy) copy.addEventListener('click', function () {
    var link = location.origin + location.pathname + '?id=' + encodeURIComponent(LEAD.id) + '&t=' + encodeURIComponent(LEAD.token);
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(link).then(function () { copy.textContent = '✓ คัดลอกแล้ว'; })
        .catch(function () { prompt('คัดลอกลิงก์นี้ไว้', link); });
    } else { prompt('คัดลอกลิงก์นี้ไว้', link); }
  });
}

function refreshLead() {
  if (!LEAD.id || !LEAD.token) return Promise.resolve(null);
  return leadFetch(leadUrl('')).then(function (d) { setLead(d); return d; }).catch(function () { return null; });
}

// ---------- ส่งให้ทีมงานตรวจสอบ (จังหวะที่ 2) ----------
function sendToTeam() {
  var btn = $('cs-send');
  if (!LEAD.id || !LEAD.token || !btn || btn.disabled) return;
  btn.disabled = true;
  btn.textContent = 'กำลังส่ง…';
  leadFetch(leadUrl('/submit'), { method: 'POST' })
    .then(function (d) {
      LEAD.data = d;
      renderFiles();
      markSent();
      // ไม่ยิงสถิติเหตุการณ์ใหม่ตรงนี้ — ลีดถูกนับไปแล้วตอนบันทึกครั้งแรก (consign_submit)
      // เพิ่มชนิดเหตุการณ์ใหม่ต้องไปขึ้นทะเบียนทั้ง analytics.js และ server.js ก่อน ไม่งั้นถูกทิ้งเงียบๆ
      $('cs-done').scrollIntoView({ behavior: 'smooth', block: 'center' });
    })
    .catch(function (e) {
      btn.disabled = false;
      btn.textContent = '📨 ส่งให้ทีมงานตรวจสอบ';
      var note = $('cs-send-note');
      if (note) note.textContent = e.message + ' — หรือทักไลน์หาทีมงานได้เลย';
    });
}
function markSent() {
  var btn = $('cs-send');
  if (btn) {
    btn.disabled = false;                       // ยังกดส่งซ้ำได้หลังแก้ข้อมูลเพิ่ม
    btn.textContent = '📨 ส่งให้ทีมงานตรวจสอบอีกครั้ง';   // ยังกดซ้ำได้หลังแก้ข้อมูลเพิ่ม ไม่ทำให้ดูเหมือนปุ่มตาย
  }
  var ico = $('cs-done-icon'), ti = $('cs-done-title'), sub = $('cs-done-sub'), note = $('cs-send-note');
  if (ico) ico.textContent = '✓';
  if (ti) ti.textContent = 'ส่งให้ทีมงานแล้ว ขอบคุณครับ';
  if (sub) sub.textContent = 'ทีมงานจะโทรกลับภายใน 1 วันทำการ · ถ้ายังอยากแก้ข้อมูลหรือแนบรูปเพิ่ม ทำได้เลยแล้วกดส่งอีกครั้ง';
  if (note) note.textContent = 'ทีมงานได้รับแจ้งเตือนแล้ว — แก้ไขเพิ่มเติมแล้วกดส่งซ้ำได้ทุกเมื่อ';
}

// ---------- เข้าสู่โหมด "บันทึกแล้ว" ----------
function enterSavedMode() {
  var ref = $('cs-ref'), keepRef = $('cs-keep-ref'), keep = $('cs-keep'), btn = $('cs-submit');
  if (ref) ref.textContent = LEAD.id || '—';
  if (keepRef) keepRef.textContent = LEAD.id || '—';
  if (keep) keep.hidden = false;
  if (btn) btn.textContent = '💾 บันทึกการแก้ไข';
  $('cs-done').hidden = false;
  renderClaim();
  setupUpload();
}

// ---------- เก็บใบนี้ไว้ในบัญชีเจ้าของทรัพย์ (เพิ่ม 2026-09-25) ----------
// ⚠️ แสดงเฉพาะเมื่อ spec บอก sellerAccounts === true (สวิตช์ seller_accounts ของระบบหลังบ้าน) — ค่าเริ่มต้นซ่อน
// ⚠️ ตั๋วส่งไปใน #fragment ไม่ใช่ ?query — fragment ไม่ถูกส่งไปกับคำขอ HTTP จึงไม่ค้างใน log ของเซิร์ฟเวอร์
//    และ seller.js ย้ายตั๋วเข้า sessionStorage แล้วล้างออกจากแถบที่อยู่ทันที
var SELLER_ON = false;
// ⚠️ บริการที่ลงประกาศ (ขายเองชัวร์/ฝากขายชัวร์) ขึ้นเว็บได้เมื่อผูกบัญชีแล้วเท่านั้น (ด่านอยู่ที่เซิร์ฟเวอร์)
//    กล่องนี้จึงเปลี่ยนจาก "ทางเลือก" เป็น "ขั้นต่อไปที่จำเป็น" · สวิตช์บัญชีปิด = บอกว่าทีมงานจะตั้งบัญชีให้ (ไม่มีลิงก์)
// ---------- ลงประกาศฟรีต้องสมัคร/เข้าสู่ระบบก่อน (เจ้าของสั่ง 10 ต.ค. 2569) ----------
// ทุกบริการ (ตรวจชัวร์ · ขายเองชัวร์ · ฝากขายชัวร์) ส่งใบจากหน้านี้แบบไม่มีบัญชีไม่ได้แล้ว — ไปสมัคร/เข้าสู่ระบบที่ seller.html
// (เดิมด่านเฉพาะบริการ needsAccount · เจ้าของสั่งเพิ่ม "ตรวจชัวร์ก็บังคับสมัครด้วย" 10 ต.ค. 2569)
// ซึ่งเปิดฟอร์มฝากทรัพย์ในบัญชี (POST /api/public/seller/consign ผูกบัญชีทันที) พร้อมบริการที่เลือกไว้
// ⚠️ ใบที่บันทึกไว้แล้วจากเครื่องนี้ (LEAD.id) แก้ต่อได้ตามเดิม — ผูกบัญชีด้วยลิงก์ตั๋วในกล่อง cs-claim
// ⚠️ สวิตช์ seller_accounts ปิด (SELLER_ON false) = ไม่มีที่ให้สมัคร → ฟอร์มเดิมทุกอย่าง (ทีมตั้งบัญชีให้ตอนโทรกลับ)
// ⚠️ ด่านขึ้นตั้งแต่ระบบส่งรูปแบบบริการมา (ยังไม่ต้องเลือกบริการ) — เลือกแล้วลิงก์แนบ key บริการไปด้วย
//    ระบบไม่ส่ง serviceModel (สวิตช์ service_abc ปิด) = ฟอร์มเดิมทุกอย่าง ไม่มีด่าน
// ⭐ 13 ต.ค. 2569 เจ้าของสั่งปิดฝากขาย/ฝากเช่าแบบไม่ลงทะเบียนทั้งหมด — ระบบส่ง spec.accountRequired มา
//    (สวิตช์ seller_accounts เปิด + consign_anon ปิด) = ด่านขึ้นเสมอ ไม่ขึ้นกับรูปแบบบริการ
//    และระบบปฏิเสธใบที่ไม่มีบัญชี (403 ACCOUNT_REQUIRED) อีกชั้น · ส่งลิงก์ให้ตรวจ (verify.html) ไม่กระทบ
var ACCOUNT_REQ = false;
function gateOn() {
  if (LEAD.id) return false;
  if (ACCOUNT_REQ) return true;
  if (!SELLER_ON || !SVC) return false;
  return SVC.active();
}
function gateUrl(tab) {
  var key = SVC ? SVC.current() : '';
  var url = NJ_API_BASE + '/seller.html#start=consign&svc=' + encodeURIComponent(key) + (tab ? '&tab=' + tab : '');
  // ที่มาของลูกค้าตามไปด้วย (คนละโดเมน) — จำเป็นเมื่อพาไปด้วย location.href ซึ่ง attrib.js ดักคลิกไม่ได้
  return window.NJAttrib && window.NJAttrib.sellerUrl ? window.NJAttrib.sellerUrl(url) : url;
}
function renderGate() {
  var form = $('consign-form'), gate = $('cs-gate');
  if (!form || !gate) return;
  var on = gateOn();
  form.classList.toggle('cs-gated', on);
  gate.hidden = !on;
  if (!on) return;
  var reg = $('cs-gate-reg'), login = $('cs-gate-login');
  if (reg) reg.href = gateUrl('');
  if (login) login.href = gateUrl('login');
}

function renderClaim() {
  renderGate();                                      // ถูกเรียกทุกครั้งที่บริการ/สวิตช์บัญชี/ใบเปลี่ยน — ด่านสมัครต้องตามทัน
  var box = $('cs-claim'), a = $('cs-claim-link'), need = $('cs-claim-need'), noacc = $('cs-claim-noacc');
  if (!box || !a) return;
  var key = (LEAD.data && LEAD.data.service) || (SVC ? SVC.current() : '');
  var svc = SVC ? SVC.serviceOf(key) : null;
  var mustAcc = !!(svc && svc.needsAccount);
  var has = !!(LEAD.id && LEAD.token);
  var ok = has && (SELLER_ON || mustAcc);
  box.hidden = !ok;
  box.classList.toggle('cs-claim-must', mustAcc);
  if (need) need.hidden = !mustAcc;
  if (noacc) noacc.hidden = !(mustAcc && !SELLER_ON);
  a.hidden = !SELLER_ON;
  if (ok && SELLER_ON) a.href = NJ_API_BASE + '/seller.html#claim=' + encodeURIComponent(LEAD.id) + '&t=' + encodeURIComponent(LEAD.token);
}

// ---------- เติมค่ากลับลงฟอร์ม (ตอนเปิดหน้าใหม่แล้วกลับมาแก้ต่อ) ----------
function setVal(sel, v) {
  var el = document.querySelector(sel);
  if (!el) return;
  el.value = v == null ? '' : String(v);
  el.dispatchEvent(new Event('input', { bubbles: true }));
}
function setRadio(name, v) {
  var el = document.querySelector('input[name="' + name + '"][value="' + v + '"]');
  if (el) { el.checked = true; el.dispatchEvent(new Event('change', { bubbles: true })); }
}
function fillForm(d) {
  setVal('#consign-form [name="name"]', d.name);
  setVal('#consign-form [name="phone"]', d.phone);
  setRadio('type', d.type || 'sell');
  // ที่ตั้งต้องเติมตามลำดับ จังหวัด → อำเภอ → ตำบล เพราะรายชื่อชั้นล่างถูกสร้างจากชั้นบน
  setVal('#cs-province', d.province);
  setVal('#cs-amphoe', d.amphoe);
  setVal('#cs-tambon', d.tambon);
  var zip = $('cs-zip'); if (zip && d.zip) zip.value = d.zip;
  setVal('#consign-form [name="locDetail"]', d.locDetail);
  setVal('#cs-rai', d.rai || '');
  setVal('#cs-ngan', d.ngan || '');
  setVal('#cs-wa', d.wa || '');
  setRadio('priceUnit', d.priceUnit || 'wa');
  setVal('#cs-price', d.unitPrice || '');
  setVal('#consign-form [name="note"]', d.note);
  // ประเภททรัพย์ก่อนตัวเลือกรังวัด (ห้องชุดซ่อนเนื้อที่ดิน แล้วค่ารังวัดต้องวาดตาม)
  if (PT) PT.applyFromLead(d);
  if (SV) SV.applyFromLead(d);
  // บริการ A/B/C หลัง SV — ใบเดิมที่ไม่มีบริการจะซ่อนกล่องบริการแล้วเปิดกล่องรังวัดแบบเดิมคืน
  if (SVC) SVC.applyFromLead(d);
  // เคยยินยอมไปแล้วตอนบันทึกครั้งแรก — ติ๊กคืนให้ ไม่ต้องให้ติ๊กซ้ำทุกครั้งที่กลับมาแก้
  var pdpa = document.querySelector('#consign-form [name="pdpa"]');
  if (pdpa) pdpa.checked = true;
}

// ---------- เปิดใบเดิมกลับมา (จากลิงก์ ?id=&t= หรือจากตั๋วที่เครื่องนี้จำไว้) ----------
// ---------- ป้ายชื่อแปลงในรายการ ----------
function parcelLabel(d) {
  var t = String((d && d.parcelInfo) || '').trim();
  return t || 'แปลงที่ยังไม่ได้ระบุที่ตั้ง';
}
function parcelStatus(d) {
  if (!d) return { text: 'เปิดดู', cls: '' };
  if (d.cancelled) return { text: 'ยกเลิกแล้ว', cls: 'off' };
  if (!d.editable) return { text: 'ทีมงานรับเรื่องแล้ว', cls: 'lock' };
  if (d.submittedAt) return { text: 'ส่งให้ทีมงานแล้ว', cls: 'sent' };
  return { text: 'ยังไม่ได้ส่ง', cls: 'draft' };
}

// ---------- รายการ "แปลงที่คุณฝากไว้จากเครื่องนี้" ----------
//
// โผล่เมื่อเครื่องนี้มีตั๋วตั้งแต่ 2 แปลงขึ้นไปเท่านั้น
// มีแปลงเดียว = เปิดแปลงนั้นให้เลยเหมือนเดิมทุกประการ (ไม่เพิ่มคลิกให้คนส่วนใหญ่)
var MINE = [];
// ตัวช่วยเนื้อที่/ราคาจาก NJLandForm — ตั้งค่าครั้งเดียวใน setupForm()
// เก็บไว้ระดับไฟล์เพราะ setLead() ก็ต้องสั่งวาดรายการใหม่ แต่ไม่มีพารามิเตอร์ตัวนี้ใน scope
var AP = null;
var SV = null;   // ตัวคุมกล่องรังวัด (ดู setupSurvey)
// (PT = ตัวคุมประเภททรัพย์ ประกาศไว้เหนือ setupPropertyType)
var PV = null;   // ตัวคุมกล่องตัวอย่างประกาศ (ดู livePreview)
function renderMine() {
  var box = $('cs-mine'), list = $('cs-mine-list');
  if (!box || !list) return;
  if (MINE.length < 2) { box.hidden = true; return; }
  box.hidden = false;
  list.innerHTML = '';
  MINE.forEach(function (it) {
    var st = parcelStatus(it.data);
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'cs-mine-item' + (it.id === LEAD.id ? ' on' : '');
    b.innerHTML = '<span class="cs-mine-id"></span><span class="cs-mine-label"></span>' +
                  '<span class="cs-mine-st ' + st.cls + '"></span>';
    // ข้อความทั้งหมดมาจากสิ่งที่ผู้ใช้กรอกเอง — ใส่ผ่าน textContent เท่านั้น ห้ามต่อเป็น HTML
    b.querySelector('.cs-mine-id').textContent = it.id;
    b.querySelector('.cs-mine-label').textContent = it.data ? parcelLabel(it.data) : (it.label || 'กำลังโหลด...');
    b.querySelector('.cs-mine-st').textContent = st.text;
    b.addEventListener('click', function () { openParcel(it.id, it.t); });
    list.appendChild(b);
  });
}

// ---------- เปิดแปลงหนึ่งขึ้นมาแก้ ----------
function openParcel(id, token) {
  LEAD.id = id; LEAD.token = token;
  return leadFetch(leadUrl(''))
    .then(function (d) {
      fillForm(d);
      if (AP) AP.render();
      saveTicket(parcelLabel(d));
      var m = MINE.filter(function (x) { return x.id === id; })[0];
      if (m) m.data = d;
      enterSavedMode();
      setLead(d);
      renderMine();
      // ทีมงานหยิบไปทำต่อแล้ว = แก้เองไม่ได้ ต้องบอกตรงๆ ไม่ใช่ปล่อยให้กดบันทึกแล้วเจอ error
      // ยกเลิกแล้วเป็นคนละเรื่องกับ "ทีมรับเรื่องไปแล้ว" — applyCancelled (ผ่าน setLead) พูดเรื่องนั้นไปแล้ว
      if (!d.editable && !d.cancelled) {
        var sub = $('cs-done-sub');
        if (sub) sub.textContent = 'ทีมงานรับเรื่องนี้ไปดำเนินการแล้ว — ถ้าต้องแก้ไขข้อมูลหรือถอดรูปออก ทักไลน์แจ้งทีมงานได้เลย';
      }
      return d;
    })
    .catch(function (e) {
      // ลบตั๋วเฉพาะตอนเซิร์ฟเวอร์ยืนยันว่าใช้ไม่ได้จริง (403 ตั๋วผิด/หมดอายุ · 404 ไม่มีใบนี้แล้ว)
      // เน็ตสะดุดหรือเซิร์ฟเวอร์ล่มชั่วคราวห้ามลบเด็ดขาด — ตั๋วคือทางเดียวที่เจ้าของจะกลับเข้ามาแก้ได้
      // ไม่มีระบบสมาชิก ลบแล้วกู้เองไม่ได้ ต้องทักไลน์ให้ทีมงานออกลิงก์ใหม่
      var gone = e && (e.status === 403 || e.status === 404);
      if (gone) {
        clearTicket();
        MINE = MINE.filter(function (x) { return x.id !== id; });
      }
      LEAD.id = ''; LEAD.token = '';
      renderMine();
      return null;
    });
}

// ---------- ฝากขายแปลงถัดไป ----------
//
// หัวใจของการแก้บั๊ก: ต้อง "ปลดตั๋ว" ออกจากฟอร์ม ไม่งั้นการกดบันทึกครั้งถัดไป
// จะกลายเป็น PATCH ทับแปลงเดิม (ดูตัวแปร editing ในตัวจัดการ submit)
// คงชื่อ+เบอร์ไว้เพราะเป็นคนเดิม แต่ล้างที่ตั้ง/เนื้อที่/ราคา/บันทึก และซ่อนกล่องแนบรูป
// ของแปลงก่อนหน้า — รูปผูกกับรหัสแปลง แนบเพิ่มได้ก็ต่อเมื่อกลับเข้าไปเปิดแปลงนั้น
var DONE_DEFAULTS = null;
function captureDoneDefaults() {
  if (DONE_DEFAULTS) return;
  function txt(id, fb) { var el = $(id); return el ? el.textContent : fb; }
  DONE_DEFAULTS = {
    'cs-done-icon': txt('cs-done-icon', '💾'),
    'cs-done-title': txt('cs-done-title', 'บันทึกข้อมูลไว้แล้ว'),
    'cs-done-sub': txt('cs-done-sub', ''),
    'cs-send': txt('cs-send', '📨 ส่งให้ทีมงานตรวจสอบ'),
    'cs-send-note': txt('cs-send-note', ''),
    'cs-submit': txt('cs-submit', 'ส่งข้อมูล — ให้ทีมงานติดต่อกลับ')
  };
}
function startNewParcel() {
  var form = $('consign-form');
  if (!form) return;
  var n = form.querySelector('[name="name"]'), ph = form.querySelector('[name="phone"]');
  var keepName = n ? n.value : '', keepPhone = ph ? ph.value : '';

  // ปลดตั๋ว — ครั้งต่อไปที่กดบันทึกจะเป็นการสร้างใบใหม่ (POST) ไม่ใช่แก้ใบเดิม
  LEAD.id = ''; LEAD.token = ''; LEAD.data = null;
  renderClaim();                                     // ตั๋วถูกปลดแล้ว ลิงก์เก็บเข้าบัญชีต้องหายตาม

  form.reset();
  if (n) n.value = keepName;
  if (ph) ph.value = keepPhone;
  var pdpa = form.querySelector('[name="pdpa"]');
  if (pdpa) pdpa.checked = true;                     // ยินยอมไปแล้วในแปลงก่อนหน้า ไม่ต้องให้ติ๊กซ้ำ
  ['#cs-province', '#cs-amphoe', '#cs-tambon'].forEach(function (sel) { setVal(sel, ''); });
  var zip = $('cs-zip'); if (zip) zip.value = '';
  setRadio('type', 'sell');
  setRadio('priceUnit', 'wa');
  // form.reset() คืนค่า radio ให้ก็จริง แต่ประเภททรัพย์/รายละเอียด/รูปแบบรังวัดของแปลงก่อนหน้า
  // อยู่ในตัวคุมของมันเอง ต้องล้างด้วย ไม่งั้นแปลงใหม่ได้รายละเอียดของแปลงก่อนติดไป
  if (PT) PT.reset();
  if (SV) SV.reset();
  if (SVC) SVC.reset();
  if (AP) AP.render();
  // การ์ดตัวอย่างของแปลงก่อนหน้าต้องหายไปพร้อมกัน ไม่ใช่ค้างอยู่เหนือฟอร์มเปล่า
  if (PV) PV.reset();

  // กล่องหลังบันทึกทั้งกล่องเป็นของแปลงก่อนหน้า — ต้องซ่อนและคืนข้อความเริ่มต้น
  captureDoneDefaults();
  ['cs-done', 'cs-keep', 'cs-report', 'cs-cancelled'].forEach(function (id) {
    var el = $(id); if (el) el.hidden = true;
  });
  Object.keys(DONE_DEFAULTS).forEach(function (id) {
    var el = $(id); if (el) el.textContent = DONE_DEFAULTS[id];
  });
  var btn = $('cs-submit'); if (btn) btn.disabled = false;
  var send = $('cs-send'); if (send) send.disabled = false;
  showErr('');
  renderMine();
  var card = $('form');
  if (card) card.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

// ---------- เปิดหน้ามาแล้วทำอะไรต่อ ----------
function bootConsign() {
  captureDoneDefaults();
  var qs = new URLSearchParams(location.search);
  var id = qs.get('id'), t = qs.get('t');

  MINE = readTickets().map(function (x) { return { id: x.id, t: x.t, label: x.label, data: null }; });

  // ลิงก์แก้ไขที่เคยส่งให้ลูกค้าทางไลน์ไปแล้ว ต้องเปิดได้เหมือนเดิมเสมอ และเก็บเข้ารายการให้ด้วย
  if (id && t) {
    if (!MINE.some(function (x) { return x.id === id; })) MINE.unshift({ id: id, t: t, label: '', data: null });
    openParcel(id, t).then(function () { loadMineStatus(); });
    return;
  }
  if (!MINE.length) return;

  var owner = readOwner();
  if (owner) {
    setVal('#consign-form [name="name"]', owner.name);
    setVal('#consign-form [name="phone"]', owner.phone);
  }

  // แปลงเดียว = เปิดให้เลย (พฤติกรรมเดิมทุกประการ) · หลายแปลง = โชว์รายการ ฟอร์มเริ่มว่าง
  if (MINE.length === 1) {
    openParcel(MINE[0].id, MINE[0].t);
    return;
  }
  renderMine();
  loadMineStatus();
}

// ดึงสถานะจริงของทุกแปลงในรายการ — ป้ายในรายการต้องบอกความจริงวันนี้ ไม่ใช่วันที่บันทึกไว้
// และเป็นการคัดตั๋วที่หมดอายุ/ถูกลบทิ้งออกจากเครื่องไปในตัว
function loadMineStatus() {
  if (MINE.length < 2) return;
  MINE.slice().forEach(function (it) {
    if (it.data) return;
    var url = NJ_API_BASE + '/api/public/consign/' + encodeURIComponent(it.id) + '?t=' + encodeURIComponent(it.t);
    fetch(url).then(function (r) {
      if (r.ok) return r.json();
      var e = new Error('bad'); e.status = r.status; return Promise.reject(e);
    })
      .then(function (d) {
        it.data = d;
        var list = readTickets();
        list.forEach(function (x) { if (x.id === it.id) x.label = parcelLabel(d); });
        writeTickets(list);
      })
      .catch(function (e) {
        // เหมือน openParcel: ลบเฉพาะตอนตั๋วใช้ไม่ได้จริง · เน็ตมีปัญหาให้คงรายการไว้
        // แล้วโชว์ป้ายที่บันทึกไว้ล่าสุดแทน ดีกว่าทำให้แปลงหายไปจากสายตาเจ้าของ
        if (e && (e.status === 403 || e.status === 404)) {
          MINE = MINE.filter(function (x) { return x.id !== it.id; });
          writeTickets(readTickets().filter(function (x) { return x.id !== it.id; }));
        }
      })
      .then(function () { renderMine(); });
  });
}

// ---------- กล่อง "รังวัดยืนยันเขตและกรรมสิทธิ์ก่อนประกาศ" ----------
//
// ทำ 3 อย่าง แล้วเกาะอยู่กับช่องที่มีอยู่แล้วในฟอร์ม:
//   1. ให้เลือกว่าจะรังวัดไหม (ทุกจังหวัดเลือกได้ — ไม่มีเขตบังคับแล้ว)
//   2. เลือกรูปแบบ: เป็นทางการ (ยื่นสำนักงานที่ดิน) / ไม่เป็นทางการ (ช่างเอกชน · ค่างานลด 50%)
//   3. อ่าน "เนื้อที่" + "จังหวัด" → ยิงเข้าตารางราคางานรังวัดจริงของบริษัท ได้ค่ารังวัดประมาณการทันที
//
// ⚠️ **ตารางราคาไม่ได้อยู่ในไฟล์นี้** เรียกผ่าน NJSurveyQuote ซึ่งโหลด pricing.js จากระบบหลังบ้าน
//    โหลดไม่ได้ = ไม่แสดงราคาเลย แล้วให้ทักไลน์แทน **ห้าม fallback เป็นตัวเลขที่เดาเอง**
// ⚠️ **ส่วนลด 50% คิดที่ pricing.js** (INFORMAL_RATE) ห้ามคูณเองในไฟล์นี้ · ตารางรุ่นเก่าที่ยังไม่รู้จัก
//    รังวัดไม่เป็นทางการ = บอกว่าลด 50% ของค่างานแล้วให้ทีมยืนยันราคา ไม่ใช่เดาตัวเลขเอง
function setupSurvey(getProvince, getTotalWa) {
  var box = $('cs-survey');
  if (!box) return null;
  var flag = $('cs-sv-flag'), quote = $('cs-sv-quote'), modeBox = $('cs-sv-mode');
  // รังวัดเมื่อขายได้ (spec.surveyOnSale · ระบบเป็นคนบอกว่าเปิดไหมและใช้กับบริการใด)
  var onSaleForced = false, onSaleSpec = null, onSaleBox = $('cs-sv-onsale'), onSaleMore = $('cs-sv-onsale-more'), agreeEl = $('cs-sv-agree');
  function onSaleOk() {
    if (!onSaleSpec || !onSaleSpec.surveyOnSale) return false;
    var svc = SVC ? (SVC.value().service || '') : '', form = $('consign-form');
    var deal = form && form.elements && form.elements.type ? (form.elements.type.value || 'sell') : 'sell';
    var pt = PT ? PT.value().propertyType : '';
    var t = (onSaleSpec.types || []).filter(function (x) { return x.key === pt; })[0];
    return onSaleSpec.surveyOnSale.services.indexOf(svc) >= 0 && deal === 'sell' && !(t && t.landArea === false);
  }
  var radios = Array.prototype.slice.call(box.querySelectorAll('input[name="surveyOpt"]'));
  var modes = Array.prototype.slice.call(box.querySelectorAll('input[name="surveyMode"]'));
  if (!radios.length) return null;
  box.hidden = false;                 // HTML ซ่อนไว้ ให้ไฟล์นี้เป็นคนเปิด (ดูคอมเมนต์ใน consign.html)

  var lastKey = null;
  // ต้องตรงกับ CONSIGN_SURVEY_MODES ของระบบหลังบ้าน (contracts.test.js เทียบ) · undecided = ยังไม่ตัดสินใจ (13 ต.ค. 69)
  var SURVEY_MODES = ['formal', 'informal', 'undecided'];

  function pick(list, v) {
    var r = list.filter(function (x) { return x.value === v; })[0];
    if (r) r.checked = true;
  }
  function value() {
    var r = radios.filter(function (x) { return x.checked; })[0];
    return r ? r.value : 'undecided';
  }
  function mode() {
    var r = modes.filter(function (x) { return x.checked; })[0];
    return r && SURVEY_MODES.indexOf(r.value) >= 0 ? r.value : 'formal';
  }

  function drawFlag() {
    flag.className = 'cs-sv-flag free';
    flag.innerHTML = '<b>เลือกได้ทุกจังหวัด — ไม่บังคับรังวัดก่อนประกาศ</b><br>' +
      'รังวัดยืนยันเขตและตรวจกรรมสิทธิ์ก่อนขาย ช่วยให้ผู้ซื้อตัดสินใจได้ง่ายขึ้นและลดข้อต่อรองราคา ' +
      'ประกาศที่ยังไม่รังวัดจะขึ้นป้าย “ข้อมูลเบื้องต้น” · อ่านข้อดี–ข้อแลกเปลี่ยนด้านล่างก่อนตัดสินใจ';
  }

  // ---------- ค่ารังวัดประมาณการ ----------
  function drawQuote() {
    if (value() === 'no' || (onSaleOk() && value() !== 'on_sale')) { quote.innerHTML = ''; return; }
    var wa = getTotalWa();
    if (!(wa > 0)) {
      quote.innerHTML = '<div class="cs-sv-box"><div class="cs-sv-sub">' +
        'กรอก<b>เนื้อที่</b>ด้านบน แล้วระบบจะคำนวณค่ารังวัดโดยประมาณให้ทันที</div></div>';
      return;
    }
    if (!window.NJSurveyQuote) { quote.innerHTML = ''; return; }
    NJSurveyQuote.load().then(function () {
      var prov = getProvince();
      // ราคาคิดแบบ "รังวัดสอบเขต" ซึ่งเป็นงานที่ตรงกับคำว่ายืนยันแนวเขต · ส่งจังหวัดไปเสมอ (ค่าดำเนินการนอกพื้นที่)
      var f = NJSurveyQuote.quoteFromWa(wa, 'สอบเขต', { combo: true, province: getProvince() });
      if (!f) { quote.innerHTML = ''; return; }
      var infOk = NJSurveyQuote.informalReady && NJSurveyQuote.informalReady();
      var inf = infOk ? NJSurveyQuote.quoteFromWa(wa, 'สอบเขต', { combo: true, province: getProvince(), informal: true }) : null;
      var informal = mode() === 'informal';
      var r = informal && inf ? inf : f;
      var baht = function (x) { return Math.round(Number(x) || 0).toLocaleString('en-US'); };
      var tv = r.travel;
      // ยังไม่ตัดสินใจ = แสดงสองแบบคู่กันโดยไม่เลือกให้ (ราคาหลักคือแบบเป็นทางการ ซึ่งเป็นค่าตั้งต้นของระบบ)
      var head = mode() === 'undecided'
        ? '<div class="cs-sv-price">≈ ฿' + baht(f.subtotal) + '<small>แบบเป็นทางการ (ยื่นสำนักงานที่ดิน)</small></div>' +
          (inf ? '<div class="cs-sv-alt">แบบไม่เป็นทางการ ≈ ฿' + baht(inf.subtotal) + ' (ค่างานลด 50%)</div>'
               : '<div class="cs-sv-cut">แบบไม่เป็นทางการลดค่างานรังวัด 50% (ไม่รวมค่าเดินทาง) — ทีมงานยืนยันราคาตอนโทรกลับ</div>') +
          '<div class="cs-sv-sub">ยังไม่ต้องเลือกตอนนี้ — ทีมช่างรังวัดแนะนำรูปแบบที่เหมาะกับแปลงตอนโทรกลับ</div>'
        : informal
        ? (inf
          ? '<div class="cs-sv-price">≈ ฿' + baht(inf.subtotal) + '<small>รังวัดแบบไม่เป็นทางการ (ค่างานลด 50%)</small></div>' +
            '<div class="cs-sv-alt">แบบเป็นทางการ (ยื่นสำนักงานที่ดิน) ≈ ฿' + baht(f.subtotal) + '</div>'
          : '<div class="cs-sv-price">≈ ฿' + baht(f.subtotal) + '<small>ราคาแบบเป็นทางการ</small></div>' +
            '<div class="cs-sv-cut">แบบไม่เป็นทางการลดค่างานรังวัด 50% (ไม่รวมค่าเดินทาง) — ทีมงานยืนยันราคาตอนโทรกลับ</div>')
        : '<div class="cs-sv-price">≈ ฿' + baht(f.subtotal) + '<small>รังวัดสอบเขตแบบเป็นทางการ</small></div>' +
          (inf ? '<div class="cs-sv-alt">ถ้าเลือกแบบไม่เป็นทางการ ≈ ฿' + baht(inf.subtotal) + ' (ค่างานลด 50%)</div>' : '');
      quote.innerHTML = '<div class="cs-sv-box">' + head +
        (r.combo ? '<div class="cs-sv-cut">รวมส่วนลด “รังวัด + ฝากขาย” 5% แล้ว</div>' : '') +
        (tv ? '<div class="cs-sv-sub">รวมค่าดำเนินการนอกพื้นที่ <b>' + esc(tv.zoneLabel || tv.zone) + '</b> แล้ว ' +
              '(฿' + baht(tv.total) + (tv.nights > 0 ? ' · รวมค่าที่พักทีมงาน ' + tv.nights + ' คืน' : '') + ') — ส่วนนี้ไม่ลด</div>'
            : (prov
              ? ''
              : '<div class="cs-sv-sub"><b>ยังไม่ได้เลือกจังหวัด</b> — ราคานี้ยังไม่รวมค่าดำเนินการนอกพื้นที่' +
                (NJSurveyQuote.travelRangeText() ? ' ซึ่งอยู่ระหว่าง ' + esc(NJSurveyQuote.travelRangeText()) + 'ตามระยะทาง' : '') +
                '</div>')) +
        '<div class="cs-sv-sub">ราคานี้รวม <b>' + esc(r.includedService) + '</b> · ช่วงพื้นที่ ' + esc(r.rangeLabel) + '<br>' +
          '<b>เป็นราคาประมาณการ ไม่ใช่ใบเสนอราคา</b> — ราคาจริงขึ้นกับหน้างาน เช่น สภาพพื้นที่ จำนวนหมุด ' +
          'จำนวนเที่ยวที่ต้องลงพื้นที่ และคิวสำนักงานที่ดิน ซึ่งต้องให้ทีมช่างรังวัดประเมินก่อน ' +
          'ยังไม่รวม VAT และค่าธรรมเนียมของสำนักงานที่ดิน · <b>การตรวจกรรมสิทธิ์ ทีมงานเสนอราคาแยกหลังตรวจเอกสาร</b><br>' +
          'งานแบ่งแยกโฉนดหรือรวมโฉนดคิดคนละราคา — แจ้งทีมงานตอนโทรกลับได้เลย</div>' +
      '</div>';
    }, function () {
      quote.innerHTML = '<div class="cs-sv-box"><div class="cs-sv-sub">' +
        'ตอนนี้ยังโหลดตารางราคางานรังวัดไม่ได้ — ' +
        '<a href="' + LINE_OA_URL + '" target="_blank" rel="noopener" data-contact="line">ทักไลน์ให้ทีมงานตีราคาให้ →</a>' +
        '</div></div>';
    });
  }

  function syncOnSale() {
    var ok = onSaleOk();
    if (!ok && value() === 'on_sale') pick(radios, 'undecided');
    // เลือกบริการแล้วเดิมซ่อนกล่องนี้ทั้งกล่อง (บริการเป็นตัวกำหนดงานตรวจ) · เปิดกลับเฉพาะรังวัดเมื่อขายได้ กับ ยังไม่ตัดสินใจ
    if (ok) {
      box.hidden = false;
      if (value() === 'yes' || value() === 'no') pick(radios, 'undecided');
    } else if (onSaleForced) {
      box.hidden = !!(SVC && SVC.value().service);   // ออกจากเงื่อนไข (เช่นเปลี่ยนเป็นฝากเช่า) กลับไปตามกติกาบริการเดิม
    }
    onSaleForced = ok;
    radios.forEach(function (x) {
      if (x.value !== 'yes' && x.value !== 'no') return;
      var l = x.closest('label'); if (l) l.hidden = ok;
    });
    if (flag) flag.hidden = ok;
    var pros = $('cs-sv-pros'); if (pros) pros.hidden = ok;
    var ttl = box.querySelector('.cs-group-title');
    if (ttl) {
      if (!ttl.dataset.base) ttl.dataset.base = ttl.textContent;
      var wantT = ok ? 'รังวัดเมื่อขายได้' : ttl.dataset.base;
      if (ttl.textContent !== wantT) ttl.textContent = wantT;
    }
    if (onSaleBox) onSaleBox.hidden = !ok;
    if (onSaleMore) onSaleMore.hidden = !(ok && value() === 'on_sale');
    var und = modes.filter(function (x) { return x.value === 'undecided'; })[0];
    if (und) {
      var lab = und.closest('label');
      // รังวัดเมื่อขายได้ต้องรู้รูปแบบ เพราะแสดงบนประกาศ
      if (value() === 'on_sale' && und.checked) pick(modes, 'formal');
      if (lab) lab.hidden = value() === 'on_sale';
    }
    return ok;
  }
  function sync() {
    var okSale = syncOnSale();
    var key = [value(), mode(), getTotalWa(), getProvince(), okSale].join('|');
    // วาดใหม่เฉพาะตอนค่าที่เกี่ยวข้องเปลี่ยนจริง — ถูกเรียกทุกครั้งที่พิมพ์ตัวอักษรเดียว
    if (key === lastKey) return;
    lastKey = key;
    if (modeBox) modeBox.hidden = value() === 'no' || (okSale && value() !== 'on_sale');
    drawQuote();
  }
  function applyFromLead(d) {
    if (d && d.surveyOpt) pick(radios, d.surveyOpt);
    if (agreeEl) agreeEl.checked = !!(d && d.surveyOnSaleAgreed);
    pick(modes, d && SURVEY_MODES.indexOf(d.surveyMode) >= 0 ? d.surveyMode : 'formal');
    lastKey = null; sync();
  }
  function reset() {
    pick(radios, 'undecided'); pick(modes, 'formal');
    if (agreeEl) agreeEl.checked = false;
    lastKey = null; sync();
  }

  box.addEventListener('change', sync);
  // บริการ/ฝากขาย-เช่า/ประเภททรัพย์อยู่นอกกล่องนี้ แต่ตัดสินว่าแสดงตัวเลือกรังวัดเมื่อขายได้ไหม
  var csForm = $('consign-form');
  if (csForm) csForm.addEventListener('change', sync);
  drawFlag();
  sync();
  function setSpec(sp) {
    onSaleSpec = sp || null;
    var t = $('cs-sv-agree-t');
    if (t && sp && sp.surveyOnSale) t.textContent = 'ฉัน' + sp.surveyOnSale.consent;
    lastKey = null; sync();
  }
  function agree() { return value() === 'on_sale' && !!(agreeEl && agreeEl.checked); }
  return { value: value, mode: mode, sync: sync, applyFromLead: applyFromLead, reset: reset, setSpec: setSpec, agree: agree };
}

// ============================================================================
//  ประเภททรัพย์ + รายละเอียดรายประเภท (เพิ่ม 2026-09-25)
// ============================================================================
//
// ⚠️ **รายการประเภทและช่องกรอกมาจาก GET /api/public/consign/spec ที่เดียว** (lib/consignspec.js ของระบบหลังบ้าน)
//    ไฟล์นี้วาดตามที่ได้รับเท่านั้น ห้ามพิมพ์รายการประเภท/ช่องไว้ที่นี่ (บทเรียนเดียวกับ lead-tool/spec)
// ⚠️ **โหลดไม่สำเร็จ = ไม่มีส่วนนี้ ฟอร์มที่เหลือยังส่งได้ตามเดิม** (ถือเป็นที่ดินเหมือนก่อนมีฟีเจอร์นี้)
// ⚠️ ทุกแบบฟอร์มมีโครงเดียวกัน: ขนาด → รายละเอียดรายประเภท → เอกสารสิทธิ์และภาระผูกพัน → ค่าเช่า (เมื่อฝากเช่า)
//    ไม่มีช่องไหนบังคับ · ค่าที่ส่งไปเซิร์ฟเวอร์ตรวจ/ตัดซ้ำเสมอ
// ============================================================================
//  รูปแบบบริการ 3 แบบ — ตรวจชัวร์ · ขายเองชัวร์ · ฝากขายชัวร์ (เพิ่ม 2026-10-03)
// ============================================================================
//
// ⚠️ รายการบริการ บทบาทผู้ส่ง สิ่งที่รวม/ไม่รวม และระยะเวลา มาจาก spec.serviceModel ที่เดียว
//    (lib/servicemodel.js ของระบบหลังบ้าน · ส่งมากับ GET /api/public/consign/spec) — **ห้ามพิมพ์รายการซ้ำในไฟล์นี้**
// ⚠️ spec ไม่มีก้อนนี้ (สวิตช์ service_abc ปิด / โหลดไม่สำเร็จ) = กล่องซ่อน ฟอร์มทำงานแบบเดิมทุกอย่าง
// ⚠️ ค่าตรวจ = ราคารังวัดแบบไม่เป็นทางการ + ค่าเดินทาง (spec.serviceModel.feeBasis) คิดที่ pricing.js ผ่าน NJSurveyQuote
//    โหลดไม่ได้ / ตารางรุ่นเก่ายังไม่รู้จักแบบไม่เป็นทางการ = ไม่แสดงตัวเลข ให้ทีมงานแจ้งแทน **ห้ามเดาตัวเลข**
// ⚠️ เปิดใบเดิมที่ไม่มีบริการ (ฝากก่อนเปิดบริการ 3 แบบ) = ซ่อนกล่องนี้ แล้วเปิดกล่องรังวัดแบบเดิมคืน
//    เซิร์ฟเวอร์ไม่เติมบริการให้ใบเดิมอยู่แล้ว (ห้ามเปลี่ยนเงื่อนไขย้อนหลัง)
// ⚠️ ผู้ซื้อเลือกได้แค่บริการที่ไม่ลงประกาศ — ตัวเลือกบทบาทถูกกรองตามบริการ และเซิร์ฟเวอร์ตรวจซ้ำ (400)
var SVC = null;
function setupService(getProvince, getTotalWa, onChange, getPropType) {
  var box = $('cs-svc'), grid = $('cs-svc-grid'), detail = $('cs-svc-detail'), roleSel = $('cs-role'), fee = $('cs-svc-fee');
  if (!box || !grid || !roleSel) return null;
  var survey = $('cs-survey');
  var model = null, cur = '', role = '', legacy = false, lastKey = null;

  // ห้องชุด (คอนโด): ลงฟรี ไม่บังคับค่าตรวจ (เจ้าของตัดสิน 10 ต.ค. 69) — ถ้อยคำมาจาก spec.serviceModel.condoFree ที่เดียว
  // ไม่มี condoFree (ระบบรุ่นเก่า) = ไม่เปลี่ยนอะไร
  function condoFree() {
    return model && model.condoFree && getPropType && getPropType() === 'condo' ? model.condoFree : null;
  }

  function serviceOf(k) {
    if (!model || !k) return null;
    return (model.services || []).filter(function (s) { return s.key === k; })[0] || null;
  }
  function on() { return !!model && !legacy; }

  function drawGrid() {
    grid.innerHTML = (model.services || []).map(function (s) {
      return '<label><input type="radio" name="service" value="' + esc(s.key) + '"' + (s.key === cur ? ' checked' : '') + '>' +
        '<span><b>' + esc(s.th) + '</b><small>' + esc(s.full) + '</small></span></label>';
    }).join('');
  }
  function drawRoles() {
    var s = serviceOf(cur);
    var roles = (model.roles || []).filter(function (r) { return !s || !s.listing || r.listing; });
    if (role && !roles.some(function (r) { return r.key === role; })) role = '';
    roleSel.innerHTML = '<option value="">— เลือก —</option>' + roles.map(function (r) {
      return '<option value="' + esc(r.key) + '"' + (r.key === role ? ' selected' : '') + '>' + esc(r.th) + '</option>';
    }).join('');
  }
  function drawDetail() {
    var s = serviceOf(cur);
    if (!s) {
      detail.innerHTML = '<div class="cs-svc-hint">เลือกบริการด้านบน แล้วระบบจะบอกว่าแต่ละแบบรวมอะไรบ้าง</div>';
      return;
    }
    var t = model.terms || {};
    detail.innerHTML = '<div class="cs-svc-box">' +
      '<div class="cs-svc-tag">' + esc(s.tagline) + '</div>' +
      '<div class="cs-svc-who">เหมาะกับ: ' + esc(s.who) + '</div>' +
      '<ul class="cs-svc-list inc">' + (s.includes || []).map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul>' +
      ((s.excludes || []).length ? '<div class="cs-svc-sub">ไม่รวม</div><ul class="cs-svc-list exc">' +
        s.excludes.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul>' : '') +
      '<div class="cs-svc-line"><b>ค่าใช้จ่าย:</b> ' + esc(condoFree() ? condoFree().feeLine : s.fee) + '</div>' +
      (s.listing && (s.listingDays || t.listingDays)
        ? '<div class="cs-svc-line">ประกาศพื้นฐานอยู่บนเว็บ ' + esc(s.listingDays || t.listingDays) + ' วัน และต่ออายุได้</div>' : '') +
      (s.broker
        ? '<div class="cs-svc-line">ไม่ผูกขาด — คุณยังขายเองหรือขายผ่านนายหน้าอื่นได้</div>'
        : '') +
      (s.needsAccount
        ? '<div class="cs-svc-line must">ต้องมี<b>บัญชีเจ้าของทรัพย์</b> — ' +
          (SELLER_ON ? 'สมัครฟรีด้วยอีเมลก่อนลงประกาศ (ปุ่มด้านล่าง)' : 'ทีมงานช่วยตั้งบัญชีให้ตอนโทรกลับ') + '</div>' : '') +
    '</div>';
  }

  // ---------- ค่าตรวจประมาณการ ----------
  function feeBox(inner) { return '<div class="cs-sv-box">' + inner + '</div>'; }
  function drawFee() {
    var s = serviceOf(cur);
    if (!s) { fee.innerHTML = ''; return; }
    // ห้องชุด: ไม่คิดค่าตรวจประมาณการ ไม่ขอให้กรอกเนื้อที่ — บอกว่าลงฟรี + ทางขอใบเสนอราคาตรวจห้อง
    if (condoFree()) { fee.innerHTML = feeBox('<div class="cs-sv-sub">' + esc(condoFree().note) + '</div>'); return; }
    var wa = getTotalWa();
    if (!(wa > 0)) {
      fee.innerHTML = feeBox('<div class="cs-sv-sub">กรอก<b>เนื้อที่</b>ด้านล่าง แล้วระบบจะคำนวณค่าตรวจประมาณการให้ทันที · ' +
        'ห้องชุดและทรัพย์ที่ไม่มีเนื้อที่ดิน ทีมงานแจ้งค่าตรวจตอนโทรกลับ</div>');
      return;
    }
    if (!window.NJSurveyQuote) { fee.innerHTML = ''; return; }
    var fb = model.feeBasis || {};
    NJSurveyQuote.load().then(function () {
      if (serviceOf(cur) !== s) return;            // ผู้ใช้เปลี่ยนบริการระหว่างรอตารางราคา
      var prov = getProvince();
      var informal = fb.surveyMode === 'informal';
      if (informal && !(NJSurveyQuote.informalReady && NJSurveyQuote.informalReady())) {
        // ตารางราคารุ่นเก่ายังไม่รู้จักแบบไม่เป็นทางการ — ไม่เดาตัวเลข
        fee.innerHTML = feeBox('<div class="cs-sv-sub"><b>ค่าตรวจทรัพย์</b> คิดจากค่ารังวัดแบบไม่เป็นทางการ (ค่างานลด 50%) รวมค่าเดินทาง — ' +
          'ทีมงานแจ้งยอดก่อนเริ่มงานเสมอ</div>');
        return;
      }
      var r = NJSurveyQuote.quoteFromWa(wa, fb.jobType || 'สอบเขต', { province: prov, informal: informal });
      if (!r) { fee.innerHTML = ''; return; }
      var baht = function (x) { return Math.round(Number(x) || 0).toLocaleString('en-US'); };
      var tv = r.travel;
      fee.innerHTML = feeBox(
        '<div class="cs-sv-price">≈ ฿' + baht(r.subtotal) + '<small>ค่าตรวจทรัพย์โดยประมาณ</small></div>' +
        (tv ? '<div class="cs-sv-sub">รวมค่าดำเนินการนอกพื้นที่ <b>' + esc(tv.zoneLabel || tv.zone) + '</b> แล้ว ' +
              '(฿' + baht(tv.total) + (tv.nights > 0 ? ' · รวมค่าที่พักทีมงาน ' + tv.nights + ' คืน' : '') + ')</div>'
            : (prov ? ''
              : '<div class="cs-sv-sub"><b>ยังไม่ได้เลือกจังหวัด</b> — ยอดนี้ยังไม่รวมค่าดำเนินการนอกพื้นที่' +
                (NJSurveyQuote.travelRangeText() ? ' ซึ่งอยู่ระหว่าง ' + esc(NJSurveyQuote.travelRangeText()) + 'ตามระยะทาง' : '') + '</div>')) +
        '<div class="cs-sv-sub">คิดจากค่ารังวัดแบบไม่เป็นทางการ (ช่างเอกชน) ช่วงพื้นที่ ' + esc(r.rangeLabel) + '<br>' +
          '<b>เป็นราคาประมาณการ ไม่ใช่ใบเสนอราคา</b> — ยอดจริงขึ้นกับหน้างานและเอกสาร ทีมงานแจ้งก่อนเริ่มงานเสมอ · ยังไม่รวม VAT · ' +
          'รังวัดแบบเป็นทางการ (ยื่นสำนักงานที่ดิน) เสนอราคาแยกได้ถ้าต้องการ</div>');
    }, function () {
      fee.innerHTML = feeBox('<div class="cs-sv-sub">ตอนนี้ยังโหลดตารางราคาไม่ได้ — ' +
        '<a href="' + LINE_OA_URL + '" target="_blank" rel="noopener" data-contact="line">ทักไลน์ให้ทีมงานแจ้งค่าตรวจ →</a></div>');
    });
  }

  function show() {
    var o = on();
    box.hidden = !o;
    // บริการ 3 แบบรวมการรังวัดแบบไม่เป็นทางการไว้ในค่าตรวจแล้ว — ซ่อนกล่องรังวัดแบบเดิมกันราคาซ้อนสองที่
    if (survey) { survey.hidden = o; if (SV) SV.sync(); }   // บริการที่ใช้รังวัดเมื่อขายได้ SV เปิดกล่องกลับเฉพาะตัวเลือกนั้น
  }
  function render() {
    if (!model) return;
    show();
    if (!on()) return;
    drawGrid(); drawRoles(); drawDetail();
    lastKey = null; sync();
  }
  function sync() {
    if (!on()) return;
    var key = [cur, getTotalWa(), getProvince(), condoFree() ? 'condo' : ''].join('|');
    if (key === lastKey) return;               // ถูกเรียกทุกครั้งที่พิมพ์ตัวอักษรเดียว — วาดใหม่เฉพาะตอนค่าเปลี่ยนจริง
    var wasCondo = lastKey != null && /\|condo$/.test(lastKey);
    lastKey = key;
    if (wasCondo !== !!condoFree()) drawDetail();   // สลับประเภททรัพย์ = บรรทัด "ค่าใช้จ่าย" เปลี่ยนตาม
    drawFee();
  }

  grid.addEventListener('change', function (e) {
    var t = e.target;
    if (!t || t.name !== 'service') return;
    cur = t.value;
    drawRoles(); drawDetail();
    lastKey = null; sync();
    if (onChange) onChange();
  });
  roleSel.addEventListener('change', function () { role = roleSel.value; if (onChange) onChange(); });

  return {
    setModel: function (m) {
      if (!m || !Array.isArray(m.services) || !m.services.length || !Array.isArray(m.roles)) return;
      model = m; render();
    },
    serviceOf: serviceOf,
    active: function () { return on(); },
    current: function () { return on() ? cur : ''; },
    // ส่งกับฟอร์ม — กล่องปิดอยู่ = ไม่ส่งอะไร (ใบตามเงื่อนไขเดิม)
    value: function () { return on() ? { service: cur, submitterRole: role } : {}; },
    check: function () {
      if (!on()) return null;
      if (!serviceOf(cur)) return { field: 'service', msg: 'กรุณาเลือกบริการ' };
      if (!role) return { field: 'submitterRole', msg: 'กรุณาเลือกว่าคุณเกี่ยวข้องกับทรัพย์นี้อย่างไร' };
      return null;
    },
    sync: sync,
    applyFromLead: function (d) {
      legacy = !(d && d.service);
      cur = (d && d.service) || '';
      role = (d && d.submitterRole) || '';
      render();
      if (!model && survey) survey.hidden = false;
    },
    reset: function () { legacy = false; cur = ''; role = ''; render(); }
  };
}

var PT = null;
function setupPropertyType(onChange) {
  var box = $('cs-ptype'), grid = $('cs-ptype-grid'), det = $('cs-details'), body = $('cs-dt-body');
  if (!box || !grid || !det || !body || typeof fetch !== 'function') return null;
  var spec = null, cur = 'land', vals = {};

  function field(k) { return spec && spec.fields ? spec.fields[k] : null; }
  function typeOf(k) { return spec ? (spec.types || []).filter(function (t) { return t.key === k; })[0] : null; }
  function deal() {
    var r = document.querySelector('#consign-form input[name="type"]:checked');
    return r && r.value === 'rent' ? 'rent' : 'sell';
  }
  function groups() {
    var L = (spec.layout || {})[cur] || (spec.layout || {}).other || { size: [], detail: [] };
    return [['ขนาด', L.size || []], ['รายละเอียด', L.detail || []],
            ['เอกสารสิทธิ์และภาระผูกพัน', spec.title || []],
            // ฝากเช่า: "ค่าเช่าที่ต้องการ (rentMonth)" ไม่วาดซ้ำ — กรอกในกลุ่มราคา (เปลี่ยนป้ายเป็นค่าเช่าต่อเดือนแล้ว) ที่เดียว (11 ต.ค. 69)
            ['ค่าเช่า', deal() === 'rent' ? (spec.rent || []).filter(function (k) { return k !== 'rentMonth'; }) : []]];
  }
  function inputHtml(k) {
    var f = field(k); if (!f) return '';
    var v = vals[k] == null ? '' : vals[k];
    if (f.kind === 'select') {
      return '<label class="cs-field"><span class="cs-label">' + esc(f.th) + '</span>' +
        '<select data-dt="' + esc(k) + '"><option value="">— เลือก —</option>' +
        (f.options || []).map(function (o) {
          return '<option value="' + esc(o.k) + '"' + (String(v) === o.k ? ' selected' : '') + '>' + esc(o.th) + '</option>';
        }).join('') + '</select></label>';
    }
    if (f.kind === 'chips') {
      var on = Array.isArray(v) ? v : [];
      return '<div class="cs-field cs-wide"><span class="cs-label">' + esc(f.th) + '</span><div class="cs-chips">' +
        (f.options || []).map(function (o) {
          return '<label><input type="checkbox" data-dt-chip="' + esc(k) + '" value="' + esc(o.k) + '"' +
            (on.indexOf(o.k) >= 0 ? ' checked' : '') + '>' + esc(o.th) + '</label>';
        }).join('') + '</div></div>';
    }
    // ข้อความยาว (spec ตั้ง max ≥ 200 เช่น "ใกล้รถไฟฟ้า/ขนส่ง") = กล่องหลายบรรทัดเต็มแถว (13 ต.ค. 69 เจ้าของสั่ง ให้ใส่รายละเอียดเพิ่มได้)
    // เซิร์ฟเวอร์เก็บเป็นบรรทัดเดียว (ยุบการขึ้นบรรทัดเป็นช่องว่าง) — กล่องใหญ่มีไว้ให้เห็นสิ่งที่พิมพ์ครบ
    if (f.kind === 'text' && f.max >= 200) {
      return '<label class="cs-field cs-wide"><span class="cs-label">' + esc(f.th) + '</span>' +
        '<textarea data-dt="' + esc(k) + '" rows="4" maxlength="' + f.max + '" placeholder="' + esc(f.hint || '') + '">' +
        esc(v) + '</textarea></label>';
    }
    var num = f.kind === 'num' || f.kind === 'int';
    // ช่องจำนวนเงิน (หน่วยเป็นบาท) ใส่ลูกน้ำหลักพันขณะพิมพ์ — ผูกตัวจัดรูปแบบหลังวาด (render)
    var money = num && /บาท/.test(f.unit || '');
    return '<label class="cs-field' + (f.kind === 'text' && f.max > 60 ? ' cs-wide' : '') + '"><span class="cs-label">' + esc(f.th) + '</span>' +
      '<span class="cs-unit"><input type="text" data-dt="' + esc(k) + '"' + (num ? ' inputmode="decimal"' : '') + (money ? ' data-dt-money' : '') +
      ' value="' + esc(v) + '" placeholder="' + esc(f.hint || '') + '"' + (f.max && !num ? ' maxlength="' + f.max + '"' : '') + '>' +
      (f.unit ? '<em>' + esc(f.unit) + '</em>' : '') + '</span></label>';
  }
  function readDom() {
    body.querySelectorAll('[data-dt]').forEach(function (el) { vals[el.getAttribute('data-dt')] = el.value; });
    var chips = {};
    body.querySelectorAll('[data-dt-chip]').forEach(function (el) {
      var k = el.getAttribute('data-dt-chip');
      if (!chips[k]) chips[k] = [];
      if (el.checked) chips[k].push(el.value);
    });
    Object.keys(chips).forEach(function (k) { vals[k] = chips[k]; });
  }
  function syncArea() {
    var t = typeOf(cur);
    var grp = $('cs-area-group'), ttl = $('cs-area-title');
    var land = !t || t.landArea !== false;
    if (grp) grp.hidden = !land;
    if (ttl) ttl.textContent = cur === 'land' ? 'เนื้อที่โดยประมาณ' : 'เนื้อที่ดินตามโฉนดโดยประมาณ';
    if (!land) {
      // ห้องชุดไม่มีเนื้อที่ดิน — ล้างค่าที่กรอกค้างไว้ และคิดราคาแบบรวมทั้งห้อง (ไม่มีอะไรให้คูณต่อตร.ว.)
      ['#cs-rai', '#cs-ngan', '#cs-wa'].forEach(function (sel) {
        var el = document.querySelector(sel);
        if (el && el.value) { el.value = ''; el.dispatchEvent(new Event('input', { bubbles: true })); }
      });
      var tot = document.querySelector('#consign-form input[name="priceUnit"][value="total"]');
      if (tot && !tot.checked) { tot.checked = true; tot.dispatchEvent(new Event('change', { bubbles: true })); }
    }
  }
  function render() {
    if (!spec) return;
    var t = typeOf(cur) || typeOf('other');
    grid.querySelectorAll('input[name="propertyType"]').forEach(function (r) { r.checked = r.value === cur; });
    body.innerHTML = groups().map(function (g) {
      var inner = g[1].map(inputHtml).join('');
      return inner ? '<div class="cs-dt-sub">' + esc(g[0]) + '</div><div class="cs-dt-grid">' + inner + '</div>' : '';
    }).join('');
    var ttl = $('cs-dt-title');
    if (ttl) ttl.textContent = 'รายละเอียด' + (t ? t.th : 'ทรัพย์');
    det.hidden = false;
    if (window.NJLandForm && NJLandForm.moneyInput) body.querySelectorAll('[data-dt-money]').forEach(NJLandForm.moneyInput);
    syncArea();
    syncStudio();
  }
  // เลือก "สตูดิโอ" (ลักษณะห้อง) → ช่องห้องนอนปิดและล้างค่า — สตูดิโอไม่มีห้องนอนแยก
  // ⚠️ ไม่ใช่ "ห้องนอน = 0": เซิร์ฟเวอร์ทิ้งช่องห้องนอนเมื่อเป็นสตูดิโอ (ไม่ได้กรอก ≠ 0) หน้านี้แค่บอกผู้กรอกให้ตรงกัน
  //   ไม่มีช่อง roomType/bedrooms ใน spec (ประเภทอื่น) = ไม่ทำอะไร
  function syncStudio() {
    var br = body.querySelector('[data-dt="bedrooms"]');
    if (!br || !field('roomType')) return;
    var studio = vals.roomType === 'studio';
    br.disabled = studio;
    if (studio) { br.value = ''; vals.bedrooms = ''; br.placeholder = 'สตูดิโอ — ไม่มีห้องนอนแยก'; }
    else br.placeholder = (field('bedrooms') || {}).hint || '';
  }
  function allKeys() {
    var out = [];
    groups().forEach(function (g) { out = out.concat(g[1]); });
    return out;
  }
  function value() {
    if (!spec) return { propertyType: '', details: {} };
    readDom();
    var d = {};
    allKeys().forEach(function (k) {
      var v = vals[k];
      if (Array.isArray(v)) { if (v.length) d[k] = v.slice(); return; }
      if (v == null || String(v).trim() === '') return;
      // ช่องตัวเลขส่งโดยไม่มีลูกน้ำ (ลูกน้ำเป็นแค่การแสดงผล · เซิร์ฟเวอร์ตัดซ้ำอีกชั้น)
      var f = field(k);
      d[k] = f && (f.kind === 'num' || f.kind === 'int') ? String(v).replace(/,/g, '').trim() : String(v).trim();
    });
    return { propertyType: cur, details: d };
  }
  function typeTh() { var t = typeOf(cur); return spec && t ? (cur === 'other' && vals.otherKind ? vals.otherKind : t.th) : ''; }
  function applyFromLead(d) {
    cur = (d && d.propertyType) || 'land';
    vals = {};
    var dd = (d && d.details) || {};
    Object.keys(dd).forEach(function (k) { vals[k] = Array.isArray(dd[k]) ? dd[k].slice() : dd[k]; });
    render();
  }
  function reset() { cur = 'land'; vals = {}; render(); }

  body.addEventListener('input', readDom);
  body.addEventListener('change', function () { readDom(); syncStudio(); if (onChange) onChange(); });
  grid.addEventListener('change', function (e) {
    var t = e.target;
    if (!t || t.name !== 'propertyType') return;
    readDom();
    cur = t.value;
    render();
    if (onChange) onChange();
  });
  // ฝากขาย ↔ ฝากเช่า เปลี่ยนแล้วกลุ่มค่าเช่าต้องโผล่/หาย
  var form = $('consign-form');
  if (form) form.addEventListener('change', function (e) {
    if (e.target && e.target.name === 'type' && spec) { readDom(); render(); }
  });

  fetch(NJ_API_BASE + '/api/public/consign/spec').then(function (r) { return r.ok ? r.json() : null; })
    .then(function (sp) {
      if (sp && sp.sellerAccounts === true) { SELLER_ON = true; ACCOUNT_REQ = sp.accountRequired === true; renderClaim(); }
      // รูปแบบบริการ 3 แบบ — มีก้อนนี้เฉพาะเมื่อสวิตช์ service_abc เปิด (ไม่มี = ฟอร์มแบบเดิม)
      if (sp && sp.serviceModel && SVC) { SVC.setModel(sp.serviceModel); renderClaim(); }
      if (sp && SV && SV.setSpec) SV.setSpec(sp);
      if (!sp || !Array.isArray(sp.types) || !sp.types.length || !sp.layout || !sp.fields) return;
      spec = sp;
      grid.innerHTML = sp.types.map(function (t) {
        return '<label><input type="radio" name="propertyType" value="' + esc(t.key) + '"' + (t.key === cur ? ' checked' : '') + '>' +
          '<span><i aria-hidden="true">' + esc(t.icon || '') + '</i>' + esc(t.th) + '</span></label>';
      }).join('');
      box.hidden = false;
      render();
      if (onChange) onChange();
    })
    .catch(function () { /* ส่วนนี้ไม่ขึ้น ฟอร์มที่เหลือยังใช้ได้ตามเดิม */ });

  return { value: value, typeTh: typeTh, applyFromLead: applyFromLead, reset: reset, ready: function () { return !!spec; } };
}

// ============================================================================
//  ตัวอย่างประกาศแบบสด — ตัวคุมฝั่ง DOM (ระลอก 2 ข้อ 3)
// ============================================================================
//
// ⚠️ **ตรรกะทั้งหมดอยู่ใน `consignpreview.js` ห้ามตัดสินใจอะไรที่นี่**
//    ว่าอะไรขึ้นได้ อะไรยังขาด ป้ายเป็นสีไหน — กติกาข้อ 4 · 5 · 10 ล็อกไว้ที่ไฟล์นั้น
//    พร้อมเทสต์ · เขียนซ้ำที่นี่เมื่อไหร่ = มีสองที่ให้ลืมแก้ (กับดักเดิมของ repo นี้)
//    ไฟล์นี้ทำแค่ "อ่านค่าจากฟอร์ม → ส่งให้ NJConsignPreview → เขียนลง DOM"
//
// ⚠️ `consignpreview.js` โหลดไม่สำเร็จ = ไม่มีกล่องตัวอย่าง **ไม่ใช่ฟอร์มพัง**
//    กล่องถูกตั้ง hidden ไว้ใน HTML แล้วให้ JS เป็นคนเปิด (กติกาเดียวกับ `#cs-survey`)
function livePreview(getAddr, getAreaPrice, getSurveyOpt) {
  var box = $('cs-preview');
  var P = window.NJConsignPreview;
  if (!box || !P) return null;
  var form = $('consign-form');
  var cardEl = $('cs-pv-card'), todoEl = $('cs-pv-todo');
  if (!form || !cardEl || !todoEl) return null;
  // ⚠️ เทียบ HTML เดิมก่อนเขียนเสมอ — เขียนทับด้วยค่าเดิมคือการลบ node แล้วสร้างใหม่
  //    ซึ่งเป็นครึ่งหนึ่งของกับดักลูป MutationObserver ที่เคยทำให้สองหน้าค้างทั้งแท็บ
  //    (และกล่องนี้ถูกวาดใหม่ทุกครั้งที่ผู้ใช้พิมพ์ตัวอักษรเดียว)
  var lastCard = null, lastTodo = null, timer = 0;

  // รูปแรกที่แนบไว้แล้ว — ตรวจแล้วขึ้นได้จริง · รอตรวจต้องติดป้ายบอกว่ายังไม่ผ่านการตรวจ
  // (กติกาเดียวกับการ์ดไฟล์แนบ: รูปที่ยังไม่ผ่านตรวจไม่มีทางขึ้นหน้าประกาศ)
  function photos() {
    var d = LEAD.data;
    if (!d) return { count: 0, first: null };
    var ok = d.approvedPhotos || [], wait = d.pendingPhotos || [];
    var first = ok[0] ? { url: NJ_API_BASE + ok[0].url, pending: false }
              : (wait[0] ? { url: NJ_API_BASE + wait[0].url, pending: true } : null);
    return { count: ok.length + wait.length, first: first };
  }

  function read() {
    var fd = new FormData(form);
    var a = getAddr();
    var ap = getAreaPrice();
    var detail = String(fd.get('locDetail') || '').trim();
    var ph = photos();
    var d = LEAD.data;
    return {
      type: String(fd.get('type') || 'sell'),
      // ชื่อแปลงประกอบด้วย locationText ตัวเดียวกับที่ส่งขึ้นเซิร์ฟเวอร์ตอนกดบันทึก —
      // ตัวอย่างกับของที่ส่งไปจริงจึงไม่มีทางเป็นคนละข้อความ
      // ประเภททรัพย์นำหน้าเฉพาะเมื่อมีที่ตั้ง/เนื้อที่แล้ว — เลือกประเภทอย่างเดียวยังไม่นับว่าเริ่มกรอกประกาศ
      title: (function () {
        var core = [locationText(a, detail), ap.areaText].filter(Boolean).join(' · ');
        var kind = PT && PT.typeTh ? PT.typeTh() : '';
        return core && kind ? kind + ' · ' + core : core;
      })(),
      province: a.province,
      areaText: ap.areaText, totalWa: ap.totalWa,
      priceUnit: ap.priceUnit, unitPrice: ap.unitPrice, estValue: ap.estValue,
      note: String(fd.get('note') || '').trim(),
      surveyOpt: getSurveyOpt ? getSurveyOpt() : 'undecided',
      saved: !!(LEAD.id && LEAD.token),
      photos: ph.count, photo: ph.first,
      live: !!(d && d.listing && d.listing.live),
      cancelled: !!(d && d.cancelled)
    };
  }

  function paint() {
    var m = P.model(read());
    if (!m.show) {
      if (!box.hidden) box.hidden = true;
      return;
    }
    var card = P.cardHtml(m), todo = P.todoHtml(m);
    if (card !== lastCard) { lastCard = card; cardEl.innerHTML = card; }
    if (todo !== lastTodo) { lastTodo = todo; todoEl.innerHTML = todo; }
    if (box.hidden) box.hidden = false;
  }

  // หน่วงเล็กน้อย — ตัวนี้ถูกเรียกทุกครั้งที่พิมพ์ตัวอักษรเดียวในฟอร์มที่มีหลายสิบช่อง
  function sync() {
    if (timer) clearTimeout(timer);
    timer = setTimeout(function () { timer = 0; paint(); }, 90);
  }
  // ฝากขายแปลงถัดไป / ล้างข้อมูลในเครื่อง — ต้องลืมของเดิมก่อน ไม่งั้นการ์ดค้างของแปลงก่อนหน้า
  function reset() { lastCard = null; lastTodo = null; paint(); }

  form.addEventListener('input', sync);
  form.addEventListener('change', sync);
  paint();
  return { sync: sync, paint: paint, reset: reset };
}

function setupForm() {
  var form = $('consign-form');
  if (!form) return;
  var btn = $('cs-submit');
  var sending = false;

  var addr = NJLandForm.initAddress({
    province: 'cs-province', amphoe: 'cs-amphoe', tambon: 'cs-tambon',
    provinceList: 'cs-province-list', amphoeList: 'cs-amphoe-list', tambonList: 'cs-tambon-list',
    zip: 'cs-zip', note: 'cs-loc-note', pinned: SERVICE_PROVINCES,
    // เปลี่ยนจังหวัด = สถานะบังคับรังวัดอาจเปลี่ยนตาม ต้องวาดกล่องรังวัดใหม่ทันที
    onChange: function () { if (SV) SV.sync(); if (SVC) SVC.sync(); }
  });
  var areaPrice = NJLandForm.initAreaPrice({
    rai: 'cs-rai', ngan: 'cs-ngan', wa: 'cs-wa',
    price: 'cs-price', unitName: 'priceUnit',
    areaOut: 'cs-area-out', priceOut: 'cs-price-out', priceLabel: 'cs-price-label',
    // ฝากเช่า = ราคาในฟอร์มเป็นค่าเช่าต่อเดือน (ป้าย/ตัวอย่างเปลี่ยนตาม · 11 ต.ค. 69)
    dealName: 'type', priceTitle: 'cs-price-title',
    // เปลี่ยนเนื้อที่ = ค่ารังวัดประมาณการ (และค่าตรวจของบริการ) เปลี่ยนตาม
    onChange: function () { if (SV) SV.sync(); if (SVC) SVC.sync(); }
  });
  // ประเภททรัพย์ต้องมาก่อนกล่องรังวัดและตัวอย่างประกาศ (ห้องชุดซ่อนเนื้อที่ดินแล้วค่ารังวัดต้องวาดใหม่)
  PT = setupPropertyType(function () { if (SV) SV.sync(); if (SVC) SVC.sync(); if (PV) PV.sync(); });
  // สร้างหลังสองตัวบน เพราะต้องอ่านค่าจากทั้งคู่ (และทั้งคู่จะเรียก SV.sync กลับมา)
  SV = setupSurvey(
    function () { return addr ? addr.value().province : ''; },
    function () { return areaPrice ? areaPrice.value().totalWa : 0; }
  );
  // กล่องรูปแบบบริการ — สร้างหลัง SV เพราะซ่อน/เปิดกล่องรังวัดของ SV ตามบริการ
  SVC = setupService(
    function () { return addr ? addr.value().province : ''; },
    function () { return areaPrice ? areaPrice.value().totalWa : 0; },
    function () { renderClaim(); },
    function () { return PT ? PT.value().propertyType : ''; }
  );
  // กล่องตัวอย่างประกาศ — ต้องมาหลัง SV เพราะอ่านตัวเลือกรังวัดที่ SV ตัดสิน
  // (เขตบังคับ SV.value() คืน 'yes' เสมอ ตัวอย่างจึงพูดตรงกับสิ่งที่จะถูกบันทึกจริง)
  PV = livePreview(
    function () { return addr ? addr.value() : { province: '', amphoe: '', tambon: '', zip: '' }; },
    function () {
      return areaPrice ? areaPrice.value()
        : { totalWa: 0, areaText: '', priceUnit: 'wa', unitPrice: 0, estValue: 0 };
    },
    function () { return SV ? SV.value() : 'undecided'; }
  );

  // แตะช่องแรก = แสดงว่าเริ่มสนใจจริง ใช้เป็นสัญญาณกลางทางให้ Meta เรียนรู้กลุ่มเป้าหมายเร็วขึ้น
  var startedOnce = false;
  form.addEventListener('focusin', function () {
    if (startedOnce) return;
    startedOnce = true;
    njTrack('ViewContent', { content_name: 'consign_form_start' });
  });

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (sending) return;
    // กันกด Enter ในช่องที่ยังมองเห็น (บริการ/บทบาท) ตอนอยู่หลังด่านสมัคร — พาไปสมัครแทนการส่งใบไม่มีบัญชี
    if (gateOn()) { location.href = gateUrl(''); return; }

    var fd = new FormData(form);
    var a = addr ? addr.value() : { province: '', amphoe: '', tambon: '', zip: '' };
    var ap = areaPrice ? areaPrice.value()
      : { rai: 0, ngan: 0, wa: 0, totalWa: 0, areaText: '', priceUnit: 'wa', unitPrice: 0, estValue: 0 };
    var detail = String(fd.get('locDetail') || '').trim();
    var loc = locationText(a, detail);

    var v = {
      name: String(fd.get('name') || '').trim(),
      phone: String(fd.get('phone') || '').trim(),
      type: String(fd.get('type') || 'sell'),
      // parcelInfo = บรรทัดสรุปที่ทีมขายและหน้าประกาศใช้แสดง (ที่ตั้ง · เนื้อที่)
      parcelInfo: [loc, ap.areaText].filter(Boolean).join(' · '),
      // ส่งค่าที่แยกช่องไว้ไปด้วย เพื่อให้ระบบหลังบ้านเก็บเป็นข้อมูลจริง ไม่ใช่ข้อความก้อนเดียว
      province: a.province, amphoe: a.amphoe, tambon: a.tambon, zip: a.zip,
      locDetail: detail,
      rai: ap.rai, ngan: ap.ngan, wa: ap.wa, totalWa: ap.totalWa,
      priceUnit: ap.priceUnit, unitPrice: ap.unitPrice,
      // ราคารวมที่คำนวณได้ — เซิร์ฟเวอร์คำนวณซ้ำจาก unitPrice × เนื้อที่เสมอ ไม่เชื่อค่านี้อย่างเดียว
      estValue: ap.estValue,
      note: String(fd.get('note') || '').trim(),
      // ตัวเลือกรังวัด + รูปแบบ (ทางการ / ไม่เป็นทางการ) — ไม่มีเขตบังคับแล้ว เซิร์ฟเวอร์เก็บตามที่เลือก
      surveyOpt: SV ? SV.value() : 'undecided',
      surveyMode: SV && SV.mode ? SV.mode() : 'formal',
      surveyOnSaleAgree: SV && SV.agree ? SV.agree() : false,
      // ประเภททรัพย์ + รายละเอียด — เซิร์ฟเวอร์ตรวจกับ spec ของตัวเองซ้ำเสมอ ช่องที่ไม่รู้จักถูกทิ้ง
      propertyType: PT ? PT.value().propertyType : '',
      details: PT ? PT.value().details : {},
      // รูปแบบบริการ + บทบาทผู้ส่ง (กล่องปิด = ไม่ส่ง · ใบตามเงื่อนไขเดิม) — เซิร์ฟเวอร์ตรวจซ้ำเสมอ
      service: SVC ? (SVC.value().service || '') : '',
      submitterRole: SVC ? (SVC.value().submitterRole || '') : '',
      pdpa: !!fd.get('pdpa'),
      website: String(fd.get('website') || ''),        // honeypot — คนจริงมองไม่เห็นช่องนี้
      // ⚠️ ของเดิมยัด query string ดิบเข้าช่องนี้ ซึ่งแปลว่าตั๋วที่ติดมากับลิงก์ (?id=..&t=..)
      //    มีโอกาสไปโผล่ในใบลีด · ตอนนี้อ่านจาก attrib.js ที่สรุปเฉพาะชื่อแหล่ง/สื่อ/แคมเปญ
      ref: (window.NJAttrib && NJAttrib.refText()) || 'consign_page'
    };

    // ฝากแปลงถัดไป = แนบตั๋วของแปลงก่อนหน้าไปด้วย เพื่อบอกเซิร์ฟเวอร์ว่าเป็นเจ้าของคนเดิม
    // ไม่ใช่บอท — เพดานกันบอท 5 ใบ/10 นาทีจะถูกยกให้ (ดู consignThrottled ใน server.js)
    // ไม่มีตั๋วก็ส่งได้ตามปกติ แค่ใช้เพดานของคนแปลกหน้า
    if (!LEAD.id) {
      var last = readTickets()[0];
      if (last) v.prev = { id: last.id, t: last.t };
    }

    var err = validate(v) || (SVC ? SVC.check() : null);
    if (err) { showErr(err.msg, err.field); return; }
    showErr('');

    // ที่มาของลีด — ไม่มีข้อมูลส่วนบุคคลอยู่ในนี้ (ดูคำเตือนหัวไฟล์ attrib.js)
    if (window.NJAttrib) v.attrib = NJAttrib.value();

    var editing = !!(LEAD.id && LEAD.token);
    sending = true;
    btn.disabled = true;
    btn.textContent = editing ? 'กำลังบันทึก...' : 'กำลังส่ง...';

    var req = editing
      ? leadFetch(leadUrl(''), { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(v) })
      : leadFetch(NJ_API_BASE + '/api/public/consign', {
          method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(v)
        });

    req.then(function (res) {
      sending = false;
      btn.disabled = false;
      if (editing) {
        btn.textContent = '💾 บันทึกการแก้ไข';
        setLead(res);
        saveTicket(parcelLabel(res));
        saveOwner(v.name, v.phone);
        var mine = MINE.filter(function (x) { return x.id === LEAD.id; })[0];
        if (mine) mine.data = res;
        renderMine();
        status('cs-up-photo-status', 'ok', '✓ บันทึกข้อมูลที่แก้ไขแล้ว');
        return;
      }
      // ไม่ต้องยิง njTrackInternal('consign_submit') ที่นี่ — ฝั่งเซิร์ฟเวอร์บันทึกให้แล้วตอนสร้างโอกาส
      // (นับที่เดียวเท่านั้น ไม่งั้นตัวเลข conversion ในหน้าสถิติจะเป็นสองเท่าของจริง)
      njTrack('Lead', { content_name: 'consign', content_category: v.type });
      LEAD.id = (res && res.id) || '';
      LEAD.token = (res && res.uploadToken) || '';
      if (!LEAD.id || !LEAD.token) {
        // ไม่ได้ตั๋วกลับมา (เช่นโดน honeypot ตอบ 204) — จบแบบเดิม ไม่เปิดขั้นที่ 2 ให้
        form.hidden = true;
        $('cs-done').hidden = false;
        return;
      }
      saveTicket(res.parcelInfo || v.parcelInfo || '');
      saveOwner(v.name, v.phone);
      // เพิ่มแปลงใหม่เข้ารายการทันที เจ้าของจะได้เห็นว่าตอนนี้ตัวเองมีกี่แปลงในเครื่องนี้
      if (!MINE.some(function (x) { return x.id === LEAD.id; })) {
        MINE.unshift({ id: LEAD.id, t: LEAD.token, label: res.parcelInfo || v.parcelInfo || '', data: null });
      }
      renderMine();
      enterSavedMode();
      refreshLead();
      $('cs-done').scrollIntoView({ behavior: 'smooth', block: 'center' });
    }).catch(function (e) {
      sending = false;
      btn.disabled = false;
      btn.textContent = editing ? '💾 บันทึกการแก้ไข' : 'ส่งข้อมูล — ให้ทีมงานติดต่อกลับ';
      // ระบบตอบว่าต้องมีบัญชีก่อน (หน้าเว็บรุ่นนี้โหลด spec ไม่ทัน/ไม่สำเร็จ) — พาไปสมัครเลย ไม่ทิ้งให้ค้างที่ข้อความ error
      if (!editing && e.code === 'ACCOUNT_REQUIRED') { SELLER_ON = true; ACCOUNT_REQ = true; renderClaim(); location.href = gateUrl(''); return; }
      // ส่งไม่ผ่านไม่ควรจบแค่ข้อความ error — เสนอช่องทางที่ใช้ได้แน่นอนให้ทันที ไม่งั้นลีดหลุด
      showErr((e.message || 'ส่งข้อมูลไม่สำเร็จ') + ' หรือโทรหาเราได้เลยที่ ' + COMPANY_TEL + ' / ' + COMPANY_TEL_ALT);
    });
  });

  // ปุ่ม "ฝากขายแปลงถัดไป" — ปลดตั๋วแล้วเริ่มใบใหม่ (ดู startNewParcel)
  var again = $('cs-again');
  if (again) again.addEventListener('click', function () { startNewParcel(); });

  // เครื่องที่ใช้ร่วมกัน (คอมออฟฟิศ) ต้องมีทางลบร่องรอยของคนก่อนหน้า
  var forget = $('cs-forget');
  if (forget) forget.addEventListener('click', function () {
    if (!window.confirm('ลบรายการแปลงและชื่อ–เบอร์ที่จำไว้ในเครื่องนี้ทั้งหมด?\n\nข้อมูลที่ฝากไว้กับทีมงานไม่ได้ถูกลบ — แต่เครื่องนี้จะเปิดกลับมาแก้เองไม่ได้อีก')) return;
    clearAllTickets();
    MINE = [];
    LEAD.id = ''; LEAD.token = ''; LEAD.data = null;
    startNewParcel();
    var nn = form.querySelector('[name="name"]'); if (nn) nn.value = '';
    var pp = form.querySelector('[name="phone"]'); if (pp) pp.value = '';
    var pd = form.querySelector('[name="pdpa"]'); if (pd) pd.checked = false;
  });

  AP = areaPrice;
  bootConsign();
}

document.getElementById('year').textContent = new Date().getFullYear() + 543;   // ปี พ.ศ.
setupContactLinks();
setupForm();
njTrackInternal('consign_view');
njTrack('ViewContent', { content_name: 'consign_page' });
