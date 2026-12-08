/*!
 * nj-lang.js — ตัวสลับภาษา ไทย / English / 中文 (เริ่ม 8 ธ.ค. 69 · HANDOFF-multilang-en-zh.md)
 * ไฟล์เดียวกันใช้ 3 เว็บ: njandconsulting.com · ช่างรังวัด.com (ธีม njandconsulting-v2) · njteedinsure.com
 * แก้ที่ไหนต้องคัดลอกไปอีกที่ให้ตรงกัน
 *
 * วิธีทำงาน: แปลอัตโนมัติในเบราว์เซอร์ด้วยไลบรารีของ GTranslate รุ่นฟรี (cdn.gtranslate.net → Google)
 *  - ไม่มี URL แยกภาษา · Google ไม่เก็บหน้าแปล · แก้คำแปลรายคำไม่ได้ (เจ้าของเลือกทาง A 8 ธ.ค. 69)
 *  - โหลดไลบรารีเมื่อผู้ชมเลือกภาษาเท่านั้น (หรือเคยเลือกไว้แล้ว) · คนอ่านภาษาไทยไม่โหลดอะไรเพิ่ม
 *  - จำภาษาที่เลือกใน localStorage คีย์ __GT_TRANSLATE_LANGS (คีย์เดียวกับปลั๊กอิน GTranslate บน WP → ไม่ขัดกัน)
 *  - ส่วนที่ไม่แปล (เจ้าของสั่ง "แปลฟอร์ม ไม่แปลแชท"): แชทน้องรังวัด · น้องเอ็นเจชัวร์ · Chaty · แถบผู้ดูแล WP
 *    เติม class notranslate ให้เอง ทั้งตอนเปิดหน้าและตอนแชทสร้างกล่องทีหลัง
 *  - ⚠️ ห้ามใส่ไฟล์นี้ในหน้าที่แสดงข้อมูลส่วนบุคคล (พอร์ทัลลูกค้า · บัญชีผู้ฝากขาย) — ข้อความบนหน้าถูกส่งไปแปลที่ Google
 *
 * วางปุ่ม: ใส่ <span data-nj-lang-slot></span> ตรงที่ต้องการ (หลายที่ได้) · หมายเหตุใต้ฟุตเตอร์ใส่ให้เองที่ <footer> แรก
 */
(function () {
	'use strict';
	if (window.NJLang) return;

	var LIB = 'https://cdn.gtranslate.net/widgets/latest/lib.min.js';
	var KEY = '__GT_TRANSLATE_LANGS';
	var SRC = 'th';
	var LANGS = [
		{ c: 'th', s: 'TH', n: 'ภาษาไทย' },
		{ c: 'en', s: 'EN', n: 'English' },
		{ c: 'zh-CN', s: '中文', n: '简体中文' }
	];
	var NOTE = {
		en: 'This page is translated automatically by Google. For land and legal matters, the Thai text is the official version.',
		'zh-CN': '本页面由 Google 自动翻译。土地及法律相关内容以泰文原文为准。'
	};
	var BACK = { en: 'Read in Thai', 'zh-CN': '查看泰文原文' };
	/*
	 * คำที่ Google แปลผิด — แก้ 3 แบบ (ทดสอบ 8 ธ.ค. 69 กับหน้าแรก NJ + ช่างรังวัด.com):
	 *  1) BRAND (กลางประโยค): แทนคำไทยด้วยอักษรอังกฤษในข้อความตรงๆ "ก่อน" ส่งแปล แล้วคืนคำไทยเมื่อกลับภาษาไทย
	 *     ห้ามครอบด้วยแท็กใดๆ (span ธรรมดาก็ด้วย) — ไลบรารีตัดประโยคที่ขอบแท็กแล้วแปลเป็นท่อน ("Surveying withNJhow")
	 *     ค่าต้องเหมือนกันทุกภาษา (สลับ en↔zh ไม่ต้องแก้) · "ที่ดินชัวร์" เดี่ยวๆ เคยได้ "Land is definitely secured"
	 *  2) LABEL (ข้อความทั้งก้อนตรงคำนี้ เช่นเมนู/ปุ่ม): ใส่คำแปลเองทั้งก้อน + notranslate
	 *     คำเดี่ยวไม่มีบริบท Google แปล "บริการ"→"serve" "ผลงาน"→"performance"
	 *  3) FIX_ZH (หลังแปลจีน): "NJ" ถูกแปลเป็น 新泽西州 (รัฐนิวเจอร์ซีย์) → แก้กลับเป็น NJ
	 */
	var BRAND = [
		// ชื่อบริการ 3 แบบของที่ดินชัวร์ (เจ้าของเลือก 9 ธ.ค. 69) — Google แปลเป็น "Guaranteed inspection/self-sale/consignment"
		//   ซึ่งเป็นคำรับประกันที่เว็บห้ามใช้ · ชื่ออังกฤษชุดเดียวใช้ทั้ง EN และ 中文 (แบบเดียวกับ TeeDinSure)
		['ฝากขายชัวร์', 'TeeDin Agent'],
		['ขายเองชัวร์', 'TeeDin Self-Sell'],
		['ตรวจชัวร์', 'TeeDin Check'],
		['ที่ดินชัวร์', 'TeeDinSure'],
		['เอ็นเจ', 'NJ']
	];
	var LABEL = {
		'หน้าแรก': ['Home', '首页'],
		'บริการ': ['Services', '服务项目'],
		'ผลงาน': ['Portfolio', '项目案例'],
		'เกี่ยวกับเรา': ['About us', '关于我们'],
		'ความรู้': ['Knowledge', '知识中心'],
		'ศูนย์ความรู้': ['Knowledge center', '知识中心'],
		'ติดตามงาน': ['Track your job', '进度查询'],
		'ติดต่อ': ['Contact', '联系我们'],
		'ติดต่อเรา': ['Contact us', '联系我们'],
		'ขั้นตอน': ['Process', '服务流程'],
		'ราคา': ['Pricing', '价格'],
		'รีวิว': ['Reviews', '客户评价'],
		'คำถาม': ['FAQ', '常见问题'],
		'คำถามที่พบบ่อย': ['FAQ', '常见问题'],
		'ขอใบเสนอราคา': ['Request a quote', '索取报价'],
		'โทร': ['Call', '致电'],
		'ฝากขายฟรี': ['List your land for free', '免费委托出售'],
		'ประกาศขาย': ['Listings', '土地出售'],
		'ประกาศทั้งหมด': ['All listings', '全部房源'],
		'ฝากขาย': ['Sell with us', '委托出售'],
		'ฝากหาที่ดิน': ['Find land for me', '委托找地'],
		'เครื่องมือ': ['Tools', '实用工具'],
		'บทความ': ['Articles', '文章'],
		'วิดีโอ': ['Videos', '视频'],
		'แพ็กเกจ': ['Packages', '服务套餐'],
		'พันธมิตร': ['Partners', '合作伙伴'],
		'ที่ดินชัวร์': ['TeeDinSure', 'TeeDinSure'],
		'ช่างรังวัด.com': ['ช่างรังวัด.com', 'ช่างรังวัด.com'],
		// njteedinsure.com (เทสต์ 8 ธ.ค. 69): "ขาย/ฝากทรัพย์"→"Sale/Pawning of Property" (典当 = จำนำ) · "คู่มือ"→"manual" ·
		//   "แชทกับน้องเอ็นเจชัวร์"→"Chatting with NJ is definitely the right thing to do."
		'ซื้อ/เช่าทรัพย์': ['Buy / Rent', '购买/租赁'],
		'ขาย/ฝากทรัพย์': ['Sell / List property', '出售/委托'],
		'ตรวจสอบและรังวัด': ['Checks & surveys', '核查与测量'],
		'ความรู้และเครื่องมือ': ['Guides & tools', '知识与工具'],
		'สมัครเพื่อฝากขาย': ['Sign up to sell', '注册委托出售'],
		'สมัครฝากขาย': ['Sign up to sell', '注册委托出售'],
		'ค้นหา': ['Search', '搜索'],
		'คู่มือ': ['Guides', '指南'],
		'วารสาร': ['Journal', '期刊'],
		'เช่า': ['Rent', '租赁'],   // แท็บค้นหา ซื้อ/เช่า: Google ให้ "hire"
		'ไร่': ['Rai', '莱'],   // หน่วยเนื้อที่ในฟอร์ม: Google ให้ "farm" / "work"
		'งาน': ['Ngan', '颜'],
		'ตารางวา': ['Sq. wah', '平方哇'],
		'แชทกับน้องเอ็นเจชัวร์': ['Chat with our AI assistant', '与 AI 助手聊天'],
		'ถามน้องเอ็นเจชัวร์': ['Ask our AI assistant', '询问 AI 助手'],   // หัวข้อ chat.html: Google ให้ "Ask NJ for sure."
		'ตรวจชัวร์': ['TeeDin Check', 'TeeDin Check'],
		'ขายเองชัวร์': ['TeeDin Self-Sell', 'TeeDin Self-Sell'],
		'ฝากขายชัวร์': ['TeeDin Agent', 'TeeDin Agent']   // ป้ายทั้งก้อน (<b>ตรวจชัวร์</b>) — notranslate ไม่ให้ Google แปลชื่ออังกฤษต่อ
	};
	var FIX_ZH = [[/新泽西州|新泽西/g, 'NJ']];
	var SKIP = '.njrw,#chaty-widget-0,.chaty-widget,[id^="chaty-"],.njchat,#njchat,[data-njchat],#wpadminbar,[data-nj-notranslate],.hero-word';   // .hero-word = คำอังกฤษตัวใหญ่ประดับ hero ช่างรังวัด.com ("Survey"→民意调查)

	function known(c) {
		for (var i = 0; i < LANGS.length; i++) if (LANGS[i].c === c) return LANGS[i];
		return null;
	}
	function stored() {
		try {
			var v = JSON.parse(localStorage.getItem(KEY));
			return v && typeof v.tgtLang === 'string' && known(v.tgtLang) ? v.tgtLang : SRC;
		} catch (e) { return SRC; }
	}
	var current = stored();
	var has = Object.prototype.hasOwnProperty;

	/* ---------- ส่วนที่ห้ามแปล ---------- */
	function markSkip(root) {
		if (!root || root.nodeType !== 1) return;
		if (root.matches && root.matches(SKIP)) root.classList.add('notranslate');
		if (root.querySelectorAll) {
			var els = root.querySelectorAll(SKIP);
			for (var i = 0; i < els.length; i++) els[i].classList.add('notranslate');
		}
	}

	/* ---------- BRAND + LABEL: ห่อคำด้วย span แล้วสลับข้อความเอง ---------- */
	var NOWRAP = /^(SCRIPT|STYLE|NOSCRIPT|TEXTAREA|INPUT|SELECT|OPTION|CODE|PRE|SVG|TITLE)$/;
	function skipText(n) {
		var p = n.parentNode;
		return !p || p.nodeType !== 1 || NOWRAP.test(p.nodeName) || !!(p.closest && p.closest('.notranslate,.njl-b'));
	}
	function wrapTerms(root) {
		if (!root) return;
		if (root.nodeType === 3) { if (!skipText(root)) wrapText(root); return; }
		if (root.nodeType !== 1 || NOWRAP.test(root.tagName) || (root.closest && root.closest('.notranslate,.njl-b'))) return;
		var walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null);
		var hits = [], n;
		while ((n = walker.nextNode())) if (!skipText(n)) hits.push(n);
		for (var h = 0; h < hits.length; h++) wrapText(hits[h]);
	}
	function wrapText(node) {
		if (node.__njlB) return;
		var v = node.nodeValue;
		if (!v || v.length < 2) return;
		var t = v.trim();
		if (t && has.call(LABEL, t)) { wrapLabel(node, t); return; }
		for (var i = 0; i < BRAND.length; i++) if (v.indexOf(BRAND[i][0]) !== -1) { splitBrand(node); return; }
	}
	function wrapLabel(node, t) {
		var v = node.nodeValue, k = v.indexOf(t), frag = document.createDocumentFragment();
		var sp = document.createElement('span');
		sp.className = 'njl-t notranslate';
		sp.setAttribute('translate', 'no');
		sp.setAttribute('data-th', t);
		sp.textContent = current === SRC ? t : pick(LABEL[t]);
		if (k > 0) frag.appendChild(document.createTextNode(v.slice(0, k)));
		frag.appendChild(sp);
		if (k + t.length < v.length) frag.appendChild(document.createTextNode(v.slice(k + t.length)));
		node.parentNode.replaceChild(frag, node);
	}
	var brands = [];   // [{n: text node, th: ข้อความไทยเดิม, x: ข้อความที่แทนคำแล้ว}]
	function splitBrand(node) {
		if (node.__njlB) return;
		var th = node.nodeValue, xv = th;
		for (var i = 0; i < BRAND.length; i++) xv = xv.split(BRAND[i][0]).join(BRAND[i][1]);
		if (xv === th) return;
		node.__njlB = 1;
		brands.push({ n: node, th: th, x: xv });
		if (current !== SRC) node.nodeValue = xv;
	}
	// ชื่อแท็บ (<title>) ใช้ BRAND แบบเดียวกัน — Google แปล "ที่ดินชัวร์ — …" เป็น "Land ownership is guaranteed — …"
	// (คำรับประกันที่เว็บห้ามใช้) · คืนชื่อเดิมเมื่อกลับไทย เฉพาะเมื่อชื่อยังเป็นค่าที่เราแทนไว้ (หน้าเปลี่ยนชื่อเองทีหลังได้)
	var tt = null;
	function paintTitle() {
		var t = document.title;
		if (current === SRC) { if (tt && t === tt.x) document.title = tt.th; return; }
		var xv = t;
		for (var i = 0; i < BRAND.length; i++) xv = xv.split(BRAND[i][0]).join(BRAND[i][1]);
		if (xv !== t) { tt = { th: t, x: xv }; document.title = xv; }
	}
	function pick(pair) { return current === 'zh-CN' ? pair[1] : pair[0]; }
	function paintTerms() {
		var i, ts = document.querySelectorAll('.njl-t');
		for (i = 0; i < ts.length; i++) {
			var th = ts[i].getAttribute('data-th');
			ts[i].textContent = current === SRC || !has.call(LABEL, th) ? th : pick(LABEL[th]);
		}
		for (i = 0; i < brands.length; i++) {
			var b = brands[i], want = current === SRC ? b.th : b.x;
			if (b.n.nodeValue !== want && (b.n.nodeValue === b.th || b.n.nodeValue === b.x)) b.n.nodeValue = want;
		}
	}

	/* ---------- แก้คำหลังแปลจีน ---------- */
	var fixed = window.WeakMap ? new WeakMap() : null;
	function fixZh(root) {
		if (current !== 'zh-CN' || !root || !document.createTreeWalker) return;
		var walker = document.createTreeWalker(root.nodeType === 3 ? root.parentNode || document.body : root, NodeFilter.SHOW_TEXT, null), n;
		while ((n = walker.nextNode())) {
			var v = n.nodeValue;
			if (!v || v.indexOf('新泽西') === -1) continue;
			var c = fixed ? fixed.get(n) || 0 : 0;
			if (c > 3) continue;   // กันวนแก้–แปลซ้ำไม่จบ
			if (fixed) fixed.set(n, c + 1);
			for (var i = 0; i < FIX_ZH.length; i++) v = v.replace(FIX_ZH[i][0], FIX_ZH[i][1]);
			n.nodeValue = v;
		}
		if (document.title.indexOf('新泽西') !== -1) document.title = document.title.replace(FIX_ZH[0][0], 'NJ');
	}
	var fixTimer = 0;
	function fixSoon() {
		if (current !== 'zh-CN') return;
		clearTimeout(fixTimer);
		fixTimer = setTimeout(function () { fixZh(document.body); }, 250);
	}

	function watchSkip() {
		markSkip(document.body);
		wrapTerms(document.body);
		if (!window.MutationObserver) return;
		// ลงทะเบียนก่อนโหลดไลบรารีแปล → ตัวนี้ทำงานก่อนตัวของไลบรารีเสมอเมื่อหน้าเพิ่มเนื้อหาใหม่ (แชท · ประกาศจาก API · สไลด์)
		new MutationObserver(function (list) {
			var dirty = false;
			for (var i = 0; i < list.length; i++) {
				if (list[i].type === 'characterData') { dirty = true; continue; }
				var add = list[i].addedNodes;
				for (var j = 0; j < add.length; j++) {
					var a = add[j];
					dirty = true;
					if (a.nodeType === 1 && a.classList && (a.classList.contains('njl-t') || a.classList.contains('njl-b'))) continue;
					markSkip(a);
					wrapTerms(a);
				}
			}
			if (dirty) fixSoon();
		}).observe(document.body, { childList: true, subtree: true, characterData: true });
	}


	/* ---------- โหลดไลบรารีแปล ---------- */
	function ready() {
		return !!(window.__GT && window.__GT.translator && window.__GT.translator.libReady);
	}
	function loadLib(cb) {
		if (ready()) { cb(true); return; }
		// ใช้ตัวแปรเดียวกับ float.js ของปลั๊กอิน GTranslate → ไม่โหลดซ้ำ 2 รอบ
		if (!window.gt_translate_script) {
			var s = document.createElement('script');
			s.src = LIB;
			s.async = true;
			window.gt_translate_script = s;
			document.body.appendChild(s);
		}
		var t0 = Date.now();
		(function wait() {
			if (ready()) { cb(true); return; }
			if (Date.now() - t0 > 10000) { cb(false); return; }
			setTimeout(wait, 100);
		})();
	}

	/* ---------- ปุ่มเลือกภาษา ---------- */
	var GLOBE = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 2.6 3.8 5.6 3.8 9s-1.3 6.4-3.8 9c-2.5-2.6-3.8-5.6-3.8-9S9.5 5.6 12 3z"/></svg>';
	var uis = [];

	function build(slot) {
		var box = document.createElement('div');
		box.className = 'njl notranslate';
		box.setAttribute('translate', 'no');
		var items = '';
		for (var i = 0; i < LANGS.length; i++) {
			items += '<button type="button" role="menuitemradio" data-lang="' + LANGS[i].c + '"><b>' + LANGS[i].s + '</b><span>' + LANGS[i].n + '</span></button>';
		}
		box.innerHTML = '<button type="button" class="njl-btn" aria-haspopup="true" aria-expanded="false" aria-label="เลือกภาษา · Language · 语言">' +
			GLOBE + '<span class="njl-cur"></span><svg class="njl-car" width="10" height="10" viewBox="0 0 10 10" aria-hidden="true"><path d="M2 3.5 5 6.5 8 3.5" fill="none" stroke="currentColor" stroke-width="1.6"/></svg></button>' +
			'<div class="njl-menu" role="menu" hidden>' + items + '<p class="njl-tip">Auto-translated by Google · 由 Google 自动翻译</p></div>';
		slot.innerHTML = '';
		slot.appendChild(box);
		var btn = box.querySelector('.njl-btn');
		var menu = box.querySelector('.njl-menu');
		btn.addEventListener('click', function (e) {
			e.stopPropagation();
			toggle(box, menu.hidden);
		});
		menu.addEventListener('click', function (e) {
			var b = e.target.closest('[data-lang]');
			if (!b) return;
			toggle(box, false);
			setLang(b.getAttribute('data-lang'));
			btn.focus();
		});
		box.addEventListener('keydown', function (e) {
			if (e.key === 'Escape' && !menu.hidden) { toggle(box, false); btn.focus(); }
		});
		uis.push(box);
	}
	function toggle(box, open) {
		var btn = box.querySelector('.njl-btn');
		var menu = box.querySelector('.njl-menu');
		for (var i = 0; i < uis.length; i++) if (uis[i] !== box) closeBox(uis[i]);
		menu.hidden = !open;
		btn.setAttribute('aria-expanded', open ? 'true' : 'false');
		box.classList.toggle('is-open', open);
		if (open) {
			var on = menu.querySelector('[aria-checked="true"]') || menu.querySelector('[data-lang]');
			on && on.focus();
		}
	}
	function closeBox(box) {
		var m = box.querySelector('.njl-menu');
		if (m && !m.hidden) toggle(box, false);
	}
	document.addEventListener('click', function (e) {
		for (var i = 0; i < uis.length; i++) if (!uis[i].contains(e.target)) closeBox(uis[i]);
	});

	function paint() {
		var L = known(current) || LANGS[0];
		for (var i = 0; i < uis.length; i++) {
			uis[i].querySelector('.njl-cur').textContent = L.s;
			var bs = uis[i].querySelectorAll('[data-lang]');
			for (var j = 0; j < bs.length; j++) bs[j].setAttribute('aria-checked', bs[j].getAttribute('data-lang') === current ? 'true' : 'false');
		}
		document.documentElement.setAttribute('data-nj-lang', current);
		paintTerms();
		paintTitle();
		var note = document.querySelector('.njl-note');
		if (current === SRC) { if (note) note.hidden = true; return; }
		var foot = document.querySelector('footer');
		if (!foot) return;
		if (!note) {
			note = document.createElement('p');
			note.className = 'njl-note notranslate';
			note.setAttribute('translate', 'no');
			foot.insertBefore(note, foot.firstChild);
		}
		note.hidden = false;
		note.innerHTML = '';
		note.appendChild(document.createTextNode(NOTE[current] + ' '));
		var a = document.createElement('button');
		a.type = 'button';
		a.textContent = BACK[current] + ' · ภาษาไทย';
		a.addEventListener('click', function () { setLang(SRC); });
		note.appendChild(a);
	}

	function setLang(code) {
		if (!known(code)) return;
		current = code;
		markSkip(document.body);
		if (code === SRC) {
			// คืนข้อความเดิมก่อน แล้วค่อยสลับคำใน span (กลับลำดับแล้วข้อความซ้อนกัน)
			if (ready()) window.__GT.translator.translate(SRC, SRC);
			try { localStorage.removeItem(KEY); } catch (e) {}
			paint();
			return;
		}
		paint();
		document.documentElement.classList.add('njl-busy');
		loadLib(function (ok) {
			document.documentElement.classList.remove('njl-busy');
			if (!ok) { current = SRC; paint(); alert('Translation is unavailable right now. Please try again later. · 翻译暂时不可用'); return; }
			var tr = window.__GT.translator;
			try { tr.resultCallback = fixSoon; } catch (e) {}
			tr.translate(SRC, code);
		});
	}

	function init() {
		watchSkip();
		var slots = document.querySelectorAll('[data-nj-lang-slot]');
		for (var i = 0; i < slots.length; i++) build(slots[i]);
		paint();
		// เคยเลือกภาษาไว้ → ไลบรารีอ่าน localStorage แล้วแปลให้เองตอนโหลดเสร็จ
		if (current !== SRC) loadLib(function () {});
	}

	window.NJLang = { set: setLang, get: function () { return current; } };
	if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
	else init();
})();
