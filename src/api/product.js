import { get, post, put, del } from '@/utils/request'

/**
 * 获取产品列表
 * @param {Object} params - 查询参数
 * @param {number} params.page - 页码
 * @param {number} params.pageSize - 每页数量
 * @param {string} params.status - 状态筛选
 */
export const getProductList = (params = {}) => {
  return get('/products', {
    page: params.page || 1,
    pageSize: params.pageSize || 10,
    ...params
  })
}

/**
 * 获取产品详情
 * @param {number|string} id - 产品ID
 */
export const getProductDetail = (id) => {
  return get(`/products/${id}`)
}

/**
 * 审批产品
 * @param {number|string} id - 产品ID
 * @param {Object} data - 审批数据
 * @param {string} data.status - 审批状态 (approved/rejected)
 * @param {string} data.comment - 审批意见
 */
export const approveProduct = (id, data) => {
  return put(`/products/${id}/approve`, data)
}

/**
 * 获取产品审批记录
 * @param {number|string} id - 产品ID
 */
export const getProductApprovals = (id) => {
  return get(`/products/${id}/approvals`)
}

