<template>
  <view class="create-defect-container">
    <view class="form-container">
      <view class="form-item">
        <text class="label required">缺陷标题</text>
        <input 
          class="input" 
          type="text" 
          v-model="form.title" 
          placeholder="请输入缺陷标题"
          placeholder-class="input-placeholder"
        />
      </view>
      
      <view class="form-item">
        <text class="label required">缺陷描述</text>
        <textarea 
          class="textarea" 
          v-model="form.description" 
          placeholder="请输入缺陷描述"
          placeholder-class="input-placeholder"
          :maxlength="1000"
        />
      </view>
      
      <view class="form-item">
        <text class="label required">严重程度</text>
        <picker 
          mode="selector" 
          :range="severityOptions" 
          :range-key="'label'"
          @change="onSeverityChange"
        >
          <view class="picker">
            {{ form.severity ? severityOptions.find(s => s.value === form.severity)?.label || '请选择' : '请选择' }}
          </view>
        </picker>
      </view>
      
      <view class="form-item">
        <text class="label required">优先级</text>
        <picker 
          mode="selector" 
          :range="priorityOptions" 
          :range-key="'label'"
          @change="onPriorityChange"
        >
          <view class="picker">
            {{ form.priority ? priorityOptions.find(p => p.value === form.priority)?.label || '请选择' : '请选择' }}
          </view>
        </picker>
      </view>
      
      <view class="form-item">
        <text class="label">关联项目</text>
        <picker 
          mode="selector" 
          :range="projectOptions" 
          :range-key="'name'"
          @change="onProjectChange"
        >
          <view class="picker">
            {{ form.project_id ? projectOptions.find(p => p.id === form.project_id)?.name || '请选择' : '请选择（可选）' }}
          </view>
        </picker>
      </view>
      
      <view class="form-item">
        <text class="label">关联产品</text>
        <picker 
          mode="selector" 
          :range="productOptions" 
          :range-key="'name'"
          @change="onProductChange"
        >
          <view class="picker">
            {{ form.product_id ? productOptions.find(p => p.id === form.product_id)?.name || '请选择' : '请选择（可选）' }}
          </view>
        </picker>
      </view>
      
      <!-- 缺陷引入原因字段已移除，不需要填写 -->
      
      <button 
        class="submit-btn" 
        :loading="loading"
        @click="handleSubmit"
      >
        提交
      </button>
    </view>
  </view>
</template>

<script>
import { createDefect } from '@/api/defect'
import { getProjectList } from '@/api/project'
import { getProductList } from '@/api/product'
import { showLoading, hideLoading, showSuccess, showError } from '@/utils/index'

export default {
  data() {
    return {
      form: {
        title: '',
        description: '',
        severity: '',
        priority: '',
        project_id: null,
        product_id: null
        // 注意：introduction_reason 字段已移除，不需要填写
      },
      loading: false,
      severityOptions: [
        { label: '致命', value: 'critical' },
        { label: '严重', value: 'high' },
        { label: '一般', value: 'medium' },
        { label: '轻微', value: 'low' }
      ],
      priorityOptions: [
        { label: '紧急', value: 'urgent' },
        { label: '高', value: 'high' },
        { label: '中', value: 'medium' },
        { label: '低', value: 'low' }
      ],
      projectOptions: [],
      productOptions: []
    }
  },
  onLoad() {
    this.loadProjects()
    this.loadProducts()
  },
  methods: {
    async loadProjects() {
      try {
        const res = await getProjectList({ pageSize: 100 })
        const projects = res.data?.list || res.data?.projects || res.data?.project_applications || res.list || res.projects || []
        this.projectOptions = projects.map(p => ({
          id: p.id,
          name: p.name || p.title || `项目 ${p.id}`
        }))
      } catch (error) {
        console.error('加载项目列表失败:', error)
      }
    },
    async loadProducts() {
      try {
        const res = await getProductList({ pageSize: 100 })
        const products = res.data?.products || res.data?.list || res.products || res.list || []
        this.productOptions = products.map(p => ({
          id: p.id,
          name: p.name || `产品 ${p.id}`
        }))
      } catch (error) {
        console.error('加载产品列表失败:', error)
      }
    },
    onSeverityChange(e) {
      this.form.severity = this.severityOptions[e.detail.value].value
    },
    onPriorityChange(e) {
      this.form.priority = this.priorityOptions[e.detail.value].value
    },
    onProjectChange(e) {
      const project = this.projectOptions[e.detail.value]
      this.form.project_id = project ? project.id : null
    },
    onProductChange(e) {
      const product = this.productOptions[e.detail.value]
      this.form.product_id = product ? product.id : null
    },
    async handleSubmit() {
      // 验证必填字段
      if (!this.form.title || this.form.title.trim() === '') {
        showError('请输入缺陷标题')
        return
      }
      
      if (!this.form.description || this.form.description.trim() === '') {
        showError('请输入缺陷描述')
        return
      }
      
      if (!this.form.severity) {
        showError('请选择严重程度')
        return
      }
      
      if (!this.form.priority) {
        showError('请选择优先级')
        return
      }
      
      this.loading = true
      showLoading('提交中...')
      
      try {
        // 创建缺陷，不包含 introduction_reason 字段
        const payload = {
          title: this.form.title.trim(),
          description: this.form.description.trim(),
          severity: this.form.severity,
          priority: this.form.priority
        }
        
        // 可选字段
        if (this.form.project_id) {
          payload.project_id = this.form.project_id
        }
        if (this.form.product_id) {
          payload.product_id = this.form.product_id
        }
        
        // 注意：不包含 introduction_reason 字段
        
        await createDefect(payload)
        
        hideLoading()
        showSuccess('创建成功')
        
        setTimeout(() => {
          uni.navigateBack()
        }, 1500)
      } catch (error) {
        hideLoading()
        showError(error.message || '创建失败')
      } finally {
        this.loading = false
      }
    }
  }
}
</script>

<style scoped>
.create-defect-container {
  min-height: 100vh;
  background-color: #fafafa;
  padding: 30rpx;
}

.form-container {
  background: #fff;
  border-radius: 16rpx;
  padding: 40rpx;
  box-shadow: 0 2rpx 8rpx rgba(0, 0, 0, 0.08);
}

.form-item {
  margin-bottom: 40rpx;
}

.label {
  display: block;
  font-size: 28rpx;
  color: #333;
  margin-bottom: 16rpx;
  font-weight: 500;
}

.label.required::after {
  content: ' *';
  color: #ff3b30;
}

.input,
.textarea,
.picker {
  width: 100%;
  min-height: 88rpx;
  background-color: #f5f5f5;
  border-radius: 12rpx;
  padding: 0 24rpx;
  font-size: 28rpx;
  color: #333;
  box-sizing: border-box;
  border: 1rpx solid #e0e0e0;
}

.textarea {
  min-height: 200rpx;
  padding: 20rpx 24rpx;
  line-height: 1.6;
}

.picker {
  display: flex;
  align-items: center;
  color: #333;
}

.input-placeholder {
  color: #bfbfbf;
}

.submit-btn {
  width: 100%;
  height: 96rpx;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: #fff;
  border-radius: 12rpx;
  font-size: 32rpx;
  font-weight: 600;
  margin-top: 40rpx;
  border: none;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 4rpx 12rpx rgba(102, 126, 234, 0.3);
}

.submit-btn:active {
  transform: scale(0.98);
}

.submit-btn::after {
  border: none;
}
</style>


