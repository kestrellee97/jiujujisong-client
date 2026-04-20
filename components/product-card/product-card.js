const cartUtil = require('../../utils/cart');
const util = require('../../utils/util');

Component({
  properties: {
    product: {
      type: Object,
      value: {}
    }
  },

  data: {
    priceInfo: { integer: '0', decimal: '00' }
  },

  observers: {
    'product.price': function (price) {
      this.setData({
        priceInfo: util.splitPrice(price)
      });
    }
  },

  methods: {
    onTapProduct() {
      const { product } = this.data;
      wx.navigateTo({
        url: `/pages/product/product?id=${product._id || product.productId}`
      });
    },

    onAddCart() {
      const { product } = this.data;
      const app = getApp();
      const warehouseId = app.globalData.currentWarehouse ? app.globalData.currentWarehouse._id : '';
      
      if (!warehouseId) {
        wx.showToast({ title: '请先选择配送地址', icon: 'none' });
        return;
      }

      cartUtil.addItem(product, 1, warehouseId);
      this.triggerEvent('addcart', { product });
    }
  }
});
