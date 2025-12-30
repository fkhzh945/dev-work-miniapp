<template>
  <view class="container">
    <!-- 用户信息头部 -->
    <view class="header">
      <view class="user-card">
        <view class="avatar-section">
          <view class="avatar">
            <text class="avatar-text">{{ avatarText }}</text>
          </view>
        </view>
        <view class="user-info">
          <text class="username">{{ userInfo.username || '未登录' }}</text>
          <text class="email" v-if="userInfo.email">{{ userInfo.email }}</text>
          <text class="name" v-if="userInfo.first_name || userInfo.last_name">
            {{ userInfo.first_name || '' }} {{ userInfo.last_name || '' }}
          </text>
        </view>
      </view>
    </view>

    <!-- 功能列表 -->
    <view class="menu-section">
      <view class="menu-title">账户信息</view>
      <view class="menu-list">
        <view class="menu-item" @click="handleEditProfile">
          <view class="menu-left">
            <text class="menu-icon">👤</text>
            <text class="menu-text">个人信息</text>
          </view>
          <text class="menu-arrow">></text>
        </view>
        <view class="menu-item" v-if="userInfo.id">
          <view class="menu-left">
            <text class="menu-icon">🆔</text>
            <text class="menu-text">用户ID</text>
          </view>
          <text class="menu-value">{{ userInfo.id }}</text>
        </view>
      </view>
    </view>

    <view class="menu-section">
      <view class="menu-title">设置</view>
      <view class="menu-list">
        <view class="menu-item" @click="handleAbout">
          <view class="menu-left">
            <text class="menu-icon">ℹ️</text>
            <text class="menu-text">关于我们</text>
          </view>
          <text class="menu-arrow">></text>
        </view>
      </view>
    </view>

    <!-- 退出登录按钮 -->
    <view class="logout-section">
      <button class="logout-btn" @click="handleLogout">退出登录</button>
    </view>
  </view>
</template>

<script>
import { getUserInfo, clearToken } from '@/utils/auth'
import { logout } from '@/api/auth'
import { showLoading, hideLoading, showSuccess, showError } from '@/utils/index'

export default {
  data() {
    return {
      userInfo: {}
    }
  },
  computed: {
    avatarText() {
      if (this.userInfo.first_name) {
        return this.userInfo.first_name.charAt(0)
      }
      if (this.userInfo.username) {
        return this.userInfo.username.charAt(0).toUpperCase()
      }
      return '用'
    }
  },
  onLoad() {
    this.loadUserInfo()
  },
  onShow() {
    this.loadUserInfo()
  },
  methods: {
    loadUserInfo() {
      const userInfo = getUserInfo()
      if (!userInfo) {
        // 未登录，跳转到登录页
        uni.reLaunch({
          url: '/pages/login/login'
        })
        return
      }
      this.userInfo = userInfo
    },
    handleEditProfile() {
      uni.showToast({
        title: '功能开发中',
        icon: 'none'
      })
    },
    handleAbout() {
      uni.showModal({
        title: '关于我们',
        content: '研发一站式平台小程序\n版本：1.0.0',
        showCancel: false
      })
    },
    async handleLogout() {
      uni.showModal({
        title: '提示',
        content: '确定要退出登录吗？',
        success: async (res) => {
          if (res.confirm) {
            showLoading('退出中...')
            try {
              // 调用退出接口
              await logout()
            } catch (error) {
              console.error('退出登录接口调用失败:', error)
            } finally {
              // 无论接口是否成功，都清除本地数据
              clearToken()
              hideLoading()
              showSuccess('已退出登录')
              
              // 跳转到登录页
              setTimeout(() => {
                uni.reLaunch({
                  url: '/pages/login/login'
                })
              }, 500)
            }
          }
        }
      })
    }
  }
}
</script>

<style scoped>
.container {
  min-height: 100vh;
  background: linear-gradient(180deg, #fafafa 0%, #f5f5f5 100%);
}

/* 头部样式 */
.header {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  padding: 80rpx 32rpx 100rpx;
  color: #fff;
  position: relative;
  overflow: hidden;
}

.header::before {
  content: '';
  position: absolute;
  top: -50%;
  right: -20%;
  width: 100%;
  height: 200%;
  background: radial-gradient(circle, rgba(255, 255, 255, 0.15) 0%, transparent 70%);
  pointer-events: none;
}

.user-card {
  display: flex;
  align-items: center;
  gap: 32rpx;
  position: relative;
  z-index: 1;
}

.avatar-section {
  flex-shrink: 0;
}

.avatar {
  width: 128rpx;
  height: 128rpx;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.25);
  backdrop-filter: blur(10rpx);
  display: flex;
  align-items: center;
  justify-content: center;
  border: 3rpx solid rgba(255, 255, 255, 0.4);
  box-shadow: 0 8rpx 24rpx rgba(0, 0, 0, 0.15);
}

.avatar-text {
  font-size: 52rpx;
  font-weight: 700;
  color: #fff;
}

.user-info {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 12rpx;
}

.username {
  font-size: 40rpx;
  font-weight: 600;
  color: #fff;
  line-height: 1.3;
}

.email {
  font-size: 26rpx;
  color: rgba(255, 255, 255, 0.85);
  font-weight: 400;
}

.name {
  font-size: 26rpx;
  color: rgba(255, 255, 255, 0.85);
  font-weight: 400;
}

/* 菜单样式 */
.menu-section {
  margin-top: 24rpx;
  background-color: #fff;
  border-radius: 24rpx 24rpx 0 0;
  overflow: hidden;
  box-shadow: 0 -4rpx 16rpx rgba(0, 0, 0, 0.04);
}

.menu-title {
  font-size: 24rpx;
  color: #8c8c8c;
  padding: 20rpx 32rpx;
  background-color: #fafafa;
  font-weight: 500;
}

.menu-list {
  background-color: #fff;
}

.menu-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 32rpx;
  border-bottom: 1rpx solid #f0f0f0;
  transition: background-color 0.2s ease;
}

.menu-item:last-child {
  border-bottom: none;
}

.menu-item:active {
  background-color: #fafafa;
}

.menu-left {
  display: flex;
  align-items: center;
  gap: 24rpx;
}

.menu-icon {
  font-size: 44rpx;
  line-height: 1;
}

.menu-text {
  font-size: 30rpx;
  color: #1a1a1a;
  font-weight: 500;
}

.menu-value {
  font-size: 28rpx;
  color: #8c8c8c;
  font-weight: 400;
}

.menu-arrow {
  font-size: 24rpx;
  color: #d9d9d9;
  font-weight: 300;
}

/* 退出登录按钮 */
.logout-section {
  margin: 48rpx 24rpx 32rpx;
}

.logout-btn {
  width: 100%;
  height: 96rpx;
  background-color: #fff;
  color: #ff4d4f;
  border-radius: 20rpx;
  font-size: 32rpx;
  font-weight: 600;
  border: 1rpx solid #ffccc7;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.3s ease;
  box-shadow: 0 2rpx 8rpx rgba(255, 77, 79, 0.1);
}

.logout-btn:active {
  background-color: #fff1f0;
  transform: scale(0.98);
}

.logout-btn::after {
  border: none;
}
</style>

