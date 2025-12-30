import { API_BASE_URL, REQUEST_TIMEOUT } from '@/config/index'

const BASE_URL = API_BASE_URL

// 请求拦截器
const requestInterceptor = (config) => {
  // 添加token
  const token = uni.getStorageSync('token')
  if (token) {
    config.header = config.header || {}
    config.header['Authorization'] = `Bearer ${token}`
  }
  
  // 设置默认header
  config.header = {
    'Content-Type': 'application/json',
    ...config.header
  }
  
  return config
}

// 响应拦截器
const responseInterceptor = (response) => {
  const { statusCode, data } = response
  
  // 开发环境打印响应信息
  if (process.env.NODE_ENV === 'development') {
    console.log('响应拦截器 - statusCode:', statusCode)
    console.log('响应拦截器 - data:', data)
  }
  
  // HTTP状态码处理
  if (statusCode === 200) {
    // 开发环境打印原始响应
    if (process.env.NODE_ENV === 'development') {
      console.log('响应拦截器 - 原始响应数据:', JSON.stringify(data, null, 2))
    }
    
    // 兼容不同的返回格式
    // 格式1: { code: 200, data: {...}, message: '...' }
    // 格式2: { code: "A000000", data: {...}, message: '...' } (字符串格式的成功code)
    // 格式3: 直接返回数据（code 字段可能是数据的一部分，如产品编码）
    // 格式4: { access_token: '...', user: {...} } (OAuth2 格式，登录接口)
    if (data && typeof data === 'object') {
      // 特殊处理：如果是登录接口且包含 access_token，直接返回
      if (data.access_token || data.token) {
        if (process.env.NODE_ENV === 'development') {
          console.log('响应拦截器 - 检测到 token，直接返回（可能是登录响应）')
        }
        return Promise.resolve(data)
      }
      
      // 检查是否有 code 字段
      if (data.code !== undefined) {
        // 判断 code 是否是业务状态码（而不是数据字段）
        // 业务状态码通常是：数字（如 200, 400, 500）或特定的成功字符串（如 "A000000", "000000"）
        // 如果 code 看起来像数据字段（如产品编码 "GT-iSIC-C200"），则视为数据的一部分
        const code = data.code
        const codeStr = String(code)
        
        // 判断是否为业务状态码
        const isStatusCode = (
          // 数字状态码
          (typeof code === 'number' && (code >= 100 && code < 600)) ||
          // 字符串数字状态码
          (codeStr === '200' || codeStr === '400' || codeStr === '401' || codeStr === '403' || 
           codeStr === '404' || codeStr === '500') ||
          // 特定的成功状态码字符串
          code === 'A000000' || code === '000000' || code === 'SUCCESS' || code === 'success' ||
          (typeof code === 'string' && code.endsWith('000000')) ||
          // 错误状态码字符串
          code === 'ERROR' || code === 'error' || code === 'FAIL' || code === 'fail'
        )
        
        if (isStatusCode) {
          // code 是业务状态码
          // 判断是否为成功状态码
          const isSuccess = (
            code === 200 || 
            code === '200' || 
            code === 'A000000' || 
            code === '000000' || 
            code === 'SUCCESS' || 
            code === 'success' ||
            (typeof code === 'string' && code.endsWith('000000'))
          )
          
          if (!isSuccess) {
            // token过期或无效
            if (code === 401 || code === 403 || code === '401' || code === '403') {
              uni.removeStorageSync('token')
              uni.removeStorageSync('userInfo')
              uni.reLaunch({
                url: '/pages/login/login'
              })
              const errorMsg = data.message || data.msg || '登录已过期，请重新登录'
              console.error('响应拦截器 - 认证失败:', {
                code: data.code,
                message: errorMsg,
                fullData: data
              })
              return Promise.reject(new Error(errorMsg))
            }
            // 其他业务错误
            let errorMsg = '请求失败'
            if (data.message) {
              errorMsg = data.message
            } else if (data.msg) {
              errorMsg = data.msg
            } else if (data.error) {
              errorMsg = typeof data.error === 'string' ? data.error : JSON.stringify(data.error)
            } else if (data.detail) {
              errorMsg = data.detail
            } else {
              errorMsg = `请求失败 (错误代码: ${data.code})`
            }
            
            console.error('响应拦截器 - 业务错误:', {
              code: data.code,
              message: errorMsg,
              fullData: data,
              url: response.url || 'unknown',
              statusCode: response.statusCode
            })
            
            return Promise.reject(new Error(errorMsg))
          }
          // 成功状态码，返回整个对象或 data 字段
          const result = data.data !== undefined ? data : data
          return Promise.resolve(result)
        } else {
          // code 不是业务状态码，而是数据的一部分（如产品编码 "GT-iSIC-C200"），直接返回数据
          console.log('响应拦截器 - code 是数据字段，不是状态码:', {
            code: code,
            codeType: typeof code,
            isStatusCode: false,
            willReturn: '完整数据对象'
          })
          return Promise.resolve(data)
        }
      }
      // 没有 code 字段，直接返回数据（这是正常情况，很多接口直接返回数据）
      return Promise.resolve(data)
    }
    // data 不是对象，直接返回
    return Promise.resolve(data)
  } else if (statusCode === 401 || statusCode === 403) {
    // token过期
    uni.removeStorageSync('token')
    uni.removeStorageSync('userInfo')
    uni.reLaunch({
      url: '/pages/login/login'
    })
    return Promise.reject(new Error('登录已过期，请重新登录'))
  } else if (statusCode === 422) {
    // 422 验证错误，显示后端返回的具体错误信息
    let errorMsg = '数据验证失败'
    if (data && typeof data === 'object') {
      // 尝试提取错误信息
      if (data.message) {
        errorMsg = data.message
      } else if (data.msg) {
        errorMsg = data.msg
      } else if (data.error) {
        errorMsg = data.error
      } else if (data.errors && Array.isArray(data.errors)) {
        // 如果是数组格式的错误
        errorMsg = data.errors.map(err => err.message || err.msg || err).join('; ')
      } else if (data.errors && typeof data.errors === 'object') {
        // 如果是对象格式的错误（字段验证错误）
        const errorFields = Object.keys(data.errors)
        errorMsg = errorFields.map(field => {
          const fieldError = data.errors[field]
          if (Array.isArray(fieldError)) {
            return `${field}: ${fieldError.join(', ')}`
          }
          return `${field}: ${fieldError}`
        }).join('; ')
      } else if (typeof data === 'string') {
        errorMsg = data
      }
    }
    return Promise.reject(new Error(errorMsg))
  } else {
    // 其他错误状态码
    let errorMsg = `请求失败: ${statusCode}`
    if (data && typeof data === 'object') {
      errorMsg = data.message || data.msg || data.error || errorMsg
    } else if (typeof data === 'string') {
      errorMsg = data
    }
    return Promise.reject(new Error(errorMsg))
  }
}

// 封装uni.request
export const request = (options) => {
  return new Promise((resolve, reject) => {
    // 请求拦截
    const config = requestInterceptor({
      url: BASE_URL + options.url,
      method: options.method || 'GET',
      data: options.data || {},
      header: options.header || {},
      timeout: options.timeout || REQUEST_TIMEOUT
    })
    
    // 开发环境打印请求信息（便于调试）
    if (process.env.NODE_ENV === 'development') {
      const fullUrl = config.url.startsWith('http') ? config.url : `${BASE_URL}${config.url}`
      console.log('请求信息:', {
        url: config.url,
        fullUrl: fullUrl,
        method: config.method,
        data: config.data,
        header: config.header
      })
    }
    
    uni.request({
      ...config,
      success: (res) => {
        // 添加 url 到响应对象，便于调试
        res.url = config.url
        
        // 开发环境打印响应信息（便于调试）
        if (process.env.NODE_ENV === 'development') {
          console.log('请求成功 - 响应信息:', {
            url: config.url,
            statusCode: res.statusCode,
            data: res.data
          })
        }
        
        // 响应拦截
        responseInterceptor(res)
          .then(data => {
            if (process.env.NODE_ENV === 'development') {
              console.log('响应拦截器处理成功:', data)
            }
            resolve(data)
          })
          .catch(err => {
            console.error('响应拦截器处理失败:', {
              error: err,
              message: err.message,
              url: config.url,
              statusCode: res.statusCode,
              responseData: res.data
            })
            reject(err)
          })
      },
      fail: (err) => {
        let errorMsg = '网络请求失败'
        if (err.errMsg) {
          if (err.errMsg.includes('timeout')) {
            errorMsg = '请求超时，请检查网络'
          } else if (err.errMsg.includes('fail')) {
            errorMsg = '网络连接失败，请检查网络设置'
          }
        }
        uni.showToast({
          title: errorMsg,
          icon: 'none',
          duration: 2000
        })
        reject(new Error(errorMsg))
      }
    })
  })
}

// 封装常用请求方法
export const get = (url, params = {}) => {
  const paramStr = Object.keys(params).length > 0 
    ? '?' + Object.keys(params).map(key => `${key}=${encodeURIComponent(params[key])}`).join('&')
    : ''
  return request({
    url: url + paramStr,
    method: 'GET'
  })
}

export const post = (url, data = {}) => {
  return request({
    url,
    method: 'POST',
    data
  })
}

export const put = (url, data = {}) => {
  return request({
    url,
    method: 'PUT',
    data
  })
}

export const del = (url, data = {}) => {
  return request({
    url,
    method: 'DELETE',
    data
  })
}

