# Pinia 状态管理规范

> Pinia 2.x 在 Vue 3 + TypeScript 项目中的使用规范。

---

## 1. Store 设计原则

- **按业务域划分 Store**，每个 Store 职责单一
- **优先使用组合式 Store**（`defineStore` + Setup 函数），享受更好的 TypeScript 推导
- **State 必须初始化**，不允许 `undefined`
- **Getters 优先**，Actions 处理副作用
- **避免在 Store 中直接操作 DOM**

---

## 2. Store 目录结构

```
src/stores/
├── index.ts                 # Pinia 实例创建
├── modules/
│   ├── user.ts              # 用户信息 Store
│   ├── permission.ts        # 权限 Store
│   ├── app.ts               # 应用全局状态（主题、侧边栏）
│   ├── device.ts            # 设备数据 Store
│   └── alarm.ts             # 告警数据 Store
```

---

## 3. Store 定义规范

### 3.1 组合式 Store（推荐）

```typescript
// src/stores/modules/user.ts
import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { login, logout, getUserInfo } from '@/api/auth'
import type { UserDTO, LoginParams } from '@/types/api/user.types'
import type { RouteRecordRaw } from 'vue-router'

export const useUserStore = defineStore('user', () => {
  // ==================== State ====================
  const token = ref<string>(localStorage.getItem('token') || '')
  const userInfo = ref<UserDTO | null>(null)
  const roles = ref<string[]>([])
  const permissions = ref<string[]>([])

  // ==================== Getters ====================
  const isAuthenticated = computed(() => !!token.value)
  const username = computed(() => userInfo.value?.username ?? '')
  const isAdmin = computed(() => roles.value.includes('admin'))

  // ==================== Actions ====================
  async function loginAction(params: LoginParams) {
    const res = await login(params)
    token.value = res.data.token
    localStorage.setItem('token', res.data.token)
  }

  async function getUserInfoAction() {
    const res = await getUserInfo()
    userInfo.value = res.data
    roles.value = res.data.roles
    permissions.value = res.data.permissions
  }

  async function logoutAction() {
    try {
      await logout()
    } finally {
      token.value = ''
      userInfo.value = null
      roles.value = []
      permissions.value = []
      localStorage.removeItem('token')
    }
  }

  function resetState() {
    token.value = ''
    userInfo.value = null
    roles.value = []
    permissions.value = []
  }

  return {
    // State
    token,
    userInfo,
    roles,
    permissions,
    // Getters
    isAuthenticated,
    username,
    isAdmin,
    // Actions
    loginAction,
    getUserInfoAction,
    logoutAction,
    resetState,
  }
})
```

### 3.2 选项式 Store（简单场景）

```typescript
// src/stores/modules/app.ts
import { defineStore } from 'pinia'

interface AppState {
  theme: 'light' | 'dark'
  sidebarCollapsed: boolean
  breadcrumbs: string[]
}

export const useAppStore = defineStore('app', {
  state: (): AppState => ({
    theme: localStorage.getItem('theme') as 'light' | 'dark' || 'light',
    sidebarCollapsed: false,
    breadcrumbs: [],
  }),

  getters: {
    isDark: (state) => state.theme === 'dark',
  },

  actions: {
    toggleTheme() {
      this.theme = this.theme === 'light' ? 'dark' : 'light'
      localStorage.setItem('theme', this.theme)
    },

    toggleSidebar() {
      this.sidebarCollapsed = !this.sidebarCollapsed
    },

    setBreadcrumbs(crumbs: string[]) {
      this.breadcrumbs = crumbs
    },
  },
})
```

---

## 4. Store 使用规范

### 4.1 组件中使用

```vue
<script setup lang="ts">
// ✅ 解构需要 storeToRefs 保持响应性
import { storeToRefs } from 'pinia'
import { useUserStore } from '@/stores/modules/user'

const userStore = useUserStore()

// ✅ State/Getters 用 storeToRefs
const { token, isAuthenticated, username } = storeToRefs(userStore)

// ✅ Actions 直接解构（非响应式）
const { loginAction, logoutAction } = userStore
</script>

<template>
  <div v-if="isAuthenticated">
    {{ username }}
    <el-button @click="logoutAction">退出</el-button>
  </div>
</template>
```

### 4.2 Store 间互相调用

```typescript
// ✅ 在 Action 中调用其他 Store
import { useUserStore } from './user'
import { usePermissionStore } from './permission'

export const useAppStore = defineStore('app', () => {
  async function initApp() {
    const userStore = useUserStore()
    const permissionStore = usePermissionStore()

    await userStore.getUserInfoAction()
    await permissionStore.generateRoutes(userStore.roles)
  }

  return { initApp }
})
```

---

## 5. 状态持久化

```typescript
// 使用 pinia-plugin-persistedstate
import { createPinia } from 'pinia'
import piniaPluginPersistedstate from 'pinia-plugin-persistedstate'

const pinia = createPinia()
pinia.use(piniaPluginPersistedstate)

// Store 中启用持久化
export const useUserStore = defineStore('user', () => {
  const token = ref('')

  return { token }
}, {
  persist: {
    key: 'user-store',
    storage: localStorage,
    pick: ['token'],  // ✅ 只持久化必要字段
  },
})
```

### 持久化策略

| 数据类型 | 是否持久化 | 存储方式 |
|---------|-----------|---------|
| Token | ✅ 是 | localStorage（或加密） |
| 用户基本信息 | ✅ 是 | localStorage |
| 权限/角色 | ✅ 是 | localStorage |
| 表单草稿 | ✅ 是 | sessionStorage |
| 表格筛选条件 | ✅ 是 | sessionStorage |
| 大型列表数据 | ❌ 否 | 按需重新请求 |
| 临时 UI 状态 | ❌ 否 | 仅内存 |
| 敏感数据 | ❌ 禁止 | 禁止持久化到本地 |

---

## 6. 最佳实践

```typescript
// ✅ Action 中的错误处理
async function fetchUserList(params: QueryParams) {
  loading.value = true
  try {
    const res = await getUserList(params)
    list.value = res.data.list
    total.value = res.data.total
  } catch (error) {
    ElMessage.error('获取用户列表失败')
    throw error // 重新抛出，让调用者决定如何处理
  } finally {
    loading.value = false
  }
}

// ✅ Reset 功能
function $reset() {
  token.value = ''
  userInfo.value = null
  roles.value = []
}
```

---

## 7. 禁止事项

- ❌ 禁止在 Store 中直接操作 DOM 元素
- ❌ 禁止在 Store State 中存储大量列表数据（分页请求）
- ❌ 禁止在 Getters 中执行异步操作
- ❌ 禁止在组件中直接修改 Store State（必须通过 Action）
- ❌ 禁止循环依赖（Store A 调用 B，B 调用 A）
