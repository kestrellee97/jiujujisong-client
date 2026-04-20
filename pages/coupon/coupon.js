const api = require('../../utils/api');
const util = require('../../utils/util');

Page({
  data: {
    activeTab: 'available',
    coupons: [],
    loading: false,
    from: '', // 'cart' or 'order'
    selectedCouponId: '',
    emptyTitle: '暂无可用优惠券',
    emptyDesc: '多多关注活动，优惠券等你来领'
  },

  onLoad(options) {
    if (options.from) {
      this.setData({ from: options.from });
    }
  },

  onShow() {
    this.loadCoupons();
  },

  /**
   * Tab切换
   */
  onTabChange(e) {
    const tab = e.currentTarget.dataset.tab;
    if (tab === this.data.activeTab) return;
    
    const emptyMap = {
      available: { title: '暂无可用优惠券', desc: '多多关注活动，优惠券等你来领' },
      used: { title: '暂无已使用优惠券', desc: '' },
      expired: { title: '暂无已过期优惠券', desc: '' }
    };

    this.setData({
      activeTab: tab,
      coupons: [],
      emptyTitle: emptyMap[tab].title,
      emptyDesc: emptyMap[tab].desc
    });
    this.loadCoupons();
  },

  /**
   * 加载优惠券
   */
  loadCoupons() {
    this.setData({ loading: true });

    api.getCoupons({ status: this.data.activeTab }).then(data => {
      let coupons = data.list || data || [];
      
      // 格式化过期时间
      coupons.forEach(c => {
        if (c.expireTime) {
          c.expireText = util.formatTime(c.expireTime, 'YYYY.MM.DD') + ' 到期';
        } else {
          c.expireText = '永久有效';
        }
      });

      this.setData({ coupons, loading: false });
    }).catch(() => {
      this.setData({ loading: false });
    });
  },

  /**
   * 使用/选择优惠券
   */
  onUseCoupon(e) {
    const { coupon } = e.detail;
    const { from } = this.data;
    
    if (from === 'order' || from === 'cart') {
      // 选择优惠券返回
      const app = getApp();
      app.globalData._selectedCoupon = coupon;
      wx.navigateBack();
    } else {
      // 去使用 - 跳到首页
      wx.switchTab({ url: '/pages/index/index' });
    }
  },

  goShopping() {
    wx.switchTab({ url: '/pages/index/index' });
  }
});
