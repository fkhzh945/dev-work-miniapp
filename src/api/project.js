import { get, post, put, del } from '@/utils/request'

/**
 * 获取项目列表
 * @param {Object} params - 查询参数
 * @param {number} params.page - 页码
 * @param {number} params.pageSize - 每页数量
 * @param {string} params.approval_status - 审批状态筛选
 */
export const getProjectList = (params = {}) => {
  return get('/project-applications', {
    page: params.page || 1,
    pageSize: params.pageSize || 10,
    ...params
  })
}

/**
 * 获取项目详情
 * @param {number|string} id - 项目ID
 */
export const getProjectDetail = (id) => {
  return get(`/project-applications/${id}`)
}

/**
 * 审批项目
 * @param {number|string} id - 项目ID
 * @param {Object} data - 审批数据
 * @param {string} data.status - 审批状态 (approved/rejected)
 * @param {string} data.comment - 审批意见
 */
export const approveProject = (id, data) => {
  return put(`/project-applications/${id}/approve`, data)
}

/**
 * 获取项目计划
 * @param {number|string} id - 项目ID
 */
export const getProjectPlans = (id) => {
  return get(`/project-applications/${id}/plans`)
}

/**
 * 获取项目关联的产品
 * @param {number|string} id - 项目ID
 */
export const getProjectProducts = (id) => {
  return get(`/project-applications/${id}/products`)
}

/**
 * 获取项目审批记录
 * @param {number|string} id - 项目ID
 */
export const getProjectApprovals = (id) => {
  return get(`/project-applications/${id}/approvals`)
}

