const util = require('../../utils/util');

Component({
  properties: {
    order: {
      type: Object,
      value: {}
    }
  },

  data: {
    statusInfo: { text: '', color: '' },
    totalPrice: '0.00'
  },

  observers: {
    'order': function (order) {
      if (!order) return;
      this.setData({
        statusInfo: util.getOrderStatusInfo(order.status),
        totalPrice: util.formatPrice(order.totalAmount)
      });
    }
  },

  methods: {
    onTapOrder() {
      const { order } = this.data;
      wx.navigateTo({
        url: `/pages/order/detail?id=${order._id || order.orderId}`
      });
    },

    onCancel() {
      const { order } = this.data;
      wx.showModal({
        title: '提示',
        content: '确定要取消此订单吗？',
        success: (res) => {
          if (res.confirm) {
            this.triggerEvent('cancel', { orderId: order._id || order.orderId });
          }
        }
      });
    },

    onPay() {
      const { order } = this.data;
      this.triggerEvent('pay', { orderId: order._id || order.orderId });
    },

    onReorder() {
      const { order } = this.data;
      this.triggerEvent('reorder', { order });
    }
  }
});
