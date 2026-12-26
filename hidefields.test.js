// แปลงที่ทีมซ่อนราคา/ตำแหน่งแน่นอนจากหลังบ้าน (ระบบ sw v362 · สวิตช์ listing_hide)
// รันด้วย:  node hidefields.test.js
// เซิร์ฟเวอร์ตัดค่าให้แล้ว (ราคา = 0 · หมุด = null · nearby.groups = [] · plot โหมด shape · hidden:[...])
// หน้าที่ของเว็บ: ไม่ขึ้น "0 บาท" ไม่พาไปหัวข้อที่ไม่มี และบอกตรงๆ ว่าตำแหน่งเป็นค่าโดยประมาณ
const fs = require('fs'), path = require('path'), vm = require('vm');
const read = f => fs.readFileSync(path.join(__dirname, f), 'utf8');
let pass = 0, fail = 0;
const ok = (n, c, x) => { if (c) pass++; else { fail++; console.log('  ✗ ' + n + (x !== undefined ? '  → ' + String(x).slice(0, 300) : '')); } };
const ZERO = /(^|[^\d,.])0 ?(บาท|\/)|฿ ?0(?![\d,.])|NaN|undefined|null/;

const window = {}, document = {};
const ctx = vm.createContext({ window, document, console });
['landvocab.js', 'health.js', 'listingcard.js', 'parcelmap.js', 'landmeta.js'].forEach(f => vm.runInContext(read(f), ctx));
const NJL = window.NJListing;
const land = { province: 'ชลบุรี', amphoe: 'ศรีราชา', tambon: 'บางพระ', locality: 'ต.บางพระ อ.ศรีราชา จ.ชลบุรี', deedType: 'chanote', pinLat: null, pinLng: null,
  nearby: { total: 5, at: '2026-12-01', groups: [] }, health: { surveyed: true } };
const sell = { id: 'OP-1', type: 'sell', parcelInfo: 'ที่ดิน 1 ไร่', estValue: 0, pricePerWa: 0, pricePerRai: 0, pricePerSqm: 0, totalWa: 400, photos: [], tier: 1, rent: null, land, hidden: ['price', 'location'] };
const rent = Object.assign({}, sell, { id: 'OP-2', type: 'rent', rent: { monthly: 0, perWa: 0, perSqm: 0, perSqmBasis: 'land', terms: [], termsSource: '' } });

[sell, rent].forEach(l => {
  const h = NJL.card(NJL.normalize(l, 0));
  ok('การ์ด ' + l.type + ': ขึ้นติดต่อสอบถาม ไม่มี 0 บาท', /ติดต่อสอบถาม/.test(h) && !ZERO.test(h.replace(/<[^>]+>/g, ' ')), h);
  const M = window.NJLandMeta || vm.runInContext('typeof NJLandMeta!=="undefined"?NJLandMeta:null', ctx);
  const d = M.metaDesc(l, {});
  ok('คำบรรยาย SEO ' + l.type + ': ไม่มีราคา', !/ราคา \d|ค่าเช่า \d|บาท/.test(d), d);
});

const plot = { mode: 'shape', count: 3, areaWa: 100, sides: [], points: [{ p: '1', x: 0, y: 0 }, { p: '2', x: 20, y: 0 }, { p: '3', x: 0, y: 40 }] };
const P = window.NJParcelMap;
ok('แผนที่แนวเขต: แปลงปกติถ้อยคำเดิม', /ดูตำแหน่งแปลงได้จากแผนที่ด้านล่าง/.test(P.mapHtml(plot)));
ok('แผนที่แนวเขต: ซ่อนตำแหน่ง = ไม่พาไปหาแผนที่ด้านล่าง', !/แผนที่ด้านล่าง/.test(P.mapHtml(plot, true)) && /สอบถามทีมงาน/.test(P.mapHtml(plot, true)));

const env = L => (window.NJHealth.rowsOf(L) || []).map(r => JSON.stringify(r)).find(r => /สภาพแวดล้อม/.test(r)) || '';
ok('ตารางสุขภาพ: ไม่มีรายชื่อ = ไม่ชี้ไปหัวข้อที่ไม่ขึ้น', /5 แห่ง/.test(env(land)) && !/หัวข้อสถานที่ใกล้เคียง/.test(env(land)), env(land));
ok('ตารางสุขภาพ: มีรายชื่อ = ถ้อยคำเดิม', /หัวข้อสถานที่ใกล้เคียง/.test(env(Object.assign({}, land, { nearby: { total: 5, groups: [{ items: [{}] }] } }))));

// land.js เป็นสคริปต์ทั้งหน้า — ดึงเฉพาะฟังก์ชันแผนที่มาเรียกจริง
const src = read('land.js').replace(/\r\n/g, '\n');
const cut = (a, b) => src.slice(src.indexOf(a), src.indexOf(b));
const F = new Function('esc', cut('  function pinOf(L){', '  // สถานที่ใกล้เคียง — ข้อมูลจาก Google Places') + '\nreturn {mapHtml:mapHtml,locHidden:locHidden};')(String);
ok('หน้าแปลง: ซ่อน = "ตำแหน่งโดยประมาณ" ค้นด้วยชื่อตำบล ไม่มีปุ่มเส้นทาง', F.locHidden(sell) && /ตำแหน่งโดยประมาณ/.test(F.mapHtml(land, true)) && !/ld-map-open/.test(F.mapHtml(land, true)) && F.mapHtml(land, true).includes(encodeURIComponent('ต.บางพระ')));
ok('หน้าแปลง: แปลงที่ไม่มีหมุดแบบเดิมถ้อยคำเดิม', !F.locHidden({}) && !F.locHidden({ hidden: ['price'] }) && /ทำเลโดยประมาณ/.test(F.mapHtml(land, false)));
ok('หน้าแปลงส่งสถานะซ่อนให้แผนที่ทั้งสองจุด', /NJParcelMap\.mapHtml\(L\.plot,locHidden\(l\)\)/.test(src) && /mapHtml\(L,locHidden\(l\)\)/.test(src));
ok('หน้าสแตติก: ใส่ราคาเฉพาะเมื่อมากกว่า 0', !/add\('ราคา'/.test(read('build/properties.js').split('\n').filter(l => !/> 0/.test(l)).join('\n')) && /if \(Number\(l\.estValue\) > 0\) \{\s*\n\s*out\.offers/.test(read('build/properties.js').replace(/\r/g, '')));

ok('หน้ารวมแผนที่: ไม่บอกว่า "ยังไม่ได้ปักหมุด" เมื่อทีมเลือกซ่อนตำแหน่ง', NJL.normalize(sell, 0).hidden.join() === 'price,location' && NJL.normalize({ id: 'x' }, 0).hidden.length === 0 && /locHid \? ' แปลงไม่มีหมุดบนแผนที่/.test(read('listmap.js')));

console.log('\nผ่าน ' + pass + ' · ไม่ผ่าน ' + fail);
process.exit(fail ? 1 : 0);
