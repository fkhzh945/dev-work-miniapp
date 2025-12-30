import { get, post, put, del } from '@/utils/request'

/**
 * 获取缺陷列表
 * @param {Object} params - 查询参数
 * @param {number} params.page - 页码
 * @param {number} params.pageSize - 每页数量
 * @param {string} params.status - 状态筛选
 */
export const getDefectList = (params = {}) => {
  return get('/defects', {
    page: params.page || 1,
    pageSize: params.pageSize || 10,
    ...params
  })
}

/**
 * 获取缺陷详情
 * @param {number|string} id - 缺陷ID
 */
export const getDefectDetail = (id) => {
  return get(`/defects/${id}`)
}

/**
 * 创建缺陷
 * @param {Object} data - 缺陷数据
 * @param {string} data.title - 缺陷标题（必填）
 * @param {string} data.description - 缺陷描述（必填）
 * @param {string} data.severity - 严重程度（必填）
 * @param {string} data.priority - 优先级（必填）
 * @param {string} data.status - 状态（可选）
 * @param {number} data.project_id - 关联项目ID（可选）
 * @param {number} data.product_id - 关联产品ID（可选）
 * @param {string} data.introduction_reason - 缺陷引入原因（可选，不需要必填）
 */
export const createDefect = (data) => {
  // 不包含 introduction_reason 字段，或者如果为空则不发送
  const payload = { ...data }
  if (!payload.introduction_reason || payload.introduction_reason.trim() === '') {
    delete payload.introduction_reason
  }
  return post('/defects', payload)
}

/**
 * 更新缺陷
 * @param {number|string} id - 缺陷ID
 * @param {Object} data - 缺陷数据
 */
export const updateDefect = (id, data) => {
  return put(`/defects/${id}`, data)
}

/**
 * 删除缺陷
 * @param {number|string} id - 缺陷ID
 */
export const deleteDefect = (id) => {
  return del(`/defects/${id}`)
}


