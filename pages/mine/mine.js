const api = require('../../utils/api');
const auth = require('../../utils/auth');

Page({
  data: {
    isLoggedIn: false,
    userInfo: {},
    memberLevelText: '普通会员',
    couponCount: 0
  },

  onShow() {
    this.checkLoginStatus();
    this.loadCouponCount();
  },

  /**
   * 检查登录状态
   */
  checkLoginStatus() {
    const app = getApp();
    const userInfo = app.globalData.userInfo;
    
    if (userInfo) {
      const memberLevel = userInfo.memberLevel || 0;
      const levelTexts = ['普通会员', '银牌会员', '金牌会员', '钻石会员'];
      
      this.setData({
        isLoggedIn: true,
        userInfo,
        memberLevelText: levelTexts[memberLevel] || '普通会员'
      });
    } else {
      this.setData({ isLoggedIn: false, userInfo: {} });
    }
  },

  /**
   * 加载可用优惠券数量
   */
  loadCouponCount() {
    api.getCoupons({ status: 'available' }).then(data => {
      const list = data.list || data || [];
      this.setData({ couponCount: list.length });
    }).catch(() => {});
  },

  /**
   * 登录
   */
  onLogin() {
    auth.getUserProfile().then(userInfo => {
      const app = getApp();
      app.globalData.userInfo = userInfo;
      this.checkLoginStatus();
      wx.showToast({ title: '登录成功', icon: 'success' });
    }).catch(() => {
      wx.showToast({ title: '登录取消', icon: 'none' });
    });
  },

  /**
   * 跳转订单列表
   */
  goOrderList(e) {
    const status = e.currentTarget.dataset.status;
    auth.ensureLogin().then(() => {
      if (status === undefined || status === '-1' || status === -1) {
        wx.switchTab({ url: '/pages/order/list' });
      } else {
        wx.navigateTo({ url: `/pages/order/list?status=${status}` });
      }
    }).catch(() => {
      wx.showToast({ title: '请先登录', icon: 'none' });
    });
  },

  /**
   * 跳转页面
   */
  goPage(e) {
    const url = e.currentTarget.dataset.url;
    if (url.includes('coupon') || url.includes('address')) {
      auth.ensureLogin().then(() => {
        wx.navigateTo({ url });
      }).catch(() => {
        wx.showToast({ title: '请先登录', icon: 'none' });
      });
    } else {
      wx.navigateTo({ url });
    }
  },

  /**
   * 联系客服
   */
  onContactService() {
    // 由于小程序原生客服按钮有限制，这里用makePhoneCall作为备选
    wx.showActionSheet({
      itemList: ['在线客服', '拨打电话 400-123-4567'],
      success(res) {
        if (res.tapIndex === 1) {
          wx.makePhoneCall({ phoneNumber: '4001234567' });
        }
      }
    });
  },

  /**
   * 关于我们
   */
  onAbout() {
    wx.showModal({
      title: '关于酒局急送',
      content: '酒局急送 - 酒类即时零售平台\n\n最快30分钟送达\n覆盖北京30+前置仓\n\n版本：v1.0.0',
      showCancel: false,
      confirmText: '知道了'
    });
  }
});
