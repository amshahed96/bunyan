document.addEventListener('DOMContentLoaded', function () {
    initNavigation();
    initMenuToggle();
    initBackButtons();
    initSubmenu();
    loadBranchInfo();
    loadDashboardStats();
    loadAboutUs();
    bindAboutUsEvents();
    bindBranchSetupEvents();
    bindMemberFormEvents();
    bindSthanantorEvents();
    bindDhajjoEvents();
    initCommittee();
    initUpashakhaSetup();
    initUpashakhaDhajjo();
    initUpashakhaEntry();
    initJonoshoktiIncome();
    initUpashakhaIncome();
    initTxnModules_();
    initSticker_();
    initPorikolpona_();
    initMashikAyByay();
    initMashikAyByayReport();
    initMashikNirbachon();
    initUnionReport_();
    initSocial_();
    initPatrika_();
    initPrakashonaKroy();
    initPrakashonaBikroy();
    initPrakashonaBili();
    initPrakashonaBatil();
    initEyanatIncrease();
    initNisabIncrease();
    initJonoshoktiReport();
    initUpashakhaReport();
    loadPrakashonaTalikaList();
    initPrakashonaTalika();
    initKormoParishad();
    initShuraSodossho();
    initTransferredList();
    initMemberListPrint();
    initMemberAllPrint_();
    initFormToggles();
    initPeriodPrintModal_();
    setMemberFormMode('new');
    // উপশাখা তালিকা: আগের ক্যাশ দিয়ে সঙ্গে সঙ্গে দেখানো, আর শাখার তথ্যের জন্য অপেক্ষা না করে সমান্তরালে ফ্রেশ ডাটা আনা
    applyUpCache_();
    loadUpashakhaListForSelects();
  });

  // ==================== উপশাখা তালিকা (সদস্য ফরম ও উপশাখা ধার্য্য ফরমের জন্য) ====================
  let _upashakhaList = [];
  let _upashakhaListWithMain = [];
  let _mainBranchName = '';

  const UP_CACHE_KEY_ = 'jamaat_up_cache_v1';

  function saveUpCache_() {
    try {
      localStorage.setItem(UP_CACHE_KEY_, JSON.stringify({ list: _upashakhaList, mainName: _mainBranchName, mainLevel: _mainBranchLevel }));
    } catch (e) {}
  }

  function applyUpCache_() {
    try {
      const c = JSON.parse(localStorage.getItem(UP_CACHE_KEY_) || 'null');
      if (!c || !Array.isArray(c.list)) return;
      _upashakhaList = c.list;
      if (c.mainName && !_mainBranchName) _mainBranchName = c.mainName;
      if (c.mainLevel && !_mainBranchLevel) _mainBranchLevel = c.mainLevel;
      applyUpashakhaMenuName_();
      applyUpashakhaList_();
    } catch (e) {}
  }

  function loadUpashakhaListForSelects() {
    google.script.run
      .withSuccessHandler(function (res) {
        if (res.success) {
          _upashakhaList = res.data;
          saveUpCache_();
          applyUpashakhaList_();
        }
      })
      .withFailureHandler(function () { /* নীরবে ব্যর্থ */ })
      .getAllUpashakha();
  }

  // তালিকা (বা মূল শাখার নাম) বদলালে সব ড্রপডাউন/টেবিল নতুন করে সাজায় — নেটওয়ার্ক কল ছাড়াই
  function applyUpashakhaList_() {
    _upashakhaListWithMain = _mainBranchName
      ? [{ id: 'MAIN', name: _mainBranchName, level: 'মূল শাখা', amirName: '', amirMobile: '' }].concat(_upashakhaList)
      : _upashakhaList;

    populateBranchSelect();
    populateUpashakhaDhajjoSelect();
    populateUpashakhaSetupPicker();
    renderUentryList();
    populateSimpleUpashakhaSelect('ji-branch', true);
    populateSimpleUpashakhaSelect('ui-upashakha', false);
    populateSimpleUpashakhaSelect('pd-upashakha', false);
    populateSimpleUpashakhaSelect('pb-upashakha-picker', true);
    populateSimpleUpashakhaSelect('ei-branch', true);
    populateSimpleUpashakhaSelect('mlp-branch', true);
    populateSimpleUpashakhaSelect('map-branch', true);
    populateSimpleUpashakhaSelect('jrep-branch', true);
    populateSimpleUpashakhaSelect('urepInd-upashakha', false);
    populateSubUpSelects_();
    renderSubUpTable_();
  }

  function populateBranchSelect() {
    const select = document.getElementById('member-branch');
    const currentValue = select.value;
    select.innerHTML = '<option value="">নির্বাচন করুন</option>';
    _upashakhaListWithMain.forEach(function (u) {
      const opt = document.createElement('option');
      opt.value = u.name;
      opt.textContent = u.name + (u.level ? ' (' + u.level + ')' : '');
      select.appendChild(opt);
    });
    if (currentValue) ensureAndSetBranchValue(currentValue);
  }

  function ensureAndSetBranchValue(branchName) {
    const select = document.getElementById('member-branch');
    if (!branchName) { select.value = ''; return; }
    const exists = Array.from(select.options).some(function (o) { return o.value === branchName; });
    if (!exists) {
      const opt = document.createElement('option');
      opt.value = branchName;
      opt.textContent = branchName;
      select.appendChild(opt);
    }
    select.value = branchName;
  }

  function populateUpashakhaDhajjoSelect() {
    const select = document.getElementById('upashakhaDhajja-select');
    if (!select) return;
    select.innerHTML = '<option value="">নির্বাচন করুন</option>';
    _upashakhaListWithMain.forEach(function (u) {
      const opt = document.createElement('option');
      opt.value = u.id;
      opt.textContent = u.name;
      opt.dataset.amirName = u.amirName || '';
      opt.dataset.amirMobile = u.amirMobile || '';
      select.appendChild(opt);
    });
  }

  function initSubmenu() {
    const groups = [
      { toggle: document.getElementById('jonoshoktiToggle'), submenu: document.getElementById('jonoshoktiSubmenu') },
      { toggle: document.getElementById('upashakhaToggle'), submenu: document.getElementById('upashakhaSubmenu') },
      { toggle: document.getElementById('baitulmalToggle'), submenu: document.getElementById('baitulmalSubmenu') },
      { toggle: document.getElementById('zakatToggle'), submenu: document.getElementById('zakatSubmenu') },
      { toggle: document.getElementById('prakashonaToggle'), submenu: document.getElementById('prakashonaSubmenu') },
      { toggle: document.getElementById('electionToggle'), submenu: document.getElementById('electionSubmenu') },
      { toggle: document.getElementById('patrikaToggle'), submenu: document.getElementById('patrikaSubmenu') },
      { toggle: document.getElementById('socialToggle'), submenu: document.getElementById('socialSubmenu') },
      { toggle: document.getElementById('branchExtraToggle'), submenu: document.getElementById('branchExtraSubmenu') }
    ];

    groups.forEach(function (g) {
      g.toggle.setAttribute('aria-expanded', 'false');
      g.toggle.addEventListener('click', function (e) {
        e.preventDefault();
        e.stopPropagation();
        const willOpen = !g.submenu.classList.contains('open');

        // অন্য সব মেনু গ্রুপ বন্ধ করা
        groups.forEach(function (other) {
          other.toggle.classList.remove('open');
          other.submenu.classList.remove('open');
        });

        // নির্বাচিত মেনুটি টগল করা
        if (willOpen) {
          g.toggle.classList.add('open');
          g.submenu.classList.add('open');
        }
        groups.forEach(function (o) { o.toggle.setAttribute('aria-expanded', o.submenu.classList.contains('open') ? 'true' : 'false'); });
      });
    });
  }

  // ==================== টোস্ট নোটিফিকেশন ====================
  function showToast(message, type) {
    const toast = document.getElementById('toast');
    toast.textContent = message;
    toast.className = 'toast show' + (type ? ' ' + type : '');
    setTimeout(function () {
      toast.className = 'toast';
    }, 2800);
  }

  // ==================== প্রিন্ট (নতুন উইন্ডোতে — মোবাইলে ফাঁকা পেইজ প্রিন্ট হওয়া বাগ ঠিক করার জন্য) ====================
  var PRINT_WINDOW_CSS = "body{font-family:'Noto Sans Bengali','Kalpurush',Arial,sans-serif;color:#1a1a1a;margin:0;padding:0;background:#fff;}"
    + "h2{color:#0a2456;text-align:center;margin-bottom:4px;}"
    + "h3{text-align:center;margin-top:0;color:#444;font-weight:500;}"
    + ".print-table{width:100%;border-collapse:collapse;margin-top:20px;}"
    + ".print-table td{border:1px solid #333;padding:10px 14px;font-size:14px;}"
    + ".print-table .p-label{font-weight:700;width:200px;}"
    + ".print-table .col-serial{width:50px !important;text-align:center;}"
    + ".print-footer{display:none;}"
    + "table{border-collapse:collapse;}"
    + ".shop-receipt{width:320px;margin:0 auto;font-family:'Courier New',monospace;color:#000;}"
    + ".shop-receipt .r-header{text-align:center;margin-bottom:10px;}"
    + ".shop-receipt .r-header h2{font-size:16px;margin:0 0 4px;}"
    + ".shop-receipt .r-header .r-subtitle{font-size:12px;margin:0;}"
    + ".shop-receipt .r-divider{border:none;border-top:1px dashed #000;margin:8px 0;}"
    + ".shop-receipt .r-meta{font-size:12px;margin-bottom:6px;}"
    + ".shop-receipt .r-meta div{display:flex;justify-content:space-between;margin:2px 0;}"
    + ".shop-receipt table.r-items{width:100%;border-collapse:collapse;font-size:12px;}"
    + ".shop-receipt table.r-items th{border-bottom:1px dashed #000;text-align:left;padding:4px 2px;font-weight:700;}"
    + ".shop-receipt table.r-items td{padding:4px 2px;vertical-align:top;}"
    + ".shop-receipt table.r-items .r-num{text-align:right;}"
    + ".shop-receipt .r-summary{font-size:12.5px;margin-top:8px;}"
    + ".shop-receipt .r-summary div{display:flex;justify-content:space-between;margin:3px 0;}"
    + ".shop-receipt .r-summary .r-grand{font-weight:700;font-size:14px;border-top:1px dashed #000;padding-top:5px;margin-top:5px;}"
    + ".shop-receipt .r-thanks{text-align:center;margin-top:16px;font-size:12px;}"
    + ".mab-print-grid{display:flex;gap:20px;margin-top:6px;}"
    + ".mab-print-grid .mab-print-col{flex:1;margin-top:0;}"
    + ".mab-official-table{font-size:11px;}"
    + ".mab-official-table td{padding:6px 8px;}"
    + ".off-head{text-align:center;border-bottom:2px solid #0a2456;padding-bottom:6px;margin-bottom:8px;}"
    + ".off-head h2{font-size:20px;margin:0;}"
    + ".off-head .off-sub{margin:3px 0 0;font-size:12px;color:#333;}"
    + ".off-title{text-align:center;font-size:15px;font-weight:700;margin:8px 0 4px;text-decoration:underline;}"
    + ".off-meta{display:flex;justify-content:space-between;font-size:12px;margin-bottom:6px;}"
    + ".print-table.off-table{margin-top:4px;}"
    + ".print-table.off-table th,.print-table.off-table td{border:1px solid #000;padding:2px 6px;font-size:12px;line-height:1.25;}"
    + ".print-table.off-table th{background:#e8ecf4;text-align:center;font-weight:700;}"
    + ".print-table.off-table thead{display:table-header-group;}"
    + ".print-table.off-table tr{page-break-inside:avoid;}"
    + ".off-total{font-size:12px;font-weight:700;margin:8px 0;}"
    + ".off-sign{display:flex;justify-content:space-between;margin-top:56px;font-size:12px;}"
    + ".off-sign div{width:28%;text-align:center;border-top:1px solid #000;padding-top:3px;}"
    + "@page{margin:0.5in;}";

  // মোবাইল ব্রাউজারে (বিশেষত অ্যাপস স্ক্রিপ্টের ভেতরের iframe থেকে) সরাসরি window.print()
  // কল করলে অনেক সময় প্রিভিউ ঠিক দেখালেও আসল প্রিন্ট আউটপুট ফাঁকা আসে। এড়াতে প্রিন্ট
  // কনটেন্ট আলাদা একটি নতুন উইন্ডো/ট্যাবে খুলে সেখান থেকে প্রিন্ট করা হয়।
  // "@Poweredby" লাইনটি পৃষ্ঠার ভেতরের লেখা না হয়ে আসল পেজ-ফুটার (@page margin box) হিসেবে
  // প্রতি পৃষ্ঠার নিচের মার্জিনে ডানপাশে বসবে — তাই কখনো বাড়তি পৃষ্ঠা তৈরি করবে না।
  function onePrintFooter_(html) {
    const re = /<p class="print-footer">([^<]*)<\/p>/g;
    const m = String(html).match(re);
    if (!m) return html; // এই প্রিন্টে ফুটার ছিল না — নতুন করে যোগ করা হবে না
    const text = m[0].replace(/<[^>]+>/g, '').replace(/['"\\]/g, '');
    return String(html).replace(re, '')
      + '<style>@page{@bottom-right{content:"' + text + '";font-size:9px;color:#000;text-align:right;vertical-align:middle;'
      + "font-family:'Noto Sans Bengali','Kalpurush',Arial,sans-serif;}}</style>";
  }

  function printViaWindow(templateId) {
    const src = document.getElementById(templateId);
    if (!src) { return; }

    const printWin = window.open('', '_blank');
    if (!printWin) {
      showToast('পপ-আপ ব্লক করা আছে — ব্রাউজারের সেটিংস থেকে পপ-আপ অনুমতি দিন', 'error');
      return;
    }

    printWin.document.open();
    printWin.document.write(
      '<!DOCTYPE html><html><head><meta charset="utf-8"><title>প্রিন্ট</title>' +
      '<style>' + PRINT_WINDOW_CSS + '</style></head><body>' + upConv_(onePrintFooter_(src.innerHTML)) + '</body></html>'
    );
    printWin.document.close();

    var printed = false;
    function doPrint() {
      if (printed) return;
      printed = true;
      try {
        printWin.focus();
        printWin.print();
      } catch (e) { /* ignore */ }
      setTimeout(function () {
        try { printWin.close(); } catch (e) { /* ignore */ }
      }, 300);
    }

    if (printWin.document.readyState === 'complete') {
      setTimeout(doPrint, 250);
    } else {
      printWin.onload = function () { setTimeout(doPrint, 250); };
      setTimeout(doPrint, 800); // ফলব্যাক, যদি onload না ফায়ার করে
    }
  }

  // ==================== ফরম টগল (বাটনে ক্লিক করলে ফরম খোলে, আবার ক্লিক করলে বন্ধ হয়) ====================
  function setFormCardOpen_(cardId, btnId, open, doScroll) {
    const card = document.getElementById(cardId);
    const btn = document.getElementById(btnId);
    if (card) card.style.display = open ? 'block' : 'none';
    if (btn) btn.classList.toggle('is-open', !!open);
    // ফরম খুললে সংশ্লিষ্ট তালিকা লুকাবে, ফরম বন্ধ হলে আবার দেখাবে
    const viewId = FORM_LIST_PAIRS_[cardId];
    const viewCard = viewId ? document.getElementById(viewId) : null;
    if (viewCard) viewCard.style.display = open ? 'none' : '';
    // শাখা সেটাপ পেজ: একটি ফরম খুললে বাকি সব ফরম ও সব তালিকা লুকাবে, বন্ধ হলে সব তালিকা দেখাবে
    if (BRANCH_FORM_GROUP_.some(function (p) { return p[0] === cardId; })) {
      BRANCH_FORM_GROUP_.forEach(function (p) {
        if (p[0] !== cardId && open) {
          const oc = document.getElementById(p[0]);
          const ob = document.getElementById(p[1]);
          if (oc) oc.style.display = 'none';
          if (ob) ob.classList.remove('is-open');
        }
        const v = document.getElementById(FORM_LIST_PAIRS_[p[0]]);
        if (v) v.style.display = open ? 'none' : '';
      });
    }
    if (open && doScroll && card) card.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  const BRANCH_FORM_GROUP_ = [['branchFormCard', 'branchFormToggleBtn'], ['committeeCard', 'committeeFormToggleBtn']];

  const FORM_LIST_PAIRS_ = {
    kpFormCard: 'kpViewCard',
    ssFormCard: 'ssViewCard',
    branchFormCard: 'branchViewCard',
    committeeCard: 'committeeViewCard',
    subupFormCard: 'subupListCard',
    plnFormCard: 'plnListCard',
    rpFormCard: 'rpListCard',
    cdFormCard: 'cdListCard',
    pkpFormCard: 'pkpListCard',
    pkdFormCard: 'pkdListCard',
    pkbFormCard: 'pkbListCard',
    pkgFormCard: 'pkgListCard',
    mqFormCard: 'mqListCard',
    siFormCard: 'siListCard'
  };

  function bindFormToggle_(btnId, cardId) {
    document.getElementById(btnId).addEventListener('click', function () {
      const card = document.getElementById(cardId);
      setFormCardOpen_(cardId, btnId, card.style.display !== 'block', true);
    });
  }

  // প্রতিটি পেজের ফরম-টগল জোড়া (বাটন, ফরম) — পেজে ঢুকলে ফরম বন্ধ থাকে, সরাসরি তালিকা/তথ্য দেখায়
  function pageFormToggles_() {
    return {
    'member-form': [['memberFormToggleBtn', 'memberFormCard']],
    'branch': [['branchFormToggleBtn', 'branchFormCard'], ['committeeFormToggleBtn', 'committeeCard']],
    'kormo-parishad': [['kpFormToggleBtn', 'kpFormCard']],
    'shura-sodossho': [['ssFormToggleBtn', 'ssFormCard']],
    'sthanantor-form': [['transferNewToggleBtn', 'transferNewWrap']],
    'upashakha-entry': [['uentryFormToggleBtn', 'uentryFormCard']],
    'sub-upashakha': [['subupFormToggleBtn', 'subupFormCard']],
    'byay-form': [['byFormToggleBtn', 'byFormCard']],
    'prakashona-talika': [['ptFormToggleBtn', 'ptFormCard']],
    'prakashona-kroy': [['pkFormToggleBtn', 'pkFormCard']],
    'prakashona-bikroy': [['pbFormToggleBtn', 'pbFormCard']],
    'prakashona-bili': [['pdFormToggleBtn', 'pdFormCard']],
    'prakashona-batil': [['pcFormToggleBtn', 'pcFormCard']],
    'annanno-income': [['biFormToggleBtn', 'biFormCard']],
    'zakat-ay': [['zaFormToggleBtn', 'zaFormCard']],
    'zakat-byay': [['zbFormToggleBtn', 'zbFormCard']],
    'manobik-sohayota': [['msFormToggleBtn', 'msFormCard']],
    'sticker': [['stkFormToggleBtn', 'stkFormCard']],
    'porikolpona': [['plnFormToggleBtn', 'plnFormCard']],
    'monthly-report': [['rpFormToggleBtn', 'rpFormCard']],
    'election-candidate': [['cdFormToggleBtn', 'cdFormCard']],
    'patrika-price': [['pkpFormToggleBtn', 'pkpFormCard']],
    'patrika-dhajjo': [['pkdFormToggleBtn', 'pkdFormCard']],
    'patrika-bill': [['pkbFormToggleBtn', 'pkbFormCard']],
    'patrika-subscriber': [['pkgFormToggleBtn', 'pkgFormCard']],
    'mosque-mission': [['mqFormToggleBtn', 'mqFormCard']],
    'social-institution': [['siFormToggleBtn', 'siFormCard']]
  };
  }

  function initFormToggles() {
    const map = pageFormToggles_();
    Object.keys(map).forEach(function (page) {
      map[page].forEach(function (pair) {
        if (pair[0] === 'memberFormToggleBtn') return; // সদস্য বাটনের আলাদা আচরণ (bindMemberFormEvents)
        bindFormToggle_(pair[0], pair[1]);
      });
    });
  }

  function closePageForms_(page) {
    (pageFormToggles_()[page] || []).forEach(function (pair) {
      setFormCardOpen_(pair[1], pair[0], false, false);
    });
  }

  // ==================== বায়তুলমাল: সার্চ/রিপোর্ট ডাটা খোলা-বন্ধ ও পেজে ঢুকলে রিসেট ====================
  // লোড/সার্চ বাটন: ডাটা দেখানো থাকলে ক্লিকে বন্ধ করে, না থাকলে লোড করে
  function bindDataToggle_(btnId, isShownFn, hideFn, loadFn, openLabel, closeLabel) {
    const btn = document.getElementById(btnId);
    btn.addEventListener('click', function () {
      if (isShownFn()) {
        hideFn();
        btn.textContent = openLabel;
        return;
      }
      loadFn();
      if (isShownFn()) btn.textContent = closeLabel;
    });
  }

  function isBlockShown_(id) {
    return document.getElementById(id).style.display === 'block';
  }

  function hasContent_(id) {
    return document.getElementById(id).innerHTML.trim() !== '';
  }

  // রিপোর্ট মোড বন্ধ করে ফরমে ফেরা (রিপোর্ট বাটনের লেখা আগের অবস্থায়)
  function closeReportMode_(reportBtnId, reportCardId, formCardId) {
    document.getElementById(reportCardId).style.display = 'none';
    document.getElementById(formCardId).style.display = 'block';
    document.getElementById(reportBtnId).textContent = '📊 রিপোর্ট';
  }

  // যে পেজে ঢুকলে আগের সার্চ করা/লোড করা ডাটা মুছে পরিষ্কার অবস্থায় দেখাবে
  function pageEnterResetters_() {
    return {
      'jonoshokti-income': function () {
        closeReportMode_('jiReportToggleBtn', 'jiReportCard', 'jiFormCard');
        document.getElementById('jiMemberListWrap').style.display = 'none';
        document.getElementById('jiMemberList').innerHTML = '';
        document.getElementById('jiLoadBtn').textContent = '🔍 তালিকা দেখুন';
        document.getElementById('jrepTableWrap').innerHTML = '';
        document.getElementById('jrepLoadBtn').textContent = '🔍 রিপোর্ট দেখুন';
        document.getElementById('jrepIndResultWrap').style.display = 'none';
        document.getElementById('jrepIndSearchResults').innerHTML = '';
        document.getElementById('jrepIndSearchInput').value = '';
      },
      'upashakha-income': function () {
        closeReportMode_('uiReportToggleBtn', 'uiReportCard', 'uiFormCard');
        document.getElementById('uiTableWrap').style.display = 'none';
        document.getElementById('ui-upashakha').value = '';
        _uiSelectedId = '';
        document.getElementById('urepTableWrap').innerHTML = '';
        document.getElementById('urepLoadBtn').textContent = '🔍 রিপোর্ট দেখুন';
        document.getElementById('urepIndResultWrap').style.display = 'none';
        document.getElementById('urepInd-upashakha').value = '';
      },
      'annanno-income': function () { _txnEnter_('bi'); },
      'byay-form': function () { _txnEnter_('by'); },
      'zakat-ay': function () { _txnEnter_('za'); },
      'zakat-byay': function () { _txnEnter_('zb'); },
      'manobik-sohayota': function () { _txnEnter_('ms'); },
      'sticker': function () { if (_stkApi_) { _stkApi_.reset(); _stkApi_.load(); } },
      'monthly-report': function () { rpReset_(); rpLoadList_(); },
      'election-candidate': function () { socReset_('candidate'); socLoad_('candidate'); },
      'patrika-price': function () { pkLoadAll_(function () { pkpReset_(); pkpRenderList_(); }); },
      'patrika-dhajjo': function () { pkLoadAll_(function () { pkdReset_(); pkdRenderList_(); }); },
      'patrika-subscriber': function () { pkLoadAll_(function () { pkgReset_(); pkgRenderList_(); }, true); },
      'patrika-bill': function () { pkLoadAll_(function () { pkbPopulate_(); pkbReset_(); pkbRenderList_(); }); },
      'mosque-mission': function () { socReset_('mosque'); socLoad_('mosque'); },
      'social-institution': function () { socReset_('institution'); socLoad_('institution'); },
      'porikolpona': function () { if (_plnApi_) { _plnApi_.reset(); _plnApi_.load(); } },
      'prakashona-talika': function () { resetPtForm_(); refreshTalika_(); },
      'prakashona-kroy': function () { resetPkForm(); loadPkList(); },
      'prakashona-bikroy': function () { resetPbForm(); loadPbList(); },
      'prakashona-bili': function () { resetPdForm(); loadPdList(); },
      'mashik-ay-byay': function () {
        closeReportMode_('mabReportToggleBtn', 'mabReportCard', 'mabFormCard');
        document.getElementById('mabrepResultWrap').style.display = 'none';
        document.getElementById('mabrepLoadBtn').textContent = '🔍 রিপোর্ট দেখুন';
        resetMabForm();
      }
    };
  }

  // ==================== নেভিগেশন ====================
  function goToPage(targetPage) {
    document.querySelectorAll('.nav-link').forEach(function (l) { l.classList.remove('active'); });
    const activeLink = document.querySelector('.nav-link[data-page="' + targetPage + '"]');
    if (activeLink) activeLink.classList.add('active');

    document.querySelectorAll('.page').forEach(function (p) { p.classList.remove('active'); });
    const targetSection = document.getElementById('page-' + targetPage);
    if (targetSection) targetSection.classList.add('active');

    // পেজে ঢুকলে ফরম বন্ধ রেখে সরাসরি তালিকা দেখানো
    closePageForms_(targetPage);
    if (targetPage === 'member-form') loadMemberList();
    if (targetPage === 'sthanantor-form') loadTransferredList();
    const resetFn = pageEnterResetters_()[targetPage];
    if (resetFn) resetFn();

    // খোলা থাকা সব ড্রপডাউন সাবমেনু বন্ধ করা (হোম/আমাদের সম্পর্কের মতো টপ-লেভেল লিংকে গেলেও)
    document.querySelectorAll('.nav-group-toggle').forEach(function (t) { t.classList.remove('open'); });
    document.querySelectorAll('.nav-submenu').forEach(function (s) { s.classList.remove('open'); });

    // মোবাইলে মেনু বন্ধ করা
    document.getElementById('sideNav').classList.remove('open');
    window.scrollTo(0, 0);
  }

  function initNavigation() {
    const links = document.querySelectorAll('.nav-link');
    links.forEach(function (link) {
      // সাবমেনু খোলা/বন্ধ করার বাটনে (data-page নেই) পেজ বদলানো হবে না — ওটা initSubmenu() সামলায়
      if (!link.getAttribute('data-page')) return;
      link.addEventListener('click', function (e) {
        e.preventDefault();
        goToPage(link.getAttribute('data-page'));
      });
    });
  }

  // ==================== প্রতিটি ফরমে "পেছনে" বাটন ====================
  function initBackButtons() {
    document.querySelectorAll('.page').forEach(function (page) {
      if (page.id === 'page-home') return; // হোম পেজে ব্যাক বাটনের দরকার নেই

      const backBtn = document.createElement('button');
      backBtn.type = 'button';
      backBtn.className = 'btn btn-outline back-btn';
      backBtn.innerHTML = '⬅️ পেছনে যান';
      backBtn.addEventListener('click', function () { goToPage('home'); });

      page.insertBefore(backBtn, page.firstChild);
    });
  }

  function initMenuToggle() {
    document.getElementById('menuToggle').addEventListener('click', function () {
      document.getElementById('sideNav').classList.toggle('open');
    });
  }

  // ==================== হেডার / ফুটার - শাখার তথ্য ====================
  let _mainBranchLevel = '';

  // পুরনো মান-নাম নতুন নামে রূপান্তর ("উপজেলা / থানা" → "উপজেলা", "ওয়ার্ড (পৌরসভা)" → "ওয়ার্ড")
  function normLevel_(l) {
    const v = String(l || '').trim();
    if (v === 'উপজেলা / থানা' || v === 'উপজেলা/থানা' || v === 'থানা') return 'উপজেলা';
    if (v === 'ওয়ার্ড (পৌরসভা)') return 'ওয়ার্ড';
    return v;
  }

  // শাখার মান অনুযায়ী "উপশাখা" মেনুর নাম
  // জেলা → উপজেলা/পৌরসভা | উপজেলা → ইউনিয়ন | পৌরসভা → ওয়ার্ড | ইউনিয়ন → ওয়ার্ড | ওয়ার্ড → অঞ্চল
  const UPASHAKHA_MENU_NAMES_ = { 'জেলা': 'উপজেলা/পৌরসভা', 'উপজেলা': 'ইউনিয়ন', 'পৌরসভা': 'ওয়ার্ড', 'ইউনিয়ন': 'ওয়ার্ড', 'ওয়ার্ড': 'অঞ্চল' };
  // নতুন সাব উপশাখার নাম (উপশাখার নিচের স্তর)
  // জেলা → ইউনিয়ন/ওয়ার্ড | উপজেলা → ওয়ার্ড | পৌরসভা → অঞ্চল | ইউনিয়ন → ইউনিট | ওয়ার্ড → ইউনিট
  const SUB_UPASHAKHA_NAMES_ = { 'জেলা': 'ইউনিয়ন/ওয়ার্ড', 'উপজেলা': 'ওয়ার্ড', 'পৌরসভা': 'অঞ্চল', 'ইউনিয়ন': 'ইউনিট', 'ওয়ার্ড': 'ইউনিট' };

  // নামের সম্বন্ধ পদ: ইউনিয়ন → ইউনিয়নের, উপজেলা/পৌরসভা → উপজেলা/পৌরসভার
  function upGen_(name) {
    return /[া]$/.test(name) ? name + 'র' : name + 'ের';
  }

  // বর্তমান নাম ("উপশাখা" / "ইউনিয়ন" / "ওয়ার্ড" / "ইউনিট")
  let _upName_ = 'উপশাখা';
  let _upObserver_ = null;
  const _upTextMap_ = new WeakMap();   // টেক্সট নোড → { orig, conv }
  const _upAttrMap_ = new WeakMap();   // এলিমেন্ট → { attr: { orig, conv } }
  const UP_ATTRS_ = ['placeholder', 'title', 'aria-label'];

  // "উপশাখা" → নাম, "উপশাখার" → নামের (ইউনিয়নের / ওয়ার্ডের / ইউনিটের)
  function upConv_(str) {
    if (_upName_ === 'উপশাখা' || str == null) return str;
    return String(str).replace(/উপশাখা(র)?/g, function (m, r) { return r ? upGen_(_upName_) : _upName_; });
  }

  function upFixText_(node) {
    const entry = _upTextMap_.get(node);
    // অন্য কোড লেখা বদলে দিলে নতুন লেখাকেই আসল ধরা হয়
    const orig = (entry && node.nodeValue === entry.conv) ? entry.orig : node.nodeValue;
    if (orig.indexOf('উপশাখা') === -1) { if (entry) _upTextMap_.delete(node); return; }
    const conv = upConv_(orig);
    _upTextMap_.set(node, { orig: orig, conv: conv });
    if (node.nodeValue !== conv) node.nodeValue = conv;
  }

  function upFixAttrs_(el) {
    UP_ATTRS_.forEach(function (attr) {
      if (!el.hasAttribute || !el.hasAttribute(attr)) return;
      const cur = el.getAttribute(attr);
      const store = _upAttrMap_.get(el) || {};
      const entry = store[attr];
      const orig = (entry && cur === entry.conv) ? entry.orig : cur;
      if (orig.indexOf('উপশাখা') === -1) { if (entry) delete store[attr]; return; }
      const conv = upConv_(orig);
      store[attr] = { orig: orig, conv: conv };
      _upAttrMap_.set(el, store);
      if (cur !== conv) el.setAttribute(attr, conv);
    });
  }

  function upFixTree_(root) {
    if (!root) return;
    if (root.nodeType === 3) { upFixText_(root); return; }
    if (root.nodeType !== 1) return;
    const skip = { SCRIPT: 1, STYLE: 1, TEXTAREA: 1 };
    if (skip[root.nodeName]) return;
    upFixAttrs_(root);
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT, {
      acceptNode: function (n) {
        if (n.nodeType === 1 && skip[n.nodeName]) return NodeFilter.FILTER_REJECT;
        return NodeFilter.FILTER_ACCEPT;
      }
    });
    const nodes = [];
    let n = walker.nextNode();
    while (n) { nodes.push(n); n = walker.nextNode(); }
    nodes.forEach(function (x) { if (x.nodeType === 3) upFixText_(x); else upFixAttrs_(x); });
  }

  function upObserve_() {
    if (!_upObserver_) {
      _upObserver_ = new MutationObserver(function (records) {
        _upObserver_.disconnect();
        records.forEach(function (r) {
          if (r.type === 'childList') r.addedNodes.forEach(upFixTree_);
          else if (r.type === 'characterData') upFixText_(r.target);
          else if (r.type === 'attributes') upFixAttrs_(r.target);
        });
        _upObserver_.takeRecords();
        upObserve_();
      });
    }
    _upObserver_.observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: UP_ATTRS_ });
  }

  // শাখার মান অনুযায়ী সব জায়গার "উপশাখা" শব্দ (মেনু, ফরমের লেবেল, টেবিলের হেডার, বার্তা, প্রিন্ট) বদলে দেয়
  // ড্যাশবোর্ডের উপশাখা-কার্ড: শাখার মান অনুযায়ী নাম ও সংখ্যা
  // উপজেলা → ইউনিয়ন, পৌরসভা/ইউনিয়ন → ওয়ার্ড, ওয়ার্ড → ইউনিট
  let _homeStats_ = null;
  function updateSubBranchCard_() {
    const name = UPASHAKHA_MENU_NAMES_[normLevel_(_mainBranchLevel)] || 'ওয়ার্ড';
    const label = document.getElementById('stat-wardshakha-label');
    if (label) label.textContent = 'মোট ' + name + ' শাখা';
    if (!_homeStats_) return;
    let count;
    if (name === 'ইউনিয়ন') count = _homeStats_.totalUnionShakha;
    else if (name === 'ইউনিট') count = _homeStats_.totalUnit;
    else if (name === 'অঞ্চল') count = _homeStats_.totalZoneShakha;
    else if (name === 'উপজেলা/পৌরসভা') count = _homeStats_.totalUpazilaPouro;
    else count = _homeStats_.totalWardShakha;
    document.getElementById('stat-wardshakha').textContent = toBnNumber(count || 0);
  }

  function applyUpashakhaMenuName_() {
    _upName_ = UPASHAKHA_MENU_NAMES_[normLevel_(_mainBranchLevel)] || 'উপশাখা';
    updateSubBranchCard_();
    updateSubUnitLabels_();
    if (document.getElementById('upashakha-officer-body')) renderOfficerTable();
    if (_upObserver_) _upObserver_.disconnect();
    upFixTree_(document.body);
    if (_upObserver_) _upObserver_.takeRecords();
    upObserve_();
  }

  // confirm / alert-এর বার্তাতেও একই নাম
  (function () {
    const _confirm = window.confirm.bind(window);
    const _alert = window.alert.bind(window);
    window.confirm = function (m) { return _confirm(upConv_(m)); };
    window.alert = function (m) { return _alert(upConv_(m)); };
  })();

  function loadBranchInfo() {
    google.script.run
      .withSuccessHandler(function (res) {
        if (res.success) {
          const d = res.data;
          d.level = normLevel_(d.level);
          if (d.name) {
            document.getElementById('headerBranchName').textContent = d.name;
          }
          document.getElementById('headerBranchLevel').textContent = d.level ? (d.level + ' শাখা') : 'বাংলাদেশ জামায়াতে ইসলামী';

          _mainBranchName = d.name || '';
          _mainBranchLevel = d.level || '';
          applyUpashakhaMenuName_();
          saveUpCache_();
          applyUpashakhaList_();
          updateUpashakhaZoneVisibility();

          if (d.logoUrl) {
            const logoImg = document.getElementById('headerLogo');
            logoImg.src = d.logoUrl;
            logoImg.style.display = 'block';

            // লোগোকে সার্চ-লিংক (গুগল ড্রাইভ থাম্বনেইল) এর সাথে সরাসরি ফেভিকন হিসেবে সেট করা
            const favicon = document.getElementById('faviconLink');
            const faviconShortcut = document.getElementById('faviconLinkShortcut');
            if (favicon) favicon.href = d.logoUrl;
            if (faviconShortcut) faviconShortcut.href = d.logoUrl;
          }

          document.getElementById('footerAddress').textContent = d.address || 'ঠিকানা শাখা সেটাপ থেকে আসবে';
          document.getElementById('footerPhone').textContent = d.phone ? ('ফোনঃ ' + d.phone) : '—';
          document.getElementById('footerEmail').textContent = d.email ? ('ইমেইলঃ ' + d.email) : '—';

          // ফরম প্রি-ফিল
          document.getElementById('branch-name').value = d.name || '';
          document.getElementById('branch-level').value = d.level || '';
          document.getElementById('branch-address').value = d.address || '';
          document.getElementById('branch-phone').value = d.phone || '';
          document.getElementById('branch-email').value = d.email || '';

          if (d.logoUrl) {
            const lp = document.getElementById('logoPreview');
            lp.src = d.logoUrl; lp.style.display = 'block';
          }
          if (d.symbolUrl) {
            const sp = document.getElementById('symbolPreview');
            sp.src = d.symbolUrl; sp.style.display = 'block';
          }

          window._currentLogoUrl = d.logoUrl || '';
          window._currentSymbolUrl = d.symbolUrl || '';
          _branchViewData = d;
          renderBranchView_();

          // (অঞ্চল তথ্য অংশ বাদ — পুরনো ডাটা সংরক্ষিত রাখার জন্য শুধু মেমোরিতে রাখা হয়)
          _mainZoneRows = (d.zones && d.zones.length) ? d.zones : [];
          populateMemberZoneSelect();

        }
      })
      .withFailureHandler(function (err) {
        console.error(err);
      })
      .getBranchInfo();
  }

  function updateUpashakhaZoneVisibility() {
    const section = document.getElementById('upashakhaZoneSection');
    if (!section) return;
    const showZones = (normLevel_(_mainBranchLevel) === 'উপজেলা' || _mainBranchLevel === 'পৌরসভা');
    section.style.display = showZones ? 'block' : 'none';
  }

  function populateMemberZoneSelect() {
    const select = document.getElementById('member-zone');
    if (!select) return;
    const currentValue = select.value;
    select.innerHTML = '<option value="">প্রযোজ্য নয়</option>';
    if (_mainBranchName) {
      const mainOpt = document.createElement('option');
      mainOpt.value = _mainBranchName;
      mainOpt.textContent = _mainBranchName + ' (মূল শাখা)';
      select.appendChild(mainOpt);
    }
    _mainZoneRows.forEach(function (z) {
      if (!z.name) return;
      const opt = document.createElement('option');
      opt.value = z.name;
      opt.textContent = z.name;
      select.appendChild(opt);
    });
    if (currentValue) select.value = currentValue;
  }

  // ==================== হোম ড্যাশবোর্ড ====================
  function loadDashboardStats() {
    const loadingEl = document.getElementById('homeLoading');
    loadingEl.style.display = 'block';

    google.script.run
      .withSuccessHandler(function (res) {
        loadingEl.style.display = 'none';
        if (res.success) {
          const d = res.data;
          document.getElementById('stat-jonoshokti').textContent = toBnNumber(d.totalJonoshokti);
          document.getElementById('stat-rukon').textContent = toBnNumber(d.totalRukon);
          document.getElementById('stat-agroshor').textContent = toBnNumber(d.totalAgroshorKormi);
          document.getElementById('stat-kormi').textContent = toBnNumber(d.totalKormi);
          document.getElementById('stat-sohojogi').textContent = toBnNumber(d.totalSohojogi);
          document.getElementById('stat-sudhi').textContent = toBnNumber(d.totalSudhi || 0);
          _homeStats_ = d;
          updateSubBranchCard_();
          document.getElementById('stat-unit').textContent = toBnNumber(d.totalUnit);
          document.getElementById('stat-boi').textContent = toBnNumber(d.totalBoi);
          loadHomePlan_('');
        } else {
          showToast('পরিসংখ্যান লোড করতে সমস্যা হয়েছে', 'error');
        }
      })
      .withFailureHandler(function (err) {
        loadingEl.style.display = 'none';
        showToast('পরিসংখ্যান লোড করতে সমস্যা হয়েছে: ' + err.message, 'error');
      })
      .getDashboardStats();
  }

  // ইংরেজি সংখ্যাকে বাংলা সংখ্যায় রূপান্তর
  function toBnNumber(num) {
    const bnDigits = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];
    return String(num).replace(/[0-9]/g, function (d) { return bnDigits[d]; });
  }

  // বাংলা সংখ্যাকে ইংরেজি সংখ্যায় রূপান্তর (ইনপুট বক্সে বাংলা/ইংরেজি উভয় সংখ্যা যাতে কাজ করে)
  function toEnglishDigits(str) {
    if (str === null || str === undefined) return str;
    const bnDigits = '০১২৩৪৫৬৭৮৯';
    return String(str).replace(/[০-৯]/g, function (d) { return String(bnDigits.indexOf(d)); });
  }

  // সংখ্যা ইনপুট নিরাপদে parse করে (বাংলা/ইংরেজি উভয় সংখ্যা সাপোর্ট করে)
  function parseNum(str) {
    return parseFloat(toEnglishDigits(str)) || 0;
  }

  // ==================== আমাদের সম্পর্কে ====================
  function loadAboutUs() {
    google.script.run
      .withSuccessHandler(function (res) {
        if (res.success) {
          const d = res.data;
          document.getElementById('view-foundingDate').textContent = d.foundingDate || 'তথ্য যুক্ত করা হয়নি';
          document.getElementById('view-purpose').textContent = d.purpose || 'তথ্য যুক্ত করা হয়নি';
          document.getElementById('view-history').textContent = d.history || 'তথ্য যুক্ত করা হয়নি';

          document.getElementById('input-foundingDate').value = d.foundingDate || '';
          document.getElementById('input-purpose').value = d.purpose || '';
          document.getElementById('input-history').value = d.history || '';
        }
      })
      .withFailureHandler(function (err) {
        showToast('তথ্য লোড করতে সমস্যা হয়েছে', 'error');
      })
      .getAboutUs();
  }

  function bindAboutUsEvents() {
    document.getElementById('aboutEditBtn').addEventListener('click', function () {
      document.getElementById('aboutViewMode').style.display = 'none';
      document.getElementById('aboutEditMode').style.display = 'block';
    });

    document.getElementById('aboutCancelBtn').addEventListener('click', function () {
      document.getElementById('aboutEditMode').style.display = 'none';
      document.getElementById('aboutViewMode').style.display = 'block';
    });

    document.getElementById('aboutPrintBtn').addEventListener('click', function () {
      document.getElementById('aprint-orgName').textContent = document.getElementById('headerBranchName').textContent;
      document.getElementById('aprint-foundingDate').textContent = document.getElementById('view-foundingDate').textContent || '—';
      document.getElementById('aprint-purpose').textContent = document.getElementById('view-purpose').textContent || '—';
      document.getElementById('aprint-history').textContent = document.getElementById('view-history').textContent || '—';
      printViaWindow('aboutPrintTemplate');
    });

    document.getElementById('aboutSaveBtn').addEventListener('click', function () {
      const formData = {
        foundingDate: document.getElementById('input-foundingDate').value,
        purpose: document.getElementById('input-purpose').value,
        history: document.getElementById('input-history').value
      };

      const btn = document.getElementById('aboutSaveBtn');
      btn.disabled = true;
      btn.textContent = 'সংরক্ষণ হচ্ছে...';

      google.script.run
        .withSuccessHandler(function (res) {
          btn.disabled = false;
          btn.textContent = '💾 সংরক্ষণ করুন';
          if (res.success) {
            showToast(res.message, 'success');
            loadAboutUs();
            document.getElementById('aboutEditMode').style.display = 'none';
            document.getElementById('aboutViewMode').style.display = 'block';
          } else {
            showToast('সংরক্ষণ করতে সমস্যা হয়েছে: ' + res.error, 'error');
          }
        })
        .withFailureHandler(function (err) {
          btn.disabled = false;
          btn.textContent = '💾 সংরক্ষণ করুন';
          showToast('সংরক্ষণ করতে সমস্যা হয়েছে: ' + err.message, 'error');
        })
        .saveAboutUs(formData);
    });
  }

  // ==================== শাখা সেটাপ ====================

  // ==================== শাখা সেটাপ পেজের তথ্য প্রদর্শন (শাখা / কমিটি) ====================
  let _branchViewData = null;
  let _committeeSaved = [];

  function attrEsc_(s) {
    return escapeHtml(s).replace(/"/g, '&quot;');
  }

  function renderBranchView_(levelOverride) {
    const el = document.getElementById('branchViewBody');
    const base = _branchViewData || {};
    // ফরমে মান বদলালে কার্ডেও সেই মান দেখানো হয় (সংরক্ষণের আগেই)
    const d = (levelOverride === undefined) ? base : Object.assign({}, base, { level: levelOverride });
    if (!(d.name || d.level || d.address || d.phone || d.email || d.logoUrl || d.symbolUrl)) {
      el.innerHTML = '<div class="no-result">এখনো শাখার তথ্য দেওয়া হয়নি</div>';
      return;
    }
    function row(label, val) {
      return '<tr><td class="info-label">' + label + '</td><td>' + val + '</td></tr>';
    }
    function img(url) {
      return url ? '<img class="info-img" src="' + attrEsc_(url) + '" alt="">' : '—';
    }
    el.innerHTML = '<table class="info-table"><tbody>' +
      row('শাখার নাম', escapeHtml(d.name || '—')) +
      row('মান', escapeHtml(d.level || '—')) +
      row('ঠিকানা', escapeHtml(d.address || '—')) +
      row('ফোন নম্বর', escapeHtml(d.phone || '—')) +
      row('ইমেইল', escapeHtml(d.email || '—')) +
      row('লোগো', img(d.logoUrl)) +
      row('প্রতীক', img(d.symbolUrl)) +
      '</tbody></table>';
  }

  function renderCommitteeView_() {
    const el = document.getElementById('committeeViewBody');
    const rows = (_committeeSaved || []).filter(function (r) { return r.name; });
    if (!rows.length) {
      el.innerHTML = '<div class="no-result">এখনো কমিটির তথ্য দেওয়া হয়নি</div>';
      return;
    }
    let html = '<div class="list-scroll"><table class="dhajjo-table"><thead><tr><th>ক্রম</th><th>পদবি</th><th>নাম</th><th>মোবাইল নং</th></tr></thead><tbody>';
    rows.forEach(function (r, idx) {
      html += '<tr><td>' + toBnNumber(idx + 1) + '</td><td>' + escapeHtml(r.position || '—') + '</td><td>' + escapeHtml(r.name) + '</td><td>' + escapeHtml(r.mobile || '—') + '</td></tr>';
    });
    el.innerHTML = html + '</tbody></table></div>';
  }

  function bindBranchListActions_() {
    // ---- শাখার মান বদলালে মেনুর নাম, লেবেল ও কার্ড সঙ্গে সঙ্গে বদলাবে ----
    document.getElementById('branch-level').addEventListener('change', function () {
      _mainBranchLevel = this.value;
      applyUpashakhaMenuName_();
      updateUpashakhaZoneVisibility();
      renderBranchView_(this.value);
    });

    // ---- শাখা তথ্য ----
    document.getElementById('bvEditBtn').addEventListener('click', function () {
      const d = _branchViewData || {};
      document.getElementById('branch-name').value = d.name || '';
      document.getElementById('branch-level').value = d.level || '';
      document.getElementById('branch-address').value = d.address || '';
      document.getElementById('branch-phone').value = d.phone || '';
      document.getElementById('branch-email').value = d.email || '';
      setFormCardOpen_('branchFormCard', 'branchFormToggleBtn', true, true);
    });
    document.getElementById('bvPrintBtn').addEventListener('click', function () {
      const d = _branchViewData;
      if (!d || !(d.name || d.level || d.address || d.phone || d.email)) { showToast('প্রিন্ট করার মতো কোনো তথ্য নেই', 'error'); return; }
      printOfficialList_('শাখা তথ্য', '', ['বিষয়', 'তথ্য'], [
        ['শাখার নাম', d.name || '—'], ['মান', d.level || '—'], ['ঠিকানা', d.address || '—'],
        ['ফোন নম্বর', d.phone || '—'], ['ইমেইল', d.email || '—']
      ], '');
    });
    document.getElementById('bvDeleteBtn').addEventListener('click', function () {
      const d = _branchViewData;
      if (!d || !(d.name || d.level || d.address || d.phone || d.email || d.logoUrl || d.symbolUrl)) { showToast('মুছে ফেলার মতো কোনো তথ্য নেই', 'error'); return; }
      if (!confirm('আপনি কি নিশ্চিত শাখার তথ্য মুছে ফেলতে চান? এটি আর ফিরিয়ে আনা যাবে না।')) return;
      const formData = { name: '', level: '', address: '', phone: '', email: '', logoUrl: '', symbolUrl: '', zones: (_mainZoneRows || []).filter(function (z) { return z.name; }) };
      google.script.run
        .withSuccessHandler(function (res) {
          if (res.success) {
            showToast('শাখার তথ্য মুছে ফেলা হয়েছে', 'success');
            ['logoPreview', 'symbolPreview'].forEach(function (id) { const p = document.getElementById(id); p.src = ''; p.style.display = 'none'; });
            document.getElementById('branch-logo-file').value = '';
            document.getElementById('branch-symbol-file').value = '';
            _branchViewData = { name: '', level: '', address: '', phone: '', email: '', logoUrl: '', symbolUrl: '', zones: formData.zones };
            window._currentLogoUrl = ''; window._currentSymbolUrl = '';
            document.getElementById('branch-name').value = '';
            document.getElementById('branch-level').value = '';
            document.getElementById('branch-address').value = '';
            document.getElementById('branch-phone').value = '';
            document.getElementById('branch-email').value = '';
            renderBranchView_();
            loadBranchInfo();
          } else { showToast('মুছতে সমস্যা হয়েছে: ' + res.error, 'error'); }
        })
        .withFailureHandler(function (err) { showToast('মুছতে সমস্যা হয়েছে: ' + err.message, 'error'); })
        .saveBranchSetup(formData);
    });

    // ---- কমিটি তথ্য ----
    document.getElementById('cvEditBtn').addEventListener('click', function () {
      buildCommitteeRowsFromSaved_(_committeeSaved);
      renderCommitteeTable();
      setFormCardOpen_('committeeCard', 'committeeFormToggleBtn', true, true);
    });
    document.getElementById('cvPrintBtn').addEventListener('click', function () {
      const rows = (_committeeSaved || []).filter(function (r) { return r.name; });
      if (!rows.length) { showToast('প্রিন্ট করার মতো কোনো তথ্য নেই', 'error'); return; }
      printCommitteeForm(rows);
    });
    document.getElementById('cvDeleteBtn').addEventListener('click', function () {
      if (!(_committeeSaved || []).filter(function (r) { return r.name; }).length) { showToast('মুছে ফেলার মতো কোনো তথ্য নেই', 'error'); return; }
      if (!confirm('আপনি কি নিশ্চিত কমিটির পুরো তালিকা মুছে ফেলতে চান? এটি আর ফিরিয়ে আনা যাবে না।')) return;
      google.script.run
        .withSuccessHandler(function (res) {
          if (res.success) {
            showToast('কমিটির তথ্য মুছে ফেলা হয়েছে', 'success');
            _committeeSaved = [];
            buildCommitteeRowsFromSaved_([]);
            renderCommitteeTable();
            renderCommitteeView_();
          } else { showToast('মুছতে সমস্যা হয়েছে: ' + res.error, 'error'); }
        })
        .withFailureHandler(function (err) { showToast('মুছতে সমস্যা হয়েছে: ' + err.message, 'error'); })
        .saveCommittee([]);
    });
  }

  function bindBranchSetupEvents() {
    bindBranchListActions_();
    document.getElementById('branch-logo-file').addEventListener('change', function (e) {
      handleImagePreview(e.target, 'logoPreview');
    });

    document.getElementById('branch-symbol-file').addEventListener('change', function (e) {
      handleImagePreview(e.target, 'symbolPreview');
    });

    document.getElementById('branchSaveBtn').addEventListener('click', saveBranchSetupForm);
  }

  function handleImagePreview(fileInput, previewId) {
    const file = fileInput.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = function (e) {
      const preview = document.getElementById(previewId);
      preview.src = e.target.result;
      preview.style.display = 'block';
    };
    reader.readAsDataURL(file);
  }

  function saveBranchSetupForm() {
    const btn = document.getElementById('branchSaveBtn');
    btn.disabled = true;
    btn.textContent = 'সংরক্ষণ হচ্ছে...';

    const baseData = {
      name: document.getElementById('branch-name').value,
      level: document.getElementById('branch-level').value,
      address: document.getElementById('branch-address').value,
      phone: document.getElementById('branch-phone').value,
      email: document.getElementById('branch-email').value,
      logoUrl: window._currentLogoUrl || '',
      symbolUrl: window._currentSymbolUrl || ''
    };

    const logoFile = document.getElementById('branch-logo-file').files[0];
    const symbolFile = document.getElementById('branch-symbol-file').files[0];

    const uploads = [];
    if (logoFile) uploads.push({ type: 'logo', file: logoFile });
    if (symbolFile) uploads.push({ type: 'symbol', file: symbolFile });

    if (uploads.length === 0) {
      finalizeBranchSave(baseData, btn);
      return;
    }

    let completed = 0;
    uploads.forEach(function (item) {
      const reader = new FileReader();
      reader.onload = function (e) {
        google.script.run
          .withSuccessHandler(function (res) {
            if (res.success) {
              if (item.type === 'logo') baseData.logoUrl = res.url;
              if (item.type === 'symbol') baseData.symbolUrl = res.url;
            } else {
              showToast('ছবি আপলোডে সমস্যা: ' + res.error, 'error');
            }
            completed++;
            if (completed === uploads.length) {
              finalizeBranchSave(baseData, btn);
            }
          })
          .withFailureHandler(function (err) {
            showToast('ছবি আপলোডে সমস্যা: ' + err.message, 'error');
            completed++;
            if (completed === uploads.length) {
              finalizeBranchSave(baseData, btn);
            }
          })
          .uploadImage(e.target.result, item.type);
      };
      reader.readAsDataURL(item.file);
    });
  }

  function finalizeBranchSave(formData, btn) {
    google.script.run
      .withSuccessHandler(function (res) {
        btn.disabled = false;
        btn.textContent = '💾 সংরক্ষণ করুন';
        if (res.success) {
          showToast(res.message, 'success');
          setFormCardOpen_('branchFormCard', 'branchFormToggleBtn', false, false);
          loadBranchInfo();
        } else {
          showToast('সংরক্ষণ করতে সমস্যা হয়েছে: ' + res.error, 'error');
        }
      })
      .withFailureHandler(function (err) {
        btn.disabled = false;
        btn.textContent = '💾 সংরক্ষণ করুন';
        showToast('সংরক্ষণ করতে সমস্যা হয়েছে: ' + err.message, 'error');
      })
      .saveBranchSetup(formData);
  }

  // ==================== জনশক্তি: সদস্য ফরম ====================
  function bindMemberFormEvents() {
    // "➕ নতুন সদস্য" বাটন: বন্ধ থাকলে খালি ফরম খোলে, খোলা থাকলে ফরম বন্ধ করে
    document.getElementById('memberFormToggleBtn').addEventListener('click', function () {
      const card = document.getElementById('memberFormCard');
      if (card.style.display === 'block') {
        setFormCardOpen_('memberFormCard', 'memberFormToggleBtn', false, false);
      } else {
        clearMemberForm();
        setFormCardOpen_('memberFormCard', 'memberFormToggleBtn', true, true);
      }
    });

    // সকল সদস্য তালিকার সার্চ আইকন (ক্লিকে দেখায়, আবার ক্লিকে বন্ধ হয়) ও লাইভ সার্চ
    document.getElementById('memberListSearchBtn').addEventListener('click', function () {
      const box = document.getElementById('memberListSearchBox');
      const input = document.getElementById('memberListSearchInput');
      const willOpen = box.style.display !== 'block';
      box.style.display = willOpen ? 'block' : 'none';
      this.classList.toggle('is-open', willOpen);
      if (willOpen) { input.focus(); } else { input.value = ''; renderMemberList(); }
    });
    document.getElementById('memberListSearchInput').addEventListener('input', renderMemberList);
    document.getElementById('memberClearBtn').addEventListener('click', clearMemberForm);
    document.getElementById('memberSaveBtn').addEventListener('click', saveMemberForm);
    document.getElementById('memberEditBtn').addEventListener('click', enableMemberEdit);
    document.getElementById('memberDeleteBtn').addEventListener('click', deleteMemberForm);
    document.getElementById('memberPrintBtn').addEventListener('click', printMemberForm);
  }


  // ==================== সকল সদস্য তালিকা ====================
  let _memberAll = [];

  function loadMemberList() {
    const wrap = document.getElementById('memberListWrap');
    wrap.innerHTML = '<div class="no-result">লোড হচ্ছে...</div>';
    google.script.run
      .withSuccessHandler(function (res) {
        if (!res.success) { wrap.innerHTML = '<div class="no-result">তালিকা লোড করতে সমস্যা হয়েছে</div>'; return; }
        _memberAll = res.data || [];
        renderMemberList();
      })
      .withFailureHandler(function (err) {
        wrap.innerHTML = '<div class="no-result">তালিকা লোড করতে সমস্যা হয়েছে: ' + escapeHtml(err.message) + '</div>';
      })
      .getAllMembers();
  }

  function renderMemberList() {
    const wrap = document.getElementById('memberListWrap');
    const countEl = document.getElementById('memberListCount');
    if (!_memberAll.length) {
      wrap.innerHTML = '<div class="no-result">এখনো কোনো সদস্য যোগ করা হয়নি</div>';
      countEl.textContent = '';
      return;
    }
    const q = (document.getElementById('memberListSearchInput').value || '').trim().toLowerCase();
    const shown = [];
    _memberAll.forEach(function (m, idx) {
      if (!q || String(m.name || '').toLowerCase().indexOf(q) !== -1 || String(m.mobile || '').toLowerCase().indexOf(q) !== -1) {
        shown.push({ m: m, idx: idx });
      }
    });
    countEl.textContent = q
      ? '(' + toBnNumber(shown.length) + ' জন / মোট ' + toBnNumber(_memberAll.length) + ' জন)'
      : '(মোট ' + toBnNumber(_memberAll.length) + ' জন)';
    if (!shown.length) {
      wrap.innerHTML = '<div class="no-result">কোনো সদস্য পাওয়া যায়নি</div>';
      return;
    }
    let html = '<div class="list-scroll compact"><table class="dhajjo-table"><thead><tr>' +
      '<th>ক্রম</th><th>নাম</th><th>মোবাইল</th><th>শাখা</th><th>মান</th><th>অঞ্চল</th><th>সদস্য হওয়ার তারিখ</th><th>পেশা</th><th>ঠিকানা</th><th></th>' +
      '</tr></thead><tbody>';
    shown.forEach(function (it, n) {
      const m = it.m;
      html += '<tr>' +
        '<td>' + toBnNumber(n + 1) + '</td>' +
        '<td>' + escapeHtml(m.name) + '</td>' +
        '<td>' + escapeHtml(m.mobile || '—') + '</td>' +
        '<td>' + escapeHtml(m.branch || '—') + '</td>' +
        '<td>' + escapeHtml(m.maan || '—') + '</td>' +
        '<td>' + escapeHtml(m.zone || '—') + '</td>' +
        '<td>' + escapeHtml(m.joinDate || '—') + '</td>' +
        '<td>' + escapeHtml(m.profession || '—') + '</td>' +
        '<td class="col-wrap">' + escapeHtml(m.address || '—') + '</td>' +
        '<td><button type="button" class="btn btn-outline btn-sm" data-idx="' + it.idx + '">👁️ দেখুন</button></td>' +
        '</tr>';
    });
    html += '</tbody></table></div>';
    wrap.innerHTML = html;
    wrap.querySelectorAll('button[data-idx]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const m = _memberAll[parseInt(btn.getAttribute('data-idx'), 10)];
        if (!m) return;
        fillMemberForm(m);
        setFormCardOpen_('memberFormCard', 'memberFormToggleBtn', true, true);
      });
    });
  }

  function escapeHtml(str) {
    const div = document.createElement('div');
    div.textContent = str || '';
    return div.innerHTML;
  }

  function fillMemberForm(m) {
    document.getElementById('member-id').value = m.id;
    document.getElementById('member-name').value = m.name || '';
    document.getElementById('member-mobile').value = m.mobile || '';
    ensureAndSetBranchValue(m.branch || '');
    document.getElementById('member-maan').value = m.maan || '';
    document.getElementById('member-joinDate').value = toInputDate(m.joinDate);
    document.getElementById('member-profession').value = m.profession || '';
    document.getElementById('member-gender').value = m.gender === 'মহিলা' ? 'মহিলা' : 'পুরুষ';
    document.getElementById('member-address').value = m.address || '';
    document.getElementById('member-zone').value = m.zone || '';

    setMemberFormMode('view');
  }

  function toInputDate(dateStr) {
    // "dd/MM/yyyy" থেকে "yyyy-MM-dd" ফরম্যাটে রূপান্তর (date input এর জন্য)
    if (!dateStr) return '';
    const parts = String(dateStr).split('/');
    if (parts.length === 3) {
      return parts[2] + '-' + parts[1] + '-' + parts[0];
    }
    return dateStr;
  }

  function setMemberFormMode(mode) {
    const isNew = mode === 'new';
    const inputs = document.querySelectorAll('#memberForm input, #memberForm select, #memberForm textarea');
    inputs.forEach(function (el) { el.disabled = !isNew; });

    document.getElementById('memberSaveBtn').style.display = isNew ? 'inline-block' : 'none';
    document.getElementById('memberEditBtn').style.display = isNew ? 'none' : 'inline-block';
    document.getElementById('memberDeleteBtn').style.display = isNew ? 'none' : 'inline-block';
    document.getElementById('memberPrintActionWrap').style.display = isNew ? 'none' : 'block';
  }

  function enableMemberEdit() {
    const inputs = document.querySelectorAll('#memberForm input, #memberForm select, #memberForm textarea');
    inputs.forEach(function (el) { el.disabled = false; });
    document.getElementById('memberSaveBtn').style.display = 'inline-block';
    document.getElementById('memberEditBtn').style.display = 'none';
  }

  function clearMemberForm() {
    document.getElementById('memberForm').reset();
    document.getElementById('member-id').value = '';
    setMemberFormMode('new');
  }

  function saveMemberForm() {
    const formData = {
      id: document.getElementById('member-id').value,
      name: document.getElementById('member-name').value,
      mobile: document.getElementById('member-mobile').value,
      branch: document.getElementById('member-branch').value,
      maan: document.getElementById('member-maan').value,
      joinDate: formatDateForSheet(document.getElementById('member-joinDate').value),
      profession: document.getElementById('member-profession').value,
      gender: document.getElementById('member-gender').value,
      address: document.getElementById('member-address').value,
      zone: document.getElementById('member-zone').value
    };

    if (!formData.name) {
      showToast('অনুগ্রহ করে নাম লিখুন', 'error');
      return;
    }

    const btn = document.getElementById('memberSaveBtn');
    btn.disabled = true;
    btn.textContent = 'সংরক্ষণ হচ্ছে...';

    google.script.run
      .withSuccessHandler(function (res) {
        btn.disabled = false;
        btn.textContent = '💾 সংরক্ষণ';
        if (res.success) {
          showToast(res.message, 'success');
          document.getElementById('member-id').value = res.id;
          setMemberFormMode('view');
          loadDashboardStats();
          loadMemberList();
        } else {
          showToast('সংরক্ষণ করতে সমস্যা হয়েছে: ' + res.error, 'error');
        }
      })
      .withFailureHandler(function (err) {
        btn.disabled = false;
        btn.textContent = '💾 সংরক্ষণ';
        showToast('সংরক্ষণ করতে সমস্যা হয়েছে: ' + err.message, 'error');
      })
      .saveMember(formData);
  }

  function formatDateForSheet(inputDate) {
    // "yyyy-MM-dd" থেকে "dd/MM/yyyy" ফরম্যাটে রূপান্তর
    if (!inputDate) return '';
    const parts = inputDate.split('-');
    if (parts.length === 3) {
      return parts[2] + '/' + parts[1] + '/' + parts[0];
    }
    return inputDate;
  }

  function deleteMemberForm() {
    const id = document.getElementById('member-id').value;
    if (!id) return;
    if (!confirm('আপনি কি নিশ্চিত এই সদস্যকে মুছে ফেলতে চান?')) return;

    const btn = document.getElementById('memberDeleteBtn');
    btn.disabled = true;
    btn.textContent = 'মুছে ফেলা হচ্ছে...';

    google.script.run
      .withSuccessHandler(function (res) {
        btn.disabled = false;
        btn.textContent = '🗑️ ডিলেট';
        if (res.success) {
          showToast(res.message, 'success');
          clearMemberForm();
          setFormCardOpen_('memberFormCard', 'memberFormToggleBtn', false, false);
          loadDashboardStats();
          loadMemberList();
        } else {
          showToast('মুছতে সমস্যা হয়েছে: ' + res.error, 'error');
        }
      })
      .withFailureHandler(function (err) {
        btn.disabled = false;
        btn.textContent = '🗑️ ডিলেট';
        showToast('মুছতে সমস্যা হয়েছে: ' + err.message, 'error');
      })
      .deleteMember(id);
  }

  function printMemberForm() {
    document.getElementById('print-orgName').textContent = document.getElementById('headerBranchName').textContent;
    document.getElementById('print-name').textContent = document.getElementById('member-name').value || '—';
    document.getElementById('print-mobile').textContent = document.getElementById('member-mobile').value || '—';
    document.getElementById('print-branch').textContent = document.getElementById('member-branch').value || '—';
    document.getElementById('print-maan').textContent = document.getElementById('member-maan').value || '—';
    document.getElementById('print-joinDate').textContent = document.getElementById('member-joinDate').value || '—';
    document.getElementById('print-profession').textContent = document.getElementById('member-profession').value || '—';
    document.getElementById('print-address').textContent = document.getElementById('member-address').value || '—';

    printViaWindow('memberPrintTemplate');
  }

  // ==================== জনশক্তি: স্থানান্তর ফরম ====================
  let _transferSelectedMember = null;

  function bindSthanantorEvents() {
    document.getElementById('transferSearchBtn').addEventListener('click', doTransferSearch);
    document.getElementById('transferSearchInput').addEventListener('keypress', function (e) {
      if (e.key === 'Enter') { e.preventDefault(); doTransferSearch(); }
    });
    document.getElementById('sthanantorSaveBtn').addEventListener('click', saveSthanantorForm);
    document.getElementById('sthanantorResetBtn').addEventListener('click', resetTransferForm);
    document.getElementById('sthanantorPrintBtn').addEventListener('click', printTransferForm);
  }

  function resetTransferForm() {
    _transferSelectedMember = null;
    document.getElementById('transferSearchInput').value = '';
    document.getElementById('transferSearchResults').innerHTML = '';
    document.getElementById('transferSelectedCard').style.display = 'none';
    document.getElementById('transferHistoryCard').style.display = 'none';
    document.getElementById('sthanantorForm').reset();
  }

  function printTransferForm() {
    document.getElementById('tprint-name').textContent = document.getElementById('t-view-name').textContent;
    document.getElementById('tprint-mobile').textContent = document.getElementById('t-view-mobile').textContent;
    document.getElementById('tprint-fromBranch').textContent = document.getElementById('t-view-branch').textContent;
    document.getElementById('tprint-toBranch').textContent = document.getElementById('sthanantor-toBranch').value || '—';
    document.getElementById('tprint-toBranchAddress').textContent = document.getElementById('sthanantor-toBranchAddress').value || '—';
    document.getElementById('tprint-date').textContent = document.getElementById('sthanantor-date').value || '—';

    printViaWindow('transferPrintTemplate');
  }

  function doTransferSearch() {
    const query = document.getElementById('transferSearchInput').value.trim();
    const resultsBox = document.getElementById('transferSearchResults');
    if (!query) {
      resultsBox.innerHTML = '<div class="no-result">নাম লিখে সার্চ করুন</div>';
      return;
    }
    resultsBox.innerHTML = '<div class="no-result">খোঁজা হচ্ছে...</div>';

    google.script.run
      .withSuccessHandler(function (res) {
        if (res.success) {
          renderGenericSearchResults(res.data, resultsBox, selectTransferMember);
        } else {
          resultsBox.innerHTML = '<div class="no-result">সার্চে সমস্যা হয়েছে</div>';
        }
      })
      .withFailureHandler(function (err) {
        resultsBox.innerHTML = '<div class="no-result">সার্চে সমস্যা হয়েছে: ' + err.message + '</div>';
      })
      .searchMembersByName(query);
  }

  function renderGenericSearchResults(members, resultsBox, onSelect) {
    if (!members.length) {
      resultsBox.innerHTML = '<div class="no-result">কোনো সদস্য পাওয়া যায়নি</div>';
      return;
    }
    resultsBox.innerHTML = '';
    members.forEach(function (m) {
      const item = document.createElement('div');
      item.className = 'search-result-item';
      item.innerHTML =
        '<div><div class="search-result-name">' + escapeHtml(m.name) + (m.maan ? '<span class="maan-badge">' + escapeHtml(m.maan) + '</span>' : '') + '</div>' +
        '<div class="search-result-meta">' + escapeHtml(m.branch || '') + ' • ' + escapeHtml(m.mobile || '') + '</div></div>' +
        '<div>▶</div>';
      item.addEventListener('click', function () { onSelect(m); });
      resultsBox.appendChild(item);
    });
  }

  function selectTransferMember(m) {
    _transferSelectedMember = m;
    document.getElementById('t-view-name').textContent = m.name || '—';
    document.getElementById('t-view-mobile').textContent = m.mobile || '—';
    document.getElementById('t-view-branch').textContent = m.branch || '—';
    document.getElementById('t-view-maan').textContent = m.maan || '—';
    document.getElementById('t-view-zone').textContent = m.zone || '—';
    document.getElementById('sthanantor-memberId').value = m.id;
    document.getElementById('transferSelectedCard').style.display = 'block';
    document.getElementById('sthanantorForm').reset();
    document.getElementById('sthanantor-memberId').value = m.id;
    document.getElementById('transferSearchResults').innerHTML = '';

    // ফরম আনলক করা (আগের কোনো স্থানান্তরের পর লক থাকলে)
    const inputs = document.querySelectorAll('#sthanantorForm input, #sthanantorForm textarea');
    inputs.forEach(function (el) { el.disabled = false; });
    const saveBtn = document.getElementById('sthanantorSaveBtn');
    saveBtn.style.display = 'inline-block';
    saveBtn.textContent = '💾 সংরক্ষণ';

    document.getElementById('transferHistoryCard').style.display = 'block';
    loadSthanantorList(m.id);
  }

  function saveSthanantorForm() {
    if (!_transferSelectedMember) {
      showToast('অনুগ্রহ করে প্রথমে সদস্য সার্চ করে নির্বাচন করুন', 'error');
      return;
    }
    const formData = {
      memberId: _transferSelectedMember.id,
      memberName: _transferSelectedMember.name,
      mobile: _transferSelectedMember.mobile,
      fromBranch: _transferSelectedMember.branch,
      fromMaan: _transferSelectedMember.maan,
      fromZone: _transferSelectedMember.zone,
      toBranch: document.getElementById('sthanantor-toBranch').value,
      toBranchAddress: document.getElementById('sthanantor-toBranchAddress').value,
      transferDate: formatDateForSheet(document.getElementById('sthanantor-date').value)
    };
    if (!formData.toBranch) {
      showToast('অনুগ্রহ করে নতুন শাখার নাম লিখুন', 'error');
      return;
    }
    if (!confirm('নিশ্চিত করুন: "' + formData.memberName + '" কে "' + formData.toBranch + '" শাখায় স্থানান্তর করা হবে এবং জনশক্তি তালিকা থেকে মুছে ফেলা হবে। এগিয়ে যাবেন?')) {
      return;
    }
    const btn = document.getElementById('sthanantorSaveBtn');
    btn.disabled = true;
    btn.textContent = 'সংরক্ষণ হচ্ছে...';
    google.script.run
      .withSuccessHandler(function (res) {
        btn.disabled = false;
        btn.textContent = '💾 সংরক্ষণ';
        if (res.success) {
          showToast(res.message, 'success');
          loadTransferredList();
          loadSthanantorList(_transferSelectedMember.id);
          // সদস্য এখন জনশক্তি শীট থেকে মুছে গেছে, তাই ফরম লক করা হচ্ছে
          lockTransferForm();
        } else {
          showToast('সমস্যা হয়েছে: ' + res.error, 'error');
        }
      })
      .withFailureHandler(function (err) {
        btn.disabled = false;
        btn.textContent = '💾 সংরক্ষণ';
        showToast('সমস্যা হয়েছে: ' + err.message, 'error');
      })
      .saveSthanantor(formData);
  }

  function lockTransferForm() {
    const inputs = document.querySelectorAll('#sthanantorForm input, #sthanantorForm textarea');
    inputs.forEach(function (el) { el.disabled = true; });
    document.getElementById('sthanantorSaveBtn').style.display = 'none';
    _transferSelectedMember = null;
  }

  function loadSthanantorList(memberId) {
    const box = document.getElementById('sthanantorList');
    box.innerHTML = '<div class="no-result">লোড হচ্ছে...</div>';
    google.script.run
      .withSuccessHandler(function (res) {
        if (!res.success || !res.data.length) {
          box.innerHTML = '<div class="no-result">কোনো তথ্য নেই</div>';
          return;
        }
        box.innerHTML = '';
        res.data.slice().reverse().forEach(function (t) {
          const div = document.createElement('div');
          div.className = 'simple-list-item';
          div.innerHTML =
            '<span><b>পূর্বের শাখা:</b> ' + escapeHtml(t.fromBranch) + '</span>' +
            '<span><b>নতুন শাখা:</b> ' + escapeHtml(t.toBranch) + '</span>' +
            '<span><b>নতুন ঠিকানা:</b> ' + escapeHtml(t.toBranchAddress) + '</span>' +
            '<span><b>তারিখ:</b> ' + escapeHtml(t.transferDate) + '</span>';
          box.appendChild(div);
        });
      })
      .withFailureHandler(function () {
        box.innerHTML = '<div class="no-result">লোড করতে সমস্যা হয়েছে</div>';
      })
      .getSthanantorByMember(memberId);
  }

  // ==================== জনশক্তি: ধার্য্য ফরম (খাত-ভিত্তিক টেবিল) ====================
  let _dhajjoSelectedMember = null;
  let _dhajjoCurrentItems = [];
  let _dhajjoRecordId = '';

  const DHAJJO_DEFAULT_ITEMS = [
    { name: 'এয়ানত', amount: '', date: '' },
    { name: 'এককালীন', amount: '', date: '' },
    { name: 'নির্বাচনী ওয়াদা', amount: '', date: '' },
    { name: 'যাকাত', amount: '', date: '' }
  ];

  function bindDhajjoEvents() {
    document.getElementById('dhajjoSearchBtn').addEventListener('click', doDhajjoSearch);
    document.getElementById('dhajjoSearchInput').addEventListener('keypress', function (e) {
      if (e.key === 'Enter') { e.preventDefault(); doDhajjoSearch(); }
    });

    document.getElementById('dhajjo-year').addEventListener('change', function () {
      if (_dhajjoSelectedMember) loadDhajjoYearRecord();
    });

    document.getElementById('dhajjoAddRowBtn').addEventListener('click', function () {
      addDhajjoRow({ name: '', amount: '', date: '' });
    });

    document.getElementById('dhajjoSaveBtn').addEventListener('click', function () { submitDhajjoForm('সংরক্ষণ'); });
    document.getElementById('dhajjoUpdateBtn').addEventListener('click', function () { submitDhajjoForm('আপডেট'); });
    document.getElementById('dhajjoResetBtn').addEventListener('click', resetDhajjoForm);
    document.getElementById('dhajjoCloseBtn').addEventListener('click', function () {
      _dhajjoSelectedMember = null;
      document.getElementById('dhajjoSelectedCard').style.display = 'none';
      document.getElementById('dhajjoHistoryCard').style.display = 'none';
      document.getElementById('dhajjoSearchResults').innerHTML = '';
      document.getElementById('dhajjoSearchInput').value = '';
    });
    document.getElementById('dhajjoPrintBtn').addEventListener('click', printDhajjoForm);
  }

  function doDhajjoSearch() {
    const query = document.getElementById('dhajjoSearchInput').value.trim();
    const resultsBox = document.getElementById('dhajjoSearchResults');
    if (!query) {
      resultsBox.innerHTML = '<div class="no-result">নাম লিখে সার্চ করুন</div>';
      return;
    }
    resultsBox.innerHTML = '<div class="no-result">খোঁজা হচ্ছে...</div>';

    google.script.run
      .withSuccessHandler(function (res) {
        if (res.success) {
          renderGenericSearchResults(res.data, resultsBox, selectDhajjoMember);
        } else {
          resultsBox.innerHTML = '<div class="no-result">সার্চে সমস্যা হয়েছে</div>';
        }
      })
      .withFailureHandler(function (err) {
        resultsBox.innerHTML = '<div class="no-result">সার্চে সমস্যা হয়েছে: ' + err.message + '</div>';
      })
      .searchMembersByName(query);
  }

  function selectDhajjoMember(m) {
    _dhajjoSelectedMember = m;
    document.getElementById('d-view-name').textContent = m.name || '—';
    document.getElementById('d-view-mobile').textContent = m.mobile || '—';
    document.getElementById('d-view-branch').textContent = m.branch || '—';
    document.getElementById('d-view-maan').textContent = m.maan || '—';
    document.getElementById('dhajjoSelectedCard').style.display = 'block';
    document.getElementById('dhajjoSearchResults').innerHTML = '';

    if (!document.getElementById('dhajjo-year').value) {
      document.getElementById('dhajjo-year').value = new Date().getFullYear();
    }

    document.getElementById('dhajjoHistoryCard').style.display = 'block';
    loadDhajjoYearRecord();
    loadDhajjoYearSummary();
  }

  function loadDhajjoYearRecord() {
    if (!_dhajjoSelectedMember) return;
    const year = document.getElementById('dhajjo-year').value;
    const loadingEl = document.getElementById('dhajjoYearLoading');
    loadingEl.style.display = 'inline';

    google.script.run
      .withSuccessHandler(function (res) {
        loadingEl.style.display = 'none';
        if (!res.success) {
          showToast('তথ্য লোড করতে সমস্যা হয়েছে', 'error');
          return;
        }
        _dhajjoRecordId = res.data.id || '';
        _dhajjoCurrentItems = res.data.items && res.data.items.length ? res.data.items : JSON.parse(JSON.stringify(DHAJJO_DEFAULT_ITEMS));
        renderDhajjoTable();
      })
      .withFailureHandler(function (err) {
        loadingEl.style.display = 'none';
        showToast('তথ্য লোড করতে সমস্যা হয়েছে: ' + err.message, 'error');
      })
      .getDhajjoRecord(_dhajjoSelectedMember.id, _dhajjoSelectedMember.name, _dhajjoSelectedMember.branch, year);
  }

  function renderDhajjoTable() {
    const body = document.getElementById('dhajjoItemsBody');
    body.innerHTML = '';
    _dhajjoCurrentItems.forEach(function (item, idx) {
      body.appendChild(buildDhajjoRow(item, idx));
    });
  }

  function buildDhajjoRow(item, idx) {
    const tr = document.createElement('tr');
    tr.dataset.idx = idx;

    const nameTd = document.createElement('td');
    nameTd.setAttribute('data-label', 'খাতের নাম');
    const nameInput = document.createElement('input');
    nameInput.type = 'text';
    nameInput.placeholder = 'খাতের নাম';
    nameInput.value = item.name || '';
    nameInput.addEventListener('input', function () { _dhajjoCurrentItems[idx].name = this.value; });
    nameTd.appendChild(nameInput);

    const amountTd = document.createElement('td');
    amountTd.setAttribute('data-label', 'পরিমাণ (৳)');
    const amountInput = document.createElement('input');
    amountInput.type = 'text';
    amountInput.className = 'amount-input';
    amountInput.placeholder = 'পরিমাণ';
    amountInput.value = item.amount || '';
    amountInput.addEventListener('input', function () { _dhajjoCurrentItems[idx].amount = this.value; });
    amountTd.appendChild(amountInput);

    const dateTd = document.createElement('td');
    dateTd.setAttribute('data-label', 'তারিখ');
    const dateInput = document.createElement('input');
    dateInput.type = 'date';
    dateInput.value = toInputDate(formatDateForDisplay_(item.date));
    dateInput.addEventListener('input', function () { _dhajjoCurrentItems[idx].date = formatDateForSheet(this.value); });
    dateTd.appendChild(dateInput);

    const actionTd = document.createElement('td');
    actionTd.setAttribute('data-label', '');
    const removeBtn = document.createElement('button');
    removeBtn.type = 'button';
    removeBtn.className = 'btn btn-danger btn-sm';
    removeBtn.textContent = '✕';
    removeBtn.addEventListener('click', function () {
      _dhajjoCurrentItems.splice(idx, 1);
      renderDhajjoTable();
    });
    actionTd.appendChild(removeBtn);

    tr.appendChild(nameTd);
    tr.appendChild(amountTd);
    tr.appendChild(dateTd);
    tr.appendChild(actionTd);
    return tr;
  }

  // dd/MM/yyyy ইনপুট হিসেবে ইতিমধ্যে থাকলে তা date input এর জন্য উপযুক্ত ফরম্যাটে রূপান্তর দরকার নেই যদি ফাঁকা থাকে
  function formatDateForDisplay_(dateStr) {
    return dateStr || '';
  }

  function addDhajjoRow(item) {
    _dhajjoCurrentItems.push(item);
    renderDhajjoTable();
  }

  function submitDhajjoForm(actionLabel) {
    if (!_dhajjoSelectedMember) {
      showToast('অনুগ্রহ করে প্রথমে সদস্য সার্চ করে নির্বাচন করুন', 'error');
      return;
    }
    const year = document.getElementById('dhajjo-year').value;
    if (!year) {
      showToast('অনুগ্রহ করে বছর লিখুন', 'error');
      return;
    }

    const formData = {
      memberId: _dhajjoSelectedMember.id,
      memberName: _dhajjoSelectedMember.name,
      branch: _dhajjoSelectedMember.branch,
      year: year,
      items: _dhajjoCurrentItems
    };

    google.script.run
      .withSuccessHandler(function (res) {
        if (res.success) {
          showToast(actionLabel + ' সম্পন্ন হয়েছে', 'success');
          loadDhajjoYearRecord();
          loadDhajjoYearSummary();
        } else {
          showToast('সমস্যা হয়েছে: ' + res.error, 'error');
        }
      })
      .withFailureHandler(function (err) {
        showToast('সমস্যা হয়েছে: ' + err.message, 'error');
      })
      .saveDhajjoRecord(formData);
  }

  function resetDhajjoForm() {
    _dhajjoCurrentItems = JSON.parse(JSON.stringify(DHAJJO_DEFAULT_ITEMS));
    renderDhajjoTable();
  }

  function printDhajjoForm() {
    document.getElementById('dprint-name').textContent = _dhajjoSelectedMember ? _dhajjoSelectedMember.name : '—';
    document.getElementById('dprint-branch').textContent = _dhajjoSelectedMember ? (_dhajjoSelectedMember.branch || '—') : '—';
    document.getElementById('dprint-year').textContent = document.getElementById('dhajjo-year').value || '';

    const table = document.getElementById('dprint-table');
    table.innerHTML = '<tr><td class="p-label">খাতের নাম</td><td class="p-label">পরিমাণ (৳)</td><td class="p-label">তারিখ</td></tr>';
    _dhajjoCurrentItems.forEach(function (item) {
      const tr = document.createElement('tr');
      tr.innerHTML =
        '<td>' + escapeHtml(item.name) + '</td>' +
        '<td>৳' + escapeHtml(String(item.amount || 0)) + '</td>' +
        '<td>' + escapeHtml(item.date || '—') + '</td>';
      table.appendChild(tr);
    });

    printViaWindow('dhajjoPrintTemplate');
  }

  function loadDhajjoYearSummary() {
    if (!_dhajjoSelectedMember) return;
    const box = document.getElementById('dhajjoYearSummaryList');
    box.innerHTML = '<div class="no-result">লোড হচ্ছে...</div>';
    google.script.run
      .withSuccessHandler(function (res) {
        if (!res.success || !res.data.length) {
          box.innerHTML = '<div class="no-result">কোনো তথ্য নেই</div>';
          return;
        }
        box.innerHTML = '';
        res.data.forEach(function (rec) {
          const total = (rec.items || []).reduce(function (sum, it) { return sum + (parseFloat(it.amount) || 0); }, 0);
          const div = document.createElement('div');
          div.className = 'year-summary-item';
          div.innerHTML =
            '<span class="ys-year">' + escapeHtml(String(rec.year)) + '</span>' +
            '<span>' + (rec.items || []).length + 'টি খাত</span>' +
            '<span class="ys-total">মোট: ৳' + escapeHtml(String(total)) + '</span>';
          box.appendChild(div);
        });
      })
      .withFailureHandler(function () {
        box.innerHTML = '<div class="no-result">লোড করতে সমস্যা হয়েছে</div>';
      })
      .getDhajjoByMember(_dhajjoSelectedMember.id);
  }

  // ==================== শাখা সেটাপ: কমিটি তথ্য ====================
  let _rukonList = [];
  let _committeeRows = []; // { position, memberId, name, mobile, removable }

  function initCommittee() {
    google.script.run
      .withSuccessHandler(function (rukonRes) {
        _rukonList = rukonRes.success ? rukonRes.data : [];
        google.script.run
          .withSuccessHandler(function (res) {
            if (!res.success) {
              showToast('কমিটির তথ্য লোড করতে সমস্যা হয়েছে', 'error');
              return;
            }
            buildCommitteeRowsFromSaved_(res.data);
            renderCommitteeTable();
            _committeeSaved = res.data || [];
            renderCommitteeView_();
          })
          .withFailureHandler(function (err) {
            showToast('কমিটির তথ্য লোড করতে সমস্যা হয়েছে: ' + err.message, 'error');
          })
          .getCommittee();
      })
      .withFailureHandler(function (err) {
        showToast('রুকনদের তালিকা লোড করতে সমস্যা হয়েছে: ' + err.message, 'error');
      })
      .getRukonList();

    document.getElementById('committeeAddRowBtn').addEventListener('click', function () {
      _committeeRows.push({ position: '', memberId: '', name: '', mobile: '', removable: true });
      renderCommitteeTable();
    });
    document.getElementById('committeeSaveBtn').addEventListener('click', function () { submitCommitteeForm('সংরক্ষণ'); });
    document.getElementById('committeeUpdateBtn').addEventListener('click', function () { submitCommitteeForm('আপডেট'); });
    document.getElementById('committeeResetBtn').addEventListener('click', resetCommitteeForm);
    document.getElementById('committeePrintBtn').addEventListener('click', function () { printCommitteeForm(); });
  }

  const COMMITTEE_STANDARD_POSITIONS = [
    'আমীর / সভাপতি', 'নায়েবে আমীর / সহ-সভাপতি', 'সেক্রেটারী', 'সহকারী সেক্রেটারী',
    'বায়তুলমাল সেক্রেটারী', 'অফিস সম্পাদক', 'প্রকাশনা সম্পাদক', 'সংস্কৃতি সম্পাদক',
    'তালিমুল কুরআন পরিচালক', 'মিডিয়া সম্পাদক', 'যুব সম্পাদক'
  ];
  const COMMITTEE_MULTI_POSITIONS = ['নায়েবে আমীর / সহ-সভাপতি', 'সহকারী সেক্রেটারী'];

  function buildCommitteeRowsFromSaved_(savedItems) {
    if (savedItems && savedItems.length) {
      _committeeRows = savedItems.map(function (it) {
        return {
          position: it.position, memberId: it.memberId, name: it.name, mobile: it.mobile,
          removable: COMMITTEE_STANDARD_POSITIONS.indexOf(it.position) === -1
        };
      });
      // নিশ্চিত করা যে সব স্ট্যান্ডার্ড পদবি অন্তত একবার আছে
      COMMITTEE_STANDARD_POSITIONS.forEach(function (pos) {
        const exists = _committeeRows.some(function (r) { return r.position === pos; });
        if (!exists) {
          _committeeRows.push({ position: pos, memberId: '', name: '', mobile: '', removable: false });
        }
      });
      // ক্রম ঠিক রাখা: স্ট্যান্ডার্ড পদবি অনুযায়ী সাজানো, কাস্টম পদবি শেষে
      _committeeRows.sort(function (a, b) {
        const ai = COMMITTEE_STANDARD_POSITIONS.indexOf(a.position);
        const bi = COMMITTEE_STANDARD_POSITIONS.indexOf(b.position);
        if (ai === -1 && bi === -1) return 0;
        if (ai === -1) return 1;
        if (bi === -1) return -1;
        return ai - bi;
      });
    } else {
      _committeeRows = COMMITTEE_STANDARD_POSITIONS.map(function (pos) {
        return { position: pos, memberId: '', name: '', mobile: '', removable: false };
      });
    }
  }

  function renderCommitteeTable() {
    const body = document.getElementById('committeeBody');
    body.innerHTML = '';
    _committeeRows.forEach(function (row, idx) {
      body.appendChild(buildCommitteeRow(row, idx));
    });
  }

  function buildCommitteeRow(row, idx) {
    const tr = document.createElement('tr');

    const posTd = document.createElement('td');
    posTd.setAttribute('data-label', 'পদবি');
    const posInput = document.createElement('input');
    posInput.type = 'text';
    posInput.placeholder = 'পদবির নাম লিখুন';
    posInput.value = row.position || '';
    posInput.addEventListener('input', function () { _committeeRows[idx].position = this.value; });
    posTd.appendChild(posInput);

    const nameTd = document.createElement('td');
    nameTd.setAttribute('data-label', 'নাম');
    const select = document.createElement('select');
    const blankOpt = document.createElement('option');
    blankOpt.value = '';
    blankOpt.textContent = 'নির্বাচন করুন';
    select.appendChild(blankOpt);
    _rukonList.forEach(function (r) {
      const opt = document.createElement('option');
      opt.value = r.id;
      opt.textContent = r.name;
      if (String(r.id) === String(row.memberId)) opt.selected = true;
      select.appendChild(opt);
    });
    select.addEventListener('change', function () {
      const selectedId = this.value;
      const rukon = _rukonList.find(function (r) { return String(r.id) === String(selectedId); });
      _committeeRows[idx].memberId = selectedId;
      _committeeRows[idx].name = rukon ? rukon.name : '';
      _committeeRows[idx].mobile = rukon ? rukon.mobile : '';
      renderCommitteeTable();
    });
    nameTd.appendChild(select);

    const mobileTd = document.createElement('td');
    mobileTd.setAttribute('data-label', 'মোবাইল নং');
    mobileTd.textContent = row.mobile || '—';

    const actionTd = document.createElement('td');
    actionTd.setAttribute('data-label', '');
    if (row.removable || COMMITTEE_MULTI_POSITIONS.indexOf(row.position) !== -1) {
      const removeBtn = document.createElement('button');
      removeBtn.type = 'button';
      removeBtn.className = 'btn btn-danger btn-sm';
      removeBtn.textContent = '✕';
      removeBtn.addEventListener('click', function () {
        _committeeRows.splice(idx, 1);
        renderCommitteeTable();
      });
      actionTd.appendChild(removeBtn);
    }
    if (COMMITTEE_MULTI_POSITIONS.indexOf(row.position) !== -1) {
      const addBtn = document.createElement('button');
      addBtn.type = 'button';
      addBtn.className = 'btn btn-outline btn-sm';
      addBtn.textContent = '➕';
      addBtn.title = 'আরেকজন ' + row.position + ' যোগ করুন';
      addBtn.style.marginLeft = '6px';
      addBtn.addEventListener('click', function () {
        _committeeRows.splice(idx + 1, 0, { position: row.position, memberId: '', name: '', mobile: '', removable: true });
        renderCommitteeTable();
      });
      actionTd.appendChild(addBtn);
    }

    tr.appendChild(posTd);
    tr.appendChild(nameTd);
    tr.appendChild(mobileTd);
    tr.appendChild(actionTd);
    return tr;
  }

  function submitCommitteeForm(actionLabel) {
    const items = _committeeRows.filter(function (r) { return r.position && r.name; });
    google.script.run
      .withSuccessHandler(function (res) {
        if (res.success) {
          showToast(actionLabel + ' সম্পন্ন হয়েছে', 'success');
          _committeeSaved = items.slice();
          renderCommitteeView_();
          setFormCardOpen_('committeeCard', 'committeeFormToggleBtn', false, false);
        } else {
          showToast('সমস্যা হয়েছে: ' + res.error, 'error');
        }
      })
      .withFailureHandler(function (err) {
        showToast('সমস্যা হয়েছে: ' + err.message, 'error');
      })
      .saveCommittee(items);
  }

  function resetCommitteeForm() {
    _committeeRows = COMMITTEE_STANDARD_POSITIONS.map(function (pos) {
      return { position: pos, memberId: '', name: '', mobile: '', removable: false };
    });
    renderCommitteeTable();
  }

  function printCommitteeForm(rows) {
    const src = Array.isArray(rows) ? rows : _committeeRows;
    const table = document.getElementById('cprint-table');
    table.innerHTML = '<tr><td class="p-label">পদবি</td><td class="p-label">নাম</td><td class="p-label">মোবাইল</td></tr>';
    src.filter(function (r) { return r.position && r.name; }).forEach(function (row) {
      const tr = document.createElement('tr');
      tr.innerHTML =
        '<td>' + escapeHtml(row.position) + '</td>' +
        '<td>' + escapeHtml(row.name) + '</td>' +
        '<td>' + escapeHtml(row.mobile || '—') + '</td>';
      table.appendChild(tr);
    });

    printViaWindow('committeePrintTemplate');
  }

  // ==================== উপশাখা সেটাপ ====================
  let _officerList = [];
  let _upashakhaId = '';
  let _amirOfficer = { memberId: '', name: '', mobile: '' };
  let _secretaryOfficer = { memberId: '', name: '', mobile: '' };
  let _nayebeAmirRows = [];
  let _assistantSecRows = [];
  let _zoneRows = [];
  let _extraOfficerRows = [];   // "আরো যোগ করুন" — পদবি (লিখে), নাম (সিলেক্ট), মোবাইল (অটো)

  function initUpashakhaSetup() {
    google.script.run
      .withSuccessHandler(function (res) {
        _officerList = res.success ? res.data : [];
        renderOfficerTable();
        populateUnitOfficerSelects_();
      })
      .withFailureHandler(function () { /* নীরবে ব্যর্থ */ })
      .getOfficerNameList();

    document.getElementById('upashakha-zoneCount').addEventListener('input', function () {
      const count = parseInt(this.value, 10) || 0;
      while (_zoneRows.length < count) _zoneRows.push({ name: '', directorId: '', directorName: '', directorMobile: '' });
      while (_zoneRows.length > count) _zoneRows.pop();
      renderZoneRows();
    });

    document.getElementById('upashakha-select-picker').addEventListener('change', function () {
      if (this.value) {
        loadUpashakhaForEdit(this.value);
      } else {
        resetUpashakhaForm();
      }
    });

    document.getElementById('upashakhaSaveBtn').addEventListener('click', function () { submitUpashakhaForm('সংরক্ষণ'); });
    document.getElementById('upashakhaUpdateBtn').addEventListener('click', function () { submitUpashakhaForm('আপডেট'); });
    document.getElementById('upashakhaDeleteBtn').addEventListener('click', deleteUpashakhaForm);
    document.getElementById('upashakhaResetBtn').addEventListener('click', resetUpashakhaForm);
    document.getElementById('upashakhaPrintBtn').addEventListener('click', printUpashakhaForm);

    document.getElementById('upashakhaExtraOfficerBtn').addEventListener('click', function () {
      _extraOfficerRows.push({ title: '', memberId: '', name: '', mobile: '' });
      renderOfficerTable();
    });

    initSubUpashakhaPage_();
  }

  function populateUpashakhaSetupPicker() {
    const select = document.getElementById('upashakha-select-picker');
    if (!select) return;
    const currentValue = select.value;
    select.innerHTML = '<option value="">নির্বাচন করুন</option>';
    _upashakhaList.forEach(function (u) {
      const opt = document.createElement('option');
      opt.value = u.id;
      opt.textContent = u.name + (u.level ? ' (' + u.level + ')' : '');
      select.appendChild(opt);
    });
    if (currentValue) select.value = currentValue;
  }

  // মূল শাখার মান "ওয়ার্ড" হলে উপশাখা = অঞ্চল: আমীর → অঞ্চল পরিচালক, সেক্রেটারী → সহকারি পরিচালক
  function isWardMode_() { return normLevel_(_mainBranchLevel) === 'ওয়ার্ড'; }
  function firstOfficerLabel_() { return isWardMode_() ? 'অঞ্চল পরিচালক' : 'আমীর / সভাপতি'; }
  function secondOfficerLabel_() { return isWardMode_() ? 'সহকারি পরিচালক' : 'সেক্রেটারী'; }

  function buildOfficerSelectCell(officerObj, onChange) {
    const td = document.createElement('td');
    td.setAttribute('data-label', 'নাম');
    const select = document.createElement('select');
    select.innerHTML = '<option value="">নির্বাচন করুন</option>';
    _officerList.forEach(function (o) {
      const opt = document.createElement('option');
      opt.value = o.id;
      opt.textContent = o.name;
      if (String(o.id) === String(officerObj.memberId)) opt.selected = true;
      select.appendChild(opt);
    });
    select.addEventListener('change', function () {
      const selectedId = this.value;
      const o = _officerList.find(function (x) { return String(x.id) === String(selectedId); });
      onChange(selectedId, o);
    });
    td.appendChild(select);
    return td;
  }

  function renderOfficerTable() {
    const body = document.getElementById('upashakha-officer-body');
    body.innerHTML = '';

    // ---- আমীর / সভাপতি (fixed) + নায়েবে আমীর যোগ করার বাটন ----
    const amirTr = document.createElement('tr');
    const amirLabelTd = document.createElement('td');
    amirLabelTd.className = 'khat-name';
    amirLabelTd.setAttribute('data-label', 'পদবি');
    amirLabelTd.textContent = firstOfficerLabel_();
    amirTr.appendChild(amirLabelTd);
    amirTr.appendChild(buildOfficerSelectCell(_amirOfficer, function (id, o) {
      _amirOfficer.memberId = id;
      _amirOfficer.name = o ? o.name : '';
      _amirOfficer.mobile = o ? o.mobile : '';
      renderOfficerTable();
    }));
    const amirMobileTd = document.createElement('td');
    amirMobileTd.setAttribute('data-label', 'মোবাইল');
    amirMobileTd.textContent = _amirOfficer.mobile || '—';
    amirTr.appendChild(amirMobileTd);
    const amirActionTd = document.createElement('td');
    amirActionTd.setAttribute('data-label', '');
    const addNayebeBtn = document.createElement('button');
    addNayebeBtn.type = 'button';
    addNayebeBtn.className = 'btn btn-outline btn-sm';
    addNayebeBtn.textContent = '➕ নায়েবে আমীর';
    addNayebeBtn.title = 'নায়েবে আমীর / সহ-সভাপতি যোগ করুন';
    addNayebeBtn.addEventListener('click', function () {
      _nayebeAmirRows.push({ memberId: '', name: '', mobile: '' });
      renderOfficerTable();
    });
    if (!isWardMode_()) amirActionTd.appendChild(addNayebeBtn);
    amirTr.appendChild(amirActionTd);
    body.appendChild(amirTr);

    // ---- নায়েবে আমীর / সহ-সভাপতি (dynamic) ----
    (isWardMode_() ? [] : _nayebeAmirRows).forEach(function (row, idx) {
      const tr = document.createElement('tr');
      const labelTd = document.createElement('td');
      labelTd.className = 'khat-name';
      labelTd.setAttribute('data-label', 'পদবি');
      labelTd.innerHTML = 'নায়েবে আমীর / সহ-সভাপতি<span class="khat-sub"></span>';
      tr.appendChild(labelTd);
      tr.appendChild(buildOfficerSelectCell(row, function (id, o) {
        _nayebeAmirRows[idx].memberId = id;
        _nayebeAmirRows[idx].name = o ? o.name : '';
        _nayebeAmirRows[idx].mobile = o ? o.mobile : '';
        renderOfficerTable();
      }));
      const mobileTd = document.createElement('td');
      mobileTd.setAttribute('data-label', 'মোবাইল');
      mobileTd.textContent = row.mobile || '—';
      tr.appendChild(mobileTd);
      const actionTd = document.createElement('td');
      actionTd.setAttribute('data-label', '');
      const removeBtn = document.createElement('button');
      removeBtn.type = 'button';
      removeBtn.className = 'btn btn-danger btn-sm';
      removeBtn.textContent = '✕';
      removeBtn.addEventListener('click', function () {
        _nayebeAmirRows.splice(idx, 1);
        renderOfficerTable();
      });
      actionTd.appendChild(removeBtn);
      tr.appendChild(actionTd);
      body.appendChild(tr);
    });

    // ---- সেক্রেটারী (fixed) + সহকারী সেক্রেটারী যোগ করার বাটন ----
    const secTr = document.createElement('tr');
    const secLabelTd = document.createElement('td');
    secLabelTd.className = 'khat-name';
    secLabelTd.setAttribute('data-label', 'পদবি');
    secLabelTd.textContent = secondOfficerLabel_();
    secTr.appendChild(secLabelTd);
    secTr.appendChild(buildOfficerSelectCell(_secretaryOfficer, function (id, o) {
      _secretaryOfficer.memberId = id;
      _secretaryOfficer.name = o ? o.name : '';
      _secretaryOfficer.mobile = o ? o.mobile : '';
      renderOfficerTable();
    }));
    const secMobileTd = document.createElement('td');
    secMobileTd.setAttribute('data-label', 'মোবাইল');
    secMobileTd.textContent = _secretaryOfficer.mobile || '—';
    secTr.appendChild(secMobileTd);
    const secActionTd = document.createElement('td');
    secActionTd.setAttribute('data-label', '');
    const addAssistantBtn = document.createElement('button');
    addAssistantBtn.type = 'button';
    addAssistantBtn.className = 'btn btn-outline btn-sm';
    addAssistantBtn.textContent = '➕ সহকারী সেক্রেটারী';
    addAssistantBtn.title = 'সহকারী সেক্রেটারী যোগ করুন';
    addAssistantBtn.addEventListener('click', function () {
      _assistantSecRows.push({ memberId: '', name: '', mobile: '' });
      renderOfficerTable();
    });
    if (!isWardMode_()) secActionTd.appendChild(addAssistantBtn);
    secTr.appendChild(secActionTd);
    body.appendChild(secTr);

    // ---- সহকারী সেক্রেটারী (dynamic) ----
    (isWardMode_() ? [] : _assistantSecRows).forEach(function (row, idx) {
      const tr = document.createElement('tr');
      const labelTd = document.createElement('td');
      labelTd.className = 'khat-name';
      labelTd.setAttribute('data-label', 'পদবি');
      labelTd.textContent = 'সহকারী সেক্রেটারী';
      tr.appendChild(labelTd);
      tr.appendChild(buildOfficerSelectCell(row, function (id, o) {
        _assistantSecRows[idx].memberId = id;
        _assistantSecRows[idx].name = o ? o.name : '';
        _assistantSecRows[idx].mobile = o ? o.mobile : '';
        renderOfficerTable();
      }));
      const mobileTd = document.createElement('td');
      mobileTd.setAttribute('data-label', 'মোবাইল');
      mobileTd.textContent = row.mobile || '—';
      tr.appendChild(mobileTd);
      const actionTd = document.createElement('td');
      actionTd.setAttribute('data-label', '');
      const removeBtn = document.createElement('button');
      removeBtn.type = 'button';
      removeBtn.className = 'btn btn-danger btn-sm';
      removeBtn.textContent = '✕';
      removeBtn.addEventListener('click', function () {
        _assistantSecRows.splice(idx, 1);
        renderOfficerTable();
      });
      actionTd.appendChild(removeBtn);
      tr.appendChild(actionTd);
      body.appendChild(tr);
    });

    // ---- আরো কর্মকর্তা (পদবি লিখে, নাম সিলেক্ট করে, মোবাইল স্বয়ংক্রিয়) ----
    _extraOfficerRows.forEach(function (row, idx) {
      const tr = document.createElement('tr');
      const titleTd = document.createElement('td');
      titleTd.setAttribute('data-label', 'পদবি');
      const titleInput = document.createElement('input');
      titleInput.type = 'text';
      titleInput.placeholder = 'পদবি লিখুন';
      titleInput.value = row.title || '';
      titleInput.addEventListener('input', function () { _extraOfficerRows[idx].title = this.value; });
      titleTd.appendChild(titleInput);
      tr.appendChild(titleTd);
      tr.appendChild(buildOfficerSelectCell(row, function (id, o) {
        _extraOfficerRows[idx].memberId = id;
        _extraOfficerRows[idx].name = o ? o.name : '';
        _extraOfficerRows[idx].mobile = o ? o.mobile : '';
        renderOfficerTable();
      }));
      const mobileTd = document.createElement('td');
      mobileTd.setAttribute('data-label', 'মোবাইল');
      mobileTd.textContent = row.mobile || '—';
      tr.appendChild(mobileTd);
      const actionTd = document.createElement('td');
      actionTd.setAttribute('data-label', '');
      const removeBtn = document.createElement('button');
      removeBtn.type = 'button';
      removeBtn.className = 'btn btn-danger btn-sm';
      removeBtn.textContent = '✕';
      removeBtn.addEventListener('click', function () {
        _extraOfficerRows.splice(idx, 1);
        renderOfficerTable();
      });
      actionTd.appendChild(removeBtn);
      tr.appendChild(actionTd);
      body.appendChild(tr);
    });
  }

  function renderZoneRows() {
    const body = document.getElementById('upashakha-zones-body');
    body.innerHTML = '';
    _zoneRows.forEach(function (row, idx) {
      const tr = document.createElement('tr');

      const nameTd = document.createElement('td');
      nameTd.setAttribute('data-label', 'অঞ্চলের নাম');
      const nameInput = document.createElement('input');
      nameInput.type = 'text';
      nameInput.placeholder = 'অঞ্চলের নাম';
      nameInput.value = row.name || '';
      nameInput.addEventListener('input', function () { _zoneRows[idx].name = this.value; });
      nameTd.appendChild(nameInput);

      const directorTd = document.createElement('td');
      directorTd.setAttribute('data-label', 'পরিচালকের নাম');
      const select = document.createElement('select');
      select.innerHTML = '<option value="">নির্বাচন করুন</option>';
      _officerList.forEach(function (o) {
        const opt = document.createElement('option');
        opt.value = o.id;
        opt.textContent = o.name;
        if (String(o.id) === String(row.directorId)) opt.selected = true;
        select.appendChild(opt);
      });
      select.addEventListener('change', function () {
        const selectedId = this.value;
        const o = _officerList.find(function (x) { return String(x.id) === String(selectedId); });
        _zoneRows[idx].directorId = selectedId;
        _zoneRows[idx].directorName = o ? o.name : '';
        _zoneRows[idx].directorMobile = o ? o.mobile : '';
        renderZoneRows();
      });
      directorTd.appendChild(select);

      const mobileTd = document.createElement('td');
      mobileTd.setAttribute('data-label', 'মোবাইল');
      mobileTd.textContent = row.directorMobile || '—';

      const blankTd = document.createElement('td');
      blankTd.setAttribute('data-label', '');

      tr.appendChild(nameTd);
      tr.appendChild(directorTd);
      tr.appendChild(mobileTd);
      tr.appendChild(blankTd);
      body.appendChild(tr);
    });
  }

  function loadUpashakhaForEdit(id) {
    google.script.run
      .withSuccessHandler(function (res) {
        if (!res.success) {
          showToast('তথ্য লোড করতে সমস্যা হয়েছে', 'error');
          return;
        }
        const d = res.data;
        _upashakhaId = d.id;
        document.getElementById('upashakha-name').value = d.name || '';
        document.getElementById('upashakha-level').value = d.level || '';
        document.getElementById('upashakha-area').value = (d.details && d.details.area) || '';
        document.getElementById('upashakha-select-picker').value = d.id;

        const details = d.details || {};
        _amirOfficer = details.amir ? { memberId: details.amir.memberId, name: details.amir.name, mobile: details.amir.mobile } : { memberId: '', name: '', mobile: '' };
        _secretaryOfficer = details.secretary ? { memberId: details.secretary.memberId, name: details.secretary.name, mobile: details.secretary.mobile } : { memberId: '', name: '', mobile: '' };
        _nayebeAmirRows = details.nayebeAmirs || [];
        _assistantSecRows = details.assistantSecretaries || [];
        _extraOfficerRows = details.extraOfficers || [];
        _zoneRows = details.zones || [];
        renderOfficerTable();
        document.getElementById('upashakha-zoneCount').value = _zoneRows.length;
        renderZoneRows();

        showToast('উপশাখার তথ্য লোড করা হয়েছে', 'success');
      })
      .withFailureHandler(function (err) {
        showToast('তথ্য লোড করতে সমস্যা হয়েছে: ' + err.message, 'error');
      })
      .getUpashakhaById(id);
  }

  function collectUpashakhaFormData() {
    return {
      id: _upashakhaId,
      name: document.getElementById('upashakha-name').value,
      level: document.getElementById('upashakha-level').value,
      details: {
        amir: _amirOfficer,
        secretary: _secretaryOfficer,
        nayebeAmirs: isWardMode_() ? [] : _nayebeAmirRows.filter(function (r) { return r.name; }),
        assistantSecretaries: isWardMode_() ? [] : _assistantSecRows.filter(function (r) { return r.name; }),
        extraOfficers: _extraOfficerRows.filter(function (r) { return r.title || r.name; }),
        zones: _zoneRows.filter(function (r) { return r.name; })
      }
    };
  }

  function submitUpashakhaForm(actionLabel) {
    if (!_upashakhaId) {
      showToast('অনুগ্রহ করে উপরে থেকে একটি উপশাখা নির্বাচন করুন (নতুন উপশাখা যোগ করতে "উপশাখা এন্ট্রি" ফরম ব্যবহার করুন)', 'error');
      return;
    }
    const formData = collectUpashakhaFormData();
    google.script.run
      .withSuccessHandler(function (res) {
        if (res.success) {
          showToast(actionLabel + ' সম্পন্ন হয়েছে', 'success');
          _upashakhaId = res.id;
          loadUpashakhaListForSelects();
        } else {
          showToast('সমস্যা হয়েছে: ' + res.error, 'error');
        }
      })
      .withFailureHandler(function (err) {
        showToast('সমস্যা হয়েছে: ' + err.message, 'error');
      })
      .saveUpashakha(formData);
  }

  function deleteUpashakhaForm() {
    if (!_upashakhaId) {
      showToast('মুছে ফেলার জন্য প্রথমে একটি উপশাখা নির্বাচন করুন', 'error');
      return;
    }
    if (!confirm('আপনি কি নিশ্চিত এই উপশাখাকে মুছে ফেলতে চান?')) return;

    google.script.run
      .withSuccessHandler(function (res) {
        if (res.success) {
          showToast(res.message, 'success');
          resetUpashakhaForm();
          loadUpashakhaListForSelects();
        } else {
          showToast('সমস্যা হয়েছে: ' + res.error, 'error');
        }
      })
      .withFailureHandler(function (err) {
        showToast('সমস্যা হয়েছে: ' + err.message, 'error');
      })
      .deleteUpashakha(_upashakhaId);
  }

  function resetUpashakhaForm() {
    _upashakhaId = '';
    document.getElementById('upashakha-select-picker').value = '';
    document.getElementById('upashakha-name').value = '';
    document.getElementById('upashakha-level').value = '';
    document.getElementById('upashakha-area').value = '';
    _amirOfficer = { memberId: '', name: '', mobile: '' };
    _secretaryOfficer = { memberId: '', name: '', mobile: '' };
    _nayebeAmirRows = [];
    _assistantSecRows = [];
    _extraOfficerRows = [];
    _zoneRows = [];
    renderOfficerTable();
    document.getElementById('upashakha-zoneCount').value = 0;
    renderZoneRows();
  }

  function printUpashakhaForm() {
    const formData = collectUpashakhaFormData();
    const table = document.getElementById('uprint-table');
    let rows = '<tr><td class="p-label">উপশাখার নাম</td><td>' + escapeHtml(formData.name) + '</td></tr>';
    rows += '<tr><td class="p-label">এরিয়া</td><td>' + escapeHtml(document.getElementById('upashakha-area').value || '—') + '</td></tr>';
    rows += '<tr><td class="p-label">' + firstOfficerLabel_() + '</td><td>' + escapeHtml(formData.details.amir.name || '—') + ' (' + escapeHtml(formData.details.amir.mobile || '—') + ')</td></tr>';
    formData.details.nayebeAmirs.forEach(function (r) {
      rows += '<tr><td class="p-label">নায়েবে আমীর / সহ-সভাপতি</td><td>' + escapeHtml(r.name) + ' (' + escapeHtml(r.mobile || '—') + ')</td></tr>';
    });
    rows += '<tr><td class="p-label">' + secondOfficerLabel_() + '</td><td>' + escapeHtml(formData.details.secretary.name || '—') + ' (' + escapeHtml(formData.details.secretary.mobile || '—') + ')</td></tr>';
    formData.details.assistantSecretaries.forEach(function (r) {
      rows += '<tr><td class="p-label">সহকারী সেক্রেটারী</td><td>' + escapeHtml(r.name) + ' (' + escapeHtml(r.mobile || '—') + ')</td></tr>';
    });
    formData.details.extraOfficers.forEach(function (r) {
      rows += '<tr><td class="p-label">' + escapeHtml(r.title || '—') + '</td><td>' + escapeHtml(r.name || '—') + ' (' + escapeHtml(r.mobile || '—') + ')</td></tr>';
    });
    formData.details.zones.forEach(function (z) {
      rows += '<tr><td class="p-label">অঞ্চলঃ ' + escapeHtml(z.name) + '</td><td>' + escapeHtml(z.directorName || '—') + ' (' + escapeHtml(z.directorMobile || '—') + ')</td></tr>';
    });
    const curUp = _upashakhaList.find(function (x) { return String(x.id) === String(_upashakhaId); });
    ((curUp && curUp.units) || []).forEach(function (u, i) {
      rows += '<tr><td class="p-label">' + escapeHtml(subUnitName_()) + ' ' + toBnNumber(i + 1) + 'ঃ ' + escapeHtml(u.name) + '</td><td>' +
        'সভাপতিঃ ' + escapeHtml(u.presidentName || '—') + ' (' + escapeHtml(u.presidentMobile || '—') + ')<br>' +
        'সেক্রেটারীঃ ' + escapeHtml(u.secretaryName || '—') + ' (' + escapeHtml(u.secretaryMobile || '—') + ')</td></tr>';
    });
    table.innerHTML = rows;

    printViaWindow('upashakhaPrintTemplate');
  }

  // ==================== সাব উপশাখা (ইউনিট) পেজ ====================
  // মূল শাখার মান অনুযায়ী সাব উপশাখার নাম
  function subUnitName_() {
    return SUB_UPASHAKHA_NAMES_[normLevel_(_mainBranchLevel)] || 'ইউনিট';
  }

  function updateSubUnitLabels_() {
    const n = subUnitName_();
    const setText = function (id, t) { const el = document.getElementById(id); if (el) el.textContent = t; };
    setText('subUpNavLabel', n);
    setText('subUpPageTitle', n + ' সেটাপ');
    setText('subUpBtnLabel', n);
    setText('subUpFormTitle', n + ' ফরম');
    setText('subUpListTitle', upGen_(n) + ' তালিকা');
    setText('upunit-name-label', upGen_(n) + ' নাম');
  }

  function populateUnitOfficerSelects_() {
    ['upunit-president', 'upunit-secretary'].forEach(function (id) {
      const sel = document.getElementById(id);
      if (!sel) return;
      const cur = sel.value;
      sel.innerHTML = '<option value="">নির্বাচন করুন</option>';
      _officerList.forEach(function (o) {
        const opt = document.createElement('option');
        opt.value = o.id;
        opt.textContent = o.name;
        sel.appendChild(opt);
      });
      if (cur) sel.value = cur;
    });
  }

  // উপশাখা তালিকা বদলালে ফরমের ড্রপডাউন ও ফিল্টার সাজানো
  function populateSubUpSelects_() {
    const fill = function (id, firstLabel) {
      const sel = document.getElementById(id);
      if (!sel) return;
      const cur = sel.value;
      sel.innerHTML = '<option value="">' + firstLabel + '</option>';
      _upashakhaList.forEach(function (u) {
        const opt = document.createElement('option');
        opt.value = u.id;
        opt.textContent = u.name;
        sel.appendChild(opt);
      });
      if (cur && _upashakhaList.some(function (u) { return String(u.id) === String(cur); })) sel.value = cur;
    };
    fill('upunit-upashakha', 'নির্বাচন করুন');
    fill('subup-filter', 'সকল');
  }

  function officerMobileById_(id) {
    const o = _officerList.find(function (x) { return String(x.id) === String(id); });
    return o ? { name: o.name, mobile: o.mobile || '' } : { name: '', mobile: '' };
  }

  function initSubUpashakhaPage_() {
    document.getElementById('upunit-president').addEventListener('change', function () {
      document.getElementById('upunit-president-mobile').value = officerMobileById_(this.value).mobile;
    });
    document.getElementById('upunit-secretary').addEventListener('change', function () {
      document.getElementById('upunit-secretary-mobile').value = officerMobileById_(this.value).mobile;
    });
    document.getElementById('upunitSaveBtn').addEventListener('click', saveUnit_);
    document.getElementById('upunitResetBtn').addEventListener('click', function () { resetUnitForm_(false); });
    document.getElementById('subup-filter').addEventListener('change', renderSubUpTable_);
    document.getElementById('subupPrintBtn').addEventListener('click', printSubUpTable_);
    updateSubUnitLabels_();
    populateUnitOfficerSelects_();
  }

  function resetUnitForm_(keepUpashakha) {
    ['upunit-id', 'upunit-name', 'upunit-area', 'upunit-date', 'upunit-president-mobile', 'upunit-secretary-mobile'].forEach(function (id) {
      const el = document.getElementById(id); if (el) el.value = '';
    });
    ['upunit-president', 'upunit-secretary'].forEach(function (id) {
      const el = document.getElementById(id); if (el) el.value = '';
    });
    const up = document.getElementById('upunit-upashakha');
    if (up) { up.disabled = false; if (!keepUpashakha) up.value = ''; }
    const btn = document.getElementById('upunitSaveBtn');
    if (btn) btn.textContent = '💾 সংরক্ষণ';
  }

  function saveUnit_() {
    const upId = document.getElementById('upunit-upashakha').value;
    if (!upId) { showToast('অনুগ্রহ করে উপশাখার নাম নির্বাচন করুন', 'error'); return; }
    const name = document.getElementById('upunit-name').value.trim();
    if (!name) { showToast('অনুগ্রহ করে ' + upGen_(subUnitName_()) + ' নাম লিখুন', 'error'); return; }
    const pId = document.getElementById('upunit-president').value;
    const sId = document.getElementById('upunit-secretary').value;
    const p = officerMobileById_(pId);
    const s = officerMobileById_(sId);
    const editId = document.getElementById('upunit-id').value;
    const unit = {
      id: editId,
      name: name,
      area: document.getElementById('upunit-area').value.trim(),
      date: formatDateForSheet(document.getElementById('upunit-date').value),
      presidentId: pId, presidentName: p.name, presidentMobile: p.mobile,
      secretaryId: sId, secretaryName: s.name, secretaryMobile: s.mobile
    };
    const btn = document.getElementById('upunitSaveBtn');
    btn.disabled = true;
    google.script.run
      .withSuccessHandler(function (res) {
        btn.disabled = false;
        if (res.success) {
          showToast(res.message, 'success');
          const u = _upashakhaList.find(function (x) { return String(x.id) === String(upId); });
          if (u) u.units = res.units || [];
          saveUpCache_();
          resetUnitForm_(!editId);   // নতুন এন্ট্রির পর উপশাখা সিলেক্ট থাকে, যাতে পরপর যোগ করা যায়
          renderSubUpTable_();
          if (editId) setFormCardOpen_('subupFormCard', 'subupFormToggleBtn', false, false);
        } else {
          showToast('সমস্যা হয়েছে: ' + res.error, 'error');
        }
      })
      .withFailureHandler(function (err) {
        btn.disabled = false;
        showToast('সমস্যা হয়েছে: ' + err.message, 'error');
      })
      .saveUpashakhaUnit(upId, unit);
  }

  // সব উপশাখার ইউনিট এক তালিকায় (ফিল্টার অনুযায়ী)
  function filteredSubUnits_() {
    const f = document.getElementById('subup-filter').value;
    const out = [];
    _upashakhaList.forEach(function (u) {
      if (f && String(u.id) !== String(f)) return;
      (u.units || []).forEach(function (un) {
        out.push(Object.assign({}, un, { upashakhaId: u.id, upashakhaName: u.name }));
      });
    });
    return out;
  }

  function renderSubUpTable_() {
    const box = document.getElementById('upunitList');
    const countEl = document.getElementById('upunitCount');
    if (!box) return;
    const rows = filteredSubUnits_();
    if (!rows.length) {
      box.innerHTML = '<div class="no-result">কোনো তথ্য নেই</div>';
      countEl.textContent = '';
      return;
    }
    countEl.textContent = '(মোট ' + toBnNumber(rows.length) + 'টি)';
    const n = subUnitName_();
    let html = '<div class="list-scroll compact"><table class="dhajjo-table"><thead><tr><th>ক্রম</th><th>' + escapeHtml(_upName_) + '</th><th>' + escapeHtml(upGen_(n)) + ' নাম</th><th>এরিয়া</th><th>তারিখ</th><th>সভাপতির নাম</th><th>মোবাইল নং</th><th>সেক্রেটারী</th><th>মোবাইল নং</th><th>অ্যাকশন</th></tr></thead><tbody>';
    rows.forEach(function (u, idx) {
      html += '<tr><td>' + toBnNumber(idx + 1) + '</td><td>' + escapeHtml(u.upashakhaName) + '</td><td>' + escapeHtml(u.name) + '</td>' +
        '<td>' + escapeHtml(u.area || '—') + '</td>' +
        '<td>' + escapeHtml(u.date || '—') + '</td>' +
        '<td>' + escapeHtml(u.presidentName || '—') + '</td><td>' + escapeHtml(u.presidentMobile || '—') + '</td>' +
        '<td>' + escapeHtml(u.secretaryName || '—') + '</td><td>' + escapeHtml(u.secretaryMobile || '—') + '</td>' +
        '<td><button type="button" class="icon-btn" data-act="edit" data-idx="' + idx + '" title="এডিট" aria-label="এডিট">✏️</button> ' +
        '<button type="button" class="icon-btn" data-act="delete" data-idx="' + idx + '" title="ডিলেট" aria-label="ডিলেট">🗑️</button> ' +
        '<button type="button" class="icon-btn" data-act="share" data-idx="' + idx + '" title="শেয়ার" aria-label="শেয়ার">📤</button></td></tr>';
    });
    box.innerHTML = html + '</tbody></table></div>';
    bindRowActions_(box, rows, { edit: editUnit_, delete: deleteUnit_, share: shareUnit_ });
  }

  function printSubUpTable_() {
    const rows = filteredSubUnits_();
    if (!rows.length) { showToast('প্রিন্ট করার মতো কোনো তথ্য নেই', 'error'); return; }
    const n = subUnitName_();
    const fSel = document.getElementById('subup-filter');
    const fText = fSel.value ? (_upName_ + ': ' + fSel.options[fSel.selectedIndex].textContent) : ('সকল ' + _upName_);
    printOfficialList_(upGen_(n) + ' তালিকা', fText,
      ['ক্রম', _upName_, upGen_(n) + ' নাম', 'এরিয়া', 'তারিখ', 'সভাপতি', 'মোবাইল', 'সেক্রেটারী', 'মোবাইল'],
      rows.map(function (u, i) {
        return [toBnNumber(i + 1), u.upashakhaName, u.name, u.area || '—', u.date || '—', u.presidentName || '—', u.presidentMobile || '—', u.secretaryName || '—', u.secretaryMobile || '—'];
      }),
      'মোট ' + upGen_(n).replace(/র$/, '') + ': ' + toBnNumber(rows.length) + 'টি');
  }

  function editUnit_(u) {
    populateUnitOfficerSelects_();
    setFormCardOpen_('subupFormCard', 'subupFormToggleBtn', true, true);
    document.getElementById('upunit-id').value = u.id;
    const up = document.getElementById('upunit-upashakha');
    up.value = u.upashakhaId;
    up.disabled = true;   // এডিটে উপশাখা বদলানো যাবে না
    document.getElementById('upunit-name').value = u.name || '';
    document.getElementById('upunit-area').value = u.area || '';
    document.getElementById('upunit-date').value = toInputDate(u.date);
    document.getElementById('upunit-president').value = u.presidentId || '';
    document.getElementById('upunit-president-mobile').value = u.presidentMobile || '';
    document.getElementById('upunit-secretary').value = u.secretaryId || '';
    document.getElementById('upunit-secretary-mobile').value = u.secretaryMobile || '';
    document.getElementById('upunitSaveBtn').textContent = '🔄 আপডেট';
  }

  function deleteUnit_(u) {
    if (!confirm('আপনি কি নিশ্চিত "' + u.name + '" মুছে ফেলতে চান?')) return;
    google.script.run
      .withSuccessHandler(function (res) {
        if (res.success) {
          showToast(res.message, 'success');
          const up = _upashakhaList.find(function (x) { return String(x.id) === String(u.upashakhaId); });
          if (up) up.units = res.units || [];
          saveUpCache_();
          if (document.getElementById('upunit-id').value === String(u.id)) resetUnitForm_(false);
          renderSubUpTable_();
        } else {
          showToast('সমস্যা হয়েছে: ' + res.error, 'error');
        }
      })
      .withFailureHandler(function (err) { showToast('সমস্যা হয়েছে: ' + err.message, 'error'); })
      .deleteUpashakhaUnit(u.upashakhaId, u.id);
  }

  function shareUnit_(u) {
    const n = subUnitName_();
    const lines = [
      (document.getElementById('headerBranchName').textContent || '').trim(),
      u.upashakhaName ? (_upName_ + ': ' + u.upashakhaName) : '',
      n + ': ' + u.name,
      u.area ? ('এরিয়া: ' + u.area) : '',
      u.date ? ('তারিখ: ' + u.date) : '',
      'সভাপতি: ' + (u.presidentName || '—') + (u.presidentMobile ? ' (' + u.presidentMobile + ')' : ''),
      'সেক্রেটারী: ' + (u.secretaryName || '—') + (u.secretaryMobile ? ' (' + u.secretaryMobile + ')' : '')
    ].filter(Boolean);
    const text = lines.join('\n');
    if (navigator.share) {
      navigator.share({ title: n + ': ' + u.name, text: text }).catch(function (err) {
        if (err && err.name !== 'AbortError') showToast('শেয়ার করতে সমস্যা হয়েছে', 'error');
      });
    } else {
      window.open('https://wa.me/?text=' + encodeURIComponent(text), '_blank');
    }
  }


  // ==================== পরিকল্পনা ====================
  const PLN_DEF_ = {
    manpower: [['rukon', 'রুকন বৃদ্ধি'], ['kormi', 'কর্মী বৃদ্ধি'], ['sohayogi', 'সহযোগী বৃদ্ধি'], ['sudhi', 'সুধী বৃদ্ধি'], ['unit', 'ইউনিট বৃদ্ধি']],
    programs: [['kp', 'কর্মপরিষদ/টীম বৈঠক'], ['shura', 'শুরা বৈঠক'], ['rukonB', 'রুকন বৈঠক'], ['pathchokro', 'পাঠচক্র'], ['dayitto', 'দায়িত্বশীল বৈঠক'],
               ['kormiB', 'কর্মী বৈঠক'], ['sadharon', 'সাধারণ সভা'], ['tarbiyat', 'তারবিয়াত'], ['dawati', 'দাওয়াতি গ্রুপ'], ['kormiAlochona', 'কর্মী আলোচনা চক্র']],
    baitulmal: [['rukon', 'রুকন'], ['kormi', 'কর্মী'], ['sohayogi', 'সহযোগী'], ['sudhi', 'সুধী']]
  };
  const PLN_SECTIONS_ = [['manpower', 'জনশক্তি', 'plnManpowerFields'], ['programs', 'প্রোগ্রামাদি', 'plnProgramFields'], ['baitulmal', 'বায়তুলমাল (টাকা)', 'plnBaitFields']];
  let _plnApi_ = null;

  function plnNum_(v) {
    const n = parseFloat(toEnglishDigits(v));
    return isNaN(n) ? 0 : n;
  }

  function initPorikolpona_() {
    let editId = '';
    let all = [];
    const $ = function (id) { return document.getElementById(id); };

    // ইনপুট ঘরগুলো সংজ্ঞা থেকে তৈরি
    PLN_SECTIONS_.forEach(function (sec) {
      $(sec[2]).innerHTML = PLN_DEF_[sec[0]].map(function (it) {
        return '<div class="form-group"><label>' + escapeHtml(it[1]) + '</label>' +
          '<input type="number" min="0" step="any" inputmode="decimal" id="pln-' + sec[0] + '-' + it[0] + '" placeholder="০"></div>';
      }).join('');
    });

    function reset() {
      editId = '';
      $('pln-id').value = '';
      $('pln-year').value = '';
      $('pln-date').value = '';
      PLN_SECTIONS_.forEach(function (sec) {
        PLN_DEF_[sec[0]].forEach(function (it) { $('pln-' + sec[0] + '-' + it[0]).value = ''; });
      });
      $('plnSaveBtn').textContent = '💾 সংরক্ষণ';
    }

    function readData() {
      const data = {};
      PLN_SECTIONS_.forEach(function (sec) {
        data[sec[0]] = {};
        PLN_DEF_[sec[0]].forEach(function (it) { data[sec[0]][it[0]] = plnNum_($('pln-' + sec[0] + '-' + it[0]).value); });
      });
      return data;
    }

    function load() {
      const box = $('plnList');
      box.innerHTML = '<div class="no-result">লোড হচ্ছে...</div>';
      google.script.run
        .withSuccessHandler(function (res) {
          all = (res && res.success && res.data) ? res.data : [];
          renderList();
        })
        .withFailureHandler(function () { box.innerHTML = '<div class="no-result">লোড করতে সমস্যা হয়েছে</div>'; })
        .getPorikolponaList();
    }

    // একটি অংশের সারাংশ (শুধু যেগুলোর মান ০ এর বেশি)
    function summary(rec, secKey) {
      const d = (rec.data && rec.data[secKey]) || {};
      const lines = PLN_DEF_[secKey].filter(function (it) { return plnNum_(d[it[0]]) > 0; })
        .map(function (it) { return escapeHtml(it[1]) + ': ' + toBnNumber(plnNum_(d[it[0]])); });
      return lines.length ? lines.join('<br>') : '—';
    }

    function renderList() {
      const box = $('plnList');
      if (!all.length) { box.innerHTML = '<div class="no-result">কোনো পরিকল্পনা নেই</div>'; $('plnCount').textContent = ''; return; }
      $('plnCount').textContent = '(মোট ' + toBnNumber(all.length) + 'টি)';
      let html = '<table class="dhajjo-table"><thead><tr><th>ক্রম</th><th>সাল</th><th>তারিখ</th><th>জনশক্তি</th><th>প্রোগ্রামাদি</th><th>বায়তুলমাল</th><th>অ্যাকশন</th></tr></thead><tbody>';
      all.forEach(function (r, idx) {
        html += '<tr><td>' + toBnNumber(idx + 1) + '</td><td>' + escapeHtml(toBnNumber(r.year)) + '</td><td>' + escapeHtml(r.date || '—') + '</td>' +
          '<td class="pln-cell">' + summary(r, 'manpower') + '</td>' +
          '<td class="pln-cell">' + summary(r, 'programs') + '</td>' +
          '<td class="pln-cell">' + summary(r, 'baitulmal') + '</td>' +
          '<td><button type="button" class="icon-btn" data-act="edit" data-idx="' + idx + '" title="এডিট" aria-label="এডিট">✏️</button> ' +
          '<button type="button" class="icon-btn" data-act="delete" data-idx="' + idx + '" title="ডিলেট" aria-label="ডিলেট">🗑️</button> ' +
          '<button type="button" class="icon-btn" data-act="print" data-idx="' + idx + '" title="প্রিন্ট" aria-label="প্রিন্ট">🖨️</button></td></tr>';
      });
      box.innerHTML = html + '</tbody></table>';
      bindRowActions_(box, all, { edit: editRec, delete: deleteRec, print: printRec });
    }

    function editRec(r) {
      reset();
      editId = r.id;
      $('pln-id').value = r.id;
      $('pln-year').value = r.year;
      $('pln-date').value = toInputDate(r.date);
      PLN_SECTIONS_.forEach(function (sec) {
        const d = (r.data && r.data[sec[0]]) || {};
        PLN_DEF_[sec[0]].forEach(function (it) {
          const v = plnNum_(d[it[0]]);
          $('pln-' + sec[0] + '-' + it[0]).value = v ? v : '';
        });
      });
      $('plnSaveBtn').textContent = '🔄 আপডেট';
      setFormCardOpen_('plnFormCard', 'plnFormToggleBtn', true, true);
    }

    function deleteRec(r) {
      if (!confirm('আপনি কি নিশ্চিত ' + toBnNumber(r.year) + ' সালের পরিকল্পনা মুছে ফেলতে চান?')) return;
      google.script.run
        .withSuccessHandler(function (res) {
          if (res.success) {
            showToast(res.message, 'success');
            if (editId === r.id) reset();
            load();
            loadHomePlan_('');
          } else { showToast('সমস্যা হয়েছে: ' + res.error, 'error'); }
        })
        .withFailureHandler(function (err) { showToast('সমস্যা হয়েছে: ' + err.message, 'error'); })
        .deletePorikolpona(r.id);
    }

    function printRec(r) {
      const rows = [];
      let n = 0;
      PLN_SECTIONS_.forEach(function (sec) {
        rows.push(['', '— ' + sec[1] + ' —', '']);
        const d = (r.data && r.data[sec[0]]) || {};
        PLN_DEF_[sec[0]].forEach(function (it) {
          n++;
          rows.push([toBnNumber(n), it[1], toBnNumber(plnNum_(d[it[0]]))]);
        });
      });
      printOfficialList_(toBnNumber(r.year) + ' সালের পরিকল্পনা', 'পরিকল্পনা গ্রহণের তারিখ: ' + (r.date || '—'),
        ['ক্রম', 'বিষয়', 'লক্ষ্যমাত্রা'], rows, '');
    }

    function submit() {
      const year = parseInt(toEnglishDigits($('pln-year').value), 10);
      if (!year) { showToast('অনুগ্রহ করে সাল দিন', 'error'); return; }
      if (!$('pln-date').value) { showToast('অনুগ্রহ করে পরিকল্পনা গ্রহণের তারিখ দিন', 'error'); return; }
      const isEdit = !!editId;
      const payload = { id: editId, year: year, date: formatDateForSheet($('pln-date').value), data: readData() };
      const btn = $('plnSaveBtn');
      btn.disabled = true;
      google.script.run
        .withSuccessHandler(function (res) {
          btn.disabled = false;
          if (res.success) {
            showToast(res.message, 'success');
            reset();
            setFormCardOpen_('plnFormCard', 'plnFormToggleBtn', false, false);
            load();
            loadHomePlan_('');
          } else { showToast('সমস্যা হয়েছে: ' + res.error, 'error'); }
        })
        .withFailureHandler(function (err) { btn.disabled = false; showToast('সমস্যা হয়েছে: ' + err.message, 'error'); })
        .savePorikolpona(payload);
    }

    $('plnSaveBtn').addEventListener('click', submit);
    $('plnResetBtn').addEventListener('click', function () {
      reset();
      setFormCardOpen_('plnFormCard', 'plnFormToggleBtn', false, false);
    });
    $('homePlanYear').addEventListener('change', function () { loadHomePlan_(this.value); });
    $('homePlanPrintBtn').addEventListener('click', printHomePlan_);

    _plnApi_ = { reset: reset, load: load };
    reset();
  }

  // ---------- ড্যাশবোর্ড: টার্গেট / বাস্তবায়ন / হার ----------
  let _homePlan_ = null;

  function homePlanRows_(ov) {
    const rows = [];   // { sec: 'নাম' } অথবা { label, target, actual, money }
    PLN_SECTIONS_.forEach(function (sec) {
      rows.push({ sec: sec[1] });
      const plan = (ov.plan.data && ov.plan.data[sec[0]]) || {};
      const act = (ov.actual && ov.actual[sec[0]]) || {};   // প্রোগ্রামাদির বাস্তবায়ন ফরম পরে যুক্ত হবে — এখন ০
      PLN_DEF_[sec[0]].forEach(function (it) {
        rows.push({ label: it[1], target: plnNum_(plan[it[0]]), actual: plnNum_(act[it[0]]), money: sec[0] === 'baitulmal' });
      });
    });
    return rows;
  }

  function planRate_(t, a) { return t > 0 ? Math.round((a / t) * 1000) / 10 : null; }

  function loadHomePlan_(year) {
    google.script.run
      .withSuccessHandler(function (res) {
        const card = document.getElementById('homePlanCard');
        if (!res || !res.success || !res.data || !res.data.years || !res.data.years.length) { card.style.display = 'none'; _homePlan_ = null; return; }
        _homePlan_ = res.data;
        card.style.display = 'block';
        const sel = document.getElementById('homePlanYear');
        sel.innerHTML = res.data.years.map(function (y) { return '<option value="' + y + '">' + escapeHtml(toBnNumber(y)) + '</option>'; }).join('');
        sel.value = String(res.data.year);
        document.getElementById('homePlanTitle').textContent = toBnNumber(res.data.year) + ' সালের পরিকল্পনা ও বাস্তবায়ন';
        let html = '<table class="dhajjo-table"><thead><tr><th>বিষয়</th><th>টার্গেট</th><th>বাস্তবায়ন</th><th>বাস্তবায়নের হার</th></tr></thead><tbody>';
        homePlanRows_(res.data).forEach(function (r) {
          if (r.sec) { html += '<tr class="plan-sec-row"><td colspan="4">' + escapeHtml(r.sec) + '</td></tr>'; return; }
          const rate = planRate_(r.target, r.actual);
          const bar = rate === null ? '' : '<div class="plan-bar"><span style="width:' + Math.min(100, rate) + '%"></span></div>';
          html += '<tr><td>' + escapeHtml(r.label) + '</td><td>' + toBnNumber(r.target) + '</td><td>' + toBnNumber(r.actual) + '</td>' +
            '<td>' + (rate === null ? '—' : toBnNumber(rate) + '%') + bar + '</td></tr>';
        });
        document.getElementById('homePlanTable').innerHTML = html + '</tbody></table>';
      })
      .withFailureHandler(function () { /* ড্যাশবোর্ডের অন্য অংশ যেন না আটকায় */ })
      .getPorikolponaOverview(year || '');
  }

  function printHomePlan_() {
    if (!_homePlan_) { showToast('প্রিন্ট করার মতো পরিকল্পনা নেই', 'error'); return; }
    const rows = [];
    homePlanRows_(_homePlan_).forEach(function (r) {
      if (r.sec) { rows.push(['— ' + r.sec + ' —', '', '', '']); return; }
      const rate = planRate_(r.target, r.actual);
      rows.push([r.label, toBnNumber(r.target), toBnNumber(r.actual), rate === null ? '—' : toBnNumber(rate) + '%']);
    });
    printOfficialList_(toBnNumber(_homePlan_.year) + ' সালের পরিকল্পনা ও বাস্তবায়ন',
      'পরিকল্পনা গ্রহণের তারিখ: ' + (_homePlan_.plan.date || '—'),
      ['বিষয়', 'টার্গেট', 'বাস্তবায়ন', 'বাস্তবায়নের হার'], rows, '');
  }

  // ==================== উপশাখা ধার্য্য ====================
  let _selectedUpashakha = null;
  let _upashakhaDhajjoItems = [];

  const UPASHAKHA_DHAJJO_DEFAULT_ITEMS = [
    { name: 'উর্ধতন নিসাব', amount: '', date: '' },
    { name: 'এককালীন', amount: '', date: '' },
    { name: 'নির্বাচনী ফান্ড', amount: '', date: '' },
    { name: 'যাকাত', amount: '', date: '' }
  ];

  function initUpashakhaDhajjo() {
    document.getElementById('upashakhaDhajja-select').addEventListener('change', function () {
      const selectedOption = this.options[this.selectedIndex];
      if (!this.value) {
        document.getElementById('upashakhaDhajjoInfo').style.display = 'none';
        document.getElementById('upashakhaDhajjoHistoryCard').style.display = 'none';
        _selectedUpashakha = null;
        return;
      }
      _selectedUpashakha = {
        id: this.value,
        name: selectedOption.textContent,
        amirName: selectedOption.dataset.amirName || '',
        amirMobile: selectedOption.dataset.amirMobile || ''
      };
      document.getElementById('ud-view-amirName').textContent = _selectedUpashakha.amirName || '—';
      document.getElementById('ud-view-amirMobile').textContent = _selectedUpashakha.amirMobile || '—';
      document.getElementById('upashakhaDhajjoInfo').style.display = 'block';
      document.getElementById('upashakhaDhajjoHistoryCard').style.display = 'block';

      if (!document.getElementById('upashakhaDhajjo-year').value) {
        document.getElementById('upashakhaDhajjo-year').value = new Date().getFullYear();
      }
      loadUpashakhaDhajjoYearRecord();
      loadUpashakhaDhajjoYearSummary();
    });

    document.getElementById('upashakhaDhajjo-year').addEventListener('change', function () {
      if (_selectedUpashakha) loadUpashakhaDhajjoYearRecord();
    });

    document.getElementById('upashakhaDhajjoAddRowBtn').addEventListener('click', function () {
      _upashakhaDhajjoItems.push({ name: '', amount: '', date: '' });
      renderUpashakhaDhajjoTable();
    });

    document.getElementById('upashakhaDhajjoSaveBtn').addEventListener('click', function () { submitUpashakhaDhajjoForm('সংরক্ষণ'); });
    document.getElementById('upashakhaDhajjoUpdateBtn').addEventListener('click', function () { submitUpashakhaDhajjoForm('আপডেট'); });
    document.getElementById('upashakhaDhajjoResetBtn').addEventListener('click', function () {
      _upashakhaDhajjoItems = JSON.parse(JSON.stringify(UPASHAKHA_DHAJJO_DEFAULT_ITEMS));
      renderUpashakhaDhajjoTable();
    });
    document.getElementById('upashakhaDhajjoDeleteBtn').addEventListener('click', deleteUpashakhaDhajjoForm);
    document.getElementById('upashakhaDhajjoPrintBtn').addEventListener('click', printUpashakhaDhajjoForm);
  }

  function loadUpashakhaDhajjoYearRecord() {
    if (!_selectedUpashakha) return;
    const year = document.getElementById('upashakhaDhajjo-year').value;
    const loadingEl = document.getElementById('upashakhaDhajjoLoading');
    loadingEl.style.display = 'inline';

    google.script.run
      .withSuccessHandler(function (res) {
        loadingEl.style.display = 'none';
        if (!res.success) {
          showToast('তথ্য লোড করতে সমস্যা হয়েছে', 'error');
          return;
        }
        _upashakhaDhajjoItems = res.data.items && res.data.items.length ? res.data.items : JSON.parse(JSON.stringify(UPASHAKHA_DHAJJO_DEFAULT_ITEMS));
        renderUpashakhaDhajjoTable();
      })
      .withFailureHandler(function (err) {
        loadingEl.style.display = 'none';
        showToast('তথ্য লোড করতে সমস্যা হয়েছে: ' + err.message, 'error');
      })
      .getUpashakhaDhajjoRecord(_selectedUpashakha.id, _selectedUpashakha.name, year);
  }

  function renderUpashakhaDhajjoTable() {
    const body = document.getElementById('upashakhaDhajjoItemsBody');
    body.innerHTML = '';
    _upashakhaDhajjoItems.forEach(function (item, idx) {
      const tr = document.createElement('tr');

      const nameTd = document.createElement('td');
      nameTd.setAttribute('data-label', 'খাতের নাম');
      const nameInput = document.createElement('input');
      nameInput.type = 'text';
      nameInput.placeholder = 'খাতের নাম';
      nameInput.value = item.name || '';
      nameInput.addEventListener('input', function () { _upashakhaDhajjoItems[idx].name = this.value; });
      nameTd.appendChild(nameInput);

      const amountTd = document.createElement('td');
      amountTd.setAttribute('data-label', 'পরিমাণ (৳)');
      const amountInput = document.createElement('input');
      amountInput.type = 'text';
      amountInput.className = 'amount-input';
      amountInput.placeholder = 'পরিমাণ';
      amountInput.value = item.amount || '';
      amountInput.addEventListener('input', function () { _upashakhaDhajjoItems[idx].amount = this.value; });
      amountTd.appendChild(amountInput);

      const dateTd = document.createElement('td');
      dateTd.setAttribute('data-label', 'তারিখ');
      const dateInput = document.createElement('input');
      dateInput.type = 'date';
      dateInput.value = toInputDate(item.date || '');
      dateInput.addEventListener('input', function () { _upashakhaDhajjoItems[idx].date = formatDateForSheet(this.value); });
      dateTd.appendChild(dateInput);

      const actionTd = document.createElement('td');
      actionTd.setAttribute('data-label', '');
      const removeBtn = document.createElement('button');
      removeBtn.type = 'button';
      removeBtn.className = 'btn btn-danger btn-sm';
      removeBtn.textContent = '✕';
      removeBtn.addEventListener('click', function () {
        _upashakhaDhajjoItems.splice(idx, 1);
        renderUpashakhaDhajjoTable();
      });
      actionTd.appendChild(removeBtn);

      tr.appendChild(nameTd);
      tr.appendChild(amountTd);
      tr.appendChild(dateTd);
      tr.appendChild(actionTd);
      body.appendChild(tr);
    });
  }

  function submitUpashakhaDhajjoForm(actionLabel) {
    if (!_selectedUpashakha) {
      showToast('অনুগ্রহ করে উপশাখা নির্বাচন করুন', 'error');
      return;
    }
    const year = document.getElementById('upashakhaDhajjo-year').value;
    if (!year) {
      showToast('অনুগ্রহ করে বছর লিখুন', 'error');
      return;
    }
    const formData = {
      upashakhaId: _selectedUpashakha.id,
      upashakhaName: _selectedUpashakha.name,
      year: year,
      items: _upashakhaDhajjoItems
    };
    google.script.run
      .withSuccessHandler(function (res) {
        if (res.success) {
          showToast(actionLabel + ' সম্পন্ন হয়েছে', 'success');
          loadUpashakhaDhajjoYearRecord();
          loadUpashakhaDhajjoYearSummary();
        } else {
          showToast('সমস্যা হয়েছে: ' + res.error, 'error');
        }
      })
      .withFailureHandler(function (err) {
        showToast('সমস্যা হয়েছে: ' + err.message, 'error');
      })
      .saveUpashakhaDhajjoRecord(formData);
  }

  function deleteUpashakhaDhajjoForm() {
    if (!_selectedUpashakha) return;
    const year = document.getElementById('upashakhaDhajjo-year').value;
    if (!confirm('এই বছরের (' + year + ') ধার্য্যের তথ্য মুছে ফেলা হবে। নিশ্চিত?')) return;

    google.script.run
      .withSuccessHandler(function (res) {
        if (res.success) {
          showToast(res.message, 'success');
          _upashakhaDhajjoItems = JSON.parse(JSON.stringify(UPASHAKHA_DHAJJO_DEFAULT_ITEMS));
          renderUpashakhaDhajjoTable();
          loadUpashakhaDhajjoYearSummary();
        } else {
          showToast('সমস্যা হয়েছে: ' + res.error, 'error');
        }
      })
      .withFailureHandler(function (err) {
        showToast('সমস্যা হয়েছে: ' + err.message, 'error');
      })
      .deleteUpashakhaDhajjoRecord(_selectedUpashakha.id, year);
  }

  function loadUpashakhaDhajjoYearSummary() {
    if (!_selectedUpashakha) return;
    const box = document.getElementById('upashakhaDhajjoYearSummaryList');
    box.innerHTML = '<div class="no-result">লোড হচ্ছে...</div>';
    google.script.run
      .withSuccessHandler(function (res) {
        if (!res.success || !res.data.length) {
          box.innerHTML = '<div class="no-result">কোনো তথ্য নেই</div>';
          return;
        }
        box.innerHTML = '';
        res.data.forEach(function (rec) {
          const total = (rec.items || []).reduce(function (sum, it) { return sum + (parseFloat(it.amount) || 0); }, 0);
          const div = document.createElement('div');
          div.className = 'year-summary-item';
          div.innerHTML =
            '<span class="ys-year">' + escapeHtml(String(rec.year)) + '</span>' +
            '<span>' + (rec.items || []).length + 'টি খাত</span>' +
            '<span class="ys-total">মোট: ৳' + escapeHtml(String(total)) + '</span>';
          box.appendChild(div);
        });
      })
      .withFailureHandler(function () {
        box.innerHTML = '<div class="no-result">লোড করতে সমস্যা হয়েছে</div>';
      })
      .getUpashakhaDhajjoByUpashakha(_selectedUpashakha.id);
  }

  function printUpashakhaDhajjoForm() {
    document.getElementById('udprint-name').textContent = _selectedUpashakha ? _selectedUpashakha.name : '—';
    document.getElementById('udprint-year').textContent = document.getElementById('upashakhaDhajjo-year').value || '';

    const table = document.getElementById('udprint-table');
    table.innerHTML = '<tr><td class="p-label">খাতের নাম</td><td class="p-label">পরিমাণ (৳)</td><td class="p-label">তারিখ</td></tr>';
    _upashakhaDhajjoItems.forEach(function (item) {
      const tr = document.createElement('tr');
      tr.innerHTML =
        '<td>' + escapeHtml(item.name) + '</td>' +
        '<td>৳' + escapeHtml(String(item.amount || 0)) + '</td>' +
        '<td>' + escapeHtml(item.date || '—') + '</td>';
      table.appendChild(tr);
    });

    printViaWindow('upashakhaDhajjoPrintTemplate');
  }

  // ==================== উপশাখা এন্ট্রি ফরম ====================
  function initUpashakhaEntry() {
    document.getElementById('uentrySaveBtn').addEventListener('click', saveUentry_);
    document.getElementById('uentryResetBtn').addEventListener('click', resetUentryForm);
    document.getElementById('uentryPrintBtn').addEventListener('click', printUentryList);
  }

  // সংরক্ষণ বাটন: নতুন হলে "সংরক্ষণ", তালিকা থেকে এডিট করলে "আপডেট"
  function setUentryMode_(isEdit) {
    document.getElementById('uentrySaveBtn').textContent = isEdit ? '🔄 আপডেট' : '💾 সংরক্ষণ';
  }

  // এন্ট্রির মান এখন আলাদা ফিল্ড নয় — মূল শাখার মান অনুযায়ী স্বয়ংক্রিয়ভাবে বসে
  let _uentryEditLevel = '';

  function saveUentry_() {
    const id = document.getElementById('uentry-id').value;
    const autoLevel = UPASHAKHA_MENU_NAMES_[normLevel_(_mainBranchLevel)] || '';
    const formData = {
      id: id,
      name: document.getElementById('uentry-name').value,
      area: document.getElementById('uentry-area').value.trim(),
      // এডিটের সময় আগের মান অপরিবর্তিত থাকে (পুরনো ডাটা ঠিক রাখতে)
      level: (id && _uentryEditLevel) ? _uentryEditLevel : autoLevel
    };
    if (!formData.name) { showToast('অনুগ্রহ করে উপশাখার নাম লিখুন', 'error'); return; }
    if (!formData.level) { showToast('অনুগ্রহ করে আগে শাখা সেটাপ থেকে মূল শাখার মান নির্ধারণ করুন', 'error'); return; }

    const btn = document.getElementById('uentrySaveBtn');
    btn.disabled = true;
    google.script.run
      .withSuccessHandler(function (res) {
        btn.disabled = false;
        if (res.success) {
          showToast(res.message, 'success');
          resetUentryForm();
          // আপডেটের পর ফরম বন্ধ; নতুন এন্ট্রির পর খোলা থাকে যাতে পরপর আরও যোগ করা যায়
          if (id) setFormCardOpen_('uentryFormCard', 'uentryFormToggleBtn', false, false);
          loadUpashakhaListForSelects();
        } else {
          showToast('সমস্যা হয়েছে: ' + res.error, 'error');
        }
      })
      .withFailureHandler(function (err) {
        btn.disabled = false;
        showToast('সমস্যা হয়েছে: ' + err.message, 'error');
      })
      .saveUpashakhaEntry(formData);
  }

  function resetUentryForm() {
    document.getElementById('uentry-id').value = '';
    document.getElementById('uentry-name').value = '';
    document.getElementById('uentry-area').value = '';
    _uentryEditLevel = '';
    setUentryMode_(false);
  }

  function renderUentryList() {
    const box = document.getElementById('uentryList');
    const countEl = document.getElementById('uentryCount');
    if (!box) return;
    if (!_upashakhaList.length) {
      box.innerHTML = '<div class="no-result">কোনো উপশাখা নেই</div>';
      countEl.textContent = '';
      return;
    }
    countEl.textContent = '(মোট ' + toBnNumber(_upashakhaList.length) + 'টি)';
    let html = '<div class="list-scroll compact"><table class="dhajjo-table"><thead><tr><th>ক্রম</th><th>উপশাখার নাম</th><th>এরিয়া</th><th>অ্যাকশন</th></tr></thead><tbody>';
    _upashakhaList.forEach(function (u, idx) {
      html += '<tr><td>' + toBnNumber(idx + 1) + '</td><td>' + escapeHtml(u.name) + '</td><td>' + escapeHtml(u.area || '—') + '</td>' +
        '<td><button type="button" class="icon-btn" data-act="edit" data-idx="' + idx + '" title="এডিট" aria-label="এডিট">✏️</button> ' +
        '<button type="button" class="icon-btn" data-act="delete" data-idx="' + idx + '" title="ডিলেট" aria-label="ডিলেট">🗑️</button></td></tr>';
    });
    box.innerHTML = html + '</tbody></table></div>';
    box.querySelectorAll('button[data-act]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const u = _upashakhaList[parseInt(btn.getAttribute('data-idx'), 10)];
        if (!u) return;
        if (btn.getAttribute('data-act') === 'edit') {
          document.getElementById('uentry-id').value = u.id;
          document.getElementById('uentry-name').value = u.name || '';
          document.getElementById('uentry-area').value = u.area || '';
          _uentryEditLevel = u.level || '';
          setUentryMode_(true);
          setFormCardOpen_('uentryFormCard', 'uentryFormToggleBtn', true, true);
        } else {
          deleteUentry_(u);
        }
      });
    });
  }

  function deleteUentry_(u) {
    if (!confirm('আপনি কি নিশ্চিত "' + u.name + '" উপশাখাটি মুছে ফেলতে চান?')) return;
    google.script.run
      .withSuccessHandler(function (res) {
        if (res.success) {
          showToast(res.message, 'success');
          if (document.getElementById('uentry-id').value === String(u.id)) resetUentryForm();
          loadUpashakhaListForSelects();
        } else {
          showToast('সমস্যা হয়েছে: ' + res.error, 'error');
        }
      })
      .withFailureHandler(function (err) { showToast('সমস্যা হয়েছে: ' + err.message, 'error'); })
      .deleteUpashakha(u.id);
  }

  function printUentryList() {
    if (!_upashakhaList.length) { showToast('প্রিন্ট করার মতো কোনো উপশাখা নেই', 'error'); return; }
    document.getElementById('uentryprint-orgName').textContent = document.getElementById('headerBranchName').textContent;
    const subParts = [_mainBranchLevel, (_branchViewData && _branchViewData.address) || ''].filter(Boolean);
    const subEl = document.getElementById('uentryprint-sub');
    subEl.textContent = subParts.join(' | ');
    subEl.style.display = subParts.length ? 'block' : 'none';
    document.getElementById('uentryprint-date').textContent = 'তারিখ: ' + new Date().toLocaleDateString('bn-BD', { year: 'numeric', month: 'long', day: 'numeric' });

    let rows = '<thead><tr><th class="col-serial">ক্রম</th><th>উপশাখার নাম</th><th>এরিয়া</th></tr></thead><tbody>';
    _upashakhaList.forEach(function (u, idx) {
      rows += '<tr><td class="col-serial">' + toBnNumber(idx + 1) + '</td><td>' + escapeHtml(u.name) + '</td><td>' + escapeHtml(u.area || '—') + '</td></tr>';
    });
    document.getElementById('uentryprint-table').innerHTML = rows + '</tbody>';
    document.getElementById('uentryprint-total').textContent = 'মোট উপশাখা: ' + toBnNumber(_upashakhaList.length) + 'টি';
    printViaWindow('uentryPrintTemplate');
  }

  // ==================== বায়তুলমাল: সাধারণ হেল্পার ====================
  function populateSimpleUpashakhaSelect(selectId, useNameAsValue) {
    const select = document.getElementById(selectId);
    if (!select) return;
    const currentValue = select.value;
    select.innerHTML = '<option value="">নির্বাচন করুন</option>';
    _upashakhaListWithMain.forEach(function (u) {
      const opt = document.createElement('option');
      opt.value = useNameAsValue ? u.name : u.id;
      opt.textContent = u.name + (u.level ? ' (' + u.level + ')' : '');
      select.appendChild(opt);
    });
    if (currentValue) select.value = currentValue;
  }

  // ==================== বায়তুলমাল: জনশক্তি আয় ====================
  let _jiData = [];

  function initJonoshoktiIncome() {
    bindDataToggle_('jiLoadBtn',
      function () { return isBlockShown_('jiMemberListWrap'); },
      function () { document.getElementById('jiMemberListWrap').style.display = 'none'; },
      loadJonoshoktiIncomeList, '🔍 তালিকা দেখুন', '✖ তালিকা বন্ধ করুন');
    document.getElementById('jiSaveBtn').addEventListener('click', function () { submitJonoshoktiIncome('সংরক্ষণ'); });
    document.getElementById('jiUpdateBtn').addEventListener('click', function () { submitJonoshoktiIncome('আপডেট'); });
    document.getElementById('jiResetBtn').addEventListener('click', loadJonoshoktiIncomeList);
    document.getElementById('jiPrintBtn').addEventListener('click', printJonoshoktiIncome);
  }

  function loadJonoshoktiIncomeList() {
    const branch = document.getElementById('ji-branch').value;
    const maan = document.getElementById('ji-maan').value;
    const year = document.getElementById('ji-year').value;
    const month = document.getElementById('ji-month').value;
    if (!branch || !maan || !year || !month) {
      showToast('অনুগ্রহ করে মাস/বছর, শাখা ও মান নির্বাচন করুন', 'error');
      return;
    }
    const listBox = document.getElementById('jiMemberList');
    listBox.innerHTML = '<div class="no-result">লোড হচ্ছে...</div>';
    document.getElementById('jiMemberListWrap').style.display = 'block';

    google.script.run
      .withSuccessHandler(function (res) {
        if (!res.success) {
          listBox.innerHTML = '<div class="no-result">তথ্য লোড করতে সমস্যা হয়েছে</div>';
          return;
        }
        _jiData = res.data;
        renderJonoshoktiIncomeList();
      })
      .withFailureHandler(function (err) {
        listBox.innerHTML = '<div class="no-result">সমস্যা হয়েছে: ' + err.message + '</div>';
      })
      .getJonoshoktiIncomeList(branch, maan, year, month);
  }

  function renderJonoshoktiIncomeList() {
    const listBox = document.getElementById('jiMemberList');
    if (!_jiData.length) {
      listBox.innerHTML = '<div class="no-result">এই শাখা ও মানের কোনো সদস্য পাওয়া যায়নি</div>';
      return;
    }
    listBox.innerHTML = '';
    _jiData.forEach(function (m, mIdx) {
      const wrap = document.createElement('div');
      wrap.style.marginBottom = '18px';
      wrap.innerHTML = '<h4 class="sub-title" style="font-size:14px;">' + toBnNumber(mIdx + 1) + '. ' + escapeHtml(m.name) + '</h4>';

      const table = document.createElement('table');
      table.className = 'dhajjo-table';
      table.innerHTML = '<thead><tr><th>খাতের নাম</th><th>ধার্য্য</th><th>পরিশোধ</th><th>বকেয়া</th><th>এখন পরিশোধ</th></tr></thead>';
      const tbody = document.createElement('tbody');

      if (!m.khats.length) {
        const tr = document.createElement('tr');
        tr.innerHTML = '<td colspan="5" data-label="">এই সদস্যের কোনো ধার্য্য নেই</td>';
        tbody.appendChild(tr);
      }

      m.khats.forEach(function (k, kIdx) {
        const tr = document.createElement('tr');
        tr.innerHTML =
          '<td data-label="খাতের নাম">' + escapeHtml(k.khatName) + (k.readOnly ? '<span class="khat-sub">(প্রকাশনা বিক্রয় থেকে)</span>' : '') + '</td>' +
          '<td data-label="ধার্য্য">৳' + escapeHtml(String(k.dhajjo)) + '</td>' +
          '<td data-label="পরিশোধ">৳' + escapeHtml(String(k.paid)) + '</td>' +
          '<td data-label="বকেয়া">৳' + escapeHtml(String(k.due)) + '</td>';
        if (k.readOnly) {
          const naTd = document.createElement('td');
          naTd.setAttribute('data-label', 'এখন পরিশোধ');
          naTd.innerHTML = '<span style="color:#888; font-size:12px;">বিক্রয় ফরমে সমন্বয় করুন</span>';
          tr.appendChild(naTd);
          tbody.appendChild(tr);
          return;
        }
        const payTd = document.createElement('td');
        payTd.setAttribute('data-label', 'এখন পরিশোধ');
        const payInput = document.createElement('input');
        payInput.type = 'text';
        payInput.className = 'amount-input';
        payInput.placeholder = 'পরিমাণ';
        payInput.dataset.memberIdx = mIdx;
        payInput.dataset.khatIdx = kIdx;
        payTd.appendChild(payInput);
        tr.appendChild(payTd);
        tbody.appendChild(tr);
      });

      table.appendChild(tbody);
      wrap.appendChild(table);
      listBox.appendChild(wrap);
    });
  }

  function submitJonoshoktiIncome(actionLabel) {
    const branch = document.getElementById('ji-branch').value;
    const maan = document.getElementById('ji-maan').value;
    const year = document.getElementById('ji-year').value;
    const month = document.getElementById('ji-month').value;
    const today = new Date().toISOString().split('T')[0];
    const dateStr = formatDateForSheet(today);

    const payments = [];
    document.querySelectorAll('#jiMemberList input[data-member-idx]').forEach(function (input) {
      const amount = input.value;
      if (amount && parseFloat(amount) > 0) {
        const mIdx = parseInt(input.dataset.memberIdx, 10);
        const kIdx = parseInt(input.dataset.khatIdx, 10);
        const member = _jiData[mIdx];
        const khat = member.khats[kIdx];
        payments.push({ memberId: member.memberId, memberName: member.name, khatName: khat.khatName, amount: amount, date: dateStr });
      }
    });

    if (!payments.length) {
      showToast('অনুগ্রহ করে অন্তত একটি "এখন পরিশোধ" ঘরে পরিমাণ লিখুন', 'error');
      return;
    }

    google.script.run
      .withSuccessHandler(function (res) {
        if (res.success) {
          showToast(actionLabel + ' সম্পন্ন হয়েছে', 'success');
          loadJonoshoktiIncomeList();
        } else {
          showToast('সমস্যা হয়েছে: ' + res.error, 'error');
        }
      })
      .withFailureHandler(function (err) {
        showToast('সমস্যা হয়েছে: ' + err.message, 'error');
      })
      .saveJonoshoktiIncomePayments({ branch: branch, maan: maan, year: year, month: month, payments: payments });
  }

  function printJonoshoktiIncome() {
    document.getElementById('jiprint-monthYear').textContent = document.getElementById('ji-month').value + ' ' + document.getElementById('ji-year').value;
    document.getElementById('jiprint-branch').textContent = document.getElementById('ji-branch').value || '—';
    document.getElementById('jiprint-maan').textContent = document.getElementById('ji-maan').value || '—';

    const content = document.getElementById('jiprint-content');
    let html = '';
    _jiData.forEach(function (m, idx) {
      html += '<h4 style="margin:14px 0 6px;">' + (idx + 1) + '. ' + escapeHtml(m.name) + '</h4>';
      html += '<table class="print-table"><tr><td class="p-label">খাতের নাম</td><td class="p-label">ধার্য্য</td><td class="p-label">পরিশোধ</td><td class="p-label">বকেয়া</td></tr>';
      m.khats.forEach(function (k) {
        html += '<tr><td>' + escapeHtml(k.khatName) + '</td><td>৳' + k.dhajjo + '</td><td>৳' + k.paid + '</td><td>৳' + k.due + '</td></tr>';
      });
      html += '</table>';
    });
    content.innerHTML = html;

    printViaWindow('jiPrintTemplate');
  }

  // ==================== বায়তুলমাল: উপশাখা আয় ====================
  let _uiSelectedId = '';
  let _uiSelectedName = '';
  let _uiItems = [];

  function initUpashakhaIncome() {
    document.getElementById('ui-upashakha').addEventListener('change', function () {
      const selectedOption = this.options[this.selectedIndex];
      if (!this.value) {
        document.getElementById('uiTableWrap').style.display = 'none';
        _uiSelectedId = '';
        return;
      }
      _uiSelectedId = this.value;
      _uiSelectedName = selectedOption.textContent;
      document.getElementById('uiTableWrap').style.display = 'block';
      loadUpashakhaIncomeList();
    });
    document.getElementById('ui-month').addEventListener('change', function () { if (_uiSelectedId) loadUpashakhaIncomeList(); });
    document.getElementById('ui-year').addEventListener('change', function () { if (_uiSelectedId) loadUpashakhaIncomeList(); });

    document.getElementById('uiCloseBtn').addEventListener('click', function () {
      document.getElementById('uiTableWrap').style.display = 'none';
      document.getElementById('ui-upashakha').value = '';
      _uiSelectedId = '';
    });
    document.getElementById('uiSaveBtn').addEventListener('click', function () { submitUpashakhaIncome('সংরক্ষণ'); });
    document.getElementById('uiUpdateBtn').addEventListener('click', function () { submitUpashakhaIncome('আপডেট'); });
    document.getElementById('uiResetBtn').addEventListener('click', loadUpashakhaIncomeList);
    document.getElementById('uiPrintBtn').addEventListener('click', printUpashakhaIncome);
  }

  function loadUpashakhaIncomeList() {
    const year = document.getElementById('ui-year').value;
    const month = document.getElementById('ui-month').value;
    const body = document.getElementById('uiItemsBody');
    body.innerHTML = '<tr><td colspan="5" data-label="">লোড হচ্ছে...</td></tr>';

    google.script.run
      .withSuccessHandler(function (res) {
        if (!res.success) {
          body.innerHTML = '<tr><td colspan="5" data-label="">তথ্য লোড করতে সমস্যা হয়েছে</td></tr>';
          return;
        }
        _uiItems = res.data;
        renderUpashakhaIncomeTable();
      })
      .withFailureHandler(function (err) {
        body.innerHTML = '<tr><td colspan="5" data-label="">সমস্যা হয়েছে: ' + err.message + '</td></tr>';
      })
      .getUpashakhaIncomeList(_uiSelectedId, _uiSelectedName, year, month);
  }

  function renderUpashakhaIncomeTable() {
    const body = document.getElementById('uiItemsBody');
    body.innerHTML = '';
    if (!_uiItems.length) {
      body.innerHTML = '<tr><td colspan="5" data-label="">এই উপশাখার কোনো ধার্য্য নেই</td></tr>';
      return;
    }
    _uiItems.forEach(function (item, idx) {
      const tr = document.createElement('tr');
      tr.innerHTML =
        '<td data-label="খাতের নাম">' + escapeHtml(item.khatName) + (item.readOnly ? '<span class="khat-sub">(প্রকাশনা বিক্রয় থেকে)</span>' : '') + '</td>' +
        '<td data-label="ধার্য্য">৳' + escapeHtml(String(item.dhajjo)) + '</td>' +
        '<td data-label="পরিশোধ">৳' + escapeHtml(String(item.paid)) + '</td>' +
        '<td data-label="বকেয়া">৳' + escapeHtml(String(item.due)) + '</td>';
      if (item.readOnly) {
        const naTd = document.createElement('td');
        naTd.setAttribute('data-label', 'এখন পরিশোধ');
        naTd.innerHTML = '<span style="color:#888; font-size:12px;">বিক্রয় ফরমে সমন্বয় করুন</span>';
        tr.appendChild(naTd);
        body.appendChild(tr);
        return;
      }
      const payTd = document.createElement('td');
      payTd.setAttribute('data-label', 'এখন পরিশোধ');
      const payInput = document.createElement('input');
      payInput.type = 'text';
      payInput.className = 'amount-input';
      payInput.placeholder = 'পরিমাণ';
      payInput.dataset.idx = idx;
      payTd.appendChild(payInput);
      tr.appendChild(payTd);
      body.appendChild(tr);
    });
  }

  function submitUpashakhaIncome(actionLabel) {
    if (!_uiSelectedId) {
      showToast('অনুগ্রহ করে উপশাখা নির্বাচন করুন', 'error');
      return;
    }
    const year = document.getElementById('ui-year').value;
    const month = document.getElementById('ui-month').value;
    const today = new Date().toISOString().split('T')[0];
    const dateStr = formatDateForSheet(today);

    const payments = [];
    document.querySelectorAll('#uiItemsBody input[data-idx]').forEach(function (input) {
      const amount = input.value;
      if (amount && parseFloat(amount) > 0) {
        const idx = parseInt(input.dataset.idx, 10);
        payments.push({ khatName: _uiItems[idx].khatName, amount: amount, date: dateStr });
      }
    });

    if (!payments.length) {
      showToast('অনুগ্রহ করে অন্তত একটি "এখন পরিশোধ" ঘরে পরিমাণ লিখুন', 'error');
      return;
    }

    google.script.run
      .withSuccessHandler(function (res) {
        if (res.success) {
          showToast(actionLabel + ' সম্পন্ন হয়েছে', 'success');
          loadUpashakhaIncomeList();
        } else {
          showToast('সমস্যা হয়েছে: ' + res.error, 'error');
        }
      })
      .withFailureHandler(function (err) {
        showToast('সমস্যা হয়েছে: ' + err.message, 'error');
      })
      .saveUpashakhaIncomePayments({ upashakhaId: _uiSelectedId, upashakhaName: _uiSelectedName, year: year, month: month, payments: payments });
  }

  function printUpashakhaIncome() {
    document.getElementById('uiprint-monthYear').textContent = document.getElementById('ui-month').value + ' ' + document.getElementById('ui-year').value;
    document.getElementById('uiprint-name').textContent = _uiSelectedName || '—';

    const table = document.getElementById('uiprint-table');
    let rows = '<tr><td class="p-label">খাতের নাম</td><td class="p-label">ধার্য্য</td><td class="p-label">পরিশোধ</td><td class="p-label">বকেয়া</td></tr>';
    _uiItems.forEach(function (item) {
      rows += '<tr><td>' + escapeHtml(item.khatName) + '</td><td>৳' + item.dhajjo + '</td><td>৳' + item.paid + '</td><td>৳' + item.due + '</td></tr>';
    });
    table.innerHTML = rows;

    printViaWindow('uiPrintTemplate');
  }

  // ==================== স্টীকার (PNG তৈরি, তালিকা, শেয়ার) ====================
  let _stkApi_ = null;

  const STK_DAYS_ = ['রবিবার', 'সোমবার', 'মঙ্গলবার', 'বুধবার', 'বৃহস্পতিবার', 'শুক্রবার', 'শনিবার'];
  const STK_MONTHS_ = ['জানুয়ারি', 'ফেব্রুয়ারি', 'মার্চ', 'এপ্রিল', 'মে', 'জুন', 'জুলাই', 'আগস্ট', 'সেপ্টেম্বর', 'অক্টোবর', 'নভেম্বর', 'ডিসেম্বর'];

  // "dd/MM/yyyy" → Date
  function stkParseDate_(s) {
    const p = String(s || '').split('/');
    if (p.length !== 3) return null;
    const d = new Date(parseInt(p[2], 10), parseInt(p[1], 10) - 1, parseInt(p[0], 10));
    return isNaN(d.getTime()) ? null : d;
  }

  function stkDayName_(dateStr) {
    const d = stkParseDate_(dateStr);
    return d ? STK_DAYS_[d.getDay()] : '';
  }

  function stkDateBn_(dateStr) {
    const d = stkParseDate_(dateStr);
    if (!d) return '';
    return toBnNumber(d.getDate()) + ' ' + STK_MONTHS_[d.getMonth()] + ' ' + toBnNumber(d.getFullYear());
  }

  // "HH:mm" → ঘণ্টা পূর্ণ হলে "সকাল ৮.০০ টা", মিনিট থাকলে "সকাল ৮.৩০ মিনিট"
  function stkTimeBn_(t) {
    const m = String(t || '').match(/^(\d{1,2}):(\d{2})/);
    if (!m) return String(t || '');
    const h24 = parseInt(m[1], 10);
    const min = parseInt(m[2], 10);
    let period = 'রাত';
    if (h24 >= 4 && h24 < 12) period = 'সকাল';
    else if (h24 >= 12 && h24 < 15) period = 'দুপুর';
    else if (h24 >= 15 && h24 < 18) period = 'বিকাল';
    else if (h24 >= 18 && h24 < 20) period = 'সন্ধ্যা';
    let h12 = h24 % 12;
    if (h12 === 0) h12 = 12;
    const mm = toBnNumber(min < 10 ? '0' + min : String(min));
    return period + ' ' + toBnNumber(h12) + '.' + mm + (min === 0 ? ' টা' : ' মিনিট');
  }

  function stkWhen_(rec) {
    const parts = [];
    if (rec.day) parts.push(rec.day);
    const dt = stkDateBn_(rec.date);
    if (dt) parts.push(dt);
    let s = parts.join(', ');
    const tm = stkTimeBn_(rec.time);
    if (tm) s += (s ? ', ' : '') + tm;
    return s;
  }

  // canvas-এ শব্দ ভেঙে লাইন তৈরি
  function stkWrap_(ctx, text, maxW) {
    const words = String(text || '').split(/\s+/).filter(Boolean);
    const lines = [];
    let cur = '';
    words.forEach(function (w) {
      const test = cur ? cur + ' ' + w : w;
      if (ctx.measureText(test).width <= maxW || !cur) cur = test;
      else { lines.push(cur); cur = w; }
    });
    if (cur) lines.push(cur);
    return lines;
  }

  const STK_FONT_ = '"Noto Sans Bengali","Kalpurush","SolaimanLipi","Nirmala UI","Vrinda","Hind Siliguri",sans-serif';

  // স্টীকার আঁকা: rec = {title, delegate, date, day, time, venue, width, height}, maxSide = সর্বোচ্চ পিক্সেল
  function stkRender_(rec, maxSide) {
    const wIn = Math.min(20, Math.max(1, parseFloat(rec.width) || 4));
    const hIn = Math.min(20, Math.max(1, parseFloat(rec.height) || 4));
    let dpi = 300;
    const longSide = Math.max(wIn, hIn) * dpi;
    const cap = maxSide || 4000;
    if (longSide > cap) dpi = cap / Math.max(wIn, hIn);
    const W = Math.max(40, Math.round(wIn * dpi));
    const H = Math.max(40, Math.round(hIn * dpi));

    const canvas = document.createElement('canvas');
    canvas.width = W; canvas.height = H;
    const ctx = canvas.getContext('2d');

    // পটভূমি + বর্ডার
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, W, H);
    const pad = Math.round(Math.min(W, H) * 0.05);
    ctx.lineWidth = Math.max(2, Math.round(Math.min(W, H) * 0.012));
    ctx.strokeStyle = '#0b2a5b';
    ctx.strokeRect(ctx.lineWidth / 2, ctx.lineWidth / 2, W - ctx.lineWidth, H - ctx.lineWidth);
    ctx.lineWidth = Math.max(1, Math.round(Math.min(W, H) * 0.004));
    ctx.strokeStyle = '#2e7d32';
    const g = Math.round(Math.min(W, H) * 0.025);
    ctx.strokeRect(g, g, W - 2 * g, H - 2 * g);

    // লেখার চারপাশের ফাঁকা জায়গা: ওপরে-নিচে একটু বেশি, ডানে-বামেও বেশি
    const padX = Math.round(Math.min(W, H) * 0.095);
    const padTop = Math.round(Math.min(W, H) * 0.095);
    const padBottom = Math.round(Math.min(W, H) * 0.07);
    const innerW = W - 2 * padX;
    const innerH = H - padTop - padBottom;

    const delegate = String(rec.delegate || '').trim();
    const venue = String(rec.venue || '').trim();
    const dateBn = stkDateBn_(rec.date);
    const dayName = String(rec.day || '').trim();
    const timeBn = stkTimeBn_(rec.time);

    // মূল লেখায় "আগামী" এর পর তারিখ (দিন); নিচে সময় ও স্থান (লেবেল বোল্ড)
    const para1 = 'আসসালামু আলাইকুম ওয়ারাহমাতুল্লাহ। সম্মানিত ' + (delegate ? delegate + ' ' : '')
      + 'ভাইয়েরা, আগামী ' + dateBn + (dayName ? ' (' + dayName + ')' : '') + ' ' + (rec.title || '') + ' অনুষ্ঠিত হবে, ইনশাআল্লাহ।';
    const infoItems = [];
    if (timeBn) infoItems.push({ label: 'সময়:', value: timeBn });
    if (venue) infoItems.push({ label: 'স্থান:', value: venue });
    const para2 = 'যথা সময়ে সকলকে উপস্থিত থাকার অনুরোধ করছি।';

    // ফন্ট সাইজ এমনভাবে বের করা যাতে সব লেখা উচ্চতায় ঢোকে
    function layout(base) {
      const blocks = [];
      function add(text, scale, bold, color, justify, gapAfter) {
        ctx.font = (bold ? 'bold ' : '') + Math.round(base * scale) + 'px ' + STK_FONT_;
        const lines = stkWrap_(ctx, text, innerW);
        blocks.push({ lines: lines, size: Math.round(base * scale), bold: bold, color: color, justify: !!justify, lh: base * scale * 1.45, gapAfter: base * gapAfter });
      }
      function addInfo(item, gapAfter) {
        const size = Math.round(base);
        ctx.font = 'bold ' + size + 'px ' + STK_FONT_;
        const labelW = ctx.measureText(item.label + ' ').width;
        ctx.font = size + 'px ' + STK_FONT_;
        const lines = stkWrap_(ctx, item.value, Math.max(innerW - labelW, innerW * 0.3));
        blocks.push({ lines: lines, size: size, bold: false, color: '#222', justify: false, lh: base * 1.45, gapAfter: base * gapAfter, label: item.label, labelW: labelW });
      }
      add(rec.title || '', 1.5, true, '#0b2a5b', false, 0.4);   // শিরোনাম (নিচে রেখা)
      add(para1, 1, false, '#222', true, 0.45);
      infoItems.forEach(function (it, i) { addInfo(it, i === infoItems.length - 1 ? 0.45 : 0.08); });
      add(para2, 1, false, '#222', true, 0);
      let total = 0;
      blocks.forEach(function (b) { total += b.lines.length * b.lh + b.gapAfter; });
      return { blocks: blocks, total: total };
    }

    let lo = 8, hi = Math.round(Math.min(W, H) * 0.12), best = null;
    for (let i = 0; i < 14; i++) {
      const mid = (lo + hi) / 2;
      const L = layout(mid);
      if (L.total <= innerH) { best = L; lo = mid; } else { hi = mid; }
    }
    if (!best) best = layout(lo);

    // ওপর থেকে নির্দিষ্ট ফাঁক রেখে শুরু; জায়গা বাড়তি থাকলে মাঝ বরাবর
    let y = padTop + Math.max(0, (innerH - best.total) / 2);
    ctx.textBaseline = 'top';
    best.blocks.forEach(function (b, bi) {
      ctx.font = (b.bold ? 'bold ' : '') + b.size + 'px ' + STK_FONT_;
      ctx.fillStyle = b.color;
      b.lines.forEach(function (ln, li) {
        const isLast = li === b.lines.length - 1;
        if (b.label) {
          // সময়/স্থান: লেবেল বোল্ড, পরের লাইনগুলো লেবেলের সমান ভেতরে
          ctx.textAlign = 'left';
          if (li === 0) {
            ctx.font = 'bold ' + b.size + 'px ' + STK_FONT_;
            ctx.fillText(b.label, padX, y);
            ctx.font = b.size + 'px ' + STK_FONT_;
          }
          ctx.fillText(ln, padX + b.labelW, y);
        } else if (b.justify && !isLast && ln.indexOf(' ') > -1) {
          // জাস্টিফাই: শব্দের মাঝের ফাঁক সমানভাবে বাড়িয়ে দুই পাশ বরাবর সাজানো
          const words = ln.split(' ');
          let wordsW = 0;
          words.forEach(function (w) { wordsW += ctx.measureText(w).width; });
          const space = (innerW - wordsW) / (words.length - 1);
          let x = padX;
          ctx.textAlign = 'left';
          words.forEach(function (w) { ctx.fillText(w, x, y); x += ctx.measureText(w).width + space; });
        } else if (b.justify) {
          ctx.textAlign = 'left'; ctx.fillText(ln, padX, y);
        } else {
          ctx.textAlign = 'center'; ctx.fillText(ln, W / 2, y);
        }
        y += b.lh;
      });
      // শিরোনামের নিচে রেখা: লেখার খুব কাছে, নিচে আরেকটু ফাঁক
      if (bi === 0) {
        const ly = y - b.size * 0.12;
        ctx.strokeStyle = '#2e7d32';
        ctx.lineWidth = Math.max(1, Math.round(b.size * 0.06));
        ctx.beginPath();
        ctx.moveTo(padX + innerW * 0.2, ly);
        ctx.lineTo(W - padX - innerW * 0.2, ly);
        ctx.stroke();
      }
      y += b.gapAfter;
    });
    return canvas;
  }

  function stkBlob_(rec) {
    return new Promise(function (resolve, reject) {
      const run = function () {
        try {
          stkRender_(rec, 4000).toBlob(function (b) { b ? resolve(b) : reject(new Error('ছবি তৈরি করা যায়নি')); }, 'image/png');
        } catch (e) { reject(e); }
      };
      if (document.fonts && document.fonts.ready) document.fonts.ready.then(run); else run();
    });
  }

  function stkFileName_(rec) {
    const base = String(rec.title || 'sticker').replace(/[\\/:*?"<>|]+/g, '').trim().slice(0, 40) || 'sticker';
    return base + '.png';
  }

  function stkShare_(rec) {
    stkBlob_(rec).then(function (blob) {
      const file = new File([blob], stkFileName_(rec), { type: 'image/png' });
      if (navigator.canShare && navigator.canShare({ files: [file] }) && navigator.share) {
        return navigator.share({ files: [file], title: rec.title || 'স্টীকার' }).catch(function (err) {
          if (err && err.name === 'AbortError') return; // ব্যবহারকারী বাতিল করেছে
          throw err;
        });
      }
      // শেয়ার সমর্থিত না হলে ছবিটি ডাউনলোড হবে
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url; a.download = file.name;
      document.body.appendChild(a); a.click(); document.body.removeChild(a);
      setTimeout(function () { URL.revokeObjectURL(url); }, 4000);
      showToast('এই ডিভাইসে সরাসরি শেয়ার সমর্থিত নয় — ছবিটি ডাউনলোড হয়েছে', 'success');
    }).catch(function (err) { showToast('শেয়ার করতে সমস্যা হয়েছে: ' + err.message, 'error'); });
  }

  function initSticker_() {
    let editId = '';
    let all = [];
    let previewRec = null;
    const $ = function (id) { return document.getElementById(id); };

    function reset() {
      editId = '';
      ['stk-title', 'stk-delegate', 'stk-day', 'stk-time', 'stk-venue'].forEach(function (i) { $(i).value = ''; });
      $('stk-date').value = '';
      $('stk-width').value = '4';
      $('stk-height').value = '4';
      $('stkSaveBtn').textContent = '🖼️ তৈরি করুন';
    }

    function readForm() {
      return {
        id: editId,
        title: $('stk-title').value.trim(),
        delegate: $('stk-delegate').value.trim(),
        date: formatDateForSheet($('stk-date').value),
        day: $('stk-day').value.trim(),
        time: $('stk-time').value,
        venue: $('stk-venue').value.trim(),
        width: parseNum($('stk-width').value),
        height: parseNum($('stk-height').value)
      };
    }

    function load() {
      const box = $('stkList');
      box.innerHTML = '<div class="no-result">লোড হচ্ছে...</div>';
      google.script.run
        .withSuccessHandler(function (res) {
          all = (res && res.success && res.data) ? res.data : [];
          renderList();
        })
        .withFailureHandler(function () { box.innerHTML = '<div class="no-result">লোড করতে সমস্যা হয়েছে</div>'; })
        .getStickerList();
    }

    function renderList() {
      const box = $('stkList');
      if (!all.length) { box.innerHTML = '<div class="no-result">কোনো স্টীকার নেই</div>'; $('stkCount').textContent = ''; return; }
      $('stkCount').textContent = '(মোট ' + toBnNumber(all.length) + 'টি)';
      let html = '<table class="dhajjo-table"><thead><tr><th>ক্রম</th><th>কর্মসূচির নাম</th><th>সময়</th><th>সাইজ (ইঞ্চি)</th><th>অ্যাকশন</th></tr></thead><tbody>';
      all.forEach(function (r, idx) {
        html += '<tr><td>' + toBnNumber(idx + 1) + '</td>' +
          '<td class="col-wrap">' + escapeHtml(r.title || '—') + '</td>' +
          '<td class="col-wrap">' + escapeHtml(stkWhen_(r) || '—') + '</td>' +
          '<td>' + escapeHtml(toBnNumber(r.width) + ' × ' + toBnNumber(r.height)) + '</td>' +
          '<td>' + actionIcons_(idx, ['edit', 'delete']).replace('</button> <button', '</button> <button') +
          ' <button type="button" class="icon-btn" data-act="share" data-idx="' + idx + '" title="শেয়ার" aria-label="শেয়ার">📤</button>' +
          ' <button type="button" class="btn btn-outline btn-sm" data-act="preview" data-idx="' + idx + '">👁️ প্রিভিউ</button></td></tr>';
      });
      box.innerHTML = html + '</tbody></table>';
      bindRowActions_(box, all, { edit: editRec, delete: deleteRec, share: stkShare_, preview: openPreview });
    }

    function openPreview(rec) {
      previewRec = rec;
      $('stkPreviewImg').src = stkRender_(rec, 1000).toDataURL('image/png');
      $('stkPreviewModal').style.display = 'flex';
    }

    function editRec(r) {
      editId = r.id;
      $('stk-title').value = r.title || '';
      $('stk-delegate').value = r.delegate || '';
      $('stk-date').value = toInputDate(r.date);
      $('stk-day').value = r.day || '';
      $('stk-time').value = r.time || '';
      $('stk-venue').value = r.venue || '';
      $('stk-width').value = r.width || 4;
      $('stk-height').value = r.height || 4;
      $('stkSaveBtn').textContent = '🔄 আপডেট করুন';
      setFormCardOpen_('stkFormCard', 'stkFormToggleBtn', true, true);
    }

    function deleteRec(r) {
      if (!confirm('আপনি কি নিশ্চিত এই স্টীকার মুছে ফেলতে চান?')) return;
      google.script.run
        .withSuccessHandler(function (res) {
          if (res.success) {
            showToast(res.message, 'success');
            if (editId === r.id) reset();
            load();
          } else { showToast('সমস্যা হয়েছে: ' + res.error, 'error'); }
        })
        .withFailureHandler(function (err) { showToast('সমস্যা হয়েছে: ' + err.message, 'error'); })
        .deleteSticker(r.id);
    }

    function submit() {
      const isEdit = !!editId;
      const rec = readForm();
      if (!rec.title) { showToast('অনুগ্রহ করে কর্মসূচির নাম লিখুন', 'error'); return; }
      if (!rec.date) { showToast('অনুগ্রহ করে তারিখ দিন', 'error'); return; }
      if (!(rec.width >= 1 && rec.width <= 20) || !(rec.height >= 1 && rec.height <= 20)) {
        showToast('প্রস্থ ও উচ্চতা ১ থেকে ২০ ইঞ্চির মধ্যে দিন', 'error'); return;
      }
      const btn = $('stkSaveBtn');
      btn.disabled = true;
      google.script.run
        .withSuccessHandler(function (res) {
          btn.disabled = false;
          if (res.success) {
            showToast('স্টীকার ' + (isEdit ? 'আপডেট' : 'তৈরি') + ' হয়েছে', 'success');
            const saved = Object.assign({}, rec, { id: res.id || rec.id });
            reset();
            setFormCardOpen_('stkFormCard', 'stkFormToggleBtn', false, false);
            load();
            openPreview(saved);
          } else { showToast('সমস্যা হয়েছে: ' + res.error, 'error'); }
        })
        .withFailureHandler(function (err) { btn.disabled = false; showToast('সমস্যা হয়েছে: ' + err.message, 'error'); })
        .saveSticker(rec);
    }

    // তারিখ বদলালে দিনের নাম অটো বসবে (হাতে বদলানো যাবে)
    $('stk-date').addEventListener('change', function () {
      $('stk-day').value = stkDayName_(formatDateForSheet(this.value));
    });
    $('stkSaveBtn').addEventListener('click', submit);
    $('stkResetBtn').addEventListener('click', function () {
      reset();
      setFormCardOpen_('stkFormCard', 'stkFormToggleBtn', false, false);
    });
    $('stkPreviewCloseBtn').addEventListener('click', function () { $('stkPreviewModal').style.display = 'none'; });
    $('stkPreviewModal').addEventListener('click', function (e) { if (e.target === this) this.style.display = 'none'; });
    $('stkPreviewShareBtn').addEventListener('click', function () { if (previewRec) stkShare_(previewRec); });

    _stkApi_ = { reset: reset, load: load };
    reset();
    load();
  }


  // ==================== যাকাত আয় / যাকাত ব্যয় / মানবিক সহায়তা (একই কাঠামোর তিনটি ফরম) ====================
  const MANOBIK_DEFAULT_KHATS_ = ['শিক্ষা', 'চিকিৎসা', 'বিয়ে', 'ঘর ক্ষতিগ্রস্ত', 'দোকান/মার্কেট ক্ষতিগ্রস্ত', 'ভাড়া', 'সহায়তা', 'পরিবহন ক্রয়', 'ক্রীড়া', 'অনুদান', 'ত্রাণ'];

  const TXN_CONFIGS_ = {
    // বায়তুলমাল: ব্যয় ফরম
    by: {
      noLabel: 'ভাউচার নং', listFn: 'getBayulmalByayList', nextFn: 'getNextBayulmalByayNo', saveFn: 'saveBayulmalByay', deleteFn: 'deleteBayulmalByay',
      printTitle: 'ব্যয়ের তালিকা', receiptTitle: 'ব্যয়ের ভাউচার', totalLabel: 'সর্বমোট ব্যয়', serial: true,
      cols: [
        { k: 'description', l: 'বিবরণ', ph: 'বিবরণ' },
        { k: 'amount', l: 'পরিমাণ (৳)', ph: 'পরিমাণ', num: true }
      ],
      required: 'description'
    },
    // বায়তুলমাল: বিশেষ আয় (আগের "অন্যান্য আয়")
    bi: {
      noLabel: 'রশিদ নং', listFn: 'getBisheshAyList', nextFn: 'getNextBisheshAyNo', saveFn: 'saveBisheshAy', deleteFn: 'deleteBisheshAy',
      printTitle: 'বিশেষ আয়ের তালিকা', receiptTitle: 'বিশেষ আয়ের রশিদ', totalLabel: 'সর্বমোট আয়', serial: true,
      cols: [
        { k: 'description', l: 'বিবরণ', ph: 'বিবরণ' },
        { k: 'amount', l: 'পরিমাণ (৳)', ph: 'পরিমাণ', num: true }
      ],
      required: 'description'
    },
    za: {
      noLabel: 'রশিদ নং', listFn: 'getZakatAyList', nextFn: 'getNextZakatAyNo', saveFn: 'saveZakatAy', deleteFn: 'deleteZakatAy',
      printTitle: 'যাকাত আয়ের তালিকা', receiptTitle: 'যাকাত আয়ের রশিদ', totalLabel: 'সর্বমোট আয়',
      cols: [
        { k: 'name', l: 'যাকাত প্রদানকারীর নাম', ph: 'নাম' },
        { k: 'address', l: 'ঠিকানা', ph: 'ঠিকানা' },
        { k: 'mobile', l: 'মোবাইল নং', ph: 'মোবাইল নং' },
        { k: 'amount', l: 'পরিমাণ (৳)', ph: 'পরিমাণ', num: true }
      ],
      required: 'name'
    },
    zb: {
      noLabel: 'ভাউচার নং', listFn: 'getZakatByayList', nextFn: 'getNextZakatByayNo', saveFn: 'saveZakatByay', deleteFn: 'deleteZakatByay',
      printTitle: 'যাকাত ব্যয়ের তালিকা', receiptTitle: 'যাকাত ব্যয়ের ভাউচার', totalLabel: 'সর্বমোট ব্যয়', serial: true,
      cols: [
        { k: 'description', l: 'বিবরণ', ph: 'বিবরণ' },
        { k: 'amount', l: 'পরিমাণ (৳)', ph: 'পরিমাণ', num: true }
      ],
      required: 'description'
    },
    ms: {
      noLabel: 'ভাউচার নং', listFn: 'getManobikList', nextFn: 'getNextManobikNo', saveFn: 'saveManobik', deleteFn: 'deleteManobik',
      printTitle: 'মানবিক সহায়তার তালিকা', receiptTitle: 'মানবিক সহায়তার ভাউচার', totalLabel: 'সর্বমোট ব্যয়', serial: true,
      cols: [
        { k: 'description', l: 'বিবরণ', ph: 'বিবরণ' },
        { k: 'khat', l: 'খাত', ph: 'খাত বাছাই করুন বা নতুন লিখুন', list: 'msKhatList' },
        { k: 'amount', l: 'পরিমাণ (৳)', ph: 'পরিমাণ', num: true }
      ],
      required: 'description'
    }
  };

  const _txnState_ = {};

  function _txnEnter_(p) {
    const st = _txnState_[p];
    if (!st) return;
    st.reset();
    st.load();
  }

  function initTxnModules_() {
    Object.keys(TXN_CONFIGS_).forEach(function (p) { initTxnModule_(p, TXN_CONFIGS_[p]); });
  }

  function initTxnModule_(p, cfg) {
    let rows = [];
    let editId = '';
    let all = [];
    const $ = function (suffix) { return document.getElementById(p + suffix); };

    function blankRow() {
      const o = {};
      cfg.cols.forEach(function (c) { o[c.k] = ''; });
      return o;
    }

    function todayInput() {
      const d = new Date();
      return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2);
    }

    function total() {
      return rows.reduce(function (s, r) { return s + (parseNum(r.amount) || 0); }, 0);
    }

    function recalc() { $('Total').value = String(total()); }

    function renderTable() {
      const body = $('ItemsBody');
      body.innerHTML = '';
      rows.forEach(function (row, idx) {
        const tr = document.createElement('tr');
        if (cfg.serial) {
          const sTd = document.createElement('td');
          sTd.setAttribute('data-label', 'ক্রম');
          sTd.className = 'serial-cell';
          sTd.textContent = toBnNumber(idx + 1);
          tr.appendChild(sTd);
        }
        cfg.cols.forEach(function (c) {
          const td = document.createElement('td');
          td.setAttribute('data-label', c.l);
          const inp = document.createElement('input');
          inp.type = 'text';
          inp.placeholder = c.ph || '';
          inp.value = row[c.k] || '';
          if (c.num) inp.className = 'amount-input';
          if (c.list) inp.setAttribute('list', c.list);
          inp.addEventListener('input', function () {
            rows[idx][c.k] = this.value;
            if (c.num) recalc();
          });
          td.appendChild(inp);
          tr.appendChild(td);
        });
        const actionTd = document.createElement('td');
        actionTd.setAttribute('data-label', '');
        const rm = document.createElement('button');
        rm.type = 'button';
        rm.className = 'btn btn-danger btn-sm';
        rm.textContent = '✕';
        rm.addEventListener('click', function () {
          rows.splice(idx, 1);
          if (!rows.length) rows.push(blankRow());
          renderTable();
        });
        actionTd.appendChild(rm);
        tr.appendChild(actionTd);
        body.appendChild(tr);
      });
      recalc();
    }

    function fillNextNo() {
      $('-no').value = '';
      google.script.run
        .withSuccessHandler(function (res) { if (res && res.success && !editId) $('-no').value = res.no; })
        .withFailureHandler(function () { /* নম্বর সংরক্ষণের সময় তৈরি হবে */ })
        [cfg.nextFn]();
    }

    function reset() {
      editId = '';
      rows = [blankRow()];
      $('-date').value = todayInput();
      $('-medium').value = '';
      setSaveMode_(p + 'SaveBtn', false);
      $('AddRowBtn').style.display = '';
      renderTable();
      fillNextNo();
    }

    function updateKhatOptions() {
      if (p !== 'ms') return;
      const dl = document.getElementById('msKhatList');
      const have = {};
      Array.prototype.forEach.call(dl.options, function (o) { have[o.value] = true; });
      all.forEach(function (rec) {
        (rec.items || []).forEach(function (it) {
          const k = String(it.khat || '').trim();
          if (k && !have[k]) {
            have[k] = true;
            const o = document.createElement('option');
            o.value = k;
            dl.appendChild(o);
          }
        });
      });
    }

    function summary(rec) {
      return (rec.items || []).map(function (it) {
        const main = it[cfg.cols[0].k] || '';
        const extra = (p === 'ms' && it.khat) ? ' - ' + it.khat : '';
        return main + extra + ' (৳' + (it.amount || 0) + ')';
      }).join(', ');
    }

    function load() {
      const box = $('List');
      box.innerHTML = '<div class="no-result">লোড হচ্ছে...</div>';
      google.script.run
        .withSuccessHandler(function (res) {
          all = (res && res.success && res.data) ? res.data : [];
          updateKhatOptions();
          renderList();
        })
        .withFailureHandler(function () { box.innerHTML = '<div class="no-result">লোড করতে সমস্যা হয়েছে</div>'; })
        [cfg.listFn]();
    }

    function renderList() {
      const box = $('List');
      if (!all.length) { box.innerHTML = '<div class="no-result">কোনো তথ্য নেই</div>'; $('Count').textContent = ''; return; }
      $('Count').textContent = '(মোট ' + toBnNumber(all.length) + 'টি)';
      let html = '<table class="dhajjo-table"><thead><tr><th>' + cfg.noLabel + '</th><th>তারিখ</th><th>বিবরণ</th><th>সর্বমোট</th><th>মাধ্যম</th><th>অ্যাকশন</th></tr></thead><tbody>';
      all.forEach(function (rec, idx) {
        html += '<tr><td>' + escapeHtml(String(rec.no || '—')) + '</td><td>' + escapeHtml(rec.date || '—') + '</td>' +
          '<td class="col-wrap">' + escapeHtml(summary(rec) || '—') + '</td><td>৳' + escapeHtml(String(rec.total || 0)) + '</td>' +
          '<td>' + escapeHtml(rec.medium || '—') + '</td><td>' + actionIcons_(idx, ['edit', 'print', 'delete']) + '</td></tr>';
      });
      box.innerHTML = html + '</tbody></table>';
      bindRowActions_(box, all, { edit: editRec, print: printRec, delete: deleteRec });
    }

    function editRec(rec) {
      editId = rec.id;
      rows = (rec.items && rec.items.length) ? JSON.parse(JSON.stringify(rec.items)) : [blankRow()];
      cfg.cols.forEach(function (c) { rows.forEach(function (r) { if (r[c.k] === undefined) r[c.k] = ''; }); });
      $('-no').value = rec.no || '';
      $('-date').value = toInputDate(rec.date);
      $('-medium').value = rec.medium || '';
      setSaveMode_(p + 'SaveBtn', true);
      renderTable();
      setFormCardOpen_(p + 'FormCard', p + 'FormToggleBtn', true, true);
    }

    function deleteRec(rec) {
      if (!confirm('আপনি কি নিশ্চিত এই এন্ট্রি মুছে ফেলতে চান?')) return;
      google.script.run
        .withSuccessHandler(function (res) {
          if (res.success) {
            showToast(res.message, 'success');
            if (editId === rec.id) reset();
            load();
          } else { showToast('সমস্যা হয়েছে: ' + res.error, 'error'); }
        })
        .withFailureHandler(function (err) { showToast('সমস্যা হয়েছে: ' + err.message, 'error'); })
        [cfg.deleteFn](rec.id);
    }

    function printRec(rec) {
      const items = (rec.items || []).filter(function (it) { return it[cfg.cols[0].k]; });
      const headers = ['ক্রম'].concat(cfg.cols.map(function (c) { return c.l; }));
      const trows = items.map(function (it, i) {
        return [toBnNumber(i + 1)].concat(cfg.cols.map(function (c) {
          return c.num ? '৳' + (it[c.k] || 0) : (it[c.k] || '—');
        }));
      });
      printOfficialList_(cfg.receiptTitle, cfg.noLabel + ': ' + (rec.no || '—') + ' | তারিখ: ' + (rec.date || '—'),
        headers, trows, 'সর্বমোট: ৳' + (rec.total || 0) + ' | মাধ্যম: ' + (rec.medium || '—'));
    }

    function printList(list, label) {
      let sum = 0;
      const trows = list.map(function (rec, i) {
        sum += parseNum(rec.total) || 0;
        return [toBnNumber(i + 1), rec.no || '', rec.date || '', summary(rec), '৳' + (rec.total || 0), rec.medium || ''];
      });
      printOfficialList_(cfg.printTitle, 'সময়কাল: ' + label,
        ['ক্রম', cfg.noLabel, 'তারিখ', 'বিবরণ', 'সর্বমোট', 'মাধ্যম'], trows, cfg.totalLabel + ': ৳' + sum);
    }

    function submit() {
      const isEdit = !!editId;
      const valid = rows.filter(function (r) { return String(r[cfg.required] || '').trim(); });
      if (!valid.length) { showToast('অনুগ্রহ করে অন্তত একটি সারি পূরণ করুন', 'error'); return; }
      const formData = {
        id: editId,
        date: formatDateForSheet($('-date').value),
        items: valid,
        total: valid.reduce(function (s, r) { return s + (parseNum(r.amount) || 0); }, 0),
        medium: String($('-medium').value || '').trim()
      };
      const btn = $('SaveBtn');
      btn.disabled = true;
      google.script.run
        .withSuccessHandler(function (res) {
          btn.disabled = false;
          if (res.success) {
            showToast((isEdit ? 'আপডেট' : 'সংরক্ষণ') + ' সম্পন্ন হয়েছে', 'success');
            reset();
            if (isEdit) setFormCardOpen_(p + 'FormCard', p + 'FormToggleBtn', false, false);
            load();
          } else { showToast('সমস্যা হয়েছে: ' + res.error, 'error'); }
        })
        .withFailureHandler(function (err) { btn.disabled = false; showToast('সমস্যা হয়েছে: ' + err.message, 'error'); })
        [cfg.saveFn](formData);
    }

    $('NoLabel').textContent = cfg.noLabel + ' (অটো)';
    $('AddRowBtn').addEventListener('click', function () { rows.push(blankRow()); renderTable(); });
    $('SaveBtn').addEventListener('click', submit);
    $('ResetBtn').addEventListener('click', function () {
      reset();
      setFormCardOpen_(p + 'FormCard', p + 'FormToggleBtn', false, false);
    });
    $('ListPrintBtn').addEventListener('click', function () {
      openPeriodPrint_(cfg.printTitle + ' প্রিন্ট', function () { return all; }, printList);
    });

    _txnState_[p] = { reset: reset, load: load };
    reset();
    load();
  }

  // ==================== বায়তুলমাল: মাসিক আয়-ব্যয় ====================
  let _mabId = '';
  let _mabIncomeItems = [];
  let _mabExpenseItems = [];

  const MAB_DEFAULT_INCOME_ITEMS = [
    { name: 'প্রাপ্ত নিছাব', amount: '' },
    { name: 'সরাসরি ইয়ানত', amount: '' },
    { name: 'এককালীন', amount: '' },
    { name: 'যাকাত', amount: '' },
    { name: 'নির্বাচনী ফান্ড', amount: '' },
    { name: 'প্রকাশনা / বই বিক্রি', amount: '' }
  ];

  const MAB_DEFAULT_EXPENSE_ITEMS = [
    { name: 'নিছাব পরিশোধ', amount: '' },
    { name: 'এককালীন', amount: '' },
    { name: 'স্থানীয় খরচ', amount: '' },
    { name: 'যাতায়াত', amount: '' },
    { name: 'মোবাইল বিল', amount: '' },
    { name: 'যাকাত', amount: '' },
    { name: 'নির্বাচনী ফান্ড', amount: '' },
    { name: 'প্রকাশনা ক্রয় / ঘাটতি', amount: '' }
  ];

  function initMashikAyByay() {
    _mabIncomeItems = JSON.parse(JSON.stringify(MAB_DEFAULT_INCOME_ITEMS));
    _mabExpenseItems = JSON.parse(JSON.stringify(MAB_DEFAULT_EXPENSE_ITEMS));
    renderMabIncomeTable();
    renderMabExpenseTable();

    if (!document.getElementById('mab-year').value) {
      document.getElementById('mab-year').value = new Date().getFullYear();
    }

    document.getElementById('mab-month').addEventListener('change', refreshMabPrevBalance);
    document.getElementById('mab-year').addEventListener('change', refreshMabPrevBalance);

    document.getElementById('mabIncomeAddRowBtn').addEventListener('click', function () {
      _mabIncomeItems.push({ name: '', amount: '' });
      renderMabIncomeTable();
    });
    document.getElementById('mabExpenseAddRowBtn').addEventListener('click', function () {
      _mabExpenseItems.push({ name: '', amount: '' });
      renderMabExpenseTable();
    });

    document.getElementById('mabSaveBtn').addEventListener('click', function () { submitMabForm('সংরক্ষণ'); });
    document.getElementById('mabUpdateBtn').addEventListener('click', function () { submitMabForm('আপডেট'); });
    document.getElementById('mabResetBtn').addEventListener('click', resetMabForm);
    document.getElementById('mabDeleteBtn').addEventListener('click', deleteMabForm);
    document.getElementById('mabPrintBtn').addEventListener('click', printMabForm);

    refreshMabPrevBalance();
    loadMabList();
  }

  function renderMabIncomeTable() {
    const body = document.getElementById('mabIncomeBody');
    body.innerHTML = '';
    _mabIncomeItems.forEach(function (item, idx) {
      body.appendChild(buildMabRow(item, idx, _mabIncomeItems, renderMabIncomeTable));
    });
    updateMabTotals();
  }

  function renderMabExpenseTable() {
    const body = document.getElementById('mabExpenseBody');
    body.innerHTML = '';
    _mabExpenseItems.forEach(function (item, idx) {
      body.appendChild(buildMabRow(item, idx, _mabExpenseItems, renderMabExpenseTable));
    });
    updateMabTotals();
  }

  function buildMabRow(item, idx, arrRef, rerenderFn) {
    const tr = document.createElement('tr');

    const nameTd = document.createElement('td');
    nameTd.setAttribute('data-label', 'খাতের নাম');
    const nameInput = document.createElement('input');
    nameInput.type = 'text';
    nameInput.placeholder = 'খাতের নাম';
    nameInput.value = item.name || '';
    nameInput.addEventListener('input', function () { arrRef[idx].name = this.value; });
    nameTd.appendChild(nameInput);

    const amountTd = document.createElement('td');
    amountTd.setAttribute('data-label', 'পরিমাণ (৳)');
    const amountInput = document.createElement('input');
    amountInput.type = 'text';
    amountInput.className = 'amount-input';
    amountInput.placeholder = 'পরিমাণ';
    amountInput.value = item.amount || '';
    amountInput.addEventListener('input', function () { arrRef[idx].amount = this.value; updateMabTotals(); });
    amountTd.appendChild(amountInput);

    const actionTd = document.createElement('td');
    actionTd.setAttribute('data-label', '');
    const removeBtn = document.createElement('button');
    removeBtn.type = 'button';
    removeBtn.className = 'btn btn-danger btn-sm';
    removeBtn.textContent = '✕';
    removeBtn.addEventListener('click', function () {
      arrRef.splice(idx, 1);
      rerenderFn();
    });
    actionTd.appendChild(removeBtn);

    tr.appendChild(nameTd);
    tr.appendChild(amountTd);
    tr.appendChild(actionTd);
    return tr;
  }

  function mabSumItems_(items) {
    return items.reduce(function (sum, it) { return sum + (parseNum(it.amount) || 0); }, 0);
  }

  function updateMabTotals() {
    const totalIncome = mabSumItems_(_mabIncomeItems);
    const totalExpense = mabSumItems_(_mabExpenseItems);
    const prevSurplus = parseNum(document.getElementById('mab-prevSurplus').dataset.value || '0');
    const prevDeficit = parseNum(document.getElementById('mab-prevDeficit').dataset.value || '0');
    const grandTotalIncome = totalIncome + prevSurplus;
    const grandTotalExpense = totalExpense + prevDeficit;
    const netBalance = grandTotalIncome - totalExpense;

    document.getElementById('mab-totalIncome').textContent = '৳' + totalIncome;
    document.getElementById('mab-grandTotalIncome').innerHTML = '<b>৳' + grandTotalIncome + '</b>';
    document.getElementById('mab-totalExpense').textContent = '৳' + totalExpense;
    document.getElementById('mab-grandTotalExpense').innerHTML = '<b>৳' + grandTotalExpense + '</b>';

    const netLabel = netBalance >= 0 ? 'উদ্বৃত্ত' : 'ঘাটতি';
    document.getElementById('mab-netBalance').innerHTML = '<b>৳' + Math.abs(netBalance) + ' (' + netLabel + ')</b>';
  }

  // নির্বাচিত মাস/বছরের ঠিক আগের মাসের সর্বশেষ উদ্বৃত্ত/ঘাটতি স্বয়ংক্রিয়ভাবে নিয়ে আসে
  function refreshMabPrevBalance() {
    const month = document.getElementById('mab-month').value;
    const year = document.getElementById('mab-year').value;
    if (!month || !year) return;

    google.script.run
      .withSuccessHandler(function (res) {
        let surplus = 0, deficit = 0;
        if (res.success && res.found) {
          if (res.balance >= 0) surplus = res.balance;
          else deficit = Math.abs(res.balance);
        }
        document.getElementById('mab-prevSurplus').textContent = '৳' + surplus;
        document.getElementById('mab-prevSurplus').dataset.value = surplus;
        document.getElementById('mab-prevDeficit').textContent = '৳' + deficit;
        document.getElementById('mab-prevDeficit').dataset.value = deficit;
        updateMabTotals();
      })
      .withFailureHandler(function () {
        document.getElementById('mab-prevSurplus').dataset.value = 0;
        document.getElementById('mab-prevDeficit').dataset.value = 0;
        updateMabTotals();
      })
      .getPreviousMashikBalance(month, year, _mabId);
  }

  function submitMabForm(actionLabel) {
    const month = document.getElementById('mab-month').value;
    const year = document.getElementById('mab-year').value;
    if (!month || !year) {
      showToast('অনুগ্রহ করে মাস ও বছর নির্বাচন করুন', 'error');
      return;
    }

    const totalIncome = mabSumItems_(_mabIncomeItems);
    const totalExpense = mabSumItems_(_mabExpenseItems);
    const prevSurplus = parseNum(document.getElementById('mab-prevSurplus').dataset.value || '0');
    const prevDeficit = parseNum(document.getElementById('mab-prevDeficit').dataset.value || '0');

    const formData = {
      id: _mabId,
      month: month,
      year: year,
      dhorjoNisab: parseNum(document.getElementById('mab-dhorjoNisab').value),
      incomeItems: _mabIncomeItems.filter(function (r) { return r.name; }),
      expenseItems: _mabExpenseItems.filter(function (r) { return r.name; }),
      totalIncome: totalIncome,
      prevSurplus: prevSurplus,
      grandTotalIncome: totalIncome + prevSurplus,
      totalExpense: totalExpense,
      prevDeficit: prevDeficit,
      grandTotalExpense: totalExpense + prevDeficit,
      balanceDetails: document.getElementById('mab-balanceDetails').value
    };

    google.script.run
      .withSuccessHandler(function (res) {
        if (res.success) {
          showToast(actionLabel + ' সম্পন্ন হয়েছে', 'success');
          _mabId = res.id;
          loadMabList();
        } else {
          showToast('সমস্যা হয়েছে: ' + res.error, 'error');
        }
      })
      .withFailureHandler(function (err) {
        showToast('সমস্যা হয়েছে: ' + err.message, 'error');
      })
      .saveMashikAyByay(formData);
  }

  function resetMabForm() {
    _mabId = '';
    document.getElementById('mab-dhorjoNisab').value = '';
    document.getElementById('mab-balanceDetails').value = '';
    _mabIncomeItems = JSON.parse(JSON.stringify(MAB_DEFAULT_INCOME_ITEMS));
    _mabExpenseItems = JSON.parse(JSON.stringify(MAB_DEFAULT_EXPENSE_ITEMS));
    renderMabIncomeTable();
    renderMabExpenseTable();
    refreshMabPrevBalance();
  }

  function deleteMabForm() {
    if (!_mabId) {
      showToast('প্রথমে তালিকা থেকে একটি এন্ট্রি নির্বাচন করুন', 'error');
      return;
    }
    google.script.run
      .withSuccessHandler(function (res) {
        if (res.success) {
          showToast('মুছে ফেলা হয়েছে', 'success');
          resetMabForm();
          loadMabList();
        } else {
          showToast('সমস্যা হয়েছে: ' + res.error, 'error');
        }
      })
      .withFailureHandler(function (err) {
        showToast('সমস্যা হয়েছে: ' + err.message, 'error');
      })
      .deleteMashikAyByay(_mabId);
  }

  function loadMabList() {
    const box = document.getElementById('mabList');
    box.innerHTML = '<div class="no-result">লোড হচ্ছে...</div>';
    google.script.run
      .withSuccessHandler(function (res) {
        if (!res.success || !res.data.length) {
          box.innerHTML = '<div class="no-result">কোনো তথ্য নেই</div>';
          return;
        }
        box.innerHTML = '';
        res.data.forEach(function (m) {
          const div = document.createElement('div');
          div.className = 'simple-list-item';
          div.style.cursor = 'pointer';
          div.innerHTML =
            '<span><b>মাস:</b> ' + escapeHtml(m.month) + ' ' + escapeHtml(String(m.year)) + '</span>' +
            '<span><b>সর্বমোট আয়:</b> ৳' + escapeHtml(String(m.grandTotalIncome)) + '</span>' +
            '<span><b>সর্বমোট ব্যয়:</b> ৳' + escapeHtml(String(m.grandTotalExpense)) + '</span>' +
            '<span><b>নীট:</b> ৳' + escapeHtml(String(m.closingBalance)) + '</span>';
          div.addEventListener('click', function () { loadMabRecord(m.id); });
          box.appendChild(div);
        });
      })
      .withFailureHandler(function () {
        box.innerHTML = '<div class="no-result">লোড করতে সমস্যা হয়েছে</div>';
      })
      .getMashikAyByayList();
  }

  function loadMabRecord(id) {
    google.script.run
      .withSuccessHandler(function (res) {
        if (!res.success) {
          showToast('তথ্য লোড করতে সমস্যা হয়েছে', 'error');
          return;
        }
        const d = res.data;
        _mabId = d.id;
        document.getElementById('mab-month').value = d.month || '';
        document.getElementById('mab-year').value = d.year || '';
        document.getElementById('mab-dhorjoNisab').value = d.dhorjoNisab || '';
        document.getElementById('mab-balanceDetails').value = d.balanceDetails || '';
        _mabIncomeItems = d.incomeItems && d.incomeItems.length ? d.incomeItems : JSON.parse(JSON.stringify(MAB_DEFAULT_INCOME_ITEMS));
        _mabExpenseItems = d.expenseItems && d.expenseItems.length ? d.expenseItems : JSON.parse(JSON.stringify(MAB_DEFAULT_EXPENSE_ITEMS));
        document.getElementById('mab-prevSurplus').textContent = '৳' + (d.prevSurplus || 0);
        document.getElementById('mab-prevSurplus').dataset.value = d.prevSurplus || 0;
        document.getElementById('mab-prevDeficit').textContent = '৳' + (d.prevDeficit || 0);
        document.getElementById('mab-prevDeficit').dataset.value = d.prevDeficit || 0;
        renderMabIncomeTable();
        renderMabExpenseTable();
        showToast('ফরমে লোড করা হয়েছে', 'success');
      })
      .withFailureHandler(function (err) {
        showToast('তথ্য লোড করতে সমস্যা হয়েছে: ' + err.message, 'error');
      })
      .getMashikAyByayById(id);
  }

  function printMabForm() {
    document.getElementById('mabprint-orgName').textContent = document.getElementById('headerBranchName').textContent;
    document.getElementById('mabprint-monthYear').textContent = 'মাস: ' + (document.getElementById('mab-month').value || '—') + '   বছর: ' + (document.getElementById('mab-year').value || '—');
    document.getElementById('mabprint-dhorjoNisab').textContent = document.getElementById('mab-dhorjoNisab').value ? ('৳' + document.getElementById('mab-dhorjoNisab').value) : '—';

    // নির্বাচনভিত্তিক কার্যক্রম সেকশন পূরণ (ফরমের একই কার্ড থেকে)
    MABEL_FIELD_IDS.forEach(function (key) {
      const suffix = MABEL_ID_MAP[key].replace('mabel-', '');
      const target = document.getElementById('mabprint-' + suffix);
      const source = document.getElementById(MABEL_ID_MAP[key]);
      if (target) target.textContent = (source && source.value) ? source.value : '—';
    });

    const totalIncome = mabSumItems_(_mabIncomeItems);
    const totalExpense = mabSumItems_(_mabExpenseItems);
    const prevSurplus = parseNum(document.getElementById('mab-prevSurplus').dataset.value || '0');
    const prevDeficit = parseNum(document.getElementById('mab-prevDeficit').dataset.value || '0');

    let incomeRows = '<tr><td class="p-label">খাতের নাম</td><td class="p-label">পরিমাণ (৳)</td></tr>';
    _mabIncomeItems.filter(function (r) { return r.name; }).forEach(function (r) {
      incomeRows += '<tr><td>' + escapeHtml(r.name) + '</td><td>৳' + escapeHtml(String(r.amount || 0)) + '</td></tr>';
    });
    incomeRows += '<tr><td><b>মোট আয়</b></td><td><b>৳' + totalIncome + '</b></td></tr>';
    incomeRows += '<tr><td>গত মাসের উদ্বৃত্ত</td><td>৳' + prevSurplus + '</td></tr>';
    incomeRows += '<tr><td><b>সর্বমোট আয়</b></td><td><b>৳' + (totalIncome + prevSurplus) + '</b></td></tr>';
    document.getElementById('mabprint-incomeTable').innerHTML = incomeRows;

    let expenseRows = '<tr><td class="p-label">খাতের নাম</td><td class="p-label">পরিমাণ (৳)</td></tr>';
    _mabExpenseItems.filter(function (r) { return r.name; }).forEach(function (r) {
      expenseRows += '<tr><td>' + escapeHtml(r.name) + '</td><td>৳' + escapeHtml(String(r.amount || 0)) + '</td></tr>';
    });
    expenseRows += '<tr><td><b>মোট ব্যয়</b></td><td><b>৳' + totalExpense + '</b></td></tr>';
    expenseRows += '<tr><td>গত মাসের ঘাটতি</td><td>৳' + prevDeficit + '</td></tr>';
    expenseRows += '<tr><td><b>সর্বমোট ব্যয়</b></td><td><b>৳' + (totalExpense + prevDeficit) + '</b></td></tr>';
    document.getElementById('mabprint-expenseTable').innerHTML = expenseRows;

    document.getElementById('mabprint-balanceDetails').textContent = document.getElementById('mab-balanceDetails').value || '—';

    printViaWindow('mabPrintTemplate');
  }

  // ==================== জাতীয় ও স্থানীয় নির্বাচনভিত্তিক কার্যক্রম ====================
  const MABEL_FIELD_IDS = [
    'pouWard', 'pouCandidate', 'pouParticipation', 'pouMayor', 'pouCouncillor', 'pouRunnerup',
    'uniWard', 'uniCandidate', 'uniParticipation', 'uniMayor', 'uniCouncillor', 'uniRunnerup',
    'centerTotal', 'centerGrowth', 'unitTotal', 'unitGrowth', 'unitTarget', 'meetingCount'
  ];

  const MABEL_ID_MAP = {
    pouWard: 'mabel-pou-ward', pouCandidate: 'mabel-pou-candidate', pouParticipation: 'mabel-pou-participation',
    pouMayor: 'mabel-pou-mayor', pouCouncillor: 'mabel-pou-councillor', pouRunnerup: 'mabel-pou-runnerup',
    uniWard: 'mabel-uni-ward', uniCandidate: 'mabel-uni-candidate', uniParticipation: 'mabel-uni-participation',
    uniMayor: 'mabel-uni-mayor', uniCouncillor: 'mabel-uni-councillor', uniRunnerup: 'mabel-uni-runnerup',
    centerTotal: 'mabel-center-total', centerGrowth: 'mabel-center-growth',
    unitTotal: 'mabel-unit-total', unitGrowth: 'mabel-unit-growth', unitTarget: 'mabel-unit-target',
    meetingCount: 'mabel-meetingCount'
  };

  function initMashikNirbachon() {
    if (!document.getElementById('mabel-year').value) {
      document.getElementById('mabel-year').value = new Date().getFullYear();
    }

    document.getElementById('mabel-month').addEventListener('change', loadMashikNirbachon);
    document.getElementById('mabel-year').addEventListener('change', loadMashikNirbachon);
    document.getElementById('mabelSaveBtn').addEventListener('click', saveMashikNirbachonForm);
    document.getElementById('mabelResetBtn').addEventListener('click', resetMashikNirbachonForm);

    loadMashikNirbachon();
  }

  function loadMashikNirbachon() {
    const month = document.getElementById('mabel-month').value;
    const year = document.getElementById('mabel-year').value;
    if (!month || !year) return;

    google.script.run
      .withSuccessHandler(function (res) {
        if (res.success && res.data) {
          MABEL_FIELD_IDS.forEach(function (key) {
            document.getElementById(MABEL_ID_MAP[key]).value = res.data[key] || '';
          });
        } else {
          resetMashikNirbachonForm(true);
        }
      })
      .withFailureHandler(function () {
        resetMashikNirbachonForm(true);
      })
      .getMashikNirbachonByMonth(month, year);
  }

  function resetMashikNirbachonForm(skipMonthYear) {
    MABEL_FIELD_IDS.forEach(function (key) {
      document.getElementById(MABEL_ID_MAP[key]).value = '';
    });
    if (!skipMonthYear) {
      showToast('রিসেট করা হয়েছে', 'success');
    }
  }

  function saveMashikNirbachonForm() {
    const month = document.getElementById('mabel-month').value;
    const year = document.getElementById('mabel-year').value;
    if (!month || !year) {
      showToast('অনুগ্রহ করে মাস ও বছর নির্বাচন করুন', 'error');
      return;
    }

    const formData = { month: month, year: year };
    MABEL_FIELD_IDS.forEach(function (key) {
      formData[key] = document.getElementById(MABEL_ID_MAP[key]).value;
    });

    google.script.run
      .withSuccessHandler(function (res) {
        if (res.success) {
          showToast('সংরক্ষণ সম্পন্ন হয়েছে', 'success');
        } else {
          showToast('সমস্যা হয়েছে: ' + res.error, 'error');
        }
      })
      .withFailureHandler(function (err) {
        showToast('সমস্যা হয়েছে: ' + err.message, 'error');
      })
      .saveMashikNirbachon(formData);
  }

  // ==================== সাংগঠনিক রিপোর্ট (পৌরসভা/ইউনিয়ন ফরম নং ৫) — পিডিএফের হুবহু ৭ পৃষ্ঠা ====================
  // প্রতিটি ঘরের টোকেন: {i:কী} একক ঘর, {s2:কী}/{s3:কী}… স্ল্যাশ-বিভক্ত ঘর (পু/ম ইত্যাদি), {d:কী} ডটেড লাইনের ঘর,
  // {l:কী} ফাঁকা লেবেল ঘর, {t:কী} বড় লেখার ঘর। একই স্পেক থেকে ফরম ও প্রিন্ট দুটোই তৈরি হয়।
  const RP_TYPES_ = ['মাসিক', 'ত্রৈমাসিক', 'ষান্মাসিক', 'নয় মাসিক', 'বার্ষিক'];
  const RP_TA_ROWS_ = { 'p7.note': 4, 'p7.cmt': 7 };
  const RP_MONTHS_ = ['জানুয়ারি', 'ফেব্রুয়ারি', 'মার্চ', 'এপ্রিল', 'মে', 'জুন', 'জুলাই', 'আগস্ট', 'সেপ্টেম্বর', 'অক্টোবর', 'নভেম্বর', 'ডিসেম্বর'];
  // রেঞ্জ নির্বাচনে ওই মাসগুলোর মাসিক রিপোর্টের যোগফল বসে; রিপোর্টের ধরণও নিজে ঠিক হয়
  const RP_RANGES_ = {
    'জানুয়ারি - মার্চ': { type: 'ত্রৈমাসিক', from: 0, to: 2 },
    'জানুয়ারি - জুন': { type: 'ষান্মাসিক', from: 0, to: 5 },
    'জুলাই - সেপ্টেম্বর': { type: 'ত্রৈমাসিক', from: 6, to: 8 },
    'জানুয়ারি - সেপ্টেম্বর': { type: 'নয় মাসিক', from: 0, to: 8 },
    'জানুয়ারি - ডিসেম্বর': { type: 'বার্ষিক', from: 0, to: 11 }
  };
  let _rpPagesCache = null;

  // অটো হিসাব: [মোট-ঘর, [যোগ হবে যে ঘরগুলো]]
  //  ১/২/৩ নং টেবিলের "মোট" = পুরুষ + মহিলা;  "সর্বমোট দাওয়াত প্রদান সংখ্যা" = ১-৪ নং টেবিলের
  //  "কতজনের নিকট দাওয়াত পৌঁছানো হয়েছে" এর মোট
  const RP_AUTO_ = (function () {
    const arr = [];
    for (let r = 0; r < 4; r++) arr.push(['p1a.' + r + '.0', ['p1a.' + r + '.1', 'p1a.' + r + '.2']]);
    for (let r = 0; r < 2; r++) arr.push(['p1c.' + r + '.0', ['p1c.' + r + '.1', 'p1c.' + r + '.2']]);
    for (let r = 0; r < 2; r++) arr.push(['p1d.' + r + '.0', ['p1d.' + r + '.1', 'p1d.' + r + '.2']]);
    const parts = ['p1a.2.0', 'p1c.0.0', 'p1d.0.0'];
    [0, 2, 3].forEach(function (r) { parts.push('p1e.' + r + '.2#0', 'p1e.' + r + '.2#1'); });
    parts.push('p1e.1.2', 'p1e.4.2');
    arr.push(['h.dawat', parts]);
    return arr;
  })();
  const RP_AUTO_KEYS_ = (function () {
    const o = {};
    RP_AUTO_.forEach(function (x) { o[x[0]] = 1; });
    ['p7i.9.0', 'p7i.11.0', 'p7e.9.0', 'p7e.10.0', 'p7e.11.0', 'p3b.0.1', 'p3b.0.3', 'p3b.0.5', 'p3b.1.1', 'p3b.1.3', 'p3b.1.5'].forEach(function (k) { o[k] = 1; });
    return o;
  })();

  function rpBn_(s) { return String(s == null ? '' : s).replace(/[0-9]/g, function (d) { return '০১২৩৪৫৬৭৮৯'.charAt(d); }); }

  // data অবজেক্টে অটো ঘরগুলোর মান বসিয়ে দেয় (ফরম, প্রিন্ট ও সংরক্ষিত পুরনো ডাটা — সবখানে একই হিসাব)
  function rpAutoCalcData_(data) {
    RP_AUTO_.forEach(function (x) {
      let any = false, sum = 0;
      x[1].forEach(function (k) {
        const n = rpNum_(data[k]);
        if (n !== null) { any = true; sum += n; }
      });
      if (any) data[x[0]] = toBnNumber(String(Math.round(sum * 100) / 100));
      else delete data[x[0]];
    });
    rpBaitulmalCalc_(data);
    rpOrgCalc_(data);
    return data;
  }

  // পৃষ্ঠা ৩ — ১. জনশক্তি: বর্তমান = বিগত + বৃদ্ধি;  ঘাটতি = বর্তমান − রিপোর্ট মাসের স্থানান্তর;  হার = বৃদ্ধি ÷ টার্গেট × ১০০
  function rpOrgCalc_(data) {
    [['p3b.0', 'aux.trfRukon'], ['p3b.1', 'aux.trfKormi']].forEach(function (x) {
      const pre = x[0];
      const past = rpNum_(data[pre + '.0']), incr = rpNum_(data[pre + '.2']), tgt = rpNum_(data[pre + '.4']), trf = rpNum_(data[x[1]]);
      if (past === null && incr === null) { delete data[pre + '.1']; delete data[pre + '.3']; }
      else {
        const cur = (past || 0) + (incr || 0);
        data[pre + '.1'] = rpBn_(String(Math.round(cur * 100) / 100));
        data[pre + '.3'] = rpBn_(String(Math.round((cur - (trf || 0)) * 100) / 100));
      }
      if (tgt !== null && tgt > 0 && incr !== null) data[pre + '.5'] = rpBn_(String(Math.round(incr / tgt * 1000) / 10)) + '%';
      else delete data[pre + '.5'];
    });
  }

  // বায়তুলমাল (৭ নং পৃষ্ঠা):
  //  মোট আয় = আয়ের সব সারির যোগফল;  সর্বমোট আয় = মোট আয় + গত মাসের উদ্বৃত্ত
  //  মোট ব্যয় = ব্যয়ের সব সারির যোগফল;  গত মাসের উদ্বৃত্ত/ঘাটতি = সর্বমোট আয় − মোট ব্যয়
  //  সর্বমোট ব্যয় = মোট ব্যয় + ঘাটতি (ঘাটতি থাকলে)
  function rpBaitulmalCalc_(data) {
    const setv = function (k, n) { if (n === null) delete data[k]; else data[k] = rpBn_(String(Math.round(n * 100) / 100)); };
    let incAny = false, incSum = 0, expAny = false, expSum = 0;
    for (let r = 0; r < 9; r++) {
      const i = rpNum_(data['p7i.' + r + '.0']); if (i !== null) { incAny = true; incSum += i; }
      const e = rpNum_(data['p7e.' + r + '.0']); if (e !== null) { expAny = true; expSum += e; }
    }
    const carry = rpNum_(data['p7i.10.0']);
    setv('p7i.9.0', incAny ? incSum : null);
    const carryAdd = (carry !== null && carry > 0) ? carry : 0;   // শুধু গত মাসের উদ্বৃত্ত থাকলে যোগ হয়
    const totalInc = (incAny || carry !== null) ? incSum + carryAdd : null;
    setv('p7i.11.0', totalInc);
    setv('p7e.9.0', expAny ? expSum : null);
    const closing = (totalInc !== null || expAny) ? (totalInc || 0) - expSum : null;
    setv('p7e.10.0', closing);
    setv('p7e.11.0', (expAny || closing !== null) ? expSum + (closing !== null && closing < 0 ? -closing : 0) : null);
  }

  function rpRep_(n, v) { const a = []; for (let k = 0; k < n; k++) a.push(v); return a; }
  function rpR_(l, c, f, n) { return { l: l, c: c, f: f || '', n: n }; }

  function rpCell_(spec, key) {
    if (spec === 'g') return '<td class="g"></td>';
    if (spec === 'gd') return '<td class="gd"></td>';
    if (spec === 'i') return '<td>{i:' + key + '}</td>';
    if (/^s\d$/.test(spec)) return '<td>{' + spec + ':' + key + '}</td>';
    if (spec.charAt(0) === '=') return '<td class="c">' + spec.slice(1) + '</td>';
    if (spec.charAt(0) === '+') return '<td class="pl"><small>' + spec.slice(1) + '</small>{i:' + key + '}</td>';
    return '<td>' + spec + '</td>';
  }

  function rpRows_(pre, rows) {
    return rows.map(function (d, r) {
      const k = pre + '.' + r;
      let h = '<tr>';
      if (d.n !== undefined) h += '<td class="c">' + d.n + '</td>';
      const cls = 'l' + (d.f.indexOf('s') >= 0 ? ' sm' : '') + (d.f.indexOf('b') >= 0 ? ' rt' : '') + (d.f.indexOf('m') >= 0 ? ' md' : '');
      h += '<td class="' + cls + '">' + (d.l === null ? '{l:' + k + '.L}' : d.l) + '</td>';
      d.c.forEach(function (s, c) { h += rpCell_(s, k + '.' + c); });
      return h + '</tr>';
    }).join('');
  }

  function rpHead_(arr) {
    return '<tr>' + arr.map(function (t) {
      return t.charAt(0) === '~' ? '<th class="sm">' + t.slice(1) + '</th>' : '<th>' + t + '</th>';
    }).join('') + '</tr>';
  }

  function rpTbl_(cols, head, body, cls) {
    return '<table class="rp' + (cls ? ' ' + cls : '') + '"><colgroup>' + cols.map(function (w) { return '<col style="width:' + w + '%">'; }).join('') +
      '</colgroup>' + (head ? '<thead>' + head + '</thead>' : '') + '<tbody>' + body + '</tbody></table>';
  }

  function rpTwo_(wl, left, wr, right) {
    return '<div class="rp-two"><div style="width:' + wl + '%">' + left + '</div><div style="width:' + wr + '%">' + right + '</div></div>';
  }

  function rpBuildPages_() {
    if (_rpPagesCache) return _rpPagesCache;
    const I = 'i', S2 = 's2', S3 = 's3';
    const P = [];

    // ---------------- পৃষ্ঠা ১ ----------------
    let p = '';
    p += '<div class="rp-top"><div class="rp-bis">বিসমিল্লাহির রাহমানির রাহীম</div>' +
      '<div class="rp-title">পৌরসভা*/ইউনিয়ন সংগঠনের</div>' +
      '<div class="rp-sub">{type}</div>' +
      '<div class="rp-star">(*যে সকল পৌরসভা সাংগঠনিক থানার মানে উন্নীত)</div></div>';
    p += '<div class="rp-line two"><span><b>মাস:</b> {m:h.month}</span><span><b>সন:</b> {d:h.year}</span></div>';
    p += '<div class="rp-line two"><span class="w55"><b>পৌরসভা/ইউনিয়নের নাম :</b> {d:h.union}</span><span class="w45"><b>উপজেলা/থানা :</b> {d:h.upazila}</span></div>';
    p += '<div class="rp-line"><b>আমীর/সভাপতির নাম:</b> {d:h.amir}</div>';
    p += '<div class="rp-dbl"></div>';
    p += '<div class="rp-h">দাওয়াত ও তাবলিগ ঃ</div>';
    p += '<div class="rp-line two sm"><span class="w65"><b>ক) জনসাধারণের মাঝে সর্বমোট দাওয়াত প্রদান সংখ্যা* :</b> {d:h.dawat}</span><span class="w35"><b>মোট জনশক্তি :</b> {d:h.jono}</span></div>';
    p += '<div class="rp-line sm"><b>টার্গেট</b> (মাসিক/ত্রৈমাসিক/ষান্মাসিক/নয় মাসিক/বার্ষিক) : {d:h.target}</div>';
    p += '<div class="rp-chk">☑ দাওয়াত ও তাবলিগের ‘<b>ক</b>’ এর অধীনে ক্রমিক ১ থেকে ৪ নং পর্যন্ত দাওয়াত প্রদানের সংখ্যা যোগ করে এখানে বসাতে হবে।]</div>';

    const hMPM = rpHead_(['বিবরণ', 'মোট', 'পুরুষ', 'মহিলা']);
    const cMPM = [34.4, 21.8, 21.9, 21.9];
    p += '<div class="rp-h2">১. নিয়মিত গ্রুপভিত্তিক দাওয়াত:</div>';
    p += rpTbl_(cMPM, hMPM, rpRows_('p1a', [
      rpR_('কতটি গ্রুপ বের হয়েছে', rpRep_(3, I)), rpR_('অংশগ্রহণকারীর সংখ্যা', rpRep_(3, I)),
      rpR_('কতজনের নিকট দাওয়াত পৌঁছানো হয়েছে', rpRep_(3, I)), rpR_('কতজন সহযোগী সদস্য হয়েছেন', rpRep_(3, I))]));
    p += '<div class="rp-h2">২. নিয়মিত ও টার্গেটভিত্তিক দাওয়াত :</div>';
    p += rpTbl_([35, 16.25, 16.25, 16.25, 16.25],
      '<tr><th rowspan="2">বিবরণ</th><th colspan="2">পুরুষ</th><th colspan="2">মহিলা</th></tr><tr><th>সদস্য (রুকন)</th><th>কর্মী</th><th>সদস্য (রুকন)</th><th>কর্মী</th></tr>',
      rpRows_('p1b', [rpR_('মোট জনশক্তি সংখ্যা', rpRep_(4, I)), rpR_('কতজন ব্যক্তিগতভাবে দাওয়াতি কাজ করেছেন', rpRep_(4, I))]));
    p += '<div class="gap"></div>';
    p += rpTbl_(cMPM, hMPM, rpRows_('p1c', [rpR_('কতজনের নিকট দাওয়াত পৌঁছানো হয়েছে', rpRep_(3, I)), rpR_('কতজন সহযোগী সদস্য হয়েছেন', rpRep_(3, I))]));
    p += '<div class="rp-h2">৩. সাধারণ সভা/দাওয়াতি সভা ও অন্যান্য কার্যক্রমের মাধ্যমে দাওয়াত:</div>';
    p += rpTbl_(cMPM, hMPM, rpRows_('p1d', [rpR_('কতজনের নিকট দাওয়াত পৌঁছানো হয়েছে', rpRep_(3, I)), rpR_('কতজন সহযোগী সদস্য হয়েছেন', rpRep_(3, I))]));
    p += '<div class="rp-h2">৪. গণসংযোগ ও দাওয়াতি অভিযান পালন*:</div>';
    p += rpTbl_([33.4, 16.65, 16.65, 16.65, 16.65],
      rpHead_(['বিবরণ', '~মোট গ্রুপ সংখ্যা', '~মোট অংশগ্রহণকারীর সংখ্যা', '~মোট কতজনের নিকট দাওয়াত পৌঁছানো হয়েছে', '~মোট কতজন সহযোগী সদস্য হয়েছেন']),
      rpRows_('p1e', [
        rpR_('গণসংযোগ দশক/পক্ষ (পুরুষ/মহিলা)', rpRep_(4, S2)), rpR_('জেলা/শহর ঘোষিত গণসংযোগ ও দাও: অভিযান', rpRep_(4, I)),
        rpR_('নির্বাচনী আসনে গণসংযোগ সপ্তাহ (পু/ম)', rpRep_(4, S2)), rpR_('উলামা/পেশাজীবী গণসংযোগ সপ্তাহ (পু/ম', rpRep_(4, S2)),
        rpR_('অন্যান্য', rpRep_(4, I))]));
    p += '<div class="rp-fn">* গণসংযোগ অভিযান পালনের সময় গ্রুপ সংখ্যা, ব্যক্তিগত ও গ্রুপভিত্তিক সহযোগী সদস্য বৃদ্ধি সংখ্যা শুধুমাত্র এই ছকেই বসাতে হবে।</div>';
    p += '<div class="rp-h">খ) বিভাগ ভিত্তিক তথ্য:</div>';
    p += '<div class="rp-h2">১. তা’লীমুল কুরআনের মাধ্যমে দাওয়াত:</div>';
    p += rpTbl_([33.4, 22.2, 22.2, 22.2], rpHead_(['ব্যক্তিগত উদ্যোগ', 'সদস্য (রুকন) (পু/ম)', 'কর্মী (পু/ম)', 'মোট']),
      rpRows_('p1f', [rpR_('কতজন কুরআন শিক্ষা প্রদান করেছেন', [S2, S2, I]), rpR_('কতজনকে কুরআন শিক্ষা প্রদান করা হয়েছে', [S2, S2, I])]));
    p += '<div class="gap"></div>';
    p += rpTwo_(50, rpTbl_([43.75, 23.25, 33], rpHead_(['সামষ্টিক উদ্যোগ', 'মোট সংখ্যা', 'মোট শিক্ষার্থী সংখ্যা']),
      rpRows_('p1g', [rpR_('কুরআন শিক্ষার গ্রুপ', [I, I]), rpR_('মক্তব/ফোরকানিয়া মাদরাসা', [I, I])])),
      48, rpTbl_([73.4, 26.6], '', rpRows_('p1g2', [
        rpR_('মোট কতজন সহীহ তিলাওয়াত শিখেছেন', [I]), rpR_('মোট কতজনের নিকট দাওয়াত পৌঁছানো হয়েছে', [S2]),
        rpR_('মোট কতজন সহযোগী সদস্য হয়েছেন', [S2])])));
    p += '<div class="gap"></div>';
    p += rpTbl_([29.3, 14, 14.3, 14, 14, 14.4], rpHead_(['সর্বমোট মুয়াল্লিম/মুয়াল্লিমা সংখ্যা', 'পুরুষ', 'মহিলা', 'বৃদ্ধি সংখ্যা', 'পুরুষ', 'মহিলা']),
      '<tr class="tall">' + [0, 1, 2, 3, 4, 5].map(function (c) { return '<td>{i:p1h.0.' + c + '}</td>'; }).join('') + '</tr>');
    P.push(p);

    // ---------------- পৃষ্ঠা ২ ----------------
    p = '';
    p += '<div class="rp-h2 first">২. গ্রাম ও মহল্লাভিত্তিক দাওয়াত:</div>';
    p += rpTwo_(53.3, rpTbl_([51.8, 24, 24.2], '', rpRows_('p2a', [
      rpR_('সরকারি হিসেবে গ্রাম/মহল্লা সংখ্যা', [S2, '=বৃদ্ধি']), rpR_('কুরআন শিক্ষার গ্রুপ', [S2, S2]), rpR_('মক্তব/ফোরকানিয়া মাদরাসা', [S2, S2])])),
      44.6, rpTbl_([78, 22], '', rpRows_('p2b', [rpR_('মোট কতজনের নিকট দাওয়াত পৌঁছানো হয়েছে', [I]), rpR_('মোট কতজন সহযোগী সদস্য হয়েছেন', [I])])));
    p += '<div class="rp-h2">৩. যুব সমাজের মাঝে দাওয়াত:</div>';
    p += rpTwo_(45.5, rpTbl_([74, 26], rpHead_(['বিবরণ', 'মোট সংখ্যা']), rpRows_('p2c', [
      rpR_('কতজন যুবকের মাঝে দাওয়াত পৌঁছানো হয়েছে', [I]), rpR_('কতজন যুবক সহযোগী সদস্য হয়েছেন', [I])])) +
      '<div class="rp-fn xs"><b>নোট:</b> যুব বিভাগের কাজের ক্ষেত্রে ছাত্র সংগঠনের সাবেক জনশক্তি ব্যতিত সাধারণ যুবকগনই যুবক হিসেবে গণ্য হবে।</div>',
      52.7, rpTbl_([63.8, 18.6, 17.6], rpHead_(['বিবরণ', '~মোট সংখ্যা', 'বৃদ্ধি']), rpRows_('p2d', [
        rpR_('যুব কমিটি', [I, I]), rpR_('নতুন সমিতি/ক্লাব প্রতিষ্ঠা করা হয়েছে', [I, I]), rpR_('প্রতিষ্ঠিত সমিতি/ক্লাবে দাওয়াত পৌঁছানো হয়েছে', [I, I])])));
    p += '<div class="rp-h2">৪. বিভিন্ন শ্রেণী-পেশার মানুষের মাঝে দাওয়াত:</div>';
    p += rpTbl_([23.3, 28.3, 25, 10.1, 13.3], rpHead_(['শ্রেণী-পেশার বিবরণ', '~কতজনের নিকট দাওয়াত পৌঁছানো হয়েছে', '~কতজন সহযোগী সদস্য হয়েছেন', '~টার্গেট', '~বাস্তবায়নের হার']),
      rpRows_('p2e', [
        rpR_('রাজনৈতিক ও বিশিষ্ট ব্যক্তিবর্গ', [S2, S2, S2, I]), rpR_('পেশাজীবী', [S2, S2, S2, I]), rpR_('উলামা-মাশায়েখ', rpRep_(4, I)),
        rpR_('শ্রমজীবী', [S2, S2, S2, I]), rpR_('প্রান্তিক জনগোষ্ঠী (অতি দরিদ্র)', rpRep_(4, I), 's'), rpR_('ভিন্নধর্মাবলম্বী', rpRep_(4, I))]));
    p += '<div class="rp-h2">৫. পরিবারভিত্তিক দাওয়াত:</div>';
    p += rpTbl_([50, 50], rpHead_(['বিবরণ', 'সংখ্যা']), rpRows_('p2f', [
      rpR_('দাওয়াতি কাজে অংশগ্রহণকারী মোট পরিবার', [I]), rpR_('মোট কতটি নতুন পরিবারে দাওয়াত পৌঁছানো হয়েছে', [I])]));
    p += '<div class="rp-h2">৬. মসজিদ/দাওয়াহ্ সেন্টার/তথ্যসেবা কেন্দ্রভিত্তিক দাওয়াত:</div>';
    p += rpTbl_([25, 11.3, 10.4, 30.9, 11.3, 11.1], rpHead_(['বিবরণ', 'মোট সংখ্যা', 'বৃদ্ধি', 'বিবরণ', 'মোট সংখ্যা', 'বৃদ্ধি']),
      '<tr><td class="l">মসজিদ</td><td>{i:p2g.0.0}</td><td>{i:p2g.0.1}</td><td class="l">সাধারণ দাওয়াহ্ সেন্টার</td><td>{i:p2g.0.2}</td><td>{i:p2g.0.3}</td></tr>' +
      '<tr><td class="l">দাওয়াতের আওতাভূক্ত মসজিদ</td><td>{i:p2g.1.0}</td><td>{i:p2g.1.1}</td><td class="l sm">তথ্যসেবা কেন্দ্র (মসজিদভিত্তিক/সাধারণ)</td><td>{s2:p2g.1.2}</td><td>{s2:p2g.1.3}</td></tr>' +
      '<tr><td class="l">মসজিদ ভিত্তিক দাওয়াহ্ সেন্টার</td><td>{i:p2g.2.0}</td><td>{i:p2g.2.1}</td><td class="g" colspan="3"></td></tr>');
    p += '<div class="rp-h2">৭. তথ্য প্রযুক্তির মাধ্যমে দাওয়াত:</div>';
    p += rpTbl_([50, 50], rpHead_(['মোট উপযুক্ত জনশক্তি', 'মোট অংশগ্রহণকারীর সংখ্যা']), '<tr class="tall"><td>{s2:p2h.0.0}</td><td>{s2:p2h.0.1}</td></tr>');
    p += '<div class="rp-h2">৮. সাংস্কৃতিক কাজের মাধ্যমে দাওয়াত:</div>';
    p += rpTbl_([33.3, 33.3, 33.4], rpHead_(['প্রফেশনাল সাংস্কৃতিক টীম সংখ্যা', 'দাওয়াতি সাংস্কৃতিক প্রোগ্রাম সংখ্যা', 'কতজনের নিকট দাওয়াত পৌঁছানো হয়েছে']).replace(/<th>/g, '<th class="nb">'),
      '<tr class="tall2"><td>{i:p2i.0.0}</td><td>{i:p2i.0.1}</td><td>{i:p2i.0.2}</td></tr>');
    p += '<div class="rp-h2 sp">গ) দাওয়াহ্ ও প্রকাশনা:</div>';
    p += rpTbl_([20.1, 13.3, 10.5, 10.5, 23.8, 12.1, 9.7], rpHead_(['বিবরণ', 'মোট সংখ্যা', 'বৃদ্ধি', 'টার্গেট', 'বিবরণ', 'মোট সংখ্যা', 'বৃদ্ধি']),
      (function () {
        const L = [['পাঠাগার', [I, I, I]], ['বই সংখ্যা', [I, I, I]], ['বই বিলি', [I, 'g', 'g']], ['ইউনিটে বই বিলি কেন্দ্র', [I, I, I]], ['ইউনিটে বই বিলি', [I, I, I]], ['ওয়ার্ডে বই বিক্রয় কেন্দ্র', [I, I, I]]];
        const Rr = ['ওয়ার্ডে বই বিক্রয়', 'বইয়ের সফট কপি বিলি*', 'দাওয়াতি লিংক বিতরণ*', 'সোনার বাংলা/সংগ্রাম/পৃথিবী', null, null];
        return L.map(function (d, r) {
          return '<tr><td class="l">' + d[0] + '</td>' + d[1].map(function (s, c) { return rpCell_(s, 'p2j.' + r + '.' + c); }).join('') +
            '<td class="l">' + (Rr[r] === null ? '{l:p2j.' + r + '.R}' : Rr[r]) + '</td><td>{i:p2j.' + r + '.r0}</td><td>{i:p2j.' + r + '.r1}</td></tr>';
        }).join('');
      })());
    p += '<div class="rp-fn">▪ সংগঠন অনুমদিত</div>';
    P.push(p);

    // ---------------- পৃষ্ঠা ৩ ----------------
    p = '';
    p += '<div class="rp-h2 first">ঘ) কর্মসূচী বাস্তবায়ন:</div>';
    p += rpTbl_([5.6, 41, 17.8, 17.8, 17.8], rpHead_(['ক্রম', 'কর্মসূচির বিবরণ', 'মোট সংখ্যা', 'টার্গেট', 'গড় উপস্থিতি']), rpRows_('p3a', [
      rpR_('ইউনিটে মাসিক সাধারণ সভা', rpRep_(3, I), '', '১.'), rpR_('আলোচনা সভা / সুধী সমাবেশ', rpRep_(3, S2), '', '২.'),
      rpR_('সীরাতুন্নবী (সাঃ) মাহফিল', rpRep_(3, I), '', '৩.'), rpR_('ঈদ পুণর্মিলনী', rpRep_(3, I), '', '৪.'),
      rpR_('দারস/তাফসীর/দাওয়াতি জনসভা ও ইসলামী মাহফিল', rpRep_(3, S3), 's', '৫.'), rpR_('ইফতার মাহফিল (ব্যক্তিগত/সাংগঠনিক)', rpRep_(3, I), '', '৬.'),
      rpR_('চা চক্র/সামষ্টিক খাওয়া/শিক্ষা সফর', rpRep_(3, S3), '', '৭.'), rpR_('কিরাত/হামদ না’ত প্রতিযোগীতা', rpRep_(3, S2), '', '৮.'),
      rpR_('অন্যান্য', rpRep_(3, I), '', '৯.')]), 'big');
    p += '<div class="rp-h big2">সংগঠনঃ</div>';
    p += '<div class="rp-h2">১. জনশক্তি:</div>';
    const cOrg = [22.9, 17, 16.9, 9.5, 9.4, 9.5, 14.8];
    const hOrg = function (first) { return rpHead_([first, '~বিগত সময়ের সংখ্যা', '~বর্তমান সংখ্যা', '~বৃদ্ধি', '~ঘাটতি*', '~টার্গেট', '~বাস্তবায়নের হার']); };
    p += rpTbl_(cOrg, hOrg('~জনশক্তির ধরণ'), rpRows_('p3b', [rpR_('সর্বমোট সদস্য (রুকন)', rpRep_(6, I)), rpR_('সর্বমোট কর্মী', rpRep_(6, I))]));
    p += '<div class="rp-h2">২. সহযোগী সদস্য:</div>';
    p += rpTbl_(cOrg, hOrg('~জনশক্তির ধরণ'), rpRows_('p3c', [
      rpR_('মোট সহযোগী সদস্য (পুরুষ)', rpRep_(6, I)), rpR_('মোট সহযোগী সদস্য (মহিলা)', rpRep_(6, I), 'm'), rpR_('সর্বমোট সহযোগী সদস্য**', rpRep_(6, I))]));
    p += '<div class="rp-fn">* সদস্য (রুকন) ঘাটতির ক্ষেত্রে স্থানান্তর, ইন্তেকাল, বাতিল, ইস্তফা ও বিদেশ গমন সংখ্যার হিসাব আলাদাভাবে সংরক্ষণ করে মোট সংখ্যাটি এ ঘরে বসাতে হবে এবং এতদ্সংক্রান্ত তালিকা উর্ধ্বতন সংগঠনে জমা দিতে হবে।<br>** দাওয়াত ও তাবলিগের ‘ক’ এর অধীনে উল্লেখিত সকল সহযোগী সদস্যের সংখ্যা এ ছকে সর্বমোট সহযোগী সদস্যের ঘরে বসাতে হবে।</div>';
    p += '<div class="rp-h2">৩. বিভাগভিত্তিক তথ্য:</div>';
    (function () {
      const grp = [['মহিলা', 3], ['শ্রম', 3], ['উলামা', 3], ['পেশাজীবী', 3], ['যুব', 3], ['ভিন্নধর্মাবলম্বী', 2]];
      let body = '';
      grp.forEach(function (g, gi) {
        const types = g[1] === 3 ? ['সদস্য (রুকন)', 'কর্মী', 'সহযোগী সদস্য'] : ['কর্মী', 'সহযোগী সদস্য'];
        types.forEach(function (t, ti) {
          const k = 'p3d.' + gi + '.' + ti;
          body += '<tr>' + (ti === 0 ? '<td class="c" rowspan="' + g[1] + '">' + g[0] + '</td>' : '') + '<td class="l">' + t + '</td>' +
            '<td>{i:' + k + '.0}</td><td>{i:' + k + '.1}</td><td>{i:' + k + '.2}</td>' +
            (t === 'সহযোগী সদস্য' ? '<td class="gd"></td>' : '<td>{i:' + k + '.3}</td>') +
            '<td>{i:' + k + '.4}</td><td>{i:' + k + '.5}</td></tr>';
        });
      });
      p += rpTbl_([12.8, 16.6, 11.9, 12, 13.8, 14, 8.4, 10.5],
        '<tr><th class="nb">বিভাগসমূহ</th><th class="nb">ধরন</th><th class="nb">বিগত সময়ের সংখ্যা</th><th class="nb">বর্তমান সংখ্যা</th><th class="nb">বৃদ্ধি<br><small>(মানোন্নয়ন/আগত)</small></th><th class="nb">ঘাটতি<br><small>(মানোন্নয়ন/স্থানান্তর)</small></th><th class="nb">টার্গেট</th><th class="nb">বাস্তবায়নের হার</th></tr>',
        body, 'big');
    })();
    P.push(p);

    // ---------------- পৃষ্ঠা ৪ ----------------
    p = '';
    p += '<div class="rp-h2 first">৪. সাংগঠনিক কাঠামো:</div>';
    (function () {
      const rowsA = ['পৌরসভা/ইউনিয়নের মোট প্রশাসনিক ওয়ার্ড', 'পৌরসভা/ইউনিয়নের মোট সংগঠিত ওয়ার্ড', 'পৌর:/ইউ: মোট সাংগঠনিক ওয়ার্ড (পুরুষ)', 'পৌর:/ইউ: মোট সাংগঠনিক ওয়ার্ড (মহিলা)'];
      const rowsB = ['সাংগঠনিক ওয়ার্ড (উলামা)', 'সাংগঠনিক ওয়ার্ড (পেশাজীবী)', 'সাংগঠনিক ওয়ার্ড (যুব)', 'সাংগঠনিক ওয়ার্ড (শ্রম)', 'সাংগঠনিক ওয়ার্ড (মিডিয়া)'];
      const rowsC = ['সাধারণ ইউনিট (পুরুষ)', 'সাধারণ ইউনিট (মহিলা)', 'উলামা ইউনিট', 'পেশাজীবী ইউনিট (পুরুষ)', 'পেশাজীবী ইউনিট (মহিলা)', 'কর্মজীবী ইউনিট (মহিলা)', 'যুব ইউনিট', 'শ্রম ইউনিট (পুরুষ)', 'শ্রম ইউনিট (মহিলা)', 'মিডিয়া ইউনিট'];
      const mk = function (pre, arr, small) { return rpRows_(pre, arr.map(function (t) { return rpR_(t, rpRep_(6, I), small ? 's' : ''); })); };
      const body = mk('p4a', rowsA, true) + '<tr><td class="sec" colspan="7">অন্যান্য সাংগঠনিক ওয়ার্ড</td></tr>' + mk('p4b', rowsB) +
        '<tr><td class="sec" colspan="7">ইউনিট সংগঠন</td></tr>' + mk('p4c', rowsC) + rpRows_('p4d', [rpR_('সর্বমোট ইউনিট :', rpRep_(6, I), 'b')]);
      p += rpTbl_([32.6, 13.75, 13.75, 9.5, 8.6, 8.6, 13.2], rpHead_(['সংগঠনের ধরণ', '~বিগত সময়ের সংখ্যা', '~বর্তমান সংখ্যা', 'বৃদ্ধি', '~ঘাটতি', '~টার্গেট', '~বাস্তবায়নের হার']), body, 'big');
    })();
    p += '<div class="rp-fn">* সংগঠনের কাজের সুবিধার্থে বিভিন্ন স্তরের প্রশাসনিক কাঠামোকে এক বা একাধিক ভাগে বিভক্ত করে কাঠামো পুনর্বিন্যাসকে সাংগঠনিক উপজেলা/থানা, পৌরসভা, ইউনিয়ন ও ওয়ার্ড বুঝাবে।</div>';
    p += '<div class="rp-h2">৫. দাওয়াতি ও পারিবারিক ইউনিট*:</div>';
    p += rpTbl_(cOrg, rpHead_(['~ইউনিটের ধরন', '~বিগত সময়ের সংখ্যা', '~বর্তমান সংখ্যা', '~বৃদ্ধি', '~ঘাটতি', '~টার্গেট', '~বাস্তবায়নের হার']),
      rpRows_('p4e', [rpR_('মোট দাওয়াতি ইউনিট', rpRep_(6, I)), rpR_('মোট পারিবারিক ইউনিট', rpRep_(6, I))]));
    p += '<div class="rp-fn">* দাওয়াতি ইউনিট ও পারিবারিক ইউনিটের সংখ্যা মোট সাংগঠনিক ইউনিটে অন্তর্ভুক্ত হবে না।</div>';
    p += '<div class="rp-emarat"><span>৬. কতটি ওয়ার্ডে এমারত রয়েছে:</span>{d:p4f.a}<span>বৃদ্ধি:</span>{d:p4f.b}</div>';
    p += '<div class="rp-h2">৭. বিদায়ী ছাত্র-ছাত্রী জনশক্তির সংগঠনে যোগদান:</div>';
    p += rpTbl_([34.75, 21.75, 21.75, 21.75], rpHead_(['বিবরণ', 'সদস্য/সদস্যা', 'সাথী / অগ্রসর কর্মী', 'কর্মী']), rpRows_('p4g', [rpR_('মোট যোগদানকৃত ছাত্র-ছাত্রী সংখ্যা', rpRep_(3, I))]));
    p += '<div class="rp-h2">৮. সফর:</div>';
    p += rpTbl_([28.4, 33.4, 38.2], rpHead_(['উপজেলা/থানা দায়িত্বশীলদের সফর সংখ্যা', 'পৌরসভা / ইউনিয়ন আমীর/সভাপতির সফর সংখ্যা', 'পৌরসভা/ইউনিয়ন কর্মপরিষদ/টিম সদস্যদের সফর সংখ্যা']).replace(/<th>/g, '<th class="nb sm">'),
      '<tr class="tall"><td>{i:p4h.0.0}</td><td>{i:p4h.0.1}</td><td>{i:p4h.0.2}</td></tr>');
    p += '<div class="rp-h2">৯. ইয়ানত দাতা:</div>';
    p += rpTbl_([33.3, 33.3, 33.4], rpHead_(['নতুন ইয়ানত দাতা', 'মোট সংখ্যা', 'অর্থের পরিমাণ']), rpRows_('p4i', [rpR_('সহযোগী সদস্য', [I, I]), rpR_('সুধী', [I, I])]));
    P.push(p);

    // ---------------- পৃষ্ঠা ৫ ----------------
    const cMeet = [6, 32.5, 13.1, 12.9, 11.25, 12.1, 12.15];
    const hMeet = '<tr><th rowspan="2">ক্রম</th><th rowspan="2">বৈঠকের ধরণ (পুরুষ ও মহিলা)</th><th colspan="2">মোট সংখ্যা</th><th rowspan="2">টার্গেট</th><th colspan="2">গড় উপস্থিতি</th></tr><tr><th>পুরুষ</th><th>মহিলা</th><th>পুরুষ</th><th>মহিলা</th></tr>';
    p = '';
    p += '<div class="rp-h2 first">১০. সাংগঠনিক বৈঠকাদি:</div>';
    p += rpTbl_(cMeet, hMeet, rpRows_('p5a', [
      rpR_('মজলিসে শূরা বৈঠক', rpRep_(5, I), '', '১.'), rpR_('কর্মপরিষদ / টিম বৈঠক', rpRep_(5, S2), '', '২.'), rpR_('মাসিক সদস্য (রুকন) বৈঠক', rpRep_(5, I), '', '৩.'),
      rpR_('পৌরসভা/ইউনিয়ন বৈঠক', rpRep_(5, I), '', '৪.'), rpR_('ইউনিটে মোট কর্মী বৈঠক', rpRep_(5, I), '', '৫.'),
      rpR_('উলামা / শ্রমিক / যুব বৈঠক / সমাবেশ', rpRep_(5, S3), '', '৬.')]), 'big');
    p += '<div class="rp-h2 sp">প্রশিক্ষণঃ</div><div class="rp-h2">ক. তারবিয়াত (নৈতিক শিক্ষা ও সাংগঠনিক প্রশিক্ষণ):</div>';
    p += rpTbl_(cMeet, hMeet, rpRows_('p5b', [
      rpR_('ইউনিটে তারবিয়াতী বৈঠক', rpRep_(5, I), '', '১.'), rpR_('ওয়ার্ডভিত্তিক কর্মী শিক্ষা বৈঠক', rpRep_(5, I), '', '২.'),
      rpR_('পৌরসভা/ইউনিয়নভিত্তিক কর্মী শিক্ষা বৈঠক', rpRep_(5, I), 's', '৩.'), rpR_('গণশিক্ষা বৈঠক/গণ নৈশ্য ইবাদত', [S2, S2, I, S2, S2], '', '৪.')]), 'big');
    p += '<div class="gap"></div>';
    p += rpTbl_([6, 32.5, 10.25, 10.25, 10.25, 10.25, 10.25, 10.25],
      '<tr><th rowspan="2">ক্রম</th><th rowspan="2">প্রোগ্রামের ধরণ</th><th colspan="2">মোট গ্রুপ সংখ্যা</th><th colspan="2">অধিবেশন সংখ্যা</th><th colspan="2">গড় উপস্থিতি</th></tr><tr><th>পুরুষ</th><th>মহিলা</th><th>পুরুষ</th><th>মহিলা</th><th>পুরুষ</th><th>মহিলা</th></tr>',
      rpRows_('p5c', [
        rpR_('সদস্য (রুকন) পাঠচক্র', rpRep_(6, I), '', '১.'), rpR_('কর্মী পাঠচক্র / আলোচনা চক্র', rpRep_(6, S2), '', '২.'), rpR_('কুরআন স্টাডি সার্কেল', rpRep_(6, I), '', '৩.'),
        rpR_('দারস/সহীহ কুরআন তিলাওয়াত অনুশীলন', ['+প্রোগ্রাম সংখ্যা:', '+প্রোগ্রাম সংখ্যা:', 'g', 'g', I, I], 's', '৪.')]), 'big');
    p += '<div class="rp-h2 sp">খ. মানব সম্পদ উন্নয়ন কোর্সঃ</div>';
    p += rpTbl_([50, 50], rpHead_(['কোর্সের ধরন', 'অংশগ্রহণকারীর সংখ্যা']), rpRows_('p5d', [
      rpR_('দাওয়াহ্ / সমাজকর্ম / মিডিয়া', ['s3']), rpR_('আইসিটি/অফিস/ফিন্যান্সিয়াল ম্যানেজমেন্ট/ইংরেজি ভাষা/আরবি ভাষা', ['s5'], 's'), rpR_('ট্রেডভিত্তিক কারিগরি প্রশিক্ষণ*', [I])]));
    p += '<div class="rp-fn just">* ট্রেডভিত্তিক কারিগরি প্রশিক্ষণ কোর্সের আওতায় ফার্মিং (পোল্ট্রি, ফিশারিজ, ডেইরি), সেলাই/এমব্রয়ডারী মেশিন অপারেটর, ড্রাইভিং কাম অটোমেকানিক, রন্ধন শিল্প, হর্টিকালচার/নার্সারি, তাঁত শিল্প/বুটিকস, হস্ত শিল্প, ইলেক্ট্রিক্যাল এন্ড ইলেকট্রনিক্স সার্ভিসিং, সিভিল কন্সট্রাকশন/প্ল্যাস্টারিং, আমিনশীপ ইত্যাদি কোর্সসমূহের বাস্তবায়ন রিপোর্টেও যোগফল এখানে বসাতে হবে।</div>';
    p += '<div class="rp-h big2 sp">সমাজ সংস্কার ও সমাজ সেবাঃ</div>';
    p += '<div class="rp-h2">১. প্রশিক্ষিত সমাজকর্মী তৈরি <small class="nbld">(প্রশিক্ষিত সমাজকর্মী বলতে কেন্দ্রীয় মডিউলের আলোকে সমাজকর্ম মাস্টার ট্রেইনার দ্বারা প্রশিক্ষণপ্রাপ্ত জনশক্তিকে বুঝানো হয়েছে):</small></div>';
    p += rpTbl_([23.1, 26.6, 8.5, 32.8, 9], rpHead_(['~মোট প্রশিক্ষিত সমাজকর্মী সংখ্যা', '~এই বছর কয়টি প্রশিক্ষণ কোর্স হয়েছে', '~টার্গেট', '~এ বছর কতজন প্রশিক্ষণ কোর্স সম্পন্ন করেছেন', '~টার্গেট']).replace(/<th class="sm">/g, '<th class="nb sm">'),
      '<tr class="tall"><td>{i:p5e.0.0}</td><td>{i:p5e.0.1}</td><td>{i:p5e.0.2}</td><td>{i:p5e.0.3}</td><td>{i:p5e.0.4}</td></tr>');
    p += '<div class="rp-h2 sp">২. ব্যক্তিগত উদ্যোগে সামাজিক কাজ:</div>';
    p += rpTbl_([50, 50], rpHead_(['মোট কতজন ব্যক্তিগত উদ্যোগে সামাজিক কাজ করেছেন', 'মোট সেবাপ্রাপ্ত সংখ্যা']), '<tr class="tall"><td>{i:p5f.0.0}</td><td>{i:p5f.0.1}</td></tr>');
    P.push(p);

    // ---------------- পৃষ্ঠা ৬ ----------------
    p = '';
    p += '<div class="rp-h2 first">৩. সামষ্টিক / সেবা টিমের মাধ্যমে সামাজিক কাজ <small class="nbld2">(প্রযোজ্য ক্ষেত্রে)</small> :</div>';
    p += rpTbl_([33.3, 33.3, 33.4], rpHead_(['সাধারণ সেবা টিম সংখ্যা', 'টেকনিক্যাল সেবা টিম সংখ্যা', 'স্বেচ্ছাসেবক সেবা টিম সংখ্যা']), '<tr class="tall"><td>{i:p6a.0.0}</td><td>{i:p6a.0.1}</td><td>{i:p6a.0.2}</td></tr>');
    p += '<div class="gap"></div>';
    (function () {
      const L = [['ছোট ছোট উন্নয়নমূলক কাজ', I, false], ['সামাজিক অনুষ্ঠানে অংশগ্রহণ/সহায়তা প্রদান', S2, true], ['সামাজিক বিরোধ মীমাংসা', I, false], ['মানবিক সহায়তা প্রদান (কতজনকে)', I, false],
        ['কর্জে হাসানাহ প্রদান (কতজনকে)', I, false], ['পরিস্কার পরিচ্ছন্নতা অভিযান', S2, false], ['রোগীর পরিচর্যা / সহায়তা প্রদান (কতজনকে)', S2, true], ['স্বেচ্ছায় রক্ত দান (কতজন/কতজনকে)', S2, true],
        ['মাতৃত্বকালীন সময়ে সেবা প্রদান (কতজনকে)', I, true], ['নবজাতককে গিফট প্রদান (কতজনকে)', I, false], ['মেডিক্যাল ক্যাম্প (কতটি)', I, false], ['ভ্রাম্যমান স্কুল/মক্তব চালু', S2, false]];
      const Rr = [['শিক্ষা সহায়তা প্রদান (কতজনকে)', I], ['টেকনিক্যাল সেবা প্রদান (কতজন/কতজনকে)', S2], ['অনলাইনে সেবা প্রদান (কতজনকে)', I], ['বৃক্ষরোপন (কতটি)', I],
        ['জনসচেতনতামূলক প্রোগ্রাম (কতটি)', I], ['দুর্যোগকালীন সহায়তা প্রদান (কতজনকে)', I], ['ত্রাণ বিতরণ (কতজনকে)', I], ['ভিন্নধর্মাবলম্বীদের সেবা প্রদান (কতজন/কতজনকে)', S2],
        ['মাইয়্যেতের গোসল (কতজনকে)', I], ['জানাযায় অংশগ্রহণ / সহায়তা', I], ['স্বল্প পুঁজিতে কর্মসংস্থানের সহায়তা (কতজনকে)', I], ['অন্যান্য', I]];
      let body = '';
      L.forEach(function (d, r) {
        body += '<tr><td class="l' + (d[2] ? ' sm' : '') + '">' + d[0] + '</td><td>{' + d[1] + ':p6b.' + r + '.0}</td>' +
          '<td class="l' + (/টেকনিক্যাল|ভিন্নধর্মাবলম্বী/.test(Rr[r][0]) ? ' sm' : '') + '">' + Rr[r][0] + '</td><td>{' + Rr[r][1] + ':p6b.' + r + '.1}</td></tr>';
      });
      p += rpTbl_([33.4, 15.1, 37.4, 14.1], rpHead_(['বিবরণ', 'সংখ্যা', 'বিবরণ', 'সংখ্যা']), body);
    })();
    p += '<div class="rp-h2">৪. প্রাতিষ্ঠানিক উদ্যোগে সামাজিক কাজ:</div>';
    p += rpTbl_([50, 50], rpHead_(['বিবরণ', 'কতটি সাংগঠনিক ওয়ার্ডে']), rpRows_('p6c', [
      rpR_('কতটি সামাজিক প্রতিষ্ঠান রয়েছে', [I]), rpR_('কতটি প্রতিষ্ঠানে সামাজিক কাজ হয়েছে', [I]), rpR_('কতটি নতুন সামাজিক প্রতিষ্ঠান চালু হয়েছে (প্রযোজ্য ক্ষেত্রে)', [I])]));
    p += '<div class="rp-h2">৫. স্বাস্থ্য ও পরিবার কল্যাণমূলক কাজ:</div>';
    p += rpTbl_([19, 19.1, 43.8, 18.1], '',
      '<tr><td class="l">স্বাস্থ্যকর্মী তৈরি সংখ্যা</td><td>{i:p6d.0.0}</td><td class="l">স্বাস্থ্যকর্মী প্রশিক্ষণ প্রোগ্রামে মোট অংশগ্রহণকারীর সংখ্যা</td><td>{i:p6d.0.1}</td></tr>' +
      '<tr><td class="l">নার্স তৈরি সংখ্যা</td><td>{i:p6d.1.0}</td><td class="l">কতজন স্বাস্থ্যসেবা কাজে অংশগ্রহণ করেছেন</td><td>{i:p6d.1.1}</td></tr>' +
      '<tr><td class="l">ধাত্রী তৈরি সংখ্যা</td><td>{i:p6d.2.0}</td><td class="l">সেবাপ্রাপ্ত সংখ্যা</td><td>{i:p6d.2.1}</td></tr>');
    p += '<div class="rp-line pct"><b>৬. সামাজিক কাজের জন্য মোট আয়ের কত শতাংশ ব্যয় করা হয়েছে :</b> <span class="pctbox">{i:p6e}<em>%</em></span></div>';
    p += '<div class="rp-h big2 sp">রাষ্ট্রীয় সংস্কার ও সংশোধনঃ</div>';
    p += '<div class="rp-h2">১. রাজনৈতিক ও প্রশাসনিক যোগাযোগ:</div>';
    p += rpTbl_([33.4, 33.3, 33.3], rpHead_(['~যোগাযোগের ধরন', '~মোট কতজন যোগাযোগ করেছেন', '~মোট কতজনের সাথে যোগাযোগ হয়েছে']), rpRows_('p6f', [rpR_('রাজনৈতিক ব্যক্তিবর্গ', [I, I]), rpR_('প্রশাসনিক ব্যক্তিবর্গ', [I, I])]));
    p += '<div class="rp-h2">২. কর্মসূচী বাস্তবায়ন:</div>';
    p += rpTbl_([40.4, 29.7, 29.9], rpHead_(['কর্মসূচীর বিবরণ', 'মোট সংখ্যা', 'গড় উপস্থিতি']), rpRows_('p6g', [
      rpR_('কেন্দ্র ঘোষিত রাজনৈতিক কর্মসূচী পালন', [I, 'gd']), rpR_('স্থানীয়ভাবে ঘোষিত কর্মসূচি: জনসভা/সমাবেশ/মিছিল', [S3, S3], 's'),
      rpR_('পোস্টার/লিফলেট/বুকলেট/স্মারকলিপি বিতরণ', [S3, S2], 's'), rpR_('অন্যান্য', [I, I])]));
    p += '<div class="rp-h2">৩. জাতীয় ও আন্তর্জাতিক দিবস পালন:</div>';
    p += rpTbl_([20.6, 17.25, 12.1, 23.1, 14.4, 12.55], rpHead_(['~দিবসসমূহ', '~মোট প্রোগ্রাম সংখ্যা', '~গড় উপস্থিতি', '~দিবসসমূহ', '~মোট প্রোগ্রাম সংখ্যা', '~গড় উপস্থিতি']),
      [['স্বাধীনতা ও জাতীয় দিবস', 'আন্তর্জাতিক মাতৃভাষা দিবস'], ['বিজয় দিবস', 'আন্তর্জাতিক নারী দিবস'], ['অন্যান্য', 'মে দিবস']].map(function (d, r) {
        return '<tr><td class="l">' + d[0] + '</td><td>{i:p6h.' + r + '.0}</td><td>{i:p6h.' + r + '.1}</td><td class="l">' + d[1] + '</td><td>{i:p6h.' + r + '.2}</td><td>{i:p6h.' + r + '.3}</td></tr>';
      }).join(''));
    P.push(p);

    // ---------------- পৃষ্ঠা ৭ ----------------
    p = '';
    p += '<div class="rp-h2 first">৪. জাতীয় ও স্থানীয় নির্বাচনভিত্তিক কার্যক্রম:</div>';
    p += rpTbl_([14, 9.9, 12.5, 8.9, 16, 22.6, 16.1],
      '<tr><th rowspan="2" class="sm2">নির্বাচনের ধরণ</th><th rowspan="2" class="sm2">মোট ওয়ার্ড সংখ্যা</th><th rowspan="2" class="sm2">মোট প্রার্থী সংখ্যা <small>(পুরুষ/মহিলা)</small></th><th rowspan="2" class="sm2">অংশগ্রহণ সংখ্যা</th><th colspan="2" class="sm2">নির্বাচিত সংখ্যা</th><th rowspan="2" class="sm2">দ্বিতীয় অবস্থান <small>(পু/ম)</small></th></tr>' +
      '<tr><th class="sm2">মেয়র/চেয়ারম্যান</th><th class="sm2">কাউন্সিলর/মেম্বার <small>(পুরুষ/মহিলা)</small></th></tr>',
      rpRows_('p7a', [rpR_('পৌরসভা', [I, S2, S2, I, S2, S2]), rpR_('ইউনিয়ন পরিষদ', [I, S2, S2, I, S2, S2])]));
    p += '<div class="gap"></div>';
    p += rpTbl_([31.75, 22.75, 22.75, 22.75], rpHead_(['প্রস্তুতিমূলক কার্যক্রমের ধরন', 'মোট সংখ্যা', 'বৃদ্ধি', 'টার্গেট']), rpRows_('p7b', [
      rpR_('মোট ভোট কেন্দ্র (জাতীয়/স্থানীয়)', [S2, S2, 'g'], 's'), rpR_('মোট ভোট কমিটি/কেন্দ্র/বুথভিত্তিক ইউনিট', [S3, S3, S3], 's')]));
    p += '<div class="gap"></div>';
    p += rpTbl_([54.5, 45.5], '', rpRows_('p7c', [rpR_('পৌরসভা/ইউনিয়ন/ওয়ার্ডভিত্তিক নির্বাচন পরিচালনা কমিটির বৈঠক সংখ্যা', ['s3'], 's')]));
    p += '<div class="rp-boxtitle"><span>বায়তুলমাল</span></div>';
    p += '<div class="rp-line dots2"><b>ধার্যকৃত নিছাব :</b> {d:p7.nisab}</div>';
    (function () {
      const inc = ['প্রাপ্ত নিছাব', 'সরাসরি ইয়ানত', 'এককালীন', 'যাকাত', 'নির্বাচনী ফান্ড', 'প্রকাশনা / বই বিক্রি', null, null, null];
      const exp = ['নিছাব পরিশোধ', 'এককালীন', 'স্থানীয় খরচ', 'যাতায়াত', 'মোবাইল বিল', 'যাকাত', 'নির্বাচনী ফান্ড', 'প্রকাশনা ক্রয় / ঘাটতি', null];
      const tIn = ['মোট আয় :', 'গত মাসের উদ্বৃত্ত :', 'সর্বমোট আয় :'];
      const tEx = ['মোট ব্যয় :', 'গত মাসের উদ্বৃত্ত / ঘাটতি :', 'সর্বমোট ব্যয় :'];
      const mk = function (pre, arr, tot, head) {
        const rows = arr.map(function (t) { return rpR_(t, [I]); }).concat(tot.map(function (t) { return rpR_(t, [I], 'b'); }));
        return rpTbl_([63, 37], rpHead_([head, 'পরিমাণ']), rpRows_(pre, rows), 'big');
      };
      p += rpTwo_(48.9, mk('p7i', inc, tIn, 'আয়ের বিবরণ'), 48.75, mk('p7e', exp, tEx, 'ব্যয়ের বিবরণ'));
    })();
    p += '<div class="rp-h2 sp">উদ্বৃত্ত / ঘাটতি টাকার বিবরণ :</div>{t:p7.note}';
    p += '<div class="rp-h2 sp">পৌরসভা/ইউনিয়ন আমীর/সভাপতির মন্তব্য:</div>{t:p7.cmt}';
    p += '<div class="rp-sign"><span>স্বাক্ষর ও তারিখ</span></div><div class="rp-endline"></div>';
    P.push(p);

    _rpPagesCache = P;
    return P;
  }


  // ---------- রেন্ডার (ফরম ও প্রিন্ট একই স্পেক থেকে) ----------
  const RP_CSS_ = [
    ".rp-page{position:relative;width:184.6mm;min-height:271mm;font-family:'Noto Sans Bengali','Kalpurush','SolaimanLipi',Arial,sans-serif;font-size:9.5pt;line-height:1.28;color:#000;box-sizing:border-box;background:#fff}",
    ".rp-page{display:flex;flex-direction:column}",
    ".rp-body{flex:1 1 auto}",
    ".rp-foot{position:relative;flex:0 0 7mm;height:7mm;font-size:8.5pt;display:flex;align-items:flex-end;justify-content:flex-end}",
    ".rp-foot .pn{position:absolute;left:0;right:0;bottom:0;text-align:center;transform:translateY(3.5mm)}",
    ".rp-foot .fr{white-space:pre;position:relative;transform:translateY(3.5mm)}",
    "table.rp td.l.md{font-size:8.6pt;white-space:nowrap}",
    ".rp-emarat{display:flex;align-items:baseline;gap:2mm;font-weight:700;font-size:11.5pt;margin:3mm 0 2mm}.rp-emarat span{white-space:nowrap}.rp-emarat .rpd{flex:1 1 0;min-width:0;font-weight:400}.rp-emarat>:nth-child(2){flex-grow:2.2}.rp-emarat>:nth-child(4){flex-grow:1.4}",
    ".rp-top{text-align:center;margin-bottom:2mm}",
    ".rp-bis{font-size:8pt}.rp-title{font-size:15pt;font-weight:700;line-height:1.2}.rp-sub{font-size:11.5pt;font-weight:700}.rp-star{font-size:7.5pt}",
    ".rp-sel{text-decoration:underline}",
    ".rp-line{font-size:11pt;margin:1.6mm 0;display:flex;align-items:baseline;gap:2mm}.rp-line.sm{font-size:9pt;margin:1mm 0}",
    ".rp-line.two{justify-content:space-between}.rp-line .w55{width:55%}.rp-line .w45{width:45%}.rp-line .w65{width:65%}.rp-line .w35{width:35%}",
    ".rp-line>span{display:flex;align-items:baseline;gap:1.5mm}.rp-line.two>span:last-child{justify-content:flex-end}",
    ".rp-dbl{border-top:1.2px solid #000;border-bottom:1.2px solid #000;height:1.2mm;margin:2mm 0 3mm}",
    ".rp-h{font-weight:700;font-size:10.5pt;margin:2.5mm 0 1mm}.rp-h.big2,.rp-h2.big2{font-size:11.5pt}.rp-h.sp,.rp-h2.sp{margin-top:4mm}",
    ".rp-h2{font-weight:700;font-size:10.5pt;margin:2.6mm 0 1mm}.rp-h2.first{margin-top:0}",
    ".rp-h2 small.nbld{font-size:7.5pt;font-weight:400}.rp-h2 small.nbld2{font-size:9.5pt;font-weight:400}",
    ".rp-chk{font-size:7pt;margin:0 0 1mm}",
    ".rp-fn{font-size:7pt;margin:.6mm 0 1mm;line-height:1.3}.rp-fn.xs{font-size:6pt}.rp-fn.just{text-align:justify}",
    ".gap{height:2.5mm}",
    ".rp-two{display:flex;gap:2%;align-items:flex-start}",
    "table.rp{width:100%;border-collapse:collapse;table-layout:fixed}",
    "table.rp td,table.rp th{border:1px solid #000;padding:.4mm 1mm;font-size:9pt;vertical-align:middle;word-wrap:break-word;overflow-wrap:anywhere}",
    "table.rp th{font-weight:700;font-size:10.5pt;text-align:center;line-height:1.2}",
    "table.rp th.sm{font-size:7.5pt}table.rp th.sm2{font-size:8pt}table.rp th.nb{font-weight:400;font-size:9pt}table.rp th.nb.sm{font-size:7.5pt}",
    "table.rp th small{font-size:6.5pt;font-weight:400}",
    "table.rp td{height:6mm;text-align:center}table.rp td.l{text-align:left;font-size:9.5pt}table.rp td.l.sm{font-size:7.8pt}",
    "table.rp td.rt{text-align:right;font-weight:700}table.rp td.c{text-align:center}table.rp td.pl small{font-size:6pt;margin-right:.5mm}",
    "table.rp.big td{height:6.6mm}table.rp tr.tall td{height:9mm}table.rp tr.tall2 td{height:11mm}",
    "table.rp td.g{background:#c0c0c0}table.rp td.gd{background:#808080}table.rp td.sec{background:#c8c8c8;font-weight:700;text-align:left;font-size:10.5pt}",
    ".rp-boxtitle{text-align:center;margin:4mm 0 2mm}.rp-boxtitle span{display:inline-block;border:1.3px solid #000;border-radius:2mm;padding:.6mm 4mm;font-weight:700;font-size:11.5pt;box-shadow:1px 1px 0 #000}",
    ".rp-line.pct{margin:1.5mm 0}.pctbox{display:inline-flex;align-items:center;border:1px solid #000;width:30mm;height:6.5mm}.pctbox .rv,.pctbox input{flex:1}.pctbox em{font-style:normal;padding-right:2mm}",
    ".rp-sign{margin-top:8mm;text-align:right;font-weight:700}.rp-sign span{display:inline-block;border-top:1px solid #000;padding:0 2mm;font-size:9.5pt}",
    ".rp-endline{border-top:1.4px solid #000;margin-top:1.5mm}",
    ".rp-page input,.rp-page textarea{font:inherit;color:#000;border:0;background:transparent;width:100%;box-sizing:border-box;text-align:center;padding:0;margin:0;outline:none;min-width:0}",
    ".rp-page .rps{display:flex;align-items:center;justify-content:center;gap:1px}.rp-page .rps i{font-style:normal}.rp-page .rps input{flex:1 1 0;width:0}",
    ".rp-page .rpauto{background:#eef6f1;font-weight:700}.rp-page .rpd{border-bottom:1px dotted #000;flex:1;text-align:center;min-width:12mm}.rp-page .rpd.rv{display:inline-block;min-height:1.2em;border-bottom:1px dotted #000;text-align:center}",
    ".rp-page td.l input{text-align:left}",
    ".rp-page input,.rp-page select,.rp-page textarea{border-radius:0 !important;box-shadow:none !important;-webkit-appearance:none;appearance:none}",
    ".rp-page input.rpd,.rp-page select.rpd{border-top:0 !important;border-left:0 !important;border-right:0 !important;border-bottom:1px dotted #000 !important}",
    ".rp-page select.rpd{flex:1;min-width:30mm;max-width:62mm;font:inherit;border:0;border-bottom:1px dotted #000;background:transparent;text-align:center;text-align-last:center;padding:0;outline:none;-webkit-appearance:none;appearance:none}",
    ".rp-page textarea{display:block;text-align:justify;border:0;resize:none;line-height:1.5;font-size:10pt}",
    ".rp-page .rv{display:inline-block;min-width:1em;white-space:pre-wrap}.rp-page td .rv{display:block;min-height:1.1em}.rp-page .rps .rv{display:inline-block;flex:1;text-align:center;min-height:1.1em}",
    ".rp-page .rta{display:block;white-space:pre-wrap;font-size:10pt;line-height:1.5;text-align:justify}"
  ].join('\n');

  const RP_TA_H_ = { 'p7.note': '24mm', 'p7.cmt': '44mm' };

  function rpTypeHtml_(sel) {
    return RP_TYPES_.map(function (t) { return '<span class="' + (t === sel ? 'rp-sel' : '') + '">' + t + '</span>'; }).join('/') + ' রিপোর্ট';
  }

  function rpFill_(html, mode, data) {
    return html.replace(/\{type\}/g, rpTypeHtml_(data['h.type'] || ''))
      .replace(/\{(i|d|t|l|m|s\d):([\w.\-]+)\}/g, function (m, t, k) {
        if (/^s\d$/.test(t)) {
          const n = parseInt(t.slice(1), 10);
          const parts = [];
          for (let q = 0; q < n; q++) {
            const v = rpBn_(data[k + '#' + q] || '');
            parts.push(mode === 'form'
              ? '<input type="text" data-k="' + k + '#' + q + '" value="' + escapeHtml(v) + '">'
              : '<span class="rv">' + (escapeHtml(v) || '&nbsp;') + '</span>');
          }
          return '<span class="rps">' + parts.join('<i>/</i>') + '</span>';
        }
        const v = (t === 'm') ? (data[k] || '') : rpBn_(data[k] || '');
        if (t === 'm') {
          if (mode !== 'form') return '<span class="rv rpd">' + (escapeHtml(v) || '&nbsp;') + '</span>';
          const opts = RP_MONTHS_.slice();
          if (v && opts.indexOf(v) === -1) opts.push(v);
          return '<select class="rpd" id="rp-month" data-k="' + k + '"><option value="">নির্বাচন করুন</option>' +
            opts.map(function (o) { return '<option value="' + escapeHtml(o) + '"' + (o === v ? ' selected' : '') + '>' + escapeHtml(o) + '</option>'; }).join('') + '</select>';
        }
        if (t === 't') {
          return mode === 'form'
            ? '<textarea data-k="' + k + '" style="height:' + RP_TA_H_[k] + '">' + escapeHtml(v) + '</textarea>'
            : '<div class="rta" style="height:' + RP_TA_H_[k] + '">' + escapeHtml(v) + '</div>';
        }
        const cls = (t === 'd' ? 'rpd' : '') + (RP_AUTO_KEYS_[k] ? ' rpauto' : '');
        return mode === 'form'
          ? '<input type="text" class="' + cls + '" data-k="' + k + '" value="' + escapeHtml(v) + '"' + (RP_AUTO_KEYS_[k] ? ' readonly tabindex="-1" title="অটো হিসাব"' : '') + '>'
          : '<span class="rv ' + cls + '">' + (escapeHtml(v) || '&nbsp;') + '</span>';
      });
  }

  function rpRenderPages_(mode, data) {
    const bn = ['১', '২', '৩', '৪', '৫', '৬', '৭'];
    return rpBuildPages_().map(function (html, i) {
      return '<div class="rp-sheet"><div class="rp-page"><div class="rp-body">' + rpFill_(html, mode, data) + '</div>' +
        '<div class="rp-foot"><span class="pn">' + bn[i] + '</span><span class="fr">পৌরসভা/ইউনিয়ন          ফরম নং ৫</span></div></div></div>';
    }).join('');
  }

  // ---------- ফরম নিয়ন্ত্রণ ----------
  let _rpEditId = '';
  let _rpAux_ = {};   // স্থানান্তর সংখ্যা ইত্যাদি লুকানো মান (ঘাটতি হিসাবের জন্য)
  let _rpList = [];

  function rpInjectCss_() {
    if (document.getElementById('rpCss')) return;
    const st = document.createElement('style');
    st.id = 'rpCss';
    st.textContent = RP_CSS_ +
      '\n.rp-wrap{background:#dfe3e6;padding:12px;border-radius:8px;overflow-x:auto}' +
      '\n.rp-sheet{background:#fff;margin:0 auto 14px;box-shadow:0 1px 8px rgba(0,0,0,.3);padding:12.7mm;width:210mm;box-sizing:border-box;min-height:297mm}' +
      '\n.rp-page input:hover,.rp-page textarea:hover{background:#fffbe0}.rp-page input:focus,.rp-page textarea:focus{background:#fff6b0}' +
      '\n#rpPreview{position:fixed;top:0;left:0;right:0;bottom:0;z-index:9999;background:#525659;display:flex;flex-direction:column}' +
      '\n.rpv-bar{display:flex;justify-content:space-between;align-items:center;gap:10px;padding:8px 14px;background:#323639;color:#fff;flex-wrap:wrap}' +
      '\n.rpv-body{flex:1;overflow:auto;padding:14px}' +
      '\n.rp-prev .rp-page{height:271mm;min-height:0;overflow:visible}.rp-prev .rp-sheet{min-height:0}' +
      '\n.rp-savebar{position:sticky;bottom:0;background:#fff;border-top:1px solid #ddd;padding:10px 0;margin-top:10px;display:flex;gap:10px;z-index:5}';
    document.head.appendChild(st);
  }

  function rpCollect_() {
    const data = {};
    const root = document.getElementById('rpSheets');
    root.querySelectorAll('[data-k]').forEach(function (el) { if (el.value !== '') data[el.getAttribute('data-k')] = el.value; });
    Object.keys(_rpAux_).forEach(function (k) { data[k] = _rpAux_[k]; });
    data['h.type'] = 'মাসিক';
    return data;
  }

  function rpShowForm_(data) {
    _rpAux_ = {};
    Object.keys(data).forEach(function (k) { if (k.indexOf('aux.') === 0) _rpAux_[k] = data[k]; });
    rpAutoCalcData_(data);
    document.getElementById('rpSheets').innerHTML = rpRenderPages_('form', data);
  }

  // কোনো সংখ্যা বদলালে অটো ঘরগুলো সঙ্গে সঙ্গে হালনাগাদ
  // আগের মাসের রিপোর্টের "গত মাসের উদ্বৃত্ত/ঘাটতি" (ব্যয় অংশ) → এ মাসের আয় অংশের "গত মাসের উদ্বৃত্ত"
  function rpFetchPrevBalance_() {
    const g = function (k) { const el = document.querySelector('#rpSheets [data-k="' + k + '"]'); return el ? el.value.trim() : ''; };
    const month = g('h.month'), year = g('h.year'), name = g('h.union');
    const idx = RP_MONTHS_.indexOf(month);
    if (idx < 0 || !year || !name) return;
    let pm = RP_MONTHS_[idx - 1], py = rpYearKey_(year);
    if (idx === 0) { pm = 'ডিসেম্বর'; py = String((parseInt(py, 10) || 0) - 1); }
    google.script.run
      .withSuccessHandler(function (res) {
        if (!res || !res.success || !res.data || !res.data.length) return;
        const d = rpAutoCalcData_(Object.assign({}, res.data[0].data));
        const bal = rpNum_(d['p7e.10.0']);
        if (bal === null) return;
        const el = document.querySelector('#rpSheets [data-k="p7i.10.0"]');
        if (!el) return;
        el.value = rpBn_(String(bal));
        rpRecalcDom_();
      })
      .withFailureHandler(function () { /* নীরবে ব্যর্থ */ })
      .getUnionReportsForSum(py, [pm], name);
  }

  // সদস্য তালিকা ও পরিকল্পনা থেকে: পৃষ্ঠা ৩ (বিগত/বৃদ্ধি/টার্গেট) ও পৃষ্ঠা ১ (মোট জনশক্তি সংখ্যা) — বসার পরও পরিবর্তনযোগ্য
  function rpFetchMemberStats_() {
    const g = function (k) { const el = document.querySelector('#rpSheets [data-k="' + k + '"]'); return el ? el.value.trim() : ''; };
    const month = g('h.month'), year = rpYearKey_(g('h.year'));
    if (RP_MONTHS_.indexOf(month) < 0 || !year) return;
    google.script.run
      .withSuccessHandler(function (res) {
        if (!res || !res.success || !res.data) return;
        const s = res.data;
        const put = function (k, v) {
          const el = document.querySelector('#rpSheets [data-k="' + k + '"]');
          if (el) el.value = (v === null || v === undefined || v === '') ? '' : rpBn_(String(v));
        };
        put('p3b.0.0', s.past.rukon); put('p3b.0.2', s.incr.rukon); put('p3b.0.4', s.target.rukon);
        put('p3b.1.0', s.past.kormi); put('p3b.1.2', s.incr.kormi); put('p3b.1.4', s.target.kormi);
        put('p1b.0.0', s.upto.male.rukon); put('p1b.0.1', s.upto.male.kormi);
        put('p1b.0.2', s.upto.female.rukon); put('p1b.0.3', s.upto.female.kormi);
        _rpAux_['aux.trfRukon'] = String(s.trf.rukon);
        _rpAux_['aux.trfKormi'] = String(s.trf.kormi);
        rpRecalcDom_();
      })
      .withFailureHandler(function () { /* নীরবে ব্যর্থ */ })
      .getReportMemberStats(year, month);
  }

  function rpRecalcDom_() {
    const data = rpCollect_();
    rpAutoCalcData_(data);
    document.querySelectorAll('#rpSheets [data-k]').forEach(function (el) {
      const k = el.getAttribute('data-k');
      if (RP_AUTO_KEYS_[k]) el.value = data[k] || '';
    });
  }

  function rpNewData_() {
    const d = { 'h.type': 'মাসিক' };
    d['h.year'] = String(new Date().getFullYear());
    if (_mainBranchName) d['h.union'] = _mainBranchName;
    return d;
  }

  function rpReset_() {
    _rpEditId = '';
    _rpAux_ = {};
    rpShowForm_(rpNewData_());
    document.getElementById('rpSaveBtn').textContent = '💾 সংরক্ষণ';
  }

  function rpLoadList_() {
    const box = document.getElementById('rpList');
    box.innerHTML = '<div class="no-result">লোড হচ্ছে...</div>';
    google.script.run
      .withSuccessHandler(function (res) {
        _rpList = (res && res.success && res.data) ? res.data : [];
        rpRenderList_();
      })
      .withFailureHandler(function () { box.innerHTML = '<div class="no-result">লোড করতে সমস্যা হয়েছে</div>'; })
      .getUnionReportList();
  }

  function rpRenderList_() {
    const box = document.getElementById('rpList');
    rpPopulateFilters_();
    const rows = rpFilteredList_();
    if (!rows.length) { box.innerHTML = '<div class="no-result">কোনো রিপোর্ট নেই</div>'; return; }
    let html = '<table class="dhajjo-table"><thead><tr><th>ক্রম</th><th>শাখার নাম</th><th>মাস</th><th>বছর</th><th>অ্যাকশন</th></tr></thead><tbody>';
    rows.forEach(function (r, i) {
      html += '<tr><td>' + toBnNumber(i + 1) + '</td><td>' + escapeHtml(r.name || '—') + '</td><td>' + escapeHtml(r.month || '—') + '</td><td>' + escapeHtml(toBnNumber(r.year || '') || '—') + '</td>' +
        '<td><button type="button" class="icon-btn" data-act="edit" data-idx="' + i + '" title="এডিট" aria-label="এডিট">✏️</button> ' +
        '<button type="button" class="icon-btn" data-act="print" data-idx="' + i + '" title="প্রিভিউ ও প্রিন্ট" aria-label="প্রিন্ট">🖨️</button> ' +
        '<button type="button" class="icon-btn" data-act="delete" data-idx="' + i + '" title="ডিলেট" aria-label="ডিলেট">🗑️</button></td></tr>';
    });
    box.innerHTML = html + '</tbody></table>';
    bindRowActions_(box, rows, { edit: rpEdit_, print: rpPrintRec_, delete: rpDelete_ });
  }

  function rpFetch_(rec, cb) {
    google.script.run
      .withSuccessHandler(function (res) {
        if (res && res.success) cb(res.data || {});
        else showToast('সমস্যা হয়েছে: ' + ((res && res.error) || ''), 'error');
      })
      .withFailureHandler(function (err) { showToast('সমস্যা হয়েছে: ' + err.message, 'error'); })
      .getUnionReport(rec.id);
  }

  function rpEdit_(rec) {
    rpFetch_(rec, function (data) {
      _rpEditId = rec.id;
      rpShowForm_(data);
      document.getElementById('rpSaveBtn').textContent = '🔄 আপডেট';
      setFormCardOpen_('rpFormCard', 'rpFormToggleBtn', true, true);
    });
  }

  function rpDelete_(rec) {
    if (!confirm('আপনি কি নিশ্চিত এই রিপোর্টটি মুছে ফেলতে চান?')) return;
    google.script.run
      .withSuccessHandler(function (res) {
        if (res.success) { showToast(res.message, 'success'); if (_rpEditId === rec.id) rpReset_(); rpLoadList_(); }
        else showToast('সমস্যা হয়েছে: ' + res.error, 'error');
      })
      .withFailureHandler(function (err) { showToast('সমস্যা হয়েছে: ' + err.message, 'error'); })
      .deleteUnionReport(rec.id);
  }

  function rpSave_() {
    const data = rpCollect_();
    if (!data['h.month'] && !data['h.year']) { showToast('অনুগ্রহ করে মাস/সন লিখুন', 'error'); return; }
    const payload = { id: _rpEditId, type: data['h.type'], month: data['h.month'] || '', year: data['h.year'] || '', name: data['h.union'] || '', data: data };
    const btn = document.getElementById('rpSaveBtn');
    btn.disabled = true;
    google.script.run
      .withSuccessHandler(function (res) {
        btn.disabled = false;
        if (res.success) {
          showToast(res.message, 'success');
          rpReset_();
          setFormCardOpen_('rpFormCard', 'rpFormToggleBtn', false, false);
          rpLoadList_();
        } else showToast('সমস্যা হয়েছে: ' + res.error, 'error');
      })
      .withFailureHandler(function (err) { btn.disabled = false; showToast('সমস্যা হয়েছে: ' + err.message, 'error'); })
      .saveUnionReport(payload);
  }

  // ---------- যোগফল ও প্রিভিউ ----------
  function rpSumSkip_(k) {
    return k.indexOf('h.') === 0 || /\.[LR]$/.test(k) || k === 'p7.note' || k === 'p7.cmt' || k === 'p7.nisab';
  }

  function rpNum_(v) {
    const s = toEnglishDigits(String(v == null ? '' : v)).replace(/[,\s]/g, '');
    return /^-?\d+(\.\d+)?$/.test(s) ? parseFloat(s) : null;
  }

  // একাধিক মাসের ডাটা ঘর ধরে ধরে যোগ করে একটি ডাটা অবজেক্ট বানায়
  function rpSumData_(list) {
    const sums = {};
    list.forEach(function (item) {
      Object.keys(item.data || {}).forEach(function (key) {
        if (rpSumSkip_(key.split('#')[0])) return;
        const n = rpNum_(item.data[key]);
        if (n !== null) sums[key] = (sums[key] || 0) + n;
      });
    });
    const out = {};
    Object.keys(sums).forEach(function (k) { out[k] = toBnNumber(String(Math.round(sums[k] * 100) / 100)); });
    return out;
  }

  function rpYearKey_(y) { return toEnglishDigits(String(y == null ? '' : y)).trim(); }

  function rpPopulateFilters_() {
    const fill = function (id, first, vals, keep) {
      const sel = document.getElementById(id);
      const cur = sel.value;
      sel.innerHTML = '<option value="">' + first + '</option>' + vals.map(function (v) { return '<option value="' + escapeHtml(v) + '">' + escapeHtml(v) + '</option>'; }).join('');
      if (cur && vals.indexOf(cur) !== -1) sel.value = cur;
    };
    const names = [], years = [];
    _rpList.forEach(function (r) {
      const n = String(r.name || '').trim();
      if (n && names.indexOf(n) === -1) names.push(n);
      const y = String(r.year || '').trim();
      if (y && !years.some(function (x) { return rpYearKey_(x) === rpYearKey_(y); })) years.push(y);
    });
    years.sort(function (x, y) { return (parseInt(rpYearKey_(y), 10) || 0) - (parseInt(rpYearKey_(x), 10) || 0); });
    fill('rpf-name', 'শাখার নাম', names);
    fill('rpf-year', 'বছর', years);
    const ms = document.getElementById('rpf-month');
    if (ms.options.length < 2) fill('rpf-month', 'মাস', RP_MONTHS_.concat(Object.keys(RP_RANGES_)));
  }

  function rpMonthsOf_(month) {
    const range = RP_RANGES_[month];
    return range ? RP_MONTHS_.slice(range.from, range.to + 1) : (month ? [month] : []);
  }

  // তালিকার ফিল্টার: শাখার নাম, মাস (বা রেঞ্জ), বছর
  function rpFilteredList_() {
    const name = document.getElementById('rpf-name').value;
    const month = document.getElementById('rpf-month').value;
    const year = rpYearKey_(document.getElementById('rpf-year').value);
    const ms = rpMonthsOf_(month);
    return _rpList.filter(function (r) {
      if (name && String(r.name || '').trim() !== name) return false;
      if (year && rpYearKey_(r.year) !== year) return false;
      if (ms.length && ms.indexOf(String(r.month || '').trim()) === -1) return false;
      return true;
    });
  }

  function rpPreviewFromFilters_() {
    const name = document.getElementById('rpf-name').value;
    const month = document.getElementById('rpf-month').value;
    const year = document.getElementById('rpf-year').value;
    if (!name || !month || !year) { showToast('প্রিন্টের জন্য শাখার নাম, মাস ও বছর সিলেক্ট করুন', 'error'); return; }
    const range = RP_RANGES_[month];
    const months = rpMonthsOf_(month);
    const btn = document.getElementById('rpPrintBtn');
    btn.disabled = true;
    google.script.run
      .withSuccessHandler(function (res) {
        btn.disabled = false;
        if (!res || !res.success) { showToast('সমস্যা হয়েছে: ' + ((res && res.error) || ''), 'error'); return; }
        const list = res.data || [];
        if (!list.length) { showToast('এই শাখা, মাস ও বছরের কোনো রিপোর্ট পাওয়া যায়নি', 'error'); return; }
        let data;
        if (!range) {
          data = Object.assign({}, list[0].data);
        } else {
          data = rpSumData_(list);
          const last = list[list.length - 1].data || {};
          ['h.upazila', 'h.amir', 'p7.nisab'].forEach(function (k) { if (last[k]) data[k] = last[k]; });
          const first = list[0].data || {};
          if (first['p7i.10.0']) data['p7i.10.0'] = first['p7i.10.0']; else delete data['p7i.10.0'];   // শুরুর উদ্বৃত্ত
          // মোট জনশক্তি সংখ্যা (বছর/মাস শেষের অবস্থা) = শেষ মাসেরটি;  বিগত সময়ের সংখ্যা = প্রথম মাসেরটি
          ['p1b.0.0', 'p1b.0.1', 'p1b.0.2', 'p1b.0.3'].forEach(function (k) { if (last[k]) data[k] = last[k]; else delete data[k]; });
          ['p3b.0.0', 'p3b.1.0'].forEach(function (k) { if (first[k]) data[k] = first[k]; else delete data[k]; });
          if (list.length < months.length) showToast(toBnNumber(months.length) + ' মাসের মধ্যে ' + toBnNumber(list.length) + 'টি মাসের রিপোর্ট পাওয়া গেছে: ' + list.map(function (x) { return x.month; }).join(', '), 'success');
        }
        data['h.month'] = month;
        data['h.year'] = year;
        data['h.union'] = name;
        data['h.type'] = range ? range.type : 'মাসিক';
        rpShowPreview_(data);
      })
      .withFailureHandler(function (err) { btn.disabled = false; showToast('সমস্যা হয়েছে: ' + err.message, 'error'); })
      .getUnionReportsForSum(year, months, name);
  }

  // পিডিএফের মতো প্রিভিউ — এখান থেকে প্রিন্ট করা যাবে
  function rpShowPreview_(data) {
    rpAutoCalcData_(data);
    const old = document.getElementById('rpPreview');
    if (old) old.remove();
    const ov = document.createElement('div');
    ov.id = 'rpPreview';
    ov.innerHTML = '<div class="rpv-bar"><b>রিপোর্ট প্রিভিউ — ' + escapeHtml(data['h.month'] || '') + ' ' + escapeHtml(data['h.year'] || '') + '</b>' +
      '<span><button type="button" class="btn btn-primary btn-sm" id="rpvPrint">🖨️ প্রিন্ট</button> <button type="button" class="btn btn-secondary btn-sm" id="rpvClose">✖ বন্ধ</button></span></div>' +
      '<div class="rpv-body rp-prev">' + rpRenderPages_('print', data) + '</div>';
    document.body.appendChild(ov);
    const close = function () { ov.remove(); document.removeEventListener('keydown', onKey); };
    const onKey = function (e) { if (e.key === 'Escape') close(); };
    document.addEventListener('keydown', onKey);
    ov.querySelector('#rpvClose').addEventListener('click', close);
    ov.querySelector('#rpvPrint').addEventListener('click', function () { rpPrint_(data); });
    rpFit_(ov);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { rpFit_(ov); });
  }

  // ---------- প্রিন্ট: A4 পোর্ট্রেট, চারপাশে ০.৫ ইঞ্চি মার্জিন, প্রতি পৃষ্ঠার ডাটা নিজ পৃষ্ঠাতেই ----------
  function rpPrintRec_(rec) { rpFetch_(rec, function (data) { data['h.type'] = data['h.type'] || 'মাসিক'; rpShowPreview_(data); }); }

  function rpFit_(doc) {
    const MM = 96 / 25.4;
    doc.querySelectorAll('.rp-page').forEach(function (pg) {
      const body = pg.querySelector('.rp-body');
      const avail = (271 - 7) * MM - 1;
      body.style.zoom = '';
      const h = body.scrollHeight;
      if (h > avail) body.style.zoom = String(Math.max(0.5, (avail / h) - 0.005));
    });
  }

  function rpPrint_(data) {
    rpAutoCalcData_(data);
    const w = window.open('', '_blank');
    if (!w) { showToast('পপ-আপ ব্লক করা আছে — ব্রাউজারের সেটিংস থেকে পপ-আপ অনুমতি দিন', 'error'); return; }
    const css = RP_CSS_ +
      '\n@page{size:A4 portrait;margin:0.5in}html,body{margin:0;padding:0;background:#fff}' +
      '\n.rp-sheet{padding:0;margin:0;width:184.6mm}' +
      '\n.rp-page{height:271mm;min-height:0;overflow:visible;break-after:page;page-break-after:always}' +
      '\n.rp-sheet:last-child .rp-page{break-after:auto;page-break-after:auto}' +
      '\n*{-webkit-print-color-adjust:exact;print-color-adjust:exact}';
    w.document.open();
    w.document.write('<!DOCTYPE html><html><head><meta charset="utf-8"><title>সাংগঠনিক রিপোর্ট</title><style>' + css + '</style></head><body>' +
      rpRenderPages_('print', data) + '</body></html>');
    w.document.close();
    let done = false;
    function go() {
      if (done) return; done = true;
      try { rpFit_(w.document); w.focus(); w.print(); } catch (e) { /* ignore */ }
      setTimeout(function () { try { w.close(); } catch (e) { /* ignore */ } }, 400);
    }
    const ready = function () {
      if (w.document.fonts && w.document.fonts.ready) w.document.fonts.ready.then(function () { setTimeout(go, 150); });
      else setTimeout(go, 400);
    };
    if (w.document.readyState === 'complete') ready(); else { w.onload = ready; setTimeout(go, 1500); }
  }

  function initUnionReport_() {
    rpInjectCss_();
    document.getElementById('rpSaveBtn').addEventListener('click', rpSave_);
    document.getElementById('rpCancelBtn').addEventListener('click', function () {
      rpReset_();
      setFormCardOpen_('rpFormCard', 'rpFormToggleBtn', false, false);
    });
    ['rpf-name', 'rpf-month', 'rpf-year'].forEach(function (id) {
      document.getElementById(id).addEventListener('change', rpRenderList_);
    });
    document.getElementById('rpPrintBtn').addEventListener('click', rpPreviewFromFilters_);
    rpPopulateFilters_();
    document.getElementById('rpSheets').addEventListener('input', function (e) {
      const el = e.target;
      const k = el && el.getAttribute && el.getAttribute('data-k');
      if (!k) return;
      if (/[0-9]/.test(el.value)) {          // ইংরেজি সংখ্যা লিখলে অটো বাংলা
        const pos = el.selectionStart;
        el.value = rpBn_(el.value);
        try { el.setSelectionRange(pos, pos); } catch (err) { /* ignore */ }
      }
      if (k.indexOf('p1') === 0 || k.indexOf('p7') === 0 || k.indexOf('p3b') === 0) rpRecalcDom_();
    });
    document.getElementById('rpSheets').addEventListener('change', function (e) {
      const k = e.target && e.target.getAttribute && e.target.getAttribute('data-k');
      if (k === 'h.month' || k === 'h.year' || k === 'h.union') rpFetchPrevBalance_();
      if (k === 'h.month' || k === 'h.year') rpFetchMemberStats_();
    });
    rpReset_();
  }



  // ==================== সামাজিক প্রতিষ্ঠান: মসজিদ মিশন ও প্রতিষ্ঠান ====================
  const SOC_CLASSES_ = ['প্রাথমিক বিদ্যালয়/ইবতেদায়ী মাদরাসা', 'জুনিয়র দাখিল/অষ্টম শ্রেণি', 'দাখিল/এসএসসি', 'আলিম/এইচএসসি', 'ফাযিল/ডিগ্রি', 'অনার্স', 'কামিল/মাস্টার্স', 'হিফজ', 'নূরানী', 'কিন্টারগার্ডেন'];
  const SOC_CFG_ = {
    mosque: {
      prefix: 'mq', page: 'mosque-mission', title: 'মসজিদ তালিকা', formTitle: 'মসজিদ ফরম', listTitle: 'মসজিদ তালিকা', printTitle: 'মসজিদ তালিকা', rowTitle: 'মসজিদ',
      icon: '🕌', formBtn: '➕ মসজিদ ফরম', saveLabel: 'মসজিদ',
      batch: true, common: ['union', 'ward'], rowKeys: ['name', 'area', 'presidentName', 'presidentMobile', 'imamName', 'imamMobile'],
      fields: [
        { k: 'union', l: 'উপশাখা', t: 'upselect', req: true }, { k: 'ward', l: 'ওয়ার্ড', list: true },
        { k: 'name', l: 'মসজিদের নাম', req: true }, { k: 'area', l: 'এরিয়া' },
        { k: 'presidentName', l: 'সভাপতির নাম' }, { k: 'presidentMobile', l: 'মোবাইল নং', h: 'সভাপতির মোবাইল', t: 'tel' },
        { k: 'imamName', l: 'ইমামের নাম' }, { k: 'imamMobile', l: 'মোবাইল নং', h: 'ইমামের মোবাইল', t: 'tel' }
      ]
    },
    institution: {
      prefix: 'si', page: 'social-institution', title: 'প্রতিষ্ঠান', formTitle: 'প্রতিষ্ঠান ফরম', listTitle: 'প্রতিষ্ঠান তালিকা', printTitle: 'প্রতিষ্ঠান তালিকা', rowTitle: 'প্রতিষ্ঠান', icon: '🏫', formBtn: '➕ প্রতিষ্ঠান ফরম', saveLabel: 'প্রতিষ্ঠান',
      fields: [
        { k: 'union', l: 'উপশাখা', t: 'upselect', req: true }, { k: 'ward', l: 'ওয়ার্ড', list: true }, { k: 'area', l: 'এরিয়া' },
        { k: 'type', l: 'প্রতিষ্ঠান', t: 'select', opts: ['মাদরাসা', 'স্কুল', 'কলেজ'], req: true },
        { k: 'name', l: 'প্রতিষ্ঠানের নাম', req: true },
        { k: 'kind', l: 'ধরন', t: 'select', opts: ['সরকারি', 'বেসরকারি', 'এমপিও'], req: true },
        { k: 'classes', l: 'ক্লাস', t: 'select', opts: SOC_CLASSES_ },
        { k: 'headName', l: 'প্রধানের নাম' }, { k: 'headMobile', l: 'মোবাইল নং', h: 'প্রধানের মোবাইল', t: 'tel' }
      ]
    },
    candidate: {
      prefix: 'cd', page: 'election-candidate', title: 'প্রার্থী তালিকা', formTitle: 'প্রার্থী তালিকা ফরম', listTitle: 'প্রার্থী তালিকা', printTitle: 'প্রার্থী তালিকা', rowTitle: 'প্রার্থী',
      icon: '🗳️', formBtn: '➕ প্রার্থী ফরম', saveLabel: 'প্রার্থী', printMode: 'candidate',
      fields: [
        { k: 'year', l: 'নির্বাচন সাল', list: true, req: true },
        { k: 'union', l: 'ইউনিয়ন/ওয়ার্ড', list: true, req: true }, { k: 'ward', l: 'ওয়ার্ড', list: true },
        { k: 'post', l: 'প্রার্থী', t: 'select', opts: ['চেয়ারম্যান', 'মেম্বার', 'কাউন্সিলর'], req: true },
        { k: 'name', l: 'নাম', req: true },
        { k: 'mobile', l: 'মোবাইল নম্বর', t: 'tel' }, { k: 'profession', l: 'পেশা' },
        { k: 'address', l: 'ঠিকানা', full: true }
      ]
    }
  };
  const _soc_ = { mosque: { list: [], editId: '', rows: [{}] }, institution: { list: [], editId: '', rows: [] }, candidate: { list: [], editId: '', rows: [] } };

  function socInjectCss_() {
    if (document.getElementById('socCss')) return;
    const st = document.createElement('style');
    st.id = 'socCss';
    st.textContent = '.soc-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:10px 14px}.soc-grid .form-group{margin-bottom:0}.soc-grid .full{grid-column:1/-1}' +
      '\n.soc-checks{display:flex;flex-wrap:wrap;gap:6px 16px}.soc-checks label{display:inline-flex;align-items:center;gap:5px;font-weight:400;margin:0;cursor:pointer}.soc-checks input{width:auto}' +
      '\n.soc-modal{position:fixed;top:0;left:0;right:0;bottom:0;background:rgba(0,0,0,.5);z-index:9998;display:flex;align-items:center;justify-content:center;padding:12px}' +
      '\n.soc-box{background:#fff;border-radius:10px;padding:18px 20px;width:min(94vw,440px);max-height:92vh;overflow:auto;box-shadow:0 6px 30px rgba(0,0,0,.3)}.soc-box h3{margin:0 0 12px}' +
      '\n.soc-radios{display:flex;gap:18px;flex-wrap:wrap}.soc-radios label{display:inline-flex;align-items:center;gap:5px;font-weight:400;margin:0}.soc-radios input{width:auto}' +
      '\n.soc-actions{display:flex;gap:10px;margin-top:14px}' +
      '\n.soc-rowbox{border:1px solid #dfe8e2;border-radius:8px;padding:10px 12px;margin:10px 0;background:#fafcfb}.soc-rowno{font-weight:700;color:#0d5c3a;margin-bottom:6px}' +
      '\n.soc-rowgrid{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:8px 12px}.soc-rowgrid .form-group{margin-bottom:0}';
    document.head.appendChild(st);
  }

  function socFieldHtml_(p, f) {
    const id = p + '-f-' + f.k;
    let ctl;
    if (f.t === 'upselect') {
      ctl = '<select id="' + id + '"><option value="">নির্বাচন করুন</option></select>';
    } else if (f.t === 'select') {
      ctl = '<select id="' + id + '"><option value="">নির্বাচন করুন</option>' + f.opts.map(function (o) { return '<option value="' + escapeHtml(o) + '">' + escapeHtml(o) + '</option>'; }).join('') + '</select>';
    } else if (f.t === 'checks') {
      ctl = '<div class="soc-checks" id="' + id + '">' + f.opts.map(function (o) { return '<label><input type="checkbox" value="' + escapeHtml(o) + '"> ' + escapeHtml(o) + '</label>'; }).join('') + '</div>';
    } else {
      ctl = '<input type="text"' + (f.t === 'tel' ? ' inputmode="tel"' : '') + ' id="' + id + '"' + (f.list ? ' list="' + p + '-dl-' + f.k + '"' : '') + ' placeholder="' + escapeHtml(f.l) + '" autocomplete="off">' +
        (f.list ? '<datalist id="' + p + '-dl-' + f.k + '"></datalist>' : '');
    }
    return '<div class="form-group' + (f.full ? ' full' : '') + '"><label>' + escapeHtml(f.l) + (f.req ? ' <span style="color:#c0392b">*</span>' : '') + '</label>' + ctl + '</div>';
  }

  // ব্যাচ ফরম (মসজিদ): উপশাখা, ওয়ার্ড, সংখ্যা + সংখ্যা অনুযায়ী সারি
  function socFormBodyHtml_(cfg) {
    const p = cfg.prefix;
    if (!cfg.batch) return '<div class="soc-grid">' + cfg.fields.map(function (f) { return socFieldHtml_(p, f); }).join('') + '</div>';
    const common = cfg.fields.filter(function (f) { return cfg.common.indexOf(f.k) !== -1; });
    return '<div class="soc-grid">' + common.map(function (f) { return socFieldHtml_(p, f); }).join('') +
      '<div class="form-group"><label>সংখ্যা</label><input type="number" id="' + p + '-count" min="1" max="100" step="1" value="1" inputmode="numeric"></div></div>' +
      '<div id="' + p + 'Rows"></div>';
  }

  function socRowsRender_(kind) {
    const cfg = SOC_CFG_[kind], p = cfg.prefix, st = _soc_[kind], box = document.getElementById(p + 'Rows');
    if (!box) return;
    const fields = cfg.fields.filter(function (f) { return cfg.rowKeys.indexOf(f.k) !== -1; });
    box.innerHTML = st.rows.map(function (row, i) {
      return '<div class="soc-rowbox"><div class="soc-rowno">' + escapeHtml(cfg.rowTitle) + ' ' + toBnNumber(i + 1) + '</div><div class="soc-rowgrid">' +
        fields.map(function (f) {
          return '<div class="form-group"><label>' + escapeHtml(f.l) + (f.req ? ' <span style="color:#c0392b">*</span>' : '') + '</label>' +
            '<input type="text"' + (f.t === 'tel' ? ' inputmode="tel"' : '') + ' data-r="' + i + '" data-k="' + f.k + '" value="' + escapeHtml(row[f.k] || '') + '" placeholder="' + escapeHtml(f.l) + '" autocomplete="off"></div>';
        }).join('') + '</div></div>';
    }).join('');
  }

  function socSetCount_(kind, n) {
    const st = _soc_[kind];
    n = Math.max(1, Math.min(100, n));
    while (st.rows.length < n) st.rows.push({});
    if (st.rows.length > n) st.rows.length = n;
    socRowsRender_(kind);
  }

  function initSocial_() {
    socInjectCss_();
    Object.keys(SOC_CFG_).forEach(function (kind) {
      const cfg = SOC_CFG_[kind], p = cfg.prefix;
      const sec = document.getElementById('page-' + cfg.page);
      sec.innerHTML =
        '<div class="page-header-row"><h2 class="page-title">' + cfg.icon + ' ' + escapeHtml(cfg.title) + '</h2>' +
        '<div class="page-actions"><button type="button" class="btn btn-outline toggle-btn" id="' + p + 'FormToggleBtn">' + escapeHtml(cfg.formBtn) + '</button></div></div>' +
        '<div class="card" id="' + p + 'FormCard" style="display:none; margin-bottom:20px;"><h3 class="sub-title">' + escapeHtml(cfg.formTitle) + '</h3>' + socFormBodyHtml_(cfg) +
        '<div class="form-actions"><button type="button" class="btn btn-primary" id="' + p + 'SaveBtn">💾 সংরক্ষণ</button> <button type="button" class="btn btn-secondary" id="' + p + 'ResetBtn">✖ বাতিল</button></div></div>' +
        '<div class="card list-card" id="' + p + 'ListCard" style="margin-top:0;"><div class="list-head" style="flex-wrap:wrap; gap:10px;">' +
        '<h3 class="sub-title" style="margin:0;">' + escapeHtml(cfg.listTitle) + ' <span id="' + p + 'Count" style="font-weight:400;color:#666;font-size:13px;"></span></h3>' +
        '<div style="display:flex; gap:8px; align-items:center; flex-wrap:wrap;"><input type="text" id="' + p + 'Search" placeholder="🔍 সার্চ করুন..." autocomplete="off" style="width:auto; min-width:200px; max-width:260px;">' +
        '<button type="button" class="btn btn-outline btn-sm" id="' + p + 'PrintBtn">🖨️ প্রিন্ট</button></div></div>' +
        '<div id="' + p + 'List" class="list-scroll compact"><div class="no-result">লোড হচ্ছে...</div></div></div>';
      document.getElementById(p + 'SaveBtn').addEventListener('click', function () { socSave_(kind); });
      document.getElementById(p + 'ResetBtn').addEventListener('click', function () { socReset_(kind); setFormCardOpen_(p + 'FormCard', p + 'FormToggleBtn', false, false); });
      if (cfg.batch) {
        document.getElementById(p + '-count').addEventListener('input', function () {
          const n = parseInt(toEnglishDigits(this.value), 10);
          if (n > 0) socSetCount_(kind, n);
        });
        document.getElementById(p + 'Rows').addEventListener('input', function (e) {
          const el = e.target, i = el.getAttribute && el.getAttribute('data-r');
          if (i !== null && i !== undefined) _soc_[kind].rows[parseInt(i, 10)][el.getAttribute('data-k')] = el.value;
        });
      }
      document.getElementById(p + 'Search').addEventListener('input', function () { socRender_(kind); });
      document.getElementById(p + 'PrintBtn').addEventListener('click', function () { socOpenPrint_(kind); });
    });
  }

  // মূল শাখার উপশাখাগুলো (অটো) থেকে সিলেক্ট; আগের ডাটার নাম তালিকায় না থাকলেও যোগ হয়
  function socFillUp_(kind, extra) {
    const p = SOC_CFG_[kind].prefix, sel = document.getElementById(p + '-f-union');
    if (!sel || sel.tagName !== 'SELECT') return;   // প্রার্থী ফরমে উপশাখা সরাসরি লেখা হয় (অটো নয়)
    const cur = extra || sel.value;
    const names = _upashakhaList.map(function (u) { return u.name; });
    if (cur && names.indexOf(cur) === -1) names.push(cur);
    sel.innerHTML = '<option value="">নির্বাচন করুন</option>' + names.map(function (n) { return '<option value="' + escapeHtml(n) + '">' + escapeHtml(n) + '</option>'; }).join('');
    sel.value = cur || '';
  }

  function socReset_(kind) {
    const cfg = SOC_CFG_[kind], p = cfg.prefix;
    socFillUp_(kind, '');
    _soc_[kind].editId = '';
    if (cfg.batch) {
      _soc_[kind].rows = [{}];
      document.getElementById(p + '-count').value = 1;
      document.getElementById(p + '-count').disabled = false;
      socRowsRender_(kind);
    }
    cfg.fields.forEach(function (f) {
      if (cfg.batch && cfg.rowKeys.indexOf(f.k) !== -1) return;
      const el = document.getElementById(p + '-f-' + f.k);
      if (f.t === 'checks') el.querySelectorAll('input').forEach(function (c) { c.checked = false; });
      else el.value = '';
    });
    document.getElementById(p + 'SaveBtn').textContent = '💾 সংরক্ষণ';
  }

  function socValues_(kind) {
    const cfg = SOC_CFG_[kind], p = cfg.prefix, v = {};
    cfg.fields.forEach(function (f) {
      const el = document.getElementById(p + '-f-' + f.k);
      if (f.t === 'checks') v[f.k] = Array.prototype.filter.call(el.querySelectorAll('input'), function (c) { return c.checked; }).map(function (c) { return c.value; }).join(', ');
      else v[f.k] = (f.k === 'year' || (kind === 'candidate' && f.k === 'ward')) ? rpBn_(el.value.trim()) : el.value.trim();
    });
    return v;
  }

  function socLoad_(kind) {
    const p = SOC_CFG_[kind].prefix, st = _soc_[kind];
    const box = document.getElementById(p + 'List');
    if (st.loaded) socRender_(kind);   // আগের তালিকা সাথে সাথে দেখায়, পেছনে নতুন তথ্য আনে
    else box.innerHTML = '<div class="no-result">লোড হচ্ছে...</div>';
    const seq = st.seq = (st.seq || 0) + 1;
    google.script.run
      .withSuccessHandler(function (res) {
        if (seq !== st.seq) return;   // এর মধ্যে সংরক্ষণ/ডিলেট হলে পুরনো উত্তর বাদ
        if (res && res.success && res.data) { st.list = res.data; st.loaded = true; socRender_(kind); }
        else if (!st.loaded) { st.list = []; socRender_(kind); }
      })
      .withFailureHandler(function () { if (!st.loaded) box.innerHTML = '<div class="no-result">লোড করতে সমস্যা হয়েছে</div>'; })
      .getSocialList(kind);
  }

  function socUniq_(list, k) {
    const out = [];
    list.forEach(function (r) { const v = String(r[k] || '').trim(); if (v && out.indexOf(v) === -1) out.push(v); });
    return out.sort(function (a, b) { return a.localeCompare(b, 'bn'); });
  }

  function socRender_(kind) {
    const cfg = SOC_CFG_[kind], p = cfg.prefix, st = _soc_[kind];
    socFillUp_(kind);
    // ওয়ার্ড ও নির্বাচন সালের পরামর্শ তালিকা
    ['ward', 'year', 'union'].forEach(function (k) {
      const dl = document.getElementById(p + '-dl-' + k);
      let vals = socUniq_(st.list, k);
      if (kind === 'candidate' && k === 'ward') {   // ১নং–৯নং সবসময় থাকবে, এর বাইরেরগুলো (যেমন ১০নং) সরাসরি লেখা যাবে
        const fixed = [1, 2, 3, 4, 5, 6, 7, 8, 9].map(function (n) { return toBnNumber(n) + 'নং'; });
        vals = fixed.concat(vals.filter(function (v) { return fixed.indexOf(v) === -1; }));
      }
      if (dl) dl.innerHTML = vals.map(function (v) { return '<option value="' + escapeHtml(v) + '"></option>'; }).join('');
    });
    const q = document.getElementById(p + 'Search').value.trim().toLowerCase();
    const rows = st.list.filter(function (r) {
      if (!q) return true;
      return cfg.fields.some(function (f) { return String(r[f.k] || '').toLowerCase().indexOf(q) !== -1; });
    });
    const box = document.getElementById(p + 'List');
    document.getElementById(p + 'Count').textContent = rows.length ? '(মোট ' + toBnNumber(rows.length) + 'টি)' : '';
    if (!rows.length) { box.innerHTML = '<div class="no-result">কোনো তথ্য নেই</div>'; return; }
    const showNo = kind !== 'candidate';   // প্রার্থী তালিকায় ক্রম কলাম নেই
    let html = '<table class="dhajjo-table"><thead><tr>' + (showNo ? '<th>ক্রম</th>' : '') + cfg.fields.map(function (f) { return '<th>' + escapeHtml(f.h || f.l) + '</th>'; }).join('') + '<th>অ্যাকশন</th></tr></thead><tbody>';
    rows.forEach(function (r, i) {
      html += '<tr' + (r._pending ? ' style="opacity:.55"' : '') + '>' + (showNo ? '<td>' + toBnNumber(i + 1) + '</td>' : '') + cfg.fields.map(function (f) { return '<td>' + escapeHtml(r[f.k] || '—') + '</td>'; }).join('') +
        '<td style="white-space:nowrap"><button type="button" class="icon-btn" data-act="edit" data-idx="' + i + '" title="এডিট" aria-label="এডিট">✏️</button> ' +
        '<button type="button" class="icon-btn" data-act="print" data-idx="' + i + '" title="প্রিন্ট" aria-label="প্রিন্ট">🖨️</button> ' +
        '<button type="button" class="icon-btn" data-act="delete" data-idx="' + i + '" title="ডিলেট" aria-label="ডিলেট">🗑️</button></td></tr>';
    });
    box.innerHTML = html + '</tbody></table>';
    bindRowActions_(box, rows, {
      edit: function (r) { socEdit_(kind, r); },
      print: function (r) { socPrintRow_(kind, r); },
      delete: function (r) { socDelete_(kind, r); }
    });
  }

  function socSaveBatch_(kind) {
    const cfg = SOC_CFG_[kind], p = cfg.prefix, st = _soc_[kind];
    const common = {};
    cfg.common.forEach(function (k) { common[k] = document.getElementById(p + '-f-' + k).value.trim(); });
    if (!common.union) { showToast('অনুগ্রহ করে "' + cfg.fields[0].l + '" নির্বাচন করুন', 'error'); return; }
    const clean = function (row) { const o = {}; cfg.rowKeys.forEach(function (k) { o[k] = String(row[k] || '').trim(); }); return o; };
    const btn = document.getElementById(p + 'SaveBtn');
    const done = function (res) {
      btn.disabled = false;
      if (res.success) {
        showToast(res.message, 'success');
        socReset_(kind);
        setFormCardOpen_(p + 'FormCard', p + 'FormToggleBtn', false, false);
        socLoad_(kind);
      } else showToast('সমস্যা হয়েছে: ' + res.error, 'error');
    };
    const fail = function (err) { btn.disabled = false; showToast('সমস্যা হয়েছে: ' + err.message, 'error'); };
    if (st.editId) {
      const row = clean(st.rows[0] || {});
      if (!row.name) { showToast('অনুগ্রহ করে "' + cfg.rowTitle + 'র নাম" লিখুন', 'error'); return; }
      btn.disabled = true;
      google.script.run.withSuccessHandler(done).withFailureHandler(fail).saveSocial(kind, Object.assign({ id: st.editId }, common, row));
      return;
    }
    const rows = st.rows.map(clean).filter(function (r) { return r.name; });
    if (!rows.length) { showToast('অন্তত একটি ' + cfg.rowTitle + 'র নাম লিখুন', 'error'); return; }
    btn.disabled = true;
    google.script.run.withSuccessHandler(done).withFailureHandler(fail).saveSocialBatch(kind, common, rows);
  }

  function socSave_(kind) {
    const cfg = SOC_CFG_[kind], p = cfg.prefix, st = _soc_[kind];
    if (cfg.batch) { socSaveBatch_(kind); return; }
    const v = socValues_(kind);
    for (let i = 0; i < cfg.fields.length; i++) {
      const f = cfg.fields[i];
      if (f.req && !v[f.k]) { showToast('অনুগ্রহ করে "' + f.l + '" দিন', 'error'); return; }
    }
    if (kind === 'candidate') { socSaveFast_(kind, v); return; }
    const btn = document.getElementById(p + 'SaveBtn');
    btn.disabled = true;
    google.script.run
      .withSuccessHandler(function (res) {
        btn.disabled = false;
        if (res.success) {
          showToast(res.message, 'success');
          socReset_(kind);
          setFormCardOpen_(p + 'FormCard', p + 'FormToggleBtn', false, false);
          socLoad_(kind);
        } else showToast('সমস্যা হয়েছে: ' + res.error, 'error');
      })
      .withFailureHandler(function (err) { btn.disabled = false; showToast('সমস্যা হয়েছে: ' + err.message, 'error'); })
      .saveSocial(kind, Object.assign({ id: st.editId }, v));
  }

  // দ্রুত সংরক্ষণ (প্রার্থী ফরম): তালিকায় সাথে সাথে দেখায়, ফরম বন্ধ করে; সার্ভারে সংরক্ষণ পেছনে চলে।
  // সার্ভার ব্যর্থ হলে আগের অবস্থায় ফিরে ফরমে তথ্য আবার বসিয়ে দেয়।
  function socSaveFast_(kind, v) {
    const cfg = SOC_CFG_[kind], p = cfg.prefix, st = _soc_[kind];
    const editing = st.editId;
    const oldRow = editing ? st.list.filter(function (r) { return r.id === editing; })[0] : null;
    if (editing && !oldRow) { showToast('তথ্য খুঁজে পাওয়া যায়নি, তালিকা রিফ্রেশ করুন', 'error'); return; }
    const newRow = Object.assign({ id: editing || ('tmp' + Date.now()), _pending: true }, v);
    if (oldRow) st.list[st.list.indexOf(oldRow)] = newRow; else st.list.push(newRow);
    st.seq = (st.seq || 0) + 1;
    st.loaded = true;
    socReset_(kind);
    setFormCardOpen_(p + 'FormCard', p + 'FormToggleBtn', false, false);
    socRender_(kind);
    showToast('সংরক্ষণ হচ্ছে...', 'success');
    const rollback = function (msg) {
      const i = st.list.indexOf(newRow);
      if (i !== -1) { if (oldRow) st.list[i] = oldRow; else st.list.splice(i, 1); }
      socRender_(kind);
      showToast('সংরক্ষণ হয়নি: ' + msg + ' — আবার চেষ্টা করুন', 'error');
      const card = document.getElementById(p + 'FormCard');
      if (card && card.style.display === 'none') {   // ফরম বন্ধ থাকলে তথ্যসহ আবার খুলে দেয়
        socEdit_(kind, Object.assign({ id: editing }, v));
        if (!editing) { st.editId = ''; document.getElementById(p + 'SaveBtn').textContent = '💾 সংরক্ষণ'; }
      }
    };
    google.script.run
      .withSuccessHandler(function (res) {
        if (res && res.success) {
          newRow._pending = false;
          if (!editing) newRow.id = res.id;
          socRender_(kind);
          showToast(res.message, 'success');
        } else rollback((res && res.error) || 'অজানা সমস্যা');
      })
      .withFailureHandler(function (err) { rollback(err && err.message ? err.message : 'সংযোগ সমস্যা'); })
      .saveSocial(kind, Object.assign({ id: editing }, v));
  }

  function socEdit_(kind, r) {
    if (r._pending) { showToast('সংরক্ষণ চলছে, একটু অপেক্ষা করুন', 'error'); return; }
    const cfg = SOC_CFG_[kind], p = cfg.prefix;
    socReset_(kind);
    _soc_[kind].editId = r.id;
    if (cfg.batch) {
      const row = {}; cfg.rowKeys.forEach(function (k) { row[k] = r[k] || ''; });
      _soc_[kind].rows = [row];
      document.getElementById(p + '-count').value = 1;
      document.getElementById(p + '-count').disabled = true;
      socRowsRender_(kind);
    }
    cfg.fields.forEach(function (f) {
      if (cfg.batch && cfg.rowKeys.indexOf(f.k) !== -1) return;
      const el = document.getElementById(p + '-f-' + f.k);
      if (f.t === 'checks') {
        const have = String(r[f.k] || '').split(',').map(function (s) { return s.trim(); });
        el.querySelectorAll('input').forEach(function (c) { c.checked = have.indexOf(c.value) !== -1; });
      } else if (f.t === 'upselect') {
        socFillUp_(kind, r[f.k] || '');
      } else {
        if (f.t === 'select' && r[f.k] && !Array.prototype.some.call(el.options, function (o) { return o.value === r[f.k]; })) {
          const o = document.createElement('option'); o.value = r[f.k]; o.textContent = r[f.k]; el.appendChild(o);
        }
        el.value = r[f.k] || '';
      }
    });
    document.getElementById(p + 'SaveBtn').textContent = '🔄 আপডেট';
    setFormCardOpen_(p + 'FormCard', p + 'FormToggleBtn', true, true);
  }

  function socDelete_(kind, r) {
    if (r._pending) { showToast('সংরক্ষণ চলছে, একটু অপেক্ষা করুন', 'error'); return; }
    if (!confirm('আপনি কি নিশ্চিত "' + (r.name || '') + '" মুছে ফেলতে চান?')) return;
    const st = _soc_[kind], idx = st.list.indexOf(r);
    if (idx === -1) return;
    st.list.splice(idx, 1);          // সাথে সাথে তালিকা থেকে সরায়, সার্ভারে পেছনে মোছে
    st.seq = (st.seq || 0) + 1;
    if (st.editId === r.id) socReset_(kind);
    socRender_(kind);
    const restore = function (msg) {
      st.list.splice(Math.min(idx, st.list.length), 0, r);
      socRender_(kind);
      showToast('সমস্যা হয়েছে: ' + msg, 'error');
    };
    google.script.run
      .withSuccessHandler(function (res) {
        if (res && res.success) showToast(res.message, 'success');
        else restore((res && res.error) || 'অজানা সমস্যা');
      })
      .withFailureHandler(function (err) { restore(err && err.message ? err.message : 'সংযোগ সমস্যা'); })
      .deleteSocial(kind, r.id);
  }

  // একটি সারির বিস্তারিত প্রিন্ট
  function socPrintRow_(kind, r) {
    const cfg = SOC_CFG_[kind];
    printOfficialList_(cfg.rowTitle + ' — ' + (r.name || ''), '', ['বিষয়', 'তথ্য'],
      cfg.fields.map(function (f) { return [f.l === 'মোবাইল নং' ? f.h : f.l, r[f.k] || '—']; }), '');
  }

  // প্রার্থী তালিকা প্রিন্ট পপআপ: উপশাখা (ইউনিয়ন/ওয়ার্ড), ওয়ার্ড ও প্রার্থীর পদ বাছলে তালিকা দেখায়, সেখান থেকে প্রিন্ট
  function socOpenPrintCandidate_(kind) {
    const cfg = SOC_CFG_[kind], st = _soc_[kind];
    if (!st.list.length) { showToast('প্রিন্ট করার মতো কোনো তথ্য নেই', 'error'); return; }
    const old = document.getElementById('socModal'); if (old) old.remove();
    const opt = function (arr, first) { return '<option value="">' + first + '</option>' + arr.map(function (o) { return '<option value="' + escapeHtml(o) + '">' + escapeHtml(o) + '</option>'; }).join(''); };
    const postF = cfg.fields.filter(function (f) { return f.k === 'post'; })[0];
    const ov = document.createElement('div');
    ov.id = 'socModal'; ov.className = 'soc-modal';
    ov.innerHTML = '<div class="soc-box" style="width:min(96vw,760px)"><h3>🖨️ ' + escapeHtml(cfg.title) + ' প্রিন্ট</h3>' +
      '<div class="soc-grid"><div class="form-group"><label>নির্বাচন সাল</label><select id="cdfYear">' + opt(socUniq_(st.list, 'year'), 'সকল') + '</select></div>' +
      '<div class="form-group"><label>' + 'ইউনিয়ন/ওয়ার্ড' + '</label><select id="cdfUnion">' + opt(socUniq_(st.list, 'union'), 'সকল') + '</select></div>' +
      '<div class="form-group"><label>ওয়ার্ড</label><select id="cdfWard">' + opt(socUniq_(st.list, 'ward'), 'সকল') + '</select></div>' +
      '<div class="form-group"><label>প্রার্থী</label><select id="cdfPost">' + opt(postF.opts, 'সকল') + '</select></div></div>' +
      '<div id="cdfCount" style="margin:10px 0 4px;color:#555;font-size:13px"></div><div id="cdfPrev" class="list-scroll" style="max-height:42vh"></div>' +
      '<div class="soc-actions"><button type="button" class="btn btn-primary" id="cdfDoPrint">🖨️ প্রিন্ট</button><button type="button" class="btn btn-secondary" id="cdfClose">✖ বন্ধ</button></div></div>';
    document.body.appendChild(ov);
    const $ = function (id) { return document.getElementById(id); };
    const rowsNow = function () {
      const y = $('cdfYear').value, u = $('cdfUnion').value, w = $('cdfWard').value, pst = $('cdfPost').value;
      return st.list.filter(function (r) { return (!y || r.year === y) && (!u || r.union === u) && (!w || r.ward === w) && (!pst || r.post === pst); });
    };
    const colsNow = function () {
      const y = $('cdfYear').value, u = $('cdfUnion').value, w = $('cdfWard').value;
      return cfg.fields.filter(function (f) { return !(y && f.k === 'year') && !(u && f.k === 'union') && !(w && f.k === 'ward'); });
    };
    const render = function () {
      const rows = rowsNow(), cols = colsNow();
      $('cdfCount').textContent = rows.length ? 'মোট ' + toBnNumber(rows.length) + ' জন' : '';
      $('cdfPrev').innerHTML = rows.length
        ? '<table class="dhajjo-table"><thead><tr><th>ক্রম</th>' + cols.map(function (f) { return '<th>' + escapeHtml(f.h || f.l) + '</th>'; }).join('') + '</tr></thead><tbody>' +
          rows.map(function (r, i) { return '<tr><td>' + toBnNumber(i + 1) + '</td>' + cols.map(function (f) { return '<td>' + escapeHtml(r[f.k] || '—') + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody></table>'
        : '<div class="no-result">এই নির্বাচনে কোনো তথ্য নেই</div>';
    };
    $('cdfUnion').addEventListener('change', function () {
      const u = this.value;
      const wards = socUniq_(u ? st.list.filter(function (r) { return r.union === u; }) : st.list, 'ward');
      $('cdfWard').innerHTML = opt(wards, 'সকল');
      render();
    });
    $('cdfWard').addEventListener('change', render);
    $('cdfYear').addEventListener('change', render);
    $('cdfPost').addEventListener('change', render);
    const close = function () { ov.remove(); };
    $('cdfClose').addEventListener('click', close);
    ov.addEventListener('click', function (e) { if (e.target === ov) close(); });
    $('cdfDoPrint').addEventListener('click', function () {
      const rows = rowsNow(), cols = colsNow();
      if (!rows.length) { showToast('এই নির্বাচনে কোনো তথ্য নেই', 'error'); return; }
      const y = $('cdfYear').value, u = $('cdfUnion').value, w = $('cdfWard').value, pst = $('cdfPost').value;
      const meta = [y ? 'নির্বাচন সাল: ' + y : '', u ? 'ইউনিয়ন/ওয়ার্ড: ' + u : '', w ? 'ওয়ার্ড: ' + w : '', pst ? 'প্রার্থী: ' + pst : ''].filter(Boolean).join(' | ');
      close();
      printOfficialList_(cfg.printTitle, meta, ['ক্রম'].concat(cols.map(function (f) { return f.h || f.l; })),
        rows.map(function (r, i) { return [toBnNumber(i + 1)].concat(cols.map(function (f) { return r[f.k] || '—'; })); }), 'মোট: ' + toBnNumber(rows.length) + ' জন');
    });
    render();
  }

  // প্রিন্ট পপআপ: ইউনিয়ন ভিত্তিক / ওয়ার্ড ভিত্তিক (প্রতিষ্ঠানে প্রতিষ্ঠান, ধরন ও ক্লাস ফিল্টারসহ)
  function socOpenPrint_(kind) {
    if (SOC_CFG_[kind].printMode === 'candidate') { socOpenPrintCandidate_(kind); return; }
    const cfg = SOC_CFG_[kind], st = _soc_[kind];
    if (!st.list.length) { showToast('প্রিন্ট করার মতো কোনো তথ্য নেই', 'error'); return; }
    const old = document.getElementById('socModal'); if (old) old.remove();
    const opt = function (arr, first) { return '<option value="">' + first + '</option>' + arr.map(function (o) { return '<option value="' + escapeHtml(o) + '">' + escapeHtml(o) + '</option>'; }).join(''); };
    const fld = function (label, id, inner, extra) { return '<div class="form-group"' + (extra || '') + '><label>' + label + '</label><select id="' + id + '">' + inner + '</select></div>'; };
    let extra = '';
    if (kind === 'institution') {
      extra = fld('প্রতিষ্ঠান', 'socFType', opt(['মাদরাসা', 'স্কুল', 'কলেজ'], 'সকল')) + fld('ধরন', 'socFKind', opt(['সরকারি', 'বেসরকারি', 'এমপিও'], 'সকল')) + fld('ক্লাস', 'socFClass', opt(SOC_CLASSES_, 'সকল'));
    }
    const ov = document.createElement('div');
    ov.id = 'socModal'; ov.className = 'soc-modal';
    ov.innerHTML = '<div class="soc-box"><h3>🖨️ ' + escapeHtml(cfg.title) + ' প্রিন্ট</h3>' + extra +
      '<div class="form-group"><label>প্রিন্টের ধরন</label><div class="soc-radios"><label><input type="radio" name="socMode" value="union" checked> ' + escapeHtml(_upName_) + ' ভিত্তিক</label>' +
      '<label><input type="radio" name="socMode" value="ward"> ওয়ার্ড ভিত্তিক</label></div></div>' +
      fld(escapeHtml(_upName_), 'socUnion', opt(socUniq_(st.list, 'union'), 'নির্বাচন করুন')) +
      fld('ওয়ার্ড', 'socWard', '<option value="">নির্বাচন করুন</option>', ' id="socWardWrap" style="display:none"') +
      '<div class="soc-actions"><button type="button" class="btn btn-primary" id="socDoPrint">🖨️ প্রিন্ট</button><button type="button" class="btn btn-secondary" id="socClose">✖ বন্ধ</button></div></div>';
    document.body.appendChild(ov);
    const $ = function (id) { return document.getElementById(id); };
    const mode = function () { return ov.querySelector('input[name="socMode"]:checked').value; };
    const close = function () { ov.remove(); };
    const fillWards = function () {
      const u = $('socUnion').value;
      const wards = socUniq_(st.list.filter(function (r) { return r.union === u; }), 'ward');
      $('socWard').innerHTML = opt(wards, 'নির্বাচন করুন');
    };
    ov.querySelectorAll('input[name="socMode"]').forEach(function (r) {
      r.addEventListener('change', function () { $('socWardWrap').style.display = mode() === 'ward' ? '' : 'none'; if (mode() === 'ward') fillWards(); });
    });
    $('socUnion').addEventListener('change', function () { if (mode() === 'ward') fillWards(); });
    $('socClose').addEventListener('click', close);
    ov.addEventListener('click', function (e) { if (e.target === ov) close(); });
    $('socDoPrint').addEventListener('click', function () {
      const union = $('socUnion').value, ward = mode() === 'ward' ? $('socWard').value : '';
      if (!union) { showToast(_upName_ + ' সিলেক্ট করুন', 'error'); return; }
      if (mode() === 'ward' && !ward) { showToast('ওয়ার্ড সিলেক্ট করুন', 'error'); return; }
      const fType = kind === 'institution' ? $('socFType').value : '', fKind = kind === 'institution' ? $('socFKind').value : '', fClass = kind === 'institution' ? $('socFClass').value : '';
      const rows = st.list.filter(function (r) {
        if (r.union !== union) return false;
        if (ward && r.ward !== ward) return false;
        if (fType && r.type !== fType) return false;
        if (fKind && r.kind !== fKind) return false;
        if (fClass && String(r.classes || '').split(',').map(function (s) { return s.trim(); }).indexOf(fClass) === -1) return false;
        return true;
      });
      if (!rows.length) { showToast('এই নির্বাচনে কোনো তথ্য নেই', 'error'); return; }
      const cols = cfg.fields.filter(function (f) { return f.k !== 'union' && !(ward && f.k === 'ward'); });
      const meta = [_upName_ + ': ' + union].concat(ward ? ['ওয়ার্ড: ' + ward] : [], fType ? ['প্রতিষ্ঠান: ' + fType] : [], fKind ? ['ধরন: ' + fKind] : [], fClass ? ['ক্লাস: ' + fClass] : []).join(' | ');
      close();
      printOfficialList_(cfg.printTitle, meta, ['ক্রম'].concat(cols.map(function (f) { return f.h || f.l; })),
        rows.map(function (r, i) { return [toBnNumber(i + 1)].concat(cols.map(function (f) { return r[f.k] || '—'; })); }),
        'মোট: ' + toBnNumber(rows.length) + 'টি');
    });
  }


  // ==================== পত্রিকা: মূল্য নির্ধারণ / শাখা ভিত্তিক ধার্য্য / পত্রিকা বিল ====================
  const PK_DEFAULTS_ = ['সোনার বাংলা', 'সংগ্রাম', 'মাসিক পৃথিবী'];
  const _pk_ = { prices: [], dhajjo: [], bills: [], subs: [] };

  function pkNum_(v) { const n = parseFloat(toEnglishDigits(String(v == null ? '' : v)).replace(/,/g, '')); return isNaN(n) ? 0 : n; }
  function pkR_(n) { return Math.round(n * 100) / 100; }
  function pkF_(n) { return toBnNumber(String(pkR_(n))); }
  function pk$(id) { return document.getElementById(id); }
  function pkSortedBills_() {
    return _pk_.bills.slice().sort(function (a, b) {
      return (pkNum_(b.year) - pkNum_(a.year)) || (RP_MONTHS_.indexOf(b.month) - RP_MONTHS_.indexOf(a.month));
    });
  }

  function pkLoadAll_(cb, withSubs) {
    let left = withSubs ? 4 : 3;
    const done = function () { left--; if (left === 0 && cb) cb(); };
    const grab = function (key, fn) {
      google.script.run
        .withSuccessHandler(function (r) { _pk_[key] = (r && r.success && r.data) ? r.data : []; done(); })
        .withFailureHandler(function () { done(); })[fn]();
    };
    grab('prices', 'getPatrikaPrices'); grab('dhajjo', 'getPatrikaDhajjoList'); grab('bills', 'getPatrikaBillList');
    if (withSubs) grab('subs', 'getPatrikaSubscribers');
  }

  function pkInjectCss_() {
    if (document.getElementById('pkCss')) return;
    const st = document.createElement('style');
    st.id = 'pkCss';
    st.textContent = '.pk-in{width:86px;text-align:center;padding:4px 6px}.pk-sub{display:block;font-size:10px;color:#777;font-weight:400}' +
      '\n.pk-tbl th,.pk-tbl td{white-space:nowrap;text-align:center}.pk-tbl td:first-child,.pk-tbl th:first-child{text-align:left}.pk-tbl tfoot td{font-weight:700;background:#f2f7f4}' +
      '\n.pk-row{display:grid;grid-template-columns:minmax(0,240px) 130px auto;gap:8px;margin-bottom:8px;align-items:center;max-width:460px}.pk-row input{width:100%;box-sizing:border-box}.pk-note{padding:12px;color:#666;background:#fafafa;border:1px dashed #ccc;border-radius:6px}' +
      '\n.pk-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:10px 14px;margin-bottom:12px}.pk-grid .form-group{margin-bottom:0}';
    document.head.appendChild(st);
  }

  function pkHeader_(title, icon, btnId, btnText) {
    return '<div class="page-header-row"><h2 class="page-title">' + icon + ' ' + title + '</h2><div class="page-actions"><button type="button" class="btn btn-outline toggle-btn" id="' + btnId + '">' + btnText + '</button></div></div>';
  }

  function initPatrika_() {
    pkInjectCss_();
    pkInitPrice_(); pkInitDhajjo_(); pkInitBill_(); pkInitSub_();
  }

  // ---------------- ১) মূল্য নির্ধারণ ----------------
  let _pkpRows = [], _pkpEditId = '';

  function pkInitPrice_() {
    pk$('page-patrika-price').innerHTML = pkHeader_('মূল্য নির্ধারণ', '💰', 'pkpFormToggleBtn', '➕ মূল্য নির্ধারণ ফরম') +
      '<div class="card" id="pkpFormCard" style="display:none; margin-bottom:20px;"><h3 class="sub-title">মূল্য নির্ধারণ ফরম <small style="font-weight:400;color:#777">(প্রতি কপির মূল্য, টাকা)</small></h3>' +
      '<div id="pkpRows"></div><button type="button" class="btn btn-outline btn-sm" id="pkpAddBtn">➕ আরো যোগ করুন</button>' +
      '<div class="form-actions" style="margin-top:12px"><button type="button" class="btn btn-primary" id="pkpSaveBtn">💾 সংরক্ষণ</button> <button type="button" class="btn btn-secondary" id="pkpCancelBtn">✖ বাতিল</button></div></div>' +
      '<div class="card list-card" id="pkpListCard" style="margin-top:0;"><div class="list-head"><h3 class="sub-title" style="margin:0;">পত্রিকার মূল্য তালিকা</h3>' +
      '<button type="button" class="btn btn-outline btn-sm" id="pkpPrintBtn">🖨️ প্রিন্ট</button></div><div id="pkpList" class="list-scroll compact"></div></div>';
    pk$('pkpAddBtn').addEventListener('click', function () { _pkpRows.push({ name: '', price: '' }); pkpRenderRows_(); });
    pk$('pkpSaveBtn').addEventListener('click', pkpSave_);
    pk$('pkpCancelBtn').addEventListener('click', function () { pkpReset_(); setFormCardOpen_('pkpFormCard', 'pkpFormToggleBtn', false, false); });
    pk$('pkpPrintBtn').addEventListener('click', function () { pkpPrint_(_pk_.prices); });
  }

  function pkpReset_() {
    _pkpEditId = '';
    const src = _pk_.prices.length ? _pk_.prices.map(function (p) { return { name: p.name, price: p.price }; }) : PK_DEFAULTS_.map(function (n) { return { name: n, price: '' }; });
    _pkpRows = src;
    pk$('pkpAddBtn').style.display = '';
    pk$('pkpSaveBtn').textContent = '💾 সংরক্ষণ';
    pkpRenderRows_();
  }

  function pkpRenderRows_() {
    const box = pk$('pkpRows');
    box.innerHTML = _pkpRows.map(function (r, i) {
      return '<div class="pk-row"><input type="text" data-i="' + i + '" data-f="name" placeholder="পত্রিকার নাম" value="' + escapeHtml(r.name) + '">' +
        '<input type="number" min="0" step="any" data-i="' + i + '" data-f="price" placeholder="মূল্য (টাকা)" value="' + escapeHtml(String(r.price)) + '">' +
        (_pkpEditId ? '<span></span>' : '<button type="button" class="btn btn-danger btn-sm" data-rm="' + i + '" title="সরান">✕</button>') + '</div>';
    }).join('');
    box.querySelectorAll('input').forEach(function (el) {
      el.addEventListener('input', function () { _pkpRows[parseInt(el.getAttribute('data-i'), 10)][el.getAttribute('data-f')] = el.value; });
    });
    box.querySelectorAll('[data-rm]').forEach(function (b) {
      b.addEventListener('click', function () { _pkpRows.splice(parseInt(b.getAttribute('data-rm'), 10), 1); if (!_pkpRows.length) _pkpRows.push({ name: '', price: '' }); pkpRenderRows_(); });
    });
  }

  function pkpSave_() {
    const rows = _pkpRows.map(function (r) { return { name: String(r.name || '').trim(), price: r.price }; }).filter(function (r) { return r.name; });
    if (!rows.length) { showToast('অনুগ্রহ করে পত্রিকার নাম দিন', 'error'); return; }
    for (let i = 0; i < rows.length; i++) {
      if (String(rows[i].price).trim() === '' || pkNum_(rows[i].price) < 0) { showToast('"' + rows[i].name + '" এর মূল্য দিন', 'error'); return; }
      rows[i].price = pkNum_(rows[i].price);
    }
    const btn = pk$('pkpSaveBtn'); btn.disabled = true;
    google.script.run
      .withSuccessHandler(function (res) {
        btn.disabled = false;
        if (!res.success) { showToast('সমস্যা হয়েছে: ' + res.error, 'error'); return; }
        showToast(res.message, 'success');
        setFormCardOpen_('pkpFormCard', 'pkpFormToggleBtn', false, false);
        pkLoadAll_(function () { pkpReset_(); pkpRenderList_(); });
      })
      .withFailureHandler(function (err) { btn.disabled = false; showToast('সমস্যা হয়েছে: ' + err.message, 'error'); })
      .savePatrikaPrices(rows, _pkpEditId);
  }

  function pkpRenderList_() {
    const box = pk$('pkpList');
    if (!_pk_.prices.length) { box.innerHTML = '<div class="no-result">কোনো পত্রিকা নেই — ফরম থেকে মূল্য নির্ধারণ করুন</div>'; return; }
    let html = '<table class="dhajjo-table"><thead><tr><th>ক্রম</th><th>পত্রিকার নাম</th><th>মূল্য (প্রতি কপি)</th><th>অ্যাকশন</th></tr></thead><tbody>';
    _pk_.prices.forEach(function (p, i) {
      html += '<tr><td>' + toBnNumber(i + 1) + '</td><td>' + escapeHtml(p.name) + '</td><td>' + pkF_(p.price) + ' টাকা</td>' +
        '<td><button type="button" class="icon-btn" data-act="edit" data-idx="' + i + '" title="এডিট">✏️</button> <button type="button" class="icon-btn" data-act="print" data-idx="' + i + '" title="প্রিন্ট">🖨️</button> <button type="button" class="icon-btn" data-act="delete" data-idx="' + i + '" title="ডিলেট">🗑️</button></td></tr>';
    });
    box.innerHTML = html + '</tbody></table>';
    bindRowActions_(box, _pk_.prices, {
      edit: function (p) {
        _pkpEditId = p.id; _pkpRows = [{ name: p.name, price: p.price }];
        pk$('pkpAddBtn').style.display = 'none'; pk$('pkpSaveBtn').textContent = '🔄 আপডেট';
        pkpRenderRows_(); setFormCardOpen_('pkpFormCard', 'pkpFormToggleBtn', true, true);
      },
      print: function (p) { pkpPrint_([p]); },
      delete: function (p) {
        if (!confirm('"' + p.name + '" মুছে ফেলতে চান?')) return;
        google.script.run.withSuccessHandler(function (res) {
          if (res.success) { showToast(res.message, 'success'); pkLoadAll_(function () { pkpReset_(); pkpRenderList_(); }); } else showToast('সমস্যা হয়েছে: ' + res.error, 'error');
        }).withFailureHandler(function (err) { showToast('সমস্যা হয়েছে: ' + err.message, 'error'); }).deletePatrikaPrice(p.id);
      }
    });
  }

  function pkpPrint_(list) {
    if (!list.length) { showToast('প্রিন্ট করার মতো তথ্য নেই', 'error'); return; }
    printOfficialList_('পত্রিকার মূল্য তালিকা', '', ['ক্রম', 'পত্রিকার নাম', 'মূল্য (প্রতি কপি, টাকা)'],
      list.map(function (p, i) { return [toBnNumber(i + 1), p.name, pkF_(p.price)]; }), '');
  }

  // ---------------- ২) শাখা ভিত্তিক ধার্য্য ----------------
  let _pkdEditId = '';

  function pkInitDhajjo_() {
    pk$('page-patrika-dhajjo').innerHTML = pkHeader_('শাখা ভিত্তিক ধার্য্য', '📋', 'pkdFormToggleBtn', '➕ ধার্য্য ফরম') +
      '<div class="card" id="pkdFormCard" style="display:none; margin-bottom:20px;"><h3 class="sub-title">শাখা ভিত্তিক ধার্য্য ফরম <small style="font-weight:400;color:#777">(কপি সংখ্যা)</small></h3>' +
      '<div class="pk-grid"><div class="form-group"><label>সাল</label><input type="number" id="pkd-year" min="1990" max="2200" placeholder="যেমন: ২০২৬" inputmode="numeric"></div></div>' +
      '<div id="pkdMatrix" class="list-scroll"><div class="pk-note">সাল লিখুন — সব উপশাখা ও পত্রিকার নাম লোড হবে</div></div>' +
      '<div class="form-actions" style="margin-top:12px"><button type="button" class="btn btn-primary" id="pkdSaveBtn">💾 সংরক্ষণ</button> <button type="button" class="btn btn-secondary" id="pkdCancelBtn">✖ বাতিল</button></div></div>' +
      '<div class="card list-card" id="pkdListCard" style="margin-top:0;"><div class="list-head"><h3 class="sub-title" style="margin:0;">ধার্য্য তালিকা</h3></div><div id="pkdList" class="list-scroll compact"></div></div>';
    pk$('pkd-year').addEventListener('input', pkdBuild_);
    pk$('pkdSaveBtn').addEventListener('click', pkdSave_);
    pk$('pkdCancelBtn').addEventListener('click', function () { pkdReset_(); setFormCardOpen_('pkdFormCard', 'pkdFormToggleBtn', false, false); });
  }

  function pkdReset_() {
    _pkdEditId = '';
    pk$('pkd-year').value = '';
    pk$('pkdMatrix').innerHTML = '<div class="pk-note">সাল লিখুন — সব উপশাখা ও পত্রিকার নাম লোড হবে</div>';
    pk$('pkdSaveBtn').textContent = '💾 সংরক্ষণ';
  }

  function pkdBuild_() {
    const box = pk$('pkdMatrix');
    const y = parseInt(pk$('pkd-year').value, 10);
    if (!y || y < 1990 || y > 2200) { box.innerHTML = '<div class="pk-note">সাল লিখুন — সব উপশাখা ও পত্রিকার নাম লোড হবে</div>'; return; }
    const papers = _pk_.prices, ups = _upashakhaList;
    if (!papers.length) { box.innerHTML = '<div class="pk-note">আগে "মূল্য নির্ধারণ" ফরমে পত্রিকা যোগ করুন</div>'; return; }
    if (!ups.length) { box.innerHTML = '<div class="pk-note">কোনো উপশাখা নেই</div>'; return; }
    const ex = _pk_.dhajjo.find(function (d) { return parseInt(d.year, 10) === y; });
    _pkdEditId = ex ? ex.id : '';
    pk$('pkdSaveBtn').textContent = ex ? '🔄 আপডেট' : '💾 সংরক্ষণ';
    const vals = (ex && ex.data && ex.data.vals) || {};
    let html = '<table class="dhajjo-table pk-tbl"><thead><tr><th>' + escapeHtml(_upName_) + '</th>' +
      papers.map(function (p) { return '<th>' + escapeHtml(p.name) + '<span class="pk-sub">' + pkF_(p.price) + ' টাকা</span></th>'; }).join('') + '</tr></thead><tbody>';
    ups.forEach(function (u) {
      html += '<tr><td>' + escapeHtml(u.name) + '</td>' + papers.map(function (p) {
        const v = vals[u.id] && vals[u.id][p.name];
        return '<td><input type="number" min="0" step="1" class="pk-in" data-u="' + escapeHtml(String(u.id)) + '" data-p="' + escapeHtml(p.name) + '" value="' + (v ? escapeHtml(String(v)) : '') + '"></td>';
      }).join('') + '</tr>';
    });
    html += '</tbody><tfoot><tr><td>মোট কপি</td>' + papers.map(function (p, i) { return '<td data-sum="' + i + '">০</td>'; }).join('') + '</tr></tfoot></table>';
    box.innerHTML = html;
    const recalc = function () {
      papers.forEach(function (p, i) {
        let s = 0;
        box.querySelectorAll('input[data-p="' + p.name.replace(/"/g, '\\"') + '"]').forEach(function (el) { s += pkNum_(el.value); });
        box.querySelector('[data-sum="' + i + '"]').textContent = toBnNumber(String(s));
      });
    };
    box.querySelectorAll('input').forEach(function (el) { el.addEventListener('input', recalc); });
    recalc();
  }

  function pkdSave_() {
    const y = parseInt(pk$('pkd-year').value, 10);
    if (!y || y < 1990 || y > 2200) { showToast('অনুগ্রহ করে সঠিক সাল লিখুন', 'error'); return; }
    const inputs = pk$('pkdMatrix').querySelectorAll('input[data-u]');
    if (!inputs.length) { showToast('ধার্য্যের ছক লোড হয়নি', 'error'); return; }
    const vals = {};
    inputs.forEach(function (el) {
      const n = pkNum_(el.value);
      if (n > 0) { const u = el.getAttribute('data-u'); vals[u] = vals[u] || {}; vals[u][el.getAttribute('data-p')] = n; }
    });
    const btn = pk$('pkdSaveBtn'); btn.disabled = true;
    google.script.run
      .withSuccessHandler(function (res) {
        btn.disabled = false;
        if (!res.success) { showToast('সমস্যা হয়েছে: ' + res.error, 'error'); return; }
        showToast(res.message, 'success');
        pkdReset_(); setFormCardOpen_('pkdFormCard', 'pkdFormToggleBtn', false, false);
        pkLoadAll_(pkdRenderList_);
      })
      .withFailureHandler(function (err) { btn.disabled = false; showToast('সমস্যা হয়েছে: ' + err.message, 'error'); })
      .savePatrikaDhajjo({ id: _pkdEditId, year: y, data: { vals: vals } });
  }

  function pkdTotals_(rec) {
    const t = {};
    _pk_.prices.forEach(function (p) { t[p.name] = 0; });
    const vals = (rec.data && rec.data.vals) || {};
    Object.keys(vals).forEach(function (u) { Object.keys(vals[u]).forEach(function (n) { if (t[n] !== undefined) t[n] += pkNum_(vals[u][n]); }); });
    return t;
  }

  function pkdRenderList_() {
    const box = pk$('pkdList');
    if (!_pk_.dhajjo.length) { box.innerHTML = '<div class="no-result">কোনো ধার্য্য নেই</div>'; return; }
    let html = '<table class="dhajjo-table pk-tbl"><thead><tr><th>ক্রম</th><th>সাল</th>' + _pk_.prices.map(function (p) { return '<th>' + escapeHtml(p.name) + ' (কপি)</th>'; }).join('') + '<th>অ্যাকশন</th></tr></thead><tbody>';
    _pk_.dhajjo.forEach(function (r, i) {
      const t = pkdTotals_(r);
      html += '<tr><td>' + toBnNumber(i + 1) + '</td><td>' + escapeHtml(toBnNumber(String(r.year))) + '</td>' + _pk_.prices.map(function (p) { return '<td>' + toBnNumber(String(t[p.name])) + '</td>'; }).join('') +
        '<td><button type="button" class="icon-btn" data-act="edit" data-idx="' + i + '" title="এডিট">✏️</button> <button type="button" class="icon-btn" data-act="print" data-idx="' + i + '" title="প্রিন্ট">🖨️</button> <button type="button" class="icon-btn" data-act="delete" data-idx="' + i + '" title="ডিলেট">🗑️</button></td></tr>';
    });
    box.innerHTML = html + '</tbody></table>';
    bindRowActions_(box, _pk_.dhajjo, {
      edit: function (r) { pkdReset_(); pk$('pkd-year').value = r.year; pkdBuild_(); setFormCardOpen_('pkdFormCard', 'pkdFormToggleBtn', true, true); },
      print: function (r) {
        const vals = (r.data && r.data.vals) || {};
        const rows = _upashakhaList.map(function (u, i) {
          let sum = 0;
          const cells = _pk_.prices.map(function (p) { const n = pkNum_(vals[u.id] && vals[u.id][p.name]); sum += n; return n ? toBnNumber(String(n)) : '—'; });
          return [toBnNumber(i + 1), u.name].concat(cells, [toBnNumber(String(sum))]);
        });
        const t = pkdTotals_(r);
        rows.push(['', 'মোট'].concat(_pk_.prices.map(function (p) { return toBnNumber(String(t[p.name])); }), [toBnNumber(String(_pk_.prices.reduce(function (s, p) { return s + t[p.name]; }, 0)))]));
        printOfficialList_(toBnNumber(String(r.year)) + ' সালের শাখা ভিত্তিক পত্রিকা ধার্য্য', '', ['ক্রম', _upName_].concat(_pk_.prices.map(function (p) { return p.name; }), ['মোট কপি']), rows, '');
      },
      delete: function (r) {
        if (!confirm(toBnNumber(String(r.year)) + ' সালের ধার্য্য মুছে ফেলতে চান?')) return;
        google.script.run.withSuccessHandler(function (res) {
          if (res.success) { showToast(res.message, 'success'); pkLoadAll_(pkdRenderList_); } else showToast('সমস্যা হয়েছে: ' + res.error, 'error');
        }).withFailureHandler(function (err) { showToast('সমস্যা হয়েছে: ' + err.message, 'error'); }).deletePatrikaDhajjo(r.id);
      }
    });
  }

  // ---------------- ৩) পত্রিকা বিল ----------------
  let _pkbEditId = '', _pkbRows = [], _pkbPapers = [], _pkbKey = '', _pkbLoadedCount = null;

  function pkInitBill_() {
    pk$('page-patrika-bill').innerHTML = pkHeader_('পত্রিকা বিল', '🧾', 'pkbFormToggleBtn', '➕ পত্রিকা বিল ফরম') +
      '<div class="card" id="pkbFormCard" style="display:none; margin-bottom:20px;"><h3 class="sub-title">পত্রিকা বিল ফরম</h3>' +
      '<div class="pk-grid"><div class="form-group"><label>মাস</label><select id="pkb-month"><option value="">নির্বাচন করুন</option>' +
      RP_MONTHS_.map(function (m) { return '<option value="' + m + '">' + m + '</option>'; }).join('') + '</select></div>' +
      '<div class="form-group"><label>সাল</label><select id="pkb-year"><option value="">নির্বাচন করুন</option></select></div>' +
      '<div class="form-group"><label>সংখ্যা</label><input type="number" id="pkb-count" min="1" step="1" placeholder="যেমন: ৪" inputmode="numeric"></div></div>' +
      '<div id="pkbMatrix" class="list-scroll"></div>' +
      '<div class="form-actions" style="margin-top:12px"><button type="button" class="btn btn-primary" id="pkbSaveBtn">💾 সংরক্ষণ</button> <button type="button" class="btn btn-secondary" id="pkbCancelBtn">✖ বাতিল</button></div></div>' +
      '<div class="card list-card" id="pkbListCard" style="margin-top:0;"><div class="list-head" style="flex-wrap:wrap; gap:10px;"><h3 class="sub-title" style="margin:0;">পত্রিকা বিলের তালিকা</h3>' +
      '<div style="display:flex; gap:8px; align-items:center; flex-wrap:wrap;"><select id="pkbf-up" aria-label="শাখা" style="width:auto;min-width:150px"><option value="">সকল শাখা</option></select>' +
      '<select id="pkbf-year" aria-label="সাল" style="width:auto;min-width:100px"><option value="">সকল সাল</option></select>' +
      '<button type="button" class="btn btn-outline btn-sm" id="pkbPrintBtn">🖨️ প্রিন্ট</button></div></div><div id="pkbList" class="list-scroll compact"></div></div>';
    pk$('pkb-month').addEventListener('change', pkbRefresh_);
    pk$('pkb-year').addEventListener('change', pkbRefresh_);
    pk$('pkb-count').addEventListener('input', pkbRefresh_);
    pk$('pkbSaveBtn').addEventListener('click', pkbSave_);
    pk$('pkbCancelBtn').addEventListener('click', function () { pkbReset_(); setFormCardOpen_('pkbFormCard', 'pkbFormToggleBtn', false, false); });
    pk$('pkbf-up').addEventListener('change', pkbRenderList_);
    pk$('pkbf-year').addEventListener('change', pkbRenderList_);
    pk$('pkbPrintBtn').addEventListener('click', pkbPrintYear_);
    pkbReset_();
  }

  function pkbPopulate_() {
    const years = []; _pk_.dhajjo.forEach(function (d) { const y = String(d.year); if (years.indexOf(y) === -1) years.push(y); });
    years.sort(function (a, b) { return b - a; });
    const fill = function (id, first, opts, getV, getT) {
      const sel = pk$(id), cur = sel.value;
      sel.innerHTML = '<option value="">' + first + '</option>' + opts.map(function (o) { return '<option value="' + escapeHtml(getV(o)) + '">' + escapeHtml(getT(o)) + '</option>'; }).join('');
      if (cur && Array.prototype.some.call(sel.options, function (o) { return o.value === cur; })) sel.value = cur;
    };
    const idf = function (x) { return x; };
    fill('pkb-year', 'নির্বাচন করুন', years, idf, function (y) { return toBnNumber(y); });
    const billYears = []; _pk_.bills.forEach(function (b) { const y = String(b.year); if (billYears.indexOf(y) === -1) billYears.push(y); });
    billYears.sort(function (a, b) { return b - a; });
    fill('pkbf-year', 'সকল সাল', billYears, idf, function (y) { return toBnNumber(y); });
    fill('pkbf-up', 'সকল শাখা', _upashakhaList, function (u) { return String(u.id); }, function (u) { return u.name; });
  }

  function pkbReset_() {
    _pkbEditId = ''; _pkbRows = []; _pkbPapers = []; _pkbKey = ''; _pkbLoadedCount = null;
    pk$('pkb-month').value = ''; pk$('pkb-year').value = ''; pk$('pkb-count').value = '';
    pk$('pkbSaveBtn').textContent = '💾 সংরক্ষণ';
    pkbRender_('মাস ও সাল সিলেক্ট করে সংখ্যা লিখুন — সব উপশাখার বিল লোড হবে');
  }

  // আগের মাস পর্যন্ত বকেয়া = আগের সব বিলের (সর্বমোট − পরিশোধ) এর যোগফল, উপশাখা ধরে
  function pkbChrono_() {
    return _pk_.bills.slice().sort(function (x, y) {
      return (pkNum_(x.year) - pkNum_(y.year)) || (RP_MONTHS_.indexOf(x.month) - RP_MONTHS_.indexOf(y.month));
    });
  }

  // প্রতিটি বিলের জন্য: { recId: { উপশাখাId: আগের বকেয়া } }
  function pkbCarryMap_() {
    const carry = {}, out = {};
    pkbChrono_().forEach(function (b) {
      out[b.id] = Object.assign({}, carry);
      (b.rows || []).forEach(function (r) { carry[r.id] = pkR_((carry[r.id] || 0) + pkNum_(r.total) - pkNum_(r.paid)); });
    });
    return out;
  }

  // নির্বাচিত মাস-সালের আগের বিলগুলো থেকে বকেয়া (এডিটকৃত বিল বাদে)
  function pkbPrevDueFor_(month, year) {
    const key = pkNum_(year) * 12 + RP_MONTHS_.indexOf(month), carry = {};
    pkbChrono_().forEach(function (b) {
      if (b.id === _pkbEditId) return;
      if (pkNum_(b.year) * 12 + RP_MONTHS_.indexOf(b.month) >= key) return;
      (b.rows || []).forEach(function (r) { carry[r.id] = pkR_((carry[r.id] || 0) + pkNum_(r.total) - pkNum_(r.paid)); });
    });
    return carry;
  }

  function pkbApplyPrev_(month, year) {
    const carry = pkbPrevDueFor_(month, year);
    _pkbRows.forEach(function (r) {
      r.prev = carry[r.id] || 0;
      r.due = pkR_(r.prev + pkNum_(r.total) - pkNum_(r.paid));
    });
  }

  function pkbCompute_(year, count) {
    const dh = _pk_.dhajjo.find(function (d) { return String(d.year) === String(year); });
    const vals = (dh && dh.data && dh.data.vals) || {};
    const old = {}; _pkbRows.forEach(function (r) { old[r.id] = r.paid; });
    _pkbPapers = _pk_.prices.map(function (p) { return p.name; });
    _pkbRows = _upashakhaList.map(function (u) {
      const items = {}; let total = 0;
      _pk_.prices.forEach(function (p) {
        const copies = pkNum_(vals[u.id] && vals[u.id][p.name]);
        const amount = pkR_(copies * p.price * count);
        items[p.name] = { copies: copies, price: p.price, amount: amount };
        total += amount;
      });
      const paid = pkNum_(old[u.id]);
      return { id: u.id, name: u.name, items: items, total: pkR_(total), prev: 0, paid: paid, due: pkR_(total - paid) };
    });
    pkbApplyPrev_(pk$('pkb-month').value, year);
  }

  function pkbRefresh_() {
    const month = pk$('pkb-month').value, year = pk$('pkb-year').value, count = pkNum_(pk$('pkb-count').value);
    if (!month || !year) { _pkbRows = []; _pkbEditId = ''; _pkbKey = ''; pkbRender_('মাস ও সাল সিলেক্ট করে সংখ্যা লিখুন — সব উপশাখার বিল লোড হবে'); return; }
    const key = month + '|' + year;
    let loadedExisting = false;
    if (key !== _pkbKey) {
      _pkbKey = key;
      const ex = _pk_.bills.find(function (b) { return b.month === month && String(b.year) === String(year); });
      if (ex) {
        _pkbEditId = ex.id; _pkbRows = JSON.parse(JSON.stringify(ex.rows || [])); _pkbPapers = ex.papers || [];
        pk$('pkb-count').value = ex.count; _pkbLoadedCount = pkNum_(ex.count); loadedExisting = true;
        pk$('pkbSaveBtn').textContent = '🔄 আপডেট';
      } else { _pkbEditId = ''; _pkbRows = []; _pkbLoadedCount = null; pk$('pkbSaveBtn').textContent = '💾 সংরক্ষণ'; }
    }
    const cnt = pkNum_(pk$('pkb-count').value);
    if (!loadedExisting && cnt > 0 && (_pkbLoadedCount === null || cnt !== _pkbLoadedCount)) { pkbCompute_(year, cnt); _pkbLoadedCount = cnt; }
    if (_pkbRows.length) pkbApplyPrev_(month, year);
    if (!_pkbRows.length) {
      const hasDh = _pk_.dhajjo.some(function (d) { return String(d.year) === String(year); });
      pkbRender_(!hasDh ? 'এই সালের শাখা ভিত্তিক ধার্য্য নেই — আগে ধার্য্য ফরম পূরণ করুন' : (!_pk_.prices.length ? 'আগে মূল্য নির্ধারণ ফরমে পত্রিকা যোগ করুন' : 'সংখ্যা লিখুন'));
      return;
    }
    pkbRender_();
  }

  function pkbRender_(note) {
    const box = pk$('pkbMatrix');
    if (note || !_pkbRows.length) { box.innerHTML = '<div class="pk-note">' + escapeHtml(note || '') + '</div>'; return; }
    const papers = _pkbPapers;
    let html = '<table class="dhajjo-table pk-tbl"><thead><tr><th>' + escapeHtml(_upName_) + '</th>' + papers.map(function (n) { return '<th>' + escapeHtml(n) + '</th>'; }).join('') +
      '<th>এ মাসের সর্বমোট মূল্য</th><th>আগের মাস পর্যন্ত বকেয়া</th><th>মোট প্রদেয়</th><th>পরিশোধ</th><th>বকেয়া</th></tr></thead><tbody>';
    _pkbRows.forEach(function (r, i) {
      html += '<tr><td>' + escapeHtml(r.name) + '</td>' + papers.map(function (n) {
        const it = r.items[n];
        return '<td>' + (it && it.copies ? pkF_(it.amount) + '<span class="pk-sub">' + toBnNumber(String(it.copies)) + '×' + pkF_(it.price) + '×' + toBnNumber(String(pkNum_(pk$('pkb-count').value) || '')) + '</span>' : '—') + '</td>';
      }).join('') + '<td><b>' + pkF_(r.total) + '</b></td><td>' + pkF_(r.prev || 0) + '</td><td>' + pkF_(pkNum_(r.total) + pkNum_(r.prev)) + '</td>' +
        '<td><input type="number" min="0" step="any" class="pk-in" data-i="' + i + '" value="' + (r.paid ? escapeHtml(String(r.paid)) : '') + '"></td><td data-due="' + i + '">' + pkF_(r.due) + '</td></tr>';
    });
    const sum = function (f) { return pkF_(_pkbRows.reduce(function (s, r) { return s + f(r); }, 0)); };
    html += '</tbody><tfoot><tr><td>মোট</td>' + papers.map(function (n) { return '<td>' + pkF_(_pkbRows.reduce(function (s, r) { return s + ((r.items[n] && r.items[n].amount) || 0); }, 0)) + '</td>'; }).join('') +
      '<td>' + sum(function (r) { return pkNum_(r.total); }) + '</td><td>' + sum(function (r) { return pkNum_(r.prev); }) + '</td><td>' + sum(function (r) { return pkNum_(r.total) + pkNum_(r.prev); }) + '</td><td id="pkbTotP"></td><td id="pkbTotD"></td></tr></tfoot></table>';
    box.innerHTML = html;
    const totals = function () {
      pk$('pkbTotP').textContent = pkF_(_pkbRows.reduce(function (s, r) { return s + pkNum_(r.paid); }, 0));
      pk$('pkbTotD').textContent = pkF_(_pkbRows.reduce(function (s, r) { return s + pkNum_(r.due); }, 0));
    };
    box.querySelectorAll('input[data-i]').forEach(function (el) {
      el.addEventListener('input', function () {
        const i = parseInt(el.getAttribute('data-i'), 10), r = _pkbRows[i];
        r.paid = pkNum_(el.value); r.due = pkR_(pkNum_(r.prev) + pkNum_(r.total) - r.paid);
        box.querySelector('[data-due="' + i + '"]').textContent = pkF_(r.due);
        totals();
      });
    });
    totals();
  }

  function pkbSave_() {
    const month = pk$('pkb-month').value, year = pk$('pkb-year').value, count = pkNum_(pk$('pkb-count').value);
    if (!month || !year) { showToast('মাস ও সাল সিলেক্ট করুন', 'error'); return; }
    if (!count) { showToast('সংখ্যা লিখুন', 'error'); return; }
    if (!_pkbRows.length) { showToast('বিলের ছক লোড হয়নি', 'error'); return; }
    const btn = pk$('pkbSaveBtn'); btn.disabled = true;
    google.script.run
      .withSuccessHandler(function (res) {
        btn.disabled = false;
        if (!res.success) { showToast('সমস্যা হয়েছে: ' + res.error, 'error'); return; }
        showToast(res.message, 'success');
        pkbReset_(); setFormCardOpen_('pkbFormCard', 'pkbFormToggleBtn', false, false);
        pkLoadAll_(function () { pkbPopulate_(); pkbRenderList_(); });
      })
      .withFailureHandler(function (err) { btn.disabled = false; showToast('সমস্যা হয়েছে: ' + err.message, 'error'); })
      .savePatrikaBill({ id: _pkbEditId, month: month, year: year, count: count, papers: _pkbPapers, rows: _pkbRows });
  }

  // তালিকা: শাখা বাছলে সেই শাখার অঙ্ক, না বাছলে সব শাখার যোগফল (আগের বকেয়া ধারাবাহিকভাবে হিসাব হয়)
  function pkbFigures_(rec, upId, carryMap) {
    const prevMap = (carryMap || pkbCarryMap_())[rec.id] || {};
    let t = 0, p = 0, pr = 0;
    (rec.rows || []).forEach(function (r) {
      if (upId && String(r.id) !== String(upId)) return;
      t += pkNum_(r.total); p += pkNum_(r.paid); pr += pkNum_(prevMap[r.id]);
    });
    return { total: pkR_(t), prev: pkR_(pr), paid: pkR_(p), due: pkR_(pr + t - p) };
  }

  function pkbRenderList_() {
    const box = pk$('pkbList');
    const upId = pk$('pkbf-up').value, yr = pk$('pkbf-year').value;
    const carryMap = pkbCarryMap_();
    const list = pkSortedBills_().filter(function (b) { return !yr || String(b.year) === yr; });
    if (!list.length) { box.innerHTML = '<div class="no-result">কোনো বিল নেই</div>'; return; }
    let html = '<table class="dhajjo-table pk-tbl"><thead><tr><th>ক্রম</th><th>মাস</th><th>সাল</th><th>সংখ্যা</th><th>সর্বমোট মূল্য</th><th>আগের বকেয়া</th><th>পরিশোধ</th><th>বকেয়া</th><th>অ্যাকশন</th></tr></thead><tbody>';
    list.forEach(function (b, i) {
      const f = pkbFigures_(b, upId, carryMap);
      html += '<tr><td>' + toBnNumber(i + 1) + '</td><td>' + escapeHtml(b.month) + '</td><td>' + escapeHtml(toBnNumber(String(b.year))) + '</td><td>' + toBnNumber(String(b.count)) + '</td><td>' + pkF_(f.total) + '</td><td>' + pkF_(f.prev) + '</td><td>' + pkF_(f.paid) + '</td><td>' + pkF_(f.due) + '</td>' +
        '<td><button type="button" class="icon-btn" data-act="edit" data-idx="' + i + '" title="এডিট">✏️</button> <button type="button" class="icon-btn" data-act="print" data-idx="' + i + '" title="প্রিন্ট">🖨️</button> <button type="button" class="icon-btn" data-act="delete" data-idx="' + i + '" title="ডিলেট">🗑️</button></td></tr>';
    });
    box.innerHTML = html + '</tbody></table>';
    bindRowActions_(box, list, {
      edit: function (b) {
        pkbReset_(); pk$('pkb-month').value = b.month; pk$('pkb-year').value = String(b.year); pkbRefresh_();
        setFormCardOpen_('pkbFormCard', 'pkbFormToggleBtn', true, true);
      },
      print: function (b) {
        const prevMap = pkbCarryMap_()[b.id] || {};
        const papers = b.papers && b.papers.length ? b.papers : _pk_.prices.map(function (p) { return p.name; });
        const amt = function (r, n) { return (r.items && r.items[n] && r.items[n].amount) || 0; };
        const rows = (b.rows || []).map(function (r, i) {
          const prev = pkNum_(prevMap[r.id]);
          return [toBnNumber(i + 1), r.name].concat(papers.map(function (n) { return amt(r, n) ? pkF_(amt(r, n)) : '—'; }),
            [pkF_(r.total), pkF_(prev), pkF_(r.paid), pkF_(prev + pkNum_(r.total) - pkNum_(r.paid))]);
        });
        const f = pkbFigures_(b, '');
        rows.push(['', 'মোট'].concat(papers.map(function (n) { return pkF_((b.rows || []).reduce(function (s, r) { return s + amt(r, n); }, 0)); }), [pkF_(f.total), pkF_(f.prev), pkF_(f.paid), pkF_(f.due)]));
        printOfficialList_('পত্রিকা বিল — ' + b.month + ' ' + toBnNumber(String(b.year)), 'সংখ্যা: ' + toBnNumber(String(b.count)),
          ['ক্রম', _upName_].concat(papers, ['সর্বমোট মূল্য', 'আগের বকেয়া', 'পরিশোধ', 'বকেয়া']), rows, '');
      },
      delete: function (b) {
        if (!confirm(b.month + ' ' + toBnNumber(String(b.year)) + ' এর বিল মুছে ফেলতে চান?')) return;
        google.script.run.withSuccessHandler(function (res) {
          if (res.success) { showToast(res.message, 'success'); pkLoadAll_(function () { pkbPopulate_(); pkbRenderList_(); }); } else showToast('সমস্যা হয়েছে: ' + res.error, 'error');
        }).withFailureHandler(function (err) { showToast('সমস্যা হয়েছে: ' + err.message, 'error'); }).deletePatrikaBill(b.id);
      }
    });
  }

  // শাখা ও সাল সিলেক্ট করে প্রিন্ট: সেই শাখার সেই বছরের সব মাসের হিসাব (আগের মাস পর্যন্ত বকেয়াসহ)
  function pkbPrintYear_() {
    const upId = pk$('pkbf-up').value, yr = pk$('pkbf-year').value;
    if (!upId || !yr) { showToast('প্রিন্টের জন্য শাখা ও সাল সিলেক্ট করুন', 'error'); return; }
    const up = _upashakhaList.find(function (u) { return String(u.id) === String(upId); });
    const carryMap = pkbCarryMap_();
    const recs = pkbChrono_().filter(function (b) { return String(b.year) === yr; });
    if (!recs.length) { showToast('এই সালের কোনো বিল নেই', 'error'); return; }
    const papers = [];
    recs.forEach(function (b) { (b.papers || []).forEach(function (n) { if (papers.indexOf(n) === -1) papers.push(n); }); });
    const sums = { papers: {}, total: 0, paid: 0 };
    let firstPrev = null, lastDue = 0;
    const rows = recs.map(function (b, i) {
      const r = (b.rows || []).find(function (x) { return String(x.id) === String(upId); }) || { items: {}, total: 0, paid: 0 };
      const prev = pkNum_((carryMap[b.id] || {})[upId]);
      const due = pkR_(prev + pkNum_(r.total) - pkNum_(r.paid));
      if (firstPrev === null) firstPrev = prev;
      lastDue = due; sums.total += pkNum_(r.total); sums.paid += pkNum_(r.paid);
      return [toBnNumber(i + 1), b.month, toBnNumber(String(b.count))].concat(papers.map(function (n) {
        const a = (r.items && r.items[n] && r.items[n].amount) || 0; sums.papers[n] = (sums.papers[n] || 0) + a; return a ? pkF_(a) : '—';
      }), [pkF_(r.total), pkF_(prev), pkF_(r.paid), pkF_(due)]);
    });
    rows.push(['', 'মোট', ''].concat(papers.map(function (n) { return pkF_(sums.papers[n] || 0); }), [pkF_(sums.total), pkF_(firstPrev || 0), pkF_(sums.paid), pkF_(lastDue)]));
    printOfficialList_('পত্রিকা বিল — ' + toBnNumber(yr) + ' সাল', _upName_ + ': ' + (up ? up.name : ''),
      ['ক্রম', 'মাস', 'সংখ্যা'].concat(papers, ['সর্বমোট মূল্য', 'আগের বকেয়া', 'পরিশোধ', 'বকেয়া']), rows, '');
  }


  // ---------------- ৪) গ্রাহক লিস্ট ----------------
  let _pkgEditId = '';

  function pkInitSub_() {
    pk$('page-patrika-subscriber').innerHTML = pkHeader_('গ্রাহক লিস্ট', '👥', 'pkgFormToggleBtn', '➕ গ্রাহক ফরম') +
      '<div class="card" id="pkgFormCard" style="display:none; margin-bottom:20px;"><h3 class="sub-title">গ্রাহক ফরম</h3>' +
      '<div class="pk-grid"><div class="form-group"><label>উপশাখা <span style="color:#c0392b">*</span></label><select id="pkg-up"></select></div>' +
      '<div class="form-group"><label>নাম <span style="color:#c0392b">*</span></label><input type="text" id="pkg-name" placeholder="গ্রাহকের নাম"></div>' +
      '<div class="form-group"><label>মোবাইল নং</label><input type="text" inputmode="tel" id="pkg-mobile" placeholder="মোবাইল নং" autocomplete="off"></div></div>' +
      '<div class="form-group"><label>পত্রিকা <span style="color:#c0392b">*</span> <small style="font-weight:400;color:#777">(যেগুলো নেবেন সেগুলো টিক দিন)</small></label><div class="soc-checks" id="pkg-papers"></div></div>' +
      '<div class="form-actions"><button type="button" class="btn btn-primary" id="pkgSaveBtn">💾 সংরক্ষণ</button> <button type="button" class="btn btn-secondary" id="pkgCancelBtn">✖ বাতিল</button></div></div>' +
      '<div class="card list-card" id="pkgListCard" style="margin-top:0;"><div class="list-head"><h3 class="sub-title" style="margin:0;">গ্রাহক তালিকা <span id="pkgCount" style="font-weight:400;color:#666;font-size:13px;"></span></h3>' +
      '<button type="button" class="btn btn-outline btn-sm" id="pkgPrintBtn">🖨️ প্রিন্ট</button></div><div id="pkgList" class="list-scroll compact"></div></div>';
    pk$('pkgSaveBtn').addEventListener('click', pkgSave_);
    pk$('pkgCancelBtn').addEventListener('click', function () { pkgReset_(); setFormCardOpen_('pkgFormCard', 'pkgFormToggleBtn', false, false); });
    pk$('pkgPrintBtn').addEventListener('click', pkgOpenPrint_);
  }

  // উপশাখার ড্রপডাউন ও পত্রিকার চেকবক্স (মূল্য তালিকা থেকে; সম্পাদনায় আগের বাছাই করা নামও থাকে)
  function pkgFill_(selected) {
    const sel = pk$('pkg-up'), cur = sel.value;
    sel.innerHTML = '<option value="">নির্বাচন করুন</option>' + _upashakhaList.map(function (u) { return '<option value="' + escapeHtml(String(u.id)) + '">' + escapeHtml(u.name) + '</option>'; }).join('');
    if (cur) sel.value = cur;
    const names = _pk_.prices.map(function (p) { return p.name; });
    (selected || []).forEach(function (n) { if (names.indexOf(n) === -1) names.push(n); });
    const box = pk$('pkg-papers');
    if (!names.length) { box.innerHTML = '<span class="pk-note">আগে "মূল্য নির্ধারণ" ফরমে পত্রিকা যোগ করুন</span>'; return; }
    box.innerHTML = names.map(function (n) {
      return '<label><input type="checkbox" value="' + escapeHtml(n) + '"' + ((selected || []).indexOf(n) !== -1 ? ' checked' : '') + '> ' + escapeHtml(n) + '</label>';
    }).join('');
  }

  function pkgReset_() {
    _pkgEditId = '';
    pk$('pkg-name').value = ''; pk$('pkg-mobile').value = '';
    pkgFill_([]);
    pk$('pkg-up').value = '';
    pk$('pkgSaveBtn').textContent = '💾 সংরক্ষণ';
  }

  function pkgSave_() {
    const upId = pk$('pkg-up').value, name = pk$('pkg-name').value.trim();
    const papers = Array.prototype.filter.call(pk$('pkg-papers').querySelectorAll('input'), function (c) { return c.checked; }).map(function (c) { return c.value; });
    if (!upId) { showToast('উপশাখা নির্বাচন করুন', 'error'); return; }
    if (!name) { showToast('গ্রাহকের নাম লিখুন', 'error'); return; }
    if (!papers.length) { showToast('অন্তত একটি পত্রিকা সিলেক্ট করুন', 'error'); return; }
    const up = _upashakhaList.find(function (u) { return String(u.id) === String(upId); });
    const btn = pk$('pkgSaveBtn'); btn.disabled = true;
    google.script.run
      .withSuccessHandler(function (res) {
        btn.disabled = false;
        if (!res.success) { showToast('সমস্যা হয়েছে: ' + res.error, 'error'); return; }
        showToast(res.message, 'success');
        pkgReset_(); setFormCardOpen_('pkgFormCard', 'pkgFormToggleBtn', false, false);
        pkLoadAll_(pkgRenderList_, true);
      })
      .withFailureHandler(function (err) { btn.disabled = false; showToast('সমস্যা হয়েছে: ' + err.message, 'error'); })
      .savePatrikaSubscriber({ id: _pkgEditId, upId: upId, upName: up ? up.name : '', name: name, mobile: pk$('pkg-mobile').value.trim(), papers: papers });
  }

  function pkgUpName_(s) {
    const u = _upashakhaList.find(function (x) { return String(x.id) === String(s.upId); });
    return u ? u.name : (s.upName || '—');
  }

  function pkgSorted_() {
    return (_pk_.subs || []).slice().sort(function (a, b) {
      return pkgUpName_(a).localeCompare(pkgUpName_(b), 'bn') || String(a.name).localeCompare(String(b.name), 'bn');
    });
  }

  function pkgRenderList_() {
    pkgFill_([]);
    const box = pk$('pkgList');
    const list = pkgSorted_();
    pk$('pkgCount').textContent = list.length ? '(মোট ' + toBnNumber(list.length) + ' জন)' : '';
    if (!list.length) { box.innerHTML = '<div class="no-result">কোনো গ্রাহক নেই</div>'; return; }
    let html = '<table class="dhajjo-table"><thead><tr><th>ক্রম</th><th>' + escapeHtml(_upName_) + '</th><th>নাম</th><th>মোবাইল নং</th><th>পত্রিকা</th><th>অ্যাকশন</th></tr></thead><tbody>';
    list.forEach(function (s, i) {
      html += '<tr><td>' + toBnNumber(i + 1) + '</td><td>' + escapeHtml(pkgUpName_(s)) + '</td><td>' + escapeHtml(s.name) + '</td><td>' + escapeHtml(s.mobile || '—') + '</td><td>' + escapeHtml((s.papers || []).join(', ')) + '</td>' +
        '<td style="white-space:nowrap"><button type="button" class="icon-btn" data-act="edit" data-idx="' + i + '" title="এডিট">✏️</button> <button type="button" class="icon-btn" data-act="print" data-idx="' + i + '" title="প্রিন্ট">🖨️</button> <button type="button" class="icon-btn" data-act="delete" data-idx="' + i + '" title="ডিলেট">🗑️</button></td></tr>';
    });
    box.innerHTML = html + '</tbody></table>';
    bindRowActions_(box, list, {
      edit: function (s) {
        pkgReset_(); _pkgEditId = s.id;
        pkgFill_(s.papers || []);
        pk$('pkg-up').value = String(s.upId); pk$('pkg-name').value = s.name; pk$('pkg-mobile').value = s.mobile || '';
        pk$('pkgSaveBtn').textContent = '🔄 আপডেট';
        setFormCardOpen_('pkgFormCard', 'pkgFormToggleBtn', true, true);
      },
      print: function (s) {
        printOfficialList_('পত্রিকা গ্রাহক — ' + s.name, '', ['বিষয়', 'তথ্য'],
          [[_upName_, pkgUpName_(s)], ['নাম', s.name], ['মোবাইল নং', s.mobile || '—'], ['পত্রিকা', (s.papers || []).join(', ')]], '');
      },
      delete: function (s) {
        if (!confirm('"' + s.name + '" মুছে ফেলতে চান?')) return;
        google.script.run.withSuccessHandler(function (res) {
          if (res.success) { showToast(res.message, 'success'); pkLoadAll_(pkgRenderList_, true); } else showToast('সমস্যা হয়েছে: ' + res.error, 'error');
        }).withFailureHandler(function (err) { showToast('সমস্যা হয়েছে: ' + err.message, 'error'); }).deletePatrikaSubscriber(s.id);
      }
    });
  }

  // প্রিন্ট পপআপ: উপশাখা ও পত্রিকা বেছে সেই গ্রাহকদের তথ্য
  function pkgOpenPrint_() {
    if (!(_pk_.subs || []).length) { showToast('প্রিন্ট করার মতো কোনো গ্রাহক নেই', 'error'); return; }
    const old = pk$('socModal'); if (old) old.remove();
    const ups = [];
    pkgSorted_().forEach(function (s) { if (!ups.some(function (u) { return String(u.id) === String(s.upId); })) ups.push({ id: s.upId, name: pkgUpName_(s) }); });
    const papers = [];
    _pk_.subs.forEach(function (s) { (s.papers || []).forEach(function (n) { if (papers.indexOf(n) === -1) papers.push(n); }); });
    const ov = document.createElement('div');
    ov.id = 'socModal'; ov.className = 'soc-modal';
    ov.innerHTML = '<div class="soc-box"><h3>🖨️ গ্রাহক তালিকা প্রিন্ট</h3>' +
      '<div class="form-group"><label>' + escapeHtml(_upName_) + '</label><select id="pkgfUp"><option value="">সকল</option>' + ups.map(function (u) { return '<option value="' + escapeHtml(String(u.id)) + '">' + escapeHtml(u.name) + '</option>'; }).join('') + '</select></div>' +
      '<div class="form-group"><label>পত্রিকা</label><select id="pkgfPaper"><option value="">সকল</option>' + papers.map(function (n) { return '<option value="' + escapeHtml(n) + '">' + escapeHtml(n) + '</option>'; }).join('') + '</select></div>' +
      '<div class="soc-actions"><button type="button" class="btn btn-primary" id="pkgDoPrint">🖨️ প্রিন্ট</button><button type="button" class="btn btn-secondary" id="pkgClose">✖ বন্ধ</button></div></div>';
    document.body.appendChild(ov);
    const close = function () { ov.remove(); };
    pk$('pkgClose').addEventListener('click', close);
    ov.addEventListener('click', function (e) { if (e.target === ov) close(); });
    pk$('pkgDoPrint').addEventListener('click', function () {
      const upId = pk$('pkgfUp').value, paper = pk$('pkgfPaper').value;
      const rows = pkgSorted_().filter(function (s) {
        return (!upId || String(s.upId) === String(upId)) && (!paper || (s.papers || []).indexOf(paper) !== -1);
      });
      if (!rows.length) { showToast('এই নির্বাচনে কোনো গ্রাহক নেই', 'error'); return; }
      const upName = upId ? (ups.find(function (u) { return String(u.id) === String(upId); }) || {}).name : '';
      const meta = [upName ? _upName_ + ': ' + upName : '', paper ? 'পত্রিকা: ' + paper : ''].filter(Boolean).join(' | ');
      close();
      const showUp = !upId;
      printOfficialList_('পত্রিকা গ্রাহক তালিকা', meta, ['ক্রম'].concat(showUp ? [_upName_] : [], ['নাম', 'মোবাইল নং', 'পত্রিকা']),
        rows.map(function (s, i) { return [toBnNumber(i + 1)].concat(showUp ? [pkgUpName_(s)] : [], [s.name, s.mobile || '—', (s.papers || []).join(', ')]); }),
        'মোট: ' + toBnNumber(rows.length) + ' জন');
    });
  }

  // ==================== বায়তুলমাল: মাসিক আয়-ব্যয় রিপোর্ট ====================
  let _mabrepData = null;

  function initMashikAyByayReport() {
    toggleFormReportCard_('mabReportToggleBtn', 'mabReportCard', 'mabFormCard');

    if (!document.getElementById('mabrep-year').value) {
      document.getElementById('mabrep-year').value = new Date().getFullYear();
    }

    document.getElementById('mabrep-periodType').addEventListener('change', updateMabrepMonthField);
    bindDataToggle_('mabrepLoadBtn',
      function () { return isBlockShown_('mabrepResultWrap'); },
      function () { document.getElementById('mabrepResultWrap').style.display = 'none'; },
      loadMabrepReport, '🔍 রিপোর্ট দেখুন', '✖ রিপোর্ট বন্ধ করুন');
    document.getElementById('mabrepPrintBtn').addEventListener('click', printMabrepReport);

    updateMabrepMonthField();
  }

  function updateMabrepMonthField() {
    const type = document.getElementById('mabrep-periodType').value;
    const wrap = document.getElementById('mabrep-monthWrap');
    wrap.style.display = (type === 'মাসিক') ? 'block' : 'none';
  }

  function loadMabrepReport() {
    const periodType = document.getElementById('mabrep-periodType').value;
    const year = document.getElementById('mabrep-year').value;
    const month = document.getElementById('mabrep-month').value;

    if (!year) {
      showToast('অনুগ্রহ করে বছর লিখুন', 'error');
      return;
    }

    document.getElementById('mabrepResultWrap').style.display = 'none';

    google.script.run
      .withSuccessHandler(function (res) {
        if (!res.success) {
          showToast('রিপোর্ট লোড করতে সমস্যা হয়েছে: ' + res.error, 'error');
          return;
        }
        _mabrepData = res;
        renderMabrepReport();
      })
      .withFailureHandler(function (err) {
        showToast('সমস্যা হয়েছে: ' + err.message, 'error');
      })
      .getMashikAyByayReport(periodType, year, month);
  }

  function mabrepPeriodLabel_(d) {
    if (d.periodType === 'মাসিক') {
      return d.startMonth + ' ' + d.year;
    }
    return d.periodType + ' রিপোর্ট: ' + d.startMonth + ' - ' + d.endMonth + ' ' + d.year;
  }

  function renderMabrepReport() {
    const d = _mabrepData;
    if (!d) return;

    document.getElementById('mabrepResultWrap').style.display = 'block';
    document.getElementById('mabrepLoadBtn').textContent = '✖ রিপোর্ট বন্ধ করুন';
    document.getElementById('mabrep-periodLabel').textContent = mabrepPeriodLabel_(d);

    const missingNote = document.getElementById('mabrep-missingNote');
    if (d.missingMonths && d.missingMonths.length) {
      missingNote.style.display = 'block';
      missingNote.textContent = 'যে মাসগুলোর তথ্য এখনো এন্ট্রি করা হয়নি: ' + d.missingMonths.join(', ');
    } else {
      missingNote.style.display = 'none';
    }

    const incomeBody = document.getElementById('mabrepIncomeBody');
    incomeBody.innerHTML = '';
    const incomeKeys = Object.keys(d.incomeTotals);
    if (!incomeKeys.length) {
      incomeBody.innerHTML = '<tr><td colspan="2" class="no-result">কোনো তথ্য নেই</td></tr>';
    } else {
      incomeKeys.forEach(function (k) {
        incomeBody.innerHTML += '<tr><td data-label="খাতের নাম">' + escapeHtml(k) + '</td><td data-label="মোট পরিমাণ (৳)">৳' + d.incomeTotals[k] + '</td></tr>';
      });
    }

    const expenseBody = document.getElementById('mabrepExpenseBody');
    expenseBody.innerHTML = '';
    const expenseKeys = Object.keys(d.expenseTotals);
    if (!expenseKeys.length) {
      expenseBody.innerHTML = '<tr><td colspan="2" class="no-result">কোনো তথ্য নেই</td></tr>';
    } else {
      expenseKeys.forEach(function (k) {
        expenseBody.innerHTML += '<tr><td data-label="খাতের নাম">' + escapeHtml(k) + '</td><td data-label="মোট পরিমাণ (৳)">৳' + d.expenseTotals[k] + '</td></tr>';
      });
    }

    document.getElementById('mabrep-opening').textContent = '৳' + Math.abs(d.openingBalance) + ' (' + (d.openingBalance >= 0 ? 'উদ্বৃত্ত' : 'ঘাটতি') + ')';
    document.getElementById('mabrep-totalIncome').textContent = '৳' + d.totalIncome;
    document.getElementById('mabrep-closing').innerHTML = '<b>৳' + Math.abs(d.closingBalance) + ' (' + (d.closingBalance >= 0 ? 'উদ্বৃত্ত' : 'ঘাটতি') + ')</b>';
    document.getElementById('mabrep-totalExpense').textContent = '৳' + d.totalExpense;
  }

  function printMabrepReport() {
    const d = _mabrepData;
    if (!d) {
      showToast('অনুগ্রহ করে প্রথমে রিপোর্ট দেখুন', 'error');
      return;
    }

    document.getElementById('mabrepprint-orgName').textContent = document.getElementById('headerBranchName').textContent;
    document.getElementById('mabrepprint-periodLabel').textContent = mabrepPeriodLabel_(d);

    let incomeRows = '<tr><td class="p-label">খাতের নাম</td><td class="p-label">পরিমাণ (৳)</td></tr>';
    Object.keys(d.incomeTotals).forEach(function (k) {
      incomeRows += '<tr><td>' + escapeHtml(k) + '</td><td>৳' + d.incomeTotals[k] + '</td></tr>';
    });
    incomeRows += '<tr><td><b>মোট আয়</b></td><td><b>৳' + d.totalIncome + '</b></td></tr>';
    document.getElementById('mabrepprint-incomeTable').innerHTML = incomeRows;

    let expenseRows = '<tr><td class="p-label">খাতের নাম</td><td class="p-label">পরিমাণ (৳)</td></tr>';
    Object.keys(d.expenseTotals).forEach(function (k) {
      expenseRows += '<tr><td>' + escapeHtml(k) + '</td><td>৳' + d.expenseTotals[k] + '</td></tr>';
    });
    expenseRows += '<tr><td><b>মোট ব্যয়</b></td><td><b>৳' + d.totalExpense + '</b></td></tr>';
    document.getElementById('mabrepprint-expenseTable').innerHTML = expenseRows;

    document.getElementById('mabrepprint-opening').textContent = '৳' + Math.abs(d.openingBalance) + ' (' + (d.openingBalance >= 0 ? 'উদ্বৃত্ত' : 'ঘাটতি') + ')';
    document.getElementById('mabrepprint-closing').textContent = '৳' + Math.abs(d.closingBalance) + ' (' + (d.closingBalance >= 0 ? 'উদ্বৃত্ত' : 'ঘাটতি') + ')';

    printViaWindow('mabrepPrintTemplate');
  }

  // ==================== প্রকাশনা: শেয়ার্ড হেল্পার ====================
  let _prakashonaTalikaList = [];

  function loadPrakashonaTalikaList(afterLoadCallback) {
    google.script.run
      .withSuccessHandler(function (res) {
        if (res.success) {
          _prakashonaTalikaList = res.data;
        }
        if (afterLoadCallback) afterLoadCallback();
      })
      .withFailureHandler(function () { if (afterLoadCallback) afterLoadCallback(); })
      .getPrakashonaTalika();
  }

  function buildPriceItemRow(rowsArray, idx, onRemove, onRecalc) {
    const tr = document.createElement('tr');

    const serialTd = document.createElement('td');
    serialTd.setAttribute('data-label', 'ক্রম');
    serialTd.textContent = toBnNumber(idx + 1);
    tr.appendChild(serialTd);

    const nameTd = document.createElement('td');
    nameTd.setAttribute('data-label', 'বইয়ের নাম');
    const nameSelect = document.createElement('select');
    nameSelect.innerHTML = '<option value="">নির্বাচন করুন</option>';
    _prakashonaTalikaList.forEach(function (book) {
      const opt = document.createElement('option');
      opt.value = book.name;
      opt.textContent = book.name + ' (স্টক: ' + toBnNumber(book.qty) + ')';
      opt.dataset.price = book.price;
      if (book.name === rowsArray[idx].bookName) opt.selected = true;
      nameSelect.appendChild(opt);
    });
    nameSelect.addEventListener('change', function () {
      rowsArray[idx].bookName = this.value;
      const selectedOption = this.options[this.selectedIndex];
      if (selectedOption && selectedOption.dataset.price && !priceInput.value) {
        priceInput.value = selectedOption.dataset.price;
        recalcRow();
      }
    });
    nameTd.appendChild(nameSelect);
    tr.appendChild(nameTd);

    const qtyTd = document.createElement('td');
    qtyTd.setAttribute('data-label', 'সংখ্যা');
    const qtyInput = document.createElement('input');
    qtyInput.type = 'text';
    qtyInput.className = 'amount-input';
    qtyInput.placeholder = 'সংখ্যা';
    qtyInput.value = rowsArray[idx].qty || '';
    qtyTd.appendChild(qtyInput);
    tr.appendChild(qtyTd);

    const priceTd = document.createElement('td');
    priceTd.setAttribute('data-label', 'একক মূল্য');
    const priceInput = document.createElement('input');
    priceInput.type = 'text';
    priceInput.className = 'amount-input';
    priceInput.placeholder = 'একক মূল্য';
    priceInput.value = rowsArray[idx].unitPrice || '';
    priceTd.appendChild(priceInput);
    tr.appendChild(priceTd);

    const totalTd = document.createElement('td');
    totalTd.setAttribute('data-label', 'মোট');
    const currentTotal = (parseNum(rowsArray[idx].qty) || 0) * (parseNum(rowsArray[idx].unitPrice) || 0);
    totalTd.textContent = '৳' + currentTotal;
    tr.appendChild(totalTd);

    function recalcRow() {
      rowsArray[idx].qty = qtyInput.value;
      rowsArray[idx].unitPrice = priceInput.value;
      const total = (parseNum(qtyInput.value) || 0) * (parseNum(priceInput.value) || 0);
      totalTd.textContent = '৳' + total;
      onRecalc();
    }
    qtyInput.addEventListener('input', recalcRow);
    priceInput.addEventListener('input', recalcRow);

    const actionTd = document.createElement('td');
    actionTd.setAttribute('data-label', '');
    const removeBtn = document.createElement('button');
    removeBtn.type = 'button';
    removeBtn.className = 'btn btn-danger btn-sm';
    removeBtn.textContent = '✕';
    removeBtn.addEventListener('click', onRemove);
    actionTd.appendChild(removeBtn);
    tr.appendChild(actionTd);

    return tr;
  }

  function buildQtyOnlyItemRow(rowsArray, idx, onRemove, onRecalc) {
    const tr = document.createElement('tr');

    const serialTd = document.createElement('td');
    serialTd.setAttribute('data-label', 'ক্রম');
    serialTd.textContent = toBnNumber(idx + 1);
    tr.appendChild(serialTd);

    const nameTd = document.createElement('td');
    nameTd.setAttribute('data-label', 'বইয়ের নাম');
    const nameSelect = document.createElement('select');
    nameSelect.innerHTML = '<option value="">নির্বাচন করুন</option>';
    _prakashonaTalikaList.forEach(function (book) {
      const opt = document.createElement('option');
      opt.value = book.name;
      opt.textContent = book.name + ' (স্টক: ' + toBnNumber(book.qty) + ')';
      if (book.name === rowsArray[idx].bookName) opt.selected = true;
      nameSelect.appendChild(opt);
    });
    nameSelect.addEventListener('change', function () { rowsArray[idx].bookName = this.value; });
    nameTd.appendChild(nameSelect);
    tr.appendChild(nameTd);

    const qtyTd = document.createElement('td');
    qtyTd.setAttribute('data-label', 'সংখ্যা');
    const qtyInput = document.createElement('input');
    qtyInput.type = 'text';
    qtyInput.className = 'amount-input';
    qtyInput.placeholder = 'সংখ্যা';
    qtyInput.value = rowsArray[idx].qty || '';
    qtyInput.addEventListener('input', function () {
      rowsArray[idx].qty = this.value;
      onRecalc();
    });
    qtyTd.appendChild(qtyInput);
    tr.appendChild(qtyTd);

    const actionTd = document.createElement('td');
    actionTd.setAttribute('data-label', '');
    const removeBtn = document.createElement('button');
    removeBtn.type = 'button';
    removeBtn.className = 'btn btn-danger btn-sm';
    removeBtn.textContent = '✕';
    removeBtn.addEventListener('click', onRemove);
    actionTd.appendChild(removeBtn);
    tr.appendChild(actionTd);

    return tr;
  }

  function sumPriceItems(rowsArray) {
    return rowsArray.reduce(function (sum, r) {
      return sum + ((parseNum(r.qty) || 0) * (parseNum(r.unitPrice) || 0));
    }, 0);
  }

  function sumQtyItems(rowsArray) {
    return rowsArray.reduce(function (sum, r) { return sum + (parseNum(r.qty) || 0); }, 0);
  }

  // ==================== প্রকাশনা: শেয়ার্ড (এডিট মোড, অ্যাকশন আইকন, পিরিয়ড প্রিন্ট) ====================
  function setSaveMode_(btnId, isEdit) {
    document.getElementById(btnId).textContent = isEdit ? '🔄 আপডেট' : '💾 সংরক্ষণ';
  }

  function actionIcons_(idx, acts) {
    const defs = {
      edit: ['✏️', 'এডিট'],
      print: ['🖨️', 'প্রিন্ট'],
      delete: ['🗑️', 'ডিলেট']
    };
    return acts.map(function (a) {
      return '<button type="button" class="icon-btn" data-act="' + a + '" data-idx="' + idx + '" title="' + defs[a][1] + '" aria-label="' + defs[a][1] + '">' + defs[a][0] + '</button>';
    }).join(' ');
  }

  function bindRowActions_(box, records, handlers) {
    box.querySelectorAll('button[data-act]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const rec = records[parseInt(btn.getAttribute('data-idx'), 10)];
        const fn = handlers[btn.getAttribute('data-act')];
        if (rec && fn) fn(rec);
      });
    });
  }

  // স্টক বদলালে বই তালিকা ও ফরমের ড্রপডাউন নতুন করে লোড
  function refreshTalika_() {
    loadPrakashonaTalikaList(function () {
      renderPtList();
      if (typeof renderPkTable === 'function') { renderPkTable(); renderPbTable(); renderPdTable(); }
    });
  }

  function itemsSummary_(items, withQty) {
    return (items || []).filter(function (i) { return i.bookName; }).map(function (i) {
      return i.bookName + (withQty ? ' (' + (i.qty || 0) + ')' : '');
    }).join(', ');
  }

  // dd/MM/yyyy থেকে {m, y}
  function parseListDate_(str) {
    const p = String(str || '').split('/');
    if (p.length !== 3) return { m: '', y: '' };
    return { m: ('0' + p[1]).slice(-2), y: p[2] };
  }

  // পপআপ: নির্দিষ্ট মাস (মাস+বছর) / বছর / সকল — তারপর ফিল্টার করা রেকর্ড দিয়ে printFn(records, periodLabel) কল
  let _ppState = null;
  function openPeriodPrint_(title, getRecords, printFn) {
    _ppState = { getRecords: getRecords, printFn: printFn };
    document.getElementById('ppTitle').textContent = title;
    document.getElementById('ppType').value = 'month';
    const now = new Date();
    document.getElementById('ppMonth').value = ('0' + (now.getMonth() + 1)).slice(-2);
    document.getElementById('ppYear').value = now.getFullYear();
    syncPeriodPrintFields_();
    document.getElementById('periodPrintModal').style.display = 'flex';
  }

  function syncPeriodPrintFields_() {
    const type = document.getElementById('ppType').value;
    document.getElementById('ppMonthRow').style.display = type === 'all' ? 'none' : 'grid';
    document.getElementById('ppMonth').parentNode.style.display = type === 'month' ? 'block' : 'none';
    document.getElementById('ppYearGroup').style.display = type === 'all' ? 'none' : 'block';
  }

  function initPeriodPrintModal_() {
    const modal = document.getElementById('periodPrintModal');
    document.getElementById('ppType').addEventListener('change', syncPeriodPrintFields_);
    document.getElementById('ppCancelBtn').addEventListener('click', function () { modal.style.display = 'none'; });
    modal.addEventListener('click', function (e) { if (e.target === modal) modal.style.display = 'none'; });
    document.getElementById('ppConfirmBtn').addEventListener('click', function () {
      if (!_ppState) return;
      const type = document.getElementById('ppType').value;
      const month = document.getElementById('ppMonth').value;
      const year = String(document.getElementById('ppYear').value || '').trim();
      if (type !== 'all' && !year) { showToast('অনুগ্রহ করে বছর লিখুন', 'error'); return; }
      const monthNames = { '01': 'জানুয়ারি', '02': 'ফেব্রুয়ারি', '03': 'মার্চ', '04': 'এপ্রিল', '05': 'মে', '06': 'জুন', '07': 'জুলাই', '08': 'আগস্ট', '09': 'সেপ্টেম্বর', '10': 'অক্টোবর', '11': 'নভেম্বর', '12': 'ডিসেম্বর' };
      let label = 'সকল';
      const all = _ppState.getRecords();
      const list = all.filter(function (r) {
        if (type === 'all') return true;
        const d = parseListDate_(r.date);
        if (type === 'year') return d.y === year;
        return d.y === year && d.m === month;
      });
      if (type === 'year') label = toBnNumber(year) + ' সাল';
      if (type === 'month') label = monthNames[month] + ' ' + toBnNumber(year);
      if (!list.length) { showToast('এই সময়ের কোনো তথ্য পাওয়া যায়নি', 'error'); return; }
      modal.style.display = 'none';
      _ppState.printFn(list, label);
    });
  }

  // অফিসিয়াল ফরম্যাটে জেনেরিক তালিকা প্রিন্ট
  function printOfficialList_(title, metaText, headers, rows, totalText) {
    document.getElementById('lp-orgName').textContent = document.getElementById('headerBranchName').textContent;
    document.getElementById('lp-sub').textContent = document.getElementById('headerBranchLevel').textContent;
    document.getElementById('lp-title').textContent = title;
    document.getElementById('lp-meta').textContent = metaText || '';
    document.getElementById('lp-date').textContent = 'প্রিন্টের তারিখ: ' + new Date().toLocaleDateString('bn-BD');
    let html = '<thead><tr>' + headers.map(function (h) { return '<th>' + escapeHtml(h) + '</th>'; }).join('') + '</tr></thead><tbody>';
    rows.forEach(function (r) {
      html += '<tr>' + r.map(function (c) { return '<td>' + escapeHtml(String(c)) + '</td>'; }).join('') + '</tr>';
    });
    document.getElementById('lp-table').innerHTML = html + '</tbody>';
    document.getElementById('lp-total').textContent = totalText || '';
    printViaWindow('listPrintTemplate');
  }

  // রশিদ প্রিন্টে (ক্রয়/বিক্রয়) আইটেম সারি বসানো
  function fillReceiptItems_(tbodyId, items, withPrice) {
    const tbody = document.getElementById(tbodyId);
    tbody.innerHTML = '';
    (items || []).filter(function (r) { return r.bookName; }).forEach(function (item, idx) {
      const tr = document.createElement('tr');
      let html = '<td>' + toBnNumber(idx + 1) + '</td><td>' + escapeHtml(item.bookName) + '</td><td class="r-num">' + escapeHtml(String(item.qty || 0)) + '</td>';
      if (withPrice) {
        const total = (parseNum(item.qty) || 0) * (parseNum(item.unitPrice) || 0);
        html += '<td class="r-num">' + escapeHtml(String(item.unitPrice || 0)) + '</td><td class="r-num">' + total + '</td>';
      }
      tr.innerHTML = html;
      tbody.appendChild(tr);
    });
  }

  // ==================== প্রকাশনা: ক্রয় ফরম ====================
  let _pkId = '';
  let _pkItems = [];
  let _pkAll = [];

  function initPrakashonaKroy() {
    _pkItems = [{ bookName: '', qty: '', unitPrice: '' }];
    renderPkTable();
    loadPkList();

    document.getElementById('pkAddRowBtn').addEventListener('click', function () {
      _pkItems.push({ bookName: '', qty: '', unitPrice: '' });
      renderPkTable();
    });
    document.getElementById('pk-discount').addEventListener('input', recalcPkSummary);
    document.getElementById('pk-paid').addEventListener('input', recalcPkSummary);
    document.getElementById('pkSaveBtn').addEventListener('click', submitPkForm);
    document.getElementById('pkResetBtn').addEventListener('click', resetPkForm);
  }

  function renderPkTable() {
    const body = document.getElementById('pkItemsBody');
    body.innerHTML = '';
    _pkItems.forEach(function (item, idx) {
      body.appendChild(buildPriceItemRow(_pkItems, idx, function () {
        _pkItems.splice(idx, 1);
        if (!_pkItems.length) _pkItems.push({ bookName: '', qty: '', unitPrice: '' });
        renderPkTable();
      }, recalcPkSummary));
    });
    recalcPkSummary();
  }

  function recalcPkSummary() {
    const subtotal = sumPriceItems(_pkItems);
    const discount = parseNum(document.getElementById('pk-discount').value) || 0;
    const paid = parseNum(document.getElementById('pk-paid').value) || 0;
    document.getElementById('pk-subtotal').textContent = '৳' + subtotal;
    document.getElementById('pk-due').textContent = '৳' + (subtotal - discount - paid);
  }

  function submitPkForm() {
    const isEdit = !!_pkId;
    const validItems = _pkItems.filter(function (r) { return r.bookName; });
    if (!validItems.length) { showToast('অনুগ্রহ করে অন্তত একটি বইয়ের তথ্য দিন', 'error'); return; }
    const subtotal = sumPriceItems(_pkItems);
    const discount = parseNum(document.getElementById('pk-discount').value) || 0;
    const paid = parseNum(document.getElementById('pk-paid').value) || 0;
    const formData = {
      id: _pkId,
      date: formatDateForSheet(document.getElementById('pk-date').value),
      items: validItems, subtotal: subtotal, discount: discount, paid: paid, due: subtotal - discount - paid
    };
    const btn = document.getElementById('pkSaveBtn');
    btn.disabled = true;
    google.script.run
      .withSuccessHandler(function (res) {
        btn.disabled = false;
        if (res.success) {
          showToast((isEdit ? 'আপডেট' : 'সংরক্ষণ') + ' সম্পন্ন হয়েছে', 'success');
          resetPkForm();
          if (isEdit) setFormCardOpen_('pkFormCard', 'pkFormToggleBtn', false, false);
          loadPkList();
          refreshTalika_();
        } else { showToast('সমস্যা হয়েছে: ' + res.error, 'error'); }
      })
      .withFailureHandler(function (err) { btn.disabled = false; showToast('সমস্যা হয়েছে: ' + err.message, 'error'); })
      .savePrakashonaKroy(formData);
  }

  function resetPkForm() {
    _pkId = '';
    document.getElementById('pk-date').value = '';
    document.getElementById('pk-discount').value = '0';
    document.getElementById('pk-paid').value = '0';
    _pkItems = [{ bookName: '', qty: '', unitPrice: '' }];
    setSaveMode_('pkSaveBtn', false);
    renderPkTable();
  }

  function loadPkList() {
    const box = document.getElementById('pkList');
    box.innerHTML = '<div class="no-result">লোড হচ্ছে...</div>';
    google.script.run
      .withSuccessHandler(function (res) {
        _pkAll = (res.success && res.data) ? res.data : [];
        renderPkList();
      })
      .withFailureHandler(function () { box.innerHTML = '<div class="no-result">লোড করতে সমস্যা হয়েছে</div>'; })
      .getPrakashonaKroyList();
  }

  function renderPkList() {
    const box = document.getElementById('pkList');
    const countEl = document.getElementById('pkCount');
    if (!_pkAll.length) { box.innerHTML = '<div class="no-result">কোনো তথ্য নেই</div>'; countEl.textContent = ''; return; }
    countEl.textContent = '(মোট ' + toBnNumber(_pkAll.length) + 'টি)';
    let html = '<table class="dhajjo-table"><thead><tr><th>তারিখ</th><th>বই</th><th>সাবটোটাল</th><th>ডিসকাউন্ট</th><th>পরিশোধ</th><th>বকেয়া</th><th>অ্যাকশন</th></tr></thead><tbody>';
    _pkAll.forEach(function (r, idx) {
      html += '<tr><td>' + escapeHtml(r.date || '—') + '</td><td class="col-wrap">' + escapeHtml(itemsSummary_(r.items, true) || '—') + '</td>' +
        '<td>৳' + escapeHtml(String(r.subtotal)) + '</td><td>৳' + escapeHtml(String(r.discount || 0)) + '</td><td>৳' + escapeHtml(String(r.paid || 0)) + '</td><td>৳' + escapeHtml(String(r.due)) + '</td>' +
        '<td>' + actionIcons_(idx, ['edit', 'print', 'delete']) + '</td></tr>';
    });
    box.innerHTML = html + '</tbody></table>';
    bindRowActions_(box, _pkAll, { edit: loadPkForEdit, print: printPkReceipt, delete: deletePkRecord_ });
  }

  function loadPkForEdit(r) {
    _pkId = r.id;
    document.getElementById('pk-date').value = toInputDate(r.date);
    document.getElementById('pk-discount').value = r.discount || 0;
    document.getElementById('pk-paid').value = r.paid || 0;
    _pkItems = (r.items && r.items.length) ? JSON.parse(JSON.stringify(r.items)) : [{ bookName: '', qty: '', unitPrice: '' }];
    setSaveMode_('pkSaveBtn', true);
    renderPkTable();
    setFormCardOpen_('pkFormCard', 'pkFormToggleBtn', true, true);
  }

  function deletePkRecord_(r) {
    if (!confirm('আপনি কি নিশ্চিত এই ক্রয়ের এন্ট্রি মুছে ফেলতে চান?')) return;
    google.script.run
      .withSuccessHandler(function (res) {
        if (res.success) {
          showToast(res.message, 'success');
          if (_pkId === r.id) resetPkForm();
          loadPkList();
          refreshTalika_();
        } else { showToast('সমস্যা হয়েছে: ' + res.error, 'error'); }
      })
      .withFailureHandler(function (err) { showToast('সমস্যা হয়েছে: ' + err.message, 'error'); })
      .deletePrakashonaKroy(r.id);
  }

  function printPkReceipt(r) {
    document.getElementById('pkr-orgName').textContent = document.getElementById('headerBranchName').textContent;
    document.getElementById('pkr-date').textContent = r.date || '—';
    fillReceiptItems_('pkr-items', r.items, true);
    document.getElementById('pkr-subtotal').textContent = '৳' + (r.subtotal || 0);
    document.getElementById('pkr-discount').textContent = '৳' + (r.discount || 0);
    document.getElementById('pkr-paid').textContent = '৳' + (r.paid || 0);
    document.getElementById('pkr-due').textContent = '৳' + (r.due || 0);
    printViaWindow('pkPrintTemplate');
  }

  // ==================== প্রকাশনা: বিক্রয় ফরম ====================
  let _pbId = '';
  let _pbItems = [];
  let _pbAll = [];

  function initPrakashonaBikroy() {
    _pbItems = [{ bookName: '', qty: '', unitPrice: '' }];
    renderPbTable();
    loadPbList();

    document.getElementById('pb-upashakha-picker').addEventListener('change', function () {
      if (this.value) document.getElementById('pb-customer').value = this.value;
    });
    document.getElementById('pbAddRowBtn').addEventListener('click', function () {
      _pbItems.push({ bookName: '', qty: '', unitPrice: '' });
      renderPbTable();
    });
    document.getElementById('pb-discount').addEventListener('input', recalcPbSummary);
    document.getElementById('pb-paid').addEventListener('input', recalcPbSummary);
    document.getElementById('pbSaveBtn').addEventListener('click', submitPbForm);
    document.getElementById('pbResetBtn').addEventListener('click', resetPbForm);
    document.getElementById('pbListPrintBtn').addEventListener('click', function () {
      openPeriodPrint_('বিক্রয় তালিকা প্রিন্ট', function () { return _pbAll; }, printPbList_);
    });
  }

  function renderPbTable() {
    const body = document.getElementById('pbItemsBody');
    body.innerHTML = '';
    _pbItems.forEach(function (item, idx) {
      body.appendChild(buildPriceItemRow(_pbItems, idx, function () {
        _pbItems.splice(idx, 1);
        if (!_pbItems.length) _pbItems.push({ bookName: '', qty: '', unitPrice: '' });
        renderPbTable();
      }, recalcPbSummary));
    });
    recalcPbSummary();
  }

  function recalcPbSummary() {
    const subtotal = sumPriceItems(_pbItems);
    const discount = parseNum(document.getElementById('pb-discount').value) || 0;
    const paid = parseNum(document.getElementById('pb-paid').value) || 0;
    document.getElementById('pb-subtotal').textContent = '৳' + subtotal;
    document.getElementById('pb-due').textContent = '৳' + (subtotal - discount - paid);
  }

  function submitPbForm() {
    const isEdit = !!_pbId;
    const validItems = _pbItems.filter(function (r) { return r.bookName; });
    if (!validItems.length) { showToast('অনুগ্রহ করে অন্তত একটি বইয়ের তথ্য দিন', 'error'); return; }
    const subtotal = sumPriceItems(_pbItems);
    const discount = parseNum(document.getElementById('pb-discount').value) || 0;
    const paid = parseNum(document.getElementById('pb-paid').value) || 0;
    const formData = {
      id: _pbId,
      date: formatDateForSheet(document.getElementById('pb-date').value),
      customer: document.getElementById('pb-customer').value,
      items: validItems, subtotal: subtotal, discount: discount, paid: paid, due: subtotal - discount - paid
    };
    const btn = document.getElementById('pbSaveBtn');
    btn.disabled = true;
    google.script.run
      .withSuccessHandler(function (res) {
        btn.disabled = false;
        if (res.success) {
          showToast((isEdit ? 'আপডেট' : 'সংরক্ষণ') + ' সম্পন্ন হয়েছে', 'success');
          resetPbForm();
          if (isEdit) setFormCardOpen_('pbFormCard', 'pbFormToggleBtn', false, false);
          loadPbList();
          refreshTalika_();
        } else { showToast('সমস্যা হয়েছে: ' + res.error, 'error'); }
      })
      .withFailureHandler(function (err) { btn.disabled = false; showToast('সমস্যা হয়েছে: ' + err.message, 'error'); })
      .savePrakashonaBikroy(formData);
  }

  function resetPbForm() {
    _pbId = '';
    document.getElementById('pb-date').value = '';
    document.getElementById('pb-customer').value = '';
    document.getElementById('pb-upashakha-picker').value = '';
    document.getElementById('pb-discount').value = '0';
    document.getElementById('pb-paid').value = '0';
    _pbItems = [{ bookName: '', qty: '', unitPrice: '' }];
    setSaveMode_('pbSaveBtn', false);
    renderPbTable();
  }

  function loadPbList() {
    const box = document.getElementById('pbList');
    box.innerHTML = '<div class="no-result">লোড হচ্ছে...</div>';
    google.script.run
      .withSuccessHandler(function (res) {
        _pbAll = (res.success && res.data) ? res.data : [];
        renderPbList();
      })
      .withFailureHandler(function () { box.innerHTML = '<div class="no-result">লোড করতে সমস্যা হয়েছে</div>'; })
      .getPrakashonaBikroyList();
  }

  function renderPbList() {
    const box = document.getElementById('pbList');
    const countEl = document.getElementById('pbCount');
    if (!_pbAll.length) { box.innerHTML = '<div class="no-result">কোনো তথ্য নেই</div>'; countEl.textContent = ''; return; }
    countEl.textContent = '(মোট ' + toBnNumber(_pbAll.length) + 'টি)';
    let html = '<table class="dhajjo-table"><thead><tr><th>তারিখ</th><th>গ্রাহক</th><th>বই</th><th>সাবটোটাল</th><th>ডিসকাউন্ট</th><th>আদায়</th><th>বকেয়া</th><th>অ্যাকশন</th></tr></thead><tbody>';
    _pbAll.forEach(function (r, idx) {
      html += '<tr><td>' + escapeHtml(r.date || '—') + '</td><td>' + escapeHtml(r.customer || '—') + '</td><td class="col-wrap">' + escapeHtml(itemsSummary_(r.items, true) || '—') + '</td>' +
        '<td>৳' + escapeHtml(String(r.subtotal)) + '</td><td>৳' + escapeHtml(String(r.discount || 0)) + '</td><td>৳' + escapeHtml(String(r.paid || 0)) + '</td><td>৳' + escapeHtml(String(r.due)) + '</td>' +
        '<td>' + actionIcons_(idx, ['edit', 'print', 'delete']) + '</td></tr>';
    });
    box.innerHTML = html + '</tbody></table>';
    bindRowActions_(box, _pbAll, { edit: loadPbForEdit, print: printPbReceipt, delete: deletePbRecord_ });
  }

  function loadPbForEdit(r) {
    _pbId = r.id;
    document.getElementById('pb-date').value = toInputDate(r.date);
    document.getElementById('pb-customer').value = r.customer || '';
    document.getElementById('pb-discount').value = r.discount || 0;
    document.getElementById('pb-paid').value = r.paid || 0;
    _pbItems = (r.items && r.items.length) ? JSON.parse(JSON.stringify(r.items)) : [{ bookName: '', qty: '', unitPrice: '' }];
    setSaveMode_('pbSaveBtn', true);
    renderPbTable();
    setFormCardOpen_('pbFormCard', 'pbFormToggleBtn', true, true);
  }

  function deletePbRecord_(r) {
    if (!confirm('আপনি কি নিশ্চিত এই বিক্রয়ের এন্ট্রি মুছে ফেলতে চান?')) return;
    google.script.run
      .withSuccessHandler(function (res) {
        if (res.success) {
          showToast(res.message, 'success');
          if (_pbId === r.id) resetPbForm();
          loadPbList();
          refreshTalika_();
        } else { showToast('সমস্যা হয়েছে: ' + res.error, 'error'); }
      })
      .withFailureHandler(function (err) { showToast('সমস্যা হয়েছে: ' + err.message, 'error'); })
      .deletePrakashonaBikroy(r.id);
  }

  function printPbReceipt(r) {
    document.getElementById('pbr-orgName').textContent = document.getElementById('headerBranchName').textContent;
    document.getElementById('pbr-date').textContent = r.date || '—';
    document.getElementById('pbr-customer').textContent = r.customer || '—';
    fillReceiptItems_('pbr-items', r.items, true);
    document.getElementById('pbr-subtotal').textContent = '৳' + (r.subtotal || 0);
    document.getElementById('pbr-discount').textContent = '৳' + (r.discount || 0);
    document.getElementById('pbr-paid').textContent = '৳' + (r.paid || 0);
    document.getElementById('pbr-due').textContent = '৳' + (r.due || 0);
    printViaWindow('pbPrintTemplate');
  }

  function printPbList_(list, label) {
    let sub = 0, disc = 0, paid = 0, due = 0;
    const rows = list.map(function (r, i) {
      sub += parseNum(r.subtotal) || 0; disc += parseNum(r.discount) || 0; paid += parseNum(r.paid) || 0; due += parseNum(r.due) || 0;
      return [toBnNumber(i + 1), r.date || '', r.customer || '', itemsSummary_(r.items, true), '৳' + (r.subtotal || 0), '৳' + (r.discount || 0), '৳' + (r.paid || 0), '৳' + (r.due || 0)];
    });
    printOfficialList_('প্রকাশনা বিক্রয় তালিকা', 'সময়কাল: ' + label,
      ['ক্রম', 'তারিখ', 'গ্রাহক', 'বই (সংখ্যা)', 'সাবটোটাল', 'ডিসকাউন্ট', 'আদায়', 'বকেয়া'], rows,
      'মোট: বিক্রয় ৳' + sub + ' | ডিসকাউন্ট ৳' + disc + ' | আদায় ৳' + paid + ' | বকেয়া ৳' + due);
  }

  // ==================== প্রকাশনা: বিলি ফরম ====================
  let _pdId = '';
  let _pdItems = [];
  let _pdAll = [];

  function initPrakashonaBili() {
    _pdItems = [{ bookName: '', qty: '' }];
    renderPdTable();
    loadPdList();

    document.getElementById('pdAddRowBtn').addEventListener('click', function () {
      _pdItems.push({ bookName: '', qty: '' });
      renderPdTable();
    });
    document.getElementById('pdSaveBtn').addEventListener('click', submitPdForm);
    document.getElementById('pdResetBtn').addEventListener('click', resetPdForm);
    document.getElementById('pdListPrintBtn').addEventListener('click', function () {
      openPeriodPrint_('বিলি তালিকা প্রিন্ট', function () { return _pdAll; }, printPdList_);
    });
  }

  function renderPdTable() {
    const body = document.getElementById('pdItemsBody');
    body.innerHTML = '';
    _pdItems.forEach(function (item, idx) {
      body.appendChild(buildQtyOnlyItemRow(_pdItems, idx, function () {
        _pdItems.splice(idx, 1);
        if (!_pdItems.length) _pdItems.push({ bookName: '', qty: '' });
        renderPdTable();
      }, recalcPdSummary));
    });
    recalcPdSummary();
  }

  function recalcPdSummary() {
    document.getElementById('pd-subtotal').textContent = toBnNumber(sumQtyItems(_pdItems));
  }

  function submitPdForm() {
    const isEdit = !!_pdId;
    const validItems = _pdItems.filter(function (r) { return r.bookName; });
    if (!validItems.length) { showToast('অনুগ্রহ করে অন্তত একটি বইয়ের তথ্য দিন', 'error'); return; }
    const sel = document.getElementById('pd-upashakha');
    const formData = {
      id: _pdId,
      date: formatDateForSheet(document.getElementById('pd-date').value),
      upashakhaId: sel.value,
      upashakhaName: sel.options[sel.selectedIndex] ? sel.options[sel.selectedIndex].textContent : '',
      items: validItems,
      subtotal: sumQtyItems(_pdItems)
    };
    const btn = document.getElementById('pdSaveBtn');
    btn.disabled = true;
    google.script.run
      .withSuccessHandler(function (res) {
        btn.disabled = false;
        if (res.success) {
          showToast((isEdit ? 'আপডেট' : 'সংরক্ষণ') + ' সম্পন্ন হয়েছে', 'success');
          resetPdForm();
          if (isEdit) setFormCardOpen_('pdFormCard', 'pdFormToggleBtn', false, false);
          loadPdList();
          refreshTalika_();
        } else { showToast('সমস্যা হয়েছে: ' + res.error, 'error'); }
      })
      .withFailureHandler(function (err) { btn.disabled = false; showToast('সমস্যা হয়েছে: ' + err.message, 'error'); })
      .savePrakashonaBili(formData);
  }

  function resetPdForm() {
    _pdId = '';
    document.getElementById('pd-date').value = '';
    document.getElementById('pd-upashakha').value = '';
    _pdItems = [{ bookName: '', qty: '' }];
    setSaveMode_('pdSaveBtn', false);
    renderPdTable();
  }

  function loadPdList() {
    const box = document.getElementById('pdList');
    box.innerHTML = '<div class="no-result">লোড হচ্ছে...</div>';
    google.script.run
      .withSuccessHandler(function (res) {
        _pdAll = (res.success && res.data) ? res.data : [];
        renderPdList();
      })
      .withFailureHandler(function () { box.innerHTML = '<div class="no-result">লোড করতে সমস্যা হয়েছে</div>'; })
      .getPrakashonaBiliList();
  }

  function renderPdList() {
    const box = document.getElementById('pdList');
    const countEl = document.getElementById('pdCount');
    if (!_pdAll.length) { box.innerHTML = '<div class="no-result">কোনো তথ্য নেই</div>'; countEl.textContent = ''; return; }
    countEl.textContent = '(মোট ' + toBnNumber(_pdAll.length) + 'টি)';
    let html = '<table class="dhajjo-table"><thead><tr><th>তারিখ</th><th>উপশাখা</th><th>বই (সংখ্যা)</th><th>মোট সংখ্যা</th><th>অ্যাকশন</th></tr></thead><tbody>';
    _pdAll.forEach(function (r, idx) {
      html += '<tr><td>' + escapeHtml(r.date || '—') + '</td><td>' + escapeHtml(r.upashakhaName || '—') + '</td><td class="col-wrap">' + escapeHtml(itemsSummary_(r.items, true) || '—') + '</td>' +
        '<td>' + escapeHtml(String(r.subtotal)) + '</td><td>' + actionIcons_(idx, ['edit', 'delete']) + '</td></tr>';
    });
    box.innerHTML = html + '</tbody></table>';
    bindRowActions_(box, _pdAll, { edit: loadPdForEdit, delete: deletePdRecord_ });
  }

  function loadPdForEdit(r) {
    _pdId = r.id;
    document.getElementById('pd-date').value = toInputDate(r.date);
    document.getElementById('pd-upashakha').value = r.upashakhaId || '';
    _pdItems = (r.items && r.items.length) ? JSON.parse(JSON.stringify(r.items)) : [{ bookName: '', qty: '' }];
    setSaveMode_('pdSaveBtn', true);
    renderPdTable();
    setFormCardOpen_('pdFormCard', 'pdFormToggleBtn', true, true);
  }

  function deletePdRecord_(r) {
    if (!confirm('আপনি কি নিশ্চিত এই বিলির এন্ট্রি মুছে ফেলতে চান?')) return;
    google.script.run
      .withSuccessHandler(function (res) {
        if (res.success) {
          showToast(res.message, 'success');
          if (_pdId === r.id) resetPdForm();
          loadPdList();
          refreshTalika_();
        } else { showToast('সমস্যা হয়েছে: ' + res.error, 'error'); }
      })
      .withFailureHandler(function (err) { showToast('সমস্যা হয়েছে: ' + err.message, 'error'); })
      .deletePrakashonaBili(r.id);
  }

  function printPdList_(list, label) {
    let total = 0;
    const rows = list.map(function (r, i) {
      total += parseNum(r.subtotal) || 0;
      return [toBnNumber(i + 1), r.date || '', r.upashakhaName || '', itemsSummary_(r.items, true), r.subtotal || 0];
    });
    printOfficialList_('প্রকাশনা বিলি তালিকা', 'সময়কাল: ' + label,
      ['ক্রম', 'তারিখ', 'উপশাখা', 'বই (সংখ্যা)', 'মোট সংখ্যা'], rows, 'সর্বমোট বিলি: ' + toBnNumber(total) + 'টি');
  }

  // ==================== প্রকাশনা: বাতিল প্রকাশনা ফরম ====================
  let _pcId = '';
  let _pcItems = [];
  let _pcAll = [];

  function initPrakashonaBatil() {
    _pcItems = [{ bookName: '', qty: '', unitPrice: '' }];
    renderPcTable();
    loadPcList();

    document.getElementById('pcAddRowBtn').addEventListener('click', function () {
      _pcItems.push({ bookName: '', qty: '', unitPrice: '' });
      renderPcTable();
    });
    document.getElementById('pcSaveBtn').addEventListener('click', submitPcForm);
    document.getElementById('pcResetBtn').addEventListener('click', resetPcForm);
    document.getElementById('pcListPrintBtn').addEventListener('click', function () {
      openPeriodPrint_('বাতিল প্রকাশনা তালিকা প্রিন্ট', function () { return _pcAll; }, printPcList_);
    });
  }

  function renderPcTable() {
    const body = document.getElementById('pcItemsBody');
    body.innerHTML = '';
    _pcItems.forEach(function (item, idx) {
      body.appendChild(buildPriceItemRow(_pcItems, idx, function () {
        _pcItems.splice(idx, 1);
        if (!_pcItems.length) _pcItems.push({ bookName: '', qty: '', unitPrice: '' });
        renderPcTable();
      }, recalcPcSummary));
    });
    recalcPcSummary();
  }

  function recalcPcSummary() {
    document.getElementById('pc-subtotal').textContent = '৳' + sumPriceItems(_pcItems);
  }

  function submitPcForm() {
    const isEdit = !!_pcId;
    const validItems = _pcItems.filter(function (r) { return r.bookName; });
    if (!validItems.length) {
      showToast('অনুগ্রহ করে অন্তত একটি বইয়ের তথ্য দিন', 'error');
      return;
    }
    const formData = {
      id: _pcId,
      date: formatDateForSheet(document.getElementById('pc-date').value),
      items: validItems,
      subtotal: sumPriceItems(_pcItems)
    };
    const btn = document.getElementById('pcSaveBtn');
    btn.disabled = true;
    google.script.run
      .withSuccessHandler(function (res) {
        btn.disabled = false;
        if (res.success) {
          showToast((isEdit ? 'আপডেট' : 'সংরক্ষণ') + ' সম্পন্ন হয়েছে', 'success');
          resetPcForm();
          if (isEdit) setFormCardOpen_('pcFormCard', 'pcFormToggleBtn', false, false);
          loadPcList();
          refreshTalika_();
        } else {
          showToast('সমস্যা হয়েছে: ' + res.error, 'error');
        }
      })
      .withFailureHandler(function (err) { btn.disabled = false; showToast('সমস্যা হয়েছে: ' + err.message, 'error'); })
      .savePrakashonaBatil(formData);
  }

  function resetPcForm() {
    _pcId = '';
    document.getElementById('pc-date').value = '';
    _pcItems = [{ bookName: '', qty: '', unitPrice: '' }];
    setSaveMode_('pcSaveBtn', false);
    renderPcTable();
  }

  function loadPcList() {
    const box = document.getElementById('pcList');
    box.innerHTML = '<div class="no-result">লোড হচ্ছে...</div>';
    google.script.run
      .withSuccessHandler(function (res) {
        _pcAll = (res.success && res.data) ? res.data : [];
        renderPcList();
      })
      .withFailureHandler(function () { box.innerHTML = '<div class="no-result">লোড করতে সমস্যা হয়েছে</div>'; })
      .getPrakashonaBatilList();
  }

  function renderPcList() {
    const box = document.getElementById('pcList');
    const countEl = document.getElementById('pcCount');
    if (!_pcAll.length) { box.innerHTML = '<div class="no-result">কোনো তথ্য নেই</div>'; countEl.textContent = ''; return; }
    countEl.textContent = '(মোট ' + toBnNumber(_pcAll.length) + 'টি)';
    let html = '<table class="dhajjo-table"><thead><tr><th>তারিখ</th><th>বই (সংখ্যা)</th><th>সাবটোটাল</th><th>অ্যাকশন</th></tr></thead><tbody>';
    _pcAll.forEach(function (r, idx) {
      html += '<tr><td>' + escapeHtml(r.date || '—') + '</td><td class="col-wrap">' + escapeHtml(itemsSummary_(r.items, true) || '—') + '</td>' +
        '<td>৳' + escapeHtml(String(r.subtotal || 0)) + '</td><td>' + actionIcons_(idx, ['edit', 'print', 'delete']) + '</td></tr>';
    });
    box.innerHTML = html + '</tbody></table>';
    bindRowActions_(box, _pcAll, { edit: loadPcForEdit, print: printPcReceipt, delete: deletePcRecord_ });
  }

  function loadPcForEdit(r) {
    _pcId = r.id;
    document.getElementById('pc-date').value = toInputDate(r.date);
    _pcItems = (r.items && r.items.length) ? JSON.parse(JSON.stringify(r.items)) : [{ bookName: '', qty: '', unitPrice: '' }];
    setSaveMode_('pcSaveBtn', true);
    renderPcTable();
    setFormCardOpen_('pcFormCard', 'pcFormToggleBtn', true, true);
  }

  function deletePcRecord_(r) {
    if (!confirm('আপনি কি নিশ্চিত এই এন্ট্রি মুছে ফেলতে চান?')) return;
    google.script.run
      .withSuccessHandler(function (res) {
        if (res.success) {
          showToast(res.message, 'success');
          if (_pcId === r.id) resetPcForm();
          loadPcList();
          refreshTalika_();
        } else { showToast('সমস্যা হয়েছে: ' + res.error, 'error'); }
      })
      .withFailureHandler(function (err) { showToast('সমস্যা হয়েছে: ' + err.message, 'error'); })
      .deletePrakashonaBatil(r.id);
  }

  function printPcReceipt(r) {
    document.getElementById('pcr-orgName').textContent = document.getElementById('headerBranchName').textContent;
    document.getElementById('pcr-date').textContent = r.date || '—';
    fillReceiptItems_('pcr-items', r.items, true);
    document.getElementById('pcr-subtotal').textContent = '৳' + (r.subtotal || 0);
    printViaWindow('pcPrintTemplate');
  }

  function printPcList_(list, label) {
    let total = 0;
    const rows = list.map(function (r, i) {
      total += parseNum(r.subtotal) || 0;
      return [toBnNumber(i + 1), r.date || '', itemsSummary_(r.items, true), '৳' + (r.subtotal || 0)];
    });
    printOfficialList_('বাতিল প্রকাশনা তালিকা', 'সময়কাল: ' + label,
      ['ক্রম', 'তারিখ', 'বই (সংখ্যা)', 'সাবটোটাল'], rows, 'সর্বমোট বাতিল: ৳' + total);
  }

  // ==================== এয়ানত বৃদ্ধি ফরম ====================
  let _eiData = [];

  function initEyanatIncrease() {
    document.getElementById('eyanatIncreaseToggleBtn').addEventListener('click', function () {
      const card = document.getElementById('eyanatIncreaseCard');
      const willOpen = (card.style.display === 'none' || !card.style.display);
      card.style.display = willOpen ? 'block' : 'none';
      // এয়ানত বৃদ্ধি ফরম খুললে সদস্য সার্চ/ধার্য্য ফরম লুকাবে, বন্ধ করলে আবার দেখাবে
      document.getElementById('dhajjoMemberWrap').style.display = willOpen ? 'none' : 'block';
    });

    document.getElementById('eiLoadBtn').addEventListener('click', loadEyanatIncreaseList);
    document.getElementById('eiSaveBtn').addEventListener('click', function () { submitEyanatIncrease('সংরক্ষণ'); });
    document.getElementById('eiUpdateBtn').addEventListener('click', function () { submitEyanatIncrease('আপডেট'); });
    document.getElementById('eiResetBtn').addEventListener('click', loadEyanatIncreaseList);
    document.getElementById('eiPrintBtn').addEventListener('click', printEyanatIncrease);
  }

  function loadEyanatIncreaseList() {
    const branch = document.getElementById('ei-branch').value;
    const maan = document.getElementById('ei-maan').value;
    if (!branch || !maan) {
      showToast('অনুগ্রহ করে শাখা ও মান নির্বাচন করুন', 'error');
      return;
    }
    const listWrap = document.getElementById('eiListWrap');
    const body = document.getElementById('eiListBody');
    body.innerHTML = '<tr><td colspan="5" data-label="">লোড হচ্ছে...</td></tr>';
    listWrap.style.display = 'block';

    google.script.run
      .withSuccessHandler(function (res) {
        if (!res.success) {
          body.innerHTML = '<tr><td colspan="5" data-label="">তথ্য লোড করতে সমস্যা হয়েছে</td></tr>';
          return;
        }
        _eiData = res.data;
        renderEyanatIncreaseTable();
      })
      .withFailureHandler(function (err) {
        body.innerHTML = '<tr><td colspan="5" data-label="">সমস্যা হয়েছে: ' + err.message + '</td></tr>';
      })
      .getEyanatIncreaseFormList(branch, maan);
  }

  function renderEyanatIncreaseTable() {
    const body = document.getElementById('eiListBody');
    body.innerHTML = '';
    if (!_eiData.length) {
      body.innerHTML = '<tr><td colspan="5" data-label="">এই শাখা ও মানের কোনো সদস্য পাওয়া যায়নি</td></tr>';
      return;
    }
    const todayStr = new Date().toLocaleDateString('bn-BD');
    _eiData.forEach(function (m, idx) {
      const tr = document.createElement('tr');
      tr.innerHTML =
        '<td data-label="ক্রম">' + toBnNumber(idx + 1) + '</td>' +
        '<td data-label="নাম">' + escapeHtml(m.name) + '</td>' +
        '<td data-label="বর্তমান ধার্য্য">৳' + escapeHtml(String(m.currentRate)) + '</td>';
      const incTd = document.createElement('td');
      incTd.setAttribute('data-label', 'বৃদ্ধির পরিমাণ');
      const incInput = document.createElement('input');
      incInput.type = 'text';
      incInput.className = 'amount-input';
      incInput.placeholder = 'পরিমাণ';
      incInput.dataset.idx = idx;
      incTd.appendChild(incInput);
      tr.appendChild(incTd);
      const dateTd = document.createElement('td');
      dateTd.setAttribute('data-label', 'তারিখ');
      dateTd.textContent = todayStr;
      tr.appendChild(dateTd);
      body.appendChild(tr);
    });
  }

  function submitEyanatIncrease(actionLabel) {
    const entries = [];
    document.querySelectorAll('#eiListBody input[data-idx]').forEach(function (input) {
      const amount = input.value;
      if (amount && parseNum(amount) > 0) {
        const idx = parseInt(input.dataset.idx, 10);
        entries.push({ memberId: _eiData[idx].memberId, memberName: _eiData[idx].name, increaseAmount: amount });
      }
    });
    if (!entries.length) {
      showToast('অনুগ্রহ করে অন্তত একজনের জন্য বৃদ্ধির পরিমাণ লিখুন', 'error');
      return;
    }
    google.script.run
      .withSuccessHandler(function (res) {
        if (res.success) {
          showToast(actionLabel + ' সম্পন্ন হয়েছে', 'success');
          loadEyanatIncreaseList();
        } else {
          showToast('সমস্যা হয়েছে: ' + res.error, 'error');
        }
      })
      .withFailureHandler(function (err) { showToast('সমস্যা হয়েছে: ' + err.message, 'error'); })
      .saveEyanatIncrease(entries);
  }

  function printEyanatIncrease() {
    document.getElementById('eiprint-branch').textContent = document.getElementById('ei-branch').value || '—';
    document.getElementById('eiprint-maan').textContent = document.getElementById('ei-maan').value || '—';
    document.getElementById('eiprint-date').textContent = new Date().toLocaleDateString('bn-BD');

    const table = document.getElementById('eiprint-table');
    let rows = '<tr><td class="p-label col-serial">ক্রম</td><td class="p-label">নাম</td><td class="p-label">পূর্বের ধার্য্য</td><td class="p-label">বৃদ্ধি</td><td class="p-label">নতুন ধার্য্য</td></tr>';
    document.querySelectorAll('#eiListBody input[data-idx]').forEach(function (input) {
      const idx = parseInt(input.dataset.idx, 10);
      const m = _eiData[idx];
      const increase = parseNum(input.value) || 0;
      rows += '<tr><td class="col-serial">' + toBnNumber(idx + 1) + '</td><td>' + escapeHtml(m.name) + '</td><td>৳' + m.currentRate + '</td><td>৳' + increase + '</td><td>৳' + (m.currentRate + increase) + '</td></tr>';
    });
    table.innerHTML = rows;

    printViaWindow('eiPrintTemplate');
  }

  // ==================== নিসাব বৃদ্ধি ফরম ====================
  let _niData = [];

  function initNisabIncrease() {
    document.getElementById('nisabIncreaseToggleBtn').addEventListener('click', function () {
      const card = document.getElementById('nisabIncreaseCard');
      const willShow = (card.style.display === 'none' || !card.style.display);
      card.style.display = willShow ? 'block' : 'none';
      // নিসাব বৃদ্ধি ফরম খুললে উপশাখা নির্বাচন/ধার্য্য অংশ লুকাবে, বন্ধ করলে আবার দেখাবে
      document.getElementById('upashakhaDhajjoMainWrap').style.display = willShow ? 'none' : 'block';
      if (willShow) loadNisabIncreaseList();
    });

    document.getElementById('niSaveBtn').addEventListener('click', function () { submitNisabIncrease('সংরক্ষণ'); });
    document.getElementById('niUpdateBtn').addEventListener('click', function () { submitNisabIncrease('আপডেট'); });
    document.getElementById('niResetBtn').addEventListener('click', loadNisabIncreaseList);
    document.getElementById('niPrintBtn').addEventListener('click', printNisabIncrease);
  }

  function loadNisabIncreaseList() {
    const body = document.getElementById('niListBody');
    body.innerHTML = '<tr><td colspan="5" data-label="">লোড হচ্ছে...</td></tr>';

    google.script.run
      .withSuccessHandler(function (res) {
        if (!res.success) {
          body.innerHTML = '<tr><td colspan="5" data-label="">তথ্য লোড করতে সমস্যা হয়েছে</td></tr>';
          return;
        }
        _niData = res.data;
        renderNisabIncreaseTable();
      })
      .withFailureHandler(function (err) {
        body.innerHTML = '<tr><td colspan="5" data-label="">সমস্যা হয়েছে: ' + err.message + '</td></tr>';
      })
      .getNisabIncreaseFormList();
  }

  function renderNisabIncreaseTable() {
    const body = document.getElementById('niListBody');
    body.innerHTML = '';
    if (!_niData.length) {
      body.innerHTML = '<tr><td colspan="5" data-label="">কোনো উপশাখা পাওয়া যায়নি</td></tr>';
      return;
    }
    const todayStr = new Date().toLocaleDateString('bn-BD');
    _niData.forEach(function (u, idx) {
      const tr = document.createElement('tr');
      tr.innerHTML =
        '<td data-label="ক্রম">' + toBnNumber(idx + 1) + '</td>' +
        '<td data-label="উপশাখার নাম">' + escapeHtml(u.name) + '</td>' +
        '<td data-label="বর্তমান ধার্য্য">৳' + escapeHtml(String(u.currentRate)) + '</td>';
      const incTd = document.createElement('td');
      incTd.setAttribute('data-label', 'বৃদ্ধির পরিমাণ');
      const incInput = document.createElement('input');
      incInput.type = 'text';
      incInput.className = 'amount-input';
      incInput.placeholder = 'পরিমাণ';
      incInput.dataset.idx = idx;
      incTd.appendChild(incInput);
      tr.appendChild(incTd);
      const dateTd = document.createElement('td');
      dateTd.setAttribute('data-label', 'তারিখ');
      dateTd.textContent = todayStr;
      tr.appendChild(dateTd);
      body.appendChild(tr);
    });
  }

  function submitNisabIncrease(actionLabel) {
    const entries = [];
    document.querySelectorAll('#niListBody input[data-idx]').forEach(function (input) {
      const amount = input.value;
      if (amount && parseNum(amount) > 0) {
        const idx = parseInt(input.dataset.idx, 10);
        entries.push({ upashakhaId: _niData[idx].upashakhaId, upashakhaName: _niData[idx].name, increaseAmount: amount });
      }
    });
    if (!entries.length) {
      showToast('অনুগ্রহ করে অন্তত একটি উপশাখার জন্য বৃদ্ধির পরিমাণ লিখুন', 'error');
      return;
    }
    google.script.run
      .withSuccessHandler(function (res) {
        if (res.success) {
          showToast(actionLabel + ' সম্পন্ন হয়েছে', 'success');
          loadNisabIncreaseList();
        } else {
          showToast('সমস্যা হয়েছে: ' + res.error, 'error');
        }
      })
      .withFailureHandler(function (err) { showToast('সমস্যা হয়েছে: ' + err.message, 'error'); })
      .saveNisabIncrease(entries);
  }

  function printNisabIncrease() {
    document.getElementById('niprint-date').textContent = new Date().toLocaleDateString('bn-BD');

    const table = document.getElementById('niprint-table');
    let rows = '<tr><td class="p-label col-serial">ক্রম</td><td class="p-label">উপশাখার নাম</td><td class="p-label">পূর্বের ধার্য্য</td><td class="p-label">বৃদ্ধি</td><td class="p-label">নতুন ধার্য্য</td></tr>';
    document.querySelectorAll('#niListBody input[data-idx]').forEach(function (input) {
      const idx = parseInt(input.dataset.idx, 10);
      const u = _niData[idx];
      const increase = parseNum(input.value) || 0;
      rows += '<tr><td class="col-serial">' + toBnNumber(idx + 1) + '</td><td>' + escapeHtml(u.name) + '</td><td>৳' + u.currentRate + '</td><td>৳' + increase + '</td><td>৳' + (u.currentRate + increase) + '</td></tr>';
    });
    table.innerHTML = rows;

    printViaWindow('niPrintTemplate');
  }

  // ফরম কার্ড ও রিপোর্ট কার্ড একে অপরের সাথে এক্সক্লুসিভ — একটি খুললে অন্যটি বন্ধ হবে
  function toggleFormReportCard_(reportBtnId, reportCardId, formCardId) {
    const btn = document.getElementById(reportBtnId);
    const reportCard = document.getElementById(reportCardId);
    const formCard = document.getElementById(formCardId);
    if (!btn || !reportCard) return;

    btn.addEventListener('click', function () {
      const willOpen = (reportCard.style.display === 'none' || !reportCard.style.display);
      if (willOpen) {
        reportCard.style.display = 'block';
        if (formCard) formCard.style.display = 'none';
        btn.textContent = '📝 ফরমে ফিরুন';
      } else {
        reportCard.style.display = 'none';
        if (formCard) formCard.style.display = 'block';
        btn.textContent = '📊 রিপোর্ট';
      }
    });
  }

  // ==================== জনশক্তি রিপোর্ট ====================
  let _jrepPivotData = null;
  let _jrepIndData = null;

  function initJonoshoktiReport() {
    toggleFormReportCard_('jiReportToggleBtn', 'jiReportCard', 'jiFormCard');

    document.querySelectorAll('.jrep-tab-btn').forEach(function (btn) {
      btn.addEventListener('click', function () {
        document.querySelectorAll('.jrep-tab-btn').forEach(function (b) { b.classList.remove('active'); });
        btn.classList.add('active');
        const tab = btn.dataset.jrep;
        document.getElementById('jrep-pivot-section').style.display = (tab === 'individual') ? 'none' : 'block';
        document.getElementById('jrep-individual-section').style.display = (tab === 'individual') ? 'block' : 'none';
        _jrepMode = (tab === 'due') ? 'due' : 'income';
      });
    });

    document.getElementById('jrep-periodType').addEventListener('change', updateJrepPeriodValueField);
    bindDataToggle_('jrepLoadBtn',
      function () { return hasContent_('jrepTableWrap'); },
      function () { document.getElementById('jrepTableWrap').innerHTML = ''; },
      loadJrepPivotReport, '🔍 রিপোর্ট দেখুন', '✖ রিপোর্ট বন্ধ করুন');
    document.getElementById('jrepIndCloseBtn').addEventListener('click', function () {
      document.getElementById('jrepIndResultWrap').style.display = 'none';
      document.getElementById('jrepIndSearchResults').innerHTML = '';
      document.getElementById('jrepIndSearchInput').value = '';
      _jrepIndData = null;
    });
    document.getElementById('jrepPrintBtn').addEventListener('click', printJrepPivotReport);

    document.getElementById('jrepIndSearchBtn').addEventListener('click', doJrepIndSearch);
    document.getElementById('jrepIndSearchInput').addEventListener('keypress', function (e) {
      if (e.key === 'Enter') { e.preventDefault(); doJrepIndSearch(); }
    });
    document.getElementById('jrepIndPrintBtn').addEventListener('click', printJrepIndReport);

    updateJrepPeriodValueField();
  }

  let _jrepMode = 'income';

  function updateJrepPeriodValueField() {
    const type = document.getElementById('jrep-periodType').value;
    const wrap = document.getElementById('jrep-periodValueWrap');
    const label = document.getElementById('jrep-periodValueLabel');
    const select = document.getElementById('jrep-periodValue');

    if (type === 'বার্ষিক') {
      wrap.style.display = 'none';
      return;
    }
    wrap.style.display = 'block';
    if (type === 'মাসিক') {
      label.textContent = 'মাস';
      select.innerHTML = ['জানুয়ারি', 'ফেব্রুয়ারি', 'মার্চ', 'এপ্রিল', 'মে', 'জুন', 'জুলাই', 'আগস্ট', 'সেপ্টেম্বর', 'অক্টোবর', 'নভেম্বর', 'ডিসেম্বর']
        .map(function (m) { return '<option value="' + m + '">' + m + '</option>'; }).join('');
    } else if (type === 'ত্রৈমাসিক') {
      label.textContent = 'কোয়ার্টার';
      select.innerHTML = '<option value="1">১ম কোয়ার্টার (জানু-মার্চ)</option><option value="2">২য় কোয়ার্টার (এপ্রি-জুন)</option><option value="3">৩য় কোয়ার্টার (জুলা-সেপ্ট)</option><option value="4">৪র্থ কোয়ার্টার (অক্টো-ডিসে)</option>';
    } else if (type === 'ষান্মাসিক') {
      label.textContent = 'অর্ধ';
      select.innerHTML = '<option value="1">১ম অর্ধ (জানু-জুন)</option><option value="2">২য় অর্ধ (জুলা-ডিসে)</option>';
    }
  }

  function loadJrepPivotReport() {
    const branch = document.getElementById('jrep-branch').value;
    const maan = document.getElementById('jrep-maan').value;
    const periodType = document.getElementById('jrep-periodType').value;
    const year = document.getElementById('jrep-year').value;
    const periodValue = document.getElementById('jrep-periodValue').value;

    if (!branch || !maan || !year) {
      showToast('অনুগ্রহ করে শাখা, মান ও বছর নির্বাচন করুন', 'error');
      return;
    }

    const wrap = document.getElementById('jrepTableWrap');
    wrap.innerHTML = '<div class="no-result">লোড হচ্ছে...</div>';

    const fn = (_jrepMode === 'due') ? 'getJonoshoktiDueReport' : 'getJonoshoktiIncomeReport';
    google.script.run
      .withSuccessHandler(function (res) {
        if (!res.success) {
          wrap.innerHTML = '<div class="no-result">তথ্য লোড করতে সমস্যা হয়েছে</div>';
          return;
        }
        _jrepPivotData = res;
        renderJrepPivotTable();
      })
      .withFailureHandler(function (err) {
        wrap.innerHTML = '<div class="no-result">সমস্যা হয়েছে: ' + err.message + '</div>';
      })
      [fn](branch, maan, periodType, year, periodValue);
  }

  function renderJrepPivotTable() {
    const wrap = document.getElementById('jrepTableWrap');
    if (!_jrepPivotData || !_jrepPivotData.rows.length) {
      wrap.innerHTML = '<div class="no-result">কোনো তথ্য পাওয়া যায়নি</div>';
      return;
    }
    const cols = _jrepPivotData.khatColumns;
    let html = '<table class="dhajjo-table"><thead><tr><th>ক্রম</th><th>নাম</th>';
    cols.forEach(function (c) { html += '<th>' + escapeHtml(c) + '</th>'; });
    html += '<th>মোট</th></tr></thead><tbody>';
    _jrepPivotData.rows.forEach(function (row, idx) {
      html += '<tr><td data-label="ক্রম">' + toBnNumber(idx + 1) + '</td><td data-label="নাম">' + escapeHtml(row.name) + '</td>';
      cols.forEach(function (c) {
        html += '<td data-label="' + escapeHtml(c) + '">৳' + (row.values[c] || 0) + '</td>';
      });
      html += '<td data-label="মোট"><b>৳' + row.total + '</b></td></tr>';
    });
    html += '</tbody></table>';
    wrap.innerHTML = html;
  }

  function printJrepPivotReport() {
    if (!_jrepPivotData || !_jrepPivotData.rows.length) {
      showToast('অনুগ্রহ করে প্রথমে রিপোর্ট দেখুন', 'error');
      return;
    }
    document.getElementById('jrepprint-title').textContent = 'খাত-ভিত্তিক ' + (_jrepMode === 'due' ? 'বকেয়া' : 'আয়') + ' রিপোর্ট';
    document.getElementById('jrepprint-meta').textContent =
      document.getElementById('jrep-branch').value + ' | ' + document.getElementById('jrep-maan').value + ' | ' +
      document.getElementById('jrep-periodType').value + ' ' + document.getElementById('jrep-year').value;

    const cols = _jrepPivotData.khatColumns;
    let html = '<tr><td class="p-label col-serial">ক্রম</td><td class="p-label">নাম</td>';
    cols.forEach(function (c) { html += '<td class="p-label">' + escapeHtml(c) + '</td>'; });
    html += '<td class="p-label">মোট</td></tr>';
    _jrepPivotData.rows.forEach(function (row, idx) {
      html += '<tr><td class="col-serial">' + toBnNumber(idx + 1) + '</td><td>' + escapeHtml(row.name) + '</td>';
      cols.forEach(function (c) { html += '<td>৳' + (row.values[c] || 0) + '</td>'; });
      html += '<td>৳' + row.total + '</td></tr>';
    });
    document.getElementById('jrepprint-table').innerHTML = html;

    printViaWindow('jrepPrintTemplate');
  }

  function doJrepIndSearch() {
    const query = document.getElementById('jrepIndSearchInput').value.trim();
    const resultsBox = document.getElementById('jrepIndSearchResults');
    if (!query) { resultsBox.innerHTML = '<div class="no-result">নাম লিখে সার্চ করুন</div>'; return; }
    resultsBox.innerHTML = '<div class="no-result">খোঁজা হচ্ছে...</div>';

    google.script.run
      .withSuccessHandler(function (res) {
        if (res.success) {
          renderGenericSearchResults(res.data, resultsBox, selectJrepIndMember);
        } else {
          resultsBox.innerHTML = '<div class="no-result">সার্চে সমস্যা হয়েছে</div>';
        }
      })
      .withFailureHandler(function (err) { resultsBox.innerHTML = '<div class="no-result">সমস্যা হয়েছে: ' + err.message + '</div>'; })
      .searchMembersByName(query);
  }

  function selectJrepIndMember(m) {
    document.getElementById('jrepIndSearchResults').innerHTML = '';
    document.getElementById('jrepIndSearchInput').value = '';

    google.script.run
      .withSuccessHandler(function (res) {
        if (!res.success) { showToast('তথ্য লোড করতে সমস্যা হয়েছে', 'error'); return; }
        _jrepIndData = res.data;
        renderJrepIndReport();
      })
      .withFailureHandler(function (err) { showToast('সমস্যা হয়েছে: ' + err.message, 'error'); })
      .getMemberFullReport(m.id);
  }

  function renderJrepIndReport() {
    const d = _jrepIndData;
    document.getElementById('jrepIndResultWrap').style.display = 'block';
    document.getElementById('jrepInd-name').textContent = d.member.name;
    document.getElementById('jrepInd-mobile').textContent = d.member.mobile || '—';
    document.getElementById('jrepInd-branchMaan').textContent = (d.member.branch || '—') + ' / ' + (d.member.maan || '—');

    const khatBody = document.getElementById('jrepIndKhatBody');
    khatBody.innerHTML = '';
    d.khats.forEach(function (k) {
      const tr = document.createElement('tr');
      tr.innerHTML = '<td data-label="খাতের নাম">' + escapeHtml(k.khatName) + '</td><td data-label="ধার্য্য">৳' + k.dhajjo + '</td><td data-label="পরিশোধ">৳' + k.paid + '</td><td data-label="বকেয়া">৳' + k.due + '</td>';
      khatBody.appendChild(tr);
    });

    const payBody = document.getElementById('jrepIndPayHistoryBody');
    payBody.innerHTML = '';
    d.paymentHistory.forEach(function (p) {
      const tr = document.createElement('tr');
      tr.innerHTML = '<td>' + escapeHtml(p.khatName) + '</td><td>' + escapeHtml(p.month) + ' ' + escapeHtml(String(p.year)) + '</td><td>৳' + p.amount + '</td><td>' + escapeHtml(p.date) + '</td>';
      payBody.appendChild(tr);
    });
  }

  function printJrepIndReport() {
    if (!_jrepIndData) { showToast('অনুগ্রহ করে প্রথমে একজন সদস্য নির্বাচন করুন', 'error'); return; }
    const d = _jrepIndData;
    document.getElementById('jrepIndprint-name').textContent = d.member.name;
    document.getElementById('jrepIndprint-mobile').textContent = d.member.mobile || '—';
    document.getElementById('jrepIndprint-branchMaan').textContent = (d.member.branch || '—') + ' / ' + (d.member.maan || '—');

    let khatHtml = '<tr><td class="p-label">খাতের নাম</td><td class="p-label">ধার্য্য</td><td class="p-label">পরিশোধ</td><td class="p-label">বকেয়া</td></tr>';
    d.khats.forEach(function (k) {
      khatHtml += '<tr><td>' + escapeHtml(k.khatName) + '</td><td>৳' + k.dhajjo + '</td><td>৳' + k.paid + '</td><td>৳' + k.due + '</td></tr>';
    });
    document.getElementById('jrepIndprint-khatTable').innerHTML = khatHtml;

    let payHtml = '<tr><td class="p-label">খাত</td><td class="p-label">মাস/বছর</td><td class="p-label">পরিমাণ</td><td class="p-label">তারিখ</td></tr>';
    d.paymentHistory.forEach(function (p) {
      payHtml += '<tr><td>' + escapeHtml(p.khatName) + '</td><td>' + escapeHtml(p.month) + ' ' + escapeHtml(String(p.year)) + '</td><td>৳' + p.amount + '</td><td>' + escapeHtml(p.date) + '</td></tr>';
    });
    document.getElementById('jrepIndprint-payTable').innerHTML = payHtml;

    printViaWindow('jrepIndPrintTemplate');
  }

  // ==================== উপশাখা রিপোর্ট ====================
  let _urepPivotData = null;
  let _urepIndData = null;
  let _urepMode = 'income';

  function initUpashakhaReport() {
    toggleFormReportCard_('uiReportToggleBtn', 'uiReportCard', 'uiFormCard');

    document.querySelectorAll('.urep-tab-btn').forEach(function (btn) {
      btn.addEventListener('click', function () {
        document.querySelectorAll('.urep-tab-btn').forEach(function (b) { b.classList.remove('active'); });
        btn.classList.add('active');
        const tab = btn.dataset.urep;
        document.getElementById('urep-pivot-section').style.display = (tab === 'individual') ? 'none' : 'block';
        document.getElementById('urep-individual-section').style.display = (tab === 'individual') ? 'block' : 'none';
        _urepMode = (tab === 'due') ? 'due' : 'income';
      });
    });

    document.getElementById('urep-periodType').addEventListener('change', updateUrepPeriodValueField);
    bindDataToggle_('urepLoadBtn',
      function () { return hasContent_('urepTableWrap'); },
      function () { document.getElementById('urepTableWrap').innerHTML = ''; },
      loadUrepPivotReport, '🔍 রিপোর্ট দেখুন', '✖ রিপোর্ট বন্ধ করুন');
    document.getElementById('urepIndCloseBtn').addEventListener('click', function () {
      document.getElementById('urepIndResultWrap').style.display = 'none';
      document.getElementById('urepInd-upashakha').value = '';
      _urepIndData = null;
    });
    document.getElementById('urepPrintBtn').addEventListener('click', printUrepPivotReport);

    document.getElementById('urepInd-upashakha').addEventListener('change', function () {
      if (!this.value) {
        document.getElementById('urepIndResultWrap').style.display = 'none';
        return;
      }
      loadUrepIndReport(this.value);
    });
    document.getElementById('urepIndPrintBtn').addEventListener('click', printUrepIndReport);

    updateUrepPeriodValueField();
  }

  function updateUrepPeriodValueField() {
    const type = document.getElementById('urep-periodType').value;
    const wrap = document.getElementById('urep-periodValueWrap');
    const label = document.getElementById('urep-periodValueLabel');
    const select = document.getElementById('urep-periodValue');

    if (type === 'বার্ষিক') {
      wrap.style.display = 'none';
      return;
    }
    wrap.style.display = 'block';
    if (type === 'মাসিক') {
      label.textContent = 'মাস';
      select.innerHTML = ['জানুয়ারি', 'ফেব্রুয়ারি', 'মার্চ', 'এপ্রিল', 'মে', 'জুন', 'জুলাই', 'আগস্ট', 'সেপ্টেম্বর', 'অক্টোবর', 'নভেম্বর', 'ডিসেম্বর']
        .map(function (m) { return '<option value="' + m + '">' + m + '</option>'; }).join('');
    } else if (type === 'ত্রৈমাসিক') {
      label.textContent = 'কোয়ার্টার';
      select.innerHTML = '<option value="1">১ম কোয়ার্টার (জানু-মার্চ)</option><option value="2">২য় কোয়ার্টার (এপ্রি-জুন)</option><option value="3">৩য় কোয়ার্টার (জুলা-সেপ্ট)</option><option value="4">৪র্থ কোয়ার্টার (অক্টো-ডিসে)</option>';
    } else if (type === 'ষান্মাসিক') {
      label.textContent = 'অর্ধ';
      select.innerHTML = '<option value="1">১ম অর্ধ (জানু-জুন)</option><option value="2">২য় অর্ধ (জুলা-ডিসে)</option>';
    }
  }

  function loadUrepPivotReport() {
    const level = document.getElementById('urep-level').value;
    const periodType = document.getElementById('urep-periodType').value;
    const year = document.getElementById('urep-year').value;
    const periodValue = document.getElementById('urep-periodValue').value;

    if (!year) {
      showToast('অনুগ্রহ করে বছর লিখুন', 'error');
      return;
    }

    const wrap = document.getElementById('urepTableWrap');
    wrap.innerHTML = '<div class="no-result">লোড হচ্ছে...</div>';

    const fn = (_urepMode === 'due') ? 'getUpashakhaDueReport' : 'getUpashakhaIncomeReport';
    google.script.run
      .withSuccessHandler(function (res) {
        if (!res.success) {
          wrap.innerHTML = '<div class="no-result">তথ্য লোড করতে সমস্যা হয়েছে</div>';
          return;
        }
        _urepPivotData = res;
        renderUrepPivotTable();
      })
      .withFailureHandler(function (err) {
        wrap.innerHTML = '<div class="no-result">সমস্যা হয়েছে: ' + err.message + '</div>';
      })
      [fn](level, periodType, year, periodValue);
  }

  function renderUrepPivotTable() {
    const wrap = document.getElementById('urepTableWrap');
    if (!_urepPivotData || !_urepPivotData.rows.length) {
      wrap.innerHTML = '<div class="no-result">কোনো তথ্য পাওয়া যায়নি</div>';
      return;
    }
    const cols = _urepPivotData.khatColumns;
    let html = '<table class="dhajjo-table"><thead><tr><th>ক্রম</th><th>উপশাখার নাম</th>';
    cols.forEach(function (c) { html += '<th>' + escapeHtml(c) + '</th>'; });
    html += '<th>মোট</th></tr></thead><tbody>';
    _urepPivotData.rows.forEach(function (row, idx) {
      html += '<tr><td data-label="ক্রম">' + toBnNumber(idx + 1) + '</td><td data-label="নাম">' + escapeHtml(row.name) + '</td>';
      cols.forEach(function (c) {
        html += '<td data-label="' + escapeHtml(c) + '">৳' + (row.values[c] || 0) + '</td>';
      });
      html += '<td data-label="মোট"><b>৳' + row.total + '</b></td></tr>';
    });
    html += '</tbody></table>';
    wrap.innerHTML = html;
  }

  function printUrepPivotReport() {
    if (!_urepPivotData || !_urepPivotData.rows.length) {
      showToast('অনুগ্রহ করে প্রথমে রিপোর্ট দেখুন', 'error');
      return;
    }
    document.getElementById('urepprint-title').textContent = 'খাত-ভিত্তিক ' + (_urepMode === 'due' ? 'বকেয়া' : 'আয়') + ' রিপোর্ট (উপশাখা)';
    document.getElementById('urepprint-meta').textContent =
      (document.getElementById('urep-level').value || 'সকল মান') + ' | ' +
      document.getElementById('urep-periodType').value + ' ' + document.getElementById('urep-year').value;

    const cols = _urepPivotData.khatColumns;
    let html = '<tr><td class="p-label col-serial">ক্রম</td><td class="p-label">নাম</td>';
    cols.forEach(function (c) { html += '<td class="p-label">' + escapeHtml(c) + '</td>'; });
    html += '<td class="p-label">মোট</td></tr>';
    _urepPivotData.rows.forEach(function (row, idx) {
      html += '<tr><td class="col-serial">' + toBnNumber(idx + 1) + '</td><td>' + escapeHtml(row.name) + '</td>';
      cols.forEach(function (c) { html += '<td>৳' + (row.values[c] || 0) + '</td>'; });
      html += '<td>৳' + row.total + '</td></tr>';
    });
    document.getElementById('urepprint-table').innerHTML = html;

    printViaWindow('urepPrintTemplate');
  }

  function loadUrepIndReport(upashakhaId) {
    google.script.run
      .withSuccessHandler(function (res) {
        if (!res.success) { showToast('তথ্য লোড করতে সমস্যা হয়েছে', 'error'); return; }
        _urepIndData = res.data;
        renderUrepIndReport();
      })
      .withFailureHandler(function (err) { showToast('সমস্যা হয়েছে: ' + err.message, 'error'); })
      .getUpashakhaFullReport(upashakhaId);
  }

  function renderUrepIndReport() {
    const d = _urepIndData;
    document.getElementById('urepIndResultWrap').style.display = 'block';

    const khatBody = document.getElementById('urepIndKhatBody');
    khatBody.innerHTML = '';
    d.khats.forEach(function (k) {
      const tr = document.createElement('tr');
      tr.innerHTML = '<td data-label="খাতের নাম">' + escapeHtml(k.khatName) + '</td><td data-label="ধার্য্য">৳' + k.dhajjo + '</td><td data-label="পরিশোধ">৳' + k.paid + '</td><td data-label="বকেয়া">৳' + k.due + '</td>';
      khatBody.appendChild(tr);
    });

    const payBody = document.getElementById('urepIndPayHistoryBody');
    payBody.innerHTML = '';
    d.paymentHistory.forEach(function (p) {
      const tr = document.createElement('tr');
      tr.innerHTML = '<td>' + escapeHtml(p.khatName) + '</td><td>' + escapeHtml(p.month) + ' ' + escapeHtml(String(p.year)) + '</td><td>৳' + p.amount + '</td><td>' + escapeHtml(p.date) + '</td>';
      payBody.appendChild(tr);
    });
  }

  function printUrepIndReport() {
    if (!_urepIndData) { showToast('অনুগ্রহ করে প্রথমে একটি উপশাখা নির্বাচন করুন', 'error'); return; }
    const d = _urepIndData;
    document.getElementById('urepIndprint-name').textContent = d.upashakha.name;

    let khatHtml = '<tr><td class="p-label">খাতের নাম</td><td class="p-label">ধার্য্য</td><td class="p-label">পরিশোধ</td><td class="p-label">বকেয়া</td></tr>';
    d.khats.forEach(function (k) {
      khatHtml += '<tr><td>' + escapeHtml(k.khatName) + '</td><td>৳' + k.dhajjo + '</td><td>৳' + k.paid + '</td><td>৳' + k.due + '</td></tr>';
    });
    document.getElementById('urepIndprint-khatTable').innerHTML = khatHtml;

    let payHtml = '<tr><td class="p-label">খাত</td><td class="p-label">মাস/বছর</td><td class="p-label">পরিমাণ</td><td class="p-label">তারিখ</td></tr>';
    d.paymentHistory.forEach(function (p) {
      payHtml += '<tr><td>' + escapeHtml(p.khatName) + '</td><td>' + escapeHtml(p.month) + ' ' + escapeHtml(String(p.year)) + '</td><td>৳' + p.amount + '</td><td>' + escapeHtml(p.date) + '</td></tr>';
    });
    document.getElementById('urepIndprint-payTable').innerHTML = payHtml;

    printViaWindow('urepIndPrintTemplate');
  }

  // ==================== প্রকাশনা তালিকা ====================
  function initPrakashonaTalika() {
    document.getElementById('ptAddBtn').addEventListener('click', savePtBook_);
    document.getElementById('ptResetBtn').addEventListener('click', resetPtForm_);
    document.getElementById('ptPrintBtn').addEventListener('click', printPtList);
    loadPrakashonaTalikaList(renderPtList);
  }

  function resetPtForm_() {
    document.getElementById('pt-id').value = '';
    document.getElementById('pt-name').value = '';
    document.getElementById('pt-qty').value = '0';
    document.getElementById('pt-price').value = '0';
    setSaveMode_('ptAddBtn', false);
  }

  function savePtBook_() {
    const id = document.getElementById('pt-id').value;
    const isEdit = !!id;
    const name = document.getElementById('pt-name').value.trim();
    if (!name) { showToast('অনুগ্রহ করে বইয়ের নাম লিখুন', 'error'); return; }
    const data = { id: id, name: name, qty: parseNum(document.getElementById('pt-qty').value), price: parseNum(document.getElementById('pt-price').value) };
    const btn = document.getElementById('ptAddBtn');
    btn.disabled = true;
    const runner = google.script.run
      .withSuccessHandler(function (res) {
        btn.disabled = false;
        if (res.success) {
          showToast(res.message, 'success');
          resetPtForm_();
          if (isEdit) setFormCardOpen_('ptFormCard', 'ptFormToggleBtn', false, false);
          refreshTalika_();
        } else { showToast('সমস্যা হয়েছে: ' + res.error, 'error'); }
      })
      .withFailureHandler(function (err) { btn.disabled = false; showToast('সমস্যা হয়েছে: ' + err.message, 'error'); });
    if (isEdit) runner.updatePrakashonaBook(data); else runner.addPrakashonaBook(data);
  }

  function renderPtList() {
    const box = document.getElementById('ptList');
    const countEl = document.getElementById('ptCount');
    if (!box) return;
    if (!_prakashonaTalikaList.length) { box.innerHTML = '<div class="no-result">কোনো বই নেই</div>'; countEl.textContent = ''; return; }
    countEl.textContent = '(মোট ' + toBnNumber(_prakashonaTalikaList.length) + 'টি)';
    let html = '<table class="dhajjo-table"><thead><tr><th>ক্রম</th><th>প্রকাশনা/বইয়ের নাম</th><th>সংখ্যা</th><th>এককমূল্য</th><th>মোট</th><th>অ্যাকশন</th></tr></thead><tbody>';
    _prakashonaTalikaList.forEach(function (b, idx) {
      html += '<tr><td>' + toBnNumber(idx + 1) + '</td><td class="col-wrap">' + escapeHtml(b.name) + '</td><td>' + toBnNumber(b.qty) + '</td><td>৳' + b.price + '</td><td>৳' + b.total + '</td>' +
        '<td>' + actionIcons_(idx, ['edit', 'delete']) + '</td></tr>';
    });
    box.innerHTML = html + '</tbody></table>';
    bindRowActions_(box, _prakashonaTalikaList, { edit: editPtBook_, delete: deletePtBook_ });
  }

  function editPtBook_(b) {
    document.getElementById('pt-id').value = b.id;
    document.getElementById('pt-name').value = b.name || '';
    document.getElementById('pt-qty').value = b.qty;
    document.getElementById('pt-price').value = b.price;
    setSaveMode_('ptAddBtn', true);
    setFormCardOpen_('ptFormCard', 'ptFormToggleBtn', true, true);
  }

  function deletePtBook_(b) {
    if (!confirm('আপনি কি নিশ্চিত "' + b.name + '" বইটি তালিকা থেকে মুছে ফেলতে চান?')) return;
    google.script.run
      .withSuccessHandler(function (res) {
        if (res.success) {
          showToast(res.message, 'success');
          if (document.getElementById('pt-id').value === String(b.id)) resetPtForm_();
          refreshTalika_();
        } else { showToast('সমস্যা হয়েছে: ' + res.error, 'error'); }
      })
      .withFailureHandler(function (err) { showToast('সমস্যা হয়েছে: ' + err.message, 'error'); })
      .deletePrakashonaBook(b.id);
  }

  function printPtList() {
    if (!_prakashonaTalikaList.length) { showToast('প্রিন্ট করার মতো কোনো বই নেই', 'error'); return; }
    let grand = 0;
    const rows = _prakashonaTalikaList.map(function (b, i) {
      grand += b.total || 0;
      return [toBnNumber(i + 1), b.name, toBnNumber(b.qty), '৳' + b.price, '৳' + b.total];
    });
    printOfficialList_('প্রকাশনা তালিকা', 'মোট বই: ' + toBnNumber(_prakashonaTalikaList.length) + 'টি',
      ['ক্রম', 'প্রকাশনা/বইয়ের নাম', 'সংখ্যা', 'এককমূল্য', 'মোট'], rows, 'সর্বমোট মূল্য: ৳' + grand);
  }

  // ==================== কর্মপরিষদ ====================
  let _kpRows = [];

  let _kpSaved = [];

  function kpBlank_() { return { memberId: '', name: '', mobile: '', departments: '' }; }
  function kpClone_(r) { return { memberId: r.memberId, name: r.name, mobile: r.mobile, departments: r.departments }; }

  function initKormoParishad() {
    loadKpList_();

    document.getElementById('kpAddRowBtn').addEventListener('click', function () {
      _kpRows.push(kpBlank_());
      renderKpTable();
    });
    document.getElementById('kpSaveBtn').addEventListener('click', function () {
      const validRows = _kpRows.filter(function (r) { return r.name; });
      if (!validRows.length) { showToast('অনুগ্রহ করে অন্তত একজনের তথ্য দিন', 'error'); return; }
      google.script.run
        .withSuccessHandler(function (res) {
          if (res.success) {
            showToast(res.message, 'success');
            _kpSaved = validRows.map(kpClone_);
            renderKpView_();
            setFormCardOpen_('kpFormCard', 'kpFormToggleBtn', false, false);
          } else {
            showToast('সমস্যা হয়েছে: ' + res.error, 'error');
          }
        })
        .withFailureHandler(function (err) { showToast('সমস্যা হয়েছে: ' + err.message, 'error'); })
        .saveKormoParishad(validRows);
    });
    document.getElementById('kpResetBtn').addEventListener('click', function () {
      _kpRows = [kpBlank_()];
      renderKpTable();
    });
    document.getElementById('kpPrintBtn').addEventListener('click', function () {
      printKpRows_(_kpRows);
    });

    // ---- তালিকার এডিট / ডিলেট / প্রিন্ট ----
    document.getElementById('kpListEditBtn').addEventListener('click', function () {
      _kpRows = _kpSaved.length ? _kpSaved.map(kpClone_) : [kpBlank_()];
      renderKpTable();
      setFormCardOpen_('kpFormCard', 'kpFormToggleBtn', true, true);
    });
    document.getElementById('kpListDeleteBtn').addEventListener('click', function () {
      if (!confirm('আপনি কি নিশ্চিত "কর্মপরিষদ"-এর পুরো তালিকা মুছে ফেলতে চান? এটি আর ফিরিয়ে আনা যাবে না।')) return;
      const btn = this;
      btn.disabled = true;
      google.script.run
        .withSuccessHandler(function (res) {
          btn.disabled = false;
          if (res.success) {
            showToast(res.message, 'success');
            _kpSaved = [];
            _kpRows = [kpBlank_()];
            renderKpTable();
            renderKpView_();
            setFormCardOpen_('kpFormCard', 'kpFormToggleBtn', false, false);
          } else {
            showToast('মুছতে সমস্যা হয়েছে: ' + res.error, 'error');
          }
        })
        .withFailureHandler(function (err) {
          btn.disabled = false;
          showToast('মুছতে সমস্যা হয়েছে: ' + err.message, 'error');
        })
        .deleteKormoParishad();
    });
    document.getElementById('kpListPrintBtn').addEventListener('click', function () {
      printKpRows_(_kpSaved);
    });
  }

  function loadKpList_() {
    google.script.run
      .withSuccessHandler(function (res) {
        _kpSaved = res.success && res.data && res.data.length ? res.data.map(kpClone_) : [];
        _kpRows = _kpSaved.length ? _kpSaved.map(kpClone_) : [kpBlank_()];
        renderKpTable();
        renderKpView_();
      })
      .withFailureHandler(function (err) {
        _kpRows = [kpBlank_()];
        renderKpTable();
        document.getElementById('kpViewWrap').innerHTML = '<div class="no-result">তালিকা লোড করতে সমস্যা হয়েছে: ' + escapeHtml(err.message) + '</div>';
      })
      .getKormoParishad();
  }

  function renderKpView_() {
    const wrap = document.getElementById('kpViewWrap');
    if (!_kpSaved.length) {
      wrap.innerHTML = '<div class="no-result">এখনো কোনো তথ্য দেওয়া হয়নি</div>';
      return;
    }
    let html = '<div class="list-scroll"><table class="dhajjo-table"><thead><tr><th>ক্রম</th><th>নাম</th><th>মোবাইল</th><th>বিভাগ সমূহ</th></tr></thead><tbody>';
    _kpSaved.forEach(function (r, idx) {
      html += '<tr><td>' + toBnNumber(idx + 1) + '</td><td>' + escapeHtml(r.name) + '</td><td>' + escapeHtml(r.mobile || '—') + '</td>' + '<td>' + escapeHtml(r.departments || '—') + '</td>' + '</tr>';
    });
    wrap.innerHTML = html + '</tbody></table></div>';
  }

  function printKpRows_(rows) {
    const valid = rows.filter(function (r) { return r.name; });
    if (!valid.length) { showToast('প্রিন্ট করার মতো কোনো তথ্য নেই', 'error'); return; }
    const table = document.getElementById('kpprint-table');
    let html = '<tr><td class="p-label col-serial">ক্রম</td><td class="p-label">নাম</td><td class="p-label">মোবাইল</td><td class="p-label">বিভাগ সমূহ</td></tr>';
    valid.forEach(function (r, idx) {
      html += '<tr><td class="col-serial">' + toBnNumber(idx + 1) + '</td><td>' + escapeHtml(r.name) + '</td><td>' + escapeHtml(r.mobile || '—') + '</td>' + '<td>' + escapeHtml(r.departments || '—') + '</td>' + '</tr>';
    });
    table.innerHTML = html;
    printViaWindow('kpPrintTemplate');
  }

  function renderKpTable() {
    const body = document.getElementById('kpBody');
    body.innerHTML = '';
    _kpRows.forEach(function (row, idx) {
      const tr = document.createElement('tr');

      const nameTd = buildOfficerSelectCell(row, function (id, o) {
        _kpRows[idx].memberId = id;
        _kpRows[idx].name = o ? o.name : '';
        _kpRows[idx].mobile = o ? o.mobile : '';
        renderKpTable();
      });
      tr.appendChild(nameTd);

      const mobileTd = document.createElement('td');
      mobileTd.setAttribute('data-label', 'মোবাইল');
      mobileTd.textContent = row.mobile || '—';
      tr.appendChild(mobileTd);

      const deptTd = document.createElement('td');
      deptTd.setAttribute('data-label', 'বিভাগ সমূহ');
      const deptInput = document.createElement('input');
      deptInput.type = 'text';
      deptInput.placeholder = 'বিভাগ সমূহ লিখুন';
      deptInput.value = row.departments || '';
      deptInput.addEventListener('input', function () { _kpRows[idx].departments = this.value; });
      deptTd.appendChild(deptInput);
      tr.appendChild(deptTd);

      const actionTd = document.createElement('td');
      actionTd.setAttribute('data-label', '');
      const removeBtn = document.createElement('button');
      removeBtn.type = 'button';
      removeBtn.className = 'btn btn-danger btn-sm';
      removeBtn.textContent = '✕';
      removeBtn.addEventListener('click', function () {
        _kpRows.splice(idx, 1);
        if (!_kpRows.length) _kpRows.push({ memberId: '', name: '', mobile: '', departments: '' });
        renderKpTable();
      });
      actionTd.appendChild(removeBtn);
      tr.appendChild(actionTd);

      body.appendChild(tr);
    });
  }

  // ==================== শুরা সদস্য ====================
  let _ssRows = [];

  let _ssSaved = [];

  function ssBlank_() { return { memberId: '', name: '', mobile: '' }; }
  function ssClone_(r) { return { memberId: r.memberId, name: r.name, mobile: r.mobile }; }

  function initShuraSodossho() {
    loadSsList_();

    document.getElementById('ssAddRowBtn').addEventListener('click', function () {
      _ssRows.push(ssBlank_());
      renderSsTable();
    });
    document.getElementById('ssSaveBtn').addEventListener('click', function () {
      const validRows = _ssRows.filter(function (r) { return r.name; });
      if (!validRows.length) { showToast('অনুগ্রহ করে অন্তত একজনের তথ্য দিন', 'error'); return; }
      google.script.run
        .withSuccessHandler(function (res) {
          if (res.success) {
            showToast(res.message, 'success');
            _ssSaved = validRows.map(ssClone_);
            renderSsView_();
            setFormCardOpen_('ssFormCard', 'ssFormToggleBtn', false, false);
          } else {
            showToast('সমস্যা হয়েছে: ' + res.error, 'error');
          }
        })
        .withFailureHandler(function (err) { showToast('সমস্যা হয়েছে: ' + err.message, 'error'); })
        .saveShuraSodossho(validRows);
    });
    document.getElementById('ssResetBtn').addEventListener('click', function () {
      _ssRows = [ssBlank_()];
      renderSsTable();
    });
    document.getElementById('ssPrintBtn').addEventListener('click', function () {
      printSsRows_(_ssRows);
    });

    // ---- তালিকার এডিট / ডিলেট / প্রিন্ট ----
    document.getElementById('ssListEditBtn').addEventListener('click', function () {
      _ssRows = _ssSaved.length ? _ssSaved.map(ssClone_) : [ssBlank_()];
      renderSsTable();
      setFormCardOpen_('ssFormCard', 'ssFormToggleBtn', true, true);
    });
    document.getElementById('ssListDeleteBtn').addEventListener('click', function () {
      if (!confirm('আপনি কি নিশ্চিত "শুরা সদস্য"-এর পুরো তালিকা মুছে ফেলতে চান? এটি আর ফিরিয়ে আনা যাবে না।')) return;
      const btn = this;
      btn.disabled = true;
      google.script.run
        .withSuccessHandler(function (res) {
          btn.disabled = false;
          if (res.success) {
            showToast(res.message, 'success');
            _ssSaved = [];
            _ssRows = [ssBlank_()];
            renderSsTable();
            renderSsView_();
            setFormCardOpen_('ssFormCard', 'ssFormToggleBtn', false, false);
          } else {
            showToast('মুছতে সমস্যা হয়েছে: ' + res.error, 'error');
          }
        })
        .withFailureHandler(function (err) {
          btn.disabled = false;
          showToast('মুছতে সমস্যা হয়েছে: ' + err.message, 'error');
        })
        .deleteShuraSodossho();
    });
    document.getElementById('ssListPrintBtn').addEventListener('click', function () {
      printSsRows_(_ssSaved);
    });
  }

  function loadSsList_() {
    google.script.run
      .withSuccessHandler(function (res) {
        _ssSaved = res.success && res.data && res.data.length ? res.data.map(ssClone_) : [];
        _ssRows = _ssSaved.length ? _ssSaved.map(ssClone_) : [ssBlank_()];
        renderSsTable();
        renderSsView_();
      })
      .withFailureHandler(function (err) {
        _ssRows = [ssBlank_()];
        renderSsTable();
        document.getElementById('ssViewWrap').innerHTML = '<div class="no-result">তালিকা লোড করতে সমস্যা হয়েছে: ' + escapeHtml(err.message) + '</div>';
      })
      .getShuraSodossho();
  }

  function renderSsView_() {
    const wrap = document.getElementById('ssViewWrap');
    if (!_ssSaved.length) {
      wrap.innerHTML = '<div class="no-result">এখনো কোনো তথ্য দেওয়া হয়নি</div>';
      return;
    }
    let html = '<div class="list-scroll"><table class="dhajjo-table"><thead><tr><th>ক্রম</th><th>নাম</th><th>মোবাইল</th></tr></thead><tbody>';
    _ssSaved.forEach(function (r, idx) {
      html += '<tr><td>' + toBnNumber(idx + 1) + '</td><td>' + escapeHtml(r.name) + '</td><td>' + escapeHtml(r.mobile || '—') + '</td>' + '</tr>';
    });
    wrap.innerHTML = html + '</tbody></table></div>';
  }

  function printSsRows_(rows) {
    const valid = rows.filter(function (r) { return r.name; });
    if (!valid.length) { showToast('প্রিন্ট করার মতো কোনো তথ্য নেই', 'error'); return; }
    const table = document.getElementById('ssprint-table');
    let html = '<tr><td class="p-label col-serial">ক্রম</td><td class="p-label">নাম</td><td class="p-label">মোবাইল</td></tr>';
    valid.forEach(function (r, idx) {
      html += '<tr><td class="col-serial">' + toBnNumber(idx + 1) + '</td><td>' + escapeHtml(r.name) + '</td><td>' + escapeHtml(r.mobile || '—') + '</td>' + '</tr>';
    });
    table.innerHTML = html;
    printViaWindow('ssPrintTemplate');
  }

  function renderSsTable() {
    const body = document.getElementById('ssBody');
    body.innerHTML = '';
    _ssRows.forEach(function (row, idx) {
      const tr = document.createElement('tr');

      const nameTd = buildOfficerSelectCell(row, function (id, o) {
        _ssRows[idx].memberId = id;
        _ssRows[idx].name = o ? o.name : '';
        _ssRows[idx].mobile = o ? o.mobile : '';
        renderSsTable();
      });
      tr.appendChild(nameTd);

      const mobileTd = document.createElement('td');
      mobileTd.setAttribute('data-label', 'মোবাইল');
      mobileTd.textContent = row.mobile || '—';
      tr.appendChild(mobileTd);

      const actionTd = document.createElement('td');
      actionTd.setAttribute('data-label', '');
      const removeBtn = document.createElement('button');
      removeBtn.type = 'button';
      removeBtn.className = 'btn btn-danger btn-sm';
      removeBtn.textContent = '✕';
      removeBtn.addEventListener('click', function () {
        _ssRows.splice(idx, 1);
        if (!_ssRows.length) _ssRows.push({ memberId: '', name: '', mobile: '' });
        renderSsTable();
      });
      actionTd.appendChild(removeBtn);
      tr.appendChild(actionTd);

      body.appendChild(tr);
    });
  }

  // ==================== মূল শাখার অঞ্চল তথ্য ====================
  let _mainZoneRows = [];

  function collectBranchFormData_() {
    return {
      name: document.getElementById('branch-name').value,
      level: document.getElementById('branch-level').value,
      address: document.getElementById('branch-address').value,
      phone: document.getElementById('branch-phone').value,
      email: document.getElementById('branch-email').value,
      logoUrl: window._currentLogoUrl || '',
      symbolUrl: window._currentSymbolUrl || '',
      zones: (_mainZoneRows || []).filter(function (z) { return z.name; })   // পুরনো অঞ্চল ডাটা যেন মুছে না যায়
    };
  }

  // ==================== স্থানান্তরিত সদস্যদের তালিকা (পুনরায় সংযুক্তি) ====================
  let _transferredAll = [];

  function initTransferredList() {
    document.getElementById('transferredSearchInput').addEventListener('input', renderTransferredList);
  }

  function loadTransferredList() {
    const box = document.getElementById('transferredListBody');
    box.innerHTML = '<div class="no-result">লোড হচ্ছে...</div>';
    google.script.run
      .withSuccessHandler(function (res) {
        _transferredAll = (res.success && res.data) ? res.data : [];
        renderTransferredList();
      })
      .withFailureHandler(function () { box.innerHTML = '<div class="no-result">লোড করতে সমস্যা হয়েছে</div>'; })
      .getAllTransferredMembers();
  }

  function renderTransferredList() {
    const box = document.getElementById('transferredListBody');
    const countEl = document.getElementById('transferredListCount');
    if (!_transferredAll.length) {
      box.innerHTML = '<div class="no-result">কোনো স্থানান্তরিত সদস্য নেই</div>';
      countEl.textContent = '';
      return;
    }
    const q = (document.getElementById('transferredSearchInput').value || '').trim().toLowerCase();
    const shown = _transferredAll.filter(function (t) {
      if (!q) return true;
      return [t.memberName, t.fromBranch, t.toBranch, t.mobile].some(function (v) {
        return String(v || '').toLowerCase().indexOf(q) !== -1;
      });
    });
    countEl.textContent = q
      ? '(' + toBnNumber(shown.length) + ' জন / মোট ' + toBnNumber(_transferredAll.length) + ' জন)'
      : '(মোট ' + toBnNumber(_transferredAll.length) + ' জন)';
    if (!shown.length) {
      box.innerHTML = '<div class="no-result">কোনো সদস্য পাওয়া যায়নি</div>';
      return;
    }
    let html = '<div class="list-scroll compact"><table class="dhajjo-table"><thead><tr><th>ক্রম</th><th>নাম</th><th>পূর্বের শাখা</th><th>নতুন শাখা</th><th>তারিখ</th><th></th></tr></thead><tbody>';
    shown.forEach(function (t, idx) {
      html += '<tr><td>' + toBnNumber(idx + 1) + '</td><td>' + escapeHtml(t.memberName) + '</td><td>' + escapeHtml(t.fromBranch || '—') + '</td><td>' + escapeHtml(t.toBranch || '—') + '</td><td>' + escapeHtml(t.transferDate || '—') + '</td>' +
        '<td><button type="button" class="btn btn-outline btn-sm" data-tid="' + escapeHtml(String(t.id)) + '">↩️ ফিরিয়ে আনুন</button></td></tr>';
    });
    box.innerHTML = html + '</tbody></table></div>';
    box.querySelectorAll('button[data-tid]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const t = _transferredAll.filter(function (x) { return String(x.id) === btn.getAttribute('data-tid'); })[0];
        if (!t) return;
        if (!confirm('আপনি কি নিশ্চিত "' + t.memberName + '" কে জনশক্তি তালিকায় পুনরায় সংযুক্ত করতে চান?')) return;
        google.script.run
          .withSuccessHandler(function (res2) {
            if (res2.success) {
              showToast(res2.message, 'success');
              loadTransferredList();
            } else {
              showToast('সমস্যা হয়েছে: ' + res2.error, 'error');
            }
          })
          .withFailureHandler(function (err) { showToast('সমস্যা হয়েছে: ' + err.message, 'error'); })
          .restoreSthanantorMember(t.id);
      });
    });
  }

  // ==================== সদস্য তালিকা প্রিন্ট ====================
  let _mlpData = [];

  function initMemberListPrint() {
    document.getElementById('memberListPrintToggleBtn').addEventListener('click', function () {
      const card = document.getElementById('memberListPrintCard');
      const willOpen = (card.style.display === 'none' || !card.style.display);
      card.style.display = willOpen ? 'block' : 'none';
      // প্রিন্ট অংশ খুললে "সকল সদস্য তালিকা" লুকাবে, বন্ধ করলে আবার দেখাবে
      document.getElementById('memberListCard').style.display = willOpen ? 'none' : 'block';
    });
    document.getElementById('mlpLoadBtn').addEventListener('click', loadMlpList);
    document.getElementById('mlpPrintBtn').addEventListener('click', printMlpList);
  }

  // ==================== সদস্য তালিকার ওপরের প্রিন্ট বাটন (পপআপে শাখা + মান, সব কলামসহ) ====================
  function initMemberAllPrint_() {
    const $ = function (id) { return document.getElementById(id); };
    const modal = $('memberAllPrintModal');
    const close = function () { modal.style.display = 'none'; };

    $('memberAllPrintBtn').addEventListener('click', function () { modal.style.display = 'flex'; });
    $('mapCancelBtn').addEventListener('click', close);
    modal.addEventListener('click', function (e) { if (e.target === modal) close(); });

    $('mapPrintBtn').addEventListener('click', function () {
      const branch = $('map-branch').value;
      const maan = $('map-maan').value;
      if (!branch || !maan) { showToast('অনুগ্রহ করে শাখা ও মান নির্বাচন করুন', 'error'); return; }
      const btn = $('mapPrintBtn');
      btn.disabled = true;
      google.script.run
        .withSuccessHandler(function (res) {
          btn.disabled = false;
          if (!res.success) { showToast('তথ্য লোড করতে সমস্যা হয়েছে', 'error'); return; }
          const list = (res.data || []).filter(function (m) { return m.branch === branch && m.maan === maan; });
          if (!list.length) { showToast('এই শাখা ও মানে কোনো সদস্য পাওয়া যায়নি', 'error'); return; }
          close();
          printMemberAll_(list, branch, maan);
        })
        .withFailureHandler(function (err) { btn.disabled = false; showToast('সমস্যা হয়েছে: ' + err.message, 'error'); })
        .getAllMembers();
    });
  }

  function printMemberAll_(list, branch, maan) {
    document.getElementById('mlprint-orgName').textContent = document.getElementById('headerBranchName').textContent;
    const subParts = [_mainBranchLevel, (_branchViewData && _branchViewData.address) || ''].filter(Boolean);
    const subEl = document.getElementById('mlprint-sub');
    subEl.textContent = subParts.join(' | ');
    subEl.style.display = subParts.length ? 'block' : 'none';
    document.getElementById('mlprint-meta').textContent = 'শাখা: ' + branch + '   |   মান: ' + maan;
    document.getElementById('mlprint-date').textContent = 'তারিখ: ' + new Date().toLocaleDateString('bn-BD', { year: 'numeric', month: 'long', day: 'numeric' });

    // সব কলাম: ক্রম, নাম, মোবাইল, শাখা, মান, অঞ্চল, সদস্য হওয়ার তারিখ, পেশা, ঠিকানা
    let rows = '<thead><tr><th class="col-serial">ক্রম</th><th>নাম</th><th>মোবাইল নং</th><th>শাখা</th><th>মান</th><th>অঞ্চলের নাম</th><th>সদস্য হওয়ার তারিখ</th><th>পেশা</th><th>ঠিকানা</th></tr></thead><tbody>';
    list.forEach(function (m, idx) {
      rows += '<tr><td class="col-serial">' + toBnNumber(idx + 1) + '</td><td>' + escapeHtml(m.name) + '</td><td>' + escapeHtml(m.mobile || '—')
        + '</td><td>' + escapeHtml(m.branch || '—') + '</td><td>' + escapeHtml(m.maan || '—') + '</td><td>' + escapeHtml(m.zone || '—')
        + '</td><td>' + escapeHtml(m.joinDate || '—') + '</td><td>' + escapeHtml(m.profession || '—') + '</td><td>' + escapeHtml(m.address || '—') + '</td></tr>';
    });
    const table = document.getElementById('mlprint-table');
    table.innerHTML = rows + '</tbody>';
    table.style.fontSize = '11px';
    document.getElementById('mlprint-total').textContent = 'মোট সদস্য: ' + toBnNumber(list.length) + ' জন';
    printViaWindow('memberListPrintTemplate');
    table.style.fontSize = ''; // টেমপ্লেট অন্য প্রিন্টে আগের মতো থাকবে
  }

  function loadMlpList() {
    const branch = document.getElementById('mlp-branch').value;
    const maan = document.getElementById('mlp-maan').value;
    if (!branch || !maan) { showToast('অনুগ্রহ করে শাখা ও মান নির্বাচন করুন', 'error'); return; }

    const wrap = document.getElementById('mlpListWrap');
    wrap.innerHTML = '<div class="no-result">লোড হচ্ছে...</div>';

    google.script.run
      .withSuccessHandler(function (res) {
        if (!res.success) { wrap.innerHTML = '<div class="no-result">তথ্য লোড করতে সমস্যা হয়েছে</div>'; return; }
        _mlpData = res.data.filter(function (m) { return m.branch === branch && m.maan === maan; });
        renderMlpList();
      })
      .withFailureHandler(function (err) { wrap.innerHTML = '<div class="no-result">সমস্যা হয়েছে: ' + err.message + '</div>'; })
      .getAllMembers();
  }

  function renderMlpList() {
    const wrap = document.getElementById('mlpListWrap');
    if (!_mlpData.length) { wrap.innerHTML = '<div class="no-result">কোনো সদস্য পাওয়া যায়নি</div>'; return; }
    let html = '<div class="list-scroll compact"><table class="dhajjo-table"><thead><tr><th>ক্রম</th><th>নাম</th><th>মোবাইল নং</th><th>অঞ্চলের নাম</th></tr></thead><tbody>';
    _mlpData.forEach(function (m, idx) {
      html += '<tr><td data-label="ক্রম">' + toBnNumber(idx + 1) + '</td><td data-label="নাম">' + escapeHtml(m.name) + '</td><td data-label="মোবাইল">' + escapeHtml(m.mobile || '—') + '</td><td data-label="অঞ্চল">' + escapeHtml(m.zone || '—') + '</td></tr>';
    });
    html += '</tbody></table></div>';
    wrap.innerHTML = html;
  }

  function printMlpList() {
    if (!_mlpData.length) { showToast('অনুগ্রহ করে প্রথমে তালিকা দেখুন', 'error'); return; }
    document.getElementById('mlprint-orgName').textContent = document.getElementById('headerBranchName').textContent;
    const subParts = [_mainBranchLevel, (_branchViewData && _branchViewData.address) || ''].filter(Boolean);
    const subEl = document.getElementById('mlprint-sub');
    subEl.textContent = subParts.join(' | ');
    subEl.style.display = subParts.length ? 'block' : 'none';
    document.getElementById('mlprint-meta').textContent = 'শাখা: ' + document.getElementById('mlp-branch').value + '   |   মান: ' + document.getElementById('mlp-maan').value;
    document.getElementById('mlprint-date').textContent = 'তারিখ: ' + new Date().toLocaleDateString('bn-BD', { year: 'numeric', month: 'long', day: 'numeric' });

    let rows = '<thead><tr><th class="col-serial">ক্রম</th><th>নাম</th><th>মোবাইল নং</th><th>অঞ্চলের নাম</th></tr></thead><tbody>';
    _mlpData.forEach(function (m, idx) {
      rows += '<tr><td class="col-serial">' + toBnNumber(idx + 1) + '</td><td>' + escapeHtml(m.name) + '</td><td>' + escapeHtml(m.mobile || '—') + '</td><td>' + escapeHtml(m.zone || '—') + '</td></tr>';
    });
    document.getElementById('mlprint-table').innerHTML = rows + '</tbody>';
    document.getElementById('mlprint-total').textContent = 'মোট সদস্য: ' + toBnNumber(_mlpData.length) + ' জন';
    printViaWindow('memberListPrintTemplate');
  }
