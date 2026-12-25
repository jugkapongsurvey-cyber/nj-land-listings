// ช่อง "ต้องการซื้อหรือเช่า" ในหน้าฝากหาที่ดิน (25 ธ.ค. 69) — node wanteddeal.test.js
const fs = require('fs'), path = require('path'), vm = require('vm');
const read = f => fs.readFileSync(path.join(__dirname, f), 'utf8').replace(/\r\n/g, '\n');
let pass = 0, fail = 0;
function check(n, c, x) { if (c) { pass++; console.log('  ✓ ' + n); } else { fail++; console.log('  ✗ ' + n + (x ? ' — ' + x : '')); } }
const H = read('wanted.html'), J = read('wanted.js');
const radios = H.match(/<input type="radio" name="deal"[^>]*>/g) || [];
check('มีสามตัวเลือก buy · rent · ว่าง', radios.map(r => (r.match(/value="([^"]*)"/) || [])[1]).join('|') === 'buy|rent|', radios.join(''));
check('⭐ ไม่เลือกไว้ล่วงหน้า และไม่บังคับ', radios.every(r => !/checked|required/.test(r)));
check('⭐ ส่ง deal ไปกับฟอร์ม และไม่เดาแทนเมื่อไม่เลือก', /deal: String\(fd\.get\('deal'\) \|\| ''\)/.test(J));
check('มาจากหน้าประกาศเช่า = เลือก "หาเช่า" ให้ ไม่ใส่ซ้ำในหมายเหตุ', /q\.get\('deal'\) === 'rent' && !form\.querySelector/.test(J) && !/สนใจเช่า/.test(J));

const grab = n => (J.match(new RegExp('function ' + n + '\\([\\s\\S]*?\\n\\}\\n')) || [''])[0];
let picked = null;
const els = { 'wt-budget-label': { textContent: '' }, 'wt-alert': { hidden: true }, 'wt-alert-consent': { checked: true }, 'wt-alert-email': { value: 'a@example.com' } };
const ctx = { alertOn: true, $: id => els[id] || null, document: { querySelector: () => (picked == null ? null : { value: picked }) } };
vm.createContext(ctx);
vm.runInContext((J.match(/var EMAIL_RE = [^\n]+\n/) || [''])[0] + grab('dealValue') + grab('syncDeal') + grab('alertValues'), ctx);
ctx.syncDeal();
check('ไม่เลือก = ป้ายงบปกติ และแสดงกล่องอีเมล', els['wt-budget-label'].textContent === 'งบประมาณ (บาท)' && els['wt-alert'].hidden === false);
picked = 'rent'; ctx.syncDeal();
check('⭐ หาเช่า = งบเป็นค่าเช่าต่อเดือน และซ่อนกล่องอีเมล', /ค่าเช่าต่อเดือน/.test(els['wt-budget-label'].textContent) && els['wt-alert'].hidden === true);
const areas = [{ province: 'ชลบุรี' }];
check('⭐ หาเช่า = ไม่ส่งคำขออีเมล แม้ติ๊กค้างไว้', ctx.alertValues({ deal: 'rent', areas }) === null);
check('หาซื้อ = ส่งคำขออีเมลได้ตามเดิม', (ctx.alertValues({ deal: 'buy', areas }) || {}).email === 'a@example.com');
picked = 'buy'; ctx.alertOn = false; ctx.syncDeal();
check('สวิตช์อีเมลปิด = กล่องยังซ่อน', els['wt-alert'].hidden === true);
console.log('\nผ่าน ' + pass + ' · ไม่ผ่าน ' + fail);
process.exit(fail ? 1 : 0);
