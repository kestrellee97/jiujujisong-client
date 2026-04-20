/**
 * 云函数调用封装
 * 统一处理调用、错误、loading
 */

/**
 * 调用云函数
 * @param {string} name - 云函数名称 
 * @param {object} data - 请求参数
 * @param {object} options - 配置项
 * @param {boolean} options.showLoading - 是否显示loading
 * @param {string} options.loadingText - loading文案
 * @param {boolean} options.showError - 是否显示错误提示
 * @returns {Promise}
 */
function callFunction(name, data = {}, options = {}) {
  const {
    showLoading = false,
    loadingText = '加载中...',
    showError = true
  } = options;

  if (showLoading) {
    wx.showLoading({ title: loadingText, mask: true });
  }

  return wx.cloud.callFunction({
    name,
    data
  }).then(res => {
    if (showLoading) wx.hideLoading();
    
    if (res.result && res.result.code === 0) {
      return res.result.data;
    } else {
      const errMsg = (res.result && res.result.message) || '请求失败';
      if (showError) {
        wx.showToast({ title: errMsg, icon: 'none' });
      }
      return Promise.reject(new Error(errMsg));
    }
  }).catch(err => {
    if (showLoading) wx.hideLoading();
    console.error(`云函数 ${name} 调用失败:`, err);
    if (showError) {
      wx.showToast({ title: '网络异常，请稍后重试', icon: 'none' });
    }
    return Promise.reject(err);
  });
}

/**
 * 获取最近仓库
 */
function getNearestWarehouse(latitude, longitude) {
  return callFunction('getNearestWarehouse', { latitude, longitude });
}

/**
 * 获取商品列表
 */
function getProducts(params = {}) {
  return callFunction('getProducts', params);
}

/**
 * 获取商品详情
 */
function getProductDetail(productId, warehouseId) {
  return callFunction('getProductDetail', { productId, warehouseId });
}

/**
 * 创建订单
 */
function createOrder(orderData) {
  return callFunction('createOrder', orderData, {
    showLoading: true,
    loadingText: '提交订单中...'
  });
}

/**
 * 获取订单列表
 */
function getOrders(params = {}) {
  return callFunction('getOrders', params);
}

/**
 * 获取订单详情
 */
function getOrderDetail(orderId) {
  return callFunction('getOrderDetail', { orderId });
}

/**
 * 更新订单状态
 */
function updateOrderStatus(orderId, status) {
  return callFunction('updateOrderStatus', { orderId, status }, {
    showLoading: true,
    loadingText: '处理中...'
  });
}

/**
 * 获取用户信息
 */
function getUserInfo() {
  return callFunction('getUserInfo');
}

/**
 * 获取优惠券列表
 */
function getCoupons(params = {}) {
  return callFunction('getCoupons', params);
}

/**
 * 地址管理
 */
function manageAddress(action, data = {}) {
  return callFunction('manageAddress', { action, ...data }, {
    showLoading: action !== 'list',
    loadingText: '处理中...'
  });
}

module.exports = {
  callFunction,
  getNearestWarehouse,
  getProducts,
  getProductDetail,
  createOrder,
  getOrders,
  getOrderDetail,
  updateOrderStatus,
  getUserInfo,
  getCoupons,
  manageAddress
};
