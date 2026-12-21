require('./build/testhtml');
// ทดสอบหน้าลิงก์รวมแปลงที่ทีมส่งให้ลูกค้า (shortlist.html · shortlist.js) — รันสคริปต์จริงกับ DOM จำลองและ fetch ปลอม
// รันด้วย:  node shortlist.test.js
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const read = f => fs.readFileSync(path.join(__dirname, f), 'utf8');
let pass = 0, fail = 0;
function ok(label, cond, extra) {
  if (cond) pass++;
  else { fail++; console.log('  ✗ ' + label + (extra !== undefined ? '  → ' + JSON.stringify(extra) : '')); }
}
const html = read('shortlist.html'), js = read('shortlist.js');
const code = js.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');

console.log('\n1) โครงหน้า');
ok('noindex', /<meta name="robots" content="noindex/.test(html));
ok('ไม่มี canonical', !/rel="canonical"/.test(html));
ok('ตั้ง referrer policy (โทเคนอยู่ใน URL)', /<meta name="referrer" content="strict-origin-when-cross-origin">/.test(html));
ok('มี main เดียว', (html.match(/<main\b/g) || []).length === 1);
const order = ['analytics.js', 'landvocab.js', 'verified.js', 'listingcard.js', 'shortlist.js', 'njchatload.js', 'menu.js'].map(f => html.indexOf('src="' + f + '"'));
ok('⭐ ลำดับสคริปต์ถูก (การ์ดกลางมาก่อนหน้า)', order.every((n, i) => n > 0 && (!i || n > order[i - 1])), order);
ok('มีทางติดต่อเมื่อไม่มีจาวาสคริปต์ ครบสองเบอร์', /<noscript><p>[\s\S]*02-162-0405[\s\S]*084-915-8601/.test(html));
ok('⛔ ไม่มีรหัสแปลงตัวอย่างในไฟล์', !/OP-\d/.test(html + js));
ok('⛔ ไม่ใช้ถ้อยคำต้องห้าม', !/เร็วขึ้น|ไม่กี่นาที|รับประกัน/.test(html.replace(/<header[\s\S]*?<\/header>/, '') + js));
ok('⛔ ไม่เก็บโทเคนลง localStorage', !/localStorage\.setItem\([^)]*token/.test(code));

// ---------- DOM จำลองเท่าที่หน้าใช้ ----------
function run(opts) {
  const calls = [], store = opts.store || {}, els = {};
  const btns = {};
  const mk = id => ({ id, hidden: true, textContent: '', _h: '', on: {},
    get innerHTML() { return this._h; },
    set innerHTML(v) {
      this._h = v;
      if (id === 'slp-root') {
        Object.keys(btns).forEach(k => delete btns[k]);
        (v.match(/data-slp-pick="([^"]+)"( disabled)?/g) || []).forEach(m => {
          const pid = /pick="([^"]+)"/.exec(m)[1], err = { hidden: true, textContent: '' };
          btns[pid] = { a: { 'data-slp-pick': pid }, err, disabled: / disabled/.test(m), textContent: '', className: '',
            getAttribute(k) { return this.a[k]; }, setAttribute(k, x) { this.a[k] = x; }, parentNode: { querySelector: () => err },
            closest(s) { return s === '[data-slp-pick]' ? this : null; } };
        });
      }
    },
    addEventListener(t, f) { (this.on[t] = this.on[t] || []).push(f); } });
  ['main', 'slp-title', 'slp-msg', 'slp-meta', 'slp-team', 'slp-sum', 'slp-root'].forEach(i => { els[i] = mk(i); });
  const ctx = { NJ_API_BASE: 'http://api.test', console, URLSearchParams, setTimeout, Promise, Date, encodeURIComponent, isNaN,
    location: { search: opts.search, href: '' },
    localStorage: { getItem: k => (k in store ? store[k] : null), setItem: (k, v) => { store[k] = String(v); } },
    document: { readyState: 'complete', getElementById: i => els[i], querySelectorAll: () => Object.values(btns), querySelector: () => null, addEventListener() {} },
    fetch(url, o) {
      const c = { url, method: (o && o.method) || 'GET', body: o && o.body ? JSON.parse(o.body) : null };
      calls.push(c);
      const r = opts.api(c);
      if (r === 'net') return Promise.reject(new Error('net'));
      return Promise.resolve({ ok: r[0] < 400, status: r[0], json: () => Promise.resolve(r[1]) });
    } };
  ctx.window = ctx;   // เหมือนเบราว์เซอร์: ของที่แขวนบน window เรียกชื่อตรงๆ ได้ (listingcard.js เรียก NJVerified)
  vm.createContext(ctx);
  ['landvocab.js', 'verified.js', 'listingcard.js', 'shortlist.js'].forEach(f => vm.runInContext(read(f), ctx, { filename: f }));
  const wait = () => new Promise(r => setTimeout(r, 15));
  return { els, btns, calls, store, wait, click: id => { els.main.on.click.forEach(f => f({ target: btns[id] })); return wait(); } };
}
const L = (id, x) => Object.assign({ id, type: 'sell', parcelInfo: 'ที่ดิน ' + id, estValue: 3000000, totalWa: 400, photos: [], land: { locality: 'ต.ทดสอบ' } }, x || {});
const good = (over, pick) => c => c.method === 'GET' ? [200, Object.assign({ title: 'ชุด <b>ทดสอบ</b>', msg: 'บรรทัด1\n<img src=x>', listings: [L('OP-1'), L('OP-2')], gone: 1, picked: [], until: '2027-01-20' }, over || {})]
  : /\/pick$/.test(c.url) ? (pick ? pick(c) : [200, { ok: true, picked: c.body.on ? [c.body.id] : [] }]) : [200, { ok: true }];

(async () => {
  console.log('\n2) เปิดลิงก์ปกติ');
  let p = run({ search: '?s=AbC123xyz789', api: good() }); await p.wait();
  ok('ดึงจากเส้นทาง shortlist เส้นเดียว', p.calls[0].url === 'http://api.test/api/public/shortlist/AbC123xyz789', p.calls);
  ok('การ์ดครบ 2 ใบ ปุ่มครบ 2 ปุ่ม', (p.els['slp-root'].innerHTML.match(/<article/g) || []).length === 2 && Object.keys(p.btns).length === 2);
  ok('⭐⭐ ปุ่มชื่อ "สนใจแปลงนี้" เป๊ะ', p.btns['OP-1'].textContent === 'สนใจแปลงนี้', p.btns['OP-1'].textContent);
  ok('หัวข้อ/ข้อความใส่เป็นข้อความล้วน (textContent)', p.els['slp-title'].textContent === 'ชุด <b>ทดสอบ</b>' && !p.els['slp-title'].innerHTML && !p.els['slp-msg'].innerHTML && p.els['slp-msg'].hidden === false);
  ok('บอกจำนวนแปลงที่ถอนแล้ว + วันหมดอายุ', /2 แปลง · อีก 1 แปลงไม่ได้ประกาศแล้ว · เปิดลิงก์นี้ได้ถึง/.test(p.els['slp-meta'].textContent), p.els['slp-meta'].textContent);
  ok('⭐ แจ้งเปิดครั้งแรก first:true', JSON.stringify(p.calls[1].body) === '{"first":true}', p.calls[1]);
  ok('⛔ localStorage ไม่มีโทเคน', Object.keys(p.store).length === 1 && JSON.stringify(p.store).indexOf('AbC123xyz789') < 0, p.store);
  const again = run({ search: '?s=AbC123xyz789', api: good(), store: p.store }); await again.wait();
  ok('⭐ เปิดซ้ำเครื่องเดิม first:false', JSON.stringify(again.calls[1].body) === '{"first":false}', again.calls[1]);

  console.log('\n3) กดสนใจ / ยกเลิก');
  await p.click('OP-1');
  ok('ส่ง {id,on:true}', JSON.stringify(p.calls[2].body) === '{"id":"OP-1","on":true}' && /\/pick$/.test(p.calls[2].url), p.calls[2]);
  ok('ปุ่มเปลี่ยนสถานะ + แถบสรุปมีรหัสแปลงและทางติดต่อครบ', p.btns['OP-1'].a['aria-pressed'] === 'true' && !p.els['slp-sum'].hidden && /OP-1/.test(p.els['slp-sum'].innerHTML) && /02-162-0405[\s\S]*084-915-8601/.test(p.els['slp-sum'].innerHTML));
  await p.click('OP-1');
  ok('กดซ้ำ = ยกเลิก', p.calls[3].body.on === false && p.els['slp-sum'].hidden && p.btns['OP-1'].textContent === 'สนใจแปลงนี้');
  p = run({ search: '?s=AbC123xyz789', api: good({ picked: ['OP-2', 'OP-9'] }) }); await p.wait();
  ok('เปิดใหม่จำที่เคยกดไว้ (เฉพาะแปลงที่ยังประกาศ)', p.btns['OP-2'].a['aria-pressed'] === 'true' && !/OP-9/.test(p.els['slp-sum'].innerHTML));
  p = run({ search: '?s=AbC123xyz789', api: good({}, () => [404, { code: 'NOT_LISTED' }]) }); await p.wait(); await p.click('OP-1');
  ok('แปลงเพิ่งถอน → บอกใต้ปุ่ม ปุ่มไม่ค้าง', !p.btns['OP-1'].err.hidden && /ไม่ได้ประกาศแล้ว/.test(p.btns['OP-1'].err.textContent) && p.btns['OP-1'].disabled === false && p.btns['OP-1'].a['aria-pressed'] === 'false');
  p = run({ search: '?s=AbC123xyz789', api: good({}, () => 'net') }); await p.wait(); await p.click('OP-1');
  ok('เน็ตหลุดตอนกด → ไม่บอกว่าสำเร็จ', /ไม่สำเร็จ/.test(p.btns['OP-1'].err.textContent) && p.els['slp-sum'].hidden);

  console.log('\n4) ทีมเปิดดูเอง');
  p = run({ search: '?s=AbC123xyz789&team=1', api: good() }); await p.wait();
  ok('⭐ ส่ง team:true และไม่จดในเครื่อง', JSON.stringify(p.calls[1].body) === '{"team":true}' && !Object.keys(p.store).length, p.calls[1]);
  ok('มีแถบบอกมุมมองทีม ปุ่มปิด', p.els['slp-team'].hidden === false && p.btns['OP-1'].disabled);
  const n = p.calls.length; await p.click('OP-1');
  ok('⛔ ทีมกดสนใจไม่ได้ (ไม่ยิง API)', p.calls.length === n);

  console.log('\n5) ลิงก์ใช้ไม่ได้');
  for (const [name, search, api, re] of [
    ['404', '?s=AbC123xyz789', () => [404, {}], /ไม่พบลิงก์นี้/], ['410', '?s=AbC123xyz789', () => [410, {}], /ปิดแล้วหรือหมดอายุ/],
    ['500', '?s=AbC123xyz789', () => [500, {}], /data-slp-retry/], ['เน็ตหลุด', '?s=AbC123xyz789', () => 'net', /data-slp-retry/],
    ['ไม่มีโทเคน', '', () => [200, {}], /ไม่พบลิงก์นี้/], ['ถอนหมด', '?s=AbC123xyz789', good({ listings: [], gone: 2 }), /ไม่ได้ประกาศแล้ว/]]) {
    p = run({ search, api }); await p.wait();
    const h = p.els['slp-root'].innerHTML;
    ok(name + ' → ข้อความตรงเรื่อง + ทางติดต่อครบสองเบอร์', re.test(h) && /tel:/.test(h) && /02-162-0405[\s\S]*084-915-8601/.test(h) && !/<article/.test(h), h.slice(0, 160));
    if (name === 'ไม่มีโทเคน') ok('ไม่มีโทเคน = ไม่ยิง API', p.calls.length === 0);
    if (name === '404') ok('ลิงก์เสียไม่แจ้งเปิด', p.calls.length === 1);
  }

  console.log('\n== shortlist: ผ่าน ' + pass + ' · ไม่ผ่าน ' + fail + ' ==');
  process.exit(fail ? 1 : 0);
})();
