# TypeScript 规范

> Vue 3 项目中 TypeScript 的使用规范。

---

## 1. 严格模式配置

`tsconfig.json` **必须**包含以下配置：

```jsonc
{
  "compilerOptions": {
    "strict": true,
    "noImplicitAny": true,
    "strictNullChecks": true,
    "strictFunctionTypes": true,
    "noUncheckedIndexedAccess": true,
    "noUnusedLocals": true,
    "noUnusedParameters": true,
    "noFallthroughCasesInSwitch": true,
    "forceConsistentCasingInFileNames": true,
    "target": "ES2020",
    "module": "ESNext",
    "moduleResolution": "bundler",
    "jsx": "preserve",
    "paths": {
      "@/*": ["src/*"]
    }
  },
  "include": ["src/**/*.ts", "src/**/*.d.ts", "src/**/*.vue", "env.d.ts"],
  "exclude": ["node_modules", "dist"]
}
```

---

## 2. 类型定义组织

| 场景 | 文件位置 | 命名示例 |
|------|---------|---------|
| API 请求/响应 | `src/types/api/` | `user.types.ts`、`order.types.ts` |
| 通用类型 | `src/types/common/` | `common.types.ts`、`pagination.types.ts` |
| 业务实体 | `src/types/models/` | `device.types.ts`、`alarm.types.ts` |
| 组件 Props | 组件同目录或 `src/types/components/` | `TableProps.types.ts` |

### Interface vs Type 选择规则

```typescript
// ✅ 使用 Interface：需要声明合并、定义类的契约
interface User {
  id: number
  name: string
}

// ✅ 使用 Type：联合类型、交叉类型、映射类型
type Status = 'active' | 'inactive' | 'pending'
type ApiResponse<T> = { code: number; data: T; message: string }
type PartialUser = Partial<User>

// ✅ 使用 Type：工具类型组合
type UserListItem = Pick<User, 'id' | 'name'> & { status: Status }
```

---

## 3. 禁止 any

```typescript
// ❌ 禁止
function processData(data: any) { ... }

// ✅ 使用 unknown + 类型守卫
function processData(data: unknown) {
  if (typeof data === 'string') {
    return data.toUpperCase()
  }
  if (Array.isArray(data)) {
    return data.map(String)
  }
  throw new TypeError('Unsupported data type')
}

// ✅ 使用泛型
function processResponse<T>(response: ApiResponse<T>): T {
  return response.data
}
```

---

## 4. 泛型使用规范

```typescript
// ✅ 有意义的泛型参数名
interface PaginatedResponse<TData> {
  list: TData[]
  total: number
  page: number
  size: number
}

// ✅ 泛型约束
function getProperty<TObj, TKey extends keyof TObj>(obj: TObj, key: TKey): TObj[TKey] {
  return obj[key]
}

// ❌ 避免过于宽泛的泛型
function identity<T>(value: T): T { return value } // 如无必要
```

---

## 5. Vue 组件类型定义

```vue
<script setup lang="ts">
// Props 类型：使用 interface 定义
interface UserFormProps {
  userId?: number
  mode: 'create' | 'edit' | 'view'
  defaultValues?: Partial<UserFormData>
}

const props = withDefaults(defineProps<UserFormProps>(), {
  mode: 'create',
})

// Emits 类型：使用类型字面量
const emit = defineEmits<{
  (e: 'submit', data: UserFormData): void
  (e: 'cancel'): void
  (e: 'update:modelValue', value: string): void
}>()

// Ref 类型：显式标注复杂类型
const formData = ref<UserFormData>({
  username: '',
  email: '',
  role: 'user',
})

// Computed 返回类型自动推导，无需显式标注
const isValid = computed(() => formData.value.username.length >= 3)
</script>
```

---

## 6. API 类型定义模板

```typescript
// src/types/api/user.types.ts

/** 用户基本信息 */
export interface UserDTO {
  id: number
  username: string
  email: string
  role: UserRole
  status: UserStatus
  createdAt: string
  updatedAt: string
}

/** 创建用户请求 */
export interface CreateUserRequest {
  username: string
  email: string
  password: string
  role: UserRole
}

/** 更新用户请求 */
export interface UpdateUserRequest {
  email?: string
  role?: UserRole
  status?: UserStatus
}

/** 用户列表查询参数 */
export interface UserQueryParams {
  page: number
  size: number
  keyword?: string
  status?: UserStatus
  role?: UserRole
  sortBy?: string
  sortOrder?: 'asc' | 'desc'
}

/** 统一 API 响应 */
export interface ApiResponse<T = unknown> {
  code: number
  data: T
  message: string
  timestamp: number
}

/** 分页响应 */
export interface PaginatedResponse<T> {
  list: T[]
  total: number
  page: number
  size: number
  totalPages: number
}

/** 枚举 */
export type UserRole = 'admin' | 'operator' | 'viewer'
export type UserStatus = 'active' | 'inactive' | 'locked'
```
