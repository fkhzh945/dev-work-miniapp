import { get } from '@/utils/request'

/**
 * 获取仪表盘统计数据
 * @returns {Promise} 返回统计数据
 */
export const getDashboard = () => {
  return get('/analytics/dashboard')
}

