const api = require('../../utils/api');
const cartUtil = require('../../utils/cart');
const util = require('../../utils/util');

Page({
  data: {
    productId: '',
    product: {},
    priceInfo: { integer: '0', decimal: '00' },
    originalPriceText: '',
    stockStatus: '加载中',
    warehouse: {},
    cartCount: 0,
    // 数量选择器
    selectedQuantity: 1
  },

  onLoad(options) {
    if (options.id) {
      this.setData({ productId: options.id });
      this.loadProduct(options.id);
    }
  },

  onShow() {
    this.setData({ cartCount: cartUtil.getCartCount() });
  },

  /**
   * 加载商品详情
   */
  loadProduct(productId) {
    const app = getApp();
    const warehouse = app.globalData.currentWarehouse || {};
    this.setData({ warehouse });

    wx.showLoading({ title: '加载中...' });

    api.getProductDetail(productId, warehouse._id).then(product => {
      wx.hideLoading();
      const priceInfo = util.splitPrice(product.price);
      const originalPriceText = product.originalPrice ? util.formatPrice(product.originalPrice) : '';
      const stockStatus = product.stock > 0 ? '有货' : '暂时缺货';

      this.setData({
        product,
        priceInfo,
        originalPriceText,
        stockStatus
      });

      wx.setNavigationBarTitle({ title: product.name || '商品详情' });
    }).catch(() => {
      wx.hideLoading();
      wx.showToast({ title: '加载失败', icon: 'none' });
    });
  },

  /**
   * 预览大图
   */
  previewImage(e) {
    const url = e.currentTarget.dataset.url;
    wx.previewImage({
      current: url,
      urls: this.data.product.images || [url]
    });
  },

  /**
   * 数量选择器 — 减少
   */
  onQuantityMinus() {
    const qty = this.data.selectedQuantity;
    if (qty <= 1) return;
    this.setData({ selectedQuantity: qty - 1 });
  },

  /**
   * 数量选择器 — 增加
   */
  onQuantityPlus() {
    const { selectedQuantity, product } = this.data;
    const maxQty = product.stock || 99;
    if (selectedQuantity >= maxQty) {
      wx.showToast({ title: '已达最大库存数量', icon: 'none' });
      return;
    }
    this.setData({ selectedQuantity: selectedQuantity + 1 });
  },

  /**
   * 加入购物车
   */
  addToCart() {
    const { product, selectedQuantity } = this.data;
    if (!product || !product._id) {
      wx.showToast({ title: '商品加载中，请稍候', icon: 'none' });
      return;
    }
    if (product.stock <= 0) {
      wx.showToast({ title: '该商品暂时缺货', icon: 'none' });
      return;
    }

    const app = getApp();
    const warehouseId = app.globalData.currentWarehouse ? app.globalData.currentWarehouse._id : '';
    cartUtil.addToCart(product, selectedQuantity, warehouseId);
    this.setData({ cartCount: cartUtil.getCartCount() });
  },

  /**
   * 立即购买 —— 将商品放入"立即购买"全局暂存，直接跳转下单页
   */
  buyNow() {
    const { product, selectedQuantity } = this.data;
    if (!product || !product._id) {
      wx.showToast({ title: '商品加载中，请稍候', icon: 'none' });
      return;
    }
    if (product.stock <= 0) {
      wx.showToast({ title: '该商品暂时缺货', icon: 'none' });
      return;
    }

    const app = getApp();
    const warehouseId = app.globalData.currentWarehouse ? app.globalData.currentWarehouse._id : '';

    // 先加入购物车并勾选，然后跳转下单页
    // 这样 order/create.js 通过 cartUtil.getCheckedItems() 就能拿到商品
    cartUtil.addToCart(product, selectedQuantity, warehouseId);
    this.setData({ cartCount: cartUtil.getCartCount() });

    // 将购物车所有商品的选中状态暂存，仅选中本商品
    const cart = cartUtil.getCart();
    cart.items.forEach(item => {
      cartUtil.toggleCheck(item.productId); // 先全部取消
    });
    // 确保本商品是选中状态
    const targetItem = cart.items.find(i => i.productId === (product._id || product.productId));
    if (targetItem && !targetItem.checked) {
      cartUtil.toggleCheck(product._id || product.productId);
    }

    wx.navigateTo({ url: '/pages/order/create' });
  },

  /**
   * 跳转购物车
   */
  goCart() {
    wx.switchTab({ url: '/pages/cart/cart' });
  },

  /**
   * 分享
   */
  onShareAppMessage() {
    const { product } = this.data;
    return {
      title: product.name ? `${product.name} - 酒局急送` : '酒局急送 - 好酒即时送达',
      path: `/pages/product/product?id=${this.data.productId}`,
      imageUrl: (product.images && product.images[0]) ? product.images[0] : ''
    };
  }
});

console.log('Updated: pages/product/product.js');
