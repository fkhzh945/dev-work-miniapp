/**
 * 格式化日期
 */
export const formatDate = (date, format = 'YYYY-MM-DD HH:mm:ss') => {
  if (!date) return ''
  const d = new Date(date)
  const year = d.getFullYear()
  const month = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  const hour = String(d.getHours()).padStart(2, '0')
  const minute = String(d.getMinutes()).padStart(2, '0')
  const second = String(d.getSeconds()).padStart(2, '0')
  
  return format
    .replace('YYYY', year)
    .replace('MM', month)
    .replace('DD', day)
    .replace('HH', hour)
    .replace('mm', minute)
    .replace('ss', second)
}

/**
 * 显示加载提示
 */
export const showLoading = (title = '加载中...') => {
  uni.showLoading({
    title,
    mask: true
  })
}

/**
 * 隐藏加载提示
 */
export const hideLoading = () => {
  uni.hideLoading()
}

/**
 * 显示成功提示
 */
export const showSuccess = (title = '操作成功') => {
  uni.showToast({
    title,
    icon: 'success',
    duration: 2000
  })
}

/**
 * 显示错误提示
 */
export const showError = (title = '操作失败') => {
  uni.showToast({
    title,
    icon: 'none',
    duration: 2000
  })
}

/**
 * 获取审批状态文本
 */
export const getApprovalStatusText = (status) => {
  const statusMap = {
    'pending': '待审批',
    'approving': '审批中',
    'approved': '已通过',
    'rejected': '已拒绝',
    'draft': '草稿'
  }
  return statusMap[status] || status || '未知'
}

/**
 * 获取审批状态颜色
 */
export const getApprovalStatusColor = (status) => {
  const colorMap = {
    'pending': '#ff9500',
    'approving': '#ff9500',
    'approved': '#4cd964',
    'rejected': '#ff3b30',
    'draft': '#999'
  }
  return colorMap[status] || '#999'
}

/**
 * 获取使用状态文本（usage_status）
 * 字典值：草稿、已激活、已废弃
 */
export const getUsageStatusText = (usageStatus) => {
  const statusMap = {
    'draft': '草稿',
    'active': '已激活',
    'activated': '已激活',
    'deprecated': '已废弃',
    'abandoned': '已废弃',
    'disabled': '已废弃',
    // 兼容可能的其他值
    '草稿': '草稿',
    '已激活': '已激活',
    '已废弃': '已废弃',
    // 数字编码（如果后端使用）
    0: '草稿',
    1: '已激活',
    2: '已废弃'
  }
  return statusMap[usageStatus] || usageStatus || '未知'
}

/**
 * 获取使用状态颜色（usage_status）
 * 草稿：#999（灰色）
 * 已激活：#4cd964（绿色）
 * 已废弃：#ff3b30（红色）
 */
export const getUsageStatusColor = (usageStatus) => {
  const colorMap = {
    'draft': '#999',
    'active': '#4cd964',
    'activated': '#4cd964',
    'deprecated': '#ff3b30',
    'abandoned': '#ff3b30',
    'disabled': '#ff3b30',
    // 中文值
    '草稿': '#999',
    '已激活': '#4cd964',
    '已废弃': '#ff3b30',
    // 数字编码
    0: '#999',
    1: '#4cd964',
    2: '#ff3b30'
  }
  return colorMap[usageStatus] || '#999'
}

/**
 * 获取使用状态文本（兼容旧接口）
 */
export const getActiveStatusText = (isActive) => {
  if (isActive === true || isActive === 'true' || isActive === 1) {
    return '启用'
  }
  return '禁用'
}

/**
 * 获取使用状态颜色（兼容旧接口）
 */
export const getActiveStatusColor = (isActive) => {
  if (isActive === true || isActive === 'true' || isActive === 1) {
    return '#4cd964'
  }
  return '#999'
}

/**
 * 获取状态文本（兼容旧接口，优先显示审批状态）
 */
export const getStatusText = (status) => {
  return getApprovalStatusText(status)
}

/**
 * 获取状态颜色（兼容旧接口，优先显示审批状态）
 */
export const getStatusColor = (status) => {
  return getApprovalStatusColor(status)
}

