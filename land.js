(function(){
  'use strict';
  // หน้ารายละเอียดแปลงที่ดิน — land.html?id=OP-xxx
  //
  // ⚠️ กติกาที่ห้ามผ่อนในไฟล์นี้ (เหตุผลเดียวกับ CLAUDE.md ข้อ 4-5):
  //   1. แสดงเฉพาะสิ่งที่ API ส่งมาจริง · ช่องไหนไม่มีข้อมูล = ซ่อนบรรทัดนั้น ห้ามเติมข้อความแทน
  //   2. ผลตรวจที่ status ว่าง ต้องแสดงเป็น "ยังไม่ได้ตรวจ" เท่านั้น
  //      ห้ามแสดงเป็นติ๊กถูกหรือปล่อยว่างจนคนเข้าใจว่า "ไม่มีปัญหา" — สองอย่างนี้คนละเรื่องกัน
  //   3. ประกาศระดับ 1 ห้ามขึ้นป้าย "ตรวจสอบโดย NJ" เด็ดขาด (ป้ายระดับ 2 = ทีม NJ ตรวจสอบแล้ว ไม่ได้แปลว่ารังวัดแล้วเสมอไป)

  var LINE='https://line.me/R/ti/p/@716lffzt';
  var FB=window.NJ_MESSENGER_URL||'https://m.me/NJTeeDinSure';   // ตั้งค่าไว้ใน analytics.js
  var TEL='tel:021620405';
  var TEL_TXT='02-162-0405';
  var TEL2='tel:0849158601';
  var TEL2_TXT='084-915-8601';

  // ---------- บอก Google ว่าหน้านี้คือแปลงไหน ----------
  //
  // หน้านี้เป็นหน้าเดียว (land.html) ที่เปลี่ยนเนื้อหาตาม ?id= จึงตั้ง canonical แบบคงที่ในไฟล์ HTML ไม่ได้
  // ถ้าตั้งเป็น /land.html เฉยๆ ทุกแปลงจะถูกยุบรวมเป็นหน้าเดียวในสายตา Google เหลือแปลงเดียวในดัชนี
  // ไม่ตั้งเลยดีกว่าตั้งผิด — ที่นี่จึงตั้งจาก JS หลังรู้แล้วว่าเป็นแปลงไหน
  //
  // ⚠️ ใส่เฉพาะข้อมูลที่มีจริงในแปลงนั้น ช่องไหนว่างให้ข้ามไป ห้ามเติมค่าแทน
  // การประกาศราคา/รูป/พื้นที่ที่ไม่ตรงกับหน้าจอ ถือเป็นข้อมูลหลอกลวงตามเกณฑ์ของ Google
  // และโดนตัดสิทธิ์แสดงผลพิเศษทั้งเว็บ ไม่ใช่แค่หน้านี้หน้าเดียว
  var SITE_URL='https://njteedinsure.com';

  // ---------- ชื่อสั้นของแปลง สำหรับชื่อหน้าและผลค้นหา ----------
  //
  // ห้ามใช้ parcelInfo เป็นชื่อหน้าตรงๆ — มันคือ "ที่ตั้ง · รายละเอียดที่เจ้าของพิมพ์ · เนื้อที่"
  // ต่อกันเป็นก้อนเดียว และเจ้าของหลายรายพิมพ์ข้อความโฆษณาทั้งชุดลงในช่องรายละเอียด
  // (เจอจริง: OP-025 ยาว 200+ ตัวอักษร) Google ตัดชื่อที่ยาวเกินราว 60 ตัวอักษรทิ้ง
  // คนที่ค้นเจอจะเห็นชื่อขาดกลางประโยค อ่านไม่รู้เรื่อง และไม่รู้ว่าแปลงอยู่ที่ไหน
  //
  // จึงประกอบเองจากช่องที่แยกไว้แล้ว: ขาย/เช่า + ตำบล อำเภอ จังหวัด + เนื้อที่
  // ช่องไหนไม่มีก็ข้าม ไม่เติมแทน · ถ้าไม่มีข้อมูลโครงสร้างเลยค่อยถอยไปตัดคำแรกของ parcelInfo
  // ⚠️ ตัวประกอบชื่อจริงย้ายไป `landmeta.js` แล้ว (Sprint 5) เพราะ `build/properties.js`
  //    ต้องใช้สูตรเดียวกันตอนสร้างหน้าสแตติก · สองที่ประกอบเองแยกกันเมื่อไหร่
  //    สิ่งที่ Google เห็นกับสิ่งที่ผู้ใช้เห็นจะไม่ตรงกัน ซึ่งเป็นเกณฑ์ที่ Google ตัดสิทธิ์ทั้งเว็บ
  //    ตัวห่อข้างล่างเก็บไว้ให้โค้ดเดิมในไฟล์นี้เรียกได้เหมือนเดิม
  function vocab(){ return window.NJVocab || {}; }
  function localityOf(l){ return NJLandMeta.localityOf(l); }
  // ---------- คำนำหน้าชื่อหน้า: ขาย/ให้เช่า + ประเภททรัพย์ ----------
  //
  // ⚠️ **ห้ามเขียน "ที่ดิน" ตายตัวอีก** (แก้ 20 ก.ย. 2569)
  // ของเดิมเขียน 'ขายที่ดิน' ตายตัวจาก l.type อย่างเดียว ไม่เคยอ่าน land.propertyType เลย
  // ผลที่เจอจริง: OP-072 เป็นบ้านแฝด 2 ชั้น แต่ชื่อหน้าขึ้นว่า "ขายที่ดิน · ..."
  // ส่วน H1 ของแปลงเดียวกันขึ้นว่า "... บ้านแฝด 2 ชั้น" — ขัดกันเองในหน้าเดียว
  // และ Structured Data ก็ใช้ชื่อชุดนี้ต่อ จึงส่งข้อมูลผิดให้ Google ตามไปด้วย
  //
  // ⚠️ **ช่องว่าง = ยังไม่ได้กรอก ไม่ใช่ "ที่ดินเปล่า"** — กติกาเดียวกับป้ายผังสีใน listingcard.js
  // PROPERTY_TH มีค่า 'land' = 'ที่ดินเปล่า' อยู่แล้วเป็นตัวเลือกหนึ่ง ดังนั้นแปลงที่ยังไม่กรอก
  // ไม่ได้แปลว่าเป็นที่ดินเปล่า · เดาแทนเมื่อไหร่ = ติดป้ายผิดให้แปลงที่มีบ้านจริง (เคสนี้เป๊ะ)
  // จึงถอยไปใช้คำกลางว่า "ทรัพย์" แทน ไม่อ้างประเภทที่ไม่รู้
  //
  // ⚠️ ตัวแก้จริงของเรื่องนี้อยู่ที่ **ข้อมูล** ไม่ใช่โค้ด — ต้องให้ทีมกรอก propertyType
  // ให้ครบทุกแปลง (ตรวจ 20 ก.ย. 2569: ว่างทั้ง 22 แปลง) แล้วชื่อหน้าจะถูกต้องเองทันที
  // ⚠️ ค่าจริงอยู่ที่ `NJLandMeta.FALLBACK_KIND` ที่เดียว — อย่าประกาศซ้ำในไฟล์นี้อีก
  function kindOf(l){ return NJLandMeta.kindOf(l, vocab()); }
  function shortLabel(l){ return NJLandMeta.shortLabel(l, vocab()); }
  // เขียน <meta> ให้ถูกตัว — มี name= กับ property= ปนกัน ถ้าเลือกผิดจะได้แท็กซ้ำ
  function setMeta(attr, key, value){
    if(!value) return;
    var el=document.head.querySelector('meta['+attr+'="'+key+'"]');
    if(!el){ el=document.createElement('meta'); el.setAttribute(attr,key); document.head.appendChild(el); }
    if(el.getAttribute('content')!==value) el.setAttribute('content', value);
  }
  // คำอธิบายสั้นของแปลง — ประกอบจากช่องที่มีจริง ไม่เติมแทนช่องที่ว่าง
  function metaDescOf(l){ return NJLandMeta.metaDesc(l, vocab()); }

  function setSeo(l, photos){
    try{
      // ⚠️ **canonical ชี้ไปหน้าจริงที่ `/properties/{ประเภท}/{จังหวัด}/{อำเภอ}/{รหัส}/` ไม่ใช่ที่อยู่ของหน้านี้เอง**
      // หน้าสแตติกมีเนื้อหาอยู่ใน HTML ตั้งแต่ต้นทาง บอตของไลน์/เฟซบุ๊ก/Google จึงอ่านได้จริง
      // ส่วนหน้านี้ส่ง HTML เปล่าให้บอตเสมอ (เนื้อหามาทีหลังจาก JS)
      //
      // ⚠️ การ์ดทุกใบยังลิงก์มาที่ `land.html?id=` เหมือนเดิม **ไม่มีทางพาไป 404**
      //    แปลงที่เพิ่งขึ้นหลังรอบ build ล่าสุด จะยังไม่มีหน้าสแตติก → canonical ชี้ไปหน้าที่ยังไม่มี
      //    ซึ่ง Google ถือว่า "ข้ามคำสั่งนี้" แล้วเก็บหน้านี้แทน = เท่ากับพฤติกรรมเดิมก่อน Sprint 5
      //    พอ build รอบถัดไปวิ่ง ทุกอย่างเข้าที่เอง · ไม่มีจังหวะไหนที่ผู้ใช้เจอหน้าเสีย
      // ⚠️ ที่อยู่ใหม่ต้องใช้ข้อมูลทั้งใบ (ประเภท/จังหวัด/อำเภออยู่ใน URL) ไม่ใช่แค่รหัส
      //    และต้องเข้ารหัสก่อนใส่ลง href เพราะที่อยู่เป็นภาษาไทย
      var url=NJLandMeta.encUrl(NJLandMeta.pageUrl(l, vocab()));
      var link=document.querySelector('link[rel="canonical"]');
      if(!link){ link=document.createElement('link'); link.rel='canonical'; document.head.appendChild(link); }
      link.href=url;

      // ⚠️ **og ต้องเปลี่ยนตามแปลง** — ของเดิมเป็นข้อความกลางทุกแปลง
      // แปลว่าลิงก์ที่พนักงานส่งให้ลูกค้าทางไลน์ทุกแปลง ขึ้นหัวข้อและรูปเหมือนกันหมด
      // ซึ่งเป็นช่องทางขายหลักของบริษัท (รายงานตรวจ SEO ข้อ H-07)
      // ⚠️ ข้อจำกัดที่ต้องรู้: ไลน์/เฟซบุ๊กอ่าน og จาก HTML ต้นทาง **ไม่รันสคริปต์**
      //    การตั้งค่าตรงนี้จึงช่วยได้เฉพาะตัวที่รัน JS · ตัวแก้จริงคือสร้างหน้าแปลงเป็นไฟล์จริง
      //    ตอน build (ดู build/properties.js) ซึ่งต้องให้เจ้าของอนุมัติรอบ deploy ก่อน
      var desc=metaDescOf(l);
      var img=(photos||[]).filter(function(u){return /^https:\/\//.test(u);})[0]||'';
      setMeta('name','description',desc);
      setMeta('property','og:title',shortLabel(l)+' | ที่ดินชัวร์');
      setMeta('property','og:description',desc);
      setMeta('property','og:url',url);
      setMeta('property','og:type','website');
      if(img) setMeta('property','og:image',img);

      // เส้นทางนำทางสำหรับเสิร์ชเอนจิน — ต้องตรงกับที่แสดงบนหน้าจอเป๊ะ
      var bc={'@context':'https://schema.org','@type':'BreadcrumbList',
        itemListElement:crumbsOf(l).map(function(c,i){
          var it={'@type':'ListItem',position:i+1,name:c.t};
          if(c.h) it.item=SITE_URL+'/'+c.h;
          return it;
        })};
      var oldBc=document.getElementById('ld-breadcrumb');
      if(oldBc) oldBc.remove();
      var bs=document.createElement('script');
      bs.type='application/ld+json'; bs.id='ld-breadcrumb';
      bs.textContent=JSON.stringify(bc);
      document.head.appendChild(bs);

      var d={
        '@context':'https://schema.org',
        '@type':'RealEstateListing',
        url:url,
        name:shortLabel(l),
        inLanguage:'th-TH',
        isPartOf:{'@id':SITE_URL+'/#website'},
        provider:{'@id':SITE_URL+'/#org'}
      };
      if(l.blurb) d.description=String(l.blurb).slice(0,600);
      if(l.updatedAt) d.datePosted=l.updatedAt;
      // รูปต้องเป็นลิงก์เต็มและเป็น https เท่านั้น — Google ไม่ดึงรูปที่เป็น http บนหน้า https
      var imgs=(photos||[]).filter(function(u){ return /^https:\/\//.test(u); });
      if(imgs.length) d.image=imgs.slice(0,8);

      var land=l.land||{};
      var place={'@type':'Place', name:localityOf(l)||shortLabel(l)};
      if(land.province){
        // ไทยมี 3 ชั้น (ตำบล/อำเภอ/จังหวัด) แต่ PostalAddress มีช่องให้ 2 ชั้น
        // จับคู่แบบที่ใช้กันทั่วไป: ตำบล→streetAddress · อำเภอ→addressLocality · จังหวัด→addressRegion
        // ไม่ใส่เลขที่/พิกัดจริง — API สาธารณะตัดออกโดยตั้งใจอยู่แล้ว (ดู publicLand ใน server.js)
        place.address={'@type':'PostalAddress', addressCountry:'TH', addressRegion:land.province};
        if(land.amphoe) place.address.addressLocality=land.amphoe;
        if(land.tambon) place.address.streetAddress=land.tambon;
      }
      // เนื้อที่: ตารางวาไม่ใช่หน่วยสากล จึงแปลงเป็นตารางเมตร (1 ตร.ว. = 4 ตร.ม. ตรงตัว ไม่ใช่ค่าประมาณ)
      if(Number(l.totalWa)>0){
        place.additionalProperty=[
          {'@type':'PropertyValue', name:'เนื้อที่', value:l.land&&l.land.deedArea?l.land.deedArea:(l.totalWa+' ตร.ว.')},
          {'@type':'QuantitativeValue', name:'เนื้อที่ (ตารางเมตร)', value:Math.round(Number(l.totalWa)*4), unitCode:'MTK'}
        ];
      }
      d.about=place;

      if(Number(l.estValue)>0){
        d.offers={
          '@type':'Offer',
          price:Number(l.estValue),
          priceCurrency:'THB',
          availability:'https://schema.org/InStock',
          // 'sell' = ขายขาด · 'rent' = ให้เช่า — บอกให้ตรงกับที่หน้าจอแสดง
          businessFunction: l.type==='rent' ? 'http://purl.org/goodrelations/v1#LeaseOut'
                                            : 'http://purl.org/goodrelations/v1#Sell',
          // ประกาศเช่า: ราคาคือค่าเช่าต่อเดือน (UN/CEFACT MON) — ตรงกับ "/เดือน" ที่หน้าจอแสดง
          priceSpecification: l.type==='rent' ? {'@type':'UnitPriceSpecification', price:Number(l.estValue), priceCurrency:'THB', unitCode:'MON', unitText:'เดือน'} : undefined,
          url:url,
          seller:{'@id':SITE_URL+'/#org'}
        };
      }

      var old=document.getElementById('ld-schema');
      if(old) old.remove();
      var sc=document.createElement('script');
      sc.type='application/ld+json';
      sc.id='ld-schema';
      sc.textContent=JSON.stringify(d);
      document.head.appendChild(sc);
    }catch(e){ /* ข้อมูลให้เสิร์ชเอนจินพังห้ามทำให้หน้าแปลงพังตาม */ }
  }


  // 7 หัวข้อตรวจ เรียงตามลำดับที่ผู้ซื้อสนใจ — ทางเข้า-ออกกับภาระจำยอมคือสิ่งที่คนกลัวที่สุด
  var CHECKS=[
    {k:'area',      t:'เนื้อที่วัดจริงในสนาม'},
    {k:'markers',   t:'หมุดหลักเขต'},
    {k:'access',    t:'ทางเข้า-ออก'},
    {k:'servitude', t:'ภาระจำยอม'},
    {k:'seizure',   t:'การอายัด / คดีความ'},
    {k:'tax',       t:'ภาษีที่ดินค้างชำระ'},
    {k:'mortgage',  t:'จำนอง / สิทธิเก็บกิน'}
  ];
  // สิ่งที่ระดับ 1 ยังตรวจไม่ได้ — บอกตรงๆ ดีกว่าเว้นว่างให้คนเดาเอง
  var TIER1_UNKNOWN=[
    ['เนื้อที่จริงในสนาม','ยังไม่ได้รังวัด อาจต่างจากที่ระบุในโฉนด'],
    ['แนวเขตและหมุดหลักเขต','ยังไม่ได้ตรวจว่าหมุดครบและอยู่ตำแหน่งใด'],
    ['ภาระจำยอม · ทางเข้า-ออก · การอายัด','ต้องตรวจจากหลังโฉนดและสารบบที่ดิน']
  ];

  function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
  function money(v){ if(!Number(v)) return 'ราคาติดต่อสอบถาม'; return '฿'+Number(v).toLocaleString('th-TH'); }
  function qs(k){ try{ return new URLSearchParams(location.search).get(k)||''; }catch(e){ return ''; } }

  function thaiDate(iso){
    if(!iso) return '';
    var d=new Date(iso); if(isNaN(d)) return '';
    var M=['ม.ค.','ก.พ.','มี.ค.','เม.ย.','พ.ค.','มิ.ย.','ก.ค.','ส.ค.','ก.ย.','ต.ค.','พ.ย.','ธ.ค.'];
    return d.getDate()+' '+M[d.getMonth()]+' '+(d.getFullYear()+543);
  }

  // ราคาต่อตารางวา — ⚠️ ใช้ตัวเลขที่เซิร์ฟเวอร์คำนวณให้ (`pricePerWa`) เท่านั้น (กติกาข้อ 5)
  // ของเดิมหารเองจากข้อความเนื้อที่ในเบราว์เซอร์ ซึ่งปัดเศษคนละแบบกับการ์ดในหน้ารวม
  // ผู้ซื้อเห็นราคาต่อตารางวาของแปลงเดียวกันสองค่า (แก้ 27 ก.ย. 2569) · 0 = ไม่มีเนื้อที่/ราคา → ซ่อน
  function perWaText(l){
    var n=Number(l.pricePerWa)||0;
    return n>0 ? '≈ '+n.toLocaleString('th-TH')+' บาท/ตร.ว.' : '';
  }
  // ราคาต่อ ตร.ม. ของห้องชุด — ⚠️ เซิร์ฟเวอร์คิดจากขนาดห้องที่ "เจ้าของแจ้ง" (pricePerSqm) ห้ามหารเองในเบราว์เซอร์
  // 0 = ไม่มีขนาดห้อง/ไม่มีราคา/ประกาศเช่า → ซ่อน (ไม่เดา) · ที่มาของขนาดห้องบอกในหัวข้อ "โครงสร้างและขนาดพื้นที่"
  function perSqmText(l){
    var n=Number(l.pricePerSqm)||0;
    return n>0 ? '≈ '+n.toLocaleString('th-TH')+' บาท/ตร.ม.' : '';
  }

  // ---------- ค่าเช่ารายเดือน (ประกาศ "ให้เช่า" · 11 ต.ค. 2569) ----------
  // ⚠️ ทุกตัวเลขมาจากก้อน `rent` ที่เซิร์ฟเวอร์คิดให้ (lib/rentview.js) — ห้ามหารเนื้อที่เองในเบราว์เซอร์ (กติกาข้อ 5)
  //    API รุ่นเก่าที่ไม่ส่ง rent = ใช้ estValue เป็นค่าเช่ารายเดือน · ไม่มีบรรทัดต่อหน่วย/เงื่อนไข (ซ่อน ไม่เดา)
  //    รูปแบบเดียวกับ NJListing.rentOf ของการ์ด (listingcard.js โหลดหลังไฟล์นี้ จึงเขียนตัวอ่านไว้ที่นี่ด้วย)
  function isRent(l){ return !!(l && l.type==='rent'); }
  function rentOf(l){
    if(!isRent(l)) return null;
    var r=(l.rent&&typeof l.rent==='object')?l.rent:{};
    var pos=function(v){ var n=Number(v); return isFinite(n)&&n>0?n:0; };
    return {
      monthly: pos(r.monthly!=null?r.monthly:l.estValue), perWa: pos(r.perWa), perSqm: pos(r.perSqm),
      perSqmBasis: r.perSqmBasis==='room'?'room':(r.perSqmBasis==='land'?'land':''),
      terms: Array.isArray(r.terms)?r.terms.filter(function(t){ return t&&t.th&&t.text; }):[],
      termsSource: r.termsSource==='team'?'team':(r.termsSource==='owner'?'owner':''),
      depositBaht: pos(r.depositBaht), advanceBaht: pos(r.advanceBaht),
      regNote: typeof r.regNote==='string'?r.regNote:''
    };
  }
  function num2(v){ return Number(v||0).toLocaleString('th-TH',{maximumFractionDigits:2}); }
  // ราคาหลัก "฿30,000 /เดือน" — ตัวเลขล้วน ไม่มีข้อความจากผู้ใช้
  function rentPriceHtml(l){
    var r=rentOf(l);
    if(!r||!r.monthly) return 'ค่าเช่าติดต่อสอบถาม';
    return '฿'+Number(r.monthly).toLocaleString('th-TH')+'<span class="ld-pm">/เดือน</span>';
  }
  // บรรทัดเล็กใต้ราคา "฿18.75/ตร.ว. · ฿4.69/ตร.ม." — ไม่มีเนื้อที่ = ว่าง
  function rentPerText(l){
    var r=rentOf(l); if(!r) return '';
    var a=[];
    if(r.perWa>0) a.push('฿'+num2(r.perWa)+'/ตร.ว.');
    if(r.perSqm>0) a.push('฿'+num2(r.perSqm)+'/ตร.ม.'+(r.perSqmBasis==='room'?' (ขนาดห้อง)':''));
    return a.join(' · ');
  }
  // กล่อง "เงื่อนไขการเช่า" — ว่าง = ซ่อนทั้งหัวข้อ (secHtml คืน '' เมื่อไม่มีเนื้อหา)
  // ⚠️ ทุกค่าเป็นข้อมูลที่เจ้าของแจ้ง/ทีมบันทึกจากที่เจ้าของแจ้ง ไม่ใช่สัญญา — ต้องติดป้ายที่มาเสมอ
  function rentTermsHtml(l){
    var r=rentOf(l); if(!r) return '';
    var rows=r.terms.map(function(t){ return [t.th, t.text]; });
    if(r.depositBaht>0) rows.push(['เงินประกันโดยประมาณ', '฿'+Number(r.depositBaht).toLocaleString('th-TH')+' (คิดจากค่าเช่ารายเดือน)']);
    if(r.advanceBaht>0) rows.push(['ค่าเช่าล่วงหน้าโดยประมาณ', '฿'+Number(r.advanceBaht).toLocaleString('th-TH')+' (คิดจากค่าเช่ารายเดือน)']);
    if(!rows.length && !r.regNote) return '';
    var src=r.termsSource==='team'?'ทีมงานบันทึกจากข้อมูลที่เจ้าของแจ้ง':'ข้อมูลที่เจ้าของแจ้ง · ทีมงานยังไม่ได้ตรวจสอบ';
    return (rows.length
        ? '<p class="ld-src">'+esc(src)+'</p><dl class="ld-rent-terms">'+rows.map(function(x){
            return '<div><dt>'+esc(x[0])+'</dt><dd>'+esc(x[1])+'</dd></div>'; }).join('')+'</dl>'
        : '')+
      (r.regNote?'<p class="ld-rent-note">'+esc(r.regNote)+'</p>':'')+
      '<p class="ld-rent-note">เงื่อนไขจริงเป็นไปตามสัญญาเช่าที่ตกลงกับเจ้าของ · สอบถามรายละเอียดเพิ่มเติมกับทีมงานได้</p>';
  }

  // ---------- ห้องชุด (รอบคอนโด 3) ----------
  function isCondo(l){
    return !!(l && ((l.land&&l.land.propertyType==='condo') || (l.specs&&l.specs.type==='condo')));
  }
  // วันที่ประกาศขึ้นเว็บ — ⚠️ ใช้ `listedAt` ที่ระบบคำนวณให้เท่านั้น (วันที่เริ่มประกาศจริง ไม่ใช่ updatedAt ที่เปลี่ยนทุกครั้งที่ทีมแก้)
  // ว่าง = ไม่มีประวัติให้อ้าง → ไม่ขึ้นบรรทัด (ห้ามเดา)
  function listedLine(l){
    var d=l&&l.listedAt ? thaiDate(l.listedAt) : '';
    return d ? '<div class="ld-listed">ประกาศเมื่อ '+esc(d)+'</div>' : '';
  }

  // ค่างวดสินเชื่อบนหน้าประกาศ — เฉพาะห้องชุดที่ขายและมีราคา (ราคาเช่ารายเดือนไม่ใช่ราคาซื้อ จึงไม่คิดค่างวด)
  function loanWanted(l){
    return isCondo(l) && l.type!=='rent' && Number(l.estValue)>0;
  }

  // ส่วน "ให้ NJ ตรวจสอบทรัพย์นี้" ของทรัพย์ทุกประเภทที่ไม่ใช่ห้องชุด (นโยบายลงฟรี ขั้น ③ ข · 10 ต.ค. 69)
  // ตรรกะเดียวกับแผงห้องชุด: ผู้ซื้อติ๊กสิ่งที่อยากให้ตรวจ แล้วขอใบเสนอราคา · ห้องชุดใช้แผงของตัวเองด้านบน (ไม่ซ้อนกัน)
  // ⛔ ไม่มีตัวเลขราคา/ ฿ — ค่าบริการติดต่อเพื่อขอใบเสนอราคา · ⛔ ติ๊ก = ขอให้ตรวจ ไม่ใช่การว่าจ้างและไม่ใช่ผลตรวจ
  // ⛔ ไม่ใช่การยืนยันกรรมสิทธิ์ · ⚠️ รังวัดไม่บังคับ ไม่ติ๊กไว้ให้
  function inspectAskHtml(l){
    if(!l || isCondo(l) || l.type==='rent') return '';
    return '<div class="ld-cc">'+
      '<p class="ld-cc-lede">อยากให้ทีมที่ดินชัวร์ช่วยตรวจทรัพย์นี้ก่อนตัดสินใจ? ติ๊กสิ่งที่ต้องการด้านล่าง แล้วขอใบเสนอราคา — '+
        '<b>ค่าบริการติดต่อเพื่อขอใบเสนอราคา</b> ทีมงานแจ้งราคาให้ก่อนเริ่มงานทุกครั้ง</p>'+
      '<ul class="ld-cc-notes">'+
        '<li>การติ๊กคือการ<b>ขอให้ตรวจ</b> ยังไม่ใช่การว่าจ้าง และยังไม่ใช่ผลตรวจ — ผลที่ทีมตรวจแล้วจะขึ้นในหัวข้อผลตรวจของทรัพย์นี้</li>'+
        '<li>การรังวัดไม่บังคับ — เลือกเฉพาะที่ต้องการ ทีมงานประสานเจ้าของทรัพย์ก่อนเข้าตรวจทุกครั้ง</li>'+
        '<li>ไม่ใช่การยืนยันกรรมสิทธิ์ และไม่แทนขั้นตอนของสำนักงานที่ดิน</li>'+
      '</ul>'+
      '<div id="ld-ic-form"></div>'+
    '</div>';
  }

  // ส่วน "ให้ NJ ตรวจสอบห้องชุดนี้" (อ.ช.2) — ผู้ซื้อ/ผู้ขายติ๊กสิ่งที่อยากให้ตรวจ แล้วขอใบเสนอราคา
  // ⛔ ไม่มีตัวเลขราคา/ ฿ ในส่วนนี้ — ค่าบริการเสนอเป็นรายกรณี (คำสั่งเจ้าของ 10 ต.ค. 69 · เทสต์ล็อก)
  // ⛔ ติ๊ก = ขอให้ตรวจ ยังไม่ใช่การว่าจ้าง และยังไม่ใช่ผลตรวจ — ผลตรวจจริงขึ้นในหัวข้อ "ผลตรวจเฉพาะห้องชุด" เมื่อทีมตรวจแล้วเท่านั้น
  // ⛔ ไม่ใช่การยืนยันกรรมสิทธิ์ และไม่แทนการรังวัดของสำนักงานที่ดิน · เข้าวัดห้องต้องได้รับความยินยอมจากเจ้าของห้องก่อน
  function condoAskHtml(l){
    if(!isCondo(l) || l.type==='rent') return '';
    return '<div class="ld-cc">'+
      '<p class="ld-cc-lede">อยากให้ทีมที่ดินชัวร์ช่วยตรวจห้องนี้ก่อนตัดสินใจ? ติ๊กสิ่งที่ต้องการด้านล่าง แล้วขอใบเสนอราคา — '+
        '<b>ค่าบริการติดต่อเพื่อขอใบเสนอราคา</b> ทีมงานแจ้งราคาให้ก่อนเริ่มงานทุกครั้ง</p>'+
      '<ul class="ld-cc-notes">'+
        '<li>การติ๊กคือการ<b>ขอให้ตรวจ</b> ยังไม่ใช่การว่าจ้าง และยังไม่ใช่ผลตรวจ — ผลที่ทีมตรวจแล้วจะขึ้นในหัวข้อ “ผลตรวจเฉพาะห้องชุด” ของหน้านี้</li>'+
        '<li>การเข้าไปวัดพื้นที่ห้องต้องได้รับความยินยอมจากเจ้าของห้องก่อน ทีมงานจะประสานให้</li>'+
        '<li>ผลวัดใช้เทียบกับเอกสารเท่านั้น ไม่ใช่การยืนยันกรรมสิทธิ์ และไม่แทนการรังวัดของสำนักงานที่ดิน</li>'+
      '</ul>'+
      '<div id="ld-cc-form"></div>'+
    '</div>';
  }

  // "0-0-33.9" → "33.9 ตร.ว." · "2-1-50 ไร่" → "2 ไร่ 1 งาน 50 ตร.ว." — อ่านง่ายกว่ารูปแบบย่อ
  // อ่านไม่ออก = คืนข้อความเดิมทั้งก้อน ห้ามเดา (เนื้อที่ผิดทำให้ราคาต่อหน่วยผิดตาม)
  function areaTh(s){
    var m=String(s||'').match(/^\s*(\d+)\s*-\s*(\d+)\s*-\s*(\d+(?:\.\d+)?)\s*(?:ไร่)?\s*$/);
    if(!m) return String(s||'');
    var p=[];
    if(Number(m[1])) p.push(Number(m[1])+' ไร่');
    if(Number(m[2])) p.push(Number(m[2])+' งาน');
    if(Number(m[3])||!p.length) p.push(Number(m[3])+' ตร.ว.');
    return p.join(' ');
  }

  // เนื้อที่วัดจริงที่แสดงเป็นตัวเลขได้ — ต้องผ่าน NJHealth.measuredArea ที่เดียว (health.js · แหล่งความจริงเดียวต่อหัวข้อ)
  // ⚠️ ห้ามกลับไปอ่าน L.checks.area.value ตรงๆ — ทีมเคยพิมพ์ชื่อบริการ "รังวัดก่อนซื้อ-ขาย" ลงช่องนี้ (OP-102 · OP-024)
  //    แล้วมันขึ้นใต้ราคาเป็น "เนื้อที่วัดจริง" · ไม่มี health.js = ไม่แสดงเนื้อที่วัดจริงเลย (ไม่เดา)
  function measuredArea(L){ return window.NJHealth&&NJHealth.measuredArea ? NJHealth.measuredArea(L) : ''; }

  // ---------- รายละเอียดทรัพย์จากเจ้าของ (`l.specs` · 2026-09-27) ----------
  // ⚠️ **ข้อมูลที่เจ้าของกรอกตอนฝากขาย ทีมยังไม่ได้ตรวจ** — ต้องติดป้ายบอกทุกที่ที่แสดง
  //    ห้ามแสดงปนกับผลตรวจของช่าง และห้ามใช้ตัดสินป้ายเหลือง/เขียว (กติกาข้อ 10)
  // ⚠️ `l.specs` อยู่ระดับบนสุดของประกาศ ไม่ได้อยู่ใน `l.land` · null = ไม่มีข้อมูล → ซ่อน (กติกาข้อ 5)
  function specOf(l, k){
    var s=l.specs; if(!s||!s.items) return null;
    for(var i=0;i<s.items.length;i++) if(s.items[i].k===k) return s.items[i];
    return null;
  }
  // ป้ายที่มา 2 แบบ (source ส่งมาจากระบบ · 2026-09-27): เจ้าของกรอกเองในฟอร์มฝากขาย
  // หรือทีมงานบันทึกให้จากที่เจ้าของแจ้ง (แปลงเก่าที่ไม่มีประเภททรัพย์) — ทั้งสองแบบยังไม่ได้ตรวจวัดจริง ห้ามตัดท่อนนั้นทิ้ง
  function specNote(l){
    return (l.specs&&l.specs.source==='team')
      ? 'ทีมงานบันทึกจากข้อมูลที่เจ้าของแจ้ง · ยังไม่ได้ตรวจวัดจริง'
      : 'ข้อมูลจากเจ้าของทรัพย์ · ทีมงานยังไม่ได้ตรวจสอบ';
  }

  // ไอคอนเส้นของแถบตัวเลขสำคัญ — ประดับล้วน (aria-hidden) ป้ายข้อความข้างใต้คือข้อมูลจริง
  var ICO={
    area:'<rect x="3.5" y="3.5" width="17" height="17" rx="2"/><path d="M8 3.5v3M3.5 8h3M16 20.5v-3M20.5 16h-3"/>',
    usable:'<path d="M3.5 20.5V9.5l8.5-6 8.5 6v11"/><path d="M9.5 20.5v-6h5v6"/>',
    bed:'<path d="M3.5 18.5V6.5M20.5 18.5V13a3 3 0 0 0-3-3h-7v5"/><path d="M3.5 15h17"/><circle cx="7" cy="11.5" r="1.6"/>',
    bath:'<path d="M4 12h16v2.5a4.5 4.5 0 0 1-4.5 4.5h-7A4.5 4.5 0 0 1 4 14.5z"/><path d="M6.5 12V6.5a2 2 0 0 1 4 0M7 19l-1 2M17 19l1 2"/>',
    car:'<path d="M5 15.5l1.4-4.3A2 2 0 0 1 8.3 9.8h7.4a2 2 0 0 1 1.9 1.4l1.4 4.3"/><rect x="3.5" y="15.5" width="17" height="4" rx="1.5"/>',
    front:'<path d="M3.5 17h17M3.5 14v6M20.5 14v6"/><path d="M6 10.5l6-6 6 6"/>',
    floors:'<path d="M12 3.5l8.5 4.5-8.5 4.5L3.5 8z"/><path d="M3.5 12.5l8.5 4.5 8.5-4.5"/>'
  };
  function ico(k){ return '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">'+ICO[k]+'</svg>'; }

  // แถบตัวเลขสำคัญใต้ราคา (แบบเว็บอสังหาฯ ทั่วไป) — เนื้อที่ · พื้นที่ใช้สอย · ห้องนอน · ห้องน้ำ · ที่จอด · หน้ากว้าง
  // ⚠️ แสดงเฉพาะช่องที่มีค่าจริง · มีค่าจากเจ้าของปนอยู่ = ต้องมีบรรทัดบอกที่มาใต้แถบเสมอ
  function statsHtml(l, L, tier){
    var out=[], owner=false;
    var measured=tier===2 && measuredArea(L);
    if(measured) out.push(['area', areaTh(measured), 'เนื้อที่วัดจริง']);
    else if(L.deedArea) out.push(['area', areaTh(L.deedArea), 'เนื้อที่ตามโฉนด']);
    var size=specOf(l,'usableSqm')||specOf(l,'roomSqm')||specOf(l,'buildingSqm');
    if(size){ out.push(['usable', size.text, size.th]); owner=true; }
    [['bedrooms','bed'],['bathrooms','bath'],['parking','car']].forEach(function(p){
      var s=specOf(l,p[0]); if(s){ out.push([p[1], String(s.v), s.th+(s.k==='parking'?' (คัน)':'')]); owner=true; }
    });
    var fl=Number(L.floors)>0 ? L.floors : 0;
    if(!fl){ var sf=specOf(l,'floors'); if(sf){ fl=sf.v; owner=true; } }
    if(fl) out.push(['floors', String(fl), 'ชั้น']);
    if(L.frontage) out.push(['front', metres(L.frontage), 'หน้ากว้างโดยประมาณ']);
    if(!out.length) return '';
    return '<ul class="ld-stats">'+out.map(function(s){
      return '<li class="ld-stat">'+ico(s[0])+'<b>'+esc(s[1])+'</b><span>'+esc(s[2])+'</span></li>';
    }).join('')+'</ul>'+
    (owner?'<p class="ld-stats-src">พื้นที่ใช้สอย · ห้อง · ที่จอดรถ: '+esc(specNote(l))+'</p>':'');
  }

  // ช่องหน้ากว้างทีมพิมพ์เอง · พิมพ์เลขเปล่า ("6") = เมตร ตามตัวอย่างในช่องกรอก ("เช่น 40 ม.")
  function metres(v){ return /^\s*\d+(\.\d+)?\s*$/.test(String(v)) ? String(v).trim()+' ม.' : v; }

  // ---------- โครงสร้างและขนาดพื้นที่ ----------
  // สองกลุ่มแยกกันชัดเจน: สิ่งที่ทีมงานบันทึก (land.*) กับสิ่งที่เจ้าของแจ้ง (specs)
  // ⚠️ ช่องที่ทีมกรอกแล้ว ไม่ขึ้นค่าของเจ้าของซ้ำ (เช่นหน้ากว้าง/ถนน/จำนวนชั้น) — ของทีมมาก่อนเสมอ
  function specGridHtml(l, L, tier){
    var V=vocab(), team=[];
    var PT=V.PROPERTY_TH||{};
    if(L.propertyType&&PT[L.propertyType]) team.push(['ประเภททรัพย์', PT[L.propertyType]+(Number(L.floors)>0?' · '+L.floors+' ชั้น':'')]);
    var measured=tier===2 && measuredArea(L);
    if(measured) team.push(['เนื้อที่วัดจริง', areaTh(measured)]);
    if(L.deedArea) team.push(['เนื้อที่ตามโฉนด', areaTh(L.deedArea)]);
    if(Number(l.totalWa)>0) team.push(['เนื้อที่รวม', Number(l.totalWa).toLocaleString('th-TH')+' ตร.ว.']);
    if(L.frontage) team.push(['หน้ากว้างโดยประมาณ', metres(L.frontage)]);
    if(L.deedType&&V.DEED_TH&&V.DEED_TH[L.deedType]) team.push(['เอกสารสิทธิ์', V.DEED_TH[L.deedType]]);
    if(L.zoneColor&&V.zoneShort) team.push(['ผังสีผังเมือง', V.zoneShort(L.zoneColor), V.ZONE_HEX&&V.ZONE_HEX[L.zoneColor]]);
    if(L.zoning) team.push(['ผังเมืองรวม', L.zoning]);
    if(L.roadSurface&&V.ROAD_TH&&V.ROAD_TH[L.roadSurface]) team.push(['ถนนหน้าแปลง', V.ROAD_TH[L.roadSurface]+(Number(L.roadLanes)>0?' · '+L.roadLanes+' เลน':'')]);
    if(L.facing&&V.FACING_TH&&V.FACING_TH[L.facing]) team.push(['หันหน้าทิศ', V.FACING_TH[L.facing]]);
    if(Number(l.pricePerRai)>0) team.push(['ราคาต่อไร่', '≈ '+Number(l.pricePerRai).toLocaleString('th-TH')+' บาท']);
    var apr=apprText(l);
    if(apr) team.push(['ราคาประเมินราชการ', apr]);

    var dup={ frontageM:!!L.frontage, roadAccess:!!L.roadSurface, floors:Number(L.floors)>0 };
    var own=((l.specs&&l.specs.items)||[]).filter(function(s){ return !dup[s.k] && s.k!=='utilities'; })
      .map(function(s){ return [s.th, s.text]; });
    // ราคาต่อ ตร.ม. คำนวณจากขนาดห้องที่เจ้าของแจ้ง → อยู่ในกลุ่มที่ติดป้ายข้อมูลจากเจ้าของ (ไม่ปนกับค่าที่ทีมตรวจวัด)
    var psq=perSqmText(l);
    if(psq && own.length) own.push(['ราคาต่อ ตร.ม. (คิดจากขนาดห้อง)', psq]);

    function grid(rows){
      return '<dl class="ld-spec">'+rows.map(function(r){
        var dot=r[2]?'<i class="ld-dot-z" style="background:'+esc(r[2])+'" aria-hidden="true"></i>':'';
        return '<div class="ld-spec-i"><dt>'+esc(r[0])+'</dt><dd>'+dot+esc(r[1])+'</dd></div>';
      }).join('')+'</dl>';
    }
    var html='';
    if(team.length) html+='<p class="ld-src team">ทีมงานบันทึก</p>'+grid(team)+apprNote(l);
    if(own.length) html+='<p class="ld-src owner">'+esc(specNote(l))+'</p>'+grid(own);
    return html;
  }

  // ---------- ผังเมืองรายแปลง (ขั้น 5 ระบบรับทรัพย์ · เจ้าของสั่ง 18 ธ.ค. 69) ----------
  // ⚠️ วาดโดย NJZoneGuide.plotHtml (zoneguide.js) — อ่านแค่ zoneColor/zoning ที่ทีมกดบันทึกเอง + หมุดที่ทีมปัก
  //    ห้ามส่ง zoneInfo หรือข้อมูลอื่นเข้าไป · ลิงก์ออกเท่านั้น ไม่มีภาพผังของหน่วยงาน (ดูหัวข้อใน zoneguide.js)
  // ⚠️ ไม่มีผังสี = ยังไม่ได้ตรวจ ไม่ใช่ "ไม่ผ่าน" → หัวข้อเหลือแค่ทางไปตรวจที่หน่วยงาน
  //    ห้องชุดที่ไม่มีข้อมูลผังสี = ไม่มีหัวข้อเลย (ผู้ซื้อห้องชุดไม่ได้ใช้ผังเมืองตัดสินใจ)
  function zoneHas(L){
    var Z=window.NJZoneGuide;
    return !!((Z&&Z.zoneOf&&Z.zoneOf(L.zoneColor)) || String(L.zoning||'').trim());
  }
  function zoneTitle(l, L){ return zoneHas(L) ? 'ผังเมือง' : 'ตรวจผังเมืองของแปลงนี้'; }
  function zoneBoxHtml(l, L){
    var Z=window.NJZoneGuide;
    if(!Z||!Z.plotHtml) return '';
    if(isCondo(l)&&!zoneHas(L)) return '';
    return Z.plotHtml({ zoneColor:L.zoneColor, zoning:L.zoning, province:L.province, lat:L.pinLat, lng:L.pinLng });
  }

  // ---------- ราคาประเมินราชการ (ทุกแปลงที่ทีมตรวจแล้วบันทึกค่า · เจ้าของกิจการตัดสิน "ก แสดงทุกแปลง" 10 ต.ค. 2569) ----------
  // ⚠️ อ่านจาก l.appraisal ที่เซิร์ฟเวอร์ส่งมาเท่านั้น (null = ทีมยังไม่บันทึกค่า/รอบบัญชีสิ้นสุด → ไม่วาดอะไรเลย หน้าตาเดิมทุกไบต์)
  //    ยอดทั้งแปลงคิดที่เซิร์ฟเวอร์ ห้ามคูณเองในเบราว์เซอร์ (กติกาเดียวกับ pricePerWa) · ไม่มียอดทั้งแปลง = ไม่ขึ้นท่อนนั้น
  function apprOf(l){
    // ประกาศเช่าไม่แสดงราคาประเมินราชการ (ใช้คิดค่าโอน/ภาษีของการซื้อขาย ไม่เกี่ยวกับการเช่า · 11 ต.ค. 69)
    if(isRent(l)) return null;
    var a=l&&l.appraisal;
    return a && Number(a.perWa)>0 ? a : null;
  }
  function apprText(l){
    var a=apprOf(l); if(!a) return '';
    var meta=[];
    if(a.cycle) meta.push('รอบบัญชี '+a.cycle);
    if(a.checkedAt) meta.push('ตรวจเมื่อ '+thaiDate(a.checkedAt));
    return '≈ '+Number(a.perWa).toLocaleString('th-TH')+' บาท/ตร.ว.'+
      (Number(a.total)>0 ? ' · รวมทั้งแปลง ≈ '+Number(a.total).toLocaleString('th-TH')+' บาท' : '')+
      (meta.length ? ' ('+meta.join(' · ')+')' : '');
  }
  // ข้อความกำกับ + ลิงก์ออกไปค้นซ้ำที่หน่วยงาน (ลิงก์จากข้อมูลต้องผ่านตัวกรองโปรโตคอลก่อนใส่ href)
  function apprNote(l){
    var a=apprOf(l); if(!a) return '';
    var url=/^https:\/\//.test(String(a.lookupUrl||'')) ? a.lookupUrl : '';
    return '<p class="ld-appr-note">'+esc(a.disclaim||'ราคาประเมินราชการใช้คำนวณค่าธรรมเนียมและภาษีวันโอน ไม่ใช่ราคาตลาด')+
      (url ? ' · <a href="'+esc(url)+'" target="_blank" rel="noopener noreferrer" referrerpolicy="no-referrer">ค้นราคาประเมินเองที่ระบบของกรมธนารักษ์ →</a>' : '')+'</p>';
  }

  // ---------- ราคาเทียบเคียงในย่านนี้ (10 ต.ค. 2569 · เจ้าของกิจการตัดสิน "สรุป + รายการย่อ") ----------
  // ⚠️ อ่านจาก d.priceComps ของ /api/public/listings/:id เท่านั้น — ทุกตัวเลข ป้าย และข้อความกำกับคิด/เขียนที่เซิร์ฟเวอร์
  //    (lib/landcomps.js publicSummary) · null/ไม่มีคีย์ (ไม่ถึง 3 รายการ · API รุ่นเก่า) = ไม่วาดอะไร หน้าตาเดิมทุกไบต์
  //    · ห้ามคิดค่ากลาง/ตำแหน่ง/ระยะเองในเบราว์เซอร์ · ข้อความกำกับ (disclaim) ห้ามถอด
  var CMP_MON=['ม.ค.','ก.พ.','มี.ค.','เม.ย.','พ.ค.','มิ.ย.','ก.ค.','ส.ค.','ก.ย.','ต.ค.','พ.ย.','ธ.ค.'];
  function cmpMonth(ym){
    var m=/^(\d{4})-(\d{2})$/.exec(String(ym||''));
    return m ? CMP_MON[Number(m[2])-1]+' '+(Number(m[1])+543) : '';
  }
  function cmpOf(pc){
    return pc && Number(pc.n)>=3 && pc.perWa && Number(pc.perWa.median)>0 && Array.isArray(pc.rows) ? pc : null;
  }
  function compsHtml(pc){
    pc=cmpOf(pc); if(!pc) return '';
    function baht(v){ return '฿'+Number(v).toLocaleString('th-TH'); }
    var w=pc.perWa, lo=Number(w.min), hi=Number(w.max), span=hi-lo;
    function at(v){ return span>0 ? Math.max(0,Math.min(100,(Number(v)-lo)/span*100)) : 50; }
    var from=cmpMonth(pc.dateFrom), to=cmpMonth(pc.dateTo);
    var when=from ? (from===to ? 'ข้อมูลเดือน '+from : 'ข้อมูลช่วง '+from+' – '+to) : '';
    var lead=[esc(pc.label||'ช่วงราคาในพื้นที่'), pc.n+' รายการในรัศมี '+esc(pc.radiusKm)+' กม.'];
    if(when) lead.push(when);
    var p=pc.position, pos='', dot='';
    if(p && Number(p.perWa)>0){
      var pct=Number(p.pct)||0;
      pos='<p class="ld-cmp-pos is-'+esc(p.key)+'">แปลงนี้ <b>'+baht(p.perWa)+'/ตร.ว.</b> — '+esc(p.th)+
        (p.key==='near' ? '' : ' '+Math.abs(pct)+'%')+'</p>';
      dot='<span class="ld-cmp-dot" style="left:'+at(p.perWa).toFixed(1)+'%" title="แปลงนี้"></span>';
    }
    var aria='ราคาต่อตารางวา ต่ำสุด '+baht(lo)+' ค่ากลาง '+baht(w.median)+' สูงสุด '+baht(hi)+
      (p&&Number(p.perWa)>0 ? ' แปลงนี้ '+baht(p.perWa) : '');
    var rows=pc.rows.map(function(r){
      return '<tr><td class="num">'+baht(r.perWa)+'</td><td>ภายใน '+esc(r.km)+' กม.</td><td>'+esc(r.propTypeTh||'')+
        '</td><td>'+esc(r.sourceTh||'')+'</td><td>'+(esc(cmpMonth(r.month))||'ไม่ระบุ')+'</td></tr>';
    }).join('');
    return '<p class="ld-cmp-lead">'+lead.join(' · ')+'</p>'+
      '<div class="ld-cmp-bar" role="img" aria-label="'+esc(aria)+'">'+
        '<div class="ld-cmp-track"><span class="ld-cmp-mid" style="left:'+at(w.median).toFixed(1)+'%"></span>'+dot+'</div>'+
        '<div class="ld-cmp-scale"><span>ต่ำสุด<b>'+baht(lo)+'</b></span><span class="mid">ค่ากลาง<b>'+baht(w.median)+'</b></span>'+
        '<span class="hi">สูงสุด<b>'+baht(hi)+'</b></span></div>'+
      '</div>'+pos+
      '<div class="ld-cmp-wrap"><table class="ld-cmp-tbl"><caption>รายการเทียบเคียงที่ใกล้ที่สุด (ราคาต่อตารางวา)</caption>'+
        '<thead><tr><th scope="col">ราคา/ตร.ว.</th><th scope="col">ระยะ</th><th scope="col">ประเภท</th><th scope="col">ที่มา</th><th scope="col">ข้อมูลเมื่อ</th></tr></thead>'+
        '<tbody>'+rows+'</tbody></table></div>'+
      (Number(pc.more)>0 ? '<p class="ld-cmp-more">และอีก '+Number(pc.more)+' รายการที่ไกลกว่า (นับรวมในช่วงราคาแล้ว)</p>' : '')+
      (pc.undated>0 ? '<p class="ld-cmp-more">'+Number(pc.undated)+' รายการไม่ระบุวันที่ของข้อมูล</p>' : '')+
      (pc.typeNote ? '<p class="ld-cmp-pos is-type">'+esc(pc.typeNote)+'</p>' : '')+
      (pc.mixedNote ? '<p class="ld-cmp-note">'+esc(pc.mixedNote)+'</p>' : '')+
      '<p class="ld-cmp-note">'+esc(pc.disclaim||'ไม่ใช่การประเมินราคา เป็นข้อมูลที่ทีมรวบรวม ณ วันที่ระบุ')+
        (pc.asOf ? ' (สรุป ณ '+esc(thaiDate(pc.asOf))+')' : '')+'</p>';
  }

  // ---------- สาธารณูปโภคและจุดเด่นของแปลง ----------
  // features[] = ทีมติ๊กเอง · utilities = เจ้าของแจ้ง · แยกกลุ่มและบอกที่มาเหมือนตารางข้างบน
  function featuresHtml(l, L){
    var V=vocab(), FT=V.FEATURE_TH||{};
    var team=(L.features||[]).filter(function(k){ return FT[k]; }).map(function(k){ return FT[k]; });
    var u=specOf(l,'utilities');
    var own=u&&u.text ? String(u.text).split(/,\s*/) : [];
    function chips(list){
      return '<ul class="ld-feat">'+list.map(function(t){
        return '<li><span class="ld-feat-i" aria-hidden="true">✓</span>'+esc(t)+'</li>';
      }).join('')+'</ul>';
    }
    var html='';
    if(team.length) html+='<p class="ld-src team">ทีมงานบันทึก</p>'+chips(team);
    if(own.length) html+='<p class="ld-src owner">'+esc(specNote(l))+'</p>'+chips(own);
    return html;
  }

  // ---------- หัวข้อพับได้ ----------
  // <details open> — เปิดไว้ทุกหัวข้อตั้งแต่แรก (ผู้ซื้อต้องเห็นข้อมูลโดยไม่ต้องกด) แค่พับเก็บได้
  // ยกเว้นเครื่องคำนวณค่าโอน: ยังเป็นหัวข้อแรกแต่พับไว้ (เจ้าของสั่ง 19 ธ.ค. 69 — กางอยู่แล้วดันผลตรวจลงไปหลายจอ)
  // ⚠️ ตอนสั่งพิมพ์ต้องกางทุกหัวข้อ (ดู beforeprint ใน render) ไม่งั้นหัวข้อที่พับไว้หายจาก PDF
  // ⚠️ body ว่าง = ไม่วาดหัวข้อเลย (กติกาข้อ 5) ห้ามวาดหัวข้อเปล่าพร้อมข้อความ "ยังไม่มีข้อมูล"
  function secHtml(id, title, body, closed){
    if(!body) return '';
    return '<details class="ld-sec" id="'+id+'"'+(closed?'':' open')+'>'+
      '<summary><h2>'+esc(title)+'</h2><span class="ld-sec-ico" aria-hidden="true"></span></summary>'+
      '<div class="ld-sec-b">'+body+'</div>'+
    '</details>';
  }

  // ---------- สรุปผลตรวจใต้ราคา (19 ธ.ค. 69) ----------
  // ⚠️ อ่านสถานะจาก NJHealth.topic() ตัวเดียวกับตารางเต็มข้างล่าง — ห้ามคิดสถานะเองที่นี่ (สองที่จะขัดกัน)
  // ⚠️ รายหัวข้อขึ้นเฉพาะแปลงที่ทีมตรวจแล้ว (tier 2 · กติกาข้อ 10) · ไม่มีอะไรตรวจ = ไม่วาดกล่อง (กติกาข้อ 5)
  // ⚠️ ข้อที่ต้องดูเพิ่มขึ้นก่อนเสมอ และข้อที่ยังไม่ตรวจต้องนับให้เห็น ไม่ซ่อน (ยังไม่ตรวจ ≠ ไม่มีปัญหา)
  function checkSumHtml(L, tier){
    var good=[], care=[], none=0;
    if(tier===2 && window.NJHealth && NJHealth.topic){
      CHECKS.forEach(function(c){
        var st=NJHealth.topic(L,c.k).state;
        if(st==='ok') good.push(c.t); else if(st==='none') none++; else care.push(c.t);
      });
    }
    var badge=window.NJVerified ? NJVerified.badgeHtml(L.verify) : '';
    var done=good.length+care.length;
    if(!done && !badge) return '';
    var group=function(cls, ico, head, list){
      return list.length ? '<div class="ld-sum-g '+cls+'"><b>'+head+'</b><ul>'+
        list.map(function(t){ return '<li><span aria-hidden="true">'+ico+'</span> '+esc(t)+'</li>'; }).join('')+'</ul></div>' : '';
    };
    var when=thaiDate(L.verifiedAt);
    return '<div class="ld-sum">'+
      '<p class="ld-sum-h"><b>สรุปผลตรวจแปลงนี้</b>'+
        (done ? '<span>ตรวจแล้ว '+done+' จาก '+CHECKS.length+' หัวข้อ'+(when?' · '+esc(when):'')+'</span>' : '')+'</p>'+
      group('care', '!', 'ต้องดูเพิ่มก่อนตัดสินใจ', care)+
      group('good', '✓', 'ตรวจแล้ว ไม่พบประเด็นสำคัญ', good)+
      (done && none ? '<p class="ld-sum-none">ยังไม่ได้ตรวจ '+none+' หัวข้อ</p>' : '')+
      (badge ? '<div class="ld-sum-lv">'+badge+'</div>' : '')+
      '<a class="ld-sum-more" href="#ld-s-check">ดูผลตรวจและรายละเอียดทั้งหมด ↓</a>'+
    '</div>';
  }

  // ⚠️ ทุกแถวผ่าน NJHealth.topic() — ตัวเดียวกับรายงานสุขภาพแปลง (health.js) สองแผงจึงไม่ขัดกันเอง
  //    (เคยขัดจริงบน OP-102: แผงนี้ "ยังไม่ได้ตรวจหมุด" แต่รายงานสุขภาพ "พบ 1 จาก 10 หมุด")
  //    · สถานะว่าง = ยังไม่ได้ตรวจ → ขีด "—" ไม่มีค่า ไม่มีหมายเหตุ แม้ทีมพิมพ์อะไรไว้ (กติกาข้อ 2 ด้านบน)
  //    · ข้อความอธิบายมาตรฐาน (hint) ขึ้นเฉพาะแถวที่มาจากรายงานสุขภาพหรือสองแหล่งขัดกัน — แปลงที่มีแค่ checks หน้าตาเดิม
  function tier2Html(L){
    if(!window.NJHealth||!NJHealth.topic) return '';
    var done=0;
    var rows=CHECKS.map(function(c){
      var t=NJHealth.topic(L,c.k), st=t.state;
      if(st!=='none') done++;
      var ico = st==='ok'   ? '<span class="ld-ico ok">✓</span>'
              : st==='none' ? '<span class="ld-ico none">—</span>'
              :               '<span class="ld-ico warn">!</span>';
      var txt = st==='none' ? 'ยังไม่ได้ตรวจหัวข้อนี้'
              : (t.note || ((t.src==='health'||t.conflict) ? t.hint : ''));
      var note = txt ? '<span>'+esc(txt)+'</span>' : '';
      var val = t.value ? '<span class="ld-val">'+esc(t.value)+'</span>' : '';
      return '<div class="ld-crow'+(st==='none'?' dim':'')+'">'+ico+'<div><b>'+esc(c.t)+'</b>'+note+'</div>'+val+'</div>';
    }).join('');
    var when=thaiDate(L.verifiedAt);
    var by=L.verifiedBy?(' โดย '+esc(String(L.verifiedBy).replace(/เเ/g,'แ'))):'';
    // สรุปตรวจแล้ว/ยังไม่ตรวจ — บอกตรงๆ ว่ายังเหลือหัวข้อไหน (ยังไม่ตรวจ ≠ ไม่มีปัญหา)
    var sum='<p class="ld-tier-sum">ตรวจแล้ว <b>'+done+'</b> จาก '+CHECKS.length+' หัวข้อ'+
      (done<CHECKS.length?' · ยังไม่ตรวจ '+(CHECKS.length-done)+' หัวข้อ (ยังไม่ตรวจ ไม่ได้แปลว่าไม่มีประเด็น)':'')+'</p>';
    return '<section class="ld-tier t2">'+
      '<div class="ld-tier-h"><b>✓ ผลตรวจรายหัวข้อโดย NJ</b><em>ใบอนุญาต 351</em></div>'+
      sum+
      rows+
      '<p class="ld-tier-foot">'+
        (when?('ตรวจสอบเมื่อ '+esc(when)+esc(by)+' · '):'')+
        'ข้อมูลอ้างอิงจากเอกสารสิทธิ์และสารบบที่ดิน ณ วันที่ตรวจ ผู้ซื้อควรตรวจสอบซ้ำอีกครั้งในวันโอนกรรมสิทธิ์'+
      '</p>'+
    '</section>';
  }

  // ผลตรวจเฉพาะห้องชุด (รอบคอนโด 2 · `l.condoChecks` อยู่ระดับบนสุดของประกาศ ไม่ได้อยู่ใน `l.land`)
  // ⚠️ หัวข้อ ข้อความสถานะ วันที่ ผู้ตรวจ และข้อความกำกับ มาจาก API ทั้งหมด — ห้ามพิมพ์รายการ/คำปฏิเสธซ้ำไว้ที่นี่
  //    (ต้นฉบับคือ lib/condochecks.js ฝั่งระบบ · `contracts.test.js` ล็อกว่าไฟล์นี้ไม่มีรายการฝัง)
  // ⚠️ null = ไม่ใช่คอนโด/ยังไม่มีข้อไหนตรวจ → คืนสตริงว่าง ไม่วาดกล่องว่าง (กติกาข้อ 5)
  // ⚠️ ข้อที่ยังไม่ตรวจต้องแสดงเป็นขีด "—" พร้อมคำว่า "ยังไม่ได้ตรวจ" ห้ามซ่อนและห้ามแสดงเป็นผ่าน (ยังไม่ตรวจ ≠ ไม่มีปัญหา)
  // ⚠️ ชุดนี้แยกจากแผง "ระดับ 1/2" — ไม่ได้เปลี่ยนระดับข้อมูลของประกาศ จึงใช้คลาส .tc คนละสีกับ .t1/.t2 และไม่ใช้ป้าย "ตรวจโดย NJ"
  // ---------- วิดีโอทรัพย์ (ฝากขายชัวร์ · ระบบ 3 พ.ย. 69) ----------
  // ⚠️ ระบบส่งเฉพาะคลิปที่ทีมตรวจแล้ว ({url, duration, width, height, quality} · ไม่มีชื่อไฟล์/ผู้แนบ) · ไม่มี/API รุ่นเก่า = ไม่มีหัวข้อ (กติกาข้อ 5)
  // ⚠️ ไม่เล่นเอง ไม่ปิดเสียงให้ — ผู้ซื้อกดเล่นเอง (เปลืองเน็ตมือถือ) · preload="metadata" โหลดแค่หัวไฟล์
  //    `#t=0.1` ให้ Safari มือถือวาดเฟรมแรกเป็นภาพปก (ระบบไม่มี ffmpeg ทำภาพปกให้)
  // ⚠️ รับเฉพาะลิงก์ http(s) — ลิงก์ชนิดอื่นถูกทิ้ง ไม่ใส่ลง src
  function videosOf(l){
    return (Array.isArray(l.videos) ? l.videos : []).filter(function(v){
      return v && typeof v.url==='string' && /^https?:\/\//.test(v.url);
    }).slice(0,5);
  }
  function videosHtml(l){
    var vs=videosOf(l);
    if(!vs.length) return '';
    return '<div class="ld-vids">'+vs.map(function(v,i){
      var w=Number(v.width)||0, h=Number(v.height)||0;
      var tall=h>w;
      var sec=Math.round(Number(v.duration)||0);
      return '<figure class="ld-vid'+(tall?' tall':'')+'">'+
        '<video src="'+esc(v.url)+'#t=0.1" controls preload="metadata" playsinline'+
          (w&&h?' width="'+w+'" height="'+h+'"':'')+
          ' aria-label="วิดีโอทรัพย์ คลิปที่ '+(i+1)+'"></video>'+
        '<figcaption>คลิปที่ '+(i+1)+(sec?' · '+sec+' วินาที':'')+(v.quality?' · '+esc(v.quality):'')+'</figcaption>'+
      '</figure>';
    }).join('')+'</div>';
  }

  function condoChecksHtml(l){
    var cc=l&&l.condoChecks;
    if(!cc||!cc.items||!cc.items.length) return '';
    var done=cc.items.filter(function(i){ return i.status; }).length;
    var rows=cc.items.map(function(i){
      var st=i.status||'';
      var ico = st==='ok'   ? '<span class="ld-ico ok">✓</span>'
              : st==='warn' ? '<span class="ld-ico warn">!</span>'
              :               '<span class="ld-ico none">—</span>';
      var line=[i.statusTh||'', i.at?('ตรวจเมื่อ '+thaiDate(i.at)):''].filter(Boolean).join(' · ');
      var note=i.note?'<span>'+esc(i.note)+'</span>':'';
      var val=i.value?'<span class="ld-val">'+esc(i.value)+'</span>':'';
      return '<div class="ld-crow'+(st?'':' dim')+'">'+ico+'<div><b>'+esc(i.th)+'</b>'+
        '<span class="ld-cst">'+esc(line)+'</span>'+note+'</div>'+val+'</div>';
    }).join('');
    return '<section class="ld-tier tc">'+
      '<div class="ld-tier-h"><b>🏢 ผลตรวจเฉพาะห้องชุด</b><em>'+esc(cc.by||'')+'</em></div>'+
      '<p class="ld-tier-sum">ตรวจแล้ว <b>'+done+'</b> จาก '+cc.items.length+' หัวข้อ'+
        (done<cc.items.length?' · ยังไม่ตรวจ '+(cc.items.length-done)+' หัวข้อ (ยังไม่ตรวจ ไม่ได้แปลว่าไม่มีประเด็น)':'')+'</p>'+
      rows+
      '<p class="ld-tier-foot">'+esc(cc.disclaim||'')+' · ชุดตรวจนี้แยกจากระดับข้อมูลของประกาศ ไม่ได้เปลี่ยนระดับ 1/2</p>'+
    '</section>';
  }

  // แผนที่แปลง — มี 2 โหมด ขึ้นกับว่าทีมงานปักหมุดให้แปลงนี้ไว้หรือยัง
  //   pinLat/pinLng มีค่า = ทีมงานเลือกจุดนี้เองในระบบว่าให้ลูกค้าเห็นได้ → ปักหมุดตำแหน่งจริง
  //   ไม่มี              = ถอยไปค้นด้วยข้อความทำเล ได้แผนที่ระดับพื้นที่ ไม่ใช่จุดแม่นยำ
  // ⚠️ API สาธารณะไม่เคยส่ง lat/lng (พิกัดภายในจากงานรังวัด) ออกมาเลย — ดู publicLand ใน server.js
  // ห้ามเปลี่ยนมาอ่าน L.lat/L.lng ตรงนี้ เพราะจะกลายเป็นเผยพิกัดของแปลงที่ไม่มีใครเคยกดอนุญาต
  function pinOf(L){
    var la=Number(L.pinLat), ln=Number(L.pinLng);
    if(!isFinite(la)||!isFinite(ln)||L.pinLat==null||L.pinLng==null) return null;
    return [la,ln];
  }
  // locHidden = ทีมเลือกไม่เผยตำแหน่งแน่นอน (API ส่ง hidden มา · ระบบ sw v362) — ไม่มีหมุดมาด้วยอยู่แล้ว เปลี่ยนแค่ถ้อยคำ
  function locHidden(l){ return !!(l&&Array.isArray(l.hidden)&&l.hidden.indexOf('location')>=0); }
  function mapHtml(L,approx){
    var pin=pinOf(L);
    if(!pin && !L.locality) return '';
    var src,head,note;
    if(pin){
      src='https://www.google.com/maps?q='+pin[0]+','+pin[1]+'&z=17&output=embed';
      head='📍 ตำแหน่งแปลงบนแผนที่';
      note='หมุดนี้คือตำแหน่งแปลงที่ทีมงานระบุไว้ · แนวเขตที่แน่นอนต้องยืนยันด้วยการรังวัดในสนาม — '+
           'ทักไลน์เพื่อนัดดูที่จริงกับทีมงานได้';
    }else{
      src='https://www.google.com/maps?q='+encodeURIComponent(L.locality+' ประเทศไทย')+'&z=14&output=embed';
      head=approx?'📍 ตำแหน่งโดยประมาณ':'📍 ทำเลโดยประมาณ';
      note='ตำแหน่งบนแผนที่เป็นค่าประมาณระดับพื้นที่เท่านั้น ไม่ใช่พิกัดจุดแปลงที่แน่นอน — ทักไลน์เพื่อขอนัดดูที่จริงกับทีมงาน';
    }
    return '<section class="ld-map">'+
      '<div class="ld-map-h">'+head+'</div>'+
      '<div class="ld-map-frame"><iframe src="'+esc(src)+'" loading="lazy" referrerpolicy="no-referrer-when-downgrade" title="แผนที่ตำแหน่งแปลงที่ดิน"></iframe></div>'+
      (pin?('<a class="ld-map-open" href="https://www.google.com/maps/search/?api=1&query='+pin[0]+','+pin[1]+'" target="_blank" rel="noopener">เปิดใน Google Maps / ขอเส้นทาง →</a>'):'')+
      '<p class="ld-map-note">'+note+'</p>'+
    '</section>';
  }

  // สถานที่ใกล้เคียง — ข้อมูลจาก Google Places ที่ทีมงานดึงไว้ตอนตรวจแปลง
  // ⚠️ นี่คือข้อมูลของบุคคลที่สาม ไม่ใช่สิ่งที่ทีมช่างรังวัดไปยืนยันเองในสนาม
  //    จึงต้องแยกหน้าตาออกจากแผงผลตรวจ 7 หัวข้อให้ชัด และต้องบอกที่มา + วันที่ดึงเสมอ
  //    (ร้าน/โรงเรียน/โรงพยาบาลปิดหรือย้ายได้ ข้อมูลวันนี้ไม่ใช่คำรับประกันว่าพรุ่งนี้ยังอยู่)
  function nearbyHtml(L){
    var n=L.nearby;
    if(!n || !n.groups || !n.groups.length) return '';
    var hasWalk=n.groups.some(function(g){ return (g.items||[]).some(function(it){ return Number(it.walkMin)>0; }); });
    var groups=n.groups.map(function(g){
      var items=(g.items||[]).map(function(it){
        // เวลาเดิน — ⚠️ มาจาก `walkMin` ที่เซิร์ฟเวอร์คำนวณให้ (80 ม./นาที · ไม่เกิน 1.5 กม.) ห้ามหารเอง · ไม่มี = ไม่ขึ้น
        var wm=Number(it.walkMin)||0;
        return '<li><span>'+esc(it.name)+'</span><b>'+Number(it.km||0).toFixed(1)+' กม.'+
          (wm>0?'<small class="ld-nb-walk"> · เดินประมาณ '+wm+' นาที</small>':'')+'</b></li>';
      }).join('');
      if(!items) return '';
      return '<div class="ld-nb-g"><h3>'+esc(g.icon||'')+' '+esc(g.label)+'</h3><ul>'+items+'</ul></div>';
    }).join('');
    if(!groups) return '';
    return '<section class="ld-nb">'+
      '<div class="ld-nb-h">สถานที่ใกล้เคียง<small>ในรัศมีประมาณ 5 กม. จากตำแหน่งแปลง</small></div>'+
      groups+
      '<p class="ld-nb-foot">ข้อมูลสถานที่จาก Google Places · สำรวจเมื่อ '+esc(thaiDate(n.at))+' · '+
        'ระยะทางเป็นเส้นตรงจากตำแหน่งแปลง ไม่ใช่ระยะทางขับรถ — สถานที่อาจเปลี่ยนแปลงได้ ควรตรวจสอบอีกครั้งก่อนตัดสินใจ'+
        // นาทีเดินคิดจากระยะเส้นตรงด้วยความเร็วเดินคงที่ — ไม่ใช่เวลาเดินจริงตามทางเท้า/ทางข้าม
        (hasWalk?' · เวลาเดินเป็นค่าประมาณจากระยะเส้นตรง เดินจริงอาจนานกว่านี้':'')+'</p>'+
    '</section>';
  }

  function tier1Html(L){
    var known=[];
    // ประเภทสิ่งปลูกสร้าง + จำนวนชั้น (2026-09-11) — แสดงเฉพาะที่ทีมกรอกแล้ว
    // ว่าง = ยังไม่ได้กรอก ไม่ใช่ "ที่ดินเปล่า" · ไม่กรอกก็ไม่ต้องขึ้นแถวนี้เลย
    var PT=(window.NJVocab&&window.NJVocab.PROPERTY_TH)||{};
    if(L.propertyType&&PT[L.propertyType]) known.push(['ประเภททรัพย์','ทีมงานบันทึกจากข้อมูลที่เจ้าของแจ้ง',PT[L.propertyType]+(L.floors>0?' · '+L.floors+' ชั้น':'')]);
    if(L.deedArea) known.push(['เนื้อที่ตามหน้าโฉนด','อ่านจากเอกสารสิทธิ์ที่เจ้าของแสดง',L.deedArea]);
    if(L.zoning)   known.push(['ผังเมืองรวม','ตรวจจากระบบผังเมืองของหน่วยงานราชการ',L.zoning]);
    if(L.locality) known.push(['ตำแหน่งแปลงโดยประมาณ','อ้างอิงระวางจากกรมที่ดิน',L.locality]);
    var kHtml=known.map(function(k){
      return '<div class="ld-crow"><span class="ld-ico ok">✓</span><div><b>'+esc(k[0])+'</b><span>'+esc(k[1])+'</span></div><span class="ld-val">'+esc(k[2])+'</span></div>';
    }).join('');
    var uHtml=TIER1_UNKNOWN.map(function(u){
      return '<div class="ld-crow dim"><span class="ld-ico none">—</span><div><b>'+esc(u[0])+'</b><span>'+esc(u[1])+'</span></div></div>';
    }).join('');
    return '<section class="ld-tier t1">'+
      '<div class="ld-tier-h"><b>◐ ข้อมูลเบื้องต้น</b><em>ยังไม่รังวัด</em></div>'+
      kHtml+uHtml+
      '<p class="ld-tier-foot">เราแสดงเฉพาะสิ่งที่ตรวจสอบได้จริง — ช่องที่ขึ้น “—” หมายถึง<b>ยังไม่ได้ตรวจ</b> ไม่ใช่ “ไม่มีปัญหา”</p>'+
      '<div class="ld-upsell">'+
        '<b>สนใจแปลงนี้ แต่อยากมั่นใจก่อน?</b>'+
        '<p>ทีมช่างรังวัดของเราเข้าไปรังวัดและตรวจเอกสารเชิงลึกให้ได้ ผลตรวจจะแสดงบนหน้านี้ให้ทุกคนเห็น</p>'+
        '<a class="ld-upbtn" href="'+LINE+'" target="_blank" rel="noopener" data-contact="line">ขอให้ตรวจสอบแปลงนี้</a>'+
      '</div>'+
    '</section>';
  }

  // ---------- แกลเลอรีรูป (แบบโมเสก · 2026-09-27) ----------
  //
  // เดิมเป็นสไลด์เลื่อนเองทีละรูปเต็มความกว้าง — ผู้ซื้อต้องรอ/กดทีละใบกว่าจะรู้ว่าแปลงนี้มีรูปอะไรบ้าง
  // แบบใหม่ตามเว็บอสังหาฯ ที่เจ้าของส่งมา: จอกว้างเห็น 5 รูปพร้อมกัน (ใหญ่ 1 + เล็ก 4) · มือถือปัดนิ้วเลื่อนเอง
  // แตะรูปไหนก็เปิดดูเต็มจอ (lightbox) ที่ใบนั้น
  //
  // ⚠️ รูปใหญ่ใบแรกยังเป็น object-fit:contain + พื้นหลังเบลอเหมือนเดิม (เหตุผลที่ .ld-tile.t0 ใน land.css)
  //    ภาพกราฟิกแผนที่ที่มีตัวหนังสือชิดขอบต้องไม่ถูกครอบตัดในจุดที่คนดูเป็นใบแรก
  //    รูปเล็กใช้ไฟล์ย่อ 800×600 (ครอบตัดมาแล้ว) ได้ เพราะเป็นแค่ตัวอย่าง — เต็มจอใช้ไฟล์ต้นฉบับเสมอ
  // ⚠️ ไม่เลื่อนเองอีกแล้ว — การเลื่อนเองขัดกับ prefers-reduced-motion และทำให้คนอ่านรูปไม่ทัน
  // ⚠️ รูปทั้งหมดของแปลงเป็นภาพถ่ายจริงของแปลงนั้น (กติกาข้อ 9) · ห้ามเติมรูปแทนเมื่อรูปไม่ครบ 5
  // ไฟล์ย่อโหลดไม่ขึ้น → ถอยไปไฟล์ต้นฉบับ (ตัวดักอยู่ที่ NJListing.imgFallback · ดูเหตุผลใน listingcard.js)
  function fullAttr(thumb, full){
    return (thumb && full && thumb!==full) ? ' data-full="'+esc(full)+'"' : '';
  }
  function galleryHtml(photos, thumbs, altBase){
    var n=photos.length;
    if(!n) return '<div class="ld-gal ld-mosaic n0"><div class="ld-noimg"></div></div>';
    var tiles=photos.map(function(src,i){
      var alt=esc(altBase)+(n>1?' (รูปที่ '+(i+1)+' จาก '+n+')':'');
      var lbl='เปิดรูปที่ '+(i+1)+' จาก '+n+' แบบเต็มจอ';
      if(i===0){
        // ภาพพื้นหลังเบลอ = รูปใบเดียวกันขยายเต็มกรอบ ใช้ถมแถบว่างข้างภาพแนวตั้ง · aria-hidden เพราะประดับล้วน
        return '<button type="button" class="ld-tile t0" data-open="0" aria-label="'+lbl+'">'+
          '<img class="ld-gal-bd" src="'+esc(src)+'" alt="" aria-hidden="true">'+
          '<img class="ld-tile-img" src="'+esc(src)+'" alt="'+alt+'" fetchpriority="high">'+
          '<span class="ld-wm"><span>ที่ดินชัวร์</span><small>njteedinsure.com</small></span>'+
        '</button>';
      }
      return '<button type="button" class="ld-tile" data-open="'+i+'" aria-label="'+lbl+'">'+
        '<img class="ld-tile-img" src="'+esc(thumbs[i]||src)+'"'+fullAttr(thumbs[i],src)+' alt="'+alt+'" loading="lazy" decoding="async">'+
      '</button>';
    }).join('');
    // ⚠️ ตัวนับกับปุ่ม "ดูทั้งหมด" ต้องอยู่นอกแถบที่เลื่อนได้ (.ld-strip) — ลูกที่ position:absolute
    //    ในกล่องที่ scroll ได้จะเลื่อนหายไปพร้อมรูปใบแรกตอนปัดนิ้วบนมือถือ
    return '<div class="ld-gal ld-mosaic n'+Math.min(n,5)+'" data-count="'+n+'"><div class="ld-strip">'+tiles+'</div>'+
      (n>1?'<span class="ld-gal-count" aria-hidden="true">1/'+n+'</span>':'')+
      '<button type="button" class="ld-gal-all" data-open="0">'+
        '<span aria-hidden="true">▦</span> '+(n>1?'ดูรูปทั้งหมด ('+n+')':'ดูรูปเต็มจอ')+'</button>'+
    '</div>';
  }

  // ตัวเลข "2/10" บนมือถือ — อัปเดตตามตำแหน่งที่ปัดนิ้วไป (แถบรูปเป็น scroll-snap แนวนอน)
  function initGallery(root){
    if(!root) return;
    var count=root.querySelector('.ld-gal-count');
    var strip=root.querySelector('.ld-strip');
    var n=Number(root.getAttribute('data-count'))||0;
    if(!count||!strip||n<2) return;
    var raf=0;
    strip.addEventListener('scroll', function(){
      if(raf) return;
      raf=requestAnimationFrame(function(){
        raf=0;
        var w=strip.clientWidth||1;
        var i=Math.min(n-1, Math.max(0, Math.round(strip.scrollLeft/w)));
        var t=(i+1)+'/'+n;
        if(count.textContent!==t) count.textContent=t;
      });
    }, {passive:true});
  }

  // ---------- ดูรูปเต็มจอ (lightbox) ----------
  // ใช้ <dialog> ของเบราว์เซอร์: กัก focus ในกล่อง + ปิดด้วย Esc ได้เอง (ไม่ต้องเขียนตัวกัก focus เอง)
  // ⚠️ เบราว์เซอร์เก่าที่ไม่มี showModal → เปิดแบบธรรมดา ยังดูรูป/ปิดได้ครบ
  // ⚠️ รูปใส่ผ่าน .src ไม่ใช่ innerHTML — ที่อยู่รูปจาก API จึงไม่มีทางหลุดไปเป็นโค้ด
  var lb=null;
  function openLightbox(photos, start, altBase){
    if(!photos.length) return;
    if(!lb){
      lb=document.createElement('dialog');
      lb.className='ld-lb';
      lb.setAttribute('aria-label','รูปภาพของแปลง');
      lb.innerHTML=
        '<div class="ld-lb-top"><span class="ld-lb-count" aria-live="polite"></span>'+
          '<button type="button" class="ld-lb-x" aria-label="ปิดหน้าดูรูป">✕</button></div>'+
        '<div class="ld-lb-stage">'+
          '<button type="button" class="ld-lb-nav prev" aria-label="รูปก่อนหน้า">‹</button>'+
          '<img class="ld-lb-img" alt="">'+
          '<button type="button" class="ld-lb-nav next" aria-label="รูปถัดไป">›</button>'+
          '<span class="ld-wm ld-lb-wm"><span>ที่ดินชัวร์</span><small>njteedinsure.com</small></span>'+
        '</div>'+
        '<div class="ld-lb-strip"></div>';
      document.body.appendChild(lb);
    }
    var img=lb.querySelector('.ld-lb-img'), cnt=lb.querySelector('.ld-lb-count'), strip=lb.querySelector('.ld-lb-strip');
    var idx=0, n=photos.length;
    strip.innerHTML='';
    photos.forEach(function(src,i){
      var b=document.createElement('button');
      b.type='button'; b.className='ld-lb-th'; b.setAttribute('aria-label','รูปที่ '+(i+1));
      var t=document.createElement('img'); t.alt=''; t.loading='lazy'; t.src=src;
      b.appendChild(t);
      b.addEventListener('click', function(){ show(i); });
      strip.appendChild(b);
    });
    lb.querySelector('.prev').hidden=lb.querySelector('.next').hidden=(n<2);
    strip.hidden=(n<2);
    function show(i){
      idx=(i+n)%n;
      img.src=photos[idx];
      img.alt=altBase+(n>1?' (รูปที่ '+(idx+1)+' จาก '+n+')':'');
      cnt.textContent=(idx+1)+' / '+n;
      [].forEach.call(strip.children, function(c,j){ c.classList.toggle('on', j===idx); if(j===idx&&c.scrollIntoView) c.scrollIntoView({block:'nearest',inline:'center'}); });
    }
    function close(){
      if(!lb.open) return;
      if(lb.close) lb.close();
      else { lb.removeAttribute('open'); lb.dispatchEvent(new Event('close')); }   // เบราว์เซอร์เก่าไม่ยิง close เอง
    }
    // ผูกตัวจัดการใหม่ทุกครั้งที่เปิด (รายการรูปผูกกับแปลงที่เปิดอยู่) แล้วถอดตอนปิด
    function onKey(e){
      if(e.key==='ArrowRight'){ show(idx+1); e.preventDefault(); }
      else if(e.key==='ArrowLeft'){ show(idx-1); e.preventDefault(); }
    }
    function onClick(e){
      if(e.target.closest('.ld-lb-x')) return close();
      if(e.target.closest('.ld-lb-nav.prev')) return show(idx-1);
      if(e.target.closest('.ld-lb-nav.next')) return show(idx+1);
      // แตะพื้นหลังว่าง (นอกรูป/ปุ่ม) = ปิด — พฤติกรรมที่คนคุ้นจากแอปรูปภาพ
      if(e.target===lb || e.target.classList.contains('ld-lb-stage')) return close();
      // รูปกางเต็มเวที (object-fit:contain) — แตะแถบว่างข้างรูปก็ต้องปิดได้เหมือนแตะพื้นหลัง
      if(e.target===img && img.naturalWidth){
        var r=img.getBoundingClientRect(), s=Math.min(r.width/img.naturalWidth, r.height/img.naturalHeight);
        var w=img.naturalWidth*s, h=img.naturalHeight*s;
        var px=e.clientX-r.left-(r.width-w)/2, py=e.clientY-r.top-(r.height-h)/2;
        if(px<0||py<0||px>w||py>h) close();
      }
    }
    var x0=null;
    function onTs(e){ x0=e.touches&&e.touches.length===1 ? e.touches[0].clientX : null; }
    function onTe(e){
      if(x0==null) return;
      var dx=(e.changedTouches[0].clientX)-x0; x0=null;
      if(Math.abs(dx)>45) show(idx+(dx<0?1:-1));
    }
    var stage=lb.querySelector('.ld-lb-stage');
    lb.addEventListener('keydown', onKey);
    lb.addEventListener('click', onClick);
    stage.addEventListener('touchstart', onTs, {passive:true});
    stage.addEventListener('touchend', onTe);
    lb.addEventListener('close', function done(){
      lb.removeEventListener('keydown', onKey);
      lb.removeEventListener('click', onClick);
      stage.removeEventListener('touchstart', onTs);
      stage.removeEventListener('touchend', onTe);
      lb.removeEventListener('close', done);
      document.documentElement.classList.remove('ld-lb-lock');
      if(lastFocus&&lastFocus.focus) lastFocus.focus();
    });
    var lastFocus=document.activeElement;
    document.documentElement.classList.add('ld-lb-lock');
    if(lb.showModal) lb.showModal(); else lb.setAttribute('open','');
    show(start||0);
    // ⚠️ ไม่ยิงสถิติ — ชื่อเหตุการณ์ใหม่ต้องขึ้นทะเบียนทั้ง analytics.js และ server.js ก่อน (กติกาข้อ 6)
    //    ยิงชื่อที่ไม่มีในทะเบียน = ถูกทิ้งเงียบๆ แล้วคนอ่านสถิติคิดว่าไม่มีใครเปิดดูรูป
  }

  // ---------- รหัสทรัพย์ ----------
  //
  // ทำไมต้องเด่นขนาดนี้: ผู้ซื้อส่วนใหญ่ทักไลน์เข้ามาว่า "สนใจที่แปลงนึงในเว็บ" โดยไม่บอกว่าแปลงไหน
  // ทีมงานต้องไล่ถามย้อน และบ่อยครั้งจับคู่กลับไม่ได้เลยว่าเป็นแปลงของผู้ฝากขายรายใด
  // แปลว่า **เจ้าของที่ดินไม่เคยรู้ว่ามีคนสนใจแปลงของตัวเอง** ซึ่งเป็นสิ่งที่เราสัญญากับเขาไว้
  // รหัสนี้คือกุญแจดอกเดียวที่ทำให้แอดมินเปิดใบที่ถูกต้องแล้วโทรแจ้งเจ้าของได้ทันที
  //
  // ⚠️ ปุ่มคัดลอกต้องมี fallback เสมอ — navigator.clipboard ใช้ไม่ได้บน http:// และในเว็บวิวบางตัว
  // ล้มเหลวแล้วเงียบ = ผู้ซื้อคิดว่าคัดลอกแล้ว วางในไลน์ไม่ติด แล้วก็ไม่แจ้งรหัสอยู่ดี
  function codeHtml(l){
    return '<div class="ld-code">'+
      '<div class="ld-code-main">'+
        '<span class="ld-code-label">รหัสทรัพย์</span>'+
        '<b class="ld-code-val" id="ld-code-val">'+esc(l.id)+'</b>'+
      '</div>'+
      '<div class="ld-code-acts">'+
        '<button type="button" class="ld-code-btn" id="ld-code-copy" data-code="'+esc(l.id)+'">⧉ คัดลอกรหัส</button>'+
        // ปุ่มนี้ให้ compare.js เป็นคนสลับข้อความ (data-on/data-off) — บนการ์ดใช้คำสั้นว่า "เทียบ"
        // แต่บนหน้านี้มีที่พอเขียนเต็มประโยค จึงบอกข้อความของตัวเองไปให้
        '<button type="button" class="ld-code-btn njcmp-inline" data-njcmp="'+esc(l.id)+'" '+
          'data-off="＋ เทียบกับแปลงอื่น" data-on="✓ อยู่ในรายการเทียบแล้ว">'+
          '<span class="njcmp-txt">＋ เทียบกับแปลงอื่น</span></button>'+
      '</div>'+
      '<p class="ld-code-note">แจ้งรหัสนี้ทุกครั้งที่ทักไลน์ โทร หรือส่งข้อความเข้ามา — ทีมงานจะเปิดแปลงที่ถูกใบได้ทันที '+
        'และแจ้งเจ้าของที่ดินให้ทราบว่ามีผู้สนใจ</p>'+
    '</div>';
  }

  // ---------- สนใจแปลงนี้ + บริการเพิ่มเติม ----------
  // เนื้อในฟอร์มมาจาก njservices.js (รายการบริการชุดเดียวกับหน้าแรก) — ห้ามเขียนรายการซ้ำที่นี่
  // ลิงก์ไปเว็บ NJ — รหัสทรัพย์เดินทางไปกับลิงก์เพื่อให้ฟอร์มฝั่ง NJ กรอกให้เอง
  // ⚠️ รหัสต้องเป็นรูปแบบรหัสจริงเท่านั้น (กันยัดข้อความแปลกเข้า URL ของอีกโดเมน)
  var NJ_SITE='https://njandconsulting.com/';
  function njLinkHtml(l){
    var code=/^[A-Z]{2,4}-\d{1,6}$/.test(String(l&&l.id||''))?String(l.id):'';
    var utm='utm_source=njteedinsure&utm_medium=referral&utm_campaign=crosslink&utm_content=land_detail';
    var href=NJ_SITE+'?'+utm+'&from=teedin_land'+(code?'&code='+encodeURIComponent(code):'')+'#nj-contact';
    return '<a class="ld-inspect ld-nj" href="'+esc(href)+'" target="_blank" rel="noopener" data-njlink="'+esc(code)+'">'+
      '<b>ปรึกษาการสอบเขตก่อนซื้อ กับสำนักงานช่างรังวัดเอกชน NJ</b>'+
      '<small>งานรังวัดสอบเขตที่ยื่นเรื่องผ่านสำนักงานที่ดิน — แนบรหัสทรัพย์'+(code?' '+esc(code):'')+' ไปให้แล้ว · เปิดเว็บ njandconsulting.com</small>'+
    '</a>'+
    '<a class="ld-njguide" href="guides.html#survey">ดูวิธีตรวจสอบที่ดินก่อนซื้อ →</a>';
  }
  // ฟอร์มสนใจแปลง — อยู่ในแถบข้าง ใต้การ์ดติดต่อ (แบบกระชับ `brief` ของ njservices.js)
  // ⚠️ ประกาศขายเองชัวร์ (saleBy 'owner') ใช้ฟอร์มส่งถึงเจ้าของแทน — ต้องติ๊กยินยอมเสมอ (เปิดเผยข้อมูลให้บุคคลที่สาม)
  //    เซิร์ฟเวอร์เป็นคนตัดสินว่าส่งถึงเจ้าของได้จริงไหม (route ในคำตอบ) หน้านี้แค่ขอ
  function inquiryHtml(l){
    if(l.saleBy==='owner') return ownerFormHtml(l);
    if(!window.NJServices) return '';
    return '<section class="njsv ld-inq" id="ld-inq" aria-labelledby="ld-inq-h">'+
      '<h2 id="ld-inq-h">สนใจแปลงนี้ — ให้ทีมงานติดต่อกลับ</h2>'+
      '<p class="ld-inq-lede">แนบรหัสทรัพย์ <b>'+esc(l.id)+'</b> ให้อัตโนมัติแล้ว ทีมงานจะรู้ทันทีว่าคุณสนใจแปลงไหน</p>'+
      '<div id="ld-inq-form"></div>'+
    '</section>';
  }

  // ลงประกาศเอง รอบ 3 (ระบบ 2 พ.ย. 69) — ชวนผู้ซื้อให้ทีมตรวจแปลงก่อนซื้อ ข้างฟอร์มและหลังส่งฟอร์ม
  // ⚠️ ลิงก์ไปฟอร์มเดิม (verify.html) เท่านั้น ไม่ส่งอีเมล/ไม่เก็บข้อมูลผู้ซื้อเพิ่ม (ผู้ซื้อไม่ได้ยินยอมรับข่าวสาร)
  //    กรอกแหล่ง "อื่นๆ" + ลิงก์หน้าประกาศ + หัวข้อ selflisted ผ่าน query ที่ verify.js รับอยู่แล้ว (prefillFromQuery)
  // รังวัดก่อนโอน — ก่อนรังวัดจริงเป็น "ข้อตกลง" ไม่ใช่ผลตรวจ (กติกาข้อ 10) · ราคาตามเนื้อที่จริงมาจากเซิร์ฟเวอร์ · ไม่ใช้คำรับประกัน
  function psArea(wa){
    var w=Number(wa)||0, rai=Math.floor(w/400), rest=w-rai*400, ngan=Math.floor(rest/100), left=Math.round((rest-ngan*100)*100)/100;
    return [rai?rai+' ไร่':'', ngan?ngan+' งาน':'', left||(!rai&&!ngan)?left+' ตร.ว.':''].filter(Boolean).join(' ');
  }
  function preSurveyHtml(l){
    var p=window.NJListing&&NJListing.preSurveyOf?NJListing.preSurveyOf(l.preSurvey):null;
    if(!p) return '';
    var S={
      wait:{h:'แปลงนี้ ถ้ามีการซื้อขาย ต้องรังวัดก่อนโอน',
        l:'เจ้าของทรัพย์<b>ตกลงไว้แล้ว</b>ว่า เมื่อมีผู้ซื้อวางมัดจำ จะให้ช่างรังวัดของเอ็นเจตรวจแนวเขตและเนื้อที่จริงก่อนวันโอน',
        n:'<b>ตอนนี้:</b> ยังไม่ได้เปิดงานรังวัด · เนื้อที่ในประกาศเป็นเนื้อที่ตามโฉนด',cur:-1,c:'สนใจแปลงนี้ — สอบถามเงื่อนไขรังวัด'},
      busy:{h:'แปลงนี้กำลังรังวัดก่อนโอน',
        l:'มีผู้ซื้อวางมัดจำแล้ว เอ็นเจเปิดงานรังวัดตามเงื่อนไขที่เจ้าของทรัพย์ตกลงไว้',
        n:'<b>ตอนนี้:</b> เปิดงานรังวัดแล้ว รอวันนัดลงพื้นที่ · เนื้อที่ในประกาศยังเป็นเนื้อที่ตามโฉนด',cur:1,c:'ฝากชื่อไว้ หากแปลงนี้กลับมาขาย'},
      done:{h:'แปลงนี้รังวัดแล้ว ก่อนโอน',l:'ผลรังวัดพร้อมให้ผู้ซื้อดูก่อนตกลงราคาสุดท้าย',n:'',cur:2,c:'สอบถามผลรังวัดและหมุดเขต'}
    }[p.state];
    if(p.state==='done'){
      var r=p.result;
      S.n='<b>ผล:</b> เนื้อที่จริง '+esc(psArea(r.actualWa))+(r.deedWa>0?' · โฉนด '+esc(psArea(r.deedWa))+(r.diffWa?' · ต่างกัน '+esc(String(Math.abs(r.diffWa)))+' ตร.ว.':' · ตรงกัน'):'');
    }
    var steps=['ผู้ซื้อตกลงและวางมัดจำ','เอ็นเจเปิดงานรังวัดทันที','ผู้ซื้อดูเนื้อที่จริงและหมุดเขต','ตกลงราคาสุดท้าย แล้วไปโอน'].map(function(t,i){
      var c=S.cur<0?'':(i<S.cur?'past':(i===S.cur?'cur':''));
      var note=c==='past'?'เสร็จแล้ว':(c==='cur'?'ขั้นปัจจุบัน':'');
      return '<li class="'+c+'"><b>'+t+'</b>'+(note?'<small>'+note+'</small>':'')+'</li>';
    }).join('');
    var pw=Number(l.pricePerWa)||0;
    var adj=p.state==='done'&&p.result.adjustedPrice>0&&p.result.diffWa?'<div><span>ราคาตามเนื้อที่จริง</span><span><b>'+money(p.result.adjustedPrice)+'</b> (ตัวเลขอ้างอิง · ราคาสุดท้ายตามที่ตกลงในสัญญา)</span></div>':'';
    return '<section class="ld-ps" aria-labelledby="ld-ps-h">'+
      '<div class="ld-ps-head"><div class="ld-ps-mark" aria-hidden="true"><svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2a7 7 0 0 0-7 7c0 4.9 5.4 10.9 6.3 11.8a1 1 0 0 0 1.4 0C13.6 19.9 19 13.9 19 9a7 7 0 0 0-7-7Zm0 9.5A2.5 2.5 0 1 1 12 6.5a2.5 2.5 0 0 1 0 5Z"/></svg></div>'+
        '<div><div class="ld-ps-kick">เงื่อนไขสำคัญของแปลงนี้</div><h2 id="ld-ps-h">'+S.h+'</h2><p class="ld-ps-lede">'+S.l+'</p></div></div>'+
      '<p class="ld-ps-now">'+S.n+'</p>'+
      '<ol class="ld-ps-steps">'+steps+'</ol>'+
      '<div class="ld-ps-know"><h3>สิ่งที่คุณจะรู้ก่อนจ่ายเงินก้อนใหญ่</h3>'+
        '<div class="ld-ps-g"><div><b>เนื้อที่จริง</b>เทียบกับที่เขียนในโฉนด</div><div><b>หมุดหลักเขต</b>ครบหรือขาด เดินดูหน้างานได้</div><div><b>แนวเขตข้างเคียง</b>มีรุกล้ำหรือมีคนคัดค้านไหม</div></div>'+
        '<div class="ld-ps-rows"><div><span>รูปแบบการรังวัด</span><span>'+esc(p.modeTh)+'</span></div>'+
          '<div><span>ถ้าเนื้อที่ไม่ตรงโฉนด</span><span>คิดราคาตามเนื้อที่จริง'+(pw?' ที่ '+money(pw)+'/ตร.ว.':'')+' ตามที่ตกลงในใบมัดจำ</span></div>'+adj+'</div>'+
        '<a class="ld-ps-cta" href="#ld-inq">'+S.c+'</a>'+
        '<p class="ld-ps-fine">เป็นเงื่อนไขที่เจ้าของทรัพย์ตกลงไว้กับที่ดินชัวร์ ไม่ใช่การรับรองผลรังวัด · วันรังวัดขึ้นกับคิวงานและการมาระวังแนวเขตของเจ้าของที่ดินข้างเคียง</p>'+
      '</div></section>';
  }
  function selfVerifyHref(l){
    return 'verify.html?source='+encodeURIComponent('อื่นๆ')+'&url='+encodeURIComponent(SITE_URL+'/land.html?id='+l.id)+'&topic=selflisted#form';
  }
  function selfVerifyHtml(l){
    if(l.selfListed!==true) return '';
    return '<div class="ld-selfchk"><b>ตรวจแปลงนี้ก่อนตัดสินใจซื้อ</b>'+
      '<span>ประกาศนี้เจ้าของลงเอง ยังไม่ผ่านการตรวจโดยที่ดินชัวร์ — ให้ทีมช่างรังวัดตรวจเอกสารสิทธิ์ แนวเขต และผังเมืองของแปลงนี้ก่อนได้</span>'+
      '<a href="'+esc(selfVerifyHref(l))+'">ส่งให้ทีมตรวจแปลงนี้ →</a></div>';
  }
  // ---------- เบอร์ผู้ลงประกาศเอง (20 พ.ย. 69) ----------
  // แสดงเฉพาะประกาศลงเองที่ผู้ลงติ๊กยินยอมให้แสดงเบอร์ในบัญชี (l.selfPhone === true จากระบบ)
  // ⚠️ ตัวเบอร์ไม่อยู่ในข้อมูลประกาศ — ดึงจาก /api/public/listings/:id/owner-phone ตอนผู้ชมกดเท่านั้น
  //    (กันกวาดเบอร์ + หน้าแปลงสแตติกไม่มีเบอร์ฝังใน HTML) · ไม่ติ๊ก = หน้าตาเดิมทุกอย่าง
  // ⚠️ กดดูเบอร์ยิง phone_reveal ตัวเดิม (นับเป็นผู้สนใจของแปลงนี้) ไม่ใช่ชนิดใหม่
  // 17 ธ.ค. 69 (เจ้าของกิจการสั่ง · ภาพ OP-136): ขยายเป็นทุกประกาศ — ระบบส่งธง l.phoneShown (true/false เท่านั้น) เมื่อเจ้าของทรัพย์ยินยอมแล้ว
  //   (เจ้าของติ๊กเองในบัญชี หรือทีมเปิดให้ในใบโอกาส) · ไม่มีธง = หน้าตาเดิมทุกอย่าง · ระบบรุ่นเก่าส่งแค่ selfPhone ก็ยังใช้ได้
  function ownerPhoneOn(l){ return l.phoneShown===true || (l.selfListed===true && l.selfPhone===true); }
  function ownerPhoneHtml(l){
    if(!ownerPhoneOn(l)) return '';
    var self=l.selfListed===true;
    return '<div class="ld-ownphone">'+
      '<span class="ld-ownphone-h">'+(self?'เบอร์ผู้ลงประกาศ':'เบอร์เจ้าของทรัพย์')+'</span>'+
      '<button type="button" class="ld-btn ownph" data-ownphone="'+esc(l.id)+'">📞 '+(self?'คลิกดูเบอร์ผู้ลงประกาศ':'คลิกดูเบอร์เจ้าของทรัพย์')+'</button>'+
      (self
        ? '<small>เบอร์นี้ผู้ลงประกาศให้แสดงเอง · ที่ดินชัวร์ไม่ได้ตรวจสอบตัวตนผู้ลงประกาศ — อย่าโอนเงินมัดจำก่อนเห็นแปลงและเอกสารสิทธิ์จริง</small>'
        : '<small>เจ้าของทรัพย์ยินยอมให้แสดงเบอร์นี้ · อย่าโอนเงินมัดจำก่อนเห็นแปลงและเอกสารสิทธิ์จริง</small>')+
    '</div>';
  }
  function ownerFormHtml(l){
    return '<section class="njsv ld-inq ld-own" id="ld-inq" aria-labelledby="ld-inq-h">'+
      '<h2 id="ld-inq-h">ติดต่อเจ้าของทรัพย์</h2>'+
      '<p class="ld-inq-lede">ประกาศ <b>'+(l.selfListed===true?'เจ้าของลงประกาศเอง':'ขายเองชัวร์')+'</b> — เจ้าของขายเอง '+(ownerPhoneOn(l)?'โทรหาผู้ลงประกาศได้โดยตรง หรือ':'')+'กรอกชื่อและเบอร์ ระบบจะส่งถึงเจ้าของให้ เจ้าของติดต่อกลับเอง · รหัสทรัพย์ <b>'+esc(l.id)+'</b></p>'+
      ownerPhoneHtml(l)+
      '<form class="njsv-form" id="ld-own-form" novalidate>'+
        '<label class="njsv-field"><span>ชื่อผู้ติดต่อ</span><input type="text" name="name" maxlength="80" autocomplete="name" placeholder="ระบุชื่อ"></label>'+
        '<label class="njsv-field"><span>เบอร์โทร</span><input type="tel" name="phone" maxlength="20" autocomplete="tel" inputmode="tel" placeholder="ระบุเบอร์โทร"></label>'+
        '<label class="njsv-field"><span>ข้อความถึงเจ้าของ <i>(ไม่บังคับ)</i></span><textarea name="note" rows="2" maxlength="500" placeholder="เช่น สะดวกดูที่วันเสาร์นี้ช่วงเช้า"></textarea></label>'+
        '<input type="text" name="website" class="njsv-hp" tabindex="-1" autocomplete="off" aria-hidden="true">'+
        '<label class="ld-own-ck"><input type="checkbox" name="pdpa"> <span>ยินยอมให้ส่งชื่อ เบอร์ และข้อความนี้ถึงเจ้าของทรัพย์ เพื่อติดต่อกลับเรื่องทรัพย์นี้เท่านั้น และให้บริษัท เอ็นเจ แอนด์ คอนซัลติ้ง จำกัด เก็บบันทึกการส่งไว้</span></label>'+
        '<div class="njsv-msg" data-own-msg role="alert" hidden></div>'+
        '<button type="submit" class="njsv-submit">ส่งถึงเจ้าของทรัพย์</button>'+
      '</form>'+
      '<p class="ld-own-note">ที่ดินชัวร์ไม่ได้เป็นตัวแทนการขายของประกาศนี้ · '+(l.selfListed===true?'':'ดูผลการตรวจสอบแปลงในหัวข้อด้านล่าง · ')+'สอบถามเรื่องข้อมูลแปลงกับทีมงานทางไลน์ได้</p>'+
      selfVerifyHtml(l)+
    '</section>';
  }
  function bindOwnerForm(l){
    var form=document.getElementById('ld-own-form'); if(!form) return;
    var msg=form.querySelector('[data-own-msg]'), btn=form.querySelector('button[type="submit"]'), sending=false;
    function v(n){ var el=form.elements[n]; return el?String(el.value||'').trim():''; }
    function say(kind,text){ msg.className='njsv-msg '+kind; msg.textContent=text; msg.hidden=false; }
    if(window.njTrackInternal) njTrackInternal('inquiry_view', l.id);
    form.addEventListener('submit', function(e){
      e.preventDefault(); if(sending) return;
      if(!v('name')){ say('bad','กรุณากรอกชื่อผู้ติดต่อ'); return; }
      if(v('phone').replace(/\D/g,'').length<9){ say('bad','กรุณากรอกเบอร์โทรให้ครบ'); return; }
      if(!form.elements.pdpa.checked){ say('bad','กรุณาติ๊กยินยอมให้ส่งข้อมูลถึงเจ้าของทรัพย์ก่อน'); return; }
      var body={ listingId:l.id, name:v('name'), phone:v('phone'), note:v('note'), website:v('website'),
        shareWithOwner:true, pdpa:true, ref:(window.NJAttrib&&NJAttrib.refText())||'land_owner' };
      if(window.NJAttrib) body.attrib=NJAttrib.value();
      sending=true; btn.disabled=true; say('wait','กำลังส่ง...');
      var base=window.NJ_API_BASE||'https://app.njteedinsure.com';
      fetch(base+'/api/public/inquiry',{ method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify(body) })
        .then(function(r){ return r.json().catch(function(){ return {}; }).then(function(d){ if(!r.ok) throw new Error(d.error||'ส่งไม่สำเร็จ'); return d; }); })
        .then(function(d){
          // เซิร์ฟเวอร์ตัดสินปลายทาง — route 'owner' = ส่งถึงเจ้าของ · อย่างอื่น = ทีมงานติดต่อกลับแทน (บอกตามจริง)
          var toOwner=d&&d.route==='owner';
          form.parentNode.innerHTML='<div class="njsv-done"><b>✓ '+(toOwner?'ส่งถึงเจ้าของทรัพย์แล้ว':'ส่งเรื่องให้ทีมงานแล้ว')+'</b>'+
            '<span>'+(toOwner?'เจ้าของจะติดต่อกลับเอง':'ทีมงานจะติดต่อกลับภายใน 1 วันทำการ')+' — รหัสทรัพย์ <b>'+esc(l.id)+'</b>'+(d&&d.id?' · เลขที่เรื่อง <b>'+esc(d.id)+'</b>':'')+'</span></div>'+
            selfVerifyHtml(l);
        })
        .catch(function(err){ sending=false; btn.disabled=false; say('bad',err.message||'ส่งไม่สำเร็จ ลองใหม่อีกครั้ง หรือทักไลน์'); });
    });
  }

  // ---------- การ์ดติดต่อในแถบข้าง (แบบการ์ดเอเจนต์ของเว็บตัวอย่าง) ----------
  // ⚠️ ผู้ติดต่อคือ "ทีมขายของบริษัท" ไม่ใช่ชื่อพนักงานรายคน — เว็บนี้ไม่มีนายหน้าอิสระ
  //    และห้ามใส่รูป/ชื่อคนที่ไม่ได้ยินยอม (กติกาข้อ 9) · โลโก้บริษัทใช้แทนรูปคน
  // ⚠️ ปุ่มติดต่อชุดนี้คือ `.ld-cta` ตัวเดิม (ย้ายมาจากกลางหน้า) — data-contact / ปุ่มดูเบอร์ไม่เปลี่ยน
  //    จึงนับสถิติที่เดิมทุกอย่าง ห้ามทำปุ่มชุดที่สองซ้ำในหน้า (ลีดจะถูกนับจากสองที่)
  // ป้าย "ตรวจโดยที่ดินชัวร์" (รูปแบบบริการ รอบ 3ค) — ตัวตัดสินอยู่ที่ NJListing.inspectedText ตัวเดียวกับการ์ด
  // ⚠️ ไม่มีผลตรวจจริง = ไม่มีป้าย · listingcard.js ยังไม่โหลด = ไม่มีป้าย (ไม่ใช่หน้าพัง)
  function inspectedLine(l){
    var t=(window.NJListing&&NJListing.inspectedText)?NJListing.inspectedText(l.inspected):'';
    return t?'<small class="ld-agent-ins">✓ ตรวจโดยที่ดินชัวร์ · '+esc(t)+'</small>':'';
  }
  // การ์ดผู้ลงประกาศ (เจ้าของ/ผู้รับมอบอำนาจ/นายหน้า) — มาจาก l.agent ที่ระบบหลังบ้านส่งมาเมื่อทีมรับรองแล้วเท่านั้น
  // ⚠️ ไม่มี l.agent = ไม่วาดอะไรเลย (กติกาข้อแรกของ Phase 1) · ไม่มีเบอร์/อีเมล · ไม่มีป้ายยืนยันตัวตน
  // ข้อความกำกับ (disclaim) อ่านจาก API ที่เดียว ห้ามเขียนซ้ำที่นี่ · ชื่อ/บริษัท/ตำแหน่งผ่าน esc() ทุกตัว
  function posterHtml(l){
    var a=l&&l.agent;
    if(!a||!a.name) return '';
    var url=typeof a.photo==='string'&&/^(https?:\/\/|\/)/.test(a.photo)?a.photo:'';
    var ini=String(a.name).replace(/^คุณ\s*/,'').trim().charAt(0)||'•';
    return '<div class="ld-poster">'+
      (url?'<img src="'+esc(url)+'" alt="" width="56" height="56" loading="lazy" decoding="async">':'<span class="ld-poster-ini" aria-hidden="true">'+esc(ini)+'</span>')+
      '<div class="ld-poster-t">'+
        '<b>'+esc(a.name)+'</b>'+
        (a.company?'<span>'+esc(a.company)+'</span>':'')+
        '<small>'+(a.roleTh?esc(a.roleTh)+' · ':'')+'ระบุโดยผู้ลงประกาศ</small>'+
      '</div>'+
    '</div>'+
    (a.disclaim?'<p class="ld-poster-note">'+esc(a.disclaim)+'</p>':'');
  }
  function agentHtml(l){
    return '<div class="ld-agent">'+
      '<div class="ld-agent-h">'+
        '<img src="brand/logo-mark.svg" alt="" width="46" height="46">'+
        // ใครดูแลการขาย (saleBy จากระบบ) — ใบตามเงื่อนไขเดิม ('') หน้าตาเหมือนเดิมทุกตัวอักษร
        // ลงประกาศเอง — บอกเสมอว่ายังไม่ผ่านการตรวจ + ทางขอให้ทีมตรวจแปลง (ไม่แสดงบรรทัดตรวจแล้ว)
        (l.selfListed===true
          ? '<div><b>เจ้าของลงประกาศเอง</b><small>ข้อมูลจากเจ้าของทรัพย์ ยังไม่ผ่านการตรวจโดยที่ดินชัวร์ · '+(ownerPhoneOn(l)?'โทรหาผู้ลงประกาศ หรือส่งข้อความผ่านฟอร์มด้านล่าง':'ติดต่อเจ้าของผ่านฟอร์มด้านล่าง')+' · อยากให้ทีมช่างรังวัดตรวจแปลงนี้ก่อนตัดสินใจ <a href="verify.html">ส่งให้ทีมตรวจ</a></small></div>'
          : l.saleBy==='owner'
          ? '<div><b>เจ้าของทรัพย์ขายเอง</b><small>ประกาศขายเองชัวร์ · ติดต่อเจ้าของผ่านฟอร์มด้านล่าง · ทีมที่ดินชัวร์ตอบเรื่องข้อมูลแปลงทางไลน์</small>'+inspectedLine(l)+'</div>'
          : '<div><b>ทีมขาย ที่ดินชัวร์</b><small>'+(l.saleBy==='nj'?'ฝากขายชัวร์ — ทีมที่ดินชัวร์ดูแลการขาย · ':'')+'บริษัท เอ็นเจ แอนด์ คอนซัลติ้ง จำกัด · สำนักงานช่างรังวัดเอกชน ใบอนุญาต 351</small>'+(l.saleBy?inspectedLine(l):'')+'</div>')+
      '</div>'+
      '<div class="ld-agent-b">'+
        posterHtml(l)+
        '<div class="ld-agent-price"><span>'+(l.type==='rent'?'ค่าเช่า':'ราคาขาย')+'</span><b>'+(isRent(l)?rentPriceHtml(l):money(l.estValue))+'</b></div>'+
        '<p class="ld-agent-code">รหัสทรัพย์ <b>'+esc(l.id)+'</b> · แจ้งรหัสนี้ทุกครั้งที่ติดต่อ</p>'+
        ownerPhoneHtml(l)+
        (ownerPhoneOn(l)?'<p class="ld-agent-sub">สอบถามข้อมูลแปลงกับทีมที่ดินชัวร์</p>':'')+
        '<div class="ld-cta">'+
          '<a class="ld-btn line" href="'+LINE+'" target="_blank" rel="noopener" data-contact="line">💬 ทักไลน์สอบถาม</a>'+
          '<a class="ld-btn fb" href="'+FB+'" target="_blank" rel="noopener" data-contact="messenger">💬 เมสเซนเจอร์</a>'+
          // "คลิกดูเบอร์" — ซ่อนเบอร์ไว้จนกว่าจะกด แล้วค่อยกลายเป็นลิงก์โทรจริง
          // ⚠️ ปุ่มนี้ยิง phone_reveal **แทน** tel_click ไม่ใช่ยิงทั้งคู่ (ดู PUBLIC_EVENT_TYPES ใน server.js)
          // ยิงทั้งคู่เมื่อไหร่ = นับคนเดิมสองครั้ง แล้วตัวเลขลีดจะสูงกว่าความจริง
          '<button type="button" class="ld-btn tel" id="ld-tel" data-reveal="'+esc(l.id)+'">📞 คลิกดูเบอร์โทร</button>'+
        '</div>'+
        '<p class="ld-agent-hours">เวลาทำการ จ.–ส. 08:30–17:30 น.</p>'+
      '</div>'+
    '</div>';
  }

  // ---------- แชร์ไปโซเชียล ----------
  // ลิงก์ที่แชร์ = ที่อยู่ของหน้านี้แบบสะอาด (ตัด utm/fbclid ที่ติดมาจากโฆษณาทิ้ง)
  // ⚠️ นับเป็น share_property ตัวเดิม (ขึ้นทะเบียนแล้ว) ไม่ใช่ช่องทางติดต่อ — ไม่มี data-contact
  // ⚠️ ใช้ LINE เป็นปุ่มแรก — ช่องทางขายหลักของบริษัท (ของเว็บตัวอย่างมี LinkedIn ซึ่งลูกค้าเราไม่ได้ใช้)
  function shareUrlOf(l){
    var p=location.pathname;
    return location.origin+p+(/land\.html$/.test(p)?'?id='+encodeURIComponent(l.id):'');
  }
  function shareHtml(l){
    var u=encodeURIComponent(shareUrlOf(l)), t=encodeURIComponent(shortLabel(l)+' | ที่ดินชัวร์');
    var list=[
      ['line','LINE','https://social-plugins.line.me/lineit/share?url='+u],
      ['fb','Facebook','https://www.facebook.com/sharer/sharer.php?u='+u],
      ['x','X','https://twitter.com/intent/tweet?url='+u+'&text='+t]
    ];
    return '<div class="ld-share" role="group" aria-label="แชร์แปลงนี้">'+
      '<span class="ld-share-h">แชร์แปลงนี้</span>'+
      list.map(function(s){
        return '<a class="ld-share-b '+s[0]+'" href="'+esc(s[2])+'" target="_blank" rel="noopener noreferrer" data-share="'+s[0]+'">'+esc(s[1])+'</a>';
      }).join('')+
    '</div>';
  }

  // ---------- เส้นทางนำทาง (Breadcrumb) ----------
  // ⚠️ ลิงก์ทุกอันต้องไปถึงที่ที่ใช้ได้จริง — "จังหวัด" ชี้ไปหน้ารวมประกาศพร้อมคำค้น
  //    ซึ่งใช้ได้เพราะหน้านั้นรับ ?q= แล้ว (Sprint 2) · ไม่มีจังหวัดก็ข้ามขั้นนั้นไป
  function crumbsOf(l){
    var d=(l.land||{});
    var out=[{t:'หน้าแรก',h:'index.html'},{t:'ประกาศทั้งหมด',h:'listings.html'}];
    if(d.province) out.push({t:d.province,h:'listings.html?q='+encodeURIComponent(d.province)});
    out.push({t:l.id,h:''});
    return out;
  }
  function breadcrumbHtml(l){
    var c=crumbsOf(l);
    return '<nav class="ld-crumbs" aria-label="เส้นทางนำทาง"><ol>'+
      c.map(function(x,i){
        return '<li>'+(x.h?'<a href="'+esc(x.h)+'">'+esc(x.t)+'</a>'
                          :'<span aria-current="page">'+esc(x.t)+'</span>')+'</li>';
      }).join('')+'</ol></nav>';
  }

  // ลิงก์แจ้งข้อมูลไม่ถูกต้อง — เปิดไลน์พร้อมข้อความที่มีรหัสแปลงติดไปแล้ว
  // ⚠️ ต้องมีรหัสแปลงเสมอ ไม่งั้นทีมงานได้ข้อความว่า "ข้อมูลผิด" โดยไม่รู้ว่าแปลงไหน
  function reportHref(l){
    var msg='แจ้งข้อมูลไม่ถูกต้องของประกาศ รหัส '+l.id+' — รายละเอียด: ';
    return 'https://line.me/R/oaMessage/'+encodeURIComponent('@716lffzt')+'/?'+encodeURIComponent(msg);
  }

  // ---------- ฟอร์มแจ้งข้อมูลไม่ถูกต้อง (คู่กับระบบ POST /api/public/listings/:id/report · ลงประกาศเอง รอบ 2 · 2 พ.ย. 69) ----------
  // ⚠️ ไม่ใช่ช่องทางติดต่อ — ไม่มี data-contact · ไม่ยิงสถิติลีด · ไม่ถามชื่อ/เบอร์ (ระบบไม่เก็บตัวตนผู้แจ้ง)
  // ⚠️ คีย์เหตุผลต้องตรงกับ REPORT_REASONS ใน lib/selfreview.js ของระบบ (contracts.test.js เทียบ) — คีย์อื่นระบบตอบ 400
  // ทาง LINE (reportHref) ยังอยู่ในฟอร์ม สำหรับคนที่อยากคุยกับทีมงานต่อ
  var REPORT_REASONS=[['wrong_info','ข้อมูล/รูปไม่ตรงกับทรัพย์จริง'],['sold','ขายไปแล้ว'],['not_owner','ผู้ลงประกาศไม่น่าใช่เจ้าของ'],
    ['scam','น่าสงสัยว่าหลอกลวง'],['duplicate','ประกาศซ้ำ'],['other','อื่นๆ']];
  function reportBoxHtml(l){
    var opts=REPORT_REASONS.map(function(r){ return '<option value="'+r[0]+'">'+esc(r[1])+'</option>'; }).join('');
    return '<div class="ld-report-box" id="ld-report-box" hidden>'+
      '<form id="ld-report-form" novalidate>'+
        '<p class="ld-rp-head">แจ้งทีมงานว่าประกาศรหัส <b>'+esc(l.id)+'</b> อาจไม่ถูกต้อง — ไม่ต้องใส่ชื่อหรือเบอร์โทร</p>'+
        '<label class="ld-rp-lbl" for="ld-rp-reason">เรื่องที่พบ</label>'+
        '<select id="ld-rp-reason" name="reason" required><option value="">— เลือก —</option>'+opts+'</select>'+
        '<label class="ld-rp-lbl" for="ld-rp-note">รายละเอียดเพิ่มเติม (ไม่บังคับ · ไม่เกิน 300 ตัวอักษร)</label>'+
        '<textarea id="ld-rp-note" name="note" maxlength="300" rows="3"></textarea>'+
        '<input type="text" name="website" class="njsv-hp" tabindex="-1" autocomplete="off" aria-hidden="true">'+
        '<div class="ld-rp-row"><button type="submit" class="ld-btn" id="ld-rp-send">ส่งเรื่องให้ทีมงาน</button>'+
          '<a class="ld-rp-line" href="'+esc(reportHref(l))+'" target="_blank" rel="noopener noreferrer">หรือแจ้งทาง LINE</a></div>'+
        '<p class="ld-rp-msg" id="ld-rp-msg" role="status" aria-live="polite"></p>'+
      '</form></div>';
  }
  function bindReport(l){
    var btn=document.getElementById('ld-report'), box=document.getElementById('ld-report-box'), form=document.getElementById('ld-report-form');
    if(!btn||!box||!form) return;
    btn.addEventListener('click', function(){
      var open=box.hidden; box.hidden=!open; btn.setAttribute('aria-expanded', open?'true':'false');
      if(open){ var s=document.getElementById('ld-rp-reason'); if(s) s.focus(); }
    });
    var sending=false, msg=document.getElementById('ld-rp-msg'), send=document.getElementById('ld-rp-send');
    function say(cls,t){ msg.className='ld-rp-msg '+cls; msg.textContent=t; }
    form.addEventListener('submit', function(e){
      e.preventDefault();
      if(sending) return;
      var reason=form.elements.reason.value;
      if(!reason){ say('bad','กรุณาเลือกเรื่องที่พบ'); return; }
      var body={ reason:reason, note:String(form.elements.note.value||'').slice(0,300), website:form.elements.website.value };
      sending=true; send.disabled=true; say('wait','กำลังส่ง...');
      var base=window.NJ_API_BASE||'https://app.njteedinsure.com';
      fetch(base+'/api/public/listings/'+encodeURIComponent(l.id)+'/report',{ method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify(body) })
        .then(function(r){ return r.json().catch(function(){ return {}; }).then(function(d){ if(!r.ok&&r.status!==204) throw new Error(d.error||'ส่งไม่สำเร็จ'); return d; }); })
        .then(function(){
          box.innerHTML='<div class="ld-rp-done" role="status"><b>✓ ขอบคุณที่แจ้ง</b><span>ทีมงานจะตรวจประกาศรหัส <b>'+esc(l.id)+'</b> — ถ้าต้องการให้ติดต่อกลับ แจ้งทาง <a href="'+esc(reportHref(l))+'" target="_blank" rel="noopener noreferrer">LINE</a></span></div>';
        })
        .catch(function(err){ sending=false; send.disabled=false; say('bad',(err&&err.message)||'ส่งไม่สำเร็จ — ลองใหม่ หรือแจ้งทาง LINE'); });
    });
  }

  // ---------- แปลงที่เพิ่งดู ----------
  // ⚠️ เก็บแค่รหัส ไม่เก็บข้อมูลแปลง — ราคาและสถานะเปลี่ยนได้ตลอด
  //    เก็บทั้งก้อนไว้ = ผู้ซื้อกลับมาเห็นราคาเก่าที่ไม่ตรงกับความจริงแล้ว
  var SEEN_KEY='njSeen', SEEN_MAX=8;
  function seenList(){
    try{ var v=JSON.parse(localStorage.getItem(SEEN_KEY)||'[]');
      return Array.isArray(v)?v.filter(function(x){return typeof x==='string'&&x;}):[]; }
    catch(e){ return []; }
  }
  function seenPush(id){
    var list=seenList().filter(function(x){return x!==id;});
    list.unshift(id);
    try{ localStorage.setItem(SEEN_KEY, JSON.stringify(list.slice(0,SEEN_MAX))); }catch(e){}
  }

  // ---------- แปลงใกล้เคียง + แปลงที่เพิ่งดู ----------
  // ⚠️ ดึงรายการย่อครั้งเดียวแล้วใช้ทั้งสองบล็อก — ไม่ยิงซ้ำสองรอบ
  // ⚠️ โหลดไม่สำเร็จ = ซ่อนทั้งหัวข้อไปเลย ห้ามขึ้นกล่องว่าง (กติกาข้อ 5)
  // ⚠️ หัวข้อ "ใน<จังหวัด>" ใช้ได้เฉพาะเมื่อ **ทุกแปลงที่แสดง** อยู่ในจังหวัดนั้นจริง
  //    จังหวัดเดียวกันมีไม่ถึง 3 แปลง = เติมด้วยแปลงจังหวัดอื่น → หัวข้อต้องไม่อ้างจังหวัด
  //    (เคยขึ้น "แปลงใกล้เคียง ในสระบุรี" ทั้งที่ 2 ใน 3 แปลงอยู่อยุธยาและสุพรรณบุรี — ผู้ซื้ออ่านเป็นข้อเท็จจริง)
  function relatedTitle(prov,shown){
    var allIn=!!prov && shown.length>0 && shown.every(function(x){ return (x.land||{}).province===prov; });
    return allIn ? 'แปลงใกล้เคียง ใน'+prov : 'แปลงอื่นที่น่าสนใจ';
  }
  function renderRelated(current){
    var host=document.getElementById('ld-related');
    if(!host||!window.NJListing) return;
    NJListing.fetchListings().then(function(list){
      var all=list.filter(function(x){ return x.id!==current.id; });
      var prov=(current.land||{}).province||'';
      // ประกาศอื่นในโครงการเดียวกัน — จับคู่ด้วยชื่อโครงการที่ "ตรงกันเป๊ะ" (ตัดช่องว่างซ้ำ ไม่สนตัวพิมพ์) ไม่เดา/ไม่จับคู่ใกล้เคียง
      // ⚠️ เฉพาะห้องชุดที่ขึ้นเว็บอยู่ (รายการมาจาก API สาธารณะอยู่แล้ว) · ไม่มีชื่อโครงการ/ไม่มีใบอื่น = ไม่ขึ้นหัวข้อ · ไม่ทำหน้ารวมต่อโครงการ
      var projKey=function(x){ var n=isCondo(x)&&window.NJLandMeta ? NJLandMeta.projectNameOf(x) : ''; return n ? n.replace(/\s+/g,' ').toLowerCase() : ''; };
      var curKey=projKey(current);
      var sameProject=curKey ? all.filter(function(x){ return projKey(x)===curKey; }).slice(0,3) : [];
      // ใบที่ขึ้นในกลุ่ม "โครงการเดียวกัน" แล้ว ไม่ซ้ำในกลุ่ม "ใกล้เคียง"
      all=all.filter(function(x){ return sameProject.indexOf(x)<0; });
      var near=all.filter(function(x){ return prov && (x.land||{}).province===prov; });
      var similar=near.concat(all.filter(function(x){ return near.indexOf(x)<0; })).slice(0,3);
      var seen=seenList().filter(function(id){ return id!==current.id; });
      var recent=seen.map(function(id){
        return all.filter(function(x){ return x.id===id; })[0];
      }).filter(Boolean).slice(0,3);

      var html='';
      if(sameProject.length){
        html+='<section class="ld-rel" aria-labelledby="ld-proj-h">'+
          '<h2 id="ld-proj-h">ประกาศอื่นๆ ในโครงการนี้</h2>'+
          '<p class="ld-rel-sub">'+esc(NJLandMeta.projectNameOf(current))+'</p>'+
          '<div class="ld-rel-grid">'+sameProject.map(NJListing.card).join('')+'</div>'+
        '</section>';
      }
      if(similar.length){
        html+='<section class="ld-rel" aria-labelledby="ld-rel-h">'+
          '<h2 id="ld-rel-h">'+esc(relatedTitle(prov,similar))+'</h2>'+
          '<div class="ld-rel-grid">'+similar.map(NJListing.card).join('')+'</div>'+
          '<a class="ld-rel-more" href="listings.html'+(prov?'?q='+encodeURIComponent(prov):'')+'">ดูประกาศทั้งหมด'+(prov?'ใน'+esc(prov):'')+' <span aria-hidden="true">→</span></a>'+
        '</section>';
      }
      if(recent.length){
        html+='<section class="ld-rel" aria-labelledby="ld-seen-h">'+
          '<h2 id="ld-seen-h">แปลงที่คุณเพิ่งดู</h2>'+
          '<div class="ld-rel-grid">'+recent.map(NJListing.card).join('')+'</div>'+
        '</section>';
      }
      if(!html) return;
      host.innerHTML=html;
      if(window.NJCompare&&NJCompare.decorate) NJCompare.decorate(host);
      if(window.NJSave) NJSave.decorate(host);
      NJListing.bindGrid(host,'land_related');
    }).catch(function(){ /* ไม่มีแปลงใกล้เคียงก็ไม่ต้องขึ้นอะไร */ });
  }

  // ราคาเทียบเคียงในย่านนี้ = d.priceComps ของเส้นทางแปลงเดียว (ไม่ได้อยู่ใน listing) · ตั้งก่อนเรียก render · ไม่มี = ไม่มีหัวข้อนั้น
  var priceComps=null;
  function render(l){
    var L=l.land||{};
    var tier=l.tier===2?2:1;
    var photos=l.photos||[];
    var thumbs=l.thumbs||[];
    var alt=l.parcelInfo||'แปลงที่ดิน';
    var PT=vocab().PROPERTY_TH||{};
    var kind=(L.propertyType&&PT[L.propertyType]) ? PT[L.propertyType] : (l.specs&&l.specs.typeTh)||'';
    // ป้ายระดับข้อมูล — ⚠️ ระดับ 1 ห้ามขึ้น "ตรวจสอบโดย NJ" เด็ดขาด (กติกาข้อ 10) · คำบนป้ายเจ้าของกิจการเลือก 28 ก.ย. 69
    var badge = tier===2
      ? '<span class="ld-badge ok">✓ ตรวจสอบโดย NJ</span>'
      : '<span class="ld-badge basic">◐ ข้อมูลเบื้องต้น</span>';
    var pw=isRent(l) ? rentPerText(l) : (perWaText(l)||perSqmText(l));

    // ---------- โครงหน้า (แบบใหม่ 2026-09-27 · ตามเว็บอสังหาฯ ที่เจ้าของส่งมา แล้วปรับให้เข้ากติกาของเรา) ----------
    //   แกลเลอรีโมเสกเต็มความกว้าง
    //   ↓
    //   [หัวประกาศ: ป้าย · ราคา · ชื่อ · ที่ตั้ง · ตัวเลขสำคัญ · รหัสทรัพย์]   [แถบข้าง: การ์ดติดต่อ + ฟอร์ม (ติดหนึบ)]
    //   [หัวข้อพับได้: ค่าโอน · โครงสร้าง · รายละเอียด · สาธารณูปโภค · ผลตรวจ · ทำเล · รูปทั้งหมด]
    //   ↓
    //   แปลงใกล้เคียง (เต็มความกว้าง)
    // ⚠️ มือถือเรียงเป็นคอลัมน์เดียว: หัวประกาศ → หัวข้อ → แถบข้าง (ปุ่มติดต่อใช้แถบติดหนึบล่างจอแทน)
    // ⚠️ ราคายังอยู่บนสุดของเนื้อหา และเครื่องคำนวณค่าโอนเป็นหัวข้อแรก (คำสั่งเจ้าของ 2026-08-30)
    document.getElementById('ld-root').innerHTML=
      breadcrumbHtml(l)+
      galleryHtml(photos, thumbs, alt)+
      '<div class="ld-layout">'+
        '<div class="ld-head">'+
          '<div class="ld-chips"><span class="ld-badge type'+(isRent(l)?' rent':'')+'">'+(l.type==='rent'?'ให้เช่า':'ขาย')+'</span>'+
            (kind?'<span class="ld-badge kind">'+esc(kind)+'</span>':'')+badge+'</div>'+
          '<div class="ld-price">'+(isRent(l)?rentPriceHtml(l):money(l.estValue))+(pw?'<small>'+esc(pw)+'</small>':'')+'</div>'+
          (l.estValue&&!isRent(l)?'<a class="ld-vlink" href="guides.html#valuation">ราคานี้คำนวณอย่างไร →</a>':'')+
          // ⚠️ **H1 ต้องเป็นชื่อสั้น ไม่ใช่รายละเอียดทั้งย่อหน้า** (งานที่ 8)
          // ของเดิมใช้ `parcelInfo` ทั้งก้อน ซึ่งคือ "ที่ตั้ง · ข้อความที่เจ้าของพิมพ์ · เนื้อที่"
          // ต่อกัน · เจอจริงยาว 200+ ตัวอักษร อ่านบนผลค้นหาไม่รู้เรื่องและกินพื้นที่ครึ่งจอมือถือ
          // ข้อความเต็มไม่ได้หายไปไหน — ย้ายลงไปเป็นหัวข้อ "รายละเอียดทรัพย์" แทน
          '<h1 class="ld-title">'+esc(shortLabel(l))+'</h1>'+
          (L.locality?'<div class="ld-loc">📍 '+esc(L.locality)+'</div>':'')+
          checkSumHtml(L,tier)+
          listedLine(l)+
          preSurveyHtml(l)+
          statsHtml(l,L,tier)+
          codeHtml(l)+
        '</div>'+
        '<aside class="ld-aside" aria-label="ติดต่อเรื่องแปลงนี้"><div class="ld-aside-in">'+
          agentHtml(l)+
          inquiryHtml(l)+
        '</div></aside>'+
        '<div class="ld-content">'+
          // ประกาศเช่า: กล่องเงื่อนไขการเช่าขึ้นแทนเครื่องคำนวณค่าโอน (ค่าโอน/ภาษีเป็นเรื่องของการซื้อขาย · 11 ต.ค. 69)
          (isRent(l) ? secHtml('ld-s-rent','เงื่อนไขการเช่า', rentTermsHtml(l))
                     : secHtml('ld-s-fee','ประมาณการค่าใช้จ่ายวันโอน','<div id="ld-fee"></div>', true))+
          // ค่างวดสินเชื่อ — เฉพาะห้องชุดที่ขายและมีราคา · ⚠️ ไม่ฝังดอกเบี้ย/วงเงินธนาคารใด (ค่าตั้งต้นแก้ได้ · คำเตือนค่าประมาณห้ามถอด)
          (loanWanted(l) ? secHtml('ld-s-loan','ประมาณการค่างวดสินเชื่อ','<div id="ld-loan"></div>') : '')+
          secHtml('ld-s-spec','โครงสร้างและขนาดพื้นที่', specGridHtml(l,L,tier))+
          // ผังเมืองรายแปลง (ขั้น 5 ระบบรับทรัพย์ · 18 ธ.ค. 69) — ผังสีที่ทีมบันทึก + ลิงก์ออกไปตรวจที่หน่วยงานเท่านั้น
          secHtml('ld-s-zone', zoneTitle(l,L), zoneBoxHtml(l,L))+
          // รายละเอียดเต็ม — ย้ายมาจาก H1 (งานที่ 8) · ขึ้นเฉพาะเมื่อมีข้อความที่ต่างจากชื่อสั้น
          secHtml('ld-s-desc','รายละเอียดทรัพย์',
            (l.parcelInfo&&l.parcelInfo!==shortLabel(l)
              ? '<div class="ld-desc"><p>'+esc(l.parcelInfo)+'</p></div>' : '')+
            (l.blurb?'<p class="ld-blurb">'+esc(l.blurb)+'</p>':''))+
          // วิดีโอทรัพย์ — ต่อจากรายละเอียด (ผู้ซื้อเห็นภาพแปลงจริงก่อนอ่านตารางสเปก) · ไม่มีคลิป = ไม่มีหัวข้อ
          secHtml('ld-s-video','วิดีโอทรัพย์ ('+videosOf(l).length+' คลิป)', videosHtml(l))+
          secHtml('ld-s-feat','สาธารณูปโภคและจุดเด่นของแปลง', featuresHtml(l,L))+
          secHtml('ld-s-check','ผลการตรวจสอบแปลง',
            (tier===2?tier2Html(L):tier1Html(L))+
            // ---- ระลอก Teedin Sure Verified (2026-09-09) ----
            // ⚠️ ทั้งหมดคืนสตริงว่างเมื่อ API ไม่ได้ส่งข้อมูลมา → แปลงเก่าหน้าตาเหมือนเดิมเป๊ะ
            // ห้ามเปลี่ยนเป็นวาดกล่องว่างพร้อมข้อความ "ยังไม่มีข้อมูล" (กติกาข้อ 5)
            (window.NJVerified?NJVerified.ladderHtml(L.verify):'')+
            (window.NJHealth?NJHealth.tableHtml(L):'')+
            // ⚠️ `l.score` / `l.purposes` อยู่ระดับบนสุดของประกาศ **ไม่ได้อยู่ใน l.land**
            (window.NJScore?NJScore.panelHtml(l.score):'')+
            (window.NJPurpose?NJPurpose.panelHtml(l.purposes):'')+
            (window.NJParcelMap?NJParcelMap.mapHtml(L.plot,locHidden(l)):''))+
          secHtml('ld-s-condo','ผลตรวจเฉพาะห้องชุด', condoChecksHtml(l))+
          secHtml('ld-s-loc','ทำเลที่ตั้ง', mapHtml(L,locHidden(l))+nearbyHtml(L))+
          // ราคาเทียบเคียงเป็นราคาขายต่อ ตร.ว. — ไม่แสดงกับประกาศเช่า (คนละหน่วยกับค่าเช่ารายเดือน)
          (isRent(l) ? '' : secHtml('ld-s-comps','ราคาเทียบเคียงในย่านนี้', compsHtml(priceComps)))+
          (photos.length>1 ? secHtml('ld-s-photos','รูปภาพทั้งหมด ('+photos.length+')',
            '<div class="ld-pgrid">'+photos.map(function(src,i){
              return '<button type="button" class="ld-pgrid-i" data-open="'+i+'" aria-label="เปิดรูปที่ '+(i+1)+' แบบเต็มจอ">'+
                '<img src="'+esc(thumbs[i]||src)+'"'+fullAttr(thumbs[i],src)+' alt="" loading="lazy" decoding="async"></button>';
            }).join('')+'</div>') : '')+
          // ให้ NJ ตรวจสอบห้องชุด (อ.ช.2) — ด้านท้ายหน้า ต่อจากรูป ก่อนทางเข้าอื่น (รอบคอนโด 3)
          secHtml('ld-s-condoask','ให้ NJ ตรวจสอบห้องชุดนี้', condoAskHtml(l))+
          secHtml('ld-s-inspectask','ให้ NJ ตรวจสอบทรัพย์นี้', inspectAskHtml(l))+
          // ทางเข้าหน้านัดตรวจแปลง (Phase 2) — วางแยกจากปุ่มติดต่อโดยตั้งใจ
          // ⚠️ ไม่ใส่ data-contact และไม่ยิงสถิติติดต่อ — คนกดยังไม่ได้ติดต่อใคร เขาไปกรอกฟอร์มต่อ
          //    ซึ่งเซิร์ฟเวอร์นับเป็น inspect_submit ให้เองตอนสร้างใบ (นับที่เดียว · กติกาข้อ 6)
          '<div class="ld-next">'+
            '<a class="ld-inspect" href="inspect.html?listing='+encodeURIComponent(l.id)+'&from=land_page">'+
              '<b>ยังไม่มั่นใจ? ให้ช่างรังวัดไปตรวจแปลงนี้ก่อน</b>'+
              '<small>ตรวจเอกสารสิทธิ์ · หมุดหลักเขต · ทางเข้า–ออก · ค่าใช้จ่ายวันโอน — ส่งคำขอไม่มีค่าใช้จ่าย</small>'+
            '</a>'+
            // ทางเข้าเว็บ NJ (สำนักงานช่างรังวัดเอกชน) — งานรังวัดสอบเขตที่ยื่นผ่านสำนักงานที่ดิน (2026-09-23)
            // ⚠️ ต่างจากกล่องนัดตรวจข้างบนโดยตั้งใจ: อันบน = ทีมที่ดินชัวร์ไปดูแปลงให้ (ไม่มีค่าใช้จ่ายตอนขอ)
            //    อันนี้ = งานรังวัดอย่างเป็นทางการที่มีค่าบริการและต้องยื่นเรื่องที่สำนักงานที่ดิน
            // ⚠️ ส่งแค่รหัสทรัพย์ (ข้อมูลที่ประกาศอยู่แล้ว) ไปกับลิงก์ — ไม่มีข้อมูลส่วนบุคคลใน URL
            //    และติด UTM ให้ฝั่ง NJ รู้ว่ามาจากหน้าไหน · กดแล้วยิง nj_link_click (ไม่ใช่ลีด)
            njLinkHtml(l)+
            // ห้องข้อมูลแปลง (Phase 3) — ⚠️ ไม่ใช่ปุ่มดาวน์โหลด แต่เป็นการ "ขอสิทธิ์"
            // ข้อความต้องบอกตรงๆ ว่าต้องผ่านการอนุมัติก่อน ไม่งั้นคนกดแล้วคาดหวังว่าจะได้ไฟล์ทันที
            '<a class="ld-inspect ld-room" href="room.html?listing='+encodeURIComponent(l.id)+'">'+
              '<b>ขอดูเอกสารของแปลงนี้ก่อนตัดสินใจ</b>'+
              '<small>รายงานรังวัด · รายงานตรวจสอบ · แผนที่ · เอกสารทางเข้า–ออก — ทีมงานยืนยันตัวตนแล้วจึงเปิดให้ดู</small>'+
            '</a>'+
          '</div>'+
          // แถวเครื่องมือของผู้ซื้อ — บันทึก · แชร์ · แจ้งประกาศไม่ถูกต้อง (งานที่ 8)
          // ⚠️ ปุ่มแจ้งประกาศ **ไม่ใช่ช่องทางติดต่อ** จึงไม่ใส่ data-contact และไม่ยิงสถิติลีด
          //    คนที่กดคือคนที่เจอข้อมูลผิด ไม่ใช่คนที่สนใจซื้อ (กติกาเดียวกับหน้าพอร์ทัล)
          '<div class="ld-tools">'+
            '<button type="button" class="njsave-btn njsave-wide" data-njsave="'+esc(l.id)+'" aria-pressed="false">'+
              '<span class="njsave-ico" aria-hidden="true">♥</span><span class="njsave-txt">บันทึก</span></button>'+
            '<button type="button" class="ld-tool" id="ld-share">'+
              '<span aria-hidden="true">↗</span> แชร์แปลงนี้</button>'+
            '<button type="button" class="ld-tool" id="ld-report" aria-expanded="false" aria-controls="ld-report-box">'+
              '<span aria-hidden="true">⚑</span> แจ้งข้อมูลไม่ถูกต้อง</button>'+
          '</div>'+
          reportBoxHtml(l)+
          shareHtml(l)+
          '<button type="button" class="ld-btn ghost ld-pdf-btn" id="ld-pdf-btn">📄 ดาวน์โหลด PDF ประกาศนี้</button>'+
        '</div>'+
      '</div>'+
      '<div id="ld-related"></div>'+
      // แถบติดต่อแบบติดหนึบบนมือถือ (งานที่ 8) — ซ่อนบนเดสก์ท็อปและตอนสั่งพิมพ์
      // ⚠️ ต้องอยู่ต่ำกว่าแบนเนอร์คุกกี้และลิ้นชักเมนู ไม่งั้นไปบังของที่เป็นเรื่องกฎหมาย
      '<div class="ld-sticky" role="group" aria-label="ติดต่อเรื่องแปลงนี้">'+
        '<span class="ld-sticky-code">รหัส '+esc(l.id)+'</span>'+
        '<a class="ld-sticky-btn line" href="'+LINE+'" target="_blank" rel="noopener" data-contact="line">ทักไลน์</a>'+
        (ownerPhoneOn(l)
          ? '<button type="button" class="ld-sticky-btn tel" data-ownphone="'+esc(l.id)+'" data-short="1">'+(l.selfListed===true?'โทรผู้ลงประกาศ':'โทรเจ้าของ')+'</button>'
          : '<a class="ld-sticky-btn tel" href="'+TEL2+'" data-contact="tel">โทร</a>')+
      '</div>';

    // เครื่องคำนวณค่าโอน — เติมให้แค่ "ราคาซื้อขาย" ซึ่งเป็นตัวเลขที่ประกาศอยู่แล้ว
    // ⚠️ ห้ามเติมราคาประเมินราชการให้ (ดูเหตุผลใน feecalc.js) — ผู้ซื้อต้องกรอกเอง
    //    ยกเว้นแปลงที่ทีมบันทึกราคาประเมินแล้ว (l.appraisal ไม่ว่าง และมียอดทั้งแปลงจากเซิร์ฟเวอร์) — เติมช่องราคาประเมินที่ดินให้ แก้ได้
    var isCondo=!!(l.land&&l.land.propertyType==='condo');
    var aprFee=apprOf(l);
    var feeHost=document.getElementById('ld-fee');
    if(window.NJFeeCalc && feeHost) NJFeeCalc.mount(feeHost,{salePrice:l.estValue,propertyType:isCondo?'condounit':'',
      teamAppraisal:(!isCondo && aprFee && Number(aprFee.total)>0) ? {total:aprFee.total, cycle:aprFee.cycle, source:aprFee.source} : null});

    // ค่างวดสินเชื่อของห้องชุด — ราคาตั้งต้น = ราคาประกาศ (ตัวเลขที่ประกาศอยู่แล้ว) · ไม่มี loancalc.js (หน้าสแตติกรุ่นก่อนสร้างใหม่) = ถอดส่วนนี้ ไม่ทิ้งหัวข้อเปล่า
    var loanHost=document.getElementById('ld-loan');
    if(loanHost){
      if(window.NJLoanCalc) NJLoanCalc.mount(loanHost,{price:l.estValue});
      else { var loanSec=document.getElementById('ld-s-loan'); if(loanSec) loanSec.remove(); }
    }
    // แผงขอให้ NJ ตรวจห้องชุด — ใช้ท่อ POST /api/public/inquiry เดียวกับฟอร์มอื่น (ลีดไปที่ทีมงาน ไม่ส่งถึงเจ้าของ)
    var ccHost=document.getElementById('ld-cc-form');
    if(ccHost){
      if(window.NJServices) NJServices.mount(ccHost,{ condo:true, listingId:l.id, ref:'land_condo_check', province:(l.land||{}).province||'' });
      else { var ccSec=document.getElementById('ld-s-condoask'); if(ccSec) ccSec.remove(); }
    }

    var icHost=document.getElementById('ld-ic-form');
    if(icHost){
      if(window.NJServices) NJServices.mount(icHost,{ inspect:true, listingId:l.id, ref:'land_inspect_check', province:(l.land||{}).province||'' });
      else { var icSec=document.getElementById('ld-s-inspectask'); if(icSec) icSec.remove(); }
    }

    var root=document.getElementById('ld-root');
    if(window.NJListing && NJListing.imgFallback) NJListing.imgFallback(root);
    initGallery(root.querySelector('.ld-gal'));
    // แตะรูปไหนก็ได้ (โมเสก · ปุ่มดูทั้งหมด · ตารางรูปทั้งหมด) = เปิดเต็มจอที่ใบนั้น — ต้นฉบับเสมอ ไม่ใช่ไฟล์ย่อ
    root.addEventListener('click', function(e){
      var t=e.target.closest('[data-open]');
      if(!t||!root.contains(t)) return;
      openLightbox(photos, Number(t.getAttribute('data-open'))||0, alt);
    });
    // ⚠️ สั่งพิมพ์/บันทึก PDF ต้องกางทุกหัวข้อก่อน — หัวข้อที่ผู้ใช้พับไว้จะหายจากกระดาษทั้งหัวข้อ
    window.addEventListener('beforeprint', function(){
      [].forEach.call(root.querySelectorAll('details.ld-sec'), function(d){ d.open=true; });
    });
    // ปุ่มแชร์ไปโซเชียล — นับเป็น share_property ตัวเดิม (ไม่ใช่ลีด · ไม่ใช่ช่องทางติดต่อ)
    root.addEventListener('click', function(e){
      var s=e.target.closest('[data-share]');
      if(s&&window.njTrackInternal) njTrackInternal('share_property', l.id);
    });
    // ปุ่มหมุดบนแผนที่แนวเขต — ต้องต่อหลังวาด HTML เสร็จ (ผูก listener ที่กล่อง ไม่ผูกรายปุ่ม)
    if(window.NJParcelMap&&L.plot) NJParcelMap.init(document.getElementById('ld-root'), L.plot);
    var pdfBtn=document.getElementById('ld-pdf-btn');
    if(pdfBtn) pdfBtn.addEventListener('click', function(){
      // ⚠️ นับเป็น "ดาวน์โหลดรายงาน" ไม่ใช่การติดต่อ — ห้ามบวกเข้า leads
      if(window.njTrackInternal) njTrackInternal('download_report', l.id);
      window.print();
    });

    // ปุ่มคัดลอกพิกัด (กล่องผังเมือง) — ทางถอยเดียวกับปุ่มคัดลอกรหัส
    var pinBtn=document.querySelector('.ldz-copy');
    if(pinBtn) pinBtn.addEventListener('click', function(){
      var pin=pinBtn.getAttribute('data-pin'), label=pinBtn.innerHTML;
      var ok=function(){ pinBtn.textContent='✓ คัดลอกพิกัดแล้ว'; setTimeout(function(){ pinBtn.innerHTML=label; },2000); };
      if(navigator.clipboard&&navigator.clipboard.writeText){
        navigator.clipboard.writeText(pin).then(ok, function(){ prompt('คัดลอกพิกัดนี้ไว้', pin); });
      } else prompt('คัดลอกพิกัดนี้ไว้', pin);
    });
    // ปุ่มคัดลอกรหัสทรัพย์ — มีทางถอย 2 ชั้น เพราะ clipboard API ใช้ไม่ได้ทุกที่
    var copyBtn=document.getElementById('ld-code-copy');
    if(copyBtn) copyBtn.addEventListener('click', function(){
      var code=copyBtn.getAttribute('data-code');
      var ok=function(){ copyBtn.textContent='✓ คัดลอกแล้ว'; setTimeout(function(){ copyBtn.textContent='⧉ คัดลอกรหัส'; },2000); };
      if(navigator.clipboard&&navigator.clipboard.writeText){
        navigator.clipboard.writeText(code).then(ok, function(){ prompt('คัดลอกรหัสนี้ไว้', code); });
      } else { prompt('คัดลอกรหัสนี้ไว้', code); }
    });

    // ฟอร์มสนใจแปลง — ส่งรหัสแปลงเข้าไปให้ล็อกไว้ ผู้ซื้อจึงไม่มีทางพิมพ์รหัสผิด
    if(l.saleBy==='owner') bindOwnerForm(l);
    var inqHost=document.getElementById('ld-inq-form');
    if(inqHost&&window.NJServices){
      NJServices.mount(inqHost,{ listingId:l.id, ref:'land_detail', province:(l.land||{}).province||'', brief:true, rent:l.type==='rent' });
      if(window.njTrackInternal) njTrackInternal('inquiry_view', l.id);
    }
    // ปุ่ม "เทียบกับแปลงอื่น" บนหน้านี้ไม่ได้อยู่บนการ์ด compare.js จึงยังไม่รู้จักสถานะของมัน
    if(window.NJCompare){ NJCompare.sync(); NJCompare.renderBar(); }

    // ปุ่มแชร์ — ใช้ตัวแชร์ของเครื่องถ้ามี ไม่มีก็คัดลอกลิงก์ให้
    // ⚠️ ต้องมีทางถอยเสมอ: navigator.share ใช้ได้เฉพาะ https และบางเบราว์เซอร์เท่านั้น
    var shareBtn=document.getElementById('ld-share');
    if(shareBtn) shareBtn.addEventListener('click', function(){
      var url=location.href, title=shortLabel(l)+' | ที่ดินชัวร์';
      if(window.njTrackInternal) njTrackInternal('share_property', l.id);
      var done=function(){ shareBtn.innerHTML='<span aria-hidden="true">✓</span> คัดลอกลิงก์แล้ว';
        setTimeout(function(){ shareBtn.innerHTML='<span aria-hidden="true">↗</span> แชร์แปลงนี้'; },2200); };
      if(navigator.share){ navigator.share({title:title,text:title,url:url}).catch(function(){}); return; }
      if(navigator.clipboard&&navigator.clipboard.writeText){
        navigator.clipboard.writeText(url).then(done, function(){ prompt('คัดลอกลิงก์นี้ไว้', url); });
      } else { prompt('คัดลอกลิงก์นี้ไว้', url); }
    });
    bindReport(l);
    if(window.NJSave) NJSave.sync();
    seenPush(l.id);
    renderRelated(l);

    document.title=shortLabel(l)+' | ที่ดินชัวร์';
    setSeo(l, photos);
    if(window.njTrack) njTrack('ViewContent',{content_name:'land_detail',content_ids:[l.id],content_category:'tier'+tier});
  }

  // ⚠️ **แปลงที่ไม่มีอยู่แล้วต้องบอกเสิร์ชเอนจินว่าอย่าเก็บหน้านี้**
  // เว็บนี้เป็นสแตติกบน GitHub Pages จึงคืนสถานะ 404 จริงไม่ได้ (ทุกคำขอได้ 200 เสมอ)
  // ผลคือประกาศที่ถอนไปแล้วยังค้างในดัชนีเป็นหน้าว่าง — รายงานตรวจ SEO ข้อ H-08
  // ทางที่ทำได้จริงคือ noindex + ไม่ใส่ canonical ชี้ไปหาหน้าที่ไม่มีเนื้อหาแล้ว
  function markGone(){
    var m=document.head.querySelector('meta[name="robots"]');
    if(!m){ m=document.createElement('meta'); m.name='robots'; document.head.appendChild(m); }
    m.setAttribute('content','noindex, follow');
    var c=document.querySelector('link[rel="canonical"]');
    if(c) c.remove();
  }

  function fail(title,detail){
    document.getElementById('ld-root').innerHTML=
      '<div class="ld-empty"><b>'+esc(title)+'</b>'+esc(detail)+
      '<span class="ld-empty-btns">'+
        '<a class="ld-btn line" href="'+LINE+'" target="_blank" rel="noopener" data-contact="line">💬 ทักไลน์สอบถาม</a>'+
        '<a class="ld-btn fb" href="'+FB+'" target="_blank" rel="noopener" data-contact="messenger">💬 เมสเซนเจอร์</a>'+
        '<a class="ld-btn ghost" href="index.html#listings">ดูแปลงทั้งหมด</a>'+
      '</span></div>';
  }

  function load(){
    // ⚠️ หน้าสแตติก `p/<รหัส>.html` ไม่มี query string — `build/properties.js` ฝังรหัสไว้ใน
    //    `window.NJ_LISTING_ID` แทน · `?id=` ยังชนะเสมอ เพื่อให้ลิงก์เดิมทุกอันทำงานเหมือนเดิม
    var id=qs('id')||String(window.NJ_LISTING_ID||'').trim();
    var base=window.NJ_API_BASE||'https://app.njteedinsure.com';
    if(!id){ fail('ไม่พบรหัสแปลงที่ดิน','ลิงก์อาจไม่สมบูรณ์ ลองเลือกแปลงจากหน้ารายการอีกครั้ง'); return; }
    // ⚠️ ดึงเฉพาะแปลงนี้แปลงเดียว (เพิ่ม 2026-09-09)
    // เดิมหน้านี้โหลด `/api/public/listings` ทั้งก้อน = ดาวน์โหลดข้อมูลของ **ทุกแปลงทั้งเว็บ**
    // แล้วค่อยคัดเอาแปลงเดียวที่ต้องการ · พอบันไดการตรวจสอบ รายงานสุขภาพ และรูปแปลง
    // (หมุดได้ถึง 200 จุด) เข้ามา ข้อมูลต่อแปลงโตขึ้นหลายเท่า คนที่เปิดหน้าเดียว
    // จะต้องโหลดของทุกแปลงตามไปด้วย · ห้ามกลับไปโหลดทั้งก้อนอีก
    // 404 = แปลงถูกถอด/ขายแล้ว ซึ่งคนละเรื่องกับ "โหลดไม่สำเร็จ" ต้องขึ้นคนละข้อความ
    fetch(base+'/api/public/listings/'+encodeURIComponent(id))
      .then(function(r){
        if(r.status===404) return null;
        if(!r.ok) throw new Error();
        return r.json();
      })
      .then(function(d){
        var l=d&&d.listing;
        // ไม่เจอ = อาจขายไปแล้วหรือเจ้าของถอนประกาศ ต้องบอกตามจริง ไม่ใช่บอกว่าเว็บพัง
        if(!l){ markGone(); fail('ไม่พบแปลงที่ดินนี้แล้ว','แปลงนี้อาจขายไปแล้ว หรือเจ้าของขอถอนประกาศ — ทักไลน์มาสอบถามแปลงอื่นที่ใกล้เคียงได้'); return; }
        priceComps=d.priceComps||null;
        render(l);
        // นับว่ามีคนเปิดดูแปลงนี้ — ยิงหลังจากพบแปลงจริงแล้วเท่านั้น
        // ยิงตั้งแต่ตอนเปิดหน้า = นับรวมลิงก์เสียและแปลงที่ถอนประกาศไปแล้วเข้าไปด้วย
        if(window.njTrackInternal) njTrackInternal('listing_view', l.id);
      })
      .catch(function(){
        fail('ตอนนี้โหลดข้อมูลไม่สำเร็จ','กรุณาลองใหม่อีกครั้ง หรือโทรสอบถามได้ที่ '+TEL_TXT+' / '+TEL2_TXT);
      });
  }

  // ดึงเบอร์ผู้ลงประกาศ → ปุ่มทุกจุดบนหน้ากลายเป็นลิงก์โทร · ล้ม = บอกตรงๆ ให้ใช้ฟอร์มแทน (ไม่เงียบ)
  var ownPhoneBusy=false;
  function revealOwnerPhone(id){
    if(ownPhoneBusy) return;
    var btns=[].slice.call(document.querySelectorAll('[data-ownphone]'));
    if(!btns.length) return;
    ownPhoneBusy=true;
    btns.forEach(function(b){ b.disabled=true; if(!b.getAttribute('data-short')) b.textContent='กำลังโหลดเบอร์…'; });
    var base=window.NJ_API_BASE||'https://app.njteedinsure.com';
    fetch(base+'/api/public/listings/'+encodeURIComponent(id)+'/owner-phone',{cache:'no-store'})
      .then(function(r){ return r.json().catch(function(){ return {}; }).then(function(d){ if(!r.ok||!d.phone) throw new Error(d.error||''); return d; }); })
      .then(function(d){
        var tel='tel:'+String(d.phone).replace(/[^0-9]/g,''), txt=d.display||d.phone;
        btns.forEach(function(b){
          var a=document.createElement('a');
          a.className=b.className; a.href=tel;
          a.textContent=b.getAttribute('data-short')?'โทร '+txt:'📞 '+txt;
          b.parentNode.replaceChild(a,b);
        });
        if(window.njTrackInternal) njTrackInternal('phone_reveal', id);
        if(window.njTrack) njTrack('Contact',{method:'phone',from:'land_owner'});
      })
      .catch(function(){
        ownPhoneBusy=false;
        btns.forEach(function(b){ b.disabled=false; b.textContent=b.getAttribute('data-short')?'ลองใหม่':'ดูเบอร์ไม่สำเร็จ — ลองใหม่ หรือส่งข้อความผ่านฟอร์ม'; });
      });
  }

  // แมปช่องทาง → ชื่อเหตุการณ์ · ห้ามใช้ if/else สองทาง ไม่งั้นช่องทางที่ 3 จะถูกนับเป็นกดโทร
  var TRACK={line:['line_click','line'],messenger:['messenger_click','messenger'],tel:['tel_click','phone']};
  document.getElementById('ld-root').addEventListener('click',function(e){
    // ---- ปุ่ม "คลิกดูเบอร์" ----
    // กดครั้งแรก = เผยเบอร์ + นับ phone_reveal · หลังจากนั้นปุ่มกลายเป็นลิงก์โทรธรรมดา
    // ⚠️ ลิงก์ที่เผยออกมา **ไม่มี data-contact** โดยตั้งใจ — กดโทรต่อจะไม่ยิง tel_click ซ้ำ
    // เพราะความตั้งใจจะติดต่อถูกนับไปแล้วตอนกดดูเบอร์ (ดูเหตุผลเต็มที่ PUBLIC_EVENT_TYPES ใน server.js)
    var op=e.target.closest('[data-ownphone]');
    if(op){ revealOwnerPhone(op.getAttribute('data-ownphone')); return; }
    var rv=e.target.closest('[data-reveal]');
    if(rv){
      var wrap=document.createElement('a');
      wrap.className='ld-btn tel'; wrap.href=TEL; wrap.textContent='☏ '+TEL_TXT;
      // เผยทั้งสองเบอร์พร้อมกัน — กดดูเบอร์แล้วต้องเห็นทุกเบอร์ที่โทรหาเราได้จริง
      var wrap2=document.createElement('a');
      wrap2.className='ld-btn tel'; wrap2.href=TEL2; wrap2.textContent='📱 '+TEL2_TXT;
      rv.parentNode.replaceChild(wrap,rv);
      wrap.parentNode.insertBefore(wrap2,wrap.nextSibling);
      // ส่งรหัสแปลงไปด้วยเสมอ — สถิติรายแปลง (listingStats) นับ "กดดูเบอร์" จากค่านี้
      // ไม่ส่ง = ช่องนั้นขึ้น 0 ตลอดทั้งที่มีคนกดจริง โดยไม่มีอะไรเตือน
      if(window.njTrackInternal) njTrackInternal('phone_reveal', rv.getAttribute('data-reveal'));
      if(window.njTrack) njTrack('Contact',{method:'phone',from:'land_detail'});
      return;
    }
    var a=e.target.closest('[data-contact]');
    if(!a) return;
    var t=TRACK[a.getAttribute('data-contact')];
    if(!t) return;
    if(window.njTrackInternal) njTrackInternal(t[0]);
    if(window.njTrack) njTrack('Contact',{method:t[1],from:'land_detail'});
  });

  document.getElementById('year').textContent=new Date().getFullYear()+543;   // ปี พ.ศ.
  load();
  if(window.njTrackInternal) njTrackInternal('pageview');
})();
