/**
 * 通用工具函数
 */

/**
 * 价格分转元（显示用）
 * @param {number} cents - 价格（分）
 * @returns {string} 格式化后的价格
 */
function formatPrice(cents) {
  if (cents === null || cents === undefined) return '0.00';
  return (cents / 100).toFixed(2);
}

/**
 * 价格分转元（不带小数点后的零）
 * @param {number} cents 
 * @returns {string}
 */
function formatPriceShort(cents) {
  if (cents === null || cents === undefined) return '0';
  const yuan = cents / 100;
  if (yuan === Math.floor(yuan)) return String(Math.floor(yuan));
  return yuan.toFixed(2).replace(/\.?0+$/, '');
}

/**
 * 拆分价格为整数和小数部分
 * @param {number} cents 
 * @returns {{integer: string, decimal: string}}
 */
function splitPrice(cents) {
  const priceStr = formatPrice(cents);
  const parts = priceStr.split('.');
  return {
    integer: parts[0],
    decimal: parts[1] || '00'
  };
}

/**
 * 格式化时间
 * @param {Date|number|string} date 
 * @param {string} format - 格式模板，默认 YYYY-MM-DD HH:mm:ss
 * @returns {string}
 */
function formatTime(date, format = 'YYYY-MM-DD HH:mm:ss') {
  if (!date) return '';
  if (typeof date === 'number' || typeof date === 'string') {
    date = new Date(date);
  }
  
  const year = date.getFullYear();
  const month = padZero(date.getMonth() + 1);
  const day = padZero(date.getDate());
  const hour = padZero(date.getHours());
  const minute = padZero(date.getMinutes());
  const second = padZero(date.getSeconds());
  
  return format
    .replace('YYYY', year)
    .replace('MM', month)
    .replace('DD', day)
    .replace('HH', hour)
    .replace('mm', minute)
    .replace('ss', second);
}

/**
 * 相对时间（几分钟前、几小时前）
 * @param {Date|number} date 
 * @returns {string}
 */
function timeAgo(date) {
  if (typeof date === 'number' || typeof date === 'string') {
    date = new Date(date);
  }
  const now = Date.now();
  const diff = now - date.getTime();
  
  if (diff < 60000) return '刚刚';
  if (diff < 3600000) return Math.floor(diff / 60000) + '分钟前';
  if (diff < 86400000) return Math.floor(diff / 3600000) + '小时前';
  if (diff < 2592000000) return Math.floor(diff / 86400000) + '天前';
  return formatTime(date, 'MM-DD HH:mm');
}

function padZero(n) {
  return n < 10 ? '0' + n : String(n);
}

/**
 * 生成唯一ID
 * @returns {string}
 */
function generateId() {
  return Date.now().toString(36) + Math.random().toString(36).substr(2, 9);
}

/**
 * 防抖
 * @param {Function} fn 
 * @param {number} delay 
 * @returns {Function}
 */
function debounce(fn, delay = 300) {
  let timer = null;
  return function (...args) {
    if (timer) clearTimeout(timer);
    timer = setTimeout(() => {
      fn.apply(this, args);
      timer = null;
    }, delay);
  };
}

/**
 * 节流
 * @param {Function} fn 
 * @param {number} interval 
 * @returns {Function}
 */
function throttle(fn, interval = 300) {
  let last = 0;
  return function (...args) {
    const now = Date.now();
    if (now - last >= interval) {
      last = now;
      fn.apply(this, args);
    }
  };
}

/**
 * 订单状态文案映射
 */
const ORDER_STATUS_MAP = {
  0: { text: '待支付', color: '#FF9800' },
  1: { text: '待配送', color: '#2196F3' },
  2: { text: '配送中', color: '#D4A574' },
  3: { text: '已完成', color: '#4CAF50' },
  4: { text: '已取消', color: '#999999' },
  5: { text: '已退款', color: '#F44336' }
};

/**
 * 获取订单状态文案
 * @param {number} status 
 * @returns {{text: string, color: string}}
 */
function getOrderStatusInfo(status) {
  return ORDER_STATUS_MAP[status] || { text: '未知', color: '#999999' };
}

/**
 * 手机号脱敏
 * @param {string} phone 
 * @returns {string}
 */
function maskPhone(phone) {
  if (!phone || phone.length < 11) return phone || '';
  return phone.substr(0, 3) + '****' + phone.substr(7);
}

/**
 * 深拷贝
 * @param {*} obj 
 * @returns {*}
 */
function deepClone(obj) {
  return JSON.parse(JSON.stringify(obj));
}

/**
 * 计算预计送达时间
 * @param {number} distanceMeters - 距离（米）
 * @returns {string}
 */
function estimateDeliveryTime(distanceMeters) {
  // 基础时间15分钟 + 每公里3分钟
  const baseMinutes = 15;
  const minutesPerKm = 3;
  const totalMinutes = baseMinutes + Math.ceil(distanceMeters / 1000) * minutesPerKm;
  
  if (totalMinutes <= 30) return '约30分钟';
  if (totalMinutes <= 45) return '约45分钟';
  if (totalMinutes <= 60) return '约1小时';
  return '约' + Math.ceil(totalMinutes / 30) * 30 + '分钟';
}

module.exports = {
  formatPrice,
  formatPriceShort,
  splitPrice,
  formatTime,
  timeAgo,
  generateId,
  debounce,
  throttle,
  ORDER_STATUS_MAP,
  getOrderStatusInfo,
  maskPhone,
  deepClone,
  estimateDeliveryTime
};
