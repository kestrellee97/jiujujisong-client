const api = require('../../utils/api');
const cartUtil = require('../../utils/cart');

Page({
  data: {
    categoryList: [
      { id: 'beer', name: '啤酒', icon: '🍺' },
      { id: 'baijiu', name: '白酒', icon: '🍶' },
      { id: 'wine', name: '红酒', icon: '🍷' },
      { id: 'spirits', name: '洋酒', icon: '🥃' },
      { id: 'snacks', name: '零食', icon: '🍿' },
      { id: 'food', name: '下酒菜', icon: '🥜' }
    ],
    activeCategory: 'beer',
    sortBy: 'default',
    products: [],
    loading: false,
    noMore: false,
    page: 1,
    pageSize: 10
  },

  onLoad() {
    // 检查是否有来自首页的分类选择（首次进入时）
    const app = getApp();
    if (app.globalData.selectedCategory) {
      this.setData({ activeCategory: app.globalData.selectedCategory });
      app.globalData.selectedCategory = null;
    }
  },

  onShow() {
    // switchTab 不触发 onLoad，每次 show 都要检查全局分类参数
    const app = getApp();
    if (app.globalData.selectedCategory) {
      this.setData({
        activeCategory: app.globalData.selectedCategory,
        products: [],
        page: 1,
        noMore: false,
        sortBy: 'default'
      });
      app.globalData.selectedCategory = null;
    } else {
      // 正常刷新当前分类
      this.setData({ page: 1, noMore: false, products: [] });
    }
    this.loadProducts();
  },

  /**
   * 选择分类（左侧联动）
   */
  onSelectCategory(e) {
    const id = e.currentTarget.dataset.id;
    if (id === this.data.activeCategory) return;
    this.setData({
      activeCategory: id,
      products: [],
      page: 1,
      noMore: false,
      sortBy: 'default'
    });
    this.loadProducts();
  },

  /**
   * 排序切换（价格/销量）
   */
  onSort(e) {
    let sortBy = e.currentTarget.dataset.sort;

    // 价格排序：连续点击在升序/降序间切换
    if (sortBy === 'price') {
      if (this.data.sortBy === 'price_asc') {
        sortBy = 'price_desc';
      } else {
        sortBy = 'price_asc';
      }
    }

    this.setData({
      sortBy,
      products: [],
      page: 1,
      noMore: false
    });
    this.loadProducts();
  },

  /**
   * 加载商品
   */
  loadProducts() {
    if (this.data.loading || this.data.noMore) return;

    const app = getApp();
    const warehouse = app.globalData.currentWarehouse;
    if (!warehouse) {
      wx.showToast({ title: '暂无可用仓库', icon: 'none' });
      return;
    }

    const { activeCategory, sortBy, page, pageSize } = this.data;
    this.setData({ loading: true });

    api.getProducts({
      warehouseId: warehouse._id,
      category: activeCategory,
      sortBy,
      page,
      pageSize
    }).then(data => {
      const products = data.list || data || [];
      this.setData({
        products: page === 1 ? products : [...this.data.products, ...products],
        loading: false,
        noMore: products.length < pageSize,
        page: page + 1
      });
    }).catch(() => {
      this.setData({ loading: false });
    });
  },

  /**
   * 触底加载更多
   */
  onReachBottom() {
    this.loadProducts();
  },

  /**
   * 加入购物车（product-card 组件触发 addcart 事件）
   */
  onAddCart(e) {
    const { product } = e.detail || {};
    if (product) {
      const app = getApp();
      const warehouseId = app.globalData.currentWarehouse ? app.globalData.currentWarehouse._id : '';
      cartUtil.addToCart(product, 1, warehouseId);
    }
    // 刷新购物车浮窗角标
    const cartBar = this.selectComponent('cart-bar');
    if (cartBar) cartBar.refreshCart();
  }
});

console.log('Updated: pages/category/category.js');
