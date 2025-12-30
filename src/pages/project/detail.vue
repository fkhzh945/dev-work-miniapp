<template>
  <view class="container">
    <view class="detail-card card" v-if="detail">
      <view class="detail-header">
        <text class="detail-title">{{ detail.name || detail.title }}</text>
        <view class="status-badge" :style="{ backgroundColor: getApprovalStatusColor(detail.approval_status) }">
          <text>{{ getApprovalStatusText(detail.approval_status) }}</text>
        </view>
      </view>
      
      <view class="detail-section" v-if="detail.description">
        <text class="section-title">项目描述</text>
        <text class="section-content">{{ detail.description }}</text>
      </view>
      
      <view class="detail-section" v-if="detail.code">
        <text class="section-title">项目编码</text>
        <text class="section-content">{{ detail.code }}</text>
      </view>
      
      <view class="detail-section" v-if="detail.uuid">
        <text class="section-title">项目UUID</text>
        <text class="section-content">{{ detail.uuid }}</text>
      </view>
      
      <view class="detail-section" v-if="detail.start_date || detail.startDate || detail.startTime">
        <text class="section-title">开始时间</text>
        <text class="section-content">{{ formatDate(detail.start_date || detail.startDate || detail.startTime) }}</text>
      </view>
      
      <view class="detail-section" v-if="detail.end_date || detail.endDate || detail.endTime">
        <text class="section-title">结束时间</text>
        <text class="section-content">{{ formatDate(detail.end_date || detail.endDate || detail.endTime) }}</text>
      </view>
      
      <view class="detail-section" v-if="detail.budget">
        <text class="section-title">项目预算</text>
        <text class="section-content">{{ detail.budget }}</text>
      </view>
      
      <view class="detail-section" v-if="detail.progress !== undefined && detail.progress !== null">
        <text class="section-title">项目进度</text>
        <text class="section-content">{{ detail.progress }}%</text>
      </view>
      
      <view class="detail-section" v-if="detail.manager">
        <text class="section-title">项目经理</text>
        <text class="section-content">
          <text v-if="typeof detail.manager === 'object'">
            {{ detail.manager.full_name || detail.manager.name || detail.manager.username }}
            <text v-if="detail.manager.email" class="section-sub"> ({{ detail.manager.email }})</text>
          </text>
          <text v-else>{{ detail.manager || detail.managerName }}</text>
        </text>
      </view>
      
      <view class="detail-section" v-if="detail.owner">
        <text class="section-title">项目负责人</text>
        <text class="section-content">
          <text v-if="typeof detail.owner === 'object'">
            {{ detail.owner.full_name || detail.owner.name || detail.owner.username }}
            <text v-if="detail.owner.email" class="section-sub"> ({{ detail.owner.email }})</text>
          </text>
          <text v-else>{{ detail.owner }}</text>
        </text>
      </view>
      
      <view class="detail-section">
        <text class="section-title">创建时间</text>
        <text class="section-content">{{ formatDate(detail.created_at || detail.createTime) }}</text>
      </view>
      
      <view class="detail-section" v-if="detail.updated_at">
        <text class="section-title">更新时间</text>
        <text class="section-content">{{ formatDate(detail.updated_at) }}</text>
      </view>
      
      <view class="detail-section" v-if="detail.creator || detail.createBy">
        <text class="section-title">创建人</text>
        <text class="section-content">
          <text v-if="typeof detail.creator === 'object'">
            {{ detail.creator.full_name || detail.creator.name || detail.creator.username }}
            <text v-if="detail.creator.email" class="section-sub"> ({{ detail.creator.email }})</text>
          </text>
          <text v-else>{{ detail.creator || detail.createBy }}</text>
        </text>
      </view>
      
      <view class="detail-section" v-if="detail.approver || detail.approveBy">
        <text class="section-title">审批人</text>
        <text class="section-content">
          <text v-if="typeof detail.approver === 'object'">
            {{ detail.approver.full_name || detail.approver.name || detail.approver.username }}
            <text v-if="detail.approver.email" class="section-sub"> ({{ detail.approver.email }})</text>
          </text>
          <text v-else>{{ detail.approver || detail.approveBy }}</text>
        </text>
      </view>
      
      <view class="detail-section" v-if="detail.approveComment || detail.comment">
        <text class="section-title">审批意见</text>
        <text class="section-content">{{ detail.approveComment || detail.comment }}</text>
      </view>
      
      <view class="detail-section" v-if="detail.approveTime || detail.approved_at">
        <text class="section-title">审批时间</text>
        <text class="section-content">{{ formatDate(detail.approveTime || detail.approved_at) }}</text>
      </view>
    </view>
    
    <!-- 项目计划 -->
    <view class="plans-card card" v-if="plans && plans.length > 0">
      <view class="card-header">
        <text class="card-title">项目计划</text>
      </view>
      <view class="plans-list">
        <view 
          class="plan-item" 
          v-for="(plan, index) in plans" 
          :key="plan.id || index"
        >
          <view class="plan-header">
            <text class="plan-name">{{ plan.name || plan.phase }}</text>
          </view>
          <view class="plan-meta">
            <text class="plan-time">
              日期：{{ formatDate(plan.date) }}
            </text>
          </view>
        </view>
      </view>
    </view>
    
    <!-- 管理产品 -->
    <view class="products-card card" v-if="products && products.length > 0">
      <view class="card-header">
        <text class="card-title">关联产品</text>
      </view>
      <view class="products-list">
        <view 
          class="product-item" 
          v-for="(product, index) in products" 
          :key="product.id || index"
          @click="goToProductDetail(product.id)"
        >
          <view class="product-header">
            <text class="product-name">{{ product.name || product.title }}</text>
          </view>
          <view class="product-content" v-if="product.description">
            <text class="product-desc">{{ product.description }}</text>
          </view>
          <view class="product-meta">
            <text class="product-series" v-if="product.series">
              系列：{{ product.series.name || product.series }} 
              <text v-if="product.series.code">({{ product.series.code }})</text>
            </text>
            <text class="product-code" v-if="product.code">编码：{{ product.code }}</text>
            <text class="product-model" v-if="product.model">型号：{{ product.model }}</text>
          </view>
        </view>
      </view>
    </view>
    
    <view class="approve-section" v-if="detail && (detail.approval_status === 'pending' || detail.approval_status === 'approving')">
      <view class="approve-title">审批操作</view>
      <textarea 
        class="approve-input" 
        v-model="approveComment" 
        placeholder="请输入审批意见（可选）"
        maxlength="200"
      />
      <view class="approve-buttons">
        <button class="btn-reject" @click="handleApprove('rejected')">拒绝</button>
        <button class="btn-approve" @click="handleApprove('approved')">通过</button>
      </view>
    </view>
    
    <!-- 审批记录 -->
    <view class="approval-records-card card" v-if="approvalRecords && Array.isArray(approvalRecords) && approvalRecords.length > 0">
      <view class="card-header">
        <text class="card-title">审批记录</text>
      </view>
      <view class="approval-records-list">
        <view 
          class="approval-record-item" 
          v-for="(record, index) in approvalRecords" 
          :key="index"
        >
          <view class="record-header">
            <view class="record-header-left">
              <text class="record-status" :style="{ color: getApprovalStatusColor(record.status || record.action || record.approval_status) }">
                {{ getApprovalStatusText(record.status || record.action || record.approval_status) }}
              </text>
              <text class="record-node" v-if="record.step !== undefined && record.step !== null">
                节点：{{ record.step }}
              </text>
            </view>
            <text class="record-time">{{ formatDate(record.created_at || record.approved_at || record.time) }}</text>
          </view>
          <view class="record-content" v-if="record.comment || record.remark">
            <text class="record-label">审批意见：</text>
            <text class="record-comment">{{ record.comment || record.remark }}</text>
          </view>
          <view class="record-content" v-if="record.approver || record.approver_name">
            <text class="record-label">审批人：</text>
            <text class="record-approver">{{ record.approver_name || record.approver?.full_name || record.approver?.name || record.approver }}</text>
          </view>
        </view>
      </view>
    </view>
    
    <view class="loading" v-if="loading">
      <text>加载中...</text>
    </view>
  </view>
</template>

<script>
import { getProjectDetail, approveProject, getProjectApprovals } from '@/api/project'
import { getProductDetail } from '@/api/product'
import { formatDate, getStatusText, getStatusColor, getApprovalStatusText, getApprovalStatusColor, getUsageStatusText, getUsageStatusColor, showLoading, hideLoading, showSuccess, showError } from '@/utils/index'
import { isLoggedIn } from '@/utils/auth'

export default {
  data() {
    return {
      id: '',
      detail: null,
      plans: [],
      products: [],
      approvalRecords: [],
      loading: false,
      loadingPlans: false,
      loadingProducts: false,
      loadingApprovals: false,
      approveComment: '',
      approving: false
    }
  },
  onLoad(options) {
    if (!isLoggedIn()) {
      uni.reLaunch({
        url: '/pages/login/login'
      })
      return
    }
    
    if (options.id) {
      this.id = options.id
      this.loadDetail()
    } else {
      showError('参数错误')
      setTimeout(() => {
        uni.navigateBack()
      }, 1500)
    }
  },
  methods: {
    async loadDetail() {
      this.loading = true
      try {
        console.log('开始加载项目详情，项目ID:', this.id)
        const res = await getProjectDetail(this.id)
        
        console.log('项目详情响应数据:', JSON.stringify(res, null, 2))
        
        // 解析项目详情数据
        if (res && typeof res === 'object') {
          if (res.code === 200 && res.data && typeof res.data === 'object') {
            console.log('使用 res.data 作为详情数据')
            this.detail = res.data
          } else {
            console.log('使用 res 作为详情数据')
            this.detail = res
          }
        } else {
          throw new Error('响应数据格式错误')
        }
        
        console.log('解析后的项目详情:', this.detail)
        
        if (!this.detail) {
          throw new Error('未获取到项目详情数据')
        }
        
        // 从项目详情中解析项目计划
        this.parseProjectPlan()
        
        // 从项目详情中解析产品ID，并加载产品信息
        this.loadProductsFromIds()
        
        // 加载审批记录
        this.loadApprovals().catch(err => {
          console.error('加载审批记录失败:', err)
          // 审批记录加载失败不影响详情展示，只记录错误
        })
      } catch (error) {
        console.error('加载项目详情失败:', error)
        showError(error.message || '加载失败')
        setTimeout(() => {
          uni.navigateBack()
        }, 1500)
      } finally {
        this.loading = false
      }
    },
    parseProjectPlan() {
      // 从项目详情中解析项目计划
      if (this.detail && this.detail.project_plan && typeof this.detail.project_plan === 'object') {
        const planObj = this.detail.project_plan
        const planList = []
        
        // 阶段名称映射
        const phaseNames = {
          'planning': '规划阶段',
          'project_initiation': '项目启动',
          'design': '设计阶段',
          'development': '开发阶段',
          'testing': '测试阶段',
          'release': '发布阶段',
          'project_closing': '项目收尾'
        }
        
        // 将计划对象转换为列表
        Object.keys(planObj).forEach(key => {
          if (planObj[key]) {
            planList.push({
              phase: key,
              name: phaseNames[key] || key,
              date: planObj[key]
            })
          }
        })
        
        // 按阶段顺序排序
        const phaseOrder = ['planning', 'project_initiation', 'design', 'development', 'testing', 'release', 'project_closing']
        planList.sort((a, b) => {
          const indexA = phaseOrder.indexOf(a.phase)
          const indexB = phaseOrder.indexOf(b.phase)
          return (indexA === -1 ? 999 : indexA) - (indexB === -1 ? 999 : indexB)
        })
        
        this.plans = planList
        console.log('解析后的项目计划:', this.plans)
      } else {
        this.plans = []
      }
    },
    async loadProductsFromIds() {
      // 从项目详情中获取产品ID列表，然后加载产品信息
      if (!this.detail || !this.detail.product_ids || !Array.isArray(this.detail.product_ids)) {
        this.products = []
        return
      }
      
      const productIds = this.detail.product_ids
      console.log('项目关联的产品ID:', productIds)
      
      if (productIds.length === 0) {
        this.products = []
        return
      }
      
      this.loadingProducts = true
      try {
        // 并行加载所有产品详情
        const productPromises = productIds.map(async id => {
          try {
            const res = await getProductDetail(id)
            // 解析产品详情数据，支持多种格式
            if (res && typeof res === 'object') {
              if (res.code === 200 && res.data && typeof res.data === 'object') {
                return res.data
              } else {
                return res
              }
            }
            return res
          } catch (err) {
            console.error(`加载产品 ${id} 失败:`, err)
            return null // 返回 null，后续过滤掉
          }
        })
        
        const productResults = await Promise.all(productPromises)
        
        // 过滤掉加载失败的产品
        this.products = productResults.filter(product => product !== null)
        
        console.log('解析后的项目产品:', this.products)
        console.log('项目产品数量:', this.products.length)
      } catch (error) {
        console.error('加载项目产品失败:', error)
        this.products = []
      } finally {
        this.loadingProducts = false
      }
    },
    async loadApprovals() {
      this.loadingApprovals = true
      try {
        console.log('开始加载项目审批记录，项目ID:', this.id)
        console.log('调用接口: GET /project-applications/' + this.id + '/approvals')
        
        const res = await getProjectApprovals(this.id)
        
        console.log('审批记录响应数据:', JSON.stringify(res, null, 2))
        console.log('审批记录响应数据类型:', typeof res)
        
        // 解析审批记录数据，支持多种格式
        let approvalList = []
        
        if (Array.isArray(res)) {
          // 直接是数组
          approvalList = res
        } else if (res && typeof res === 'object') {
          if (res.data && Array.isArray(res.data)) {
            // { data: [...] }
            approvalList = res.data
          } else if (res.approvals && Array.isArray(res.approvals)) {
            // { approvals: [...] }
            approvalList = res.approvals
          } else if (res.approval_records && Array.isArray(res.approval_records)) {
            // { approval_records: [...] }
            approvalList = res.approval_records
          } else if (res.list && Array.isArray(res.list)) {
            // { list: [...] }
            approvalList = res.list
          } else if (res.results && Array.isArray(res.results)) {
            // { results: [...] }
            approvalList = res.results
          }
        }
        
        this.approvalRecords = approvalList
        
        console.log('解析后的审批记录:', this.approvalRecords)
        console.log('审批记录数量:', this.approvalRecords.length)
        console.log('审批记录是否为数组:', Array.isArray(this.approvalRecords))
        console.log('审批记录条件检查:', {
          hasApprovalRecords: !!this.approvalRecords,
          isArray: Array.isArray(this.approvalRecords),
          length: this.approvalRecords.length,
          willShow: this.approvalRecords && Array.isArray(this.approvalRecords) && this.approvalRecords.length > 0
        })
        
        if (this.approvalRecords.length > 0) {
          console.log('第一条审批记录:', JSON.stringify(this.approvalRecords[0], null, 2))
        } else {
          console.warn('审批记录为空，可能的原因：')
          console.warn('1. 接口返回的数据格式不匹配')
          console.warn('2. 接口返回的数据为空')
          console.warn('3. 数据解析失败')
          console.warn('原始响应:', res)
        }
      } catch (error) {
        console.error('加载审批记录失败:', error)
        console.error('错误详情:', {
          message: error.message,
          stack: error.stack,
          id: this.id
        })
        // 审批记录加载失败不影响详情展示，只记录错误
        this.approvalRecords = []
      } finally {
        this.loadingApprovals = false
      }
    },
    goToProductDetail(id) {
      if (id) {
        uni.navigateTo({
          url: `/pages/product/detail?id=${id}`
        })
      }
    },
    async handleApprove(status) {
      if (this.approving) return
      
      this.approving = true
      showLoading('审批中...')
      
      try {
        await approveProject(this.id, {
          status,
          comment: this.approveComment
        })
        
        hideLoading()
        showSuccess(status === 'approved' ? '审批通过' : '已拒绝')
        
        // 刷新详情（包括计划和产品）
        setTimeout(() => {
          this.loadDetail()
          this.approveComment = ''
        }, 500)
      } catch (error) {
        hideLoading()
        showError(error.message || '审批失败')
      } finally {
        this.approving = false
      }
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
  padding: 24rpx;
}

.detail-card {
  margin-bottom: 24rpx;
  border-radius: 24rpx;
  overflow: hidden;
}

.detail-header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  margin-bottom: 32rpx;
  padding-bottom: 24rpx;
  border-bottom: 1rpx solid #f0f0f0;
}

.detail-title {
  flex: 1;
  font-size: 40rpx;
  font-weight: 600;
  color: #1a1a1a;
  line-height: 1.4;
  padding-right: 16rpx;
}

.status-badge {
  padding: 8rpx 16rpx;
  border-radius: 12rpx;
  font-size: 24rpx;
  color: #fff;
  font-weight: 500;
  white-space: nowrap;
}

.detail-section {
  margin-bottom: 32rpx;
}

.section-title {
  display: block;
  font-size: 26rpx;
  color: #8c8c8c;
  margin-bottom: 12rpx;
  font-weight: 500;
}

.section-content {
  display: block;
  font-size: 30rpx;
  color: #1a1a1a;
  line-height: 1.6;
  font-weight: 400;
}

.approve-section {
  background-color: #fff;
  border-radius: 24rpx;
  padding: 32rpx;
  box-shadow: 0 4rpx 16rpx rgba(0, 0, 0, 0.06);
}

.approve-title {
  font-size: 34rpx;
  font-weight: 600;
  color: #1a1a1a;
  margin-bottom: 24rpx;
}

.approve-input {
  width: 100%;
  min-height: 200rpx;
  background-color: #fafafa;
  border-radius: 12rpx;
  padding: 24rpx;
  font-size: 28rpx;
  margin-bottom: 32rpx;
  box-sizing: border-box;
  border: 1rpx solid #f0f0f0;
  transition: border-color 0.3s ease;
}

.approve-input:focus {
  border-color: #667eea;
}

.approve-buttons {
  display: flex;
  gap: 24rpx;
}

.approve-buttons button {
  flex: 1;
  height: 88rpx;
  border-radius: 16rpx;
  font-size: 32rpx;
  font-weight: 600;
  border: none;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.3s ease;
}

.approve-buttons button:active {
  transform: scale(0.98);
}

.approve-buttons button::after {
  border: none;
}

.btn-reject {
  background: linear-gradient(135deg, #ff7875 0%, #ff4d4f 100%);
  color: #fff;
  box-shadow: 0 4rpx 12rpx rgba(255, 77, 79, 0.25);
}

.btn-approve {
  background: linear-gradient(135deg, #73d13d 0%, #52c41a 100%);
  color: #fff;
  box-shadow: 0 4rpx 12rpx rgba(82, 196, 26, 0.25);
}

.loading {
  text-align: center;
  padding: 120rpx 0;
  color: #8c8c8c;
  font-size: 28rpx;
}

.section-sub {
  font-size: 24rpx;
  color: #8c8c8c;
  font-weight: 400;
}

.card-header {
  margin-bottom: 24rpx;
  padding-bottom: 20rpx;
  border-bottom: 1rpx solid #f0f0f0;
}

.card-title {
  font-size: 32rpx;
  font-weight: 600;
  color: #1a1a1a;
}


/* 审批记录样式 */
.approval-records-card {
  margin-bottom: 24rpx;
  border-radius: 24rpx;
  overflow: hidden;
}

.approval-records-list {
  margin-top: 24rpx;
}

.approval-record-item {
  background: linear-gradient(135deg, #ffffff 0%, #fafafa 100%);
  border-radius: 16rpx;
  padding: 24rpx;
  margin-bottom: 16rpx;
  border-left: 4rpx solid #667eea;
  box-shadow: 0 2rpx 8rpx rgba(0, 0, 0, 0.04);
  transition: transform 0.2s ease, box-shadow 0.2s ease;
}

.approval-record-item:active {
  transform: translateX(4rpx);
}

.record-header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  margin-bottom: 16rpx;
}

.record-header-left {
  display: flex;
  flex-direction: column;
  gap: 10rpx;
  flex: 1;
}

.record-status {
  font-size: 28rpx;
  font-weight: 600;
}

.record-node {
  font-size: 22rpx;
  color: #667eea;
  background: rgba(102, 126, 234, 0.12);
  padding: 4rpx 12rpx;
  border-radius: 8rpx;
  display: inline-block;
  font-weight: 500;
}

.record-time {
  font-size: 24rpx;
  color: #8c8c8c;
  font-weight: 400;
  white-space: nowrap;
  margin-left: 16rpx;
}

.record-content {
  margin-top: 12rpx;
  font-size: 26rpx;
  line-height: 1.6;
}

.record-label {
  color: #595959;
  margin-right: 8rpx;
  font-weight: 500;
}

.record-comment {
  color: #1a1a1a;
}

.record-approver {
  color: #1a1a1a;
  font-weight: 500;
}
</style>

