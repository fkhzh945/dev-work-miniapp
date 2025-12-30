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
        <view class="item-meta" v-if="item.productName || item.product">
          <text class="meta-item">关联产品：{{ item.productName || item.product }}</text>
        </view>
        <view class="item-footer">
          <text class="item-time">{{ formatDate(item.created_at || item.createTime) }}</text>
          <text class="item-author" v-if="item.creator || item.createBy">
            创建人：{{ item.creator || item.createBy }}
          </text>
        </view>
      </view>
    </view>
    
    <view class="empty" v-else-if="!loading">
      <text>暂无数据</text>
    </view>
    
    <view class="loading" v-if="loading">
      <text>加载中...</text>
    </view>
    
    <view class="load-more" v-if="hasMore && !loading">
      <text @click="loadMore">加载更多</text>
    </view>
  </view>
</template>

<script>
import { getProjectList } from '@/api/project'
import { formatDate, getApprovalStatusText, getApprovalStatusColor, getUsageStatusText, getUsageStatusColor, showError } from '@/utils/index'
import { isLoggedIn } from '@/utils/auth'

export default {
  data() {
    return {
      list: [],
      page: 1,
      pageSize: 10,
      total: 0,
      loading: false,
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
  methods: {
    async loadList() {
      if (this.loading) return
      
      this.loading = true
      try {
        const params = {
          page: this.page,
          pageSize: this.pageSize
        }
        if (this.currentStatus) {
          // 使用 approval_status 字段进行筛选
          params.approval_status = this.currentStatus
        }
        
        const res = await getProjectList(params)
        
        // 调试：打印响应数据
        console.log('项目列表响应数据:', JSON.stringify(res, null, 2))
        
        // 解析数据，支持多种响应格式
        let projectList = []
        let total = 0
        
        // 格式1: { code: 200, data: { list: [], total: 10 } }
        // 格式2: { data: { items: [], total: 10 } }
        // 格式3: { list: [], total: 10 }
        // 格式4: { items: [], total: 10 }
        // 格式5: { projects: [], total: 12 } ⭐ 可能格式
        // 格式6: 直接是数组 []
        // 格式7: { results: [], count: 10 }
        
        if (Array.isArray(res)) {
          // 直接是数组
          projectList = res
          total = res.length
        } else if (res.data) {
          // 有 data 字段
          if (Array.isArray(res.data)) {
            projectList = res.data
            total = res.data.length
          } else if (res.data.project_applications && Array.isArray(res.data.project_applications)) {
            projectList = res.data.project_applications
            total = res.data.total || res.data.count || res.data.total_count || res.data.project_applications.length
          } else if (res.data.applications && Array.isArray(res.data.applications)) {
            projectList = res.data.applications
            total = res.data.total || res.data.count || res.data.total_count || res.data.applications.length
          } else if (res.data.projects && Array.isArray(res.data.projects)) {
            projectList = res.data.projects
            total = res.data.total || res.data.count || res.data.total_count || res.data.projects.length
          } else if (res.data.list && Array.isArray(res.data.list)) {
            projectList = res.data.list
            total = res.data.total || res.data.count || res.data.total_count || res.data.list.length
          } else if (res.data.items && Array.isArray(res.data.items)) {
            projectList = res.data.items
            total = res.data.total || res.data.count || res.data.total_count || res.data.items.length
          } else if (res.data.results && Array.isArray(res.data.results)) {
            projectList = res.data.results
            total = res.data.count || res.data.total || res.data.results.length
          } else if (res.data.data && Array.isArray(res.data.data)) {
            projectList = res.data.data
            total = res.data.total || res.data.count || res.data.data.length
          }
        } else {
          // 没有 data 字段，直接在根级别
          if (res.project_applications && Array.isArray(res.project_applications)) {
            // ⭐ 可能格式：{ project_applications: [], total: 12 }
            projectList = res.project_applications
            total = res.total || res.count || res.total_count || res.project_applications.length
          } else if (res.applications && Array.isArray(res.applications)) {
            // ⭐ 可能格式：{ applications: [], total: 12 }
            projectList = res.applications
            total = res.total || res.count || res.total_count || res.applications.length
          } else if (res.projects && Array.isArray(res.projects)) {
            // ⭐ 可能格式：{ projects: [], total: 12 }
            projectList = res.projects
            total = res.total || res.count || res.total_count || res.projects.length
          } else if (res.list && Array.isArray(res.list)) {
            projectList = res.list
            total = res.total || res.count || res.total_count || res.list.length
          } else if (res.items && Array.isArray(res.items)) {
            projectList = res.items
            total = res.total || res.count || res.total_count || res.items.length
          } else if (res.results && Array.isArray(res.results)) {
            projectList = res.results
            total = res.count || res.total || res.results.length
          } else if (Array.isArray(res)) {
            projectList = res
            total = res.length
          }
        }
        
        console.log('解析后的项目列表:', projectList)
        console.log('总数:', total)
        
        // 更新列表
        if (this.page === 1) {
          this.list = projectList
        } else {
          this.list = [...this.list, ...projectList]
        }
        this.total = total
        this.hasMore = this.list.length < total
        
        // 如果解析后列表为空，打印警告
        if (projectList.length === 0 && res) {
          console.warn('项目列表为空，原始响应:', res)
        }
      } catch (error) {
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
      }
    },
    async refreshList() {
      this.page = 1
      this.hasMore = true
      await this.loadList()
    },
    async loadMore() {
      if (!this.hasMore || this.loading) return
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
        url: `/pages/project/detail?id=${id}`
      })
    },
    formatDate,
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
  margin-bottom: 12rpx;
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

.item-meta {
  margin-bottom: 12rpx;
}

.meta-item {
  font-size: 26rpx;
  color: #8c8c8c;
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
</style>

