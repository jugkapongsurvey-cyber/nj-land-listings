/* ที่มาของลูกค้าต้องตามจากเว็บนี้ไปหน้าบัญชีเจ้าของทรัพย์ (คนละโดเมน) — รัน: node sellerlead.test.js [path ของ nj-survey-system] */
'use strict';
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const read = (f) => fs.readFileSync(path.join(__dirname, f), 'utf8');
let pass = 0, fail = 0;
function ok(name, cond, extra) {
  if (cond) { pass++; console.log('  ok   ' + name); }
  else { fail++; console.log('  FAIL ' + name + (extra ? '  → ' + extra : '')); }
}

function load(search, referrer, store) {
  store = store || {};
  const handlers = {};
  const win = {
    URL, URLSearchParams, Date, JSON,
    location: { search: search || '', pathname: '/consign.html', hostname: 'njteedinsure.com' },
    document: { referrer: referrer || '', addEventListener: (n, f) => { handlers[n] = f; } },
    localStorage: { getItem: (k) => (k in store ? store[k] : null), setItem: (k, v) => { store[k] = String(v); } }
  };
  win.window = win;
  vm.runInNewContext(read('attrib.js'), win);
  return { win, handlers, store };
}
const srcOf = (url) => {
  const m = /[#&]src=([^&]*)/.exec(url);
  return m ? JSON.parse(decodeURIComponent(m[1])) : null;
};
const REG = 'https://app.njteedinsure.com/seller.html#start=consign&tab=register';

const ad = load('?utm_source=facebook&utm_medium=cpc&utm_campaign=sell1&t=SECRET', 'https://l.facebook.com/l.php?u=private');
const out = ad.win.NJAttrib.sellerUrl(REG);
ok('ลิงก์สมัครได้ที่มาแนบไปใน hash และของเดิมอยู่ครบ', out.indexOf(REG + '&src=') === 0, out);
ok('แคมเปญตามไปทั้งสัมผัสแรกและสุดท้าย', srcOf(out).first.campaign === 'sell1' && srcOf(out).last.source === 'facebook');
ok('ไม่มีตั๋ว/query หลุดไปกับที่มา', decodeURIComponent(out).indexOf('SECRET') < 0 && decodeURIComponent(out).indexOf('private') < 0);
ok('แนบซ้ำไม่เบิ้ล', ad.win.NJAttrib.sellerUrl(out) === out);
ok('ลิงก์ไม่มี hash ก็แนบได้', srcOf(ad.win.NJAttrib.sellerUrl('https://app.njteedinsure.com/seller.html')).last.campaign === 'sell1');
ok('ลิงก์อื่นไม่ถูกแตะ', ['https://njteedinsure.com/seller.html', 'https://evil.example/app.njteedinsure.com/seller.html',
  'https://app.njteedinsure.com.evil.example/seller.html', 'consign.html'].every((u) => ad.win.NJAttrib.sellerUrl(u) === u));

const direct = load('', '');
ok('เข้าตรง ไม่มีอะไรจะบอก = ลิงก์เดิม', direct.win.NJAttrib.sellerUrl(REG) === REG);

let href = REG;
const a = { getAttribute: () => href, setAttribute: (k, v) => { href = v; } };
ad.handlers.pointerdown({ target: { closest: () => a } });
ok('กดลิงก์บนหน้าไหนก็ได้ = href ถูกเติมก่อนเปลี่ยนหน้า', href === out);
ok('คลิกที่ไม่ใช่ลิงก์ไม่พัง', (() => { ad.handlers.click({ target: {} }); ad.handlers.click({ target: { closest: () => null } }); return true; })());

ok('ด่านสมัครในหน้าฝากขาย (location.href) ส่งที่มาไปด้วย', /NJAttrib\.sellerUrl\(url\)/.test(read('consign.js')));

// สัญญากับฝั่งระบบ — หน้าบัญชีต้องอ่าน hash รูปนี้ได้
const srv = process.argv[2] || path.join(__dirname, '..', 'nj-survey-system');
const mod = path.join(srv, 'public', 'sellerattrib.js');
if (fs.existsSync(mod)) {
  const sa = require(path.resolve(mod));
  const got = sa.handoffFromHash(out.slice(out.indexOf('#')), Date.now());
  ok('sellerattrib.js ของระบบอ่านได้ครบ', got.first && got.first.campaign === 'sell1' && got.last && got.last.medium === 'cpc', JSON.stringify(got));
} else {
  console.log('  ข้าม — ฝั่งระบบยังไม่มี public/sellerattrib.js (ส่ง path ของ worktree มาเป็น argument ได้)');
}

console.log('\nผ่าน ' + pass + ' · ล้ม ' + fail);
process.exit(fail ? 1 : 0);
