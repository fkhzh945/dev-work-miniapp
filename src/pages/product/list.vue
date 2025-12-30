<template>
  <view class="container">
    <view class="filter-bar">
      <picker 
        mode="selector" 
        :range="statusOptions" 
        range-key="label"
        :value="statusIndex"
        @change="onStatusChange"
      >
        <view class="filter-item">
          <text>{{ statusOptions[statusIndex].label }}</text>
          <text class="arrow">▼</text>
        </view>
      </picker>
    </view>
    
    <view class="list" v-if="list.length > 0">
      <view 
        class="list-item card" 
        v-for="item in list" 
        :key="item.id"
        @click="goToDetail(item.id)"
      >
        <view class="item-header">
          <text class="item-title">{{ item.name || item.title }}</text>
          <view class="status-group">
            <view class="status-badge" :style="{ backgroundColor: getApprovalStatusColor(item.approval_status) }">
              <text>{{ getApprovalStatusText(item.approval_status) }}</text>
            </view>
            <view class="status-badge" v-if="item.usage_status !== undefined" :style="{ backgroundColor: getUsageStatusColor(item.usage_status) }">
              <text>{{ getUsageStatusText(item.usage_status) }}</text>
            </view>
          </view>
        </view>
        <view class="item-content" v-if="item.description">
          <text class="item-desc">{{ item.description }}</text>
        </view>
        <view class="item-footer">
          <text class="item-time">{{ formatDate(item.created_at || item.createTime) }}</text>
          <text class="item-author" v-if="item.creator || item.createBy">
            创建人：{{ item.creator || item.createBy }}
          </text>
        </view>
      </view>
    </view>
    
    <view class="empty" v-else-if="!loading && !loadingMore">
      <text>暂无数据</text>
    </view>
    
    <!-- 首次加载 -->
    <view class="loading" v-if="loading && page === 1">
      <text>加载中...</text>
    </view>
    
    <!-- 加载更多状态 -->
    <view class="load-more" v-if="loadingMore">
      <text>加载中...</text>
    </view>
    
    <!-- 没有更多数据 -->
    <view class="no-more" v-if="!hasMore && list.length > 0 && !loading && !loadingMore">
      <text>没有更多数据了</text>
    </view>
  </view>
</template>

<script>
import { getProductList } from '@/api/product'
import { formatDate, getStatusText, getStatusColor, getApprovalStatusText, getApprovalStatusColor, getUsageStatusText, getUsageStatusColor, showError } from '@/utils/index'
import { isLoggedIn } from '@/utils/auth'

export default {
  data() {
    return {
      list: [],
      page: 1,
      pageSize: 10,
      total: 0,
      loading: false,
      loadingMore: false,
      hasMore: true,
      statusIndex: 0,
      statusOptions: [
        { label: '全部', value: '' },
        { label: '待审批', value: 'pending' },
        { label: '审批中', value: 'approving' },
        { label: '已通过', value: 'approved' },
        { label: '已拒绝', value: 'rejected' }
      ],
      currentStatus: ''
    }
  },
  onLoad() {
    if (!isLoggedIn()) {
      uni.reLaunch({
        url: '/pages/login/login'
      })
      return
    }
    // 首次进入自动加载
    this.loadList()
  },
  onShow() {
    // 从详情页返回时刷新列表
    if (this.list.length > 0) {
      this.refreshList()
    }
  },
  onPullDownRefresh() {
    this.refreshList().finally(() => {
      uni.stopPullDownRefresh()
    })
  },
  // 滚动到底部自动加载更多（小程序主流方式）
  onReachBottom() {
    if (this.hasMore && !this.loading && !this.loadingMore) {
      this.loadMore()
    }
  },
  methods: {
    async loadList() {
      // 第一页使用 loading，其他页使用 loadingMore
      if (this.page === 1) {
        if (this.loading) return
        this.loading = true
        this.loadingMore = false
      } else {
        if (this.loadingMore || this.loading) return
        this.loadingMore = true
        this.loading = false
      }
      
      try {
        const params = {
          page: this.page,
          pageSize: this.pageSize
        }
        if (this.currentStatus) {
          // 使用 approval_status 字段进行筛选
          params.approval_status = this.currentStatus
        }
        
        const res = await getProductList(params)
        
        // 调试：打印响应数据
        console.log('产品列表响应数据:', JSON.stringify(res, null, 2))
        
        // 调试：打印第一条产品的状态字段
        if (res && typeof res === 'object') {
          const firstProduct = Array.isArray(res) ? res[0] : 
                               (res.products && res.products[0]) || 
                               (res.data && res.data.products && res.data.products[0]) ||
                               (res.data && res.data.list && res.data.list[0]) ||
                               (res.list && res.list[0])
          if (firstProduct) {
            console.log('第一条产品数据:', {
              name: firstProduct.name,
              approval_status: firstProduct.approval_status,
              usage_status: firstProduct.usage_status
            })
          }
        }
        
        // 解析数据，支持多种响应格式
        let productList = []
        let total = 0
        
        // 格式1: { code: 200, data: { list: [], total: 10 } }
        // 格式2: { data: { items: [], total: 10 } }
        // 格式3: { list: [], total: 10 }
        // 格式4: { items: [], total: 10 }
        // 格式5: { products: [], total: 12 } ⭐ 实际格式
        // 格式6: 直接是数组 []
        // 格式7: { results: [], count: 10 }
        
        if (Array.isArray(res)) {
          // 直接是数组
          productList = res
          total = res.length
        } else if (res.data) {
          // 有 data 字段
          if (Array.isArray(res.data)) {
            productList = res.data
            total = res.data.length
          } else if (res.data.products && Array.isArray(res.data.products)) {
            productList = res.data.products
            total = res.data.total || res.data.count || res.data.total_count || res.data.products.length
          } else if (res.data.list && Array.isArray(res.data.list)) {
            productList = res.data.list
            total = res.data.total || res.data.count || res.data.total_count || res.data.list.length
          } else if (res.data.items && Array.isArray(res.data.items)) {
            productList = res.data.items
            total = res.data.total || res.data.count || res.data.total_count || res.data.items.length
          } else if (res.data.results && Array.isArray(res.data.results)) {
            productList = res.data.results
            total = res.data.count || res.data.total || res.data.results.length
          } else if (res.data.data && Array.isArray(res.data.data)) {
            productList = res.data.data
            total = res.data.total || res.data.count || res.data.data.length
          }
        } else {
          // 没有 data 字段，直接在根级别
          if (res.products && Array.isArray(res.products)) {
            // ⭐ 实际响应格式：{ products: [], total: 12 }
            productList = res.products
            total = res.total || res.count || res.total_count || res.products.length
          } else if (res.list && Array.isArray(res.list)) {
            productList = res.list
            total = res.total || res.count || res.total_count || res.list.length
          } else if (res.items && Array.isArray(res.items)) {
            productList = res.items
            total = res.total || res.count || res.total_count || res.items.length
          } else if (res.results && Array.isArray(res.results)) {
            productList = res.results
            total = res.count || res.total || res.results.length
          } else if (Array.isArray(res)) {
            productList = res
            total = res.length
          }
        }
        
        console.log('解析后的产品列表:', productList)
        console.log('总数:', total)
        
        // 更新列表
        if (this.page === 1) {
          this.list = productList
        } else {
          this.list = [...this.list, ...productList]
        }
        this.total = total
        this.hasMore = this.list.length < total
        
        // 如果解析后列表为空，打印警告
        if (productList.length === 0 && res) {
          console.warn('产品列表为空，原始响应:', res)
        }
      } catch (error) {
        console.error('加载产品列表失败:', error)
        if (this.page === 1) {
          // 第一页加载失败，显示错误
          showError(error.message || '加载失败，请重试')
        } else {
          // 加载更多失败，回退页码
          this.page--
          showError(error.message || '加载更多失败')
        }
      } finally {
        this.loading = false
        this.loadingMore = false
      }
    },
    async refreshList() {
      this.page = 1
      this.hasMore = true
      await this.loadList()
    },
    async loadMore() {
      if (!this.hasMore || this.loading || this.loadingMore) return
      this.page++
      await this.loadList()
    },
    onStatusChange(e) {
      this.statusIndex = e.detail.value
      this.currentStatus = this.statusOptions[this.statusIndex].value
      this.refreshList()
    },
    goToDetail(id) {
      uni.navigateTo({
        url: `/pages/product/detail?id=${id}`
      })
    },
    formatDate,
    getStatusText,
    getStatusColor,
    getApprovalStatusText,
    getApprovalStatusColor,
    getUsageStatusText,
    getUsageStatusColor
  }
}
</script>

<style scoped>
.container {
  min-height: 100vh;
  background: linear-gradient(180deg, #fafafa 0%, #f5f5f5 100%);
  padding-bottom: 32rpx;
}

.filter-bar {
  background-color: #ffffff;
  padding: 24rpx 32rpx;
  border-bottom: 1rpx solid #f0f0f0;
  box-shadow: 0 2rpx 8rpx rgba(0, 0, 0, 0.02);
}

.filter-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 30rpx;
  color: #1a1a1a;
  font-weight: 500;
}

.arrow {
  font-size: 20rpx;
  color: #8c8c8c;
  margin-left: 12rpx;
  transition: transform 0.3s ease;
}

.list {
  padding: 24rpx;
}

.list-item {
  margin-bottom: 24rpx;
  transition: transform 0.2s ease;
}

.list-item:active {
  transform: scale(0.98);
}

.item-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 16rpx;
}

.item-title {
  flex: 1;
  font-size: 34rpx;
  font-weight: 600;
  color: #1a1a1a;
  line-height: 1.4;
}

.status-group {
  display: flex;
  align-items: center;
  gap: 12rpx;
  flex-shrink: 0;
}

.status-badge {
  padding: 6rpx 14rpx;
  border-radius: 12rpx;
  font-size: 22rpx;
  color: #fff;
  font-weight: 500;
  white-space: nowrap;
}

.item-content {
  margin-bottom: 16rpx;
}

.item-desc {
  font-size: 28rpx;
  color: #595959;
  line-height: 1.6;
  display: -webkit-box;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
  line-clamp: 2;
  overflow: hidden;
}

.item-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 24rpx;
  color: #8c8c8c;
  padding-top: 12rpx;
  border-top: 1rpx solid #f0f0f0;
}

.empty,
.loading {
  text-align: center;
  padding: 120rpx 0;
  color: #8c8c8c;
  font-size: 28rpx;
}

.load-more {
  text-align: center;
  padding: 32rpx;
  color: #8c8c8c;
  font-size: 26rpx;
}

.no-more {
  text-align: center;
  padding: 32rpx;
  color: #bfbfbf;
  font-size: 24rpx;
}
</style>

