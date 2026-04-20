const api = require('../../utils/api');

Page({
  data: {
    tabs: [
      { label: '全部', value: -1 },
      { label: '待支付', value: 0 },
      { label: '待配送', value: 1 },
      { label: '配送中', value: 2 },
      { label: '已完成', value: 3 }
    ],
    activeTab: -1,
    orders: [],
    loading: false,
    noMore: false,
    refreshing: false,
    page: 1,
    pageSize: 10
  },

  onLoad(options) {
    if (options.status !== undefined) {
      this.setData({ activeTab: parseInt(options.status, 10) });
    }
  },

  onShow() {
    this.refresh();
  },

  /**
   * Tab 切换（注意 dataset 传来的 value 是字符串，需转为数字比较）
   */
  onTabChange(e) {
    const value = parseInt(e.currentTarget.dataset.value, 10);
    if (value === this.data.activeTab) return;
    this.setData({
      activeTab: value,
      orders: [],
      page: 1,
      noMore: false
    });
    this.loadOrders();
  },

  /**
   * 下拉刷新
   */
  onRefresh() {
    this.setData({ refreshing: true });
    this.refresh();
  },

  refresh() {
    this.setData({ page: 1, noMore: false, orders: [], loading: false });
    this.loadOrders().then(() => {
      this.setData({ refreshing: false });
    }).catch(() => {
      this.setData({ refreshing: false });
    });
  },

  /**
   * 加载订单列表
   */
  loadOrders() {
    if (this.data.loading || this.data.noMore) return Promise.resolve();

    const { activeTab, page, pageSize } = this.data;
    this.setData({ loading: true });

    const params = { page, pageSize };
    if (activeTab >= 0) params.status = activeTab;

    return api.getOrders(params).then(data => {
      const orders = data.list || data || [];
      this.setData({
        orders: page === 1 ? orders : [...this.data.orders, ...orders],
        loading: false,
        noMore: orders.length < pageSize,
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
    this.loadOrders();
  },

  /**
   * 点击订单跳转详情
   */
  goDetail(e) {
    const { id } = e.currentTarget.dataset;
    wx.navigateTo({ url: `/pages/order/detail?id=${id}` });
  },

  /**
   * order-card 组件触发的跳转详情事件
   */
  onGoDetail(e) {
    const { orderId } = e.detail;
    wx.navigateTo({ url: `/pages/order/detail?id=${orderId}` });
  },

  /**
   * 取消订单
   */
  onCancelOrder(e) {
    const { orderId } = e.detail;
    wx.showModal({
      title: '提示',
      content: '确定取消订单？',
      success: (res) => {
        if (res.confirm) {
          api.updateOrderStatus(orderId, 4).then(() => {
            wx.showToast({ title: '订单已取消', icon: 'success' });
            this.refresh();
          }).catch(err => {
            wx.showToast({ title: err.message || '操作失败', icon: 'none' });
          });
        }
      }
    });
  },

  /**
   * 去支付 —— 跳转订单详情页发起支付
   */
  onPayOrder(e) {
    const { orderId } = e.detail;
    // 跳转到订单详情页，在详情页发起微信支付
    wx.navigateTo({ url: `/pages/order/detail?id=${orderId}&action=pay` });
  },

  /**
   * 再来一单 —— 将商品重新加入购物车
   */
  onReorder(e) {
    const { order } = e.detail;
    const cartUtil = require('../../utils/cart');
    const app = getApp();
    const warehouseId = app.globalData.currentWarehouse ? app.globalData.currentWarehouse._id : '';

    if (order && order.products && order.products.length > 0) {
      order.products.forEach(product => {
        cartUtil.addToCart(product, product.quantity || 1, warehouseId);
      });
      wx.showToast({ title: '已加入购物车', icon: 'success' });
      setTimeout(() => {
        wx.switchTab({ url: '/pages/cart/cart' });
      }, 1000);
    } else {
      wx.switchTab({ url: '/pages/cart/cart' });
    }
  },

  goShopping() {
    wx.switchTab({ url: '/pages/index/index' });
  }
});

console.log('Updated: pages/order/list.js');
