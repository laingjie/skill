# Vue Composition API 规范

> Vue 3 组合式 API（Composition API）+ `<script setup>` 开发规范。

---

## 1. 核心原则

- **所有组件必须使用 `<script setup lang="ts">`**，禁止 Options API
- **setup 顶部按顺序组织代码**（见下方代码组织规范）
- **优先将可复用逻辑抽取为 Hooks（组合式函数）**

---

## 2. Script Setup 代码组织顺序

```vue
<script setup lang="ts">
// ==================== 1. 外部依赖导入 ====================
import { ref, computed, watch, onMounted, onBeforeUnmount } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'

// ==================== 2. 内部模块导入 ====================
import { useUserStore } from '@/stores/user'
import { getUserList, deleteUser } from '@/api/user'
import type { UserDTO, UserQueryParams } from '@/types/api/user.types'

// ==================== 3. Props & Emits ====================
interface Props {
  userId?: number
  mode?: 'create' | 'edit' | 'view'
}

const props = withDefaults(defineProps<Props>(), {
  mode: 'create',
})

const emit = defineEmits<{
  (e: 'submit', data: UserFormData): void
  (e: 'cancel'): void
}>()

// ==================== 4. 路由 & Store ====================
const route = useRoute()
const router = useRouter()
const userStore = useUserStore()

// ==================== 5. 响应式状态 ====================
const loading = ref(false)
const formData = ref<UserFormData>({ username: '', email: '' })
const selectedRows = ref<UserDTO[]>([])

// ==================== 6. Computed ====================
const isEditing = computed(() => props.mode === 'edit')
const canSubmit = computed(() => formData.value.username.trim().length >= 3)

// ==================== 7. Watch ====================
watch(
  () => props.userId,
  (newId) => {
    if (newId) fetchUserDetail(newId)
  },
  { immediate: true },
)

// ==================== 8. Hooks ====================
const { pagination, resetPagination } = usePagination()
const { debouncedSearch } = useDebounceFn(() => fetchUserList(), 300)

// ==================== 9. 方法 ====================
async function fetchUserList() { /* ... */ }
function handleSubmit() { /* ... */ }
function handleCancel() { /* ... */ }

// ==================== 10. 生命周期 ====================
onMounted(() => {
  fetchUserList()
})

onBeforeUnmount(() => {
  // 清理工作
})
</script>
```

---

## 3. 响应式数据使用策略

| 数据类型 | 推荐方案 | 说明 |
|---------|---------|------|
| 基本类型（string/number/boolean） | `ref()` | 必须用 ref |
| 引用类型（object/array） | `ref()` | 优先 ref，保持一致性 |
| 需要深层响应 | `reactive()` | 特定场景（如表单对象） |
| 大型数据（表格数据、列表） | `shallowRef()` | 避免深层代理开销 |
| 第三方类实例 | `markRaw()` + `reactive()` | 如 ECharts 实例、Map/Set |
| 不需要响应式 | 普通变量 | 纯计算值、常量 |

```typescript
// ✅ 推荐统一使用 ref
const userList = ref<UserDTO[]>([])
const loading = ref(false)
const pagination = ref({ page: 1, size: 10, total: 0 })

// ✅ 复杂表单用 reactive
const formState = reactive({
  username: '',
  email: '',
  role: 'viewer' as UserRole,
})

// ✅ 大数据用 shallowRef
const tableData = shallowRef<DeviceDTO[]>([])

// ✅ 第三方实例用 markRaw
const chartInstance = ref<echarts.ECharts | null>(null)
onMounted(() => {
  chartInstance.value = markRaw(echarts.init(chartRef.value!))
})
```

---

## 4. Computed vs Watch 选择

```typescript
// ✅ Computed：派生数据
const fullName = computed(() => `${user.value.firstName} ${user.value.lastName}`)
const filteredList = computed(() =>
  list.value.filter(item => item.status === 'active'),
)
const hasPermission = computed(() => userStore.roles.includes('admin'))

// ✅ Watch：副作用操作（API调用、DOM操作）
watch(currentPage, (page) => {
  fetchData(page)
})

// ✅ Watch：需要旧值
watch(searchKeyword, (newVal, oldVal) => {
  if (newVal !== oldVal) debouncedSearch()
})

// ✅ Watch：多源监听
watch([startDate, endDate, status], () => {
  fetchReport()
}, { deep: false })

// ❌ 避免：用 watch 产生 computed 能做的事
watch(a, () => {
  result.value = a.value + b.value  // 应该用 computed
})
```

---

## 5. 模板规范

```vue
<template>
  <!-- ✅ v-if 与 v-for 分离 -->
  <template v-if="hasPermission">
    <div v-for="item in filteredList" :key="item.id">
      {{ item.name }}
    </div>
  </template>

  <!-- ✅ 禁止使用 index 作为 key -->
  <!-- ❌ <div v-for="(item, index) in list" :key="index"> -->
  <!-- ✅ -->
  <div v-for="item in list" :key="item.id">

  <!-- ✅ 简单条件 v-show，一次性渲染 v-if -->
  <div v-show="isTooltipVisible">提示信息</div>
  <div v-if="isAuthenticated">受保护内容</div>

  <!-- ✅ 事件修饰符 -->
  <form @submit.prevent="handleSubmit">
    <input @keyup.enter="handleSearch" />
  </form>

  <!-- ✅ 模板引用 -->
  <input ref="inputRef" />
</template>
```

---

## 6. 组件设计规范

### 6.1 组件分类

| 类型 | 命名规则 | 存放目录 | 示例 |
|------|---------|---------|------|
| 基础组件 | `Base` 前缀 | `src/components/base/` | `BaseButton.vue`、`BaseTable.vue` |
| 业务组件 | 功能命名 | `src/components/business/` | `UserCard.vue`、`DeviceStatus.vue` |
| 布局组件 | `Layout` 后缀/前缀 | `src/layouts/` | `MainLayout.vue`、`AuthLayout.vue` |
| 页面组件 | 功能命名 | `src/pages/` | `UserList.vue`、`DeviceDetail.vue` |

### 6.2 组件设计要求

```vue
<script setup lang="ts">
// ✅ Props 必须有类型和默认值
interface Props {
  title: string
  count?: number
  items: MenuItem[]
  loading?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  count: 0,
  loading: false,
})

// ✅ Emits 必须显式声明
const emit = defineEmits<{
  (e: 'update:selected', id: number): void
  (e: 'delete', id: number): void
  (e: 'refresh'): void
}>()

// ✅ 暴露给父组件的方法（最小暴露原则）
defineExpose({
  refresh: () => fetchData(),
  reset: () => resetForm(),
})
</script>
```

### 6.3 组件通信选择

| 场景 | 方案 | 说明 |
|------|------|------|
| 父 → 子 | Props | 单向数据流 |
| 子 → 父 | Emits | 事件向上冒泡 |
| 父 ↔ 子双向 | v-model | `update:modelValue` |
| 跨级 | Provide / Inject | 主题、配置注入 |
| 全局状态 | Pinia Store | 用户信息、权限等 |
| 兄弟组件 | Pinia Store | 不推荐 EventBus |
