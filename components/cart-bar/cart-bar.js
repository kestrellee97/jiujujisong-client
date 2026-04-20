const cartUtil = require('../../utils/cart');
const util = require('../../utils/util');

Component({
  properties: {
    show: {
      type: Boolean,
      value: true
    }
  },

  data: {
    totalCount: 0,
    totalPrice: '0.00'
  },

  lifetimes: {
    attached() {
      this.refreshCart();
    }
  },

  pageLifetimes: {
    show() {
      this.refreshCart();
    }
  },

  methods: {
    refreshCart() {
      const cart = cartUtil.getCart();
      const totalCount = cart.items.reduce((sum, item) => sum + item.quantity, 0);
      const totalCents = cart.items.reduce((sum, item) => sum + item.price * item.quantity, 0);
      this.setData({
        totalCount,
        totalPrice: util.formatPrice(totalCents)
      });
    },

    goToCart() {
      wx.switchTab({
        url: '/pages/cart/cart'
      });
    },

    onCheckout() {
      if (this.data.totalCount === 0) return;
      wx.switchTab({
        url: '/pages/cart/cart'
      });
    }
  }
});
