require('./build/testhtml'); // ตัดเลขเวอร์ชัน ?v= ท้ายไฟล์ CSS/JS ก่อนเทสต์อ่าน HTML (build/assetver.js)
/* หน้ารายละเอียดแปลง + การ์ดประกาศ + บันทึกแปลง (Sprint 3 · งานที่ 7–8) · เพิ่ม 2026-09-20
 *   รันด้วย:  node detail.test.js
 *
 * ทำไมต้องมี: รอบนี้แตะสามอย่างที่พังเงียบได้ง่ายที่สุด —
 *   (1) ลำดับโหลดสคริปต์ (listings.js อ่าน window.NJSave ตอนเริ่มทำงานทันที)
 *   (2) กับดัก MutationObserver ในตัวแปะปุ่มบนการ์ด
 *   (3) ชื่อเหตุการณ์สถิติที่ต้องตรงกันสองรีโป
 */
const fs = require('fs');
const path = require('path');
const read = f => fs.readFileSync(path.join(__dirname, f), 'utf8');

let pass = 0, fail = 0;
function ok(label, cond, extra) {
  if (cond) pass++;
  else { fail++; console.log('  ✗ ' + label + (extra !== undefined ? '  → ' + String(extra).slice(0, 170) : '')); }
}

const land = read('land.js');
const card = read('listingcard.js');
const save = read('save.js');
const ver = read('verified.js');
const lst = read('listings.js');
const ana = read('analytics.js');

console.log('\n1) การ์ดประกาศ (งานที่ 7)');
// ⚠️ รหัสทรัพย์ย้ายไปอยู่แถวท้ายการ์ด (.card-foot) ตามดีไซน์ใหม่ 2026-09-22 แต่ **ยังต้องเห็นด้วยตา**
//    เหตุผลเดิมไม่เปลี่ยน: ผู้ซื้อทักไลน์มาว่า "สนใจแปลงนึงในเว็บ" โดยไม่บอกว่าแปลงไหน
//    ทีมจับคู่กลับไม่ได้ เจ้าของที่ดินจึงไม่เคยรู้ว่ามีคนสนใจแปลงตัวเอง
ok('⭐ แสดงรหัสทรัพย์ให้ผู้ใช้เห็น', /รหัส <b>' \+ esc\(item\.id\)/.test(card));
// ⚠️ ดีไซน์ใหม่ไม่มีลิงก์ "ดูรายละเอียดแปลง" แยกต่างหาก — ชื่อแปลงเป็นลิงก์จริงแทน
//    สิ่งที่ข้อนี้คุ้มครองคือ "ต้องมีลิงก์จริงที่คีย์บอร์ดและโปรแกรมอ่านหน้าจอเดินไปถึงได้"
//    ไม่ใช่คลาสชื่อใดชื่อหนึ่ง · การ์ดที่กดได้ด้วยเมาส์อย่างเดียวคือการ์ดที่คนใช้คีย์บอร์ดเปิดไม่ได้
ok('⭐ มีลิงก์จริงไปหน้ารายละเอียด (ไม่ใช่กดได้ด้วยเมาส์อย่างเดียว)',
   /class="card-title"><a href="' \+ esc\(href\)/.test(card));
['listingcard.css', 'marketplace.css', 'njchat.css'].forEach(f => {
  const css = read(f);
  ok('สไตล์รหัสทรัพย์บนการ์ดอยู่ใน ' + f, /\.card-code|\.card-foot b/.test(css));
});
// ความต่างสีของป้ายระดับข้อมูล — ตรวจด้วยการคำนวณจริง ไม่ใช่จับคู่รหัสสีตายตัว
// (ของเดิมล็อกสตริง `#6B571E` ไว้ พอเปลี่ยนดีไซน์ก็แดงทั้งที่สีใหม่ยังผ่านเกณฑ์)
function lum(hex) {
  const v = [1, 3, 5].map(i => parseInt(hex.substr(i, 2), 16) / 255)
    .map(c => (c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4)));
  return 0.2126 * v[0] + 0.7152 * v[1] + 0.0722 * v[2];
}
function contrast(a, b) {
  const x = lum(a), y = lum(b);
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
}
const lcCss = read('listingcard.css');
function bgOf(cls) {
  const m = lcCss.match(new RegExp('\\.' + cls + '\\{background:(#[0-9a-fA-F]{6})\\}'));
  return m ? m[1] : '';
}
['badge-verified', 'badge-basic'].forEach(cls => {
  const bg = bgOf(cls);
  ok('อ่านสีพื้นของ .' + cls + ' ได้', !!bg, bg);
  // ป้ายบนรูปเป็นตัวอักษรขาว 12px ตัวหนา = ข้อความขนาดปกติ ต้องได้ 4.5:1 ขึ้นไป
  ok('⭐ .' + cls + ' ความต่างสีผ่าน AA (4.5:1)', bg && contrast('#ffffff', bg) >= 4.5,
     bg ? contrast('#ffffff', bg).toFixed(2) + ':1' : '');
});

console.log('\n2) ระดับการตรวจสอบ 1–2 (งานที่ 7 · ตัดจาก 5 ระดับ 1 ต.ค. 2569)');
[['owner', 'ยืนยันผู้มีสิทธิ์ประกาศ'], ['transfer', 'ข้อมูลและเอกสารพร้อมเข้าสู่ขั้นตอนซื้อขาย']].forEach(p => {
  ok('ระดับ ' + p[0] + ' ใช้ชื่อ "' + p[1] + '"',
     new RegExp("k: '" + p[0] + "',\\s*th: '" + p[1] + "'").test(ver));
});
ok('⭐ คีย์ของสองระดับที่เหลือไม่เปลี่ยน (owner · transfer)',
   ['owner', 'transfer'].every(k => ver.indexOf("k: '" + k + "'") >= 0));
ok('⭐ ระดับที่ถอดแล้ว (document · site · survey) ไม่อยู่ในบันได',
   ['document', 'site', 'survey'].every(k => ver.indexOf("k: '" + k + "'") < 0));
ok('มีเลขระดับกำกับชื่อ', /function levelName/.test(ver));
ok('ป้ายบนการ์ดบอกชื่อระดับที่ถึงแล้ว ไม่ใช่แค่เศษส่วน', /LEVELS\[i\] \? LEVELS\[i\]\.th/.test(ver));
ok('⭐ ยังไม่ถึงระดับใดเลย = ไม่ขึ้นป้าย', /if \(!v \|\| !v\.total \|\| !v\.reached\) return/.test(ver));

console.log('\n3) บันทึกแปลง (งานที่ 7)');
// ⚠️ เทียบเฉพาะการ "เรียกใช้" ไม่ใช่ทั้งไฟล์ — คอมเมนต์หัวไฟล์พูดถึง sessionStorage โดยตั้งใจ
ok('⭐ เก็บใน localStorage (ต่างจาก compare ที่ใช้ sessionStorage)',
   /localStorage\.setItem\(KEY/.test(save) && !/sessionStorage\.[a-z]/i.test(save));
ok('เก็บแค่รหัส ไม่เก็บข้อมูลแปลง', !/parcelInfo|estValue/.test(save));
ok('⭐ หยุดคลิกในเฟส capture (ไม่งั้นกดแล้วเด้งเข้าหน้ารายละเอียด)',
   /stopPropagation\(\)/.test(save) && /\}, true\);/.test(save));
ok('⭐ เทียบค่าเดิมก่อนเขียน (กับดัก MutationObserver)',
   /!== want\) b\.setAttribute/.test(save) && /!== label\) t\.textContent/.test(save));
ok('⭐ disconnect ก่อนแก้ DOM ในตัวเฝ้า', /mo\.disconnect\(\);/.test(save));
ok('เขียน localStorage ใน try/catch (โหมดส่วนตัวเขียนไม่ได้)', /try \{ localStorage\.setItem/.test(save));
ok('สถานะเปลี่ยนทั้งสีและข้อความ ไม่ใช่สีอย่างเดียว', save.indexOf("'บันทึกแล้ว' : 'บันทึก'") >= 0);

console.log('\n4) ⭐ ลำดับโหลดสคริปต์ — save.js ต้องมาก่อนสคริปต์ของหน้า');
// listings.js/marketplace.js อ่าน window.NJSave ตอนเริ่มทำงานทันที · มาทีหลัง = ตัวเลขไม่ขึ้นเงียบๆ
['listings.html', 'index.html'].forEach(f => {
  const h = read(f);
  const s = h.indexOf('src="save.js"');
  const pageJs = Math.max(h.indexOf('src="listings.js"'), h.indexOf('src="marketplace.js"'));
  ok(f + ': save.js มาก่อนสคริปต์ของหน้า', s >= 0 && pageJs >= 0 && s < pageJs, 'save@' + s + ' page@' + pageJs);
});
const withCards = fs.readdirSync(__dirname).filter(f => f.endsWith('.html') && read(f).indexOf('compare.js') >= 0);
ok('ทุกหน้าที่มีการ์ดโหลด save.js', withCards.every(f => read(f).indexOf('src="save.js"') >= 0),
   withCards.filter(f => read(f).indexOf('src="save.js"') < 0).join(', '));
ok('ทุกหน้าที่มีการ์ดโหลด save.css', withCards.every(f => read(f).indexOf('href="save.css"') >= 0));

console.log('\n5) หน้ารายละเอียดแปลง (งานที่ 8)');
ok('⭐ H1 เป็นชื่อสั้น ไม่ใช่ parcelInfo ทั้งก้อน', land.indexOf('<h1 class="ld-title">\'+esc(shortLabel(l))') >= 0);
ok('รายละเอียดเต็มย้ายลงมาเป็นหัวข้อของตัวเอง', /class="ld-desc"/.test(land) && /รายละเอียดแปลง/.test(land));
ok('มีเส้นทางนำทาง (breadcrumb)', /function breadcrumbHtml/.test(land) && /class="ld-crumbs"/.test(land));
ok('มี BreadcrumbList ให้เสิร์ชเอนจิน', /BreadcrumbList/.test(land));
ok('⭐ meta description เปลี่ยนตามแปลง', /function metaDescOf/.test(land) && /setMeta\('name','description',desc\)/.test(land));
ok('⭐ og:title / og:description / og:url เปลี่ยนตามแปลง',
   /setMeta\('property','og:title'/.test(land) && /setMeta\('property','og:description'/.test(land) && /setMeta\('property','og:url'/.test(land));
ok('og:image ใช้รูปของแปลงนั้น', /setMeta\('property','og:image',img\)/.test(land));
ok('⭐ แปลงที่ไม่มีแล้วต้อง noindex (กัน soft 404)', /function markGone/.test(land) && /noindex, follow/.test(land));
ok('markGone ถูกเรียกตอนไม่พบแปลง', /markGone\(\); fail\(/.test(land));
ok('markGone ถอด canonical ออกด้วย', /if\(c\) c\.remove\(\);/.test(land));

console.log('\n6) เครื่องมือของผู้ซื้อในหน้าแปลง (งานที่ 8)');
ok('ปุ่มบันทึก', /data-njsave="/.test(land));
ok('ปุ่มแชร์ + มีทางถอยเมื่อไม่มี navigator.share',
   /id="ld-share"/.test(land) && /navigator\.share/.test(land) && land.indexOf("prompt('คัดลอกลิงก์นี้ไว้'") >= 0);
ok('⭐ ปุ่มแจ้งข้อมูลไม่ถูกต้อง แนบรหัสแปลงไปด้วยเสมอ', /function reportHref/.test(land) && /รหัส '\+l\.id/.test(land));
ok('⭐ ปุ่มแจ้งข้อมูลไม่นับเป็นช่องทางติดต่อ (ไม่มี data-contact)', !/id="ld-report"[^>]*data-contact/.test(land));
ok('แถบติดต่อแบบติดหนึบบนมือถือ', /class="ld-sticky"/.test(land));
ok('แถบติดหนึบแสดงรหัสแปลง', /ld-sticky-code">รหัส/.test(land));
const lcss = read('land.css');
ok('⭐ แถบติดหนึบซ่อนบนเดสก์ท็อป', /\.ld-sticky \{ display: none; \}/.test(lcss));
ok('⭐ แถบติดหนึบอยู่ต่ำกว่าแบนเนอร์คุกกี้', /z-index: var\(--nj-z-sticky\)/.test(lcss));
// 69px = ความสูงแถบเมนูล่าง · ตัวแปรที่บวกเพิ่มคือความสูงแบนเนอร์คุกกี้ (เพิ่ม Sprint 4 · งานที่ 12)
ok('แถบติดหนึบยกพ้นแถบเมนูล่าง', /bottom: calc\(69px \+ var\(--nj-consent-h, 0px\)\)/.test(lcss));
ok('ซ่อนตอนสั่งพิมพ์', /@media print[\s\S]*\.ld-sticky/.test(lcss));

console.log('\n7) แปลงใกล้เคียง + แปลงที่เพิ่งดู (งานที่ 8)');
ok('มีบล็อกแปลงใกล้เคียง', /function renderRelated/.test(land) && /แปลงใกล้เคียง/.test(land));
ok('เลือกจังหวัดเดียวกันก่อน', /province===prov/.test(land));
{
  // ⭐ หัวข้ออ้างจังหวัดได้เฉพาะเมื่อทุกแปลงที่แสดงอยู่ในจังหวัดนั้น (เคยขึ้น "ในสระบุรี" ทั้งที่มีแปลงอยุธยา/สุพรรณบุรีปน)
  const m = land.match(/function relatedTitle\(prov,shown\)\{[\s\S]*?\n  \}/);
  ok('มีตัวตั้งหัวข้อแปลงใกล้เคียง (relatedTitle)', !!m);
  ok('หัวข้อใช้ relatedTitle ไม่ต่อชื่อจังหวัดเอง', /esc\(relatedTitle\(prov,similar\)\)/.test(land) && !/'แปลงใกล้เคียง'\+\(prov\?/.test(land));
  if (m) {
    const relatedTitle = new Function(m[0] + '; return relatedTitle;')();
    const P = (p) => ({ land: { province: p } });
    ok('⭐ ทุกแปลงอยู่จังหวัดเดียวกัน = อ้างจังหวัดได้',
       relatedTitle('สระบุรี', [P('สระบุรี'), P('สระบุรี')]) === 'แปลงใกล้เคียง ในสระบุรี');
    ok('⭐ มีแปลงจังหวัดอื่นปน = ไม่อ้างจังหวัด',
       relatedTitle('สระบุรี', [P('สระบุรี'), P('พระนครศรีอยุธยา'), P('สุพรรณบุรี')]) === 'แปลงอื่นที่น่าสนใจ');
    ok('ไม่มีแปลงจังหวัดเดียวกันเลย = ไม่อ้างจังหวัด',
       relatedTitle('สระบุรี', [P('นครปฐม')]) === 'แปลงอื่นที่น่าสนใจ');
    ok('แปลงนี้ไม่ได้กรอกจังหวัด = ไม่อ้างจังหวัด',
       relatedTitle('', [P(''), P('')]) === 'แปลงอื่นที่น่าสนใจ');
    ok('แปลงที่แสดงไม่ได้กรอกจังหวัด ≠ อยู่จังหวัดเดียวกัน',
       relatedTitle('สระบุรี', [P('สระบุรี'), {}]) === 'แปลงอื่นที่น่าสนใจ');
  }
}
ok('มีบล็อกแปลงที่เพิ่งดู', /แปลงที่คุณเพิ่งดู/.test(land));
ok('⭐ เก็บแค่รหัสแปลงที่เพิ่งดู ไม่เก็บข้อมูล', /localStorage\.setItem\(SEEN_KEY/.test(land));
ok('ไม่แสดงแปลงตัวเองในรายการ', /x\.id!==current\.id/.test(land));
ok('⭐ โหลดไม่สำเร็จ = ไม่ขึ้นอะไรเลย ไม่ใช่กล่องว่าง', /ไม่มีแปลงใกล้เคียงก็ไม่ต้องขึ้นอะไร/.test(land));
ok('การ์ดในบล็อกนี้ได้ปุ่มเทียบ/บันทึกเหมือนที่อื่น',
   /NJCompare\.decorate\(host\)/.test(land) && /NJSave\.decorate\(host\)/.test(land));
ok('ใช้ตัวเรนเดอร์การ์ดกลาง ไม่ก๊อปมาเขียนใหม่', /NJListing\.card/.test(land));

console.log('\n8) ตัวกรอง "เฉพาะที่บันทึกไว้" + แผงตัวกรองจอเล็ก (งานที่ 4)');
const lsHtml = read('listings.html');
ok('มีช่องกรองเฉพาะที่บันทึกไว้', /id="f-saved"/.test(lsHtml));
ok('อ่านรายการจาก NJSave ที่เดียว', /NJSave\.has\(item\.id\)/.test(lst) && !/njSaved/.test(lst));
ok('⭐ ไม่นับแปลงที่ไม่ได้บันทึกเป็น hiddenUnknown', /f\.saved && !\(window\.NJSave && NJSave\.has\(item\.id\)\)/.test(lst));
ok('ตัวเลขจำนวนที่บันทึกอัปเดตสด', /NJSave\.onChange/.test(lst));
ok('เทียบค่าเดิมก่อนเขียนตัวเลข', /el\.textContent !== txt/.test(lst));
ok('มีปุ่มเปิดแผงตัวกรอง', /id="ls-open"/.test(lsHtml) && /aria-expanded="false"/.test(lsHtml));
ok('⭐ ซ่อนแผงด้วยคลาสที่ JS ใส่ (JS พัง = แผงยังใช้ได้)',
   /classList\.add\('ls-js'\)/.test(lst) && /body\.ls-js \.ls-filters/.test(read('listings.css')));
ok('ปิดด้วยปุ่ม Escape ได้', /e\.key === 'Escape'/.test(lst));
ok('กดค้นหาแล้วปิดแผงให้เอง', /form\.addEventListener\('submit'/.test(lst));

console.log('\n9) เหตุการณ์สถิติใหม่');
const NEW = ['homepage_search', 'filter_property', 'save_property', 'share_property', 'use_calculator', 'chat_to_human'];
NEW.forEach(e => ok('ขึ้นทะเบียนใน analytics.js: ' + e, ana.indexOf("'" + e + "'") >= 0));
ok('homepage_search ถูกยิงจริง', read('marketplace.js').indexOf("njTrackInternal('homepage_search')") >= 0);
ok('filter_property ถูกยิงจริง (และหน่วงเวลา)', lst.indexOf("njTrackInternal('filter_property')") >= 0 && /filterTimer/.test(lst));
ok('⭐ save_property นับเฉพาะตอนกดเพิ่ม ไม่นับตอนเอาออก', /if \(on\) \{[\s\S]{0,400}save_property/.test(save));
ok('share_property ถูกยิงจริง', land.indexOf("njTrackInternal('share_property'") >= 0);
ok('use_calculator ถูกยิงจริง', read('feecalc.js').indexOf("njTrackInternal('use_calculator')") >= 0);
ok('chat_to_human ถูกยิงจริง', read('njchat.js').indexOf("njTrackInternal('chat_to_human')") >= 0);

console.log('\n10) หน้าแปลงรุ่น 2 (2026-09-27 · โมเสกรูป · หัวข้อพับได้ · ข้อมูลเจ้าของแจ้ง)');
{
  const css = read('land.css');
  const sv = read('njservices.js');
  // ⚠️ ยกเว้นเครื่องคำนวณค่าโอนหัวข้อเดียว (เจ้าของสั่ง 19 ธ.ค. 69) · เนื้อหายังอยู่ในหน้าครบ และ beforeprint กางก่อนพิมพ์
  ok('⭐ หัวข้อพับได้เปิดไว้ตั้งแต่แรก ยกเว้นเครื่องคำนวณค่าโอน', land.includes("(closed?'':' open')") && (land.match(/secHtml\([^\n]*, true\)\)\+/g) || []).length === 1);
  ok('⭐ beforeprint กางทุกหัวข้อก่อนพิมพ์', /beforeprint[\s\S]{0,160}details\.ld-sec[\s\S]{0,80}open\s*=\s*true/.test(land));
  ok('⭐ ข้อมูลจากเจ้าของมีป้ายบอกที่มาว่าทีมยังไม่ได้ตรวจ', /เจ้าของทรัพย์/.test(land) && /ยังไม่ได้ตรวจสอบ/.test(land));
  ok('⭐ ป้ายที่มาแยกตาม source — ทีมบันทึก vs เจ้าของกรอก (ทั้งสองแบบบอกว่ายังไม่ได้ตรวจวัด)',
     /source==='team'/.test(land) && /ทีมงานบันทึกจากข้อมูลที่เจ้าของแจ้ง · ยังไม่ได้ตรวจวัดจริง/.test(land) && !/OWNER_NOTE/.test(land));
  ok('⭐ ไม่มี specs = ซ่อน ไม่วาดกล่องว่าง', /var s=l\.specs; if\(!s\|\|!s\.items\) return null;/.test(land));
  ok('lightbox เป็น <dialog> + ถอยไปใช้แอตทริบิวต์ open', /createElement\('dialog'\)/.test(land) && /lb\.showModal\) lb\.showModal\(\); else lb\.setAttribute\('open',''\)/.test(land));
  ok('lightbox ปิดแล้วโฟกัสกลับที่รูปเดิม', /lastFocus\.focus\(\)/.test(land));
  // เจอจริงตอนพรีวิว 27 ก.ย. 69: รูปแนวตั้งแบบ grid + max-height:100% ล้นลงไปทับแถบรูปย่อ
  ok('⭐ รูปใน lightbox วาง absolute ในกรอบเวที (ไม่ล้นทับแถบรูปย่อ)', /\.ld-lb-img\{position:absolute;inset:0/.test(css));
  ok('ปุ่มลูกศรอยู่เหนือรูป (z-index)', /\.ld-lb-nav\{[^}]*z-index:1/.test(css));
  ok('⭐ ฟอร์มข้างใช้ท่อส่งเดิม (brief ไม่แยกเส้นทาง)', /if \(opt\.brief\) return briefHtml\(opt, id\);/.test(sv) && !/fetch\(/.test(sv.slice(sv.indexOf('function briefHtml'), sv.indexOf('// ---------- ทำเนียบ'))));
  ok('⭐ ปุ่มเหตุผลเป็น button ไม่ใช่ checkbox (ไม่ปนกับรายการบริการ)', /<button type="button" class="njsv-why-b"/.test(sv));
  ok('ไฟล์ย่อพัง = ถอยไปต้นฉบับ (ดักเฟส capture)', /addEventListener\('error'[\s\S]{0,400}\}, true\)/.test(card));
  ok('⭐ หน้าแปลงสแตติกได้ <base href="/">', /<base href="\/">/.test(read('build/properties.js')));
}

// ---------------------------------------------------------------------------
console.log('\nสรุปผลตรวจใต้ราคา + เครื่องคำนวณพับไว้ (19 ธ.ค. 69)');
{
  const src = land.slice(land.indexOf('function checkSumHtml'), land.indexOf('function tier2Html')).replace(/\/\/[^\n]*\n/g, '\n');
  const CHECKS = [{ k: 'a', t: 'หัวข้อเอ' }, { k: 'b', t: 'หัวข้อบี' }, { k: 'c', t: 'หัวข้อซี' }];
  const run = (states, tier, badge) => {
    const H = { topic: (L, k) => ({ state: states[k] || 'none' }) };
    const V = { badgeHtml: () => badge || '' };
    return new Function('window', 'NJHealth', 'NJVerified', 'CHECKS', 'thaiDate', 'esc', src + '; return checkSumHtml;')(
      { NJHealth: H, NJVerified: V }, H, V, CHECKS, () => '', x => x)({}, tier);
  };
  const h = run({ a: 'ok', b: 'warn' }, 2);
  ok('⭐ ข้อที่ต้องดูเพิ่มขึ้นก่อนข้อที่ผ่าน', h.indexOf('หัวข้อบี') >= 0 && h.indexOf('หัวข้อบี') < h.indexOf('หัวข้อเอ'), h);
  ok('⭐ ข้อที่ยังไม่ตรวจถูกนับให้เห็น ไม่ขึ้นเป็นผ่าน', h.includes('ยังไม่ได้ตรวจ 1 หัวข้อ') && !h.includes('หัวข้อซี'), h);
  ok('บอกจำนวนที่ตรวจแล้ว', h.includes('ตรวจแล้ว 2 จาก 3 หัวข้อ'), h);
  ok('⭐ ประกาศระดับข้อมูลเบื้องต้นไม่ขึ้นผลตรวจรายหัวข้อ', run({ a: 'ok' }, 1) === '');
  ok('ไม่มีอะไรตรวจเลย = ไม่วาดกล่อง', run({}, 2) === '');
  ok('สรุปอยู่ในหัวประกาศ ก่อนหัวข้อพับ', land.indexOf('checkSumHtml(L,tier)+') > 0 && land.indexOf('checkSumHtml(L,tier)+') < land.indexOf("secHtml('ld-s-fee'"));
  ok('⭐ เครื่องคำนวณค่าโอนพับไว้ แต่ยังเป็นหัวข้อแรก', /secHtml\('ld-s-fee',[^\n]*, true\)\)\+/.test(land));
}

console.log('\n' + (fail ? '❌' : '✅') + ' detail: ผ่าน ' + pass + ' · ไม่ผ่าน ' + fail);
process.exit(fail ? 1 : 0);
