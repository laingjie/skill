# Hooks（组合式函数）规范

> Vue 3 自定义 Hooks（Composables）的设计与使用规范。

---

## 1. 核心原则

- **所有 Hooks 必须以 `use` 开头**，命名清晰表达用途
- **Hooks 统一放在 `src/hooks/` 目录**
- **必须使用 TypeScript**，所有参数和返回值都有类型定义
- **Hooks 是无副作用的**：不直接操作 DOM、不直接调用 API（除非是数据 Hooks）
- **按功能域分类子目录**：`src/hooks/useAsync.ts`、`src/hooks/useTable.ts` 等

---

## 2. Hooks 目录结构

```
src/hooks/
├── index.ts                    # 统一导出
├── useAsync.ts                 # 异步请求 Hook
├── usePagination.ts            # 分页 Hook
├── useTable.ts                 # 表格 Hook（组合 useAsync + usePagination）
├── useDialog.ts                # 对话框 Hook
├── useForm.ts                  # 表单 Hook
├── useDebounce.ts              # 防抖 Hook
├── useThrottle.ts              # 节流 Hook
├── usePermission.ts            # 权限判断 Hook
├── useClipboard.ts             # 剪贴板 Hook
└── useEventListener.ts         # 事件监听 Hook
```

---

## 3. 通用 Hooks 模板

### 3.1 useAsync — 异步请求

```typescript
// src/hooks/useAsync.ts
import { ref } from 'vue'

interface UseAsyncOptions<T> {
  immediate?: boolean          // 是否立即执行
  initialData?: T              // 初始数据
  onSuccess?: (data: T) => void
  onError?: (error: Error) => void
}

interface UseAsyncReturn<T> {
  data: Ref<T | undefined>
  loading: Ref<boolean>
  error: Ref<Error | null>
  run: (...args: unknown[]) => Promise<T>
  refresh: () => Promise<T>
  reset: () => void
}

export function useAsync<T = unknown>(
  fn: (...args: unknown[]) => Promise<T>,
  options: UseAsyncOptions<T> = {},
): UseAsyncReturn<T> {
  const { immediate = false, initialData, onSuccess, onError } = options

  const data = ref<T | undefined>(initialData) as Ref<T | undefined>
  const loading = ref(false)
  const error = ref<Error | null>(null)
  let lastArgs: unknown[] = []

  async function run(...args: unknown[]): Promise<T> {
    loading.value = true
    error.value = null
    lastArgs = args

    try {
      const result = await fn(...args)
      data.value = result
      onSuccess?.(result)
      return result
    } catch (err) {
      const e = err instanceof Error ? err : new Error(String(err))
      error.value = e
      onError?.(e)
      throw e
    } finally {
      loading.value = false
    }
  }

  function refresh(): Promise<T> {
    return run(...lastArgs)
  }

  function reset() {
    data.value = initialData as T | undefined
    loading.value = false
    error.value = null
  }

  if (immediate) {
    run()
  }

  return { data, loading, error, run, refresh, reset }
}
```

**使用示例：**

```vue
<script setup lang="ts">
const { data: userList, loading, run: fetchUsers } = useAsync(
  () => getUserList(params),
  { immediate: true },
)
</script>
```

### 3.2 usePagination — 分页

```typescript
// src/hooks/usePagination.ts
import { reactive, ref } from 'vue'

interface PaginationState {
  page: number
  size: number
  total: number
}

interface UsePaginationOptions {
  defaultPage?: number
  defaultSize?: number
  fetchFn: (page: number, size: number) => Promise<{ total: number }>
}

export function usePagination(options: UsePaginationOptions) {
  const { defaultPage = 1, defaultSize = 10, fetchFn } = options

  const pagination = reactive<PaginationState>({
    page: defaultPage,
    size: defaultSize,
    total: 0,
  })

  const loading = ref(false)

  async function fetchData(extraParams?: Record<string, unknown>) {
    loading.value = true
    try {
      const res = await fetchFn(pagination.page, pagination.size)
      pagination.total = res.total
      return res
    } finally {
      loading.value = false
    }
  }

  function resetPagination() {
    pagination.page = defaultPage
    pagination.size = defaultSize
    pagination.total = 0
  }

  return {
    pagination,
    loading,
    fetchData,
    resetPagination,
  }
}
```

### 3.3 useTable — 表格（组合 Hook）

```typescript
// src/hooks/useTable.ts
import { ref } from 'vue'
import { usePagination } from './usePagination'
import type { Ref } from 'vue'

interface UseTableOptions<T, Q> {
  fetchFn: (params: Q & { page: number; size: number }) => Promise<{ list: T[]; total: number }>
  defaultQuery: Q
  defaultPageSize?: number
}

export function useTable<T, Q extends Record<string, unknown>>(options: UseTableOptions<T, Q>) {
  const { fetchFn, defaultQuery, defaultPageSize = 10 } = options

  const tableData = ref<T[]>([]) as Ref<T[]>
  const query = reactive({ ...defaultQuery }) as Q & { page: number; size: number }

  const { pagination, loading, resetPagination } = usePagination({
    fetchFn: async (page, size) => {
      const res = await fetchFn({ ...query, page, size })
      tableData.value = res.list
      return { total: res.total }
    },
    defaultSize: defaultPageSize,
  })

  function handleSearch() {
    pagination.page = 1  // 搜索时重置页码
    pagination.fetchData()
  }

  function handleReset() {
    Object.assign(query, defaultQuery)
    resetPagination()
    pagination.fetchData()
  }

  function refresh() {
    pagination.fetchData()
  }

  return {
    tableData,
    query,
    loading,
    pagination,
    handleSearch,
    handleReset,
    refresh,
  }
}
```

**使用示例：**

```vue
<script setup lang="ts">
const {
  tableData,
  query,
  loading,
  pagination,
  handleSearch,
  handleReset,
  refresh,
} = useTable({
  fetchFn: getUserList,
  defaultQuery: { keyword: '', status: undefined },
})

// query 自动带有 page 和 size
</script>

<template>
  <el-input v-model="query.keyword" @keyup.enter="handleSearch" />
  <el-table :data="tableData" v-loading="loading"> ... </el-table>
  <el-pagination v-model:current-page="pagination.page" :total="pagination.total" />
</template>
```

### 3.4 useDialog — 对话框

```typescript
// src/hooks/useDialog.ts
import { ref } from 'vue'

interface UseDialogOptions {
  onConfirm?: () => Promise<void>
  onCancel?: () => void
}

export function useDialog(options: UseDialogOptions = {}) {
  const { onConfirm, onCancel } = options

  const visible = ref(false)
  const confirmLoading = ref(false)
  const editingId = ref<number | null>(null)

  function open(id?: number) {
    editingId.value = id ?? null
    visible.value = true
  }

  function close() {
    visible.value = false
    confirmLoading.value = false
    onCancel?.()
  }

  async function confirm() {
    if (!onConfirm) return
    confirmLoading.value = true
    try {
      await onConfirm()
      close()
    } finally {
      confirmLoading.value = false
    }
  }

  return {
    visible,
    confirmLoading,
    editingId,
    open,
    close,
    confirm,
  }
}
```

### 3.5 useDebounce / useThrottle

```typescript
// src/hooks/useDebounce.ts
import { ref, watch } from 'vue'

export function useDebounce<T>(value: Ref<T>, delay = 300): Ref<T> {
  const debouncedValue = ref(value.value) as Ref<T>
  let timer: ReturnType<typeof setTimeout> | null = null

  watch(value, (newVal) => {
    if (timer) clearTimeout(timer)
    timer = setTimeout(() => {
      debouncedValue.value = newVal
    }, delay)
  })

  return debouncedValue
}
```

### 3.6 usePermission — 权限判断

```typescript
// src/hooks/usePermission.ts
import { useUserStore } from '@/stores/modules/user'

export function usePermission() {
  const userStore = useUserStore()

  function hasPermission(permission: string): boolean {
    return userStore.permissions.includes(permission)
  }

  function hasRole(role: string): boolean {
    return userStore.roles.includes(role)
  }

  function hasAnyPermission(permissions: string[]): boolean {
    return permissions.some(p => userStore.permissions.includes(p))
  }

  function hasAnyRole(roles: string[]): boolean {
    return roles.some(r => userStore.roles.includes(r))
  }

  return { hasPermission, hasRole, hasAnyPermission, hasAnyRole }
}
```

---

## 4. Hooks 设计检查清单

编写 Hook 时，对照以下清单：

- [ ] 命名以 `use` 开头，清晰表达用途
- [ ] 所有参数和返回值有 TypeScript 类型
- [ ] 组件卸载时自动清理副作用（定时器、事件监听、WebSocket）
- [ ] 不直接操作 DOM（除非是 DOM 相关 Hook）
- [ ] 提供合理的默认值和重置方法
- [ ] 状态变更通过 ref/computed，不修改传入参数
- [ ] 文档注释说明用途、参数、返回值

---

## 5. 禁止事项

- ❌ 禁止在 Hook 中持有组件实例引用（`getCurrentInstance`）
- ❌ 禁止在 Hook 中直接修改 props
- ❌ 禁止在 `<script setup>` 顶层直接写大量逻辑，应抽取为 Hook
- ❌ 禁止 Hook 内部隐式依赖外部状态，应通过参数传入
- ❌ 禁止在 Hook 中使用 `this`
