const api = require('../../utils/api');

Page({
  data: {
    addresses: [],
    loading: false,
    from: '' // 'order' 表示从订单页来选择地址
  },

  onLoad(options) {
    if (options.from) {
      this.setData({ from: options.from });
    }
  },

  onShow() {
    this.loadAddresses();
  },

  /**
   * 加载地址列表
   */
  loadAddresses() {
    this.setData({ loading: true });
    api.manageAddress('list').then(list => {
      this.setData({ addresses: list || [], loading: false });
    }).catch(() => {
      this.setData({ loading: false });
    });
  },

  /**
   * 选择地址（从订单页来时）
   */
  onSelectAddress(e) {
    if (this.data.from === 'order') {
      const item = e.currentTarget.dataset.item;
      const app = getApp();
      app.globalData._selectedAddress = item;
      wx.navigateBack();
    }
  },

  /**
   * 设为默认
   */
  onSetDefault(e) {
    const id = e.currentTarget.dataset.id;
    api.manageAddress('setDefault', { addressId: id }).then(() => {
      wx.showToast({ title: '已设为默认', icon: 'success' });
      this.loadAddresses();
    });
  },

  /**
   * 编辑地址
   */
  onEdit(e) {
    const id = e.currentTarget.dataset.id;
    wx.navigateTo({ url: `/pages/address/edit?id=${id}` });
  },

  /**
   * 删除地址
   */
  onDelete(e) {
    const id = e.currentTarget.dataset.id;
    wx.showModal({
      title: '提示',
      content: '确定删除此地址？',
      success: (res) => {
        if (res.confirm) {
          api.manageAddress('delete', { addressId: id }).then(() => {
            wx.showToast({ title: '已删除', icon: 'success' });
            this.loadAddresses();
          });
        }
      }
    });
  },

  /**
   * 新增地址
   */
  onAdd() {
    wx.navigateTo({ url: '/pages/address/edit' });
  }
});
