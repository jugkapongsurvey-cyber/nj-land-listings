// วันเวลาที่อยากเข้าชมในฟอร์มสนใจแปลง (26 ธ.ค. 69 · ระบบ sw v363 · สวิตช์ visit_request)
// รันด้วย:  node visitask.test.js
// กติกา: เป็น "คำขอ" จนกว่าทีมยืนยัน · ไม่บังคับ · ช่องขึ้นเฉพาะเมื่อระบบบอกว่าเปิด · กฎเวลามาจากระบบเท่านั้น
const fs = require('fs'), path = require('path');
const svc = fs.readFileSync(path.join(__dirname, 'njservices.js'), 'utf8').replace(/\r\n/g, '\n');
const land = fs.readFileSync(path.join(__dirname, 'land.js'), 'utf8');
let pass = 0, fail = 0;
const ok = (n, c, x) => { if (c) pass++; else { fail++; console.log('  ✗ ' + n + (x !== undefined ? '  → ' + String(x).slice(0, 300) : '')); } };
const cut = (a, b) => svc.slice(svc.indexOf(a), svc.indexOf(b));
const V = new Function(cut('  function esc(s) {', '  function providerOf') + cut('  function visitHtml(o)', '  // ---------- ทำเนียบบริษัทพันธมิตร') + '\nreturn {visitHtml,visitCheck,visitDone};')();
const o = { on: true, min: '2026-12-26', max: '2027-03-26', times: ['08:00', '09:30'] };
const now = Date.parse('2026-12-26T10:00:00+07:00');

const h = V.visitHtml(o);
ok('ช่องวันใช้ช่วงจากระบบ + เวลาตามรายการ', /type="date"[^>]*min="2026-12-26" max="2027-03-26"/.test(h) && (h.match(/<option/g) || []).length === 3);
ok('⭐ บอกว่าไม่บังคับ และยังไม่ใช่นัดหมาย', /ไม่บังคับ/.test(h) && /เป็นคำขอ ยังไม่ใช่นัดหมาย/.test(h) && !/required/.test(h));
ok('ค่าจากระบบถูก escape', !/<b>x/.test(V.visitHtml({ min: '"><b>x', max: '', times: ['<b>x'] })));
ok('⭐ ไม่กรอก = ไม่ส่งและไม่ขวาง', V.visitCheck(o, '', '', now) === null);
ok('กรอกช่องเดียว = ให้แก้ตรงช่องที่ขาด', /visitTime/.test(V.visitCheck(o, '2026-12-27', '', now).sel) && /visitDate/.test(V.visitCheck(o, '', '09:30', now).sel));
ok('⭐ ผ่านไปแล้ว (เวลาไทย) / ไกลเกิน = ไม่ส่ง', /ผ่านไปแล้ว/.test(V.visitCheck(o, '2026-12-26', '09:30', now).text) && /ผ่านไปแล้ว/.test(V.visitCheck(o, '2026-12-25', '09:30', now).text) && /26 มี\.ค\. 2570/.test(V.visitCheck(o, '2027-03-27', '09:30', now).text));
ok('ค่าถูก', JSON.stringify(V.visitCheck(o, '2026-12-27', '09:30', now)) === '{"value":{"date":"2026-12-27","time":"09:30"}}');

const good = V.visitDone(true, { ok: true, date: '2026-12-27', time: '09:30' });
ok('⭐ ส่งแล้ว: รับคำขอ ยังไม่ใช่นัด', /รับคำขอเข้าชม/.test(good) && /27 ธ\.ค\. 2569 เวลา 09:30/.test(good) && /ยังไม่ใช่นัดหมาย/.test(good) && !/นัดสำเร็จ|ยืนยันนัดแล้ว|จองแล้ว/.test(good));
ok('⭐ ระบบไม่รับหรือเป็นรุ่นเก่า = บอกว่าไม่ถูกบันทึก', [{ ok: false, code: 'PAST' }, undefined, null].every(v => /ยังไม่ถูกบันทึก/.test(V.visitDone(true, v)) && !/รับคำขอ/.test(V.visitDone(true, v))));
ok('ไม่ได้ขอ = ข้อความเดิม', V.visitDone(false, undefined) === '');
ok('⛔ ไม่มีคำต้องห้าม', !/เร็วขึ้น|ไม่กี่นาที/.test(h + good));

ok('⭐ ช่องอยู่ในฟอร์มหน้าแปลงฟอร์มเดียว ซ่อนไว้ก่อน', (svc.match(/<div data-njsv-visit hidden>/g) || []).length === 1 && cut('function briefHtml', '// ---------- วันเวลาที่อยากเข้าชม').includes('data-njsv-visit'));
ok('⭐ วาดเฉพาะเมื่อระบบตอบ on และโหลดพลาดแล้วเงียบ', /visit-options'\)[\s\S]{0,120}if \(!o \|\| !o\.on/.test(svc) && /visitOpt = o;\n      \}\)\.catch\(function \(\) \{\}\)/.test(svc));
ok('ส่ง body.visit เฉพาะเมื่อกรอก', /if \(visit\) body\.visit = visit\.value;/.test(svc));
ok('⛔ ไม่เก็บสำเนารายการเวลาหรือจำนวนวัน', !/'08:00'|'17:30'|\b90\b/.test(svc));
ok('⛔ ฟอร์มที่ส่งตรงถึงเจ้าของไม่มีช่องนี้', !/visitDate|visit-options/.test(land));

console.log('\n== สรุป visitask: ผ่าน ' + pass + ' · ไม่ผ่าน ' + fail + ' ==');
process.exit(fail ? 1 : 0);
