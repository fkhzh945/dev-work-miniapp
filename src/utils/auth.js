/**
 * 检查是否已登录
 */
export const isLoggedIn = () => {
  const token = uni.getStorageSync('token')
  return !!token
}

/**
 * 获取token
 */
export const getToken = () => {
  return uni.getStorageSync('token')
}

/**
 * 设置token
 */
export const setToken = (token) => {
  uni.setStorageSync('token', token)
}

/**
 * 清除token
 */
export const clearToken = () => {
  uni.removeStorageSync('token')
  uni.removeStorageSync('userInfo')
}

/**
 * 获取用户信息
 */
export const getUserInfo = () => {
  return uni.getStorageSync('userInfo')
}

/**
 * 设置用户信息
 */
export const setUserInfo = (userInfo) => {
  uni.setStorageSync('userInfo', userInfo)
}

