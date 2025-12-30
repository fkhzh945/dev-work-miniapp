<template>
  <view class="container">
    <view class="stats">
      <view class="stat-card" @click="navigateTo('/pages/product/list')">
        <text class="stat-number">{{ productCount }}</text>
        <text class="stat-label">产品总数</text>
      </view>
      <view class="stat-card" @click="navigateTo('/pages/project/list')">
        <text class="stat-number">{{ projectCount }}</text>
        <text class="stat-label">项目总数</text>
      </view>
    </view>
    
    <view class="quick-actions">
      <view class="action-title">快捷操作</view>
      <view class="action-list">
        <view class="action-item" @click="navigateTo('/pages/product/list')">
          <text class="action-icon">📦</text>
          <text class="action-text">产品管理</text>
        </view>
        <view class="action-item" @click="navigateTo('/pages/project/list')">
          <text class="action-icon">📋</text>
          <text class="action-text">项目管理</text>
        </view>
      </view>
    </view>
  </view>
</template>

<script>
import { getDashboard } from '@/api/analytics'

export default {
  data() {
    return {
      productCount: 0,
      projectCount: 0,
      loading: false
    }
  },
  onLoad() {
    this.loadStats()
  },
  onShow() {
    this.loadStats()
  },
  onPullDownRefresh() {
    this.loadStats().finally(() => {
      uni.stopPullDownRefresh()
    })
  },
  methods: {
    async loadStats() {
      this.loading = true
      try {
        // 获取仪表盘统计数据
        const res = await getDashboard()
        
        // 兼容不同的返回格式
        // 格式1: { code: 200, data: { product_count: 10, project_count: 5 } }
        // 格式2: { product_count: 10, project_count: 5 }
        // 格式3: { products: { total: 10 }, projects: { total: 5 } }
        const data = res.data || res
        
        // 尝试多种可能的字段名
        this.productCount = data.product_count || data.products?.total || data.products || data.productCount || 0
        this.projectCount = data.project_count || data.projects?.total || data.projects || data.projectCount || 0
      } catch (error) {
        console.error('加载统计数据失败:', error)
        // 失败时显示0，避免显示错误
        this.productCount = 0
        this.projectCount = 0
      } finally {
        this.loading = false
      }
    },
    navigateTo(url) {
      if (url.includes('/pages/product/list') || url.includes('/pages/project/list')) {
        uni.switchTab({
          url
        })
      } else {
        uni.navigateTo({ url })
      }
    }
  }
}
</script>

<style scoped>
.container {
  min-height: 100vh;
  background: linear-gradient(180deg, #fafafa 0%, #f5f5f5 100%);
  padding: 32rpx 24rpx;
}

.stats {
  display: flex;
  gap: 24rpx;
  margin-bottom: 48rpx;
}

.stat-card {
  flex: 1;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border-radius: 24rpx;
  padding: 48rpx 32rpx;
  text-align: center;
  box-shadow: 0 8rpx 24rpx rgba(102, 126, 234, 0.25);
  transition: transform 0.3s ease, box-shadow 0.3s ease;
  position: relative;
  overflow: hidden;
}

.stat-card::before {
  content: '';
  position: absolute;
  top: -50%;
  right: -50%;
  width: 200%;
  height: 200%;
  background: radial-gradient(circle, rgba(255, 255, 255, 0.1) 0%, transparent 70%);
  pointer-events: none;
}

.stat-card:active {
  transform: scale(0.98);
  box-shadow: 0 4rpx 16rpx rgba(102, 126, 234, 0.2);
}

.stat-number {
  display: block;
  font-size: 56rpx;
  font-weight: 700;
  color: #ffffff;
  margin-bottom: 12rpx;
  line-height: 1.2;
}

.stat-label {
  display: block;
  font-size: 26rpx;
  color: rgba(255, 255, 255, 0.9);
  font-weight: 400;
}

.quick-actions {
  margin-top: 8rpx;
}

.action-title {
  font-size: 32rpx;
  font-weight: 600;
  color: #1a1a1a;
  margin-bottom: 24rpx;
  padding: 0 8rpx;
}

.action-list {
  display: flex;
  gap: 24rpx;
}

.action-item {
  flex: 1;
  background-color: #ffffff;
  border-radius: 20rpx;
  padding: 40rpx 32rpx;
  text-align: center;
  box-shadow: 0 4rpx 16rpx rgba(0, 0, 0, 0.06);
  transition: all 0.3s ease;
  border: 1rpx solid rgba(0, 0, 0, 0.04);
}

.action-item:active {
  transform: translateY(2rpx);
  box-shadow: 0 2rpx 8rpx rgba(0, 0, 0, 0.08);
  background-color: #fafafa;
}

.action-icon {
  display: block;
  font-size: 64rpx;
  margin-bottom: 16rpx;
  line-height: 1;
}

.action-text {
  display: block;
  font-size: 28rpx;
  color: #1a1a1a;
  font-weight: 500;
}
</style>

