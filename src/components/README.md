# 组件目录

此目录用于存放可复用的Vue组件。

## 组件开发规范

### 1. 组件命名
- 使用PascalCase命名（如：`UserCard.vue`）
- 组件文件名与组件名保持一致

### 2. 组件结构
```vue
<template>
  <!-- 模板内容 -->
</template>

<script>
export default {
  name: 'ComponentName',
  props: {
    // 属性定义
  },
  data() {
    return {
      // 数据
    }
  },
  methods: {
    // 方法
  }
}
</script>

<style scoped>
/* 样式 */
</style>
```

### 3. 组件使用
在页面中引入组件：
```vue
<script>
import ComponentName from '@/components/ComponentName.vue'

export default {
  components: {
    ComponentName
  }
}
</script>
```

## 建议创建的组件

1. **Loading组件** - 加载提示组件
2. **Empty组件** - 空状态组件
3. **StatusBadge组件** - 状态标签组件
4. **Card组件** - 卡片容器组件
5. **SearchBar组件** - 搜索栏组件

## 组件示例

### StatusBadge组件示例
```vue
<template>
  <view class="status-badge" :style="{ backgroundColor: color }">
    <text>{{ text }}</text>
  </view>
</template>

<script>
import { getStatusText, getStatusColor } from '@/utils/index'

export default {
  name: 'StatusBadge',
  props: {
    status: {
      type: String,
      required: true
    }
  },
  computed: {
    text() {
      return getStatusText(this.status)
    },
    color() {
      return getStatusColor(this.status)
    }
  }
}
</script>
```

