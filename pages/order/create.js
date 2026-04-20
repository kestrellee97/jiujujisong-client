const api = require('../../utils/api');
const cartUtil = require('../../utils/cart');
const util = require('../../utils/util');

Page({
  data: {
    address: null,
    deliveryType: 'now',
    estimatedTime: '30分钟内送达',
    scheduleRange: [
      ['今天', '明天'],
      ['10:00-11:00', '11:00-12:00', '12:00-13:00', '14:00-15:00',
       '15:00-16:00', '16:00-17:00', '17:00-18:00', '18:00-19:00',
       '19:00-20:00', '20:00-21:00']
    ],
    scheduleIndex: [0, 0],
    scheduleText: '',
    checkedItems: [],
    selectedCoupon: null,
    couponDiscountText: '0.00',
    availableCouponCount: 0,
    subtotal: 0,
    subtotalText: '0.00',
    discountAmount: 0,
    discountText: '0.00',
    deliveryFee: 500,
    deliveryFeeText: '¥5.00',
    totalAmount: 0,
    totalText: '0.00',
    remark: '',
    submitting: false
  },

  onLoad() {
    this.loadCartData();
    this.loadDefaultAddress();

    // 检查是否从购物车携带了优惠券
    const app = getApp();
    if (app.globalData._cartCoupon) {
      this.setData({ selectedCoupon: app.globalData._cartCoupon });
      app.globalData._cartCoupon = null;
    }

    // 加载可用优惠券数量
    api.getCoupons({ available: true }).then(list => {
      this.setData({ availableCouponCount: (list || []).length });
    }).catch(() => {});
  },

  onShow() {
    const app = getApp();
    // 从地址列表页返回后更新地址
    if (app.globalData._selectedAddress) {
      this.setData({ address: app.globalData._selectedAddress });
      app.globalData._selectedAddress = null;
    }
    // 从优惠券页返回后更新优惠券并重新计算价格
    if (app.globalData._selectedCoupon !== undefined) {
      this.setData({ selectedCoupon: app.globalData._selectedCoupon });
      app.globalData._selectedCoupon = undefined;
      this.calculatePrice();
    }
  },

  /**
   * 加载购物车已选数据
   */
  loadCartData() {
    const items = cartUtil.getCheckedItems();
    if (items.length === 0) {
      wx.showToast({ title: '购物车为空，请重新选择', icon: 'none' });
      setTimeout(() => wx.navigateBack(), 1500);
      return;
    }
    items.forEach(item => {
      item.priceText = util.formatPrice(item.price);
    });
    this.setData({ checkedItems: items });
    this.calculatePrice();
  },

  /**
   * 加载默认地址
   */
  loadDefaultAddress() {
    api.manageAddress('list').then(list => {
      const defaultAddr = (list || []).find(a => a.isDefault) || (list || [])[0];
      if (defaultAddr) {
        this.setData({ address: defaultAddr });
      }
    }).catch(() => {});
  },

  /**
   * 计算价格
   */
  calculatePrice() {
    const { checkedItems, selectedCoupon } = this.data;
    const subtotal = checkedItems.reduce((sum, item) => sum + item.price * item.quantity, 0);
    // 满49元（4900分）免配送费，否则5元
    const deliveryFee = subtotal >= 4900 ? 0 : 500;
    const discountAmount = selectedCoupon ? (selectedCoupon.discount || 0) : 0;
    const totalAmount = Math.max(0, subtotal - discountAmount + deliveryFee);

    this.setData({
      subtotal,
      subtotalText: util.formatPrice(subtotal),
      discountAmount,
      discountText: util.formatPrice(discountAmount),
      couponDiscountText: util.formatPrice(discountAmount),
      deliveryFee,
      deliveryFeeText: deliveryFee === 0 ? '免运费' : '¥' + util.formatPrice(deliveryFee),
      totalAmount,
      totalText: util.formatPrice(totalAmount)
    });
  },

  /**
   * 选择地址
   */
  onSelectAddress() {
    wx.navigateTo({ url: '/pages/address/list?from=order' });
  },

  /**
   * 配送方式切换（立即配送 / 预约配送）
   */
  onDeliveryType(e) {
    const type = e.currentTarget.dataset.type;
    const update = { deliveryType: type };
    // 切换到预约配送时，初始化预约时间文本
    if (type === 'schedule' && !this.data.scheduleText) {
      const { scheduleRange, scheduleIndex } = this.data;
      update.scheduleText = scheduleRange[0][scheduleIndex[0]] + ' ' + scheduleRange[1][scheduleIndex[1]];
    }
    this.setData(update);
  },

  /**
   * 预约时间 picker 变化
   */
  onScheduleChange(e) {
    const val = e.detail.value;
    const { scheduleRange } = this.data;
    const text = scheduleRange[0][val[0]] + ' ' + scheduleRange[1][val[1]];
    this.setData({
      scheduleIndex: val,
      scheduleText: text
    });
  },

  /**
   * 选择优惠券
   */
  onSelectCoupon() {
    wx.navigateTo({ url: '/pages/coupon/coupon?from=order' });
  },

  /**
   * 备注输入
   */
  onRemarkInput(e) {
    this.setData({ remark: e.detail.value });
  },

  /**
   * 提交订单并发起微信支付
   */
  onSubmit() {
    const {
      address, checkedItems, deliveryType, scheduleText,
      remark, selectedCoupon, totalAmount, deliveryFee,
      subtotal, discountAmount, submitting
    } = this.data;

    if (submitting) return;

    if (!address) {
      wx.showToast({ title: '请选择收货地址', icon: 'none' });
      return;
    }

    if (checkedItems.length === 0) {
      wx.showToast({ title: '请选择商品', icon: 'none' });
      return;
    }

    if (deliveryType === 'schedule' && !scheduleText) {
      wx.showToast({ title: '请选择配送时间', icon: 'none' });
      return;
    }

    this.setData({ submitting: true });

    const app = getApp();
    const orderData = {
      warehouseId: app.globalData.currentWarehouse ? app.globalData.currentWarehouse._id : '',
      addressId: address._id,
      address: {
        name: address.name,
        phone: address.phone,
        fullAddress: address.fullAddress || (address.region + ' ' + address.detail)
      },
      products: checkedItems.map(item => ({
        productId: item.productId,
        name: item.name,
        spec: item.spec,
        image: item.image,
        price: item.price,
        quantity: item.quantity
      })),
      deliveryType,
      scheduleTime: deliveryType === 'schedule' ? scheduleText : '',
      couponId: selectedCoupon ? selectedCoupon._id : '',
      subtotal,
      discountAmount,
      deliveryFee,
      totalAmount,
      remark
    };

    api.createOrder(orderData).then(order => {
      this.setData({ submitting: false });
      // 清除已选商品
      cartUtil.clearChecked();

      const orderId = order._id || order.orderId;

      // 发起微信支付（模拟流程）
      // 实际生产环境中，云函数 createOrder 应返回支付所需的参数
      if (order.payment) {
        // 云函数返回了预支付参数
        wx.requestPayment({
          timeStamp: order.payment.timeStamp,
          nonceStr: order.payment.nonceStr,
          package: order.payment.package,
          signType: order.payment.signType || 'MD5',
          paySign: order.payment.paySign,
          success: () => {
            wx.showToast({ title: '支付成功', icon: 'success' });
            setTimeout(() => {
              wx.redirectTo({ url: `/pages/order/detail?id=${orderId}` });
            }, 1500);
          },
          fail: (err) => {
            if (err.errMsg && err.errMsg.includes('cancel')) {
              // 用户取消支付，跳转订单详情（待支付状态）
              wx.showToast({ title: '支付已取消', icon: 'none' });
            } else {
              wx.showToast({ title: '支付失败，请在订单页重新支付', icon: 'none' });
            }
            setTimeout(() => {
              wx.redirectTo({ url: `/pages/order/detail?id=${orderId}` });
            }, 1500);
          }
        });
      } else {
        // 未返回支付参数（测试环境或免费单）
        wx.showToast({ title: '下单成功', icon: 'success' });
        setTimeout(() => {
          wx.redirectTo({ url: `/pages/order/detail?id=${orderId}` });
        }, 1500);
      }
    }).catch(err => {
      this.setData({ submitting: false });
      wx.showToast({ title: err.message || '提交失败', icon: 'none' });
    });
  }
});

console.log('Updated: pages/order/create.js');
