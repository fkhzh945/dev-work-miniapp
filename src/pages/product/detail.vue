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
        <text class="section-title">产品描述</text>
        <text class="section-content">{{ detail.description }}</text>
      </view>
      
      <view class="detail-section" v-if="detail.code">
        <text class="section-title">产品编码</text>
        <text class="section-content">{{ detail.code }}</text>
      </view>
      
      <view class="detail-section" v-if="detail.model">
        <text class="section-title">产品型号</text>
        <text class="section-content">{{ detail.model }}</text>
      </view>
      
      <view class="detail-section" v-if="detail.category">
        <text class="section-title">产品类别</text>
        <text class="section-content">{{ detail.category }}</text>
      </view>
      
      <view class="detail-section" v-if="detail.series">
        <text class="section-title">产品系列</text>
        <text class="section-content">{{ detail.series.name || detail.series }} ({{ detail.series.code || '' }})</text>
      </view>
      
      <view class="detail-section" v-if="detail.planner">
        <text class="section-title">规划人</text>
        <text class="section-content">
          {{ detail.planner.full_name || detail.planner.name || detail.planner }}
          <text v-if="detail.planner.email" class="section-sub"> ({{ detail.planner.email }})</text>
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
      
      <view class="detail-section" v-if="detail.creator || detail.createBy || (detail.planner && !detail.planner.full_name)">
        <text class="section-title">创建人</text>
        <text class="section-content">{{ detail.creator || detail.createBy || (detail.planner && detail.planner.full_name) }}</text>
      </view>
      
      <view class="detail-section" v-if="detail.approver || detail.approveBy">
        <text class="section-title">审批人</text>
        <text class="section-content">{{ detail.approver || detail.approveBy }}</text>
      </view>
      
      <view class="detail-section" v-if="detail.approveComment || detail.comment">
        <text class="section-title">审批意见</text>
        <text class="section-content">{{ detail.approveComment || detail.comment }}</text>
      </view>
      
      <view class="detail-section" v-if="detail.approveTime">
        <text class="section-title">审批时间</text>
        <text class="section-content">{{ formatDate(detail.approveTime) }}</text>
      </view>
      
      <!-- 审批记录 -->
      <view class="approval-records-section" v-if="approvalRecords && approvalRecords.length > 0">
        <text class="section-title">审批记录</text>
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
    
    <view class="loading" v-if="loading">
      <text>加载中...</text>
    </view>
  </view>
</template>

<script>
import { getProductDetail, approveProduct, getProductApprovals } from '@/api/product'
import { 
  formatDate, 
  getStatusText, 
  getStatusColor,
  getApprovalStatusText,
  getApprovalStatusColor,
  showLoading, 
  hideLoading, 
  showSuccess, 
  showError 
} from '@/utils/index'
import { isLoggedIn } from '@/utils/auth'

export default {
  data() {
    return {
      id: '',
      detail: null,
      approvalRecords: [],
      loading: false,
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
        console.log('开始加载产品详情，ID:', this.id)
        const res = await getProductDetail(this.id)
        
        // 调试：打印响应数据
        console.log('产品详情响应数据:', JSON.stringify(res, null, 2))
        console.log('产品详情响应数据类型:', typeof res)
        console.log('产品详情响应数据 code 字段:', res?.code, '类型:', typeof res?.code)
        
        // 解析数据，支持多种格式
        // 响应拦截器已经处理了状态码判断，这里直接使用返回的数据
        // 格式1: { code: 200, data: {...} } - 响应拦截器会返回 data 或整个对象
        // 格式2: 直接返回数据对象（code 可能是数据字段，如产品编码）
        if (res && typeof res === 'object') {
          // 如果响应拦截器返回的是 { code: 200, data: {...} } 格式，提取 data
          if (res.code === 200 && res.data && typeof res.data === 'object') {
            console.log('使用 res.data 作为详情数据')
            this.detail = res.data
          } else {
            // 直接是数据对象（code 可能是数据字段，如产品编码 "GT-iSIC-C200"）
            // 响应拦截器已经判断过，如果不是状态码，会直接返回数据
            console.log('使用 res 作为详情数据（code 是数据字段）')
            this.detail = res
          }
        } else {
          throw new Error('响应数据格式错误')
        }
        
        console.log('解析后的产品详情:', this.detail)
        console.log('产品详情是否有数据:', !!this.detail)
        console.log('产品详情状态字段:', {
          approval_status: this.detail?.approval_status
        })
        
        if (!this.detail) {
          throw new Error('未获取到产品详情数据')
        }
        
        // 加载审批记录
        this.loadApprovals()
      } catch (error) {
        console.error('加载产品详情失败:', error)
        console.error('错误详情:', {
          message: error.message,
          stack: error.stack,
          id: this.id,
          errorObject: error
        })
        
        // 显示更友好的错误信息
        let errorMsg = error.message || '加载失败，请重试'
        if (errorMsg.includes('错误代码')) {
          errorMsg = '产品不存在或无权访问'
        }
        
        showError(errorMsg)
        setTimeout(() => {
          uni.navigateBack()
        }, 1500)
      } finally {
        this.loading = false
      }
    },
    async handleApprove(status) {
      if (this.approving) return
      
      this.approving = true
      showLoading('审批中...')
      
      try {
        await approveProduct(this.id, {
          status,
          comment: this.approveComment
        })
        
        hideLoading()
        showSuccess(status === 'approved' ? '审批通过' : '已拒绝')
        
        // 刷新详情和审批记录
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
    async loadApprovals() {
      this.loadingApprovals = true
      try {
        console.log('开始加载审批记录，产品ID:', this.id)
        const res = await getProductApprovals(this.id)
        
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
        
        if (this.approvalRecords.length > 0) {
          console.log('第一条审批记录:', JSON.stringify(this.approvalRecords[0], null, 2))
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
    formatDate,
    getStatusText,
    getStatusColor,
    getApprovalStatusText,
    getApprovalStatusColor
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

.status-group {
  display: flex;
  gap: 12rpx;
  align-items: center;
  flex-shrink: 0;
  flex-wrap: wrap;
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

.section-sub {
  font-size: 24rpx;
  color: #8c8c8c;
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

/* 审批记录样式 */
.approval-records-section {
  margin-top: 48rpx;
  padding-top: 32rpx;
  border-top: 1rpx solid #f0f0f0;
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

