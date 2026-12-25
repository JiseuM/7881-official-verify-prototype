/* api.js — 接口桩层（原型不连接真实后端）
 * 约定：返回 { code: 0, data }，与真实接口同形；替换实现即可接入后端。
 *
 * 待接入接口：
 *   GET /api/goods/{goodsId}/detail
 *   -> { code: 0, data: { site, search, breadcrumb, product, advantages, goodsTitle,
 *                         header, topTabs, attrTabs, goodsInfo, flow, group, similar } }
 */
(function (global) {
  'use strict';

  function delay(ms) {
    return new Promise(function (resolve) { setTimeout(resolve, ms); });
  }

  /**
   * 拉取商品详情页数据
   * @param {string} goodsId 商品 ID
   */
  async function fetchGoodsDetail(goodsId) {
    await delay(260); // 模拟网络耗时，便于展示加载骨架屏
    // TODO: replace with real API —
    // return fetch('/api/goods/' + encodeURIComponent(goodsId) + '/detail').then(function (r) { return r.json(); });
    return {
      code: 0,
      data: {
        goodsId: goodsId,
        site: DB.site,
        search: DB.search,
        breadcrumb: DB.breadcrumb,
        product: DB.product,
        advantages: DB.advantages,
        goodsTitle: DB.goodsTitle,
        header: DB.header,
        topTabs: DB.topTabs,
        attrTabs: DB.attrTabs,
        goodsInfo: DB.goodsInfo,
        flow: DB.flow,
        group: DB.group,
        similar: DB.similar
      }
    };
  }

  global.Api = { fetchGoodsDetail: fetchGoodsDetail };
})(window);
