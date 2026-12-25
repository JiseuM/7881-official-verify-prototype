/* mock-h5.js — H5 端页面数据（复用 mock.js 的 DB，头部与验号内容按线上 H5 截图补充）
 * H5 一级页签：官方验号 / 商品截图 / 商品信息 / 交流群 / 相似账号（锚点目录）
 * 官方验号层级与 PC 一致：二级页签（成长型资产…）→ 二级tab（神装 / 特效枪）→ 三级tab（分组）→ 道具列表
 * 截图未展示的分类（时装 / 武器皮肤 / 载具 / 战备）直接复用 PC 的 mock 数据
 */
(function (global) {
  'use strict';

  var DB = global.DB;
  var SEQ = 0;

  /* 截图中的特效枪：名称 / 等级 / 使用的道具切片 */
  var GUNS = [
    ['M416-至情至圣', 9, 'akm-pink'],
    ['AKM-炫紫旋律', 7, 'scar-violet'],
    ['破片手榴弹-热量炸弹', 7, 'akm-pink'],
    ['AUG-星之夜岸', 6, 'scar-violet'],
    ['SCAR-L-纯梦嫁纱', 6, 'scar-violet'],
    ['AA12-G-其乐融融', 5, 'akm-pink'],
    ['ACE32-萌骑漫游', 5, 'scar-violet'],
    ['AKM-绿萝繁花', 5, 'akm-pink']
  ];

  function mk(name, level, art, tone, type, category) {
    SEQ += 1;
    return {
      id: 'h5-' + SEQ,
      name: name,
      level: level || '',
      art: 'assets/items/' + art + '.png',
      tone: tone || 'violet',
      type: type || '',
      category: category || ''
    };
  }

  function group(id, title, items) {
    return { id: id, title: title, items: items || [] };
  }

  /* owned 由分组内道具自动统计，label 为「神装(1)」「特效枪(25)」 */
  function opt(id, title, total, groups) {
    var owned = 0;
    groups.forEach(function (g) { owned += g.items.length; });
    return { id: id, label: title + '(' + owned + ')', title: title, owned: owned, total: total, groups: groups };
  }

  var guns = [];
  for (var i = 0; i < 25; i++) {
    var g = GUNS[i % GUNS.length];
    guns.push(mk(g[0], g[1], g[2], 'violet', '特效枪 · ' + g[0].split('-')[0], '成长型资产 · 特效枪'));
  }

  /* 成长型资产（截图 1:1）：神装(1/28) → 角色神装(1) / 载具神装(0)；特效枪(25/321) → 突击步枪 / 射手步枪 */
  var growth = {
    id: 't1',
    label: '成长型资产',
    sections: [{
      id: 't1-s1',
      options: [
        opt('o1', '神装', 28, [
          group('g1', '角色神装', [mk('灵驹仙姬-云歌', 3, 'huan-yin', 'red', '神装 · 角色', '成长型资产 · 神装')]),
          group('g2', '载具神装', [])
        ]),
        opt('o2', '特效枪', 321, [
          group('g1', '突击步枪', guns.slice(0, 13)),
          group('g2', '射手步枪', guns.slice(13))
        ])
      ]
    }]
  };

  global.H5DB = {
    topbar: { viewers: '2人正在浏览', buyer: '买家**2901 浏览中' },
    product: {
      price: '2876.00',
      want: '1人想要',
      valueTag: '性价比83',
      title: '【红装:1个 粉装:14个 特效枪:25个 普通载具:3个 飞行器:10个 套装数:215 枪皮数:365 段位: 英勇黄金 王牌印记:12 收藏家:无】',
      attrs: [
        { icon: 'apple', text: '苹果QQ' },
        { icon: 'check', text: 'QQ区/QQ服' },
        { icon: 'check', text: '不可二次' },
        { icon: 'check', text: '热力值121641' }
      ],
      services: ['找回包赔', '人脸包赔', '无货赔付', '官方验号'],
      blaze: '6',
      baobar: { title: '找回包赔', text: '最低可获110%赔付金额' }
    },
    advantages: {
      title: '账号优势',
      label: '商品亮点',
      badge: 'X12',
      tags: ['第五大道', '冥河战士', '8号机', '奇异狩猎者', '都市猎人', '浪漫天命', '暗影哥特', '巧克力三姐妹']
    },
    seller: {
      title: '卖家说',
      more: '展开全部',
      text: '【LHPD2248】【店主推荐】 浪漫天命/赤蝎/都市/老木乃伊/金鞋/奇异狩猎者/暗影哥特/巧克力三姐妹/发光眼罩/地铁满天星/101/四级幻音九尾/金曜/新101',
      note: '*卖家自主行为，真实数据以最终验号为准'
    },
    header: {
      notice: '数据来源于发布，一切请以订单截图为准',
      note: '注：仅展示紫装及以上物品'
    },
    topTabs: [
      { key: 'verify', label: '官方验号' },
      { key: 'shots', label: '商品截图' },
      { key: 'info', label: '商品信息' },
      { key: 'group', label: '交流群' },
      { key: 'similar', label: '相似账号' }
    ],
    attrTabs: [growth].concat(DB.attrTabs.slice(1)),
    shotsTitle: '商品截图',
    shotsNote: '以下截图由卖家发布时上传，仅供参考',
    infoTitle: '商品信息',
    goodsInfo: DB.goodsInfo,
    group: DB.group,
    similar: DB.similar
  };
})(window);
