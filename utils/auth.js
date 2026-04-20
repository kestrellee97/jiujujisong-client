/**
 * 用户登录授权封装
 */

/**
 * 检查是否已登录（有用户信息）
 * @returns {boolean}
 */
function isLoggedIn() {
  const app = getApp();
  return !!(app.globalData.userInfo && app.globalData.openid);
}

/**
 * 获取用户信息，未登录则引导登录
 * @returns {Promise<object>}
 */
function ensureLogin() {
  return new Promise((resolve, reject) => {
    const app = getApp();
    if (app.globalData.userInfo) {
      resolve(app.globalData.userInfo);
      return;
    }

    // 先尝试静默获取
    wx.cloud.callFunction({
      name: 'getUserInfo',
      data: {}
    }).then(res => {
      if (res.result && res.result.code === 0 && res.result.data) {
        app.globalData.userInfo = res.result.data;
        app.globalData.openid = res.result.data.openid;
        resolve(res.result.data);
      } else {
        // 需要用户主动授权
        reject(new Error('需要登录'));
      }
    }).catch(err => {
      reject(err);
    });
  });
}

/**
 * 获取微信用户头像昵称（新版本需要用户主动填写）
 * @param {object} e - 按钮事件
 * @returns {object} userInfo
 */
function getUserProfile(e) {
  return new Promise((resolve, reject) => {
    wx.getUserProfile({
      desc: '用于完善用户资料',
      success(res) {
        const userInfo = res.userInfo;
        const app = getApp();
        
        // 更新云端用户信息
        wx.cloud.callFunction({
          name: 'getUserInfo',
          data: {
            action: 'update',
            nickName: userInfo.nickName,
            avatarUrl: userInfo.avatarUrl
          }
        }).then(cloudRes => {
          if (cloudRes.result && cloudRes.result.code === 0) {
            app.globalData.userInfo = cloudRes.result.data;
            resolve(cloudRes.result.data);
          } else {
            resolve(userInfo);
          }
        });
      },
      fail(err) {
        reject(err);
      }
    });
  });
}

/**
 * 获取手机号（需要button组件配合）
 * @param {object} e - 按钮事件（包含加密数据）
 * @returns {Promise<string>} 手机号
 */
function getPhoneNumber(e) {
  return new Promise((resolve, reject) => {
    if (e.detail.errMsg !== 'getPhoneNumber:ok') {
      reject(new Error('用户拒绝授权手机号'));
      return;
    }

    wx.cloud.callFunction({
      name: 'getUserInfo',
      data: {
        action: 'bindPhone',
        cloudID: e.detail.cloudID
      }
    }).then(res => {
      if (res.result && res.result.code === 0) {
        const app = getApp();
        app.globalData.userInfo = res.result.data;
        resolve(res.result.data.phone);
      } else {
        reject(new Error('获取手机号失败'));
      }
    }).catch(err => {
      reject(err);
    });
  });
}

/**
 * 需要登录的页面跳转
 * @param {string} url - 目标页面
 */
function navigateWithAuth(url) {
  ensureLogin().then(() => {
    wx.navigateTo({ url });
  }).catch(() => {
    wx.showToast({ title: '请先登录', icon: 'none' });
    wx.switchTab({ url: '/pages/mine/mine' });
  });
}

module.exports = {
  isLoggedIn,
  ensureLogin,
  getUserProfile,
  getPhoneNumber,
  navigateWithAuth
};
