# 项目结构规范

> Vue 3 + TypeScript + Element Plus + Pinia 项目的标准化目录结构。

---

## 1. 标准项目目录结构

```
project-root/
├── .vscode/                          # VS Code 配置
│   ├── settings.json                 # 编辑器配置（格式化、ESLint）
│   └── extensions.json               # 推荐扩展
├── public/                           # 静态资源（不经过构建）
│   ├── favicon.ico
│   └── index.html                    # HTML 入口（Vite 使用根目录 index.html）
├── src/
│   ├── api/                          # API 接口层
│   │   ├── index.ts                  # Axios 实例 & 拦截器
│   │   ├── auth.ts                   # 认证相关 API
│   │   ├── user.ts                   # 用户管理 API
│   │   └── device.ts                 # 设备管理 API
│   │
│   ├── assets/                       # 静态资源（经过构建处理）
│   │   ├── images/                   # 图片
│   │   ├── icons/                    # SVG 图标
│   │   ├── fonts/                    # 字体文件
│   │   └── styles/                   # 全局样式
│   │       ├── index.scss            # 样式入口
│   │       ├── variables.scss        # SCSS 变量
│   │       ├── mixins.scss           # SCSS 混入
│   │       ├── reset.scss            # 样式重置
│   │       └── element-variables.scss # Element Plus 主题变量
│   │
│   ├── components/                   # 公共组件
│   │   ├── base/                     # 基础组件（与业务无关）
│   │   │   ├── BaseButton.vue
│   │   │   ├── BaseTable.vue
│   │   │   ├── BaseDialog.vue
│   │   │   ├── BaseSearchBar.vue
│   │   │   └── BasePagination.vue
│   │   └── business/                 # 业务组件（跨页面复用）
│   │       ├── UserSelect.vue
│   │       ├── DeviceStatusBadge.vue
│   │       ├── AlarmLevelTag.vue
│   │       └── TimeRangePicker.vue
│   │
│   ├── composables/                  # 通用组合式函数（与业务无关）
│   │   ├── useAsync.ts
│   │   ├── useDebounce.ts
│   │   ├── useThrottle.ts
│   │   ├── useEventListener.ts
│   │   └── useClipboard.ts
│   │
│   ├── constants/                    # 常量定义
│   │   ├── index.ts
│   │   ├── enum.ts                   # 枚举常量
│   │   ├── dict.ts                   # 字典数据
│   │   └── regExp.ts                 # 正则表达式
│   │
│   ├── directives/                   # 自定义指令
│   │   ├── index.ts
│   │   ├── vPermission.ts            # 权限指令
│   │   ├── vLoading.ts               # 加载指令
│   │   └── vDebounce.ts              # 防抖指令
│   │
│   ├── hooks/                        # 业务组合式函数（Hooks）
│   │   ├── index.ts
│   │   ├── useTable.ts               # 表格 Hook
│   │   ├── usePagination.ts          # 分页 Hook
│   │   ├── useDialog.ts              # 对话框 Hook
│   │   ├── useForm.ts                # 表单 Hook
│   │   └── usePermission.ts          # 权限 Hook
│   │
│   ├── layouts/                      # 页面布局组件
│   │   ├── MainLayout.vue            # 主布局（Header + Sidebar + Content）
│   │   ├── AuthLayout.vue            # 认证布局（登录页）
│   │   ├── BlankLayout.vue           # 空白布局
│   │   └── components/
│   │       ├── AppHeader.vue
│   │       ├── AppSidebar.vue
│   │       ├── AppBreadcrumb.vue
│   │       └── AppFooter.vue
│   │
│   ├── pages/                        # 页面组件
│   │   ├── dashboard/
│   │   │   └── index.vue
│   │   ├── user/
│   │   │   ├── UserList.vue
│   │   │   ├── UserDetail.vue
│   │   │   └── components/
│   │   │       ├── UserForm.vue
│   │   │       └── UserSearch.vue
│   │   ├── device/
│   │   │   ├── DeviceList.vue
│   │   │   └── DeviceDetail.vue
│   │   ├── login/
│   │   │   └── index.vue
│   │   └── error/
│   │       ├── 404.vue
│   │       └── 403.vue
│   │
│   ├── plugins/                      # 插件
│   │   ├── element-plus.ts           # Element Plus 配置
│   │   ├── i18n.ts                   # 国际化配置
│   │   └── icons.ts                  # 图标注册
│   │
│   ├── router/                       # 路由
│   │   ├── index.ts                  # 路由实例 & 守卫
│   │   ├── routes.ts                 # 静态路由表
│   │   └── dynamicRoutes.ts          # 动态路由（权限相关）
│   │
│   ├── stores/                       # Pinia 状态管理
│   │   ├── index.ts                  # Pinia 实例
│   │   └── modules/
│   │       ├── user.ts               # 用户 Store
│   │       ├── permission.ts         # 权限 Store
│   │       ├── app.ts                # 应用 Store
│   │       └── tabs.ts               # 标签页 Store
│   │
│   ├── types/                        # TypeScript 类型定义
│   │   ├── api/                      # API 类型
│   │   │   ├── user.types.ts
│   │   │   ├── device.types.ts
│   │   │   └── common.types.ts       # 通用 ApiResponse、分页等
│   │   ├── models/                   # 业务实体类型
│   │   │   ├── device.ts
│   │   │   └── alarm.ts
│   │   ├── components/               # 组件 Props 类型
│   │   │   └── table.types.ts
│   │   ├── global.d.ts               # 全局类型声明
│   │   └── env.d.ts                  # 环境变量类型声明
│   │
│   ├── utils/                        # 工具函数
│   │   ├── request.ts                # Axios 封装
│   │   ├── auth.ts                   # Token 管理
│   │   ├── storage.ts                # 本地存储封装
│   │   ├── format.ts                 # 格式化函数
│   │   ├── validate.ts               # 校验函数
│   │   └── download.ts               # 文件下载
│   │
│   ├── App.vue                       # 根组件
│   └── main.ts                       # 应用入口
│
├── .env                              # 基础环境变量
├── .env.development                  # 开发环境
├── .env.staging                      # 预发布环境
├── .env.production                   # 生产环境
├── .eslintrc.cjs                     # ESLint 配置
├── .prettierrc                       # Prettier 配置
├── .stylelintrc.cjs                  # Stylelint 配置
├── index.html                        # Vite HTML 入口
├── package.json
├── pnpm-lock.yaml
├── tsconfig.json
├── tsconfig.node.json
└── vite.config.ts                    # Vite 配置
```

---

## 2. hooks vs composables 区分

| 目录 | 用途 | 示例 |
|------|------|------|
| `src/hooks/` | **业务相关**的组合式函数，依赖 API、Store、路由 | `useTable`、`useDialog`、`usePermission` |
| `src/composables/` | **通用/纯逻辑**的组合式函数，无业务依赖 | `useDebounce`、`useAsync`、`useEventListener` |

---

## 3. 文件命名规范

| 文件类型 | 命名风格 | 示例 |
|---------|---------|------|
| Vue 组件 | PascalCase | `UserList.vue`、`BaseButton.vue` |
| TypeScript 文件 | camelCase | `formatDate.ts`、`useTable.ts` |
| 类型定义 | camelCase + `.types.ts` 后缀 | `user.types.ts`、`common.types.ts` |
| 样式文件 | kebab-case | `element-variables.scss`、`button-theme.scss` |
| 测试文件 | 源文件名 + `.spec.ts` | `useTable.spec.ts` |
| 环境配置 | `.env.{mode}` | `.env.development` |

---

## 4. 路径别名配置

```typescript
// tsconfig.json
{
  "compilerOptions": {
    "paths": {
      "@/*": ["src/*"],
      "@api/*": ["src/api/*"],
      "@components/*": ["src/components/*"],
      "@hooks/*": ["src/hooks/*"],
      "@stores/*": ["src/stores/*"],
      "@types/*": ["src/types/*"],
      "@utils/*": ["src/utils/*"],
      "@pages/*": ["src/pages/*"],
      "@layouts/*": ["src/layouts/*"],
      "@assets/*": ["src/assets/*"]
    }
  }
}

// vite.config.ts
import { resolve } from 'path'

export default defineConfig({
  resolve: {
    alias: {
      '@': resolve(__dirname, 'src'),
      '@api': resolve(__dirname, 'src/api'),
      '@components': resolve(__dirname, 'src/components'),
      '@hooks': resolve(__dirname, 'src/hooks'),
      '@stores': resolve(__dirname, 'src/stores'),
      '@types': resolve(__dirname, 'src/types'),
      '@utils': resolve(__dirname, 'src/utils'),
      '@pages': resolve(__dirname, 'src/pages'),
      '@layouts': resolve(__dirname, 'src/layouts'),
      '@assets': resolve(__dirname, 'src/assets'),
    },
  },
})
```

---

## 5. 环境变量规范

```typescript
// env.d.ts — 环境变量类型声明
/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_APP_TITLE: string
  readonly VITE_API_BASE_URL: string
  readonly VITE_API_TIMEOUT: string
  readonly VITE_APP_ENV: 'development' | 'staging' | 'production'
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
```

```bash
# .env.development
VITE_APP_TITLE=管理系统 Dev
VITE_API_BASE_URL=http://localhost:8080/api
VITE_API_TIMEOUT=30000
VITE_APP_ENV=development
```
