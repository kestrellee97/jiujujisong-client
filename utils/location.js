/**
 * LBS定位封装
 * 获取位置、逆地理编码、距离计算
 */

const TENCENT_MAP_KEY = 'I6PBZ-EUD6W-SSQRQ-3CKXV-UVTKK-Z7F2A'; // TODO: 替换为实际Key

/**
 * 获取用户当前位置
 * @returns {Promise<{latitude: number, longitude: number}>}
 */
function getCurrentLocation() {
  return new Promise((resolve, reject) => {
    wx.getLocation({
      type: 'gcj02',
      success(res) {
        resolve({
          latitude: res.latitude,
          longitude: res.longitude
        });
      },
      fail(err) {
        // 检查是否是权限问题
        if (err.errMsg && err.errMsg.includes('auth deny')) {
          wx.showModal({
            title: '位置权限',
            content: '需要获取您的位置信息来匹配最近的配送仓库，请在设置中开启位置权限',
            confirmText: '去设置',
            success(modalRes) {
              if (modalRes.confirm) {
                wx.openSetting();
              }
            }
          });
        }
        reject(err);
      }
    });
  });
}

/**
 * 选择地图上的位置
 * @returns {Promise}
 */
function chooseLocation() {
  return new Promise((resolve, reject) => {
    wx.chooseLocation({
      success(res) {
        resolve({
          name: res.name,
          address: res.address,
          latitude: res.latitude,
          longitude: res.longitude
        });
      },
      fail(err) {
        reject(err);
      }
    });
  });
}

/**
 * 逆地理编码 - 坐标转地址
 * @param {number} latitude 
 * @param {number} longitude 
 * @returns {Promise}
 */
function reverseGeocode(latitude, longitude) {
  return new Promise((resolve, reject) => {
    wx.request({
      url: `https://apis.map.qq.com/ws/geocoder/v1/`,
      data: {
        location: `${latitude},${longitude}`,
        key: TENCENT_MAP_KEY
      },
      success(res) {
        if (res.data && res.data.status === 0) {
          const result = res.data.result;
          resolve({
            address: result.address,
            city: result.ad_info.city,
            district: result.ad_info.district,
            street: result.address_component.street,
            streetNumber: result.address_component.street_number,
            recommend: result.formatted_addresses ? result.formatted_addresses.recommend : result.address
          });
        } else {
          reject(new Error('逆地理编码失败'));
        }
      },
      fail(err) {
        reject(err);
      }
    });
  });
}

/**
 * 地理编码 - 地址转坐标
 * @param {string} address 
 * @returns {Promise}
 */
function geocode(address) {
  return new Promise((resolve, reject) => {
    wx.request({
      url: `https://apis.map.qq.com/ws/geocoder/v1/`,
      data: {
        address,
        key: TENCENT_MAP_KEY
      },
      success(res) {
        if (res.data && res.data.status === 0) {
          resolve(res.data.result.location);
        } else {
          reject(new Error('地理编码失败'));
        }
      },
      fail(err) {
        reject(err);
      }
    });
  });
}

/**
 * 计算两点之间的距离（Haversine公式）
 * @param {number} lat1 
 * @param {number} lon1 
 * @param {number} lat2 
 * @param {number} lon2 
 * @returns {number} 距离（米）
 */
function calculateDistance(lat1, lon1, lat2, lon2) {
  const R = 6371000; // 地球半径（米）
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) *
    Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

function toRad(deg) {
  return deg * Math.PI / 180;
}

/**
 * 格式化距离显示
 * @param {number} meters 
 * @returns {string}
 */
function formatDistance(meters) {
  if (meters < 1000) {
    return Math.round(meters) + 'm';
  }
  return (meters / 1000).toFixed(1) + 'km';
}

module.exports = {
  getCurrentLocation,
  chooseLocation,
  reverseGeocode,
  geocode,
  calculateDistance,
  formatDistance
};
