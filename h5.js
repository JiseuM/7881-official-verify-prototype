/* h5.js — H5 端：状态 / 渲染 / 交互（原型）
 * 结构与 PC 端 app.js 一致：单页锚点目录（各级 Tab 均为定位目录，不做切换面板）
 *   固定顶栏之下，页签自上而下逐级吸顶（偏移 = 上级吸顶高度之和）：
 *     1. 一级 Tab（#pageTabs）：官方验号 / 商品截图 / 商品信息 / 交流群 / 相似账号 -> [data-top-block]
 *     2. 二级 Tab（#attrTabs，在 #attrSticky 内）：成长型资产 / 时装 / 武器皮肤 / 载具 / 战备 -> [data-attr-block]
 *     3. 二级tab（.sub-tabs，位于一级标题下方）：神装 / 特效枪 ... -> [data-sub-block]
 *     4. 三级tab（.l3-tabs，位于二级标题下方）：角色神装 / 载具神装 ... -> [data-l3-block]（三级标题）
 *   吸顶时仅最下一层带阴影，其余层只保留淡灰分割线（一级与二级之间不留线）。
 * 滚动时按区块位置自动切换各级 Tab 高亮（scrollspy）。
 */
(function () {
  'use strict';

  var TOPBAR = 44; /* 固定顶栏高度，与 h5.css 的 --h-topbar 保持一致 */

  function svg(paths, attrs) {
    return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"' + (attrs || '') + '>' + paths + '</svg>';
  }

  var ICON_X = svg('<path d="M18 6 6 18"/><path d="m6 6 12 12"/>');
  var ICON_INBOX = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M22 12h-6l-2 3h-4l-2-3H2"/><path d="M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z"/></svg>';
  var ICON_CHEV = svg('<path d="m6 9 6 6 6-6"/>');
  var ICON_CHEV_R = svg('<path d="m9 6 6 6-6 6"/>');
  var ICON_BACK = svg('<circle cx="12" cy="12" r="10"/><path d="m14 7-5 5 5 5"/>');
  var ICON_HISTORY = svg('<path d="M3 12a9 9 0 1 0 3-6.7"/><path d="M3 3v5h5"/><path d="M12 7v5l3 2"/>');
  var ICON_APPLE = svg('<path d="M15 7c-1.5-1-3.6-1-5.1 0-2 1.3-2.6 4.3-1.3 7 .9 1.9 2.3 3.2 3.8 3 .4-.1.8-.1 1.2 0 1.5.2 2.9-1.1 3.8-3 1.3-2.7.6-5.7-1.4-7z"/><path d="M12 7V5.5c0-1.1.7-2.1 1.8-2.4"/>');
  var ICON_CHECK = svg('<circle cx="12" cy="12" r="10"/><path d="m9 12 2 2 4-4"/>');
  var ICON_SHIELD = svg('<path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/><path d="m9 12 2 2 4-4"/>');
  var ICON_FLAME = '<svg viewBox="0 0 24 24" fill="currentColor" stroke="none" aria-hidden="true"><path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z"/></svg>';
  var ICON_STAR = svg('<path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/>');
  var ICON_PRICE = svg('<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/><path d="m9 6 3 4 3-4"/><path d="M12 10v5"/><path d="M9.5 12.5h5"/>');
  var ICON_MEGA = svg('<path d="m3 11 18-6v14L3 13z"/><path d="M11.6 16.8a3 3 0 1 1-5.8-1.6"/>');
  var ICON_BUNNY = svg('<ellipse cx="9" cy="6.5" rx="2" ry="4" transform="rotate(-15 9 6.5)"/><ellipse cx="15" cy="6.5" rx="2" ry="4" transform="rotate(15 15 6.5)"/><circle cx="12" cy="15" r="5"/><path d="M10.5 15h.01M13.5 15h.01"/>');
  var ICON_ALERT = svg('<circle cx="12" cy="12" r="10"/><path d="M12 8v4"/><path d="M12 16h.01"/>');

  var state = {
    loading: true,
    error: '',
    topTab: 'verify',   // 一级 Tab：verify | shots | info | group | similar
    attrIndex: 0,       // 二级 Tab：验号分类下标
    subKey: '',         // 二级tab：当前定位到的二级标题区块 key（sectionId/optionId）
    l3Key: '',          // 三级 tab：当前定位到的三级标题分组 key（sectionId/optionId/groupId）
    modalItem: null
  };
  var data = null;
  var itemMap = {};
  var lastFocused = null;
  var spyRaf = 0;
  var toastEl = null;
  var toastTimer = 0;

  function esc(value) {
    return String(value == null ? '' : value).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function queryAll(selector) {
    return Array.prototype.slice.call(document.querySelectorAll(selector));
  }

  /* ---------- 固定顶栏 / 底部操作栏 ---------- */
  function renderTopbar() {
    var host = document.getElementById('topbar');
    if (!data) { host.innerHTML = ''; return; }
    var t = data.topbar;
    host.innerHTML =
      '<button type="button" class="tb-btn" data-toast="返回上一页（原型演示）" aria-label="返回">' + ICON_BACK + '</button>' +
      '<div class="tb-live"><span class="tb-avas"><img src="assets/avatar.png" alt="" draggable="false" /><i></i></span><b>' + esc(t.viewers) + '</b><i class="tb-sep">|</i><b>' + esc(t.buyer) + '</b></div>' +
      '<button type="button" class="tb-btn" data-toast="浏览足迹（原型演示）" aria-label="浏览足迹">' + ICON_HISTORY + '</button>';
  }

  function renderBuybar() {
    var host = document.getElementById('buybar');
    if (!data) { host.innerHTML = ''; return; }
    host.innerHTML =
      '<button type="button" class="bb-act" data-toast="已收藏该账号（原型演示）">' + ICON_STAR + '<span>收藏</span></button>' +
      '<button type="button" class="bb-act" data-toast="已向卖家发起议价（原型演示）">' + ICON_PRICE + '<span>议价</span></button>' +
      '<button type="button" class="bb-consult" data-toast="已打开与卖家的会话（原型演示）">咨询</button>' +
      '<button type="button" class="bb-buy" data-toast="已进入下单页（原型演示）">立即购买</button>';
  }

  /* ---------- 价格卡 / 账号优势 / 卖家说 ---------- */
  function renderHeaderCards() {
    var host = document.getElementById('headerCards');
    if (!data) { host.innerHTML = ''; return; }
    var p = data.product, a = data.advantages, s = data.seller;

    var attrs = p.attrs.map(function (it) {
      return '<span class="attr">' + (it.icon === 'apple' ? ICON_APPLE : ICON_CHECK) + esc(it.text) + '</span>';
    }).join('');
    var services = p.services.map(function (t) { return '<span class="svc-tag">' + esc(t) + '</span>'; }).join('');
    var pills = a.tags.map(function (t) { return '<span class="adv-pill">' + esc(t) + '</span>'; }).join('');

    host.innerHTML =
      '<section class="m-card price-card" aria-label="商品信息">' +
        '<div class="price-row"><div class="price"><span class="yen">¥</span>' + esc(p.price) + '</div><span class="want">' + esc(p.want) + '</span></div>' +
        '<div class="title-row">' +
          '<span class="value-tag">' + esc(p.valueTag) + '</span>' +
          '<p class="g-title" id="goodsTitle">' + esc(p.title) + '</p>' +
          '<button type="button" class="title-more" data-toggle-title aria-label="展开商品标题" aria-expanded="false">' + ICON_CHEV + '</button>' +
        '</div>' +
        '<div class="attr-row">' + attrs + '</div>' +
        '<div class="svc-row">' + services + '<span class="svc-blaze">' + ICON_FLAME + esc(p.blaze) + '</span></div>' +
        '<button type="button" class="baobar" data-toast="找回包赔说明（原型演示）">' +
          '<span class="bb-shield">' + ICON_SHIELD + '</span><b>' + esc(p.baobar.title) + '</b>' +
          '<span class="bb-text">' + esc(p.baobar.text) + '</span><i class="bb-chev">' + ICON_CHEV_R + '</i>' +
        '</button>' +
      '</section>' +
      '<section class="m-card adv-card" aria-label="账号优势">' +
        '<div class="card-head"><h2>' + esc(a.title) + '</h2><i class="chev">' + ICON_CHEV_R + '</i></div>' +
        '<div class="adv-box"><div class="adv-pills"><b class="adv-label">' + esc(a.label) + ' <em>' + esc(a.badge) + '</em></b>' + pills + '</div></div>' +
      '</section>' +
      '<section class="m-card seller-card" aria-label="卖家说">' +
        '<div class="card-head"><span class="seller-ava" aria-hidden="true">' + ICON_BUNNY + '</span><h2>' + esc(s.title) + '</h2>' +
          '<button type="button" class="seller-more" data-toggle-seller aria-expanded="false">' + esc(s.more) + ICON_CHEV + '</button></div>' +
        '<div class="seller-text" id="sellerText">' + esc(s.text) + '</div>' +
        '<p class="seller-note">' + esc(s.note) + '</p>' +
      '</section>';
  }

  /* ---------- 一级页签 ---------- */
  function renderPageTabs() {
    var host = document.getElementById('pageTabs');
    if (!data) { host.innerHTML = ''; return; }
    host.innerHTML = data.topTabs.map(function (t) {
      return '<button type="button" class="ptab' + (t.key === state.topTab ? ' is-active' : '') + '" data-top-tab="' + esc(t.key) + '">' + esc(t.label) + '</button>';
    }).join('');
  }

  /* ---------- 官方验号（锚点目录） ---------- */
  function itemHtml(it) {
    return '<button type="button" class="h5-item tone-' + esc(it.tone || 'violet') + '" data-card="' + esc(it.id) + '" aria-label="' + esc(it.name) + '">' +
      '<img src="' + esc(it.art) + '" alt="" loading="lazy" draggable="false" />' +
      (it.level ? '<span class="lv">' + esc(it.level) + '</span>' : '') +
      '<span class="nm">' + esc(it.name) + '</span>' +
    '</button>';
  }

  function gridHtml(items) {
    if (!items.length) {
      return '<div class="grid"><div class="empty-state">' + ICON_INBOX + '暂无道具</div></div>';
    }
    return '<div class="grid">' + items.map(itemHtml).join('') + '</div>';
  }

  function sectionHtml(sec, opt) {
    var subKey = sec.id + '/' + opt.id;
    var chips = opt.groups.map(function (g) {
      return '<button type="button" class="chip chip--sm" data-l3-tab="' + esc(subKey + '/' + g.id) + '">' + esc(g.title) + '(' + g.items.length + ')</button>';
    }).join('');
    var blocks = opt.groups.map(function (g) {
      return '<div class="l3-block" data-l3-block="' + esc(subKey + '/' + g.id) + '">' +
        '<h3 class="l3-title"><i class="l3-dot"></i>' + esc(g.title) + '<span class="l3-count">(<b>' + g.items.length + '</b>)</span></h3>' +
        gridHtml(g.items) +
      '</div>';
    }).join('');
    return '<section class="section" data-sub-block="' + esc(subKey) + '">' +
      '<h3 class="section-title">' + esc(opt.title) + '<span class="section-count">(<b class="count-owned">' + opt.owned + '</b>/<b>' + opt.total + '</b>)</span></h3>' +
      '<div class="l3-tabs" data-l3-tabs>' + chips + '</div>' +
      blocks +
    '</section>';
  }

  function attrBlockHtml(tab, index) {
    var chips = [], blocks = [];
    tab.sections.forEach(function (sec) {
      sec.options.forEach(function (opt) {
        var key = sec.id + '/' + opt.id;
        chips.push('<button type="button" class="chip" data-sub-tab="' + esc(key) + '">' + esc(opt.label) + '</button>');
        blocks.push(sectionHtml(sec, opt));
      });
    });
    return '<div class="attr-block" data-attr-block="' + index + '">' +
      '<h2 class="attr-title">' + esc(tab.label) + '</h2>' +
      '<div class="sub-tabs" data-sub-tabs>' + chips.join('') + '</div>' +
      blocks.join('') +
    '</div>';
  }

  function verifyBlockHtml() {
    var h = data.header;
    return '<div class="page-block" id="block-verify" data-top-block="verify">' +
      '<div class="verify-head">' +
        '<div class="notice"><span class="notice-mascot" aria-hidden="true">' + ICON_MEGA + '</span><b>' + esc(h.notice) + '</b></div>' +
        '<div class="verify-note">' + esc(h.note) + '</div>' +
      '</div>' +
      '<div class="attr-sticky" id="attrSticky"><div class="attr-tabs" id="attrTabs">' +
        data.attrTabs.map(function (t, i) {
          return '<button type="button" class="attr-tab" data-attr-tab="' + i + '">' + esc(t.label) + '</button>';
        }).join('') +
      '</div></div>' +
      data.attrTabs.map(attrBlockHtml).join('') +
    '</div>';
  }

  /* ---------- 其他一级区块 ---------- */
  function simpleBlock(key, title, subtitle, body) {
    return '<div class="page-block simple-panel" id="block-' + key + '" data-top-block="' + key + '">' +
      '<h2 class="sp-title">' + esc(title) + '</h2>' +
      (subtitle ? '<p class="sp-sub">' + esc(subtitle) + '</p>' : '') +
      body +
    '</div>';
  }

  function shotsBlockHtml() {
    var info = data.goodsInfo;
    var imgs = info.shots.map(function (s) {
      return '<img src="' + esc(s.src) + '" alt="' + esc(s.alt) + '" loading="lazy" draggable="false" />';
    }).join('');
    return simpleBlock('shots', data.shotsTitle, data.shotsNote,
      '<div class="shots">' + imgs + '</div>' +
      '<button type="button" class="upload-btn" data-toast="' + esc(info.uploadText) + '（原型演示）">' + esc(info.uploadText) + '</button>');
  }

  function infoBlockHtml() {
    var rows = data.goodsInfo.rows.map(function (r) {
      return '<div class="info-row"><div class="info-k">' + esc(r.label) + '</div><div class="info-v">' + esc(r.value) + '</div></div>';
    }).join('');
    return simpleBlock('info', data.infoTitle, '', '<div class="info-table">' + rows + '</div>');
  }

  function groupBlockHtml() {
    var g = data.group;
    var cards = g.groups.map(function (it) {
      return '<div class="group-card"><div class="group-name">' + esc(it.name) + '</div><div class="group-id">' + esc(it.id) + '</div><div class="group-tip">' + esc(it.tip) + '</div></div>';
    }).join('');
    return simpleBlock('group', g.title, g.subtitle, cards);
  }

  function similarBlockHtml() {
    var s = data.similar;
    var rows = s.rows.map(function (r) {
      return '<div class="similar-row"><div class="similar-name">' + esc(r.name) + '</div><div class="similar-price">' + esc(r.price) + '</div></div>';
    }).join('');
    return simpleBlock('similar', s.title, s.subtitle, rows);
  }

  function renderPanel() {
    var host = document.getElementById('panel');
    if (!data) { host.innerHTML = ''; return; }
    host.innerHTML = verifyBlockHtml() + shotsBlockHtml() + infoBlockHtml() + groupBlockHtml() + similarBlockHtml();

    itemMap = {};
    data.attrTabs.forEach(function (tab) {
      tab.sections.forEach(function (sec) {
        sec.options.forEach(function (opt) {
          opt.groups.forEach(function (g) {
            g.items.forEach(function (it) { itemMap[it.id] = it; });
          });
        });
      });
    });
  }

  /* ---------- 道具详情（底部弹层） ---------- */
  function renderModal() {
    var it = state.modalItem, root = document.getElementById('modalRoot');
    if (!it) { root.innerHTML = ''; return; }
    var tone = it.tone || 'violet';
    var tags = [it.type, it.category].filter(Boolean).map(function (t) { return '<span class="pill">' + esc(t) + '</span>'; }).join('');
    root.innerHTML =
      '<div class="sheet-overlay" data-modal-close></div>' +
      '<div class="sheet" role="dialog" aria-modal="true" aria-label="道具详情">' +
        '<button type="button" class="sheet-close" data-modal-close aria-label="关闭">' + ICON_X + '</button>' +
        '<div class="sheet-art tone-' + esc(tone) + '"><img src="' + esc(it.art) + '" alt="" draggable="false" /></div>' +
        '<div class="sheet-head">' + esc(it.name) + (it.level ? '<span class="sheet-badge">' + esc(it.level) + '</span>' : '') + '</div>' +
        (tags ? '<div class="sheet-tags">' + tags + '</div>' : '') +
        (it.desc ? '<p class="sheet-desc">' + esc(it.desc) + '</p>' : '') +
        '<p class="sheet-note">道具信息以最终验号结果为准</p>' +
      '</div>';
  }

  function openModal(item) {
    state.modalItem = item;
    lastFocused = document.activeElement;
    renderModal();
    document.getElementById('modalRoot').hidden = false;
    document.body.classList.add('sheet-open');
    var close = document.querySelector('#modalRoot .sheet-close');
    if (close) close.focus();
  }

  function closeModal() {
    state.modalItem = null;
    document.getElementById('modalRoot').hidden = true;
    document.body.classList.remove('sheet-open');
    if (lastFocused && lastFocused.focus) lastFocused.focus();
  }

  /* ---------- 轻提示 ---------- */
  function showToast(msg) {
    if (!toastEl) {
      toastEl = document.createElement('div');
      toastEl.className = 'toast';
      toastEl.setAttribute('role', 'status');
      document.body.appendChild(toastEl);
    }
    toastEl.textContent = msg;
    toastEl.classList.add('is-show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.classList.remove('is-show'); }, 1800);
  }

  /* ---------- 吸顶高度（偏移 = 上方各层高度之和） ---------- */
  function hOf(selector) {
    var el = document.querySelector(selector);
    return el ? el.offsetHeight : 0;
  }

  function pageTabsTop() { return TOPBAR; }
  function pageTabsHeight() { return hOf('#pageTabs'); }
  function stickyHeight() { return hOf('#attrSticky'); }
  function subTabsTop() { return pageTabsTop() + pageTabsHeight() + stickyHeight(); }
  function subTabsHeight() { return hOf('[data-attr-block="' + state.attrIndex + '"] [data-sub-tabs]'); }
  function l3TabsTop() { return subTabsTop() + subTabsHeight(); }
  function l3TabsHeight() { return hOf('[data-l3-tabs]'); }

  function isPinned(el, top) {
    return Math.abs(el.getBoundingClientRect().top - top) < 2;
  }

  function smoothTo(el, offset) {
    var y = el.getBoundingClientRect().top + window.pageYOffset - offset;
    window.scrollTo({ top: y, behavior: 'smooth' });
  }

  function blockByKey(key) {
    return document.querySelector('[data-top-block="' + key + '"]');
  }

  /* ---------- 滚动定位：各级 Tab 当前项 ---------- */
  function currentTopKey(offset) {
    var cur = data.topTabs[0].key;
    data.topTabs.forEach(function (t) {
      var el = blockByKey(t.key);
      if (el && el.getBoundingClientRect().top - offset <= 6) cur = t.key;
    });
    return cur;
  }

  function currentAttrIndex(offset) {
    var cur = 0;
    queryAll('[data-attr-block]').forEach(function (el) {
      if (el.getBoundingClientRect().top - offset <= 6) cur = +el.getAttribute('data-attr-block');
    });
    return cur;
  }

  function currentSubKey(offset) {
    var cur = '';
    queryAll('[data-attr-block="' + state.attrIndex + '"] [data-sub-block]').forEach(function (el) {
      if (el.getBoundingClientRect().top - offset <= 6) cur = el.getAttribute('data-sub-block');
    });
    return cur;
  }

  function currentL3Key(offset) {
    var cur = '';
    queryAll('[data-sub-block="' + state.subKey + '"] [data-l3-block]').forEach(function (el) {
      if (el.getBoundingClientRect().top - offset <= 6) cur = el.getAttribute('data-l3-block');
    });
    return cur;
  }

  function syncScrollSpy() {
    spyRaf = 0;
    if (!data || state.loading) return;

    var topOffset = pageTabsTop() + pageTabsHeight();
    state.topTab = currentTopKey(topOffset);
    state.attrIndex = currentAttrIndex(topOffset + stickyHeight());
    state.subKey = currentSubKey(l3TabsTop());
    state.l3Key = currentL3Key(l3TabsTop() + l3TabsHeight());

    var sticky = document.getElementById('attrSticky');
    var stickyStuck = isPinned(sticky, pageTabsTop() + pageTabsHeight());
    sticky.classList.toggle('is-stuck', stickyStuck);

    var subStuck = false;
    queryAll('[data-sub-tabs]').forEach(function (bar) {
      var pinned = isPinned(bar, subTabsTop());
      var below = false;
      if (pinned) {
        queryAll('[data-l3-tabs]').forEach(function (l3) {
          if (l3.closest('[data-attr-block]') === bar.closest('[data-attr-block]') && isPinned(l3, l3TabsTop())) below = true;
        });
        subStuck = true;
      }
      bar.classList.toggle('is-stuck', pinned);
      bar.classList.toggle('has-below', below);
    });
    /* 二级页签下方有二级tab吸顶时去阴影、留分割线 */
    sticky.classList.toggle('has-below', subStuck);

    queryAll('[data-l3-tabs]').forEach(function (l3) {
      l3.classList.toggle('is-stuck', isPinned(l3, l3TabsTop()));
    });

    queryAll('[data-top-tab]').forEach(function (b) {
      b.classList.toggle('is-active', b.getAttribute('data-top-tab') === state.topTab);
    });
    queryAll('[data-attr-tab]').forEach(function (b) {
      b.classList.toggle('is-active', +b.getAttribute('data-attr-tab') === state.attrIndex);
    });
    queryAll('[data-sub-tab]').forEach(function (b) {
      b.classList.toggle('is-active', b.getAttribute('data-sub-tab') === state.subKey);
    });
    queryAll('[data-l3-tab]').forEach(function (b) {
      b.classList.toggle('is-active', b.getAttribute('data-l3-tab') === state.l3Key);
    });
  }

  function scheduleSpy() {
    if (!spyRaf) spyRaf = requestAnimationFrame(syncScrollSpy);
  }

  function onScroll() {
    scheduleSpy();
  }

  /* ---------- 加载态 / 错误态 ---------- */
  function skeletonHtml() {
    var cells = '<div class="skel skel-item"></div>'.repeat(4);
    return '<div class="skel-tabs"><div class="skel skel-pill"></div><div class="skel skel-pill"></div><div class="skel skel-pill"></div></div>' +
      '<div class="skel-lines"><div class="skel skel-line w-60"></div><div class="skel skel-line w-90"></div></div>' +
      '<div class="skel-grid">' + cells + '</div>';
  }

  function renderSkeleton() {
    document.getElementById('headerCards').innerHTML = '<section class="m-card">' + skeletonHtml() + '</section>';
    document.getElementById('pageTabs').innerHTML = '';
    document.getElementById('panel').innerHTML = '<div class="page-block" style="padding-top: 12px;">' + skeletonHtml() + '</div>';
    document.getElementById('topbar').innerHTML = '';
    document.getElementById('buybar').innerHTML = '';
  }

  function renderError() {
    document.getElementById('panel').innerHTML =
      '<div class="error-state">' + ICON_ALERT + '<div>' + esc(state.error) + '</div>' +
      '<button type="button" data-retry>重新加载</button></div>';
  }

  function render() {
    renderTopbar();
    renderHeaderCards();
    renderPageTabs();
    renderPanel();
    renderBuybar();
    requestAnimationFrame(syncScrollSpy);
  }

  function fetchDetail() {
    state.loading = true;
    state.error = '';
    Api.fetchH5Detail('H5-20261225-001').then(function (res) {
      if (!res || res.code !== 0 || !res.data) throw new Error((res && res.message) || '数据加载失败');
      data = res.data;
      state.loading = false;
      render();
    }).catch(function (err) {
      state.loading = false;
      state.error = (err && err.message) || '数据加载失败';
      renderSkeleton();
      renderError();
    });
  }

  /* ---------- 事件 ---------- */
  document.addEventListener('click', function (e) {
    var t = e.target.closest('[data-retry]');
    if (t) { fetchDetail(); return; }

    t = e.target.closest('[data-toast]');
    if (t) { showToast(t.getAttribute('data-toast')); return; }

    t = e.target.closest('[data-toggle-title]');
    if (t) {
      var title = document.getElementById('goodsTitle');
      var open = title.classList.toggle('is-open');
      t.setAttribute('aria-expanded', open ? 'true' : 'false');
      return;
    }

    t = e.target.closest('[data-toggle-seller]');
    if (t) {
      var text = document.getElementById('sellerText');
      var expanded = text.classList.toggle('is-open');
      t.setAttribute('aria-expanded', expanded ? 'true' : 'false');
      scheduleSpy();
      return;
    }

    t = e.target.closest('[data-modal-close]');
    if (t) { closeModal(); return; }

    t = e.target.closest('[data-card]');
    if (t) {
      var item = itemMap[t.getAttribute('data-card')];
      if (item) openModal(item);
      return;
    }

    /* 以下为锚点目录：只滚动定位，不切换面板；定位偏移预留上方各层吸顶高度 */
    t = e.target.closest('[data-top-tab]');
    if (t) {
      var topBlock = blockByKey(t.getAttribute('data-top-tab'));
      if (topBlock) smoothTo(topBlock, pageTabsTop() + pageTabsHeight());
      return;
    }

    t = e.target.closest('[data-attr-tab]');
    if (t) {
      var attrBlock = document.querySelector('[data-attr-block="' + t.getAttribute('data-attr-tab') + '"]');
      if (attrBlock) smoothTo(attrBlock, subTabsTop());
      return;
    }

    t = e.target.closest('[data-sub-tab]');
    if (t) {
      var subBlock = document.querySelector('[data-sub-block="' + t.getAttribute('data-sub-tab') + '"]');
      if (subBlock) smoothTo(subBlock, l3TabsTop());
      return;
    }

    t = e.target.closest('[data-l3-tab]');
    if (t) {
      var l3Block = document.querySelector('[data-l3-block="' + t.getAttribute('data-l3-tab') + '"]');
      if (l3Block) smoothTo(l3Block, l3TabsTop() + l3TabsHeight() + 4);
    }
  });

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && state.modalItem) closeModal();
  });

  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', scheduleSpy);

  function load() {
    document.body.classList.toggle('is-framed', window.self !== window.top);
    fetchDetail();
  }

  window.addEventListener('DOMContentLoaded', load);
})();
