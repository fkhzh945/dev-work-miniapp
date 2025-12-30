<script>
export default {
  onLaunch: function() {
    console.log('App Launch')
  },
  onShow: function() {
    console.log('App Show')
  },
  onHide: function() {
    console.log('App Hide')
  }
}
</script>

<style>
/* 全局样式 - 统一设计系统 */
page {
  background: linear-gradient(180deg, #fafafa 0%, #f5f5f5 100%);
  font-size: 28rpx;
  color: #1a1a1a;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'PingFang SC', 'Hiragino Sans GB', 'Microsoft YaHei', sans-serif;
}

.container {
  padding: 24rpx;
}

/* 统一卡片样式 */
.card {
  background-color: #ffffff;
  border-radius: 24rpx;
  padding: 32rpx;
  margin-bottom: 24rpx;
  box-shadow: 0 4rpx 16rpx rgba(0, 0, 0, 0.06);
  border: 1rpx solid rgba(0, 0, 0, 0.02);
  transition: all 0.3s ease;
}

.card:active {
  box-shadow: 0 2rpx 8rpx rgba(0, 0, 0, 0.08);
}

/* 按钮样式 */
.btn-primary {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: #fff;
  border-radius: 16rpx;
  padding: 24rpx 48rpx;
  text-align: center;
  font-weight: 600;
  box-shadow: 0 4rpx 12rpx rgba(102, 126, 234, 0.25);
  transition: all 0.3s ease;
}

.btn-primary:active {
  transform: scale(0.98);
  box-shadow: 0 2rpx 8rpx rgba(102, 126, 234, 0.2);
}

.btn-success {
  background: linear-gradient(135deg, #73d13d 0%, #52c41a 100%);
  color: #fff;
  border-radius: 16rpx;
  padding: 24rpx 48rpx;
  text-align: center;
  font-weight: 600;
  box-shadow: 0 4rpx 12rpx rgba(82, 196, 26, 0.25);
  transition: all 0.3s ease;
}

.btn-success:active {
  transform: scale(0.98);
}

.btn-warning {
  background: linear-gradient(135deg, #ffc53d 0%, #faad14 100%);
  color: #fff;
  border-radius: 16rpx;
  padding: 24rpx 48rpx;
  text-align: center;
  font-weight: 600;
  box-shadow: 0 4rpx 12rpx rgba(250, 173, 20, 0.25);
  transition: all 0.3s ease;
}

.btn-warning:active {
  transform: scale(0.98);
}

.btn-danger {
  background: linear-gradient(135deg, #ff7875 0%, #ff4d4f 100%);
  color: #fff;
  border-radius: 16rpx;
  padding: 24rpx 48rpx;
  text-align: center;
  font-weight: 600;
  box-shadow: 0 4rpx 12rpx rgba(255, 77, 79, 0.25);
  transition: all 0.3s ease;
}

.btn-danger:active {
  transform: scale(0.98);
}

.empty {
  text-align: center;
  padding: 120rpx 0;
  color: #8c8c8c;
  font-size: 28rpx;
}
</style>

