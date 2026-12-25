/* app.js — 状态 / 渲染 / 交互（原型）
 * 结构：单页锚点目录（各级 Tab 均为定位目录，不做切换面板）
 *   页签层级自上而下逐级吸顶（偏移 = 上级吸顶高度之和）：
 *     1. 一级 Tab（#pageTabs，top:0）：官方验号 / 商品详情 / 交易流程 / 交流群 / 相似账号 -> [data-top-block]
 *     2. 二级 Tab（#attrTabs，在 #attrSticky 内）：成长型资产 / 时装 / 武器皮肤 / 载具 / 战备 -> [data-attr-block]
 *     3. 二级tab（.sub-tabs，位于一级标题下方）：神装 / 特效枪 ... -> [data-sub-block]
 *     4. 三级tab（.l3-tabs，位于二级标题下方）：角色神装 / 载具神装 ... -> [data-l3-block]（三级标题）
 *   吸顶时仅最下一层带阴影，其余层只保留淡灰分割线（一级与二级之间不留线）。
 * 滚动时按区块位置自动切换各级 Tab 高亮（scrollspy）。
 * 若后续某级 Tab 下还有子 Tab：沿用「Tab 容器内 [data-*-tab] + 内容区 [data-*-block]」结构，
 * 在 syncScrollSpy 中参照 currentL3Key 追加同级判断，吸顶偏移取上级吸顶高度之和即可。
 */
(function () {
  'use strict';

  function svg(paths, attrs) {
    return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"' + (attrs || '') + '>' + paths + '</svg>';
  }

  var ICON_X = svg('<path d="M18 6 6 18"/><path d="m6 6 12 12"/>');
  var ICON_INBOX = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M22 12h-6l-2 3h-4l-2-3H2"/><path d="M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z"/></svg>';
  var ICON_CARET = svg('<path d="m6 9 6 6 6-6"/>');
  var ICON_FLAME = '<svg viewBox="0 0 24 24" fill="currentColor" stroke="none" aria-hidden="true"><path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z"/></svg>';
  var ICON_SHIELD = svg('<path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/><path d="m9 12 2 2 4-4"/>');
  var ICON_CHAT = svg('<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/><path d="M13 8H7"/><path d="M17 12H7"/>');
  var ICON_TAG = svg('<path d="M12.586 2.586A2 2 0 0 0 11.172 2H4a2 2 0 0 0-2 2v7.172a2 2 0 0 0 .586 1.414l8.704 8.704a2.426 2.426 0 0 0 3.42 0l6.58-6.58a2.426 2.426 0 0 0 0-3.42z"/><circle cx="7.5" cy="7.5" r=".5" fill="currentColor"/>');
  var ICON_UP = svg('<path d="m18 15-6-6-6 6"/>');
  var ICON_HEADSET = svg('<path d="M3 14h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-7a9 9 0 0 1 18 0v7a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3"/>');
  var ICON_LIST = svg('<rect width="8" height="4" x="8" y="2" rx="1" ry="1"/><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><path d="M12 11h4"/><path d="M12 16h4"/><path d="M8 11h.01"/><path d="M8 16h.01"/>');
  var ICON_CHATBOX = svg('<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>');
  var ICON_FLAG = svg('<path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z"/><line x1="4" x2="4" y1="22" y2="15"/>');
  var ICON_BULB = svg('<path d="M15 14c.2-1 .7-1.7 1.5-2.5 1-.9 1.5-2.2 1.5-3.5A6 6 0 0 0 6 8c0 1 .2 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5"/><path d="M9 18h6"/><path d="M10 22h4"/>');
  var ICON_DOWN = svg('<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" x2="12" y1="15" y2="3"/>');
  var ICON_HELP = svg('<circle cx="12" cy="12" r="10"/><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"/><path d="M12 17h.01"/>');

  /* 验号通过印章：双环 + 弧形文字 + 斜带「验号通过」+ 星点，整体 -12° */
  var SEAL_SVG = [
    '<svg viewBox="0 0 100 100" width="74" height="74" aria-hidden="true">',
    '<defs>',
    '<mask id="sealBandMask">',
    '<rect width="100" height="100" fill="#fff"/>',
    '<rect x="-8" y="38" width="116" height="24" fill="#000"/>',
    '</mask>',
    '<path id="sealArcTop" d="M 20 50 A 30 30 0 0 1 80 50"/>',
    '<path id="sealArcBottom" d="M 20 50 A 30 30 0 0 0 80 50"/>',
    '</defs>',
    '<g transform="rotate(-12 50 50)" fill="none" stroke="#f5895a" stroke-linecap="round">',
    '<g mask="url(#sealBandMask)">',
    '<circle cx="50" cy="50" r="43" stroke-width="2.4"/>',
    '<circle cx="50" cy="50" r="36.5" stroke-width="1"/>',
    '</g>',
    '<line x1="-6" y1="38" x2="106" y2="38" stroke-width="0.9"/>',
    '<line x1="-6" y1="62" x2="106" y2="62" stroke-width="0.9"/>',
    '<text fill="#f5895a" stroke="none" font-size="10.4" font-weight="700" letter-spacing="2.4">',
    '<textPath href="#sealArcTop" startOffset="50%" text-anchor="middle">7881GAME</textPath>',
    '</text>',
    '<text fill="#f5895a" stroke="none" font-size="9.4" font-weight="600" letter-spacing="1.8">',
    '<textPath href="#sealArcBottom" startOffset="50%" text-anchor="middle">ZHENGHAO</textPath>',
    '</text>',
    '<text x="50" y="55" text-anchor="middle" fill="#f5895a" stroke="none" font-size="17.5" font-weight="800" letter-spacing="1">验号通过</text>',
    '<path d="M82 6 C82.8 9.8 83.2 10.2 87 11 C83.2 11.8 82.8 12.2 82 16 C81.2 12.2 80.8 11.8 77 11 C80.8 10.2 81.2 9.8 82 6 Z" fill="#f5895a" stroke="none"/>',
    '<path d="M88 48 C88.7 51.2 89.1 51.6 92.3 52.3 C89.1 53 88.7 53.4 88 56.6 C87.3 53.4 86.9 53 83.7 52.3 C86.9 51.6 87.3 51.2 88 48 Z" fill="#f5895a" stroke="none"/>',
    '<path d="M9 52 C9.7 55.2 10.1 55.6 13.3 56.3 C10.1 57 9.7 57.4 9 60.6 C8.3 57.4 7.9 57 4.7 56.3 C7.9 55.6 8.3 55.2 9 52 Z" fill="#f5895a" stroke="none"/>',
    '<path d="M86 80 C86.5 82.6 86.8 82.9 89.4 83.4 C86.8 83.9 86.5 84.2 86 86.8 C85.5 84.2 85.2 83.9 82.6 83.4 C85.2 82.9 85.5 82.6 86 80 Z" fill="#f5895a" stroke="none"/>',
    '</g>',
    '</svg>'
  ].join('');

  var state = {
    loading: true,
    error: '',
    topTab: 'verify',   // 一级 Tab：verify | goods | flow | group | similar
    attrIndex: 0,       // 二级 Tab：验号分类下标
    subKey: '',         // 二级tab（子 tab）：当前定位到的二级标题区块 key（sectionId/optionId）
    l3Key: '',          // 三级 tab：当前定位到的三级标题分组 key（sectionId/optionId/groupId）
    modalCard: null
  };
  var report = null;
  var lastFocused = null;
  var spyRaf = 0;
  var toastTimer = 0;

  function esc(value) {
    return String(value == null ? '' : value).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function topTabsData() {
    return (report && report.topTabs) || DB.topTabs;
  }

  function queryAll(selector) {
    return Array.prototype.slice.call(document.querySelectorAll(selector));
  }

  /* ---------- 站点栏 / 搜索头 / 面包屑 ---------- */
  function renderSiteHead() {
    var host = document.getElementById('siteHead');
    if (!report) { host.innerHTML = ''; return; }
    var site = report.site, search = report.search;

    var links = site.links.map(function (l, i) {
      return (i > 0 ? '<i class="site-sep">|</i>' : '') +
        '<a class="site-link' + (l.hot ? ' is-hot' : '') + '" href="javascript:void(0)">' + esc(l.label) + (l.caret ? '<span class="site-caret">' + ICON_CARET + '</span>' : '') + '</a>';
    }).join('');

    var hot = search.hot.map(function (w) {
      return '<a class="hot-word" href="javascript:void(0)"><span class="hot-flame">' + ICON_FLAME + '</span>' + esc(w) + '</a>';
    }).join('');

    var crumbs = report.breadcrumb.map(function (c, i) {
      return (i > 0 ? '<i class="crumb-sep">&gt;</i>' : '') + '<a class="crumb-link" href="javascript:void(0)">' + esc(c) + '</a>';
    }).join('');

    host.innerHTML =
      '<div class="sitebar"><div class="container sitebar-in">' +
        '<div class="sitebar-left"><span>' + esc(site.user) + ',欢迎回来！</span><i class="site-sep">|</i><a class="site-link is-blue" href="javascript:void(0)">退出</a></div>' +
        '<div class="sitebar-right">' + links + '</div>' +
      '</div></div>' +
      '<header class="sitehead"><div class="container sitehead-in">' +
        '<a class="logo" href="javascript:void(0)" aria-label="7881.com"><img src="assets/logo-7881.png" alt="7881.com 开心游戏 放心交易" draggable="false" /></a>' +
        '<div class="searchwrap">' +
          '<div class="searchbar">' +
            '<button type="button" class="search-game">' + esc(search.game) + '<span class="search-caret">' + ICON_CARET + '</span></button>' +
            '<i class="search-div"></i>' +
            '<input class="search-input" type="text" placeholder="' + esc(search.placeholder) + '" aria-label="搜索商品" />' +
            '<button type="button" class="search-btn" data-toast="搜索功能为原型演示">' + esc(search.btn) + '</button>' +
          '</div>' +
          '<div class="hotwords">' + hot + '</div>' +
        '</div>' +
      '</div></header>' +
      '<nav class="crumb container" aria-label="面包屑">' + crumbs + '</nav>';
  }

  /* ---------- 商品主卡 / 账号优势 / 商品标题 ---------- */
  function renderProductArea() {
    var host = document.getElementById('productArea');
    if (!report) { host.innerHTML = ''; return; }
    var p = report.product, a = report.advantages, g = report.goodsTitle;

    var attrs = p.attrs.map(function (it) {
      return '<div class="attr-cell"><div class="attr-v">' + esc(it.v) + '</div><div class="attr-l">' + esc(it.l) + '</div></div>';
    }).join('');
    var services = p.services.map(function (s) { return '<span class="sv-tag">' + esc(s) + '</span>'; }).join('');
    var advTags = a.tags.map(function (t) { return '<span class="adv-tag">' + esc(t) + '</span>'; }).join('');

    host.innerHTML =
      '<section class="card product-card" aria-label="商品信息">' +
        '<div class="p-top">' +
          '<div class="p-left">' +
            '<img class="p-main" src="' + esc(p.image) + '" alt="' + esc(p.imageAlt) + '" draggable="false" />' +
          '</div>' +
          '<div class="p-right">' +
            '<div class="rp-banner">' +
              '<div class="rp-banner-top">' +
                '<span class="rp-shield">' + ICON_SHIELD + '</span>' +
                '<span class="rp-bt">' + esc(p.banner.title) + '</span>' +
                '<span class="rp-co">' + esc(p.banner.coBrand) + '</span>' +
                '<img class="rp-avatar" src="' + esc(p.banner.avatar) + '" alt="" draggable="false" />' +
              '</div>' +
              '<div class="rp-pricebox">' +
                '<div class="rp-price"><span class="yen">¥</span>' + esc(p.price) + '</div>' +
                '<div class="rp-price-side"><span class="rp-cpb">' + esc(p.valueTag) + '</span><span class="rp-server">' + esc(p.server) + '</span></div>' +
              '</div>' +
            '</div>' +
            '<div class="rp-services"><span class="rp-sv-label">服务保障</span>' + services + '</div>' +
            '<div class="rp-attrs">' + attrs + '</div>' +
            '<div class="rp-divider"></div>' +
            '<div class="p-actions">' +
              '<button type="button" class="p-btn p-btn-ghost" data-toast="打开与卖家的会话（原型演示）">' + ICON_CHAT + '聊一聊</button>' +
              '<button type="button" class="p-btn p-btn-ghost" data-toast="已向卖家发起降价请求（原型演示）">' + ICON_TAG + '求降价</button>' +
              '<button type="button" class="p-btn p-btn-buy" data-toast="已进入下单页（原型演示）">立即购买</button>' +
            '</div>' +
          '</div>' +
        '</div>' +
      '</section>' +
      '<section class="card adv-card" aria-label="账号优势">' +
        '<h2 class="card-title">' + esc(a.title) + '</h2>' +
        '<div class="adv-box">' +
          '<div class="adv-head"><span class="adv-label">' + esc(a.label) + '</span><span class="adv-badge">' + esc(a.badge) + '</span></div>' +
          '<div class="adv-tags">' + advTags + '</div>' +
        '</div>' +
      '</section>' +
      '<section class="card gtitle-card" aria-label="商品标题">' +
        '<div class="gtitle-row"><h2 class="card-title">' + esc(g.title) + '</h2><span class="gtitle-tags">' + esc(g.tags) + '</span></div>' +
        '<div class="seller-box"><span class="seller-label">' + esc(g.sellerLabel) + '</span>' + esc(g.sellerText) + '</div>' +
        '<p class="seller-note">' + esc(g.note) + '</p>' +
      '</section>';
  }

  /* ---------- 一级页签（吸顶锚点目录） ---------- */
  function renderTopTabs() {
    var nav = document.getElementById('pageTabs');
    nav.innerHTML = topTabsData().map(function (t) {
      var active = state.topTab === t.key;
      return '<button type="button" class="ptab' + (active ? ' is-active' : '') + '" data-top-tab="' + esc(t.key) + '"' + (active ? ' aria-current="page"' : '') + '>' +
        '<span class="ptab-ink">' + esc(t.label) + '</span>' +
        '</button>';
    }).join('');
  }

  function updateActiveTopTab() {
    queryAll('#pageTabs [data-top-tab]').forEach(function (btn) {
      var on = btn.getAttribute('data-top-tab') === state.topTab;
      btn.classList.toggle('is-active', on);
      if (on) btn.setAttribute('aria-current', 'page');
      else btn.removeAttribute('aria-current');
    });
  }

  /* ---------- 面板骨架 / 错误态 ---------- */
  function skeletonHtml() {
    var cards = '';
    for (var i = 0; i < 20; i++) cards += '<div class="item-skel"></div>';
    var chips = '';
    for (var j = 0; j < 2; j++) chips += '<div class="skel-chip"></div>';
    var tabs = '';
    for (var k = 0; k < 5; k++) tabs += '<div class="skel-pill"></div>';
    return '<div class="page-block verify-panel">' +
      '<div class="skel-head"><div class="skel-line w-240"></div><div class="skel-line w-200"></div></div>' +
      '<div class="skel-tabs">' + tabs + '</div>' +
      '<div class="skel-chips">' + chips + '</div>' +
      '<div class="grid" aria-hidden="true">' + cards + '</div>' +
      '</div>';
  }

  function errorHtml() {
    return '<div class="page-block verify-panel"><div class="error-state">' + ICON_INBOX +
      '<p>' + esc(state.error || '数据加载失败，请稍后重试') + '</p>' +
      '<button type="button" class="chip is-active" data-retry>重新加载</button></div></div>';
  }

  /* ---------- 官方验号区块（默认区块，截图 1:1） ---------- */
  function verifyBlockHtml() {
    var h = report.header;
    var tabsHtml = report.attrTabs.map(function (t, i) {
      var active = i === state.attrIndex;
      return '<button type="button" role="tab" aria-selected="' + active + '" class="attr-tab' + (active ? ' is-active' : '') + '" data-attr-tab="' + i + '">' + esc(t.label) + '</button>';
    }).join('');
    var blocksHtml = report.attrTabs.map(function (t, i) {
      // 每个二级分类区块：先展示一级分类标题（如「成长型资产」），其下是二级tab（神装 / 特效枪），
      // 二级tab 单独吸顶在二级页签下方
      return '<div class="attr-block" data-attr-block="' + i + '">' +
        '<header class="attr-head"><h2 class="attr-title">' + esc(t.label) + '</h2></header>' +
        subTabsHtml(t) +
        t.sections.map(subBlocksHtml).join('') +
        '</div>';
    }).join('');
    return '<div class="page-block verify-panel" id="block-verify" data-top-block="verify">' +
      '<header class="verify-head">' +
        '<h1 class="verify-title verify-title--img"><img src="assets/gfyz-tit.png" alt="' + esc(h.title) + '" width="241" height="40" draggable="false" /></h1>' +
        '<div class="verify-meta">' +
          '<span class="verify-disclaimer">' + esc(h.disclaimer) + '</span>' +
          '<span class="seal">' + SEAL_SVG + '</span>' +
        '</div>' +
      '</header>' +
      // 二级页签吸顶单元：固定在一级页签下方
      '<div class="attr-sticky" id="attrSticky">' +
        '<div class="attr-tabs" id="attrTabs" role="tablist" aria-label="验号分类">' + tabsHtml + '</div>' +
      '</div>' +
      '<div class="attr-blocks" id="attrBlocks">' + blocksHtml + '</div>' +
      '</div>';
  }

  /* 二级tab（神装 / 特效枪 ...）：位于一级标题下方，滚动到对应内容时吸顶到二级页签下方；
   * 只做定位，不做切换面板（两个区块都展示在列表内） */
  function subTabsHtml(tab) {
    var chips = [];
    tab.sections.forEach(function (sec) {
      sec.options.forEach(function (o) {
        chips.push({ key: subBlockKey(sec.id, o.id), label: o.label });
      });
    });
    return '<div class="sub-tabs" role="tablist" aria-label="' + esc(tab.label) + '分类" data-sub-tabs="' + esc(tab.id) + '">' +
      chips.map(function (c) {
        var active = c.key === state.subKey;
        return '<button type="button" role="tab" aria-selected="' + active + '" class="chip' + (active ? ' is-active' : '') + '" data-sub-tab="' + esc(c.key) + '">' + esc(c.label) + '</button>';
      }).join('') +
      '</div>';
  }

  /* 分区下的每个选项（如 神装 / 特效枪）都是列表里独立展示的区块；
   * 子 tab 只负责定位到这里，不做切换面板 */
  function subBlockKey(secId, optId) {
    return secId + '/' + optId;
  }

  function subBlocksHtml(sec) {
    return sec.options.map(function (opt) {
      var baseKey = subBlockKey(sec.id, opt.id);

      // 三级 tab（分组锚点）：两个子 tab，点击定位到对应三级标题区块
      var l3Tabs = opt.groups.map(function (g) {
        var key = baseKey + '/' + g.id;
        var active = key === state.l3Key;
        return '<button type="button" role="tab" aria-selected="' + active + '" class="chip chip--sm' + (active ? ' is-active' : '') + '" data-l3-tab="' + esc(key) + '">' + esc(g.label) + '</button>';
      }).join('');

      // 三级标题区块（分组列表）
      var l3Blocks = opt.groups.map(function (g) {
        var key = baseKey + '/' + g.id;
        var grid = g.items.length
          ? g.items.map(function (it, i) { return itemHtml(it, sec.id, i); }).join('')
          : emptyHtml();
        return '<div class="l3-block" data-l3-block="' + esc(key) + '">' +
          '<h3 class="l3-title"><span class="l3-dot" aria-hidden="true"></span>' + esc(g.title) +
          '<span class="l3-count">(<b class="count-owned">' + g.items.length + '</b>)</span></h3>' +
          '<div class="grid">' + grid + '</div>' +
          '</div>';
      }).join('');

      return '<section class="section" data-sub-block="' + esc(baseKey) + '">' +
        '<h2 class="section-title"><span class="sec-icon" aria-hidden="true"></span>' + esc(opt.title) +
        '<span class="section-count">(<b class="count-owned">' + opt.owned + '</b><span class="count-rest">/' + opt.total + '</span>)</span></h2>' +
        '<div class="l3-tabs" data-l3-tabs role="tablist" aria-label="' + esc(opt.title) + '子分类">' + l3Tabs + '</div>' +
        l3Blocks +
        '</section>';
    }).join('');
  }

  function itemHtml(it, secId, index) {
    var cls = 'item tone-' + it.tone + (it.name ? '' : ' is-empty');
    var img = '<img class="art" src="' + esc(it.art) + '" alt="' + esc(it.name || '暂未展示的道具') + '" draggable="false" />';
    if (!it.name) {
      return '<div class="' + cls + '" style="--i:' + index + '" aria-hidden="true">' + img + '</div>';
    }
    return '<button type="button" class="' + cls + '" style="--i:' + index + '" data-card="' + esc(it.id) + '" data-section="' + esc(secId) + '" title="' + esc(it.name) + '">' +
      img + '<span class="item-name">' + esc(it.name) + '</span>' +
      '</button>';
  }

  function emptyHtml() {
    return '<div class="empty-state">' + ICON_INBOX +
      '<p>该分类下暂无道具</p>' +
      '</div>';
  }

  /* ---------- 其他一级区块（轻量 mock） ---------- */
  function simpleBlock(key, title, subtitle, bodyHtml) {
    return '<div class="page-block simple-panel" id="block-' + key + '" data-top-block="' + key + '">' +
      '<header class="sp-head"><h2 class="sp-title">' + esc(title) + '</h2>' + (subtitle ? '<span class="sp-sub">' + esc(subtitle) + '</span>' : '') + '</header>' +
      bodyHtml +
      '</div>';
  }

  /* 商品详情（截图 1:1）：基础信息 5 列宫格 + 资产明细行 + 买家上传截图 */
  function goodsBlockHtml() {
    var info = report.goodsInfo;
    var cells = [];
    info.base.forEach(function (row) {
      row.forEach(function (p) {
        cells.push('<span class="gd-cell"><span class="gd-k">' + esc(p[0]) + '：</span><b>' + esc(p[1]) + '</b></span>');
      });
    });
    var rows = info.rows.map(function (r) {
      return '<div class="gd-row"><div class="gd-label">' + esc(r.label) + '</div><div class="gd-value">' + esc(r.value) + '</div></div>';
    }).join('');
    var shots = info.shots.map(function (s) {
      return '<img src="' + esc(s.src) + '" alt="' + esc(s.alt) + '" draggable="false" />';
    }).join('');
    var goodsTab = report.topTabs.filter(function (t) { return t.key === 'goods'; })[0];
    return '<div class="page-block goods-panel" id="block-goods" data-top-block="goods">' +
      '<header class="sp-head"><h2 class="sp-title">' + esc(goodsTab ? goodsTab.label : '商品详情') + '</h2></header>' +
      '<div class="gd-table">' +
        '<div class="gd-row"><div class="gd-label">' + esc(info.baseLabel) + '</div><div class="gd-value"><div class="gd-grid">' + cells.join('') + '</div></div></div>' +
        rows +
      '</div>' +
      '<button type="button" class="gd-upload" data-toast="上传截图为原型演示">' + esc(info.uploadText) + '</button>' +
      '<div class="gd-shots">' + shots + '</div>' +
      '</div>';
  }

  /* 交易流程图标：橙色渐变 + 白色线稿（近似截图中的立体图标） */
  var FLOW_ICON = {
    order: '<rect x="4" y="2" width="16" height="20" rx="3" fill="url(#G)"/><path d="M8 7.5h8M8 12h8M8 16.5h5" stroke="#fff" stroke-width="2" stroke-linecap="round"/>',
    chat: '<path d="M12 3a9 9 0 0 1 0 18H7l-4 2.5V12a9 9 0 0 1 9-9z" fill="url(#G)"/><circle cx="8" cy="12" r="1.4" fill="#fff"/><circle cx="12" cy="12" r="1.4" fill="#fff"/><circle cx="16" cy="12" r="1.4" fill="#fff"/>',
    check: '<circle cx="11.5" cy="11.5" r="9" fill="url(#G)"/><circle cx="10.3" cy="10.3" r="3.6" fill="none" stroke="#fff" stroke-width="1.8"/><path d="m13 13 3.8 3.8" stroke="#fff" stroke-width="1.8" stroke-linecap="round"/>',
    swap: '<path d="M5 8.5h13M15.5 5l3 3.5-3 3.5" fill="none" stroke="url(#G)" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/><path d="M19 15.5H6M8.5 12l-3 3.5 3 3.5" fill="none" stroke="url(#G)" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>',
    sign: '<rect x="3" y="3" width="18" height="18" rx="3" fill="url(#G)"/><path d="M7 7.5h6M7 11.5h4" stroke="#fff" stroke-width="1.8" stroke-linecap="round"/><path d="m13.5 16.5 5-5 1.6 1.6-5 5-2.1.5z" fill="#fff"/>',
    pay: '<path d="M3 7a3 3 0 0 1 3-3h11a2 2 0 0 1 2 2v1h1a2 2 0 0 1 2 2v10a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3z" fill="url(#G)"/><path d="M14 11h6a1 1 0 0 1 1 1v4a1 1 0 0 1-1 1h-6a3 3 0 0 1 0-6z" fill="#fff"/><text x="12" y="16.4" text-anchor="middle" font-size="7" font-weight="800" fill="#fff">c</text>'
  };
  var flowGradSeq = 0;

  function flowIcon(name, cls) {
    flowGradSeq += 1;
    var g = 'flowGrad' + flowGradSeq;
    return '<span class="' + cls + '" aria-hidden="true"><svg viewBox="0 0 24 24">' +
      '<defs><linearGradient id="' + g + '" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffb877"/><stop offset="1" stop-color="#ff6a12"/></linearGradient></defs>' +
      FLOW_ICON[name].split('url(#G)').join('url(#' + g + ')') +
      '</svg></span>';
  }

  function pad2(n) {
    return (n < 10 ? '0' : '') + n;
  }

  /* 交易流程（截图 1:1）：渐变底图 + 顶部六步流程 + 明细列表 + 手柄装饰 */
  function flowBlockHtml() {
    var f = report.flow;
    var last = f.steps.length - 1;
    var steps = f.steps.map(function (s, i) {
      var arrow = i < last
        ? '<svg class="fs-arrow" viewBox="0 0 89 12"><defs><linearGradient id="flowArrow' + i + '" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#ffb27a" stop-opacity=".35"/><stop offset="1" stop-color="#ff7a22"/></linearGradient></defs><path d="M0 6h84M79 1.5l5 4.5-5 4.5" fill="none" stroke="url(#flowArrow' + i + ')" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/></svg>'
        : '';
      return '<li class="flow-step" style="--n:' + i + '">' +
        '<span class="fs-badge">' + pad2(i + 1) + '</span>' +
        '<span class="fs-disc"></span>' +
        flowIcon(s.icon, 'fs-ico') +
        '<span class="fs-name">' + esc(s.name) + '</span>' +
        arrow +
        '</li>';
    }).join('');
    var rows = f.steps.map(function (s, i) {
      return '<li class="flow-row">' +
        '<span class="fl-badge">' + pad2(i + 1) + '</span>' +
        flowIcon(s.icon, 'fl-ico') +
        '<span class="fl-title">' + esc(s.title) + '</span><i class="fl-div"></i>' +
        '<span class="fl-text">' + esc(s.text) + '</span>' +
        '</li>';
    }).join('');
    return '<div class="page-block flow-panel" id="block-flow" data-top-block="flow">' +
      '<div class="flow-head"><h2 class="flow-title">' + esc(f.titleMain) + '<span>' + esc(f.titleAccent) + '</span></h2>' +
        '<p class="flow-sub">' + esc(f.subtitle) + '</p></div>' +
      '<button type="button" class="flow-notice" data-toast="交易须知为原型演示">' + esc(f.notice) + '</button>' +
      '<ol class="flow-steps">' + steps + '</ol>' +
      '<ol class="flow-list">' + rows + '</ol>' +
      '<img class="flow-pad" src="assets/flow-pad.png" alt="" draggable="false" />' +
      '</div>';
  }

  function groupBlockHtml() {
    var g = report.group;
    var cards = g.groups.map(function (it) {
      return '<div class="group-card"><div class="group-name">' + esc(it.name) + '</div><div class="group-id">' + esc(it.id) + '</div><p class="group-tip">' + esc(it.tip) + '</p></div>';
    }).join('');
    return simpleBlock('group', g.title, g.subtitle, '<div class="group-list">' + cards + '</div>');
  }

  function similarBlockHtml() {
    var s = report.similar;
    var rows = s.rows.map(function (r) {
      return '<div class="similar-row"><span class="similar-name">' + esc(r.name) + '</span><span class="similar-price">' + esc(r.price) + '</span></div>';
    }).join('');
    return simpleBlock('similar', s.title, s.subtitle, '<div class="similar-list">' + rows + '</div>');
  }

  /* 单页渲染：五个一级区块纵向堆叠，Tab 作为锚点目录 */
  function renderPanel() {
    var panel = document.getElementById('panel');
    if (state.loading) { panel.innerHTML = skeletonHtml(); return; }
    if (state.error) { panel.innerHTML = errorHtml(); return; }
    panel.innerHTML =
      verifyBlockHtml() +
      goodsBlockHtml() +
      flowBlockHtml() +
      groupBlockHtml() +
      similarBlockHtml();
    updateActiveTopTab();
    updateActiveAttrTab();
    updateActiveSubTab();
    updateActiveL3Tab();
    syncScrollSpy();
  }

  function findSectionAny(secId) {
    if (!report) return null;
    for (var i = 0; i < report.attrTabs.length; i++) {
      var secs = report.attrTabs[i].sections;
      for (var j = 0; j < secs.length; j++) {
        if (secs[j].id === secId) return secs[j];
      }
    }
    return null;
  }

  /* 二级tab（子 tab）数据：当前二级页签下所有分区的选项 */
  function subTabsData() {
    var tab = report.attrTabs[state.attrIndex] || report.attrTabs[0];
    var out = [];
    tab.sections.forEach(function (sec) {
      sec.options.forEach(function (o) {
        out.push({ key: subBlockKey(sec.id, o.id), label: o.label });
      });
    });
    return out;
  }

  function firstL3Key() {
    var sec = report.attrTabs[0].sections[0];
    var opt = sec.options[0];
    return subBlockKey(sec.id, opt.id) + '/' + opt.groups[0].id;
  }

  function updateActiveSubTab() {
    queryAll('[data-sub-tab]').forEach(function (btn) {
      var on = btn.getAttribute('data-sub-tab') === state.subKey;
      btn.classList.toggle('is-active', on);
      btn.setAttribute('aria-selected', on ? 'true' : 'false');
    });
  }

  function updateActiveL3Tab() {
    queryAll('[data-l3-tab]').forEach(function (btn) {
      var on = btn.getAttribute('data-l3-tab') === state.l3Key;
      btn.classList.toggle('is-active', on);
      btn.setAttribute('aria-selected', on ? 'true' : 'false');
    });
  }

  /* ---------- 道具详情弹窗 ---------- */
  function findItem(secId, itemId) {
    var sec = findSectionAny(secId);
    if (!sec) return null;
    for (var i = 0; i < sec.items.length; i++) {
      if (sec.items[i].id === itemId) return sec.items[i];
    }
    return null;
  }

  function renderModal() {
    var root = document.getElementById('modalRoot');
    var item = state.modalCard;
    if (!item) {
      root.hidden = true;
      root.innerHTML = '';
      document.body.classList.remove('modal-open');
      if (lastFocused && document.contains(lastFocused)) {
        lastFocused.focus();
        lastFocused = null;
      }
      return;
    }
    document.body.classList.add('modal-open');
    root.hidden = false;
    root.innerHTML = '<div class="modal-overlay" data-close-modal></div>' +
      '<div class="modal" role="dialog" aria-modal="true" aria-label="' + esc(item.name) + '详情">' +
      '<button type="button" class="modal-close" data-close-modal aria-label="关闭">' + ICON_X + '</button>' +
      '<div class="modal-art tone-' + esc(item.tone) + '"><img src="' + esc(item.art) + '" alt="' + esc(item.name) + '" /></div>' +
      '<div class="modal-body">' +
      '<div class="modal-head"><h3>' + esc(item.name) + '</h3>' + (item.badge ? '<span class="modal-badge">' + esc(item.badge) + '</span>' : '') + '</div>' +
      '<div class="modal-tags"><span class="pill">' + esc(item.rarity) + '</span><span class="pill pill-gray">' + esc(item.type) + '</span></div>' +
      '<p class="modal-desc">' + esc(item.desc) + '</p>' +
      '<p class="modal-note">所属分类：' + esc(item.category || '验号分类') + '</p>' +
      '</div></div>';
    var closeBtn = root.querySelector('.modal-close');
    if (closeBtn) closeBtn.focus();
  }

  /* ---------- 右侧悬浮工具条 ---------- */
  function renderFloatBar() {
    var items = [
      { label: '在线客服', icon: ICON_HEADSET },
      { label: '还价记录', icon: ICON_LIST },
      { label: '订单聊天', icon: ICON_CHATBOX },
      { label: '投诉记录', icon: ICON_FLAG },
      { label: '咨询建议', icon: ICON_BULB },
      { label: '下载APP', icon: ICON_DOWN },
      { label: '常见问题', icon: ICON_HELP }
    ];
    document.getElementById('floatBar').innerHTML =
      '<button type="button" class="float-top" data-scroll-top>' + ICON_UP + '<span>回到顶部</span></button>' +
      '<div class="float-card">' +
      items.map(function (it) {
        return '<button type="button" class="float-item" data-toast="' + esc(it.label) + '（原型演示）">' + it.icon + '<span>' + esc(it.label) + '</span></button>';
      }).join('') +
      '</div>';
  }

  /* ---------- 轻提示 ---------- */
  function showToast(msg) {
    var el = document.getElementById('toast');
    if (!el) {
      el = document.createElement('div');
      el.id = 'toast';
      el.className = 'toast';
      el.setAttribute('role', 'status');
      document.body.appendChild(el);
    }
    el.textContent = msg;
    el.classList.add('is-show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { el.classList.remove('is-show'); }, 1600);
  }

  /* ---------- 吸顶与锚点滚动（Tab 目录） ---------- */
  function pageTabsHeight() {
    var el = document.getElementById('pageTabs');
    return el ? el.offsetHeight : 50;
  }

  var stuckExtraCache = null;

  /* 二级页签吸顶后额外增加的高度（与 styles.css 的 --tabs-stuck-extra 保持一致） */
  function stuckExtra() {
    if (stuckExtraCache == null) {
      var v = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--tabs-stuck-extra'));
      stuckExtraCache = isNaN(v) ? 0 : v;
    }
    return stuckExtraCache;
  }

  /* 二级页签吸顶单元的高度（按吸顶后的高度计算，用于滚动定位偏移） */
  function stickyHeight() {
    var el = document.getElementById('attrSticky');
    if (!el) return 0;
    return el.offsetHeight + (el.classList.contains('is-stuck') ? 0 : stuckExtra());
  }

  /* 二级tab（子 tab）的高度：吸顶后位于二级页签下方，需计入下方内容的定位偏移 */
  function subTabsHeight() {
    var host = document.querySelector('[data-attr-block="' + state.attrIndex + '"] [data-sub-tabs]');
    return host ? host.offsetHeight : 0;
  }

  /* 二级tab（子 tab）吸顶时距离视口顶部的距离 */
  function subTabsTop() {
    return pageTabsHeight() + stickyHeight();
  }

  /* 三级tab（[data-l3-tabs]）吸顶时距离视口顶部的距离与高度：吸顶后紧贴在二级tab下方 */
  function l3TabsTop() {
    return subTabsTop() + subTabsHeight();
  }

  function l3TabsHeight() {
    var host = document.querySelector('[data-l3-tabs]');
    return host ? host.offsetHeight : 0;
  }

  /* 元素是否正钉在吸顶位置（已滚过或尚未滚到都不算） */
  function isPinned(el, top) {
    var t = el.getBoundingClientRect().top;
    return t <= top + 1 && t >= top - 2;
  }

  function prefersReducedMotion() {
    return window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }

  function smoothTo(el, offset) {
    if (!el) return;
    var y = el.getBoundingClientRect().top + (window.pageYOffset || document.documentElement.scrollTop) - offset;
    window.scrollTo({ top: Math.max(0, Math.round(y)), behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
  }

  function currentTopKey() {
    var blocks = queryAll('[data-top-block]');
    if (!blocks.length) return state.topTab;
    var doc = document.documentElement;
    var scrollable = doc.scrollHeight > window.innerHeight + 4;
    var atBottom = scrollable && window.innerHeight + (window.pageYOffset || doc.scrollTop) >= doc.scrollHeight - 4;
    if (atBottom) return blocks[blocks.length - 1].getAttribute('data-top-block');
    var active = blocks[0];
    for (var i = 0; i < blocks.length; i++) {
      if (blocks[i].getBoundingClientRect().top - pageTabsHeight() <= 8) active = blocks[i];
    }
    return active.getAttribute('data-top-block');
  }

  function currentAttrIndex() {
    var blocks = queryAll('[data-attr-block]');
    if (!blocks.length) return state.attrIndex;
    var offset = pageTabsHeight() + stickyHeight();
    var active = 0;
    for (var i = 0; i < blocks.length; i++) {
      if (blocks[i].getBoundingClientRect().top - offset <= 8) active = Number(blocks[i].getAttribute('data-attr-block'));
    }
    return active;
  }

  /* 二级tab（子 tab）：只在当前二级区块内判断，吸顶偏移 = 一级页签 + 二级页签 + 二级tab */
  function currentSubKey() {
    var blocks = queryAll('[data-attr-block="' + state.attrIndex + '"] [data-sub-block]');
    if (!blocks.length) return state.subKey;
    var offset = subTabsTop() + subTabsHeight();
    var active = blocks[0].getAttribute('data-sub-block');
    for (var i = 0; i < blocks.length; i++) {
      if (blocks[i].getBoundingClientRect().top - offset <= 8) active = blocks[i].getAttribute('data-sub-block');
    }
    return active;
  }

  /* 三级 tab：定位到当前滚动位置所在的三级标题分组（偏移 = 二级tab吸顶位置 + 二级tab + 三级tab） */
  function currentL3Key() {
    var blocks = queryAll('[data-l3-block]');
    if (!blocks.length) return state.l3Key;
    var offset = l3TabsTop() + l3TabsHeight();
    var active = blocks[0].getAttribute('data-l3-block');
    for (var i = 0; i < blocks.length; i++) {
      if (blocks[i].getBoundingClientRect().top - offset <= 8) active = blocks[i].getAttribute('data-l3-block');
    }
    return active;
  }

  function updateActiveAttrTab() {
    queryAll('#attrTabs [data-attr-tab]').forEach(function (btn) {
      var on = Number(btn.getAttribute('data-attr-tab')) === state.attrIndex;
      btn.classList.toggle('is-active', on);
      btn.setAttribute('aria-selected', on ? 'true' : 'false');
    });
  }

  function syncScrollSpy() {
    spyRaf = 0;
    if (!report || state.loading || state.error) return;

    // 一级 / 二级页签 / 二级tab / 三级tab 吸顶投影
    var bar = document.getElementById('pageTabs');
    if (bar) bar.classList.toggle('is-stuck', (window.pageYOffset || 0) > 0);
    var sticky = document.getElementById('attrSticky');
    if (sticky) sticky.classList.toggle('is-stuck', sticky.getBoundingClientRect().top <= pageTabsHeight() + 1);
    var subTop = subTabsTop();
    var l3Top = l3TabsTop();
    var anySubStuck = false;
    var anyL3Stuck = false;
    queryAll('[data-sub-tabs]').forEach(function (el) {
      var s = isPinned(el, subTop);
      el.classList.toggle('is-stuck', s);
      anySubStuck = anySubStuck || s;
    });
    queryAll('[data-l3-tabs]').forEach(function (el) {
      var s = isPinned(el, l3Top);
      el.classList.toggle('is-stuck', s);
      anyL3Stuck = anyL3Stuck || s;
    });
    // 吸顶层叠：仅最下一层带阴影，上方各层去掉阴影（一级与二级之间不留分割线）
    if (sticky) sticky.classList.toggle('has-below', anySubStuck);
    queryAll('[data-sub-tabs]').forEach(function (el) {
      el.classList.toggle('has-below', anyL3Stuck);
    });

    // 一级：滚动切换当前页面区块
    var topKey = currentTopKey();
    if (topKey !== state.topTab) {
      state.topTab = topKey;
      updateActiveTopTab();
    }
    // 二级：滚动切换当前验号分类区块
    var idx = currentAttrIndex();
    if (idx !== state.attrIndex) {
      state.attrIndex = idx;
      updateActiveAttrTab();
    }
    // 二级tab（子 tab）：滚动切换当前二级标题区块
    var subKey = currentSubKey();
    if (subKey !== state.subKey) {
      state.subKey = subKey;
      updateActiveSubTab();
    }
    // 三级 tab：滚动切换当前三级标题分组
    var l3Key = currentL3Key();
    if (l3Key !== state.l3Key) {
      state.l3Key = l3Key;
      updateActiveL3Tab();
    }
  }

  function onScroll() {
    if (spyRaf) return;
    spyRaf = window.requestAnimationFrame(syncScrollSpy);
  }

  /* ---------- 事件 ---------- */
  document.addEventListener('click', function (e) {
    var devBtn = e.target.closest('[data-device]');
    if (devBtn) {
      setDevice(devBtn.getAttribute('data-device'));
      return;
    }
    var topBtn = e.target.closest('[data-top-tab]');
    if (topBtn) {
      var key = topBtn.getAttribute('data-top-tab');
      state.topTab = key;
      updateActiveTopTab();
      var block = document.querySelector('[data-top-block="' + key + '"]');
      if (block) smoothTo(block, pageTabsHeight());
      return;
    }
    var attrBtn = e.target.closest('[data-attr-tab]');
    if (attrBtn) {
      var idx = Number(attrBtn.getAttribute('data-attr-tab'));
      state.attrIndex = idx;
      updateActiveAttrTab();
      var attrBlock = document.querySelector('[data-attr-block="' + idx + '"]');
      if (attrBlock) smoothTo(attrBlock, pageTabsHeight() + stickyHeight());
      return;
    }
    var subBtn = e.target.closest('[data-sub-tab]');
    if (subBtn) {
      var subKey = subBtn.getAttribute('data-sub-tab');
      state.subKey = subKey;
      updateActiveSubTab();
      var subBlock = document.querySelector('[data-sub-block="' + subKey + '"]');
      if (subBlock) smoothTo(subBlock, subTabsTop() + subTabsHeight());
      return;
    }
    var l3Btn = e.target.closest('[data-l3-tab]');
    if (l3Btn) {
      var l3Key = l3Btn.getAttribute('data-l3-tab');
      state.l3Key = l3Key;
      updateActiveL3Tab();
      var l3Block = document.querySelector('[data-l3-block="' + l3Key + '"]');
      if (l3Block) smoothTo(l3Block, l3TabsTop() + l3TabsHeight() + 6);
      return;
    }
    var cardBtn = e.target.closest('[data-card]');
    if (cardBtn) {
      var item = findItem(cardBtn.getAttribute('data-section'), cardBtn.getAttribute('data-card'));
      if (item) {
        lastFocused = cardBtn;
        state.modalCard = item;
        renderModal();
      }
      return;
    }
    if (e.target.closest('[data-close-modal]')) {
      state.modalCard = null;
      renderModal();
      return;
    }
    if (e.target.closest('[data-retry]')) {
      load();
      return;
    }
    var toastBtn = e.target.closest('[data-toast]');
    if (toastBtn) {
      showToast(toastBtn.getAttribute('data-toast'));
      return;
    }
    if (e.target.closest('[data-scroll-top]')) {
      window.scrollTo({ top: 0, behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
      return;
    }
  });

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && state.modalCard) {
      state.modalCard = null;
      renderModal();
    }
  });

  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);

  /* ---------- PC / H5 原型切换（H5 在手机框内以 iframe 加载 h5.html） ---------- */
  function setDevice(mode) {
    var isH5 = mode === 'h5';
    document.body.classList.toggle('is-h5', isH5);
    queryAll('[data-device]').forEach(function (b) {
      var on = b.getAttribute('data-device') === mode;
      b.classList.toggle('is-active', on);
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
    var frame = document.getElementById('h5Frame');
    if (isH5 && frame && !frame.getAttribute('src')) frame.setAttribute('src', 'h5.html');
    window.scrollTo(0, 0);
  }

  /* ---------- 启动 ---------- */
  async function load() {
    state.loading = true;
    state.error = '';
    state.modalCard = null;
    renderSiteHead();
    renderProductArea();
    renderTopTabs();
    renderPanel();
    renderModal();
    renderFloatBar();
    try {
      var res = await Api.fetchGoodsDetail('201612633485619');
      if (!res || res.code !== 0 || !res.data) throw new Error('返回数据异常');
      report = res.data;
      state.loading = false;
      state.subKey = subTabsData()[0].key;
      state.l3Key = firstL3Key();
      renderSiteHead();
      renderProductArea();
      renderTopTabs();
      renderPanel();
      onScroll();
    } catch (err) {
      report = null;
      state.loading = false;
      state.error = '数据加载失败：' + (err && err.message ? err.message : '未知错误');
      renderPanel();
    }
  }

  window.addEventListener('DOMContentLoaded', load);
})();
