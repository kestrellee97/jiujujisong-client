const api = require('../../utils/api');
const cartUtil = require('../../utils/cart');
const util = require('../../utils/util');

const HISTORY_KEY = 'jiuxiaoer_search_history';
const MAX_HISTORY = 10;

Page({
  data: {
    keyword: '',
    history: [],
    hotKeywords: [
      '青岛啤酒', '茅台', '五粮液', '百威',
      '红星二锅头', '拉菲', '百利甜', '杰克丹尼',
      '科罗娜', '1664白啤'
    ],
    hasSearched: false,
    results: [],
    loading: false,
    noMore: false,
    page: 1,
    pageSize: 20
  },

  onLoad() {
    this.loadHistory();
    // 创建防抖搜索函数（绑定 this）
    this._debouncedSearch = util.debounce(this._triggerSearch.bind(this), 400);
  },

  /**
   * 加载搜索历史
   */
  loadHistory() {
    try {
      const history = wx.getStorageSync(HISTORY_KEY) || [];
      this.setData({ history });
    } catch (e) {}
  },

  /**
   * 保存搜索关键词到历史
   */
  saveHistory(keyword) {
    let history = this.data.history.filter(k => k !== keyword);
    history.unshift(keyword);
    if (history.length > MAX_HISTORY) history = history.slice(0, MAX_HISTORY);

    this.setData({ history });
    try {
      wx.setStorageSync(HISTORY_KEY, history);
    } catch (e) {}
  },

  /**
   * 清空历史
   */
  clearHistory() {
    wx.showModal({
      title: '提示',
      content: '确定清空搜索历史？',
      success: (res) => {
        if (res.confirm) {
          this.setData({ history: [] });
          try {
            wx.removeStorageSync(HISTORY_KEY);
          } catch (e) {}
        }
      }
    });
  },

  /**
   * 输入框实时输入 —— 防抖触发云函数搜索
   */
  onInput(e) {
    const keyword = e.detail.value;
    this.setData({ keyword });

    if (!keyword.trim()) {
      // 关键词清空，回到初始状态
      this.setData({ hasSearched: false, results: [], page: 1, noMore: false });
      return;
    }

    // 防抖调用云函数搜索
    this._debouncedSearch();
  },

  /**
   * 防抖内部触发的搜索（不保存历史，仅展示结果）
   */
  _triggerSearch() {
    const keyword = this.data.keyword.trim();
    if (!keyword) return;

    this.setData({
      hasSearched: true,
      results: [],
      page: 1,
      noMore: false
    });
    this.doSearch();
  },

  /**
   * 确认搜索（按键盘搜索按钮 / 点击热搜标签）—— 保存历史
   */
  onSearch() {
    const keyword = this.data.keyword.trim();
    if (!keyword) return;

    this.saveHistory(keyword);
    this.setData({
      hasSearched: true,
      results: [],
      page: 1,
      noMore: false
    });
    this.doSearch();
  },

  /**
   * 执行搜索（调用 getProducts 云函数）
   */
  doSearch() {
    if (this.data.loading || this.data.noMore) return;

    const app = getApp();
    const warehouse = app.globalData.currentWarehouse;

    this.setData({ loading: true });

    api.getProducts({
      warehouseId: warehouse ? warehouse._id : '',
      keyword: this.data.keyword.trim(),
      page: this.data.page,
      pageSize: this.data.pageSize
    }).then(data => {
      const products = data.list || data || [];
      this.setData({
        results: this.data.page === 1 ? products : [...this.data.results, ...products],
        loading: false,
        noMore: products.length < this.data.pageSize,
        page: this.data.page + 1
      });
    }).catch(() => {
      this.setData({ loading: false });
    });
  },

  /**
   * 点击热搜/历史标签
   */
  onTapTag(e) {
    const keyword = e.currentTarget.dataset.keyword;
    this.setData({ keyword });
    this.onSearch();
  },

  /**
   * 清除搜索关键词
   */
  onClear() {
    this.setData({
      keyword: '',
      hasSearched: false,
      results: [],
      page: 1,
      noMore: false
    });
  },

  /**
   * 取消搜索，返回上一页
   */
  onCancel() {
    wx.navigateBack();
  },

  /**
   * 触底加载更多搜索结果
   */
  onReachBottom() {
    if (this.data.hasSearched) {
      this.doSearch();
    }
  },

  /**
   * 搜索结果中加入购物车（product-card 触发 addcart 事件）
   */
  onAddCart(e) {
    const { product } = e.detail || {};
    if (product) {
      const app = getApp();
      const warehouseId = app.globalData.currentWarehouse ? app.globalData.currentWarehouse._id : '';
      cartUtil.addToCart(product, 1, warehouseId);
    }
  },

  /**
   * 点击商品跳转详情
   */
  goProduct(e) {
    const { id } = e.currentTarget.dataset;
    wx.navigateTo({ url: `/pages/product/product?id=${id}` });
  }
});

console.log('Updated: pages/search/search.js');
