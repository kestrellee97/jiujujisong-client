/**
 * 购物车本地存储管理
 * 购物车数据存在本地storage，因为用户可能还没登录就开始加购
 * 
 * 购物车数据结构：
 * {
 *   warehouseId: 'xxx',       // 当前仓库ID
 *   items: [
 *     {
 *       productId: 'xxx',
 *       name: '青岛啤酒经典',
 *       spec: '500ml*6',
 *       price: 2990,          // 单位：分
 *       image: 'xxx',
 *       quantity: 2,
 *       checked: true         // 是否选中
 *     }
 *   ],
 *   couponId: null,           // 选中的优惠券ID
 *   updateTime: 1700000000000
 * }
 */

const CART_KEY = 'jiuxiaoer_cart';

/**
 * 获取购物车数据
 * @returns {object}
 */
function getCart() {
  try {
    const cart = wx.getStorageSync(CART_KEY);
    return cart || { warehouseId: '', items: [], couponId: null, updateTime: 0 };
  } catch (e) {
    return { warehouseId: '', items: [], couponId: null, updateTime: 0 };
  }
}

/**
 * 保存购物车数据
 * @param {object} cart 
 */
function saveCart(cart) {
  cart.updateTime = Date.now();
  try {
    wx.setStorageSync(CART_KEY, cart);
  } catch (e) {
    console.error('保存购物车失败：', e);
  }
  // 通知购物车页面更新
  notifyCartUpdate(cart);
}

/**
 * 添加商品到购物车
 * @param {object} product - 商品信息
 * @param {number} quantity - 数量，默认1
 * @param {string} warehouseId - 仓库ID
 * @returns {object} 更新后的购物车
 */
function addItem(product, quantity = 1, warehouseId) {
  const cart = getCart();
  
  // 如果仓库变了，提示用户
  if (cart.warehouseId && cart.items.length > 0 && cart.warehouseId !== warehouseId) {
    wx.showModal({
      title: '提示',
      content: '您切换了配送仓库，购物车将被清空',
      success(res) {
        if (res.confirm) {
          const newCart = {
            warehouseId,
            items: [{
              productId: product._id || product.productId,
              name: product.name,
              spec: product.spec || '',
              price: product.price,
              image: product.image || product.images?.[0] || '',
              quantity,
              checked: true
            }],
            couponId: null,
            updateTime: Date.now()
          };
          saveCart(newCart);
        }
      }
    });
    return cart;
  }
  
  cart.warehouseId = warehouseId;
  
  // 查找是否已存在该商品
  const existIndex = cart.items.findIndex(
    item => item.productId === (product._id || product.productId)
  );
  
  if (existIndex > -1) {
    cart.items[existIndex].quantity += quantity;
  } else {
    cart.items.push({
      productId: product._id || product.productId,
      name: product.name,
      spec: product.spec || '',
      price: product.price,
      image: product.image || product.images?.[0] || '',
      quantity,
      checked: true
    });
  }
  
  saveCart(cart);
  wx.showToast({ title: '已加入购物车', icon: 'success', duration: 1000 });
  return cart;
}

/**
 * 移除购物车中的商品
 * @param {string} productId 
 * @returns {object}
 */
function removeItem(productId) {
  const cart = getCart();
  cart.items = cart.items.filter(item => item.productId !== productId);
  saveCart(cart);
  return cart;
}

/**
 * 更新商品数量
 * @param {string} productId 
 * @param {number} quantity 
 * @returns {object}
 */
function updateQuantity(productId, quantity) {
  const cart = getCart();
  const item = cart.items.find(item => item.productId === productId);
  if (item) {
    if (quantity <= 0) {
      cart.items = cart.items.filter(i => i.productId !== productId);
    } else {
      item.quantity = quantity;
    }
  }
  saveCart(cart);
  return cart;
}

/**
 * 切换商品选中状态
 * @param {string} productId 
 * @returns {object}
 */
function toggleCheck(productId) {
  const cart = getCart();
  const item = cart.items.find(item => item.productId === productId);
  if (item) {
    item.checked = !item.checked;
  }
  saveCart(cart);
  return cart;
}

/**
 * 全选/取消全选
 * @param {boolean} checked 
 * @returns {object}
 */
function toggleCheckAll(checked) {
  const cart = getCart();
  cart.items.forEach(item => { item.checked = checked; });
  saveCart(cart);
  return cart;
}

/**
 * 设置优惠券
 * @param {string|null} couponId 
 */
function setCoupon(couponId) {
  const cart = getCart();
  cart.couponId = couponId;
  saveCart(cart);
  return cart;
}

/**
 * 清空购物车
 * @returns {object}
 */
function clearCart() {
  const cart = { warehouseId: '', items: [], couponId: null, updateTime: Date.now() };
  saveCart(cart);
  return cart;
}

/**
 * 清除已选中的商品（下单成功后调用）
 * @returns {object}
 */
function clearChecked() {
  const cart = getCart();
  cart.items = cart.items.filter(item => !item.checked);
  cart.couponId = null;
  saveCart(cart);
  return cart;
}

/**
 * 获取购物车商品总数
 * @returns {number}
 */
function getTotalCount() {
  const cart = getCart();
  return cart.items.reduce((sum, item) => sum + item.quantity, 0);
}

/**
 * 获取已选中商品总数
 * @returns {number}
 */
function getCheckedCount() {
  const cart = getCart();
  return cart.items.filter(i => i.checked).reduce((sum, item) => sum + item.quantity, 0);
}

/**
 * 获取已选中商品总价（分）
 * @returns {number}
 */
function getCheckedTotal() {
  const cart = getCart();
  return cart.items
    .filter(i => i.checked)
    .reduce((sum, item) => sum + item.price * item.quantity, 0);
}

/**
 * 获取已选中的商品列表
 * @returns {Array}
 */
function getCheckedItems() {
  const cart = getCart();
  return cart.items.filter(i => i.checked);
}

/**
 * 是否全选
 * @returns {boolean}
 */
function isAllChecked() {
  const cart = getCart();
  return cart.items.length > 0 && cart.items.every(i => i.checked);
}

/**
 * 通知购物车更新（通过事件总线或页面调用）
 */
function notifyCartUpdate(cart) {
  // 更新tabBar购物车角标
  const count = cart.items.reduce((sum, item) => sum + item.quantity, 0);
  if (count > 0) {
    wx.setTabBarBadge({
      index: 2,
      text: count > 99 ? '99+' : String(count)
    });
  } else {
    wx.removeTabBarBadge({ index: 2 });
  }
}

// 对外暴露语义化别名，兼容任务规范中的函数命名要求
// addToCart(product, quantity, warehouseId)
const addToCart = addItem;
// removeFromCart(productId)
const removeFromCart = removeItem;
// getCartCount() - 返回总数量
const getCartCount = getTotalCount;
// getCartTotal() - 返回已选中商品总金额（分）
const getCartTotal = getCheckedTotal;

module.exports = {
  getCart,
  addItem,
  addToCart,
  removeItem,
  removeFromCart,
  updateQuantity,
  toggleCheck,
  toggleCheckAll,
  setCoupon,
  clearCart,
  clearChecked,
  getTotalCount,
  getCartCount,
  getCheckedCount,
  getCheckedTotal,
  getCartTotal,
  getCheckedItems,
  isAllChecked,
  notifyCartUpdate
};

console.log('Updated: utils/cart.js');
