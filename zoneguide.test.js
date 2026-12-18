require('./build/testhtml'); // ตัดเลขเวอร์ชัน ?v= ท้ายไฟล์ CSS/JS ก่อนเทสต์อ่าน HTML (build/assetver.js)
// ทดสอบคู่มือผังสี (zoneguide.js) + ทางเข้าบน tools.html และในแชท
// รันด้วย:  node zoneguide.test.js
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const W = __dirname;
const read = f => fs.readFileSync(path.join(W, f), 'utf8');

// โหลดในกล่องเดียวกันแบบหน้าเว็บจริง — zoneguide อ่านสีผังจาก NJVocab (landvocab.js ต้องมาก่อน)
global.window = {};
new Function(read('landvocab.js'))();
new Function(read('zoneguide.js'))();
const G = global.window.NJZoneGuide;
const V = global.window;

let pass = 0, fail = 0;
function ok(label, cond, extra) {
  if (cond) pass++;
  else { fail++; console.log('  ✗ ' + label + (extra !== undefined ? '  → ' + JSON.stringify(extra) : '')); }
}

console.log('\n1) ข้อมูลในคู่มือ');
const keys = G.ZONES.map(z => z.key);
const vocabKeys = Object.keys(V.NJVocab.ZONE_TH);
ok('คีย์ตรงกับ NJVocab.ZONE_TH ทั้งชุดและลำดับ', JSON.stringify(keys) === JSON.stringify(vocabKeys), [keys, vocabKeys]);
ok('ทุกสีมีชื่อ สีตามกฎหมาย การใช้ และข้อจำกัด', G.ZONES.every(z => z.name && z.law && z.use && z.watch && z.codes));
ok('รหัสสีอ่านจาก NJVocab ที่เดียว (ไม่มีรหัสสีซ้ำในไฟล์คู่มือ)', !/#[0-9A-Fa-f]{6}/.test(read('zoneguide.js').replace(/#FFFFFF|#8798A9/g, '')));
ok('NJVocab มีรหัสสีครบทุกคีย์', vocabKeys.every(k => /^#[0-9A-F]{6}$/i.test(V.NJVocab.ZONE_HEX[k])), V.NJVocab.ZONE_HEX);
ok('เขียวลายขาวถูกทำเครื่องหมายว่าเป็นลายทแยงใน NJVocab', V.NJVocab.ZONE_HATCH.green_diag === true && !V.NJVocab.ZONE_HATCH.green);
ok('คำสีสั้น (zoneShort) ตัดจาก ZONE_TH', V.NJVocab.zoneShort('yellow') === 'เหลือง' && V.NJVocab.zoneShort('green_diag') === 'เขียวลายขาว');
ok('ชื่อประเภทตรงกับคำใน NJVocab (ส่วนหลัง " — ")',
   G.ZONES.filter(z => z.key !== 'blue' && z.key !== 'other').every(z => V.NJVocab.ZONE_TH[z.key].indexOf(z.name) >= 0),
   G.ZONES.map(z => [z.name, V.NJVocab.ZONE_TH[z.key]]));
ok('เขียวลายขาววาดเป็นลายทแยง ส่วนเขียวทึบไม่', G.hatchOf('green_diag') === true && G.hatchOf('green') === false);
ok('ชื่อสีตามกฎกระทรวงของเขียวลายขาว', /เส้นทแยงสีเขียว/.test(G.ZONES.find(z => z.key === 'green_diag').law));

console.log('\n2) ห้ามรับปาก');
const text = G.ZONES.map(z => z.use + ' ' + z.watch + ' ' + z.name).join(' ') + ' ' + G.html();
['สร้างได้แน่นอน', 'ทำได้แน่นอน', 'รับประกัน', 'การันตี', 'ถูกต้องตามกฎหมายแน่นอน', 'ไม่มีข้อห้าม'].forEach(w => {
  ok('ไม่มีคำว่า "' + w + '"', text.indexOf(w) < 0);
});
ok('คำเตือนบอกว่าต่างกันตามผัง และต้องตรวจกับหน่วยงาน', /ต่างกันตามผัง/.test(G.DISCLAIM) && /ต้องตรวจกับ/.test(G.DISCLAIM));
const h = G.html();
ok('คำเตือนขึ้นในหน้าคู่มือ', h.indexOf(G.DISCLAIM.slice(0, 40)) >= 0);
ok('บอกว่าข้อมูลหน่วยงานใช้อ้างอิงทางกฎหมายไม่ได้', /ไม่ใช้อ้างอิงทางกฎหมาย/.test(h));
// ⚠️ เจ้าของกิจการยกเลิกหนังสือขออนุญาตแสดงผังเมืองทั้งสองฉบับเมื่อ 22 ก.ย. 69 แล้วใช้ทางลิงก์ออกถาวร
//    ข้อความนี้จึงต้องอยู่ในหน้า ไม่ใช่แค่ในคอมเมนต์ — ผู้ใช้ต้องอ่านออกว่าเป็นการตัดสินใจ ไม่ใช่ของที่ยังทำไม่เสร็จ
ok('บอกในหน้าว่าเว็บนี้ไม่แสดงภาพผังเมืองเอง', /ไม่ได้แสดงภาพผังเมืองเอง/.test(G.NO_MAP) && h.indexOf(G.NO_MAP.slice(0, 40)) >= 0);
ok('เหตุผลพูดถึงทั้งหนังสืออนุญาตและความใหม่ของข้อมูล', /หนังสืออนุญาต/.test(G.NO_MAP) && /ไม่ใช่ฉบับล่าสุด/.test(G.NO_MAP));
ok('ไม่มีภาพผังของหน่วยงานฝังอยู่ในไฟล์คู่มือ',
   !/<iframe|<img|cityplan|dptgis|MapServer|WMS/i.test(read('zoneguide.js').replace(/\/\*[\s\S]*?\*\//g, '').replace(/^[ 	]*\/\/.*$/gm, '')));

console.log('\n3) ลิงก์ตรวจผัง');
ok('ทุกลิงก์เป็น https ของหน่วยงานรัฐ (.go.th)', G.CHECK_LINKS.every(l => /^https:\/\/[^/]+\.go\.th\//.test(l.url)), G.CHECK_LINKS.map(l => l.url));
ok('มีลิงก์ระบบของกรมโยธาฯ', G.CHECK_LINKS.some(l => /landuseplan\.dpt\.go\.th/.test(l.url)));
ok('ร่างผัง กทม. ติดป้ายร่าง', G.CHECK_LINKS.filter(l => /bmaplanning/.test(l.url)).every(l => l.draft) && /ร่าง ยังไม่มีผลบังคับใช้/.test(h));
ok('ลิงก์ออกนอกเว็บมี noopener noreferrer', (h.match(/target="_blank"/g) || []).length === (h.match(/rel="noopener noreferrer"/g) || []).length);
ok('ปุ่มให้ทีมตรวจไปที่ฟอร์มตรวจทรัพย์พร้อมหัวข้อผังเมือง', /href="verify\.html\?topic=zoning#form"/.test(h));
const vjs = read('verify.js');
ok('verify.js รู้จักหัวข้อ zoning', /PREFILL_TOPICS = \{[\s\S]*?zoning:/.test(vjs));
ok('verify.js รับ topic เฉพาะคีย์ในรายการ (hasOwnProperty)', /hasOwnProperty\.call\(PREFILL_TOPICS, topic\)/.test(vjs));
ok('verify.js ไม่ทับข้อความที่ลูกค้าพิมพ์ไว้', /!form\.elements\.note\.value/.test(vjs));

console.log('\n4) กติกาในไฟล์');
const src = read('zoneguide.js').replace(/\/\*[\s\S]*?\*\//g, '');
ok('ไม่ดึงข้อมูลจากภายนอก', !/fetch\(|XMLHttpRequest|longdo|dptgis|arcgis/i.test(src));
ok('mount คืน false เมื่อไม่มี element', G.mount(null) === false);

console.log('\n5) หน้าเว็บ');
const tools = read('tools.html');
const toolsJs = read('tools.js');
ok('tools.html มีส่วน #zoning + โหลดไฟล์ครบ', /id="zoning"/.test(tools) && /zoneguide\.js/.test(tools) && /zoneguide\.css/.test(tools));
ok('มีลิงก์กระโดดไป #zoning', /href="#zoning"/.test(tools));
ok('tools.js mount คู่มือ', /NJZoneGuide\.mount\(/.test(toolsJs));
ok('zoneguide.js โหลดก่อน tools.js', tools.indexOf('zoneguide.js') < tools.indexOf('tools.js"'));
const ag = read('agencies.js');
ok('หน้าทรัพย์หน่วยงานลิงก์ระบบตรวจผังของกรมฯ', /landuseplan\.dpt\.go\.th\/main/.test(ag));

console.log('\n5b) กล่องผังเมืองรายแปลง (plotHtml · ขั้น 5 ระบบรับทรัพย์)');
{
  const strip = h => h.replace(/<[^>]+>/g, ' ');
  const full = G.plotHtml({ zoneColor: 'green', zoning: '3.13 ชนบทและเกษตรกรรม', province: 'นครปฐม', lat: 13.8199, lng: 100.0621 });
  ok('มีผังสี: ขึ้นชื่อผัง + ที่มาว่าทีมบันทึก', /ผังเขียว · ชนบทและเกษตรกรรม/.test(full) && /ทีมงานอ่านผังเมืองแล้วบันทึกไว้/.test(full), full);
  ok('มีผังสี: ขึ้นข้อความผังเมืองรวมที่ทีมบันทึก', /ผังเมืองรวมที่ทีมบันทึก/.test(full) && /3\.13 ชนบทและเกษตรกรรม/.test(full));
  ok('มีผังสี: คำอธิบายภาพรวมจากคู่มือ + DISCLAIM', full.indexOf(G.ZONES.find(z => z.key === 'green').use) >= 0 && full.indexOf(G.DISCLAIM) >= 0);
  ok('ข้อความ "ใช้อ้างอิงทางกฎหมายไม่ได้" ขึ้นเสมอ', /ใช้อ้างอิงทางกฎหมายไม่ได้/.test(full) && full.indexOf(G.LEGAL) >= 0);
  ok('ปุ่มคัดลอกพิกัด 6 ตำแหน่ง', /class="ldz-copy" data-pin="13\.819900, 100\.062100"/.test(full), full);
  ok('พิกัดไม่ให้ Google แปล', /<span class="notranslate">13\.819900, 100\.062100<\/span>/.test(full));
  ok('ลิงก์ทั่วประเทศครบ ไม่มีลิงก์ กทม./นนทบุรี เมื่อแปลงอยู่นครปฐม',
     /landuseplan\.dpt\.go\.th/.test(full) && /plludds\.dpt\.go\.th/.test(full) && !/bangkok\.go\.th/.test(full) && !/nont-pro/.test(full));
  ok('ทุกลิงก์เปิดแท็บใหม่ + noopener', (full.match(/<a href="https:/g) || []).length === (full.match(/target="_blank" rel="noopener noreferrer"/g) || []).length);
  ok('ไม่มีภาพผัง/iframe/ชั้นแผนที่', !/<img|<iframe|<object|<embed|<svg|<canvas/i.test(full));
  ok('สวอตช์สีอ่านจาก NJVocab', full.indexOf(V.NJVocab.ZONE_HEX.green) >= 0);
  const bkk = G.plotHtml({ zoneColor: 'red', province: 'กรุงเทพมหานคร' });
  ok('กรุงเทพฯ: มีลิงก์ กทม. + ร่างติดป้าย', /webportal\.bangkok\.go\.th/.test(bkk) && /bmaplanning/.test(bkk) && /ร่าง ยังไม่มีผลบังคับใช้/.test(bkk));
  const non = G.plotHtml({ zoneColor: 'yellow', province: 'นนทบุรี' });
  ok('นนทบุรี: มีลิงก์นนทบุรี ไม่มี กทม.', /nont-pro/.test(non) && !/bangkok\.go\.th/.test(non));
  const diag = G.plotHtml({ zoneColor: 'green_diag' });
  ok('เขียวลายขาววาดเป็นลายทแยง', /repeating-linear-gradient\(135deg/.test(diag));
  const oth = G.plotHtml({ zoneColor: 'other', zoning: 'ผังสีชมพู ชุมชน' });
  ok('อื่นๆ/นอกเขตผัง: หัวกล่องไม่ซ้ำคำ ไม่ขึ้นชื่อสีตามกฎกระทรวง', /<b>อื่นๆ \/ นอกเขตผังเมืองรวม<\/b>/.test(oth) && !/ชื่อสีตามกฎกระทรวง/.test(oth), oth);
  const none = G.plotHtml({ province: 'ระยอง', lat: 12.7, lng: 101.2 });
  ok('ไม่มีข้อมูลผัง: ไม่มีกล่องผังสีของทีม', !/ldz-team/.test(none) && !/ผังเมืองรวมที่ทีมบันทึก/.test(none));
  ok('ไม่มีข้อมูลผัง: ยังมีทางไปตรวจ + คัดลอกพิกัด + ข้อความกฎหมาย',
     /ตรวจผังเมืองที่หน่วยงาน/.test(none) && /ldz-copy/.test(none) && /ใช้อ้างอิงทางกฎหมายไม่ได้/.test(none));
  ok('ไม่มีข้อมูลผัง: ไม่เขียนว่า "ไม่ผ่าน"/"ไม่มีผังสี"', !/ไม่ผ่าน|ไม่มีผังสี|ยังไม่มีข้อมูล/.test(strip(none)));
  const bogus = G.plotHtml({ zoneColor: 'pink<script>' });
  ok('ค่าผังสีที่ไม่รู้จัก = ไม่เดาสี ไม่มีกล่องทีม', !/ldz-team/.test(bogus) && !/<script/.test(bogus));
  const planOnly = G.plotHtml({ zoning: '<b>ย.2</b>' });
  ok('มีแค่ข้อความผังเมืองรวม: แสดง + escape แต่ไม่มีคำอธิบายผังสี', /&lt;b&gt;ย\.2&lt;\/b&gt;/.test(planOnly) && planOnly.indexOf(G.DISCLAIM) < 0);
  ok('ไม่มีหมุด: ไม่มีปุ่มคัดลอก', !/ldz-copy/.test(G.plotHtml({})) && !/ldz-copy/.test(G.plotHtml({ lat: 0, lng: 0 })) &&
     !/ldz-copy/.test(G.plotHtml({ lat: null, lng: 100 })) && !/ldz-copy/.test(G.plotHtml({ lat: 'x', lng: 'y' })) && !/ldz-copy/.test(G.plotHtml({ lat: 95, lng: 100 })));
  const all = [full, bkk, non, diag, none, planOnly].join(' ');
  ['สร้างได้แน่นอน', 'ทำได้แน่นอน', 'รับประกัน', 'การันตี', 'เร็วขึ้น', 'ไม่กี่นาที', 'กำไร', 'ผลตอบแทน', 'ค่านายหน้า'].forEach(w =>
    ok('กล่องรายแปลงไม่มีคำ "' + w + '"', all.indexOf(w) < 0));
  const lsrc = read('land.js');
  ok('land.js เรียก plotHtml ด้วย zoneColor/zoning/province/pinLat/pinLng เท่านั้น',
     /Z\.plotHtml\(\{ zoneColor:L\.zoneColor, zoning:L\.zoning, province:L\.province, lat:L\.pinLat, lng:L\.pinLng \}\)/.test(lsrc));
  ok('land.js ไม่อ่าน zoneInfo', !/zoneInfo/.test(lsrc.replace(/\/\/.*$/gm, '')));
  const lhtml = read('land.html');
  ok('land.html โหลด zoneguide.js หลัง landvocab.js และก่อน land.js',
     lhtml.indexOf('landvocab.js') < lhtml.indexOf('zoneguide.js') && lhtml.indexOf('zoneguide.js') < lhtml.indexOf('"land.js'));
}

console.log('\n6) แชท');
const w = { NJ_API_BASE: 'http://x', console, Promise, setTimeout, location: { pathname: '/tools.html', search: '' }, fetch: () => Promise.reject(new Error('no net')) };
w.window = w;
const ctx = vm.createContext(w);
['landvocab.js', 'listingcard.js', 'njchat.js'].forEach(f => vm.runInContext(read(f), ctx, { filename: f }));
const C = w.NJChat;
C._setListings([]);
(async () => {
  const a = await C.route('ผังสีเหลืองคืออะไร');
  ok('"ผังสีเหลืองคืออะไร" → คู่มือผังสี', a && /tools\.html#zoning/.test(a.html), a && a.html);
  ok('คำตอบไม่ฟันธงว่าสร้างอะไรได้', a && /ตอบแทนไม่ได้/.test(a.html));
  ok('ปุ่มในแชทส่งหัวข้อผังเมืองไปฟอร์ม', a && /verify\.html\?topic=zoning#form/.test(a.html));
  const b = await C.route('อยากเช็คผังเมืองของที่ดินตัวเอง');
  ok('"เช็คผังเมือง" → คู่มือผังสี', b && /tools\.html#zoning/.test(b.html), b && b.html);
  const c = await C.route('ที่ดินผังสีเขียวสร้างโรงงานได้ไหม');
  ok('"ผังเขียวสร้างโรงงานได้ไหม" → ไม่ฟันธง ส่งคู่มือ', c && /tools\.html#zoning/.test(c.html), c && c.html);
  const d = await C.route('หาที่ดินผังเหลืองในปทุมธานี');
  ok('โจทย์ค้นแปลงตามสี ยังเข้าโหมดค้นเหมือนเดิม', !d || !/tools\.html#zoning/.test(d.html), d && d.html);

  console.log('\n' + (fail ? '❌' : '✅') + ' zoneguide: ผ่าน ' + pass + ' · ไม่ผ่าน ' + fail);
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
