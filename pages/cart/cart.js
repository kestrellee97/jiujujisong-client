const cartUtil = require('../../utils/cart');
const util = require('../../utils/util');
const auth = require('../../utils/auth');
const api = require('../../utils/api');

Page({
  data: {
    cart: { items: [] },
    warehouse: null,
    isAllChecked: false,
    checkedCount: 0,
    subtotal: 0,
    subtotalText: '0.00',
    discountAmount: 0,
    discountText: '0.00',
    deliveryFee: 500, // 5元配送费（单位：分）
    deliveryFeeText: '¥5.00',
    deliveryFeeHint: '满¥49免配送费',
    totalAmount: 0,
    totalText: '0.00',
    selectedCoupon: null,
    availableCouponCount: 0
  },

  onShow() {
    const app = getApp();
    this.setData({ warehouse: app.globalData.currentWarehouse });

    // 检查是否从优惠券页返回并选中了优惠券
    if (app.globalData._selectedCoupon !== undefined) {
      this.setData({ selectedCoupon: app.globalData._selectedCoupon });
      app.globalData._selectedCoupon = undefined;
    }

    this.refreshCart();
    this.loadAvailableCoupons();
  },

  /**
   * 加载可用优惠券数量
   */
  loadAvailableCoupons() {
    api.getCoupons({ available: true }).then(list => {
      this.setData({ availableCouponCount: (list || []).length });
    }).catch(() => {});
  },

  /**
   * 刷新购物车数据
   */
  refreshCart() {
    const cart = cartUtil.getCart();

    // 格式化每个商品的价格文本
    cart.items.forEach(item => {
      item.priceText = util.formatPrice(item.price);
    });

    const isAllChecked = cartUtil.isAllChecked();
    const checkedCount = cartUtil.getCheckedCount();
    const subtotal = cartUtil.getCheckedTotal();

    // 满49元（4900分）免配送费，否则5元
    const deliveryFee = subtotal >= 4900 ? 0 : 500;
    const deliveryFeeText = deliveryFee === 0 ? '免运费' : '¥' + util.formatPrice(deliveryFee);
    const deliveryFeeHint = deliveryFee === 0
      ? '已免配送费'
      : `还差¥${util.formatPrice(4900 - subtotal)}免配送费`;

    // 优惠金额（分）
    const discountAmount = this.data.selectedCoupon ? (this.data.selectedCoupon.discount || 0) : 0;

    const totalAmount = Math.max(0, subtotal - discountAmount + deliveryFee);

    this.setData({
      cart,
      isAllChecked,
      checkedCount,
      subtotal,
      subtotalText: util.formatPrice(subtotal),
      discountAmount,
      discountText: util.formatPrice(discountAmount),
      deliveryFee,
      deliveryFeeText,
      deliveryFeeHint,
      totalAmount,
      totalText: util.formatPrice(totalAmount)
    });
  },

  /**
   * 全选/取消全选
   */
  onToggleAll() {
    cartUtil.toggleCheckAll(!this.data.isAllChecked);
    this.refreshCart();
  },

  /**
   * 切换商品选中状态
   */
  onToggleItem(e) {
    const id = e.currentTarget.dataset.id;
    cartUtil.toggleCheck(id);
    this.refreshCart();
  },

  /**
   * 增加数量
   */
  onPlus(e) {
    const id = e.currentTarget.dataset.id;
    const item = this.data.cart.items.find(i => i.productId === id);
    if (item) {
      cartUtil.updateQuantity(id, item.quantity + 1);
      this.refreshCart();
    }
  },

  /**
   * 减少数量（数量为1时弹确认删除）
   */
  onMinus(e) {
    const id = e.currentTarget.dataset.id;
    const item = this.data.cart.items.find(i => i.productId === id);
    if (!item) return;

    if (item.quantity <= 1) {
      wx.showModal({
        title: '提示',
        content: '确定删除此商品？',
        success: (res) => {
          if (res.confirm) {
            cartUtil.removeFromCart(id);
            this.refreshCart();
          }
        }
      });
    } else {
      cartUtil.updateQuantity(id, item.quantity - 1);
      this.refreshCart();
    }
  },

  /**
   * 删除商品
   */
  onDelete(e) {
    const id = e.currentTarget.dataset.id;
    wx.showModal({
      title: '提示',
      content: '确定删除此商品？',
      success: (res) => {
        if (res.confirm) {
          cartUtil.removeFromCart(id);
          this.refreshCart();
        }
      }
    });
  },

  /**
   * 清空购物车
   */
  onClearCart() {
    wx.showModal({
      title: '提示',
      content: '确定清空购物车？',
      success: (res) => {
        if (res.confirm) {
          cartUtil.clearCart();
          this.setData({ selectedCoupon: null });
          this.refreshCart();
        }
      }
    });
  },

  /**
   * 选择优惠券
   */
  goSelectCoupon() {
    wx.navigateTo({
      url: '/pages/coupon/coupon?from=cart'
    });
  },

  /**
   * 去结算 —— 跳转到下单页
   * 下单页通过 cartUtil.getCheckedItems() 直接读取选中商品，无需 URL 传参
   */
  onCheckout() {
    if (this.data.checkedCount === 0) {
      wx.showToast({ title: '请选择商品', icon: 'none' });
      return;
    }

    auth.ensureLogin().then(() => {
      // 将当前选中的优惠券写入全局，供下单页使用
      const app = getApp();
      if (this.data.selectedCoupon) {
        app.globalData._cartCoupon = this.data.selectedCoupon;
      }
      wx.navigateTo({ url: '/pages/order/create' });
    }).catch(() => {
      wx.showToast({ title: '请先登录', icon: 'none' });
      setTimeout(() => {
        wx.switchTab({ url: '/pages/mine/mine' });
      }, 1500);
    });
  },

  /**
   * 去购物
   */
  goShopping() {
    wx.switchTab({ url: '/pages/index/index' });
  },

  /**
   * 跳转商品详情
   */
  goProduct(e) {
    const id = e.currentTarget.dataset.id;
    wx.navigateTo({ url: `/pages/product/product?id=${id}` });
  }
});

console.log('Updated: pages/cart/cart.js');
