App({
  globalData: {
    userInfo: null,
    openid: '',
    location: null, // { latitude, longitude, address, city, district }
    currentWarehouse: null, // 当前匹配的前置仓
    cloudEnvId: 'cloud1-9g6qsx7q1df6f7d7' // TODO: 替换为实际的云环境ID
    
  },

  onLaunch() {
    // 初始化云开发环境
    if (!wx.cloud) {
      console.error('请使用 2.2.3 或以上的基础库以使用云能力');
      return;
    }
    wx.cloud.init({
      env: this.globalData.cloudEnvId,
      traceUser: true
    });

    // 获取用户登录态
    this.checkLogin();
    // 获取位置信息
    this.getLocation();
  },

  /**
   * 检查登录态并获取用户信息
   */
  checkLogin() {
    const that = this;
    wx.cloud.callFunction({
      name: 'getUserInfo',
      data: {}
    }).then(res => {
      if (res.result && res.result.code === 0) {
        that.globalData.userInfo = res.result.data;
        that.globalData.openid = res.result.data.openid || '';
      }
    }).catch(err => {
      console.error('获取用户信息失败：', err);
    });
  },

  /**
   * 获取用户位置并匹配仓库
   */
  getLocation() {
    const that = this;
    wx.getLocation({
      type: 'gcj02',
      success(res) {
        const locationData = {
          latitude: res.latitude,
          longitude: res.longitude,
          address: '',
          city: '北京市',
          district: ''
        };
        that.globalData.location = locationData;

        // 逆地理编码获取详细地址
        that.reverseGeocode(res.latitude, res.longitude);
        // 匹配最近仓库
        that.matchWarehouse(res.latitude, res.longitude);
      },
      fail(err) {
        console.warn('获取位置失败：', err);
        // 使用默认位置（北京天安门）
        const defaultLocation = {
          latitude: 39.9042,
          longitude: 116.4074,
          address: '北京市东城区天安门',
          city: '北京市',
          district: '东城区'
        };
        that.globalData.location = defaultLocation;
        that.matchWarehouse(defaultLocation.latitude, defaultLocation.longitude);
      }
    });
  },

  /**
   * 逆地理编码
   */
  reverseGeocode(latitude, longitude) {
    const that = this;
    // 使用腾讯地图WebService API（需在小程序后台配置request合法域名）
    const key = 'I6PBZ-EUD6W-SSQRQ-3CKXV-UVTKK-Z7F2A'; // TODO: 替换为实际Key
    wx.request({
      url: `https://apis.map.qq.com/ws/geocoder/v1/?location=${latitude},${longitude}&key=${key}`,
      success(res) {
        if (res.data && res.data.status === 0) {
          const result = res.data.result;
          const location = that.globalData.location || {};
          location.address = result.address || '';
          location.city = result.ad_info.city || '北京市';
          location.district = result.ad_info.district || '';
          that.globalData.location = location;

          // 通知首页更新
          const pages = getCurrentPages();
          if (pages.length > 0 && pages[0].onLocationUpdate) {
            pages[0].onLocationUpdate(location);
          }
        }
      }
    });
  },

  /**
   * 匹配最近仓库
   */
  matchWarehouse(latitude, longitude) {
    console.log(latitude)
    console.log(longitude)
    const that = this;
    wx.cloud.callFunction({
      name: 'getNearestWarehouse',
      data: { latitude, longitude } 
    }).then(res => {
      console.log(res)
      if (res.result && res.result.code === 0) {
        that.globalData.currentWarehouse = res.result.data;
        // 通知首页更新
        const pages = getCurrentPages();
        if (pages.length > 0 && pages[0].onWarehouseUpdate) {
          pages[0].onWarehouseUpdate(res.result.data);
        }
      } else {
        console.warn('无可用仓库：', res.result ? res.result.message : '');
        wx.showToast({
          title: '当前区域暂无服务',
          icon: 'none',
          duration: 2000
        });
      }
    }).catch(err => {
      console.error('匹配仓库失败：', err);
    });
  }
});
