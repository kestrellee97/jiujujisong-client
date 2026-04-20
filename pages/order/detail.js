const api = require('../../utils/api');
const util = require('../../utils/util');

Page({
  data: {
    orderId: '',
    order: {
      address: {},
      products: [],
      timeline: []
    },
    statusInfo: { text: '', color: '' },
    subtotalText: '0.00',
    discountText: '0.00',
    deliveryFeeText: '¥0.00',
    totalText: '0.00'
  },

  onLoad(options) {
    if (options.id) {
      this.setData({ orderId: options.id });
      this.loadOrderDetail(options.id);
    }
  },

  /**
   * 加载订单详情
   */
  loadOrderDetail(orderId) {
    wx.showLoading({ title: '加载中...' });

    api.getOrderDetail(orderId).then(order => {
      wx.hideLoading();

      // 格式化数据
      order.createTimeText = util.formatTime(order.createTime);
      order.payTimeText = order.payTime ? util.formatTime(order.payTime) : '';
      
      if (order.products) {
        order.products.forEach(p => {
          p.priceText = util.formatPrice(p.price);
        });
      }

      // 格式化时间轴
      if (order.timeline) {
        order.timeline.forEach(item => {
          item.timeText = util.formatTime(item.time, 'MM-DD HH:mm');
        });
      }

      this.setData({
        order,
        statusInfo: util.getOrderStatusInfo(order.status),
        subtotalText: util.formatPrice(order.subtotal),
        discountText: util.formatPrice(order.discountAmount || 0),
        deliveryFeeText: order.deliveryFee === 0 ? '免运费' : '¥' + util.formatPrice(order.deliveryFee),
        totalText: util.formatPrice(order.totalAmount)
      });
    }).catch(() => {
      wx.hideLoading();
      wx.showToast({ title: '加载失败', icon: 'none' });
    });
  },

  /**
   * 复制订单号
   */
  copyOrderNo() {
    wx.setClipboardData({
      data: this.data.order.orderNo,
      success() {
        wx.showToast({ title: '已复制', icon: 'success' });
      }
    });
  },

  /**
   * 取消订单
   */
  onCancel() {
    wx.showModal({
      title: '提示',
      content: '确定取消此订单吗？',
      success: (res) => {
        if (res.confirm) {
          api.updateOrderStatus(this.data.orderId, 4).then(() => {
            wx.showToast({ title: '已取消', icon: 'success' });
            this.loadOrderDetail(this.data.orderId);
          });
        }
      }
    });
  },

  /**
   * 去支付
   */
  onPay() {
    wx.showToast({ title: '支付功能开发中', icon: 'none' });
  },

  /**
   * 确认收货
   */
  onConfirm() {
    wx.showModal({
      title: '提示',
      content: '确认已收到商品？',
      success: (res) => {
        if (res.confirm) {
          api.updateOrderStatus(this.data.orderId, 3).then(() => {
            wx.showToast({ title: '已确认收货', icon: 'success' });
            this.loadOrderDetail(this.data.orderId);
          });
        }
      }
    });
  },

  /**
   * 再来一单
   */
  onReorder() {
    const { order } = this.data;
    const cartUtil = require('../../utils/cart');
    const app = getApp();
    const warehouseId = app.globalData.currentWarehouse ? app.globalData.currentWarehouse._id : '';
    
    if (order.products) {
      order.products.forEach(product => {
        cartUtil.addItem(product, product.quantity || 1, warehouseId);
      });
    }
    wx.switchTab({ url: '/pages/cart/cart' });
  },

  /**
   * 跳转商品详情
   */
  goProduct(e) {
    const id = e.currentTarget.dataset.id;
    wx.navigateTo({ url: `/pages/product/product?id=${id}` });
  }
});
