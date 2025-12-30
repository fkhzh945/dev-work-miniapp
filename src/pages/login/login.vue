<template>
  <view class="login-container">
    <!-- 背景装饰元素 -->
    <view class="bg-decoration">
      <!-- 网格背景 -->
      <view class="grid-bg"></view>
      
      <!-- 大圆形装饰 -->
      <view class="decoration-circle circle-1"></view>
      <view class="decoration-circle circle-2"></view>
      <view class="decoration-circle circle-3"></view>
      <view class="decoration-circle circle-4"></view>
      
      <!-- 几何图形装饰 -->
      <view class="decoration-shape shape-1"></view>
      <view class="decoration-shape shape-2"></view>
      <view class="decoration-shape shape-3"></view>
      <view class="decoration-shape shape-4"></view>
      
      <!-- 光晕效果 -->
      <view class="glow-effect glow-1"></view>
      <view class="glow-effect glow-2"></view>
      
      <!-- SVG 插画装饰 -->
      <view class="svg-decoration">
        <svg class="svg-bg" viewBox="0 0 400 400" xmlns="http://www.w3.org/2000/svg">
          <!-- 抽象几何图形 -->
          <defs>
            <linearGradient id="grad1" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" style="stop-color:rgba(255,255,255,0.2);stop-opacity:1" />
              <stop offset="100%" style="stop-color:rgba(255,255,255,0.05);stop-opacity:1" />
            </linearGradient>
          </defs>
          <path d="M50,100 Q150,50 250,100 T450,100" stroke="rgba(255,255,255,0.15)" stroke-width="2" fill="none"/>
          <path d="M100,200 Q200,150 300,200 T500,200" stroke="rgba(255,255,255,0.12)" stroke-width="2" fill="none"/>
          <circle cx="150" cy="150" r="40" fill="url(#grad1)"/>
          <circle cx="300" cy="250" r="30" fill="rgba(255,255,255,0.1)"/>
          <polygon points="200,100 250,150 200,200 150,150" fill="rgba(255,255,255,0.08)" opacity="0.8"/>
          <!-- 连接线 -->
          <line x1="150" y1="150" x2="200" y2="150" stroke="rgba(255,255,255,0.1)" stroke-width="1"/>
          <line x1="300" y1="250" x2="250" y2="200" stroke="rgba(255,255,255,0.1)" stroke-width="1"/>
        </svg>
      </view>
    </view>
    
    <view class="login-header">
      <text class="title">研发一站式平台</text>
      <text class="subtitle">欢迎登录</text>
    </view>
    
    <view class="login-form">
      <view class="form-item">
        <input 
          class="input" 
          type="text" 
          v-model="form.username" 
          placeholder="请输入用户名"
          placeholder-class="input-placeholder"
        />
      </view>
      
      <view class="form-item">
        <input 
          class="input" 
          type="password" 
          v-model="form.password" 
          placeholder="请输入密码"
          placeholder-class="input-placeholder"
        />
      </view>
      
      <button 
        class="login-btn" 
        :loading="loading"
        @click="handleLogin"
      >
        登录
      </button>
    </view>
  </view>
</template>

<script>
import { login } from '@/api/auth'
import { setToken, setUserInfo } from '@/utils/auth'
import { showLoading, hideLoading, showSuccess, showError } from '@/utils/index'

export default {
  data() {
    return {
      form: {
        username: 'admin',
        password: 'admin123'
      },
      loading: false
    }
  },
  onLoad() {
    // 如果已登录，跳转到首页
    const token = uni.getStorageSync('token')
    if (token) {
      uni.switchTab({
        url: '/pages/index/index'
      })
    }
  },
  methods: {
    async handleLogin() {
      if (!this.form.username || !this.form.password) {
        showError('请输入用户名和密码')
        return
      }
      
      this.loading = true
      showLoading('登录中...')
      
      try {
        console.log('开始登录，用户名:', this.form.username)
        
        const res = await login({
          username: this.form.username,
          password: this.form.password,
          remember_me: false
        })
        
        console.log('登录响应 - 完整响应:', res)
        console.log('登录响应 - res类型:', typeof res)
        console.log('登录响应 - res.data:', res.data)
        console.log('登录响应 - res.token:', res.token)
        console.log('登录响应 - res.access_token:', res.access_token)
        
        // 兼容不同的返回格式
        // 格式1: { code: 200, data: { token: '...', user: {...} } }
        // 格式2: { token: '...', user: {...} }
        // 格式3: { access_token: '...', user: {...} } (OAuth2 格式)
        // 格式4: { data: { access_token: '...', user: {...} } }
        let token = null
        let user = null
        
        // 尝试从不同位置提取 token
        if (res.access_token) {
          token = res.access_token
          user = res.user || res.data?.user
        } else if (res.token) {
          token = res.token
          user = res.user || res.data?.user
        } else if (res.data) {
          if (res.data.access_token) {
            token = res.data.access_token
            user = res.data.user
          } else if (res.data.token) {
            token = res.data.token
            user = res.data.user
          } else if (typeof res.data === 'object') {
            // 如果 data 是对象，可能 token 就在 data 的某个字段
            token = res.data.access_token || res.data.token
            user = res.data.user
          }
        }
        
        console.log('提取的 token:', token ? '已找到' : '未找到')
        console.log('提取的 user:', user)
        
        if (token) {
          // 保存token和用户信息
          setToken(token)
          if (user) {
            setUserInfo(user)
          } else {
            // 如果没有用户信息，至少保存用户名
            setUserInfo({ username: this.form.username })
          }
          
          console.log('Token 已保存，准备跳转')
          
          hideLoading()
          showSuccess('登录成功')
          
          // 跳转到首页
          setTimeout(() => {
            uni.switchTab({
              url: '/pages/index/index'
            })
          }, 500)
        } else {
          console.error('登录失败：未找到 token', {
            response: res,
            responseKeys: Object.keys(res || {}),
            responseDataKeys: res.data ? Object.keys(res.data) : 'no data'
          })
          hideLoading()
          showError(res.message || res.msg || '登录失败：未获取到token，请检查响应格式')
        }
      } catch (error) {
        console.error('登录异常:', error)
        console.error('错误详情:', {
          message: error.message,
          stack: error.stack,
          error: error
        })
        hideLoading()
        showError(error.message || '登录失败，请检查网络连接')
      } finally {
        this.loading = false
      }
    }
  }
}
</script>

<style scoped>
.login-container {
  min-height: 100vh;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 50%, #667eea 100%);
  background-size: 200% 200%;
  animation: gradientShift 15s ease infinite;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 60rpx 40rpx;
  position: relative;
  overflow: hidden;
}

@keyframes gradientShift {
  0%, 100% {
    background-position: 0% 50%;
  }
  50% {
    background-position: 100% 50%;
  }
}

/* 背景装饰层 */
.bg-decoration {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
  overflow: hidden;
}

/* 网格背景 */
.grid-bg {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background-image: 
    linear-gradient(rgba(255, 255, 255, 0.03) 1px, transparent 1px),
    linear-gradient(90deg, rgba(255, 255, 255, 0.03) 1px, transparent 1px);
  background-size: 50rpx 50rpx;
  opacity: 0.5;
  animation: gridMove 20s linear infinite;
}

@keyframes gridMove {
  0% {
    transform: translate(0, 0);
  }
  100% {
    transform: translate(50rpx, 50rpx);
  }
}

/* 圆形装饰 */
.decoration-circle {
  position: absolute;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.1);
  backdrop-filter: blur(20rpx);
  animation: float 20s ease-in-out infinite;
}

.circle-1 {
  width: 400rpx;
  height: 400rpx;
  top: -100rpx;
  right: -100rpx;
  animation-delay: 0s;
}

.circle-2 {
  width: 300rpx;
  height: 300rpx;
  bottom: -50rpx;
  left: -50rpx;
  background: rgba(255, 255, 255, 0.08);
  animation-delay: 5s;
}

.circle-3 {
  width: 200rpx;
  height: 200rpx;
  top: 30%;
  left: 10%;
  background: rgba(255, 255, 255, 0.12);
  animation-delay: 10s;
}

.circle-4 {
  width: 150rpx;
  height: 150rpx;
  top: 70%;
  right: 15%;
  background: rgba(255, 255, 255, 0.09);
  animation-delay: 15s;
}

/* 几何图形装饰 */
.decoration-shape {
  position: absolute;
  background: rgba(255, 255, 255, 0.08);
  backdrop-filter: blur(10rpx);
  animation: rotate 30s linear infinite;
}

.shape-1 {
  width: 120rpx;
  height: 120rpx;
  top: 20%;
  right: 15%;
  transform: rotate(45deg);
  clip-path: polygon(50% 0%, 100% 50%, 50% 100%, 0% 50%);
  animation-delay: 0s;
}

.shape-2 {
  width: 80rpx;
  height: 80rpx;
  bottom: 25%;
  right: 20%;
  transform: rotate(30deg);
  clip-path: polygon(30% 0%, 70% 0%, 100% 30%, 100% 70%, 70% 100%, 30% 100%, 0% 70%, 0% 30%);
  animation-delay: 10s;
}

.shape-3 {
  width: 100rpx;
  height: 100rpx;
  top: 60%;
  left: 8%;
  transform: rotate(60deg);
  clip-path: polygon(50% 0%, 61% 35%, 98% 35%, 68% 57%, 79% 91%, 50% 70%, 21% 91%, 32% 57%, 2% 35%, 39% 35%);
  animation-delay: 15s;
}

.shape-4 {
  width: 60rpx;
  height: 60rpx;
  top: 15%;
  left: 25%;
  transform: rotate(15deg);
  clip-path: polygon(50% 0%, 100% 38%, 82% 100%, 18% 100%, 0% 38%);
  animation-delay: 20s;
}

/* 光晕效果 */
.glow-effect {
  position: absolute;
  border-radius: 50%;
  background: radial-gradient(circle, rgba(255, 255, 255, 0.2) 0%, transparent 70%);
  filter: blur(40rpx);
  animation: glowPulse 8s ease-in-out infinite;
}

.glow-1 {
  width: 300rpx;
  height: 300rpx;
  top: 10%;
  right: 10%;
  animation-delay: 0s;
}

.glow-2 {
  width: 250rpx;
  height: 250rpx;
  bottom: 15%;
  left: 12%;
  animation-delay: 4s;
}

@keyframes glowPulse {
  0%, 100% {
    opacity: 0.4;
    transform: scale(1);
  }
  50% {
    opacity: 0.7;
    transform: scale(1.2);
  }
}

/* SVG 装饰 */
.svg-decoration {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  opacity: 0.6;
  animation: svgMove 25s ease-in-out infinite;
}

.svg-bg {
  width: 100%;
  height: 100%;
  transform: scale(1.2);
}

@keyframes float {
  0%, 100% {
    transform: translate(0, 0) scale(1);
    opacity: 0.6;
  }
  33% {
    transform: translate(30rpx, -30rpx) scale(1.1);
    opacity: 0.8;
  }
  66% {
    transform: translate(-20rpx, 20rpx) scale(0.9);
    opacity: 0.7;
  }
}

@keyframes rotate {
  0% {
    transform: rotate(0deg);
  }
  100% {
    transform: rotate(360deg);
  }
}

@keyframes svgMove {
  0%, 100% {
    transform: translate(0, 0) scale(1.2);
  }
  50% {
    transform: translate(-50rpx, -30rpx) scale(1.3);
  }
}

.login-header {
  text-align: center;
  margin-bottom: 120rpx;
  position: relative;
  z-index: 10;
}

.title {
  display: block;
  font-size: 64rpx;
  font-weight: 700;
  color: #fff;
  margin-bottom: 24rpx;
  line-height: 1.2;
  text-shadow: 0 4rpx 12rpx rgba(0, 0, 0, 0.15);
}

.subtitle {
  display: block;
  font-size: 30rpx;
  color: rgba(255, 255, 255, 0.9);
  font-weight: 400;
}

.login-form {
  width: 100%;
  max-width: 600rpx;
  position: relative;
  z-index: 10;
}

.form-item {
  margin-bottom: 32rpx;
}

.input {
  width: 100%;
  height: 96rpx;
  background-color: rgba(255, 255, 255, 0.98);
  backdrop-filter: blur(10rpx);
  border-radius: 20rpx;
  padding: 0 32rpx;
  font-size: 30rpx;
  box-sizing: border-box;
  border: 1rpx solid rgba(255, 255, 255, 0.3);
  box-shadow: 0 4rpx 16rpx rgba(0, 0, 0, 0.1);
  transition: all 0.3s ease;
}

.input:focus {
  border-color: rgba(255, 255, 255, 0.5);
  box-shadow: 0 6rpx 20rpx rgba(0, 0, 0, 0.15);
}

.input-placeholder {
  color: #bfbfbf;
}

.login-btn {
  width: 100%;
  height: 96rpx;
  background: linear-gradient(135deg, #ffffff 0%, #f8f9fa 100%);
  color: #667eea;
  border-radius: 20rpx;
  font-size: 34rpx;
  font-weight: 600;
  margin-top: 48rpx;
  border: none;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 8rpx 24rpx rgba(0, 0, 0, 0.15);
  transition: all 0.3s ease;
}

.login-btn:active {
  transform: scale(0.98);
  box-shadow: 0 4rpx 16rpx rgba(0, 0, 0, 0.12);
}

.login-btn::after {
  border: none;
}

.tips {
  margin-top: 48rpx;
  text-align: center;
  color: rgba(255, 255, 255, 0.85);
  font-size: 24rpx;
  position: relative;
  z-index: 1;
}
</style>

