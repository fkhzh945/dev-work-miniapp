import { post, get } from '@/utils/request'

/**
 * 用户登录
 * @param {Object} data - 登录数据
 * @param {string} data.username - 用户名或邮箱
 * @param {string} data.password - 密码
 * @param {boolean} data.remember_me - 记住我（可选，默认为 false）
 */
export const login = (data) => {
  // 转换为后端期望的格式
  return post('/auth/login', {
    username_or_email: data.username || data.username_or_email,
    password: data.password,
    remember_me: data.remember_me !== undefined ? data.remember_me : false
  })
}

/**
 * 获取当前用户信息
 */
export const getCurrentUser = () => {
  return get('/auth/me')
}

/**
 * 退出登录
 */
export const logout = () => {
  return post('/auth/logout')
}

