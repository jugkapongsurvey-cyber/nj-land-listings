require('./build/testhtml'); // ตัดเลขเวอร์ชัน ?v= ท้ายไฟล์ CSS/JS ก่อนเทสต์อ่าน HTML (build/assetver.js)
/* หัวเว็บชุดเดียว + Design Token (Sprint 1 · งานที่ 1–2) · เพิ่ม 2026-09-20
 *   รันด้วย:  node header.test.js
 *
 * ทำไมต้องมี: ก่อนหน้านี้หัวเว็บถูกคัดลอกลง HTML ทีละหน้า ผลคือตอนตรวจ 19 ก.ย. 2569
 * พบเมนู **10 รูปแบบใน 21 หน้า** และสิ่งเดียวกันถูกเรียกด้วยชื่อ 4 แบบ
 * เทสต์นี้กันไม่ให้กลับไปเป็นแบบนั้นอีก โดยตรวจ "ผลลัพธ์ที่ commit ไว้" ไม่ใช่ตรวจตัวสคริปต์
 * (ไฟล์ที่ขึ้นเว็บจริงคือไฟล์ในโฟลเดอร์ ไม่ใช่สิ่งที่ build ตั้งใจจะเขียน)
 */
const fs = require('fs');
const path = require('path');
const read = f => fs.readFileSync(path.join(__dirname, f), 'utf8');

let pass = 0, fail = 0;
function ok(label, cond, extra) {
  if (cond) pass++;
  else { fail++; console.log('  ✗ ' + label + (extra !== undefined ? '  → ' + String(extra).slice(0, 180) : '')); }
}

const pages = fs.readdirSync(__dirname).filter(f => f.endsWith('.html')).sort();
const html = {};
pages.forEach(f => { html[f] = read(f); });

// ---------------------------------------------------------------------------
console.log('\n1) ทุกหน้าต้องมีหัวเว็บชุดเดียวกัน');
ok('มีหน้า HTML ให้ตรวจ', pages.length >= 20, pages.length);

const missing = pages.filter(f => !/<header class="njh"/.test(html[f]));
ok('⭐ ทุกหน้ามีหัวเว็บชุดกลาง', missing.length === 0, missing.join(', '));

const noMarker = pages.filter(f => !html[f].includes('NJ:HEADER เริ่ม') || !html[f].includes('NJ:HEADER จบ'));
ok('ทุกหน้ามีเครื่องหมายของ build ครบคู่', noMarker.length === 0, noMarker.join(', '));

// ⚠️ หัวเว็บต้องเป็นลูกตัวแรกของ <body> เท่านั้น
// เคยพลาดมาแล้ว: build รอบแรกแทนที่ <header> ตรงที่มันอยู่ ซึ่งบนหน้าแรกคือข้างใน
// `<div style="overflow-x:hidden">` → `<section data-r="hero">`
// บรรพบุรุษที่ overflow ไม่ใช่ visible ทำให้ position:sticky **ไม่ทำงานเลย**
const notFirst = pages.filter(f => {
  const b = html[f].match(/<body[^>]*>/);
  if (!b) return true;
  const after = html[f].slice(html[f].indexOf(b[0]) + b[0].length, html[f].indexOf('<!-- NJ:HEADER เริ่ม'));
  return after.replace(/<!--[\s\S]*?-->/g, '').trim() !== '';
});
ok('⭐ หัวเว็บเป็นลูกตัวแรกของ <body> ทุกหน้า (ไม่งั้น sticky ตาย)', notFirst.length === 0, notFirst.join(', '));

// รายการลิงก์ในเมนูต้องเหมือนกันเป๊ะทุกหน้า
function navLinks(src) {
  const m = src.match(/<nav class="njh-nav"[\s\S]*?<\/nav>/);
  if (!m) return null;
  return [...m[0].matchAll(/<a[^>]*href="([^"]*)"/g)].map(x => x[1].replace(/^\//, '')).join(' ');   // 404.html ใช้ /… (ข้อ 12)
}
const sigs = {};
pages.forEach(f => { const s = navLinks(html[f]); (sigs[s] = sigs[s] || []).push(f); });
ok('⭐ เมนูเหมือนกันทุกหน้า (เหลือรูปแบบเดียว)', Object.keys(sigs).length === 1,
   Object.keys(sigs).length + ' รูปแบบ: ' + Object.values(sigs).map(v => v.length + ' หน้า').join(' / '));

console.log('\n2) โครงเมนูตามโจทย์งานที่ 2');
const home = html['index.html'];
const tops = [...home.matchAll(/<a class="njh-top"[^>]*>([^<]*)/g)].map(x => x[1].trim());
ok('⭐ แถวแรกมี 6 กลุ่มพอดี (ของเดิม 11 ลิงก์จนเต็มความกว้าง)', tops.length === 6, tops.join(' · '));
['ซื้อ/เช่าทรัพย์', 'ขาย/ฝากทรัพย์', 'ตรวจสอบและรังวัด', 'ความรู้และเครื่องมือ', 'เกี่ยวกับเรา', 'ติดตามงาน']
  .forEach(t => ok('มีกลุ่ม "' + t + '"', tops.indexOf(t) >= 0, tops.join(' · ')));
// นโยบายลงประกาศฟรี (10 ต.ค. 2569): ถ้อยคำ "ลงประกาศฟรี" ใช้ได้ในเนื้อหาหน้า แต่หัวเว็บยังห้ามสัญญาว่า "ฝากขายฟรี/ไม่มีค่าใช้จ่ายล่วงหน้า"
// (งานตรวจสอบ/รังวัดมีค่าบริการที่ทีมเสนอราคาให้) และห้ามมีค่านายหน้า/อัตราในหัวเว็บ
// เดิม: เลิกใช้คำว่า "ฟรี" 3 ต.ค. 2569 — บริการ 3 แบบมีค่าตรวจทรัพย์ (ห้ามกลับไปเขียนว่าฟรี)
// เจ้าของสั่ง 14 ต.ค. 2569: ฝากขายต้องลงทะเบียนก่อน — ปุ่มหลักพาไปสมัครบัญชีเจ้าของทรัพย์ทันที (ไม่ผ่านหน้าฝากขาย)
ok('⭐ ปุ่มหลักบนหัวเว็บพาไปสมัครบัญชีเจ้าของทรัพย์',
   /<a class="njh-cta" href="https:\/\/app\.njteedinsure\.com\/seller\.html#start=consign&amp;tab=register">สมัครเพื่อฝากขาย<\/a>/.test(home));
ok('⭐ เมนูย่อย "ฝากขายที่ดิน" ถูกซ่อนแล้ว (เจ้าของสั่ง 14 ต.ค. 2569)',
   pages.every(f => !/<b>ฝากขายที่ดิน<\/b>/.test(html[f])));
ok('⭐ หมวด "ขาย/ฝากทรัพย์" พาไปหน้าสมัครบัญชีเจ้าของทรัพย์ (เจ้าของสั่ง 14 ต.ค. 2569)',
   /<a class="njh-top" href="https:\/\/app\.njteedinsure\.com\/seller\.html#start=consign&amp;tab=register"[^>]*>ขาย\/ฝากทรัพย์/.test(home));
ok('⭐ ปุ่มแถบล่างมือถือพาไปสมัคร ไม่ใช่หน้าฝากขาย',
   pages.every(f => !/class="mobile-post" href="\/?consign\.html"/.test(html[f])));
ok('⭐ หัวเว็บไม่มีคำว่า "ฝากขายฟรี" / "ไม่มีค่าใช้จ่ายล่วงหน้า" อีก',
   !/ฝากขายฟรี|ไม่มีค่าใช้จ่ายล่วงหน้า/.test((home.match(/<header[\s\S]*?<\/header>/) || [''])[0]));
ok('⭐ หัวเว็บไม่มีค่านายหน้า/อัตราร้อยละ/ขั้นต่ำ (นโยบายลงประกาศฟรี 10 ต.ค. 69)',
   !/ค่านายหน้า|ค่าคอม|ขั้นบันได|50,000|\d\s*%/.test(((home.match(/<header[\s\S]*?<\/header>/) || [''])[0]).replace(/<!--[\s\S]*?-->/g, '')));
ok('มีเมนูย่อย 4 กลุ่ม', (home.match(/njh-has-menu/g) || []).length === 4,
   (home.match(/njh-has-menu/g) || []).length);

console.log('\n3) ปลายทางทุกอันต้องมีอยู่จริง');
const hrefs = (home.match(/<nav class="njh-nav"[\s\S]*?<\/nav>/) || [''])[0]
  .match(/href="([^"]*)"/g).map(s => s.slice(6, -1));
// ยกเว้นเฉพาะหน้าบนโดเมนระบบของบริษัท (ทางเข้าบัญชีเจ้าของทรัพย์) — โดเมนอื่นยังนับว่าเสีย
const bad = [...new Set(hrefs)].map(h => h.split('#')[0])
  .filter(h => h && !/^https:\/\/app\.njteedinsure\.com\/[\w-]+\.html$/.test(h) && !fs.existsSync(path.join(__dirname, h)));
ok('⭐ ไม่มีลิงก์ในเมนูที่ชี้ไปหน้าที่ไม่มีอยู่', bad.length === 0, bad.join(', '));
ok('⭐ เมนู "ขาย/ฝากทรัพย์" มีทางเข้าบัญชีเจ้าของทรัพย์',
   /<a href="https:\/\/app\.njteedinsure\.com\/seller\.html"><b>เข้าสู่ระบบเจ้าของทรัพย์<\/b>/.test(home));
ok('⭐ หัวเว็บมีปุ่ม "เข้าสู่ระบบ" ไปหน้า seller.html ของระบบ',
   /<a class="njh-login" href="https:\/\/app\.njteedinsure\.com\/seller\.html"[^>]*aria-label="เข้าสู่ระบบเจ้าของทรัพย์"[^>]*>[\s\S]*?<span class="njh-login-t">เข้าสู่ระบบ<\/span><\/a>/.test(home));
{
  // เจ้าของสั่ง 10 ต.ค. 2569 — ปุ่มเคยถูกซ่อนทั้งปุ่มที่จอต่ำกว่า 1280 จนดูเหมือนหน้าเข้าสู่ระบบหายไป
  const hcss = fs.readFileSync(path.join(__dirname, 'header.css'), 'utf8');
  ok('⭐ ปุ่มเข้าสู่ระบบไม่ถูกซ่อนทั้งปุ่มที่ขนาดจอใดเลย',
     !/\.njh-login\s*\{[^}]*display:\s*none/.test(hcss));
  ok('ต่ำกว่า 1280px เหลือไอคอน 44px (ซ่อนเฉพาะข้อความ · เมนูไม่ตัดบรรทัด)',
     /max-width: 1279px\)\s*\{\s*\.njh-login \{[^}]*width: 44px/.test(hcss) && /\.njh-login-t \{[^}]*clip-path: inset\(50%\)/.test(hcss));
}
ok('จุดยึด terms.html#levels มีอยู่จริง', /id="levels"/.test(html['terms.html']));

console.log('\n4) บอกหน้าที่กำลังเปิดอยู่ (Active State)');
// เทียบเป็นคู่ ไฟล์ ↔ ข้อความที่ต้องถูกทำเครื่องหมาย
[['listings.html', 'ประกาศทั้งหมด'], ['consign.html', 'ขาย/ฝากทรัพย์'],
 ['verify.html', 'ส่งทรัพย์ให้ตรวจก่อนซื้อ'], ['tools.html', 'เครื่องมือคำนวณ'],
 ['portal.html', 'ติดตามงาน'], ['guides.html', 'คู่มือที่ดิน']].forEach(function (p) {
  const f = p[0], label = p[1];
  const re = new RegExp('aria-current="page"[^>]*>(?:<b>)?' + label.replace(/[.*+?^${}()|[\]\\\/]/g, '\\$&'));
  ok(f + ' ทำเครื่องหมายที่ "' + label + '"', re.test(html[f]));
});
// หน้าที่ "ไม่ควร" อยู่ในเมนูหลัก จึงไม่มี aria-current ได้อย่างถูกต้อง
//   · หน้ารายละเอียด/หน้าที่เข้าด้วยตั๋ว — ไม่ใช่ปลายทางของเมนู
//   · หน้านโยบาย 3 หน้า — อยู่ในแถบท้ายหน้า ไม่ใช่เมนูหลัก (ดู legal.css)
// ⚠️ รายการนี้ต้องตรงเป๊ะ ไม่ใช่แค่ "ไม่เกินกี่หน้า" — หน้าใหม่ที่หลุดเมนูโดยไม่ตั้งใจจะได้ถูกจับ
//   · locations.html — ดัชนีหน้าพื้นที่ ยังไม่ใส่ในเมนูเพราะตอนนี้ยังไม่มีพื้นที่ไหนเผยแพร่
//     (ลิงก์ไปหน้าที่ว่างเปล่าแย่กว่าไม่มีลิงก์) · ใส่ในรอบที่ทีมเผยแพร่หน้าพื้นที่หน้าแรก
//   · shortlist.html — ลิงก์รวมแปลงที่ทีมส่งให้ลูกค้ารายนั้น เปิดด้วยโทเคน
//   · partners.html — ทำเนียบบริษัทพันธมิตร ยังไม่ใส่ในเมนูเพราะทำเนียบเปิดด้วยสวิตช์ partner_directory
//     (ค่าเริ่มต้นปิด) · ใส่ในรอบที่มีบริษัทขึ้นเว็บจริงแล้ว พร้อมเปลี่ยน noindex เป็น index
const EXPECT_NO_CURRENT = ['404.html', 'compare.html', 'cookie.html', 'deal.html', 'land.html', 'locations.html',
                           'notify.html', 'package-order.html', 'partners.html', 'privacy.html', 'quote.html', 'room.html',
                           'shortlist.html', 'unsubscribe.html'];
const noCurrent = pages.filter(f => !/aria-current="page"/.test(html[f]));
ok('⭐ มีเฉพาะหน้าที่ตั้งใจไม่ใส่ไว้ในเมนูหลักเท่านั้นที่ไม่มีสถานะหน้าปัจจุบัน',
   noCurrent.join(',') === EXPECT_NO_CURRENT.join(','), noCurrent.join(', '));
ok('⭐ ห้ามมี aria-current มากกว่า 1 ตัวในแถวเมนูบนสุด',
   pages.every(f => (((html[f].match(/<nav class="njh-nav"[\s\S]*?<\/nav>/) || [''])[0]
     .match(/<a class="njh-top"[^>]*aria-current/g)) || []).length <= 1));

console.log('\n5) ลิงก์ข้ามไปเนื้อหาหลัก (Skip Link)');
const noSkip = pages.filter(f => !/class="njh-skip" href="#main"/.test(html[f]));
ok('⭐ ทุกหน้ามีลิงก์ข้ามไปเนื้อหาหลัก (ของเดิมไม่มีเลยสักหน้า)', noSkip.length === 0, noSkip.join(', '));
const dupSkip = pages.filter(f => (html[f].match(/href="#main"/g) || []).length > 1);
ok('ไม่มีหน้าที่มีลิงก์ข้ามซ้ำสองอัน', dupSkip.length === 0, dupSkip.join(', '));

console.log('\n6) สไตล์ชีตกลางต้องมาก่อนไฟล์อื่น');
// (*) อ่านรายชื่อจาก build/pages.js ตรงๆ ไม่พิมพ์ซ้ำไว้ที่นี่ —
//     สองที่เลื่อนออกจากกันเมื่อไหร่คือความผิดพลาดที่แพงที่สุดของรีโปนี้
const CORE = (function () {
  const m = /const CORE_CSS = \[([^\]]*)\]/.exec(read('build/pages.js'));
  return m[1].split(',').map(x => x.trim().replace(/^'|'$/g, '')).filter(Boolean);
})();
ok('อ่าน CORE_CSS จาก build/pages.js ได้', CORE.length >= 3, CORE.join(', '));
ok('⭐ fonts.css มาก่อนเสมอ (เป็น @font-face ที่เสิร์ฟเอง ต้องประกาศก่อนไฟล์ที่ใช้ฟอนต์)',
   CORE[0] === 'fonts.css', CORE.join(', '));
pages.forEach(f => {
  const links = [...html[f].matchAll(/<link[^>]+rel="stylesheet"[^>]+href="([^"]*)"/g)].map(x => x[1].replace(/^\//, ''));
  const localFirst = links.filter(h => !/^https?:/.test(h)).slice(0, CORE.length);
  ok(f + ' โหลดสไตล์ชีตกลางเป็นชุดแรก',
     CORE.every((c, i) => localFirst[i] === c), localFirst.join(', '));
});

console.log('\n6c) ⭐ สไตล์ชีตของของที่ JS สร้างทีหลัง ต้องไม่บล็อกการวาดหน้า');
// กติกาและตัวเลือกหน้าอยู่ที่ build/lazycss.js (ดูเหตุผลในไฟล์นั้น) · ตัวสลับ rel คือ lazycss.js
const lazyPages = pages.filter(f => html[f].indexOf('data-njcss') >= 0);
ok('⭐ มีหน้าที่โหลดสไตล์ชีตแบบไม่บล็อกจริง', lazyPages.length >= 15, String(lazyPages.length) + ' หน้า');
const noFallback = [];
lazyPages.forEach(f => {
  for (const m of html[f].matchAll(/data-njcss href="([^"]+)"/g)) {
    if (html[f].indexOf('<noscript><link rel=\"stylesheet\" href=\"' + m[1] + '\">') < 0) noFallback.push(f + ':' + m[1]);
  }
});
ok('⭐ ทุกอันมี <noscript> คู่กัน (ปิด JS แล้วต้องยังได้สไตล์ครบ)', noFallback.length === 0, noFallback.join(', '));
const swap = read('lazycss.js');
ok('lazycss.js สลับ rel ให้ลิงก์ที่ติด data-njcss', swap.indexOf('data-njcss') >= 0);
// ⚠️ ตัดคอมเมนต์ออกก่อน — หัวไฟล์อธิบายไว้เองว่าห้ามใช้ onload= จึงมีคำนั้นอยู่
ok('⚠️ ห้ามกลับไปใช้ on* บนแท็ก link (กติกา CSP ของรีโป)',
   !/on[a-z]+=/.test(swap.replace(/\/\*[\s\S]*?\*\//g, '')));
const coreJs = /const CORE_JS = \[([^\]]*)\]/.exec(read('build/pages.js'))[1];
ok('⭐ lazycss.js เป็นสคริปต์ตัวแรกของทุกหน้า (ไม่งั้นเห็นของที่ยังไม่มีสไตล์แวบหนึ่ง)',
   coreJs.split(',')[0].indexOf('lazycss.js') >= 0, coreJs);

console.log('\n6d) ⭐ เปิดการเชื่อมต่อไปโดเมนของระบบหลังบ้านล่วงหน้า');
// รูปการ์ดและข้อมูลทุกหน้ามาจาก app.njteedinsure.com ซึ่งเป็นคนละโดเมน
// ไม่ preconnect ไว้ เบราว์เซอร์ต้องทำ DNS+TLS ก่อนโหลดรูปใบแรก (Lighthouse ตีราว 310 ms)
const noPre = pages.filter(f => !/rel="preconnect" href="https:\/\/app\.njteedinsure\.com" crossorigin/.test(html[f]));
ok('⭐ ทุกหน้ามี preconnect ไป app.njteedinsure.com พร้อม crossorigin', noPre.length === 0, noPre.join(', '));

console.log('\n6b) ⭐ ฟอนต์ต้องเสิร์ฟจากโดเมนเดียวกับเว็บ ไม่ใช่ดึงจาก Google');
// ของเดิมดึงจาก fonts.googleapis.com + fonts.gstatic.com = ต้องเปิดการเชื่อมต่อใหม่ 2 โดเมน
// วัดบนเครื่อง 22 ก.ย. 69: ดึงจาก Google 85 คะแนน · เสิร์ฟเอง 89 คะแนน (LCP 3,500 -> 3,340 ms)
const gf = pages.filter(f => /fonts\.(googleapis|gstatic)\.com/.test(html[f]));
ok('⭐ ไม่มีหน้าไหนดึงฟอนต์จาก Google อีก', gf.length === 0, gf.join(', '));
const fcss = read('fonts.css');
ok('fonts.css ชี้ไฟล์ในโฟลเดอร์ fonts/ เท่านั้น',
   /url\(fonts\//.test(fcss) && !/url\(https?:/.test(fcss));
ok('ยังตั้ง font-display:swap (ตัวหนังสืออ่านได้ทันทีด้วยฟอนต์สำรองระหว่างรอ)',
   (fcss.match(/font-display:\s*swap/g) || []).length >= 4);
ok('⭐ มีไฟล์สัญญาอนุญาต fonts/OFL.txt (SIL OFL 1.1 บังคับให้แนบไปด้วย)',
   fs.existsSync(path.join(__dirname, 'fonts', 'OFL.txt')));
const missingFont = [...fcss.matchAll(/url\((fonts\/[^)]+)\)/g)]
  .map(m => m[1]).filter(u => !fs.existsSync(path.join(__dirname, u)));
ok('ไฟล์ฟอนต์ทุกตัวที่ fonts.css อ้างถึงมีอยู่จริง', missingFont.length === 0, missingFont.join(', '));

console.log('\n7) Design Token');
const tok = read('tokens.css');
[['สี Navy', '--nj-navy-900'], ['สี Gold', '--nj-gold-500'], ['สีเทากลาง', '--nj-gray-600'],
 ['ตัวอักษร', '--nj-font'], ['สเกลหัวข้อ', '--nj-fs-h1'], ['ระยะห่าง', '--nj-space-4'],
 ['มุมโค้ง', '--nj-radius-md'], ['เงา', '--nj-shadow-md'], ['ชั้นความสูง', '--nj-z-header'],
 ['ความกว้างบรรทัด', '--nj-measure']].forEach(p => ok('มี token ' + p[0], tok.indexOf(p[1]) >= 0));

// ขนาดตามที่โจทย์กำหนด
ok('H1 เดสก์ท็อปอยู่ในช่วง 48–56px', /--nj-fs-h1:\s*5[0-6]px/.test(tok), (tok.match(/--nj-fs-h1:[^;]*/) || [''])[0]);
ok('H2 เดสก์ท็อปอยู่ในช่วง 32–40px', /--nj-fs-h2:\s*(3[2-9]|40)px/.test(tok));
ok('Body เดสก์ท็อปอยู่ในช่วง 17–18px', /--nj-fs-body:\s*1[78]px/.test(tok));
ok('line-height อยู่ในช่วง 1.55–1.70', /--nj-lh-body:\s*1\.(5[5-9]|6[0-9]|70)/.test(tok));
ok('เมนูอยู่ในช่วง 15–16px', /--nj-fs-nav:\s*1[56]px/.test(tok));
ok('มีสเกลของจอเล็ก', /max-width:\s*640px/.test(tok) && /--nj-fs-h1:\s*3[2-8]px/.test(tok));

console.log('\n8) ⭐ ฟอนต์ตระกูลเดียวทั้งเว็บ');
const cssFiles = fs.readdirSync(__dirname).filter(f => f.endsWith('.css'));
const strays = [];
cssFiles.concat(pages).forEach(f => {
  const body = read(f).replace(/^\s*\/\*[\s\S]*?\*\//gm, '').replace(/<!--[\s\S]*?-->/g, '');
  if (/Trirong|Sarabun/.test(body)) strays.push(f);
});
ok('ไม่มี Trirong / Sarabun เหลืออยู่ที่ไหนอีก', strays.length === 0, strays.join(', '));
// ตั้งแต่ย้ายมาเสิร์ฟฟอนต์เอง ทุกหน้าได้ชุดเดียวกันโดยอัตโนมัติ เพราะ fonts.css
// อยู่ใน CORE_CSS ที่ build/pages.js ใส่ให้ทุกหน้า (ข้อ 6 ตรวจไว้แล้ว)
// เหลือตรวจว่าในไฟล์นั้นมีตระกูลฟอนต์เดียวจริง
const fams = new Set([...read('fonts.css').matchAll(/font-family:\s*'([^']+)'/g)].map(m => m[1]));
ok('⭐ fonts.css ประกาศตระกูลฟอนต์เดียว', fams.size === 1, [...fams].join(' | '));
ok('ชุดฟอนต์คือ IBM Plex Sans Thai', [...fams][0] === 'IBM Plex Sans Thai', [...fams][0]);
const noFontCss = pages.filter(f => !/href="\/?fonts\.css"/.test(read(f)));
ok('ทุกหน้าลิงก์ fonts.css', noFontCss.length === 0, noFontCss.join(', '));

console.log('\n9) หัวเว็บ — กติกาที่ห้ามผ่อน');
const hcss = read('header.css');
ok('หัวเว็บติดหนึบ', /\.njh\s*{[^}]*position:\s*sticky/.test(hcss));
ok('⭐ เมนูย่อยเปิดได้ด้วยโฟกัส ไม่ต้องพึ่ง JS', /:focus-within\s*>\s*\.njh-panel/.test(hcss));
ok('⭐ ขาเปิดไม่มี transition (กันแผงเปิดแล้วยังใสอยู่)',
   /:focus-within > \.njh-panel\s*{[^}]*transition:\s*none/.test(hcss));
// เมกะเมนูแบบ B (12 พ.ย. 2569) — เลื่อนลงด้วย clip-path ซึ่งตัดทั้งภาพและพื้นที่กด · ห้ามกลับไปไล่ opacity
{
  const open = (hcss.match(/:focus-within > \.njh-panel\s*{[^}]*}/) || [''])[0];
  ok('⭐ แผงเปิดเลื่อนลงด้วย animation ของ clip-path ไม่ใช่ opacity',
     /animation:\s*njh-drop/.test(open) && /@keyframes njh-drop\s*{\s*from\s*{\s*clip-path:\s*inset\(0 0 100% 0\)/.test(hcss) && !/opacity/.test(open));
  ok('⭐ แผงตอนปิดถูกตัดด้วย clip-path (ค้างกลางทาง = มองไม่เห็นและกดไม่โดน)',
     /\.njh-panel\s*{[^}]*clip-path:\s*inset\(0 0 100% 0\)/.test(hcss));
  ok('⭐ แอนิเมชันรายการ/การ์ดใช้ transform อย่างเดียว ไม่ไล่ opacity',
     !/@keyframes njh-(item|feat|from-r|from-l)\s*{[^}]*opacity/.test(hcss));
  ok('ภาพการ์ดเมนูเป็น data-bg ไม่ใช่ <img> (ไม่ให้ทุกหน้าโหลดภาพเปล่าๆ)',
     /class="njh-feat-img" data-bg="\/photos\/menu\/[a-z]+\.webp"/.test(home) && !/<img[^>]*photos\/menu\//.test(home));
  ok('ไอคอนเมนูอยู่หลังชื่อในลิงก์ (<a ...><b>ชื่อ</b> ต้องคงเดิม)',
     /<li><a href="listings\.html"><b>ประกาศทั้งหมด<\/b><small>[^<]*<\/small><span class="njh-ic"/.test(home));
}
ok('⭐ ซ่อนแถวเมนูที่จอต่ำกว่า 1024px ไม่ใช่ 1280px เหมือนเดิม',
   /max-width:\s*1023px\s*\)\s*{[^}]*\.njh-nav\s*{\s*display:\s*none/.test(hcss));
ok('สถานะหน้าปัจจุบันผูกกับ [aria-current] ไม่ใช่คลาสที่ตั้งเอง',
   /\.njh-top\[aria-current="page"\]/.test(hcss));
ok('ปุ่มบนหัวเว็บสูงไม่ต่ำกว่า 44px', /\.njh-top\s*{[^}]*min-height:\s*44px/.test(hcss));
ok('โลโก้สูงไม่ต่ำกว่า 44px', /\.njh-brand\s*{[^}]*min-height:\s*44px/.test(hcss));
ok('ปุ่มฝากขายที่ดิน (CTA) สูงไม่ต่ำกว่า 44px', /\.njh-cta\s*{[^}]*min-height:\s*44px/.test(hcss));
ok('ชั้นความสูงของหัวเว็บอ่านจาก token', /z-index:\s*var\(--nj-z-header\)/.test(hcss));
ok('ค่าสีในหัวเว็บมาจาก token ไม่ใช่รหัสสีดิบ',
   !/#[0-9A-Fa-f]{6}/.test(hcss.replace(/\/\*[\s\S]*?\*\//g, '')));

console.log('\n10) ลิ้นชักจอเล็กต้องได้เมนูชุดเดียวกัน');
const mjs = read('menu.js');
ok('อ่านกลุ่มจาก DOM จริง ไม่ได้พิมพ์รายการซ้ำ', /querySelectorAll\('\.njh-item'\)/.test(mjs));
ok('ทำหัวกลุ่มกับลูกให้ต่างกัน', /njmenu-group/.test(mjs) && /njmenu-sub/.test(mjs));
// ลิ้นชักมือถือแบบหีบเพลง (12 พ.ย. 2569)
ok('ลิ้นชัก: กลุ่มเป็นหีบเพลง หัวกลุ่มยังเป็นลิงก์ + ปุ่มกาง/พับมี aria-expanded',
   /njmenu-acc/.test(mjs) && /addLink\(top, 'njmenu-group', row\)/.test(mjs) && /njmenu-tog/.test(mjs) && /aria-expanded/.test(mjs));
ok('ลิ้นชัก: ไอคอนโคลนจากแผงเดสก์ท็อป ไม่พิมพ์ไอคอนซ้ำใน menu.js', /querySelector\('\.njh-ic'\)/.test(mjs) && !/<path d="M8 6h12/.test(mjs));
ok('ลิ้นชัก: ปิดแบบเลื่อนออกแล้วค่อยซ่อน · ลดการเคลื่อนไหว = ซ่อนทันที',
   /njmenu-closing/.test(mjs) && /prefers-reduced-motion/.test(mjs));
{
  const mcss = read('menu.css');
  ok('ลิ้นชัก: ระหว่างเลื่อนออกกดไม่ได้ (pointer-events:none)', /\.njmenu-panel\.njmenu-closing\s*{[^}]*pointer-events:\s*none/.test(mcss));
  ok('ลิ้นชัก: แอนิเมชันแถว/รายการเลื่อนด้วย transform ไม่ไล่ opacity',
     !/@keyframes njmenu-(row|sub|in|out)\s*{[^}]*opacity/.test(mcss));
}
ok('⭐ ลิ้นชักหยิบเฉพาะรายการใน <li> (ไม่เอาลิงก์ "ดูทั้งหมด"/การ์ดภาพของเมกะเมนูไปซ้ำ)',
   /querySelectorAll\('\.njh-panel li > a'\)/.test(mjs));
ok('ยกสถานะหน้าปัจจุบันไปลิ้นชักด้วย', /aria-current/.test(mjs));
ok('⭐ กันลิงก์พอร์ทัลซ้ำหลังย้ายเข้า <nav>', /portal = null/.test(mjs));
ok('รู้จักปุ่มหลักของหัวเว็บชุดใหม่', /'\.njh-cta'/.test(mjs));
ok('ยังไม่ได้เขียนเลข breakpoint ทับลงในไฟล์', /getComputedStyle\(nav\)\.display/.test(mjs));

console.log('\n11) คอมโพเนนต์กลางครบตามโจทย์งานที่ 1');
const ccss = read('components.css');
[['Button', '.nj-btn'], ['Form', '.nj-input'], ['Card', '.nj-card'], ['Badge', '.nj-badge'],
 ['Alert', '.nj-alert'], ['Modal', '.nj-modal'], ['Loading', '.nj-skeleton'],
 ['Empty State', '.nj-empty'], ['Error State', '.nj-errorstate']]
  .forEach(p => ok('มีคอมโพเนนต์ ' + p[0], ccss.indexOf(p[1]) >= 0));
ok('⭐ ไม่มีรหัสสีดิบในคอมโพเนนต์ (ต้องมาจาก token)',
   !/#[0-9A-Fa-f]{6}/.test(ccss.replace(/\/\*[\s\S]*?\*\//g, '')));
ok('ปุ่มสูงไม่ต่ำกว่า 44px', /\.nj-btn\s*{[^}]*min-height:\s*44px/.test(ccss));
ok('ช่องกรอกตัวอักษรไม่ต่ำกว่า 16px (กัน iOS ซูมเอง)', /font-size:\s*16px/.test(ccss));
ok('เคารพ prefers-reduced-motion', /prefers-reduced-motion/.test(ccss));

console.log('\n12) หน้า 404 ใช้ที่อยู่แบบเต็มจากรากทั้งหมด');
// GitHub Pages เสิร์ฟ 404.html ที่ที่อยู่ที่คนเปิดมา — เปิด /journal/<slug>/ ที่ไม่มีอยู่แล้ว
// ที่อยู่แบบย่อ (tokens.css) กลายเป็น /journal/<slug>/tokens.css → หน้าไม่มีสไตล์ (เจอจริง 29 ก.ย. 2569)
const rel404 = (html['404.html'].match(/\s(?:href|src)="(?!https?:|\/\/|#|mailto:|tel:|data:|\/)[^"]+"/g) || []);
ok('⭐ 404.html ไม่มี href/src แบบย่อ', rel404.length === 0, rel404.slice(0, 3).join(' '));
ok('แถบคุกกี้ลิงก์ไป /cookie.html (ใช้ได้ทุกโฟลเดอร์)', read('analytics.js').includes('href="/cookie.html"'));

console.log('\n13) ตัวสลับภาษา ไทย / EN / 中文 (nj-lang.js · 8 ธ.ค. 2569)');
// เลือกภาษาแล้วข้อความบนหน้าทั้งหมดถูกส่งไปแปลที่ Google → หน้าที่แสดงข้อมูลส่วนบุคคลต้องไม่มีตัวสลับเลย
// (*) อ่านรายชื่อจาก build/pages.js ตรงๆ ไม่พิมพ์ซ้ำ · แต่หน้าที่ "ต้องอยู่ในรายการเสมอ" ล็อกไว้ที่นี่
const noLang = (function () {
  const m = /const NO_LANG = new Set\(\[([^\]]*)\]\)/.exec(read('build/pages.js'));
  return m ? m[1].split(',').map(x => x.trim().replace(/^'|'$/g, '')).filter(Boolean) : [];
})();
['portal.html', 'verify.html', 'unsubscribe.html', 'notify.html', 'deal.html', 'quote.html',
 'package-order.html', 'room.html', 'inspect.html', 'shortlist.html'].forEach(f => {
  ok('⛔ ' + f + ' อยู่ใน NO_LANG (ข้อมูลส่วนบุคคล/เปิดด้วยตั๋ว)', noLang.indexOf(f) >= 0, noLang.join(', '));
});
const langTags = f => ({
  slot: /<span class="njh-lang" data-nj-lang-slot><\/span>/.test(html[f]),
  css: /<link rel="stylesheet" href="\/?nj-lang\.css">/.test(html[f]),
  js: /<script src="\/?nj-lang\.js" defer><\/script>/.test(html[f])
});
pages.forEach(f => {
  const t = langTags(f);
  if (noLang.indexOf(f) >= 0) {
    ok('⛔ ' + f + ' ไม่มีช่องปุ่ม/สไตล์/สคริปต์ตัวสลับภาษาเลย', !t.slot && !t.css && !t.js, JSON.stringify(t));
  } else {
    ok(f + ' มีช่องปุ่ม + nj-lang.css + nj-lang.js ครบ', t.slot && t.css && t.js, JSON.stringify(t));
    // ช่องปุ่มต้องอยู่นอก <nav> — ลิ้นชักมือถือ (menu.js) คัดลอกทุกอย่างใน <nav>
    const nav = (html[f].match(/<nav class="njh-nav"[\s\S]*?<\/nav>/) || [''])[0];
    ok(f + ' ช่องปุ่มภาษาอยู่นอก <nav>', nav.indexOf('data-nj-lang-slot') < 0);
  }
});
ok('ไฟล์ nj-lang.js / nj-lang.css มีอยู่จริง', fs.existsSync(path.join(__dirname, 'nj-lang.js')) && fs.existsSync(path.join(__dirname, 'nj-lang.css')));
// ไม่แปลแชท (เจ้าของสั่ง) — njchat.js ตั้ง className ทับคลาสที่ nj-lang.js เติมให้ จึงต้องใส่ notranslate เองทุกกล่อง
const chatSrc = read('njchat.js');
['njchat njchat-full', 'njchat-launcher', 'njchat njchat-panel'].forEach(c => {
  ok('แชท .' + c.split(' ').pop() + ' ติด notranslate', chatSrc.indexOf("className = '" + c + " notranslate'") >= 0);
});
// สำเนาในธีม WP ควรตรงกับที่นี่ (ไฟล์เดียวกัน 3 เว็บ) · ไม่เจอโฟลเดอร์ธีม = ข้ามเงียบๆ (CI ไม่มีธีม)
const themeDir = path.join(__dirname, '..', 'nj-website-child-theme', 'njandconsulting-v2', 'assets');
if (fs.existsSync(path.join(themeDir, 'nj-lang.js'))) {
  const norm = s => s.replace(/\r\n/g, '\n');
  ['nj-lang.js', 'nj-lang.css'].forEach(f => {
    // เตือนอย่างเดียว ไม่นับเป็นไม่ผ่าน — สองสำเนาอยู่คนละ repo และขึ้นเว็บคนละจังหวะ (ธีมรอเจ้าของอัปเอง)
    if (norm(read(f)) !== norm(fs.readFileSync(path.join(themeDir, f), 'utf8'))) console.log('  ⚠ ' + f + ' ไม่ตรงกับสำเนาในธีม njandconsulting-v2 — คัดลอกให้ตรงกันก่อนอัปธีมรอบถัดไป');
  });
}

console.log('\n' + (fail ? '❌' : '✅') + ' header: ผ่าน ' + pass + ' · ไม่ผ่าน ' + fail);
process.exit(fail ? 1 : 0);
