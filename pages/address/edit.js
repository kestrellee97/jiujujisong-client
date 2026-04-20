const api = require('../../utils/api');
const locationUtil = require('../../utils/location');

Page({
  data: {
    addressId: '',
    isEdit: false,
    form: {
      name: '',
      phone: '',
      region: '',     // 地区（通过地图选点或手动填写）
      detail: '',     // 门牌号/详细地址
      latitude: 0,
      longitude: 0,
      isDefault: false
    }
  },

  onLoad(options) {
    if (options.id) {
      this.setData({ addressId: options.id, isEdit: true });
      wx.setNavigationBarTitle({ title: '编辑地址' });
      this.loadAddress(options.id);
    } else {
      wx.setNavigationBarTitle({ title: '新增地址' });
    }
  },

  /**
   * 加载地址详情（编辑模式）
   */
  loadAddress(id) {
    wx.showLoading({ title: '加载中...' });
    api.manageAddress('detail', { addressId: id }).then(address => {
      wx.hideLoading();
      this.setData({
        form: {
          name: address.name || '',
          phone: address.phone || '',
          region: address.region || address.address || '',
          detail: address.detail || '',
          latitude: address.latitude || 0,
          longitude: address.longitude || 0,
          isDefault: address.isDefault || false
        }
      });
    }).catch(() => {
      wx.hideLoading();
      wx.showToast({ title: '加载失败', icon: 'none' });
    });
  },

  /**
   * 表单输入事件（通过 data-field 绑定字段名）
   */
  onInput(e) {
    const field = e.currentTarget.dataset.field;
    this.setData({ [`form.${field}`]: e.detail.value });
  },

  /**
   * 使用腾讯地图选点
   */
  onChooseLocation() {
    locationUtil.chooseLocation().then(result => {
      this.setData({
        'form.region': result.address || result.name || '',
        'form.latitude': result.latitude,
        'form.longitude': result.longitude
      });
    }).catch(() => {
      // 用户取消选点，不做处理
    });
  },

  /**
   * 切换是否设为默认地址
   */
  onSwitchDefault(e) {
    this.setData({ 'form.isDefault': e.detail.value });
  },

  /**
   * 删除地址（编辑模式下显示）
   */
  onDelete() {
    if (!this.data.isEdit) return;
    wx.showModal({
      title: '提示',
      content: '确定删除该地址？',
      success: (res) => {
        if (res.confirm) {
          api.manageAddress('delete', { addressId: this.data.addressId }).then(() => {
            wx.showToast({ title: '删除成功', icon: 'success' });
            setTimeout(() => wx.navigateBack(), 1000);
          }).catch(err => {
            wx.showToast({ title: err.message || '删除失败', icon: 'none' });
          });
        }
      }
    });
  },

  /**
   * 保存地址（新增 or 更新）
   */
  onSave() {
    const { form, addressId, isEdit } = this.data;

    // 表单校验
    if (!form.name.trim()) {
      wx.showToast({ title: '请输入收货人姓名', icon: 'none' });
      return;
    }
    if (!/^1\d{10}$/.test(form.phone)) {
      wx.showToast({ title: '请输入正确的手机号', icon: 'none' });
      return;
    }
    if (!form.region) {
      wx.showToast({ title: '请选择所在地区', icon: 'none' });
      return;
    }
    if (!form.detail.trim()) {
      wx.showToast({ title: '请输入门牌号', icon: 'none' });
      return;
    }

    const action = isEdit ? 'update' : 'add';
    const data = {
      ...form,
      fullAddress: form.region + ' ' + form.detail.trim()
    };
    if (isEdit) data.addressId = addressId;

    api.manageAddress(action, data).then(() => {
      wx.showToast({ title: '保存成功', icon: 'success' });
      setTimeout(() => {
        wx.navigateBack();
      }, 1000);
    }).catch(err => {
      wx.showToast({ title: err.message || '保存失败', icon: 'none' });
    });
  }
});

// 地址编辑页逻辑正常，补充了 delete 功能和加载失败处理
console.log('Updated: pages/address/edit.js');
