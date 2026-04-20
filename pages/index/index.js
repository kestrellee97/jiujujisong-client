const api = require('../../utils/api');
const cartUtil = require('../../utils/cart');
const locationUtil = require('../../utils/location');

Page({
  data: {
    location: {
      city: '北京市',
      address: '正在获取位置信息...'
    },
    warehouse: null,
    banners: [
      { id: 1, image: '/assets/icons/tab-home.png', link: '' },
      { id: 2, image: '/assets/icons/tab-home.png', link: '' },
      { id: 3, image: '/assets/icons/tab-home.png', link: '' }
    ],
    categories: [
      { id: 'beer', name: '啤酒', icon: '🍺' },
      { id: 'baijiu', name: '白酒', icon: '🍶' },
      { id: 'wine', name: '红酒', icon: '🍷' },
      { id: 'spirits', name: '洋酒', icon: '🥃' },
      { id: 'more', name: '更多', icon: '📋' }
    ],
    hotProducts: [],
    loading: false,
    noMore: false,
    page: 1,
    pageSize: 10
  },

  onLoad() {
    const app = getApp();
    // 如果已有位置信息，直接使用
    if (app.globalData.location) {
      this.setData({ location: app.globalData.location });
    }
    if (app.globalData.currentWarehouse) {
      this.setData({ warehouse: app.globalData.currentWarehouse });
      this.loadProducts();
    } else {
      // 仓库尚未就绪，主动触发定位→匹配仓库流程
      // 若 app 正在加载中则等待回调（onWarehouseUpdate），否则主动触发
      if (!app.globalData.location) {
        // app.js 的 getLocation 尚未完成，手动触发一次
        app.getLocation();
      } else {
        // 已有位置但无仓库，重新匹配
        app.matchWarehouse(
          app.globalData.location.latitude,
          app.globalData.location.longitude
        );
      }
    }
  },

  onShow() {
    // 刷新购物车角标
    const cart = cartUtil.getCart();
    cartUtil.notifyCartUpdate(cart);
  },

  onPullDownRefresh() {
    this.setData({ page: 1, noMore: false, hotProducts: [], loading: false });
    this.loadProducts().then(() => {
      wx.stopPullDownRefresh();
    }).catch(() => {
      wx.stopPullDownRefresh();
    });
  },

  // 由app.js调用，位置更新时触发
  onLocationUpdate(location) {
    this.setData({ location });
  },

  // 由app.js调用，仓库匹配完成时触发
  onWarehouseUpdate(warehouse) {
    this.setData({ warehouse });
    this.loadProducts();
  },

  /**
   * 加载热销商品
   */
  loadProducts() {
    if (this.data.loading || this.data.noMore) return Promise.resolve();

    const { warehouse, page, pageSize } = this.data;
    if (!warehouse) return Promise.resolve();

    this.setData({ loading: true });

    return api.getProducts({
      warehouseId: warehouse._id,
      sortBy: 'sales',
      page,
      pageSize
    }).then(data => {
      const products = data.list || data || [];
      this.setData({
        hotProducts: page === 1 ? products : [...this.data.hotProducts, ...products],
        loading: false,
        noMore: products.length < pageSize,
        page: page + 1
      });
    }).catch(() => {
      this.setData({ loading: false });
    });
  },

  /**
   * 点击定位栏
   */
  onTapLocation() {
    wx.showActionSheet({
      itemList: ['重新定位', '手动选择地址'],
      success: (res) => {
        if (res.tapIndex === 0) {
          this.relocate();
        } else {
          this.chooseAddress();
        }
      }
    });
  },

  relocate() {
    wx.showLoading({ title: '定位中...' });
    locationUtil.getCurrentLocation().then(pos => {
      wx.hideLoading();
      const app = getApp();
      app.globalData.location = {
        ...app.globalData.location,
        latitude: pos.latitude,
        longitude: pos.longitude
      };
      app.reverseGeocode(pos.latitude, pos.longitude);
      app.matchWarehouse(pos.latitude, pos.longitude);
    }).catch(() => {
      wx.hideLoading();
      wx.showToast({ title: '定位失败', icon: 'none' });
    });
  },

  chooseAddress() {
    locationUtil.chooseLocation().then(result => {
      const app = getApp();
      const location = {
        latitude: result.latitude,
        longitude: result.longitude,
        address: result.address || result.name,
        city: '北京市',
        district: ''
      };
      app.globalData.location = location;
      this.setData({ location });
      app.matchWarehouse(result.latitude, result.longitude);
    }).catch(() => {});
  },

  /**
   * 跳转搜索页
   */
  goSearch() {
    wx.navigateTo({ url: '/pages/search/search' });
  },

  /**
   * 跳转分类页（先设置全局数据，再 switchTab）
   */
  goCategory(e) {
    const id = e.currentTarget.dataset.id;
    if (id && id !== 'more') {
      // 先设置全局数据，再跳转，避免 switchTab 后全局数据还未写入的时序问题
      getApp().globalData.selectedCategory = id;
    }
    wx.switchTab({ url: '/pages/category/category' });
  },

  /**
   * 点击Banner
   */
  onTapBanner(e) {
    const item = e.currentTarget.dataset.item;
    if (item.link) {
      wx.navigateTo({ url: item.link });
    }
  },

  /**
   * 添加购物车回调（product-card 组件触发）
   */
  onAddCart(e) {
    const { product } = e.detail || {};
    if (product) {
      const app = getApp();
      const warehouseId = app.globalData.currentWarehouse ? app.globalData.currentWarehouse._id : '';
      cartUtil.addToCart(product, 1, warehouseId);
    }
    // 刷新购物车浮窗
    const cartBar = this.selectComponent('cart-bar');
    if (cartBar) cartBar.refreshCart();
  },

  onReachBottom() {
    this.loadProducts();
  }
});

console.log('Updated: pages/index/index.js');
