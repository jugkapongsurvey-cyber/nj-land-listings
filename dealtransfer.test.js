// กล่องเตรียมโอนในหน้าติดตามของผู้ซื้อ (28 ธ.ค. 69 · ระบบ sw v375 · สวิตช์ transactions)
// รันด้วย:  node dealtransfer.test.js
// กติกา: แสดงเฉพาะที่ระบบส่งมา · ระบบรุ่นเก่าหรือปิดสวิตช์ = หน้าเดิมทุกตัวอักษร
const fs = require('fs'), path = require('path');
const src = fs.readFileSync(path.join(__dirname, 'deal.js'), 'utf8').replace(/\r\n/g, '\n');
let pass = 0, fail = 0;
const ok = (n, c, x) => { if (c) pass++; else { fail++; console.log('  ✗ ' + n + (x !== undefined ? '  → ' + String(x).slice(0, 300) : '')); } };
const body = src.slice(src.indexOf("  var STEPS = ["), src.indexOf('  function noTicketHtml()'));
const page = new Function('w', body + '\nreturn pageHtml;')({});
const dl = { id: 'DL-1', steps: [], progress: { done: 3, total: 11 } };
const tr = { apptDate: '2027-01-15', byDate: '', items: [{ label: '<b>บัตร', done: true }, { label: 'ข้อสอง', done: false }] };
const box = p => p.slice(p.indexOf('<section class="dl-tr"'), p.indexOf('</section>'));

const old = page(dl), h = page(Object.assign({ transfer: tr }, dl)), b = box(h);
ok('⭐⭐ ไม่มีช่อง transfer = ไม่มีกล่อง', !/dl-tr|เตรียมโอนกรรมสิทธิ์/.test(old) && page(Object.assign({ transfer: null }, dl)) === old);
ok('⭐ ส่วนอื่นของหน้าไม่เปลี่ยน', h.replace(b + '</section>', '') === old);
ok('วันเป็นไทย ช่องว่างบอกว่ายังไม่ได้ระบุ', /15 ม\.ค\. 2570/.test(b) && /วันครบกำหนดโอน<\/dt><dd>ยังไม่ได้ระบุ/.test(b), b);
ok('⭐ ทุกข้อมีสถานะเป็นข้อความ', /1 จาก 2/.test(b) && (b.match(/<li/g) || []).length === 2 && /✓ เรียบร้อย/.test(b) && /ยังไม่เรียบร้อย/.test(b));
ok('ค่าจากระบบถูก escape', !/<b>บัตร/.test(b) && /&lt;b&gt;บัตร/.test(b));
ok('⭐ บอกว่าเป็นรายการทั่วไป ให้ยืนยันกับสำนักงานที่ดินหรือทีมงาน', /รายการทั่วไป/.test(b) && /สำนักงานที่ดินหรือทีมงาน/.test(b));
ok('ไม่มีรายการ = ยังแสดงวัน ไม่วาดรายการว่าง', (x => /วันนัดโอน/.test(x) && !/<ul>|0 จาก 0/.test(x))(box(page(Object.assign({ transfer: { apptDate: '', byDate: '', items: [] } }, dl)))));
ok('⛔ ช่องเกินที่หลุดมาไม่ถูกวาด', !/ลับ/.test(page(Object.assign({ transfer: Object.assign({ note: 'ลับ', items: [{ label: 'ก', done: true, note: 'ลับ', by: 'ลับ' }] }, {}) }, dl))));
ok('⛔ ไม่มีคำต้องห้าม และไม่บอกว่ารอ', !/เร็วขึ้น|ไม่กี่นาที|รับประกัน|รออยู่/.test(b));

console.log('\n== สรุป dealtransfer: ผ่าน ' + pass + ' · ไม่ผ่าน ' + fail + ' ==');
process.exit(fail ? 1 : 0);
