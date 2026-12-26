/* บริการเพิ่มเติมจากทีมเอ็นเจและบริษัทพันธมิตร — ตัวกลางที่หน้าแรกและหน้ารายละเอียดแปลงใช้ร่วมกัน
 *
 * ทำไมต้องมีไฟล์นี้: จุดขายของฟีเจอร์นี้คือ "ซื้อที่ดินแล้วเดินต่อได้ทั้งเส้นในที่เดียว"
 * ซึ่งเว็บประกาศทั่วไปไม่มี — แต่จะเป็นจริงได้ต่อเมื่อรายการบริการ **เป็นชุดเดียวกันทุกหน้า**
 * ถ้าแต่ละหน้าเขียนรายการของตัวเอง วันหนึ่งหน้าแรกมี 7 บริการ หน้ารายละเอียดมี 5
 * แล้วสถิติที่นับว่า "คนสนใจบริการไหนมากที่สุด" จะอ่านไม่ได้เลย
 *
 * ⚠️ **คีย์ในรายการนี้ต้องตรงกับ NJ_SERVICES ใน server.js เป๊ะ** — เซิร์ฟเวอร์ทิ้งคีย์ที่ไม่รู้จัก
 * โดยไม่มี error ให้เห็น ติ๊กแล้วส่งไปก็เหมือนไม่ได้ติ๊ก
 *
 * ⚠️ **ห้ามใส่ชื่อบริษัทพันธมิตรที่ยังไม่มีสัญญาจริงเด็ดขาด** (กติกาข้อ 4 และ 9 ของโปรเจกต์)
 * บริการที่ `by:'nj'` = บริษัททำเอง ซึ่งหน้าแรกประกาศไว้อยู่แล้วในแถบ "บริการ" จึงเขียนชื่อได้
 * บริการที่ `by:'partner'` = ยังไม่มีรายชื่อ ต้องเขียนว่า "ทีมงานจัดหาบริษัทพันธมิตรให้"
 * มีสัญญาเมื่อไหร่ ให้เติมชื่อลง PARTNERS ข้างล่างที่เดียว แล้วทุกหน้าขึ้นชื่อจริงพร้อมกัน
 */
(function () {
  'use strict';

  var LIST = [
    { key: 'survey',      by: 'nj',      icon: '📐', th: 'รังวัดสอบเขต / แบ่งแยกโฉนด',
      desc: 'ยืนยันแนวเขตและเนื้อที่จริงก่อนโอน หรือแบ่งแปลงตามที่ตกลงกันไว้' },
    { key: 'title',       by: 'nj',      icon: '🔎', th: 'ตรวจกรรมสิทธิ์และภาระผูกพัน',
      desc: 'ตรวจสารบบที่ดินว่าติดจำนอง อายัด ภาระจำยอม หรือคดีความอะไรอยู่หรือไม่' },
    { key: 'transfer',    by: 'nj',      icon: '📋', th: 'ดูแลขั้นตอนการโอนซื้อขายที่ดิน',
      desc: 'เตรียมเอกสาร นัดวันโอน คำนวณค่าธรรมเนียมและภาษี และไปสำนักงานที่ดินด้วยกัน' },
    { key: 'subdivision', by: 'nj',      icon: '🗺️', th: 'ยื่นขออนุญาตจัดสรรที่ดิน',
      desc: 'สำหรับแปลงใหญ่ที่ตั้งใจแบ่งขายต่อ — วางผัง ยื่นเรื่อง และตามเรื่องให้' },
    { key: 'permit',      by: 'partner', icon: '🏗️', th: 'ขออนุญาตก่อสร้าง',
      desc: 'ยื่นขอใบอนุญาตก่อสร้างกับหน่วยงานท้องถิ่น พร้อมเอกสารและแบบที่ต้องใช้' },
    { key: 'design',      by: 'partner', icon: '✏️', th: 'ออกแบบ / เขียนแบบบ้านและอาคาร',
      desc: 'ออกแบบบ้านหรืออาคารบนแปลงที่ซื้อ พร้อมแบบที่ใช้ยื่นขออนุญาตได้' },
    { key: 'build',       by: 'partner', icon: '🧱', th: 'บริษัทรับเหมาก่อสร้าง',
      desc: 'ผู้รับเหมาที่รับงานต่อจากแบบ พร้อมสัญญาและงวดงานที่ตรวจสอบได้' },
    { key: 'fill',        by: 'partner', icon: '🚜', th: 'ถมดิน / ปรับระดับที่ดิน',
      desc: 'ถมดินและปรับระดับแปลงให้พร้อมก่อสร้าง พร้อมใบเสนอราคาที่แจกแจงปริมาณดิน' },
    // ---- ห้องชุด (รอบคอนโด 3) — แสดงเฉพาะแผง "ให้ NJ ตรวจห้องชุดนี้" ในหน้าประกาศคอนโด (only: 'condo') ----
    // ⚠️ ฟอร์มหน้าแรก/ฟอร์มสนใจแปลงไม่ขึ้นสองรายการนี้ (checklistHtml กรองด้วย opt.only) · ไม่มีราคา — ขอใบเสนอราคาเป็นรายกรณี
    { key: 'condotitle',  by: 'nj',      icon: '🏢', only: 'condo', th: 'ตรวจเอกสารห้องชุด (อ.ช.2)',
      desc: 'ตรวจเอกสารห้องชุดเทียบกับทะเบียน — ภาระผูกพัน หนี้ค่าส่วนกลาง และความตรงกันของข้อมูลในเอกสาร' },
    { key: 'condoarea',   by: 'nj',      icon: '📏', only: 'condo', th: 'ตรวจสอบและวัดพื้นที่ห้องชุดเทียบ อ.ช.2',
      desc: 'ทีมงานไปวัดพื้นที่ห้องจริงแล้วเทียบกับพื้นที่ที่ระบุใน อ.ช.2' }
  ];

  // ทะเบียนบริษัทพันธมิตรรายบริการ — **ตั้งใจปล่อยว่างไว้จนกว่าจะมีสัญญาจริง**
  // รูปแบบ: { permit: { name: 'ชื่อบริษัทตามหนังสือรับรอง', note: 'คำอธิบายสั้นๆ' } }
  // เติมที่นี่ที่เดียว ทุกหน้าจะขึ้นชื่อจริงพร้อมกันโดยไม่ต้องแก้ HTML
  var PARTNERS = {};

  var NJ_LABEL = 'ทีมเอ็นเจ กรุ๊ป';
  var PARTNER_FALLBACK = 'ทีมงานจัดหาบริษัทพันธมิตรให้';

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function providerOf(s) {
    if (s.by === 'nj') return { name: NJ_LABEL, real: true };
    var p = PARTNERS[s.key];
    return p && p.name ? { name: p.name, real: true } : { name: PARTNER_FALLBACK, real: false };
  }
  function thOf(key) {
    var s = LIST.filter(function (x) { return x.key === key; })[0];
    return s ? s.th : '';
  }

  // ---------- รายการติ๊กเลือก ----------
  // ใช้ทั้งบนหน้าแรก (แบบการ์ดอธิบายยาว) และในฟอร์มสนใจแปลง (แบบบรรทัดสั้น)
  function checklistHtml(opt) {
    opt = opt || {};
    var compact = !!opt.compact;
    var name = opt.name || 'njsv';
    // only — แผงเฉพาะประเภททรัพย์ (เช่น 'condo') เห็นเฉพาะบริการของประเภทนั้น · ฟอร์มทั่วไป (ไม่ส่ง only) ไม่เห็นบริการที่ติด only
    var svcs = LIST.filter(function (s) { return opt.keys ? opt.keys.indexOf(s.key) >= 0 : (opt.only ? s.only === opt.only : !s.only); });
    // opt.keys — แผงขอให้ตรวจทรัพย์ที่ไม่ใช่ห้องชุด เลือกเฉพาะคีย์ที่ระบบรู้จักอยู่แล้ว (ลำดับตาม LIST ไม่ใช่ตามที่ส่งมา)
    return '<div class="njsv-list' + (compact ? ' njsv-compact' : '') + '">' +
      svcs.map(function (s) {
        var pv = providerOf(s);
        return '<label class="njsv-item">' +
          '<input type="checkbox" name="' + esc(name) + '" value="' + esc(s.key) + '">' +
          '<span class="njsv-body">' +
            '<b class="njsv-name">' + (compact ? '' : '<i class="njsv-icon" aria-hidden="true">' + s.icon + '</i>') + esc(s.th) + '</b>' +
            (compact ? '' : '<i class="njsv-desc">' + esc(s.desc) + '</i>') +
            // ป้ายผู้ให้บริการ — บอกตรงๆ ว่าอันไหนเราทำเอง อันไหนต้องหาพันธมิตรมาให้
            // ผู้ซื้อมีสิทธิ์รู้ว่ากำลังจะได้คุยกับใคร และเราต้องไม่ทำให้เข้าใจว่าเราทำเองทั้งหมด
            '<em class="njsv-by ' + (s.by === 'nj' ? 'own' : 'partner') + '"' + (s.by === 'nj' ? '' : ' data-njsv-by="' + esc(s.key) + '"') + '>' + esc(pv.name) + '</em>' +
          '</span>' +
        '</label>';
      }).join('') +
    '</div>';
  }

  // ---------- ฟอร์มส่งความสนใจ ----------
  // opt.listingId — ใส่มาจากหน้ารายละเอียดแปลง (รหัสทรัพย์) · หน้าแรกไม่ส่งมา
  // opt.compact   — แบบบรรทัดสั้น สำหรับพื้นที่แคบ
  function formHtml(opt) {
    opt = opt || {};
    var id = opt.listingId || '';
    // รหัสทรัพย์: มาจากหน้าแปลง = ล็อกไว้อ่านอย่างเดียว (กันพิมพ์ผิดจนแอดมินตรวจไม่เจอ)
    //             ไม่ได้มาจากหน้าแปลง = ให้กรอกเองได้ เผื่อคนจดรหัสมาจากที่อื่น
    var codeField = id
      ? '<div class="njsv-code locked">' +
          '<span class="njsv-code-label">รหัสทรัพย์ที่คุณกำลังดู</span>' +
          '<b class="njsv-code-val">' + esc(id) + '</b>' +
          '<input type="hidden" data-njsv="listingId" value="' + esc(id) + '">' +
          '<span class="njsv-code-note">แจ้งรหัสนี้ทุกครั้งที่ติดต่อ ทีมงานจะได้เปิดแปลงที่ถูกใบและแจ้งเจ้าของที่ดินให้ทันที</span>' +
        '</div>'
      : '<label class="njsv-field">' +
          '<span>รหัสทรัพย์ที่สนใจ <i>(ถ้ามี)</i></span>' +
          '<input type="text" data-njsv="listingId" placeholder="เช่น OP-023" autocomplete="off" inputmode="text">' +
          '<i class="njsv-hint">รหัสอยู่บนหน้าประกาศของแต่ละแปลง — ยังไม่มีแปลงในใจก็เว้นว่างไว้ได้</i>' +
        '</label>';

    // opt.brief — แบบกระชับสำหรับแถบข้างของหน้าแปลง (2026-09-27 · ตามแบบเว็บอสังหาฯ ที่เจ้าของส่งมา)
    //   ชื่อ/เบอร์ขึ้นก่อน · ปุ่มเหตุผลแตะเดียว · รายการบริการพับไว้ใน <details> (ไม่บังคับอยู่แล้ว)
    // ⚠️ **ใช้ท่อส่งเดียวกับแบบเต็มทุกอย่าง** (submit · honeypot · ยินยอม · พันธมิตร) — ต่างกันแค่ลำดับบนจอ
    //    ห้ามแยกเป็นฟอร์มใหม่ที่ยิงไปอีกเส้นทาง ไม่งั้นลีดจากหน้าแปลงจะนับคนละที่กับหน้าแรก
    if (opt.condo) return condoFormHtml(opt, id);
    if (opt.inspect) return inspectFormHtml(opt, id);
    if (opt.brief) return briefHtml(opt, id);
    // opt.wide — วางเต็มความกว้าง (หน้าแรก): รายการบริการกาง 3 คอลัมน์ ส่วนช่องกรอกยุบเป็นการ์ดกลางหน้า
    // ไม่ทำแบบนี้แล้วช่อง "ชื่อ/เบอร์" จะยืดเป็น 1,280px ซึ่งกรอกยากและดูเหมือนหน้าเว็บพัง
    return '<form class="njsv-form' + (opt.wide ? ' njsv-wide' : '') + '" novalidate data-njform>' +
      codeField +
      '<div class="njsv-fieldset">' +
        '<span class="njsv-legend">บริการที่อยากให้ดูแลต่อ <i>(เลือกได้หลายข้อ)</i></span>' +
        checklistHtml({ compact: !!opt.compact }) +
      '</div>' +
      // แผงบริษัทพันธมิตร — โผล่เมื่อติ๊กบริการของพันธมิตร และระบบมีพันธมิตรที่ขึ้นเว็บได้ (ดู loadDir)
      '<div class="njsv-pps" data-njsv-pps hidden></div>' +
      '<div class="njsv-contact">' +
        '<div class="njsv-row2">' +
          '<label class="njsv-field"><span>ชื่อผู้ติดต่อ</span>' +
            '<input type="text" data-njsv="name" autocomplete="name" enterkeyhint="next"></label>' +
          '<label class="njsv-field"><span>เบอร์โทร</span>' +
            '<input type="tel" data-njsv="phone" autocomplete="tel" inputmode="tel" enterkeyhint="done"></label>' +
        '</div>' +
        '<label class="njsv-field"><span>ข้อความถึงทีมงาน <i>(ไม่บังคับ)</i></span>' +
          '<textarea data-njsv="note" rows="2" placeholder="เช่น อยากนัดดูที่เสาร์นี้ / อยากได้ราคารวมค่าโอน"></textarea></label>' +
        // honeypot — ชุดเดียวกับฟอร์มอื่นในเว็บ คนจริงมองไม่เห็นช่องนี้
        '<input type="text" data-njsv="website" class="njsv-hp" tabindex="-1" autocomplete="off" aria-hidden="true">' +
        '<div class="njsv-msg" data-njsv-msg role="alert" hidden></div>' +
        '<button type="submit" class="njsv-submit">ส่งเรื่องให้ทีมงานติดต่อกลับ</button>' +
        '<p class="njsv-pdpa">กดส่ง = ยินยอมให้ บริษัท เอ็นเจ แอนด์ คอนซัลติ้ง จำกัด ใช้ข้อมูลนี้ติดต่อกลับเรื่องที่ดินและบริการที่เลือกเท่านั้น</p>' +
      '</div>' +
    '</form>';
  }

  // ---------- แผง "ให้ NJ ตรวจสอบทรัพย์นี้" ของทรัพย์ทุกประเภทที่ไม่ใช่ห้องชุด (นโยบายลงฟรี ขั้น ③ ข · 10 ต.ค. 69) ----------
  // ใช้คีย์บริการเดิมที่ระบบรู้จักแล้ว (title · survey) ไม่เพิ่มคีย์ใหม่ — ท่อส่งเดียวกับแผงห้องชุดทุกอย่าง
  // ⚠️ รังวัดเป็นทางเลือกล้วน (ติ๊กเฉพาะที่ต้องการ) · ไม่บังคับ ไม่ติ๊กไว้ให้
  // ⛔ ไม่มีตัวเลขราคา/ ฿ ในแผงนี้เด็ดขาด — ค่าบริการติดต่อเพื่อขอใบเสนอราคา · เทสต์ล็อก
  // ⛔ ติ๊ก = ขอให้ตรวจ ยังไม่ใช่การว่าจ้างและยังไม่ใช่ผลตรวจ
  var INSPECT_KEYS = ['title', 'survey'];
  function inspectFormHtml(opt, id) {
    return '<form class="njsv-form ld-cc-form" novalidate data-njform>' +
      (id ? '<input type="hidden" data-njsv="listingId" value="' + esc(id) + '">' : '') +
      '<div class="njsv-fieldset">' +
        '<span class="njsv-legend">เลือกสิ่งที่อยากให้ทีมงานตรวจ <i>(ติ๊กเฉพาะที่ต้องการ · การรังวัดไม่บังคับ)</i></span>' +
        checklistHtml({ keys: INSPECT_KEYS, name: 'njsv-inspect' }) +
      '</div>' +
      '<p class="ld-cc-price"><b>ค่าบริการ:</b> ติดต่อเพื่อขอใบเสนอราคา — ทีมงานแจ้งราคาให้ก่อนเริ่มงานทุกครั้ง</p>' +
      '<div class="njsv-contact">' +
        '<label class="njsv-field"><span>ชื่อผู้ติดต่อ</span>' +
          '<input type="text" data-njsv="name" autocomplete="name" enterkeyhint="next" placeholder="ระบุชื่อ"></label>' +
        '<label class="njsv-field"><span>เบอร์โทร</span>' +
          '<input type="tel" data-njsv="phone" autocomplete="tel" inputmode="tel" enterkeyhint="done" placeholder="ระบุเบอร์โทร"></label>' +
        '<label class="njsv-field"><span>ข้อความถึงทีมงาน <i>(ไม่บังคับ)</i></span>' +
          '<textarea data-njsv="note" rows="2" placeholder="เช่น อยากให้ตรวจก่อนวางมัดจำ"></textarea></label>' +
        '<input type="text" data-njsv="website" class="njsv-hp" tabindex="-1" autocomplete="off" aria-hidden="true">' +
        '<div class="njsv-msg" data-njsv-msg role="alert" hidden></div>' +
        '<button type="submit" class="njsv-submit">ขอใบเสนอราคาการตรวจทรัพย์นี้</button>' +
        '<p class="njsv-pdpa">กดส่ง = ยินยอมให้ บริษัท เอ็นเจ แอนด์ คอนซัลติ้ง จำกัด ใช้ข้อมูลนี้ติดต่อกลับเรื่องที่ขอเท่านั้น</p>' +
      '</div>' +
    '</form>';
  }

  // ---------- แผง "ให้ NJ ตรวจสอบห้องชุดนี้" (รอบคอนโด 3) ----------
  // ⚠️ ใช้ท่อส่งเดียวกับฟอร์มอื่น (mount → POST /api/public/inquiry) · ลีดไปที่ทีมงานเสมอ — ไม่ส่ง shareWithOwner
  //    (ผู้ซื้อขอให้ทีมเราตรวจ ไม่ใช่ขอติดต่อเจ้าของ)
  // ⛔ ไม่มีตัวเลขราคา/ ฿ ในแผงนี้เด็ดขาด — ราคาเสนอรายกรณี (คำสั่งเจ้าของ 10 ต.ค. 69) · เทสต์ล็อก
  // ⛔ ติ๊ก = ขอให้ตรวจ ยังไม่ใช่การว่าจ้าง และยังไม่ใช่ผลตรวจ — ผลตรวจจริงขึ้นในหัวข้อ "ผลตรวจเฉพาะห้องชุด" ของหน้านี้เมื่อทีมตรวจแล้วเท่านั้น
  function condoFormHtml(opt, id) {
    return '<form class="njsv-form ld-cc-form" novalidate data-njform>' +
      (id ? '<input type="hidden" data-njsv="listingId" value="' + esc(id) + '">' : '') +
      '<div class="njsv-fieldset">' +
        '<span class="njsv-legend">เลือกสิ่งที่อยากให้ทีมงานตรวจ <i>(ติ๊กได้ทั้งสองอย่าง)</i></span>' +
        checklistHtml({ only: 'condo', name: 'njsv-condo' }) +
      '</div>' +
      '<p class="ld-cc-price"><b>ค่าบริการ:</b> ติดต่อเพื่อขอใบเสนอราคา — ทีมงานแจ้งราคาให้ก่อนเริ่มงานทุกครั้ง</p>' +
      '<div class="njsv-contact">' +
        '<label class="njsv-field"><span>ชื่อผู้ติดต่อ</span>' +
          '<input type="text" data-njsv="name" autocomplete="name" enterkeyhint="next" placeholder="ระบุชื่อ"></label>' +
        '<label class="njsv-field"><span>เบอร์โทร</span>' +
          '<input type="tel" data-njsv="phone" autocomplete="tel" inputmode="tel" enterkeyhint="done" placeholder="ระบุเบอร์โทร"></label>' +
        '<label class="njsv-field"><span>ข้อความถึงทีมงาน <i>(ไม่บังคับ)</i></span>' +
          '<textarea data-njsv="note" rows="2" placeholder="เช่น อยากให้ตรวจก่อนวางมัดจำ"></textarea></label>' +
        '<input type="text" data-njsv="website" class="njsv-hp" tabindex="-1" autocomplete="off" aria-hidden="true">' +
        '<div class="njsv-msg" data-njsv-msg role="alert" hidden></div>' +
        '<button type="submit" class="njsv-submit">ขอใบเสนอราคาการตรวจห้องชุดนี้</button>' +
        '<p class="njsv-pdpa">กดส่ง = ยินยอมให้ บริษัท เอ็นเจ แอนด์ คอนซัลติ้ง จำกัด ใช้ข้อมูลนี้ติดต่อกลับเรื่องห้องชุดและบริการที่เลือกเท่านั้น</p>' +
      '</div>' +
    '</form>';
  }

  // เหตุผลที่ผู้ซื้อทักเข้ามาบ่อยที่สุด — แตะแล้วต่อหน้าข้อความถึงทีมงาน (ช่อง note เดิม ไม่มีช่องใหม่ที่เซิร์ฟเวอร์)
  // ⚠️ เป็น <button aria-pressed> ไม่ใช่ checkbox โดยตั้งใจ — ตัวส่งเก็บ checkbox ที่ติ๊กทุกตัวเป็น "บริการ"
  //    ถ้าเป็น checkbox เหตุผลจะถูกส่งไปเป็นคีย์บริการที่เซิร์ฟเวอร์ไม่รู้จักแล้วหายเงียบ
  var WHY = ['นัดดูสถานที่จริง', 'ขอรูป/ข้อมูลเพิ่มเติม', 'สอบถามราคาต่อรองได้ไหม', 'ปรึกษาเรื่องสินเชื่อ'];
  function briefHtml(opt, id) {
    return '<form class="njsv-form njsv-brief" novalidate data-njform>' +
      (id ? '<input type="hidden" data-njsv="listingId" value="' + esc(id) + '">' : '') +
      '<div class="njsv-contact">' +
        '<label class="njsv-field"><span>ชื่อผู้ติดต่อ</span>' +
          '<input type="text" data-njsv="name" autocomplete="name" enterkeyhint="next" placeholder="ระบุชื่อ"></label>' +
        '<label class="njsv-field"><span>เบอร์โทร</span>' +
          '<input type="tel" data-njsv="phone" autocomplete="tel" inputmode="tel" enterkeyhint="done" placeholder="ระบุเบอร์โทร"></label>' +
        '<div class="njsv-why" role="group" aria-label="เรื่องที่อยากสอบถาม (เลือกได้หลายข้อ)">' +
          // ประกาศเช่า: ไม่มีชิป "ปรึกษาเรื่องสินเชื่อ" (สินเชื่อเป็นเรื่องของการซื้อ · 11 ต.ค. 69)
          WHY.filter(function (w) { return !(opt && opt.rent && w === 'ปรึกษาเรื่องสินเชื่อ'); }).map(function (w) {
            return '<button type="button" class="njsv-why-b" data-njsv-why="' + esc(w) + '" aria-pressed="false">' + esc(w) + '</button>';
          }).join('') +
        '</div>' +
        '<label class="njsv-field"><span>ข้อความถึงทีมงาน <i>(ไม่บังคับ)</i></span>' +
          '<textarea data-njsv="note" rows="2" placeholder="เช่น สะดวกดูที่วันเสาร์นี้ช่วงเช้า"></textarea></label>' +
        '<div data-njsv-visit hidden></div>' +
        '<details class="njsv-more">' +
          '<summary>ซื้อแล้วอยากให้ทีมดูแลต่อ? <i>(ไม่บังคับ)</i></summary>' +
          '<div class="njsv-fieldset">' + checklistHtml({ compact: true }) + '</div>' +
          '<div class="njsv-pps" data-njsv-pps hidden></div>' +
        '</details>' +
        '<input type="text" data-njsv="website" class="njsv-hp" tabindex="-1" autocomplete="off" aria-hidden="true">' +
        '<div class="njsv-msg" data-njsv-msg role="alert" hidden></div>' +
        '<button type="submit" class="njsv-submit">ให้ทีมงานติดต่อกลับ</button>' +
        '<p class="njsv-pdpa">กดส่ง = ยินยอมให้ บริษัท เอ็นเจ แอนด์ คอนซัลติ้ง จำกัด ใช้ข้อมูลนี้ติดต่อกลับเรื่องที่ดินและบริการที่เลือกเท่านั้น</p>' +
      '</div>' +
    '</form>';
  }

  // ---------- วันเวลาที่อยากเข้าชม (26 ธ.ค. 69 · คู่กับ lib/visitreq.js ของระบบ) ----------
  // ⛔ เป็น "คำขอ" จนกว่าทีมยืนยัน — ห้ามใช้ถ้อยคำที่อ่านแล้วเข้าใจว่านัดสำเร็จ
  // ⚠️ ช่วงวันและรายการเวลามาจาก GET /api/public/visit-options เท่านั้น ห้ามเก็บสำเนากฎไว้ที่นี่
  //    ปิดสวิตช์ / โหลดไม่ได้ = ไม่มีช่องนี้ ฟอร์มทำงานแบบเดิมทุกอย่าง
  function visitHtml(o) {
    return '<fieldset class="njsv-visit"><legend>วันเวลาที่อยากเข้าชม <i>(ไม่บังคับ)</i></legend><div class="njsv-visit-row">' +
      '<label class="njsv-field"><span>วันที่</span><input type="date" data-njsv="visitDate" min="' + esc(o.min) + '" max="' + esc(o.max) + '"></label>' +
      '<label class="njsv-field"><span>เวลา</span><select data-njsv="visitTime"><option value="">เลือกเวลา</option>' +
        o.times.map(function (t) { return '<option value="' + esc(t) + '">' + esc(t) + ' น.</option>'; }).join('') + '</select></label></div>' +
      '<p class="njsv-hint">เป็นคำขอ ยังไม่ใช่นัดหมาย ทีมงานจะติดต่อเพื่อยืนยันหรือเสนอเวลาใหม่</p></fieldset>';
  }
  // วันเวลาที่กรอก → null (ไม่ได้กรอก) · {value} · {sel, text} (ให้แก้ก่อนส่ง) · now = มิลลิวินาที
  function visitCheck(o, date, time, now) {
    if (!date && !time) return null;
    if (!date) return { sel: '[data-njsv="visitDate"]', text: 'เลือกวันที่อยากเข้าชม หรือเว้นว่างทั้งวันและเวลา' };
    if (!time) return { sel: '[data-njsv="visitTime"]', text: 'เลือกเวลาที่อยากเข้าชม หรือเว้นว่างทั้งวันและเวลา' };
    if (date < o.min || Date.parse(date + 'T' + time + ':00+07:00') <= now) return { sel: '[data-njsv="visitDate"]', text: 'วันเวลาที่เลือกผ่านไปแล้ว เลือกวันหรือเวลาอื่น' };
    if (date > o.max) return { sel: '[data-njsv="visitDate"]', text: 'เลือกวันที่ไม่เกิน ' + visitDay(o.max) };
    return { value: { date: date, time: time } };
  }
  function visitDay(iso) {
    var p = String(iso).split('-');
    return Number(p[2]) + ' ' + ['ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.', 'พ.ค.', 'มิ.ย.', 'ก.ค.', 'ส.ค.', 'ก.ย.', 'ต.ค.', 'พ.ย.', 'ธ.ค.'][Number(p[1]) - 1] + ' ' + (Number(p[0]) + 543);
  }
  // หลังส่งสำเร็จ — sent = ส่งวันเวลาไปไหม · v = คำตอบของเซิร์ฟเวอร์ (ระบบรุ่นเก่าไม่มีช่องนี้ = ถือว่าไม่ได้บันทึก)
  function visitDone(sent, v) {
    if (!sent) return '';
    return '<span class="njsv-visit-done">' + (v && v.ok
      ? 'รับคำขอเข้าชมวันที่ <b>' + esc(visitDay(v.date)) + ' เวลา ' + esc(v.time) + ' น.</b> แล้ว — ยังไม่ใช่นัดหมาย ทีมงานจะติดต่อเพื่อยืนยันหรือเสนอเวลาใหม่'
      : 'วันเวลาที่อยากเข้าชมยังไม่ถูกบันทึก — ทีมงานจะสอบถามอีกครั้งตอนติดต่อกลับ') + '</span>';
  }

  // ---------- ทำเนียบบริษัทพันธมิตร (เจ้าของกิจการอนุมัติ 25 ก.ย. 2569) ----------
  // ⚠️ รายชื่อบริษัทมาจาก GET /api/public/partners เท่านั้น — เซิร์ฟเวอร์ส่งเฉพาะรายที่ยินยอมเป็นลายลักษณ์อักษร
  //    และผ่านเกณฑ์รับงาน · **ห้ามพิมพ์ชื่อบริษัทไว้ในไฟล์นี้** (PARTNERS ข้างบนยังว่างโดยตั้งใจ)
  // ⚠️ ไม่มีเบอร์โทรพันธมิตรบนเว็บโดยตั้งใจ — ลูกค้าติดต่อผ่านทีมงานและได้รหัสอ้างอิงจากเซิร์ฟเวอร์
  // ⚠️ โหลดไม่ได้ / สวิตช์ปิด (404) = เงียบ แล้วฟอร์มทำงานแบบเดิมทุกอย่าง (ป้าย "ทีมงานจัดหาบริษัทพันธมิตรให้")
  var dirCache = {};
  function loadDir(base, province, cb) {
    var key = province || '';
    var c = dirCache[key];
    if (c && c.data) { cb(c.data); return; }
    if (c) { c.cbs.push(cb); return; }
    c = dirCache[key] = { data: null, cbs: [cb] };
    fetch(base + '/api/public/partners' + (province ? '?province=' + encodeURIComponent(province) : ''))
      .then(function (r) { if (!r.ok) throw new Error('off'); return r.json(); })
      .then(function (d) { c.data = d; c.cbs.forEach(function (f) { f(d); }); c.cbs = []; })
      .catch(function () { c.data = { partners: [], off: true }; c.cbs.forEach(function (f) { f(c.data); }); c.cbs = []; });
  }
  function dirFor(d, svc) {
    return ((d && d.partners) || []).filter(function (p) { return (p.services || []).indexOf(svc) >= 0; });
  }
  function safeLink(u) { return /^https?:\/\//i.test(String(u || '')) ? String(u) : ''; }
  function ppCard(p, svc, picked) {
    var links = [['website', 'เว็บไซต์'], ['facebook', 'เพจ Facebook'], ['portfolio', 'ดูผลงาน']].map(function (x) {
      var u = safeLink((p.links || {})[x[0]]);
      return u ? '<a href="' + esc(u) + '" target="_blank" rel="noopener noreferrer nofollow">' + x[1] + '</a>' : '';
    }).join('');
    var facts = [
      ['งานผ่านที่ดินชัวร์', p.jobs ? p.jobs + ' งาน' : 'ยังไม่มี'],
      ['คะแนนลูกค้า', p.rating ? (p.rating.average + ' / 5 (' + p.rating.count + ' รีวิว)') : 'ยังไม่มีรีวิว'],
      ['ราคาเริ่มต้น', p.startPrice || ''],
      ['ระยะเวลา', p.leadTime || ''],
      ['พื้นที่รับงาน', p.allProvinces ? 'ทุกจังหวัด' : (p.provinces || []).join(' · ')]
    ].filter(function (x) { return x[1]; }).map(function (x) { return '<dt>' + esc(x[0]) + '</dt><dd>' + esc(x[1]) + '</dd>'; }).join('');
    return '<div class="njsv-pc' + (picked ? ' sel' : '') + '">' +
      '<div class="njsv-pc-top"><span class="njsv-logo" aria-hidden="true">' + esc(String(p.name || '?').charAt(0)) + '</span>' +
        '<span class="njsv-pc-name">' + esc(p.name) + '<small>' + esc(p.kindTh || '') + '</small></span></div>' +
      (p.isNew ? '<span class="njsv-chip warn">พันธมิตรใหม่</span>' : '<span class="njsv-chip ok">ผ่านการตรวจเอกสารโดยทีมงาน</span>') +
      (p.tagline ? '<p class="njsv-pc-tag">' + esc(p.tagline) + '</p>' : '') +
      '<dl class="njsv-facts">' + facts + '</dl>' +
      (links ? '<div class="njsv-links">' + links + '</div>' : '') +
      '<button type="button" class="njsv-choose" data-njsv-pick="' + esc(svc) + '" data-id="' + esc(p.partnerId) + '">' +
        (picked ? '✓ เลือกบริษัทนี้แล้ว' : 'ขอใบเสนอราคาจากบริษัทนี้') + '</button>' +
    '</div>';
  }
  function ppBlock(svc, list, pref, disclosure, province) {
    var mode = pref.mode || 'team';
    return '<div class="njsv-pp">' +
      '<div class="njsv-pp-h"><b>' + esc(thOf(svc)) + ' · บริษัทพันธมิตร' + (province ? 'ใน' + esc(province) : '') + '</b><span>' + list.length + ' ราย · ตรวจเอกสารโดยทีมงานที่ดินชัวร์</span></div>' +
      '<label class="njsv-opt"><input type="radio" name="njsv-m-' + esc(svc) + '" value="team" data-njsv-mode="' + esc(svc) + '"' + (mode === 'team' ? ' checked' : '') + '>' +
        '<span><b>ให้ทีมงานเลือกบริษัทที่เหมาะกับแปลงนี้</b> <i class="njsv-rec">แนะนำ</i><small>ทีมงานส่งข้อมูลแปลงให้ 1–3 บริษัท แล้วรวมใบเสนอราคามาให้เทียบ</small></span></label>' +
      '<label class="njsv-opt"><input type="radio" name="njsv-m-' + esc(svc) + '" value="pick" data-njsv-mode="' + esc(svc) + '"' + (mode === 'pick' ? ' checked' : '') + '>' +
        '<span><b>ฉันขอเลือกบริษัทเอง</b><small>ดูข้อมูลแต่ละบริษัทด้านล่าง แล้วกดขอใบเสนอราคา</small></span></label>' +
      (mode === 'pick' ? '<div class="njsv-cards">' + list.map(function (p) { return ppCard(p, svc, pref.partnerId === p.partnerId); }).join('') + '</div>' : '') +
      '<p class="njsv-disclose"><b>เปิดเผยให้ทราบ:</b> ' + esc(disclosure || '') + '</p>' +
    '</div>';
  }

  // ---------- ผูกฟอร์มเข้ากับ API ----------
  function mount(host, opt) {
    if (!host) return null;
    opt = opt || {};
    host.innerHTML = formHtml(opt);
    // ⚠️ ฟอร์มนี้ถูกวาดหลัง DOMContentLoaded ตัวติดตั้งอัตโนมัติของ njform.js จึงไม่เห็น
    //    ต้องเรียกเองที่นี่ ไม่งั้นช่องเบอร์โทรไม่ถูกจัดรูปขณะพิมพ์
    if (window.NJForm) NJForm.attach(host.querySelector('form'));
    var form = host.querySelector('.njsv-form');
    var msg = host.querySelector('[data-njsv-msg]');
    var btn = host.querySelector('.njsv-submit');
    var sending = false;
    var base = window.NJ_API_BASE || 'https://app.njteedinsure.com';

    function get(k) {
      var el = form.querySelector('[data-njsv="' + k + '"]');
      return el ? String(el.value || '').trim() : '';
    }

    // ทำเนียบพันธมิตร — ผูกกับฟอร์มนี้ · prefs = ตัวเลือกของผู้ซื้อต่อบริการ
    var dir = null, prefs = {}, ppsHost = form.querySelector('[data-njsv-pps]');
    var province = opt.province || '';
    function checkedSvc() {
      return Array.prototype.map.call(form.querySelectorAll('input[type="checkbox"]:checked'), function (c) { return c.value; });
    }
    function renderPps() {
      if (!ppsHost || !dir || dir.off) return;
      var html = checkedSvc().map(function (svc) {
        var list = dirFor(dir, svc);
        if (!list.length) return '';
        if (!prefs[svc]) prefs[svc] = { mode: 'team', partnerId: '' };
        return ppBlock(svc, list, prefs[svc], dir.disclosure, province);
      }).join('');
      ppsHost.innerHTML = html;
      ppsHost.hidden = !html;
    }
    loadDir(base, province, function (d) {
      dir = d;
      if (d.off) return;
      // ป้ายบนบริการของพันธมิตร: บอกจำนวนบริษัทจริง แทนข้อความ "ทีมงานจัดหาบริษัทพันธมิตรให้"
      Array.prototype.forEach.call(form.querySelectorAll('[data-njsv-by]'), function (el) {
        var n = dirFor(d, el.getAttribute('data-njsv-by')).length;
        if (n) el.textContent = 'พันธมิตร ' + n + ' ราย' + (province ? ' ใน' + province : '') + ' · ติ๊กเพื่อดูบริษัท';
      });
      renderPps();
    });
    var visitOpt = null, visitHost = form.querySelector('[data-njsv-visit]');
    if (visitHost) {
      fetch(base + '/api/public/visit-options').then(function (r) { return r.ok ? r.json() : null; }).then(function (o) {
        if (!o || !o.on || !o.min || !o.max || !Array.isArray(o.times) || !o.times.length) return;
        visitHost.innerHTML = visitHtml(o);
        visitHost.hidden = false;
        visitOpt = o;
      }).catch(function () {});
    }
    form.addEventListener('change', function (e) {
      var t = e.target;
      if (t && t.type === 'checkbox') { renderPps(); return; }
      var m = t && t.getAttribute && t.getAttribute('data-njsv-mode');
      if (m) {
        prefs[m] = { mode: t.value, partnerId: t.value === 'pick' ? ((prefs[m] || {}).partnerId || (dirFor(dir, m)[0] || {}).partnerId || '') : '' };
        renderPps();
      }
    });
    // ปุ่มเหตุผล (แบบกระชับ) — กดสลับเปิด/ปิด · สถานะบอกทั้งสีและ aria-pressed
    form.addEventListener('click', function (e) {
      var w = e.target && e.target.closest ? e.target.closest('[data-njsv-why]') : null;
      if (!w) return;
      w.setAttribute('aria-pressed', w.getAttribute('aria-pressed') === 'true' ? 'false' : 'true');
    });
    function whyText() {
      return Array.prototype.map.call(form.querySelectorAll('[data-njsv-why][aria-pressed="true"]'),
        function (b) { return b.getAttribute('data-njsv-why'); }).join(', ');
    }
    if (ppsHost) ppsHost.addEventListener('click', function (e) {
      var b = e.target && e.target.closest ? e.target.closest('[data-njsv-pick]') : null;
      if (!b) return;
      var svc = b.getAttribute('data-njsv-pick');
      prefs[svc] = { mode: 'pick', partnerId: b.getAttribute('data-id') };
      renderPps();
    });
    function say(kind, text) {
      msg.className = 'njsv-msg ' + kind;
      msg.textContent = text;
      msg.hidden = false;
    }

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (sending) return;
      var services = Array.prototype.map.call(
        form.querySelectorAll('input[type="checkbox"]:checked'), function (c) { return c.value; });
      var body = {
        listingId: get('listingId'),
        name: get('name'),
        phone: get('phone'),
        // เหตุผลที่แตะเลือกไว้ต่อหน้าข้อความ — ทีมงานเห็นในใบลีดเป็นบรรทัดเดียวกัน
        note: [whyText() ? '[' + whyText() + ']' : '', get('note')].filter(Boolean).join(' '),
        services: services,
        website: get('website'),
        // ⚠️ ของเดิมยัด query string ดิบเข้าช่องนี้ ซึ่งแปลว่าตั๋วที่ติดมากับลิงก์ (?id=..&t=..)
        //    มีโอกาสไปโผล่ในใบลีด · ตอนนี้อ่านจาก attrib.js ที่สรุปเฉพาะชื่อแหล่ง/สื่อ/แคมเปญ
        ref: (window.NJAttrib && NJAttrib.refText()) || (opt.ref || 'services')
      };
      // ที่มาของลีด — ไม่มีข้อมูลส่วนบุคคลอยู่ในนี้ (ดูคำเตือนหัวไฟล์ attrib.js)
      if (window.NJAttrib) body.attrib = NJAttrib.value();
      // บริษัทที่ผู้ซื้อเลือก — ส่งเฉพาะบริการที่ติ๊กอยู่ · รหัสอ้างอิงเซิร์ฟเวอร์เป็นคนออก ไม่ประกอบที่นี่
      if (dir && !dir.off) {
        body.partnerPrefs = {};
        services.forEach(function (s) { if (prefs[s]) body.partnerPrefs[s] = { mode: prefs[s].mode, partnerId: prefs[s].partnerId }; });
      }

      // ตรวจฝั่งนี้ก่อนเพื่อบอกเร็ว — เซิร์ฟเวอร์ตรวจซ้ำอยู่ดี ไม่ได้พึ่งฝั่งนี้เป็นด่านความปลอดภัย
      var errs = window.NJForm ? NJForm.errors(form) : null;
      function bad(sel, text) {
        say('bad', text);
        if (errs) { errs.clear(); errs.set(sel, text); errs.focusFirst(); }
      }
      if (!body.name) { bad('[data-njsv="name"]', 'กรุณากรอกชื่อผู้ติดต่อ'); return; }
      if (body.phone.replace(/\D/g, '').length < 9) { bad('[data-njsv="phone"]', 'กรุณากรอกเบอร์โทรให้ครบ'); return; }
      var visit = visitOpt ? visitCheck(visitOpt, get('visitDate'), get('visitTime'), Date.now()) : null;
      if (visit && visit.text) { bad(visit.sel, visit.text); return; }
      if (visit) body.visit = visit.value;
      if (errs) errs.clear();
      if ((opt.condo || opt.inspect) && !services.length) {
        say('bad', 'ติ๊กสิ่งที่อยากให้ตรวจอย่างน้อย 1 รายการ');
        return;
      }
      if (!body.listingId && !services.length) {
        say('bad', 'เลือกบริการที่ต้องการอย่างน้อย 1 รายการ หรือใส่รหัสทรัพย์ที่สนใจ');
        return;
      }

      sending = true;
      btn.disabled = true;
      var label = btn.textContent;
      btn.textContent = 'กำลังส่ง...';
      say('wait', 'กำลังส่งเรื่องให้ทีมงาน...');

      fetch(base + '/api/public/inquiry', {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body)
      }).then(function (r) {
        return r.json().catch(function () { return {}; }).then(function (d) {
          if (!r.ok) throw new Error(d.error || 'ส่งเรื่องไม่สำเร็จ');
          return d;
        });
      }).then(function (d) {
        sending = false;
        // สำเร็จแล้วปิดฟอร์มไปเลย — เหลือฟอร์มที่กรอกค้างไว้ = คนกดส่งซ้ำ แล้วทีมได้ใบซ้ำ
        host.innerHTML = '<div class="njsv-done">' +
          '<b>✓ ส่งเรื่องให้ทีมงานแล้ว</b>' +
          '<span>ทีมงานจะติดต่อกลับภายใน 1 วันทำการ' +
            (d && d.listingId ? ' — อ้างอิงแปลง <b>' + esc(d.listingId) + '</b>' : '') +
            (d && d.id ? ' · เลขที่เรื่อง <b>' + esc(d.id) + '</b>' : '') + '</span>' +
          visitDone(!!body.visit, d && d.visit) +
          // รหัสอ้างอิงพันธมิตร — ผู้ซื้อแจ้งรหัสนี้กับบริษัทเพื่อยืนยันว่ามาจากที่ดินชัวร์ (ราคาเท่าติดต่อเอง)
          ((d && d.refs && d.refs.length) ? '<span class="njsv-refs">' + d.refs.map(function (x) {
            return '<span>' + esc(thOf(x.service)) + ': ' + (x.mode === 'pick' ? esc(x.partnerName) : 'ทีมงานเลือกบริษัทให้') +
              ' · รหัสอ้างอิง <b>' + esc(x.ref) + '</b></span>';
          }).join('') + '<small>แจ้งรหัสนี้กับบริษัททุกครั้ง ราคาจะเท่ากับติดต่อบริษัทเอง</small></span>' : '') +
          '<span class="njsv-done-sub">อยากคุยเลยตอนนี้ ทักไลน์ ' +
            '<a href="https://line.me/R/ti/p/@716lffzt" target="_blank" rel="noopener" data-contact="line">@716lffzt</a>' +
            ' แล้วแจ้งเลขที่เรื่องได้เลย</span>' +
        '</div>';
        if (window.njTrack) njTrack('Lead', { content_name: 'service_inquiry', content_ids: d && d.listingId ? [d.listingId] : [] });
        // ไม่ยิง njTrackInternal('inquiry_submit') ที่นี่ — เซิร์ฟเวอร์บันทึกให้แล้วตอนสร้างใบ
        // (นับที่เดียวเท่านั้น ไม่งั้นตัวเลข formLeads ในหน้าสถิติจะเป็นสองเท่าของจริง)
      }).catch(function (err) {
        sending = false;
        btn.disabled = false;
        btn.textContent = label;
        // ส่งไม่ผ่านห้ามจบแค่ข้อความ error — ยื่นช่องทางที่ใช้ได้แน่นอนให้ทันที ไม่งั้นลีดหลุด
        say('bad', (err.message || 'ส่งเรื่องไม่สำเร็จ') + ' — โทรหาเราได้ที่ 02-162-0405 / 084-915-8601 หรือทักไลน์ @716lffzt');
      });
    });
    // หน้ารวมพันธมิตร (partners.html) กดบริษัทจากการ์ดด้านบน แล้วให้ฟอร์มนี้ติ๊กบริการ + เลือกบริษัทให้
    // ⚠️ เลือกได้เฉพาะบริษัทที่ทำเนียบส่งมาจริง — รหัสมั่ว = ไม่ทำอะไร (เซิร์ฟเวอร์ตรวจซ้ำอยู่ดี)
    function pick(svc, partnerId) {
      var box = form.querySelector('input[type="checkbox"][value="' + String(svc).replace(/[^a-z_]/g, '') + '"]');
      if (!box || !dir || dir.off) return false;
      if (!dirFor(dir, svc).some(function (p) { return p.partnerId === partnerId; })) return false;
      box.checked = true;
      prefs[svc] = { mode: 'pick', partnerId: partnerId };
      renderPps();
      return true;
    }
    return { form: form, pick: pick };
  }

  // ---------- วางฟอร์มอัตโนมัติ ----------
  // หน้าไหนอยากได้ฟอร์มนี้ ใส่ <div data-njsv-form> ไว้พอ ไม่ต้องเขียน JS เพิ่มในหน้านั้น
  // (หน้ารายละเอียดแปลงเรียก mount() เองเพราะต้องรอรหัสแปลงจาก API ก่อน)
  function boot() {
    document.querySelectorAll('[data-njsv-form]').forEach(function (el) {
      mount(el, {
        wide: el.hasAttribute('data-njsv-wide'),
        compact: el.hasAttribute('data-njsv-compact'),
        listingId: el.getAttribute('data-njsv-listing') || '',
        ref: el.getAttribute('data-njsv-ref') || '',
        province: el.getAttribute('data-njsv-province') || ''
      });
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();

  window.NJServices = {
    LIST: LIST,
    PARTNERS: PARTNERS,
    thOf: thOf,
    providerOf: providerOf,
    checklistHtml: checklistHtml,
    formHtml: formHtml,
    mount: mount,
    loadDir: loadDir,
    partnerCard: ppCard
  };
})();
