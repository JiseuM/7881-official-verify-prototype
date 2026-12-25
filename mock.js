/* mock.js — 单一数据源（原型 mock，接口契约见 api.js）
 * 页面：和平精英商品详情页（1:1 参照截图）
 *   - 顶部：站点栏 / 搜索头 / 面包屑
 *   - 商品卡（主图 + 找回包赔 + 价格 + 服务保障 + 属性 + 操作按钮）
 *   - 账号优势 / 商品标题（卖家说）
 *   - 一级页签：官方验号 / 商品详情 / 交易流程 / 交流群 / 相似账号
 *   - 官方验号 → 二级页签：成长型资产 / 时装 / 武器皮肤 / 载具 / 战备
 *   - 二级页签 → 二级标题（神装 / 特效枪 ...）→ 二级tab（神装(1) / 特效枪(28)）
 *   - 二级标题区块 → 三级tab（角色神装 / 载具神装 ...）+ 三级标题 → 道具列表
 * 默认数据对齐截图：成长型资产 → 神装(1) / 特效枪(28) → 神装(1/28) → 幻音九尾-璃(4级)
 */
(function (global) {
  'use strict';

  /* 道具资料库：key 与 assets/items/<key>.png 一一对应
   * badge 仅用于详情弹窗展示（卡片角标已含在切片资源内） */
  var ART = {
    'empty-purple': {},
    'empty-red': {},
    'car-pink-badge3': {
      name: '法拉Purosangue(纽博格林银)',
      badge: '3级',
      type: '载具皮肤 · 轿车',
      rarity: '粉色品质',
      desc: '法拉利联名超跑皮肤，纽博格林银涂装，附带专属出场动画。'
    },
    'helmet-pink-badge22': {
      name: '虎虎生威头盔(3级)',
      badge: '22级',
      type: '头盔皮肤 · 3级头',
      rarity: '粉色品质',
      desc: '虎年主题三级头盔，红金配色，护目镜为金色边框。'
    },
    'bunny-pink': {
      name: '萌物绒绒飞行器',
      type: '飞行器皮肤',
      rarity: '粉色品质',
      desc: '白色绒毛小兔造型飞行器，随角色升空展示。'
    },
    'eva-pink': {
      name: '角色-初号机 觉醒 Ver.',
      type: '角色时装',
      rarity: '粉色品质',
      desc: '初号机主题连体时装，紫色机体涂装，带光环头饰。'
    },
    'akm-pink': {
      name: 'AKM-甜心宝贝',
      type: '枪械皮肤 · 突击步枪',
      rarity: '粉色品质',
      desc: 'AKM 甜心宝贝皮肤，玫瑰金枪身搭配红色挂饰。'
    },
    'car-pink': {
      name: '法拉Purosangue(纽博格林银)',
      type: '载具皮肤 · 轿车',
      rarity: '粉色品质',
      desc: '法拉利联名超跑皮肤，纽博格林银涂装，附带专属出场动画。'
    },
    'helmet-pink': {
      name: '虎虎生威头盔(3级)',
      type: '头盔皮肤 · 3级头',
      rarity: '粉色品质',
      desc: '虎年主题三级头盔，红金配色，护目镜为金色边框。'
    },
    'scar-violet': {
      name: 'SCAR-L-魔童闹海 哪吒',
      type: '枪械皮肤 · 射手步枪',
      rarity: '紫色品质',
      desc: '哪吒主题 SCAR-L 皮肤，火焰纹饰与金红配色。'
    },
    'ferrari-violet': {
      name: '法拉利LaFerrari(摩德纳黄)',
      type: '载具皮肤 · 超跑',
      rarity: '紫色品质',
      desc: 'LaFerrari 经典摩德纳黄涂装，流线车身与黑色轮毂。'
    },
    'pineapple-violet': {
      name: '甜蜜菠萝头盔(3级)',
      type: '头盔皮肤 · 3级头',
      rarity: '紫色品质',
      desc: '菠萝造型三级头盔，黄色果皮纹理与绿色叶冠。'
    },
    'horse-violet': {
      name: '马上有福飞行器',
      type: '飞行器皮肤',
      rarity: '紫色品质',
      desc: '米色卡通小马飞行器，背部红色鞍座。'
    },
    'deer-violet': {
      name: '彩虹鹿灵套装',
      type: '角色时装',
      rarity: '紫色品质',
      desc: '鹿灵主题套装，幻彩晶石质感，带鹿角头饰。'
    },
    'huan-yin': {
      name: '幻音九尾-璃',
      badge: '4级',
      type: '神装 · 角色',
      rarity: '红色神装',
      desc: '幻音九尾-璃 红色角色神装，4 级，白粉配色，附带九尾与专属出场展示。'
    }
  };

  function toneOf(art) {
    if (art === 'empty-red') return 'red';
    if (art === 'huan-yin') return 'crimson';
    return art.slice(-7) === '-violet' ? 'violet' : 'pink';
  }

  var SEQ = 0;

  function mkItem(art, tags, category) {
    var meta = ART[art] || {};
    SEQ += 1;
    return {
      id: 'it' + SEQ,
      art: 'assets/items/' + art + '.png',
      name: meta.name || '',
      badge: meta.badge || '',
      tone: toneOf(art),
      type: meta.type || '',
      rarity: meta.rarity || '',
      desc: meta.desc || '',
      category: category || '',
      tags: tags || []
    };
  }

  function cycle(list, n, tags, category) {
    var out = [];
    for (var i = 0; i < n; i++) out.push(mkItem(list[i % list.length], tags, category));
    return out;
  }

  /* 三级分组：每个选项（二级标题区块）下挂两个分组，对应「三级 tab + 三级标题」 */
  function mkGroup(id, title, items) {
    return { id: id, label: title + '(' + items.length + ')', title: title, items: items || [] };
  }

  /* 选项（二级标题区块）：神装 / 特效枪 ...，owned 由分组内的道具自动统计 */
  function mkOpt(id, title, total, groups) {
    var owned = 0;
    groups.forEach(function (g) { owned += g.items.length; });
    return { id: id, label: title + '(' + owned + ')', title: title, owned: owned, total: total, groups: groups };
  }

  /* 分区：options 为二级 tab（子 tab）对应的区块，items 为所有分组道具的扁平集合（供弹窗查找） */
  function section(id, options) {
    var items = [];
    options.forEach(function (o) {
      o.groups.forEach(function (g) {
        g.items.forEach(function (it) { items.push(it); });
      });
    });
    return { id: id, options: options, items: items };
  }

  /* ---------- 二级页签数据 ---------- */

  /* 成长型资产（截图 1:1）：二级tab 神装(1) 默认 → 二级标题 神装(1/28) → 三级tab 角色神装(1) / 载具神装(0)
   * → 三级标题 角色神装 → 幻音九尾-璃；特效枪(28) 及其余页签截图为 mock */
  var sGrowth = section('t1-s1', [
    mkOpt('o1', '神装', 28, [
      mkGroup('g1', '角色神装', [mkItem('huan-yin', [], '成长型资产 · 神装')]),
      mkGroup('g2', '载具神装', [])
    ]),
    mkOpt('o2', '特效枪', 28, [
      mkGroup('g1', '突击步枪', cycle(['akm-pink'], 14, [], '成长型资产 · 特效枪')),
      mkGroup('g2', '射手步枪', cycle(['scar-violet'], 14, [], '成长型资产 · 特效枪'))
    ])
  ]);

  /* 以下 4 个页签截图未展示内容，用 mock 数据保持同样的层级与交互 */
  var sDress = section('t2-s1', [
    mkOpt('o1', '粉装', 6, [
      mkGroup('g1', '粉色时装', cycle(['eva-pink', 'deer-violet'], 4, [], '时装 · 粉装')),
      mkGroup('g2', '粉色飞行器', cycle(['bunny-pink'], 2, [], '时装 · 粉装'))
    ]),
    mkOpt('o2', '套装', 4, [
      mkGroup('g1', '角色套装', cycle(['eva-pink'], 2, [], '时装 · 套装')),
      mkGroup('g2', '主题套装', cycle(['deer-violet'], 2, [], '时装 · 套装'))
    ])
  ]);

  var sWeapon = section('t3-s1', [
    mkOpt('o1', '枪皮', 8, [
      mkGroup('g1', '突击步枪', cycle(['akm-pink'], 4, [], '武器皮肤 · 枪皮')),
      mkGroup('g2', '射手步枪', cycle(['scar-violet'], 4, [], '武器皮肤 · 枪皮'))
    ]),
    mkOpt('o2', '近战', 4, [
      mkGroup('g1', '近战武器', cycle(['akm-pink'], 2, [], '武器皮肤 · 近战')),
      mkGroup('g2', '特殊近战', cycle(['scar-violet'], 2, [], '武器皮肤 · 近战'))
    ])
  ]);

  var sVehicle = section('t4-s1', [
    mkOpt('o1', '载具', 1, [
      mkGroup('g1', '轿车', [mkItem('car-pink', [], '载具 · 载具')]),
      mkGroup('g2', '超跑', [])
    ]),
    mkOpt('o2', '飞行器', 8, [
      mkGroup('g1', '单人飞行器', cycle(['bunny-pink'], 4, [], '载具 · 飞行器')),
      mkGroup('g2', '双人飞行器', cycle(['horse-violet'], 4, [], '载具 · 飞行器'))
    ])
  ]);

  var sGear = section('t5-s1', [
    mkOpt('o1', '头盔', 3, [
      mkGroup('g1', '三级头盔', cycle(['helmet-pink', 'helmet-pink-badge22'], 2, [], '战备 · 头盔')),
      mkGroup('g2', '装饰头盔', cycle(['pineapple-violet'], 1, [], '战备 · 头盔'))
    ]),
    mkOpt('o2', '物资', 4, [
      mkGroup('g1', '背包物资', cycle(['bunny-pink', 'horse-violet'], 2, [], '战备 · 物资')),
      mkGroup('g2', '其他物资', cycle(['akm-pink', 'scar-violet'], 2, [], '战备 · 物资'))
    ])
  ]);

  var attrTabs = [
    { id: 't1', label: '成长型资产', sections: [sGrowth] },
    { id: 't2', label: '时装', sections: [sDress] },
    { id: 't3', label: '武器皮肤', sections: [sWeapon] },
    { id: 't4', label: '载具', sections: [sVehicle] },
    { id: 't5', label: '战备', sections: [sGear] }
  ];

  /* ---------- 页面数据 ---------- */
  var DB = {
    site: {
      user: '用户_3304',
      links: [
        { label: '首页' },
        { label: '订单处理中心', hot: true },
        { label: '提现', hot: true },
        { label: '个人中心' },
        { label: '买家中心', caret: true },
        { label: '卖家中心', caret: true },
        { label: '收货中心', caret: true },
        { label: '商家服务', caret: true },
        { label: '服务中心', caret: true }
      ]
    },
    search: {
      game: '和平精英',
      placeholder: '商品编号或关键词',
      btn: '搜 索',
      hot: ['冥河战士', '怪诞乔克', 'AUG-星梦奇缘', '雪国幻梦', '沙丘之主-图卡盟', '梦幻火箭', '老版火箭少女101', '都市猎人']
    },
    breadcrumb: ['首页', '和平精英', '游戏官方', '账号', '苹果QQ', 'QQ区', 'QQ服'],
    product: {
      image: 'assets/main-goods.png',
      imageAlt: '和平精英账号展示图：幻音九尾-璃等多套时装、枪皮与载具',
      id: '201612633485619',
      updated: '12小时前更新',
      banner: {
        title: '找回包赔',
        coBrand: '7881 × 中国平安保险合作',
        avatar: 'assets/avatar.png'
      },
      price: '1906.00',
      valueTag: '性价比 138',
      server: 'QQ区/QQ服',
      services: ['找回包赔', '人脸包赔', '无货赔付', '官方验号'],
      attrs: [
        { v: '苹果QQ', l: '登录方式' },
        { v: '无防沉迷', l: '防沉迷' },
        { v: '不可二次', l: '能否二次' },
        { v: '不朽星钻(不朽星钻Ⅰ)', l: '段位' },
        { v: '28', l: '特效枪数' },
        { v: '1', l: '载具数' },
        { v: '297', l: '套装数' },
        { v: '412', l: '枪皮数' },
        { v: '155472', l: '热力值' },
        { v: '29', l: '王牌印记数' },
        { v: '非满天赋', l: '地铁天赋' },
        { v: '无(无)', l: '收藏家' }
      ]
    },
    advantages: {
      title: '账号优势',
      label: '商品亮点',
      badge: 'X5',
      tags: ['洛天依', '梦幻火箭', '都市猎人', '派对舞王', 'M416-心之恋语']
    },
    goodsTitle: {
      title: '商品标题',
      tags: '【红装:1个 粉装:25个 特效枪:28个 普通载具:1个 飞行器:8个 套装数:297 枪皮数:412 段位:不朽星钻（不朽星钻Ⅰ） 王牌印记数:29】',
      sellerLabel: '卖家说',
      sellerText: '【LHPD2228】【店主推荐】四级幻音九尾/新101/浪漫天命/都市/金曜/暗影哥特/巧克力三姐妹/地狱满天赋苹果手Q-历史Z高段位：超级王牌20星-1神装-25粉装-28特效枪-1载具-14粉色飞行器-***热力值-29王牌印记-297套装-412枪皮【红色神装等级】：幻音九尾-璃(四级) 【红色角色神装】：幻音九尾-璃 【热门品类】：粉装-梦幻火箭，套装-浪漫天命，套装-都市猎人，套装...',
      note: '*卖家自主行为，真实数据以最终验号为准'
    },
    header: {
      title: '本账号已通过官方验号',
      disclaimer: '数据来源于发布，一切请以订单截图为准'
    },
    topTabs: [
      { key: 'verify', label: '官方验号' },
      { key: 'goods', label: '商品详情' },
      { key: 'flow', label: '交易流程' },
      { key: 'group', label: '交流群' },
      { key: 'similar', label: '相似账号' }
    ],
    attrTabs: attrTabs,
    /* 商品详情（截图 1:1）：基础信息 5 列宫格 + 资产明细行 + 买家上传截图 */
    goodsInfo: {
      baseLabel: '基础信息',
      base: [
        [['防沉迷', '无防沉迷'], ['能否二次', '不可二次'], ['段位', '不朽皇冠(不朽星钻1)'], ['特效枪数', '28'], ['载具数', '1']],
        [['套装数', '297'], ['枪皮数', '412'], ['战力值', '155472'], ['王牌印记', '29'], ['地铁逃生', '非满天星']],
        [['收藏度', '无(元)'], ['传闻印记', '0'], ['卓越印记', '0'], ['绝世印记', '0']]
      ],
      rows: [
        { label: '红装', value: '幻音九尾-璃(幻音九尾-璃4级)' },
        { label: '粉装', value: '夜莺箴言,迷蝶旗袍,向日葵,童话绮猫,冷逐罗丽,天使彩虹糖,狩月师,清月旋律,香水柠檬,深海曼妙,宝贝奶油派,天神智恒,彩虹甜喵,山澜鹿灵,梦幻火箭,甜心巧克力,洛天依,精灵辫链,琉璃脉冲,彩虹鹿灵,舞者迷情,草莓生巧,甜色·暖光,极致幻想,星之辉岸' },
        { label: '优秀套装', value: '派对舞王,潮编小黄鸭,纯白誓言,大橘为重,甜蜜时刻,落漫波比,雪山精灵,萌神柯基,浪漫天命,龟仙人,仓鼠灰灰,摇滚狂鲨,都市猎人' },
        { label: '特效枪', value: '轻型追击炮-酷夏炎煌(轻型追击炮-酷夏炎煌2级),Vector-疾风之羽(Vector-疾风之羽4级),AKS-74U-贪灵之息(AKS-74U-贪灵之息5级),UMP45-萌萌冒险(UMP45-萌萌冒险5级),M416-心动恋语(M416-心动恋语5级),AWM-橘柚核心(AWM-橘柚核心5级),P90-诸神-啵啵(P90-诸神-啵啵5级),AUG-星之夜华(AUG-星之夜华3级),AKM-暗月星律(AKM-暗月星律4级),AKM-横袖唤心(AWM-横袖唤心5级),DP-28-闪电突袭(DP-28-闪电突袭5级),DP-28-霓虹诱惑(DP-28-霓虹诱惑5级),M249-彩虹甜喵(M249-彩虹甜喵7级),AKM-次世代精灵(AKM-次世代精灵6级),ARX-神秘缠绕(ARX-神秘缠绕5级),DP-28-蜜糖电波(MG3-洛神传说6级),GROZA-幻梦火箭(GROZA-幻梦火箭5级),M249-极速横压(M249-极速横压3级),SPAS-12-雷诺战警(SPAS-12-雷诺战警5级),SCAR-L-幻梦火箭(SCAR-L-幻梦火箭5级),M416-剑灵(M416-剑灵3级),Kar98K-已已如意(Kar98K-已已如意5级)' },
        { label: '普通载具', value: '保时捷918Spyder(液态银)' },
        { label: '可升级载具', value: '无(无)' },
        { label: '飞行器', value: '伏魔团飞行器,梦幻火箭飞行器,幻光九尾飞行器,极恋泰锋飞行器,清月旋律飞行器,心之恋语飞行器,春暖花开飞行器,彩虹独角兽飞行器' },
        { label: '降落伞', value: '阙萝青缨降落伞,鸢尾花舞降落伞,晴夜玫瑰降落伞,马卡龙降落伞,繁花小夜曲降落伞,神秘黑猫降落伞,橘柚核心降落伞,甜心娃娃降落伞,暗夜鲨鱼降落伞,四至焕新降落伞,蜜语级猫降落伞,春暖花开降落伞,彩虹甜喵降落伞,萌物绒绒降落伞,冷凌萝丽降落伞,王眸四分卫降落伞,星之辉岸降落伞,春水柠檬降落伞,百万伏特降落伞,流星晓晓降落伞,梦幻火箭降落伞,深海曼妙降落伞,甜蜜蜜的降落伞,龙龙拽拽降落伞,林间仙鹿降落伞,第五大道降落伞,甜心宝贝降落伞' },
        { label: '优秀动作', value: '无' },
        { label: '地铁传世武器', value: '无' }
      ],
      uploadText: '买家上传截图',
      shots: [
        { src: 'assets/goods-shot-1.jpg', alt: '官方验号截图 1' },
        { src: 'assets/goods-shot-2.jpg', alt: '官方验号截图 2' }
      ]
    },
    /* 交易流程（截图 1:1）：顶部六步流程 + 明细列表 */
    flow: {
      titleMain: '账号交易',
      titleAccent: '流程',
      subtitle: '专业客服全程协助，确保交易安全',
      notice: '交易须知',
      steps: [
        { icon: 'order', name: '下单', title: '选号下单', text: '立即购买后，根据平台指引进行付款，在线支付完成' },
        { icon: 'chat', name: '拉群', title: '进群交易', text: '支付完成后，系统自动拉起交易群聊（包含：买家、卖家、平台客服），由平台客服引导买卖双方进行交易' },
        { icon: 'check', name: '验号', title: '买家验号', text: '客服协助买家进行验号，过程中有问题及时反馈到群内' },
        { icon: 'swap', name: '换绑', title: '双方换绑', text: '根据客服引导对交易账号进行换绑，不同游戏等待时间不同（微信区换绑时间为3-7天）' },
        { icon: 'sign', name: '签署合同', title: '签署合同', text: '依据本次交易内容及包赔服务进行协议签署，确保交易安全' },
        { icon: 'pay', name: '放款', title: '放款完成', text: '依据合同约定，由平台放款给卖家（包赔单立即到账，其他类型延迟24小时到账）' }
      ]
    },
    group: {
      title: '交流群',
      subtitle: '与更多玩家交流账号交易经验',
      groups: [
        { name: '和平精英交易交流群', id: 'QQ群 623456789', tip: '加群请备注「7881」' },
        { name: '7881 账号交易官方群', id: 'QQ群 623456790', tip: '群内不定时发布优惠活动' }
      ]
    },
    similar: {
      title: '相似账号',
      subtitle: '同区服、同段位的其他账号',
      rows: [
        { name: '和平精英 苹果QQ 神装 幻音九尾-璃 28特效枪', price: '¥ 1,906.00' },
        { name: '和平精英 苹果QQ 不朽星钻 297套装 412枪皮', price: '¥ 1,888.00' },
        { name: '和平精英 苹果QQ 超级王牌 1载具 8飞行器', price: '¥ 1,850.00' }
      ]
    }
  };

  global.DB = DB;
})(window);
