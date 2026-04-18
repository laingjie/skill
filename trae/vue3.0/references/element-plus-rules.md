# Element Plus 使用规范

> Element Plus 在 Vue 3 + TypeScript 项目中的使用规范。

---

## 1. 安装与按需引入

### 1.1 安装

```bash
pnpm add element-plus
pnpm add -D unplugin-vue-components unplugin-auto-import
```

### 1.2 Vite 配置（自动导入，无需手动 import）

```typescript
// vite.config.ts
import AutoImport from 'unplugin-auto-import/vite'
import Components from 'unplugin-vue-components/vite'
import { ElementPlusResolver } from 'unplugin-vue-components/resolvers'

export default defineConfig({
  plugins: [
    Vue(),
    AutoImport({
      resolvers: [ElementPlusResolver()],
      imports: ['vue', 'vue-router', 'pinia'],
      dts: 'src/auto-imports.d.ts',
    }),
    Components({
      resolvers: [ElementPlusResolver()],
      dts: 'src/components.d.ts',
    }),
  ],
})
```

### 1.3 样式按需引入

```typescript
// Element Plus 主题定制（可选）
// vite.config.ts
Components({
  resolvers: [
    ElementPlusResolver({
      importStyle: 'sass', // 使用 SCSS 主题定制
    }),
  ],
})
```

---

## 2. 全局配置

```typescript
// src/plugins/element-plus.ts
import type { App } from 'vue'
import zhCn from 'element-plus/es/locale/lang/zh-cn'
import 'element-plus/theme-chalk/dark/css-vars.css'

export function setupElementPlus(app: App) {
  app.use(ElementPlus, {
    locale: zhCn,
    size: 'default',        // 全局组件尺寸
    zIndex: 3000,           // 全局弹窗层级起点
  })
}
```

---

## 3. 主题定制

### 3.1 CSS Variables 覆盖

```scss
// src/styles/element-variables.scss
:root {
  // 主色
  --el-color-primary: #2E75B6;
  --el-color-primary-light-3: #5A9BD5;
  --el-color-primary-light-5: #8FBCE3;
  --el-color-primary-light-7: #C4D9F0;
  --el-color-primary-light-9: #E9F0F7;
  --el-color-primary-dark-2: #245D91;

  // 文字
  --el-text-color-primary: #333333;
  --el-text-color-regular: #666666;
  --el-text-color-secondary: #999999;

  // 边框
  --el-border-color: #DCDFE6;
  --el-border-color-light: #E4E7ED;

  // 尺寸
  --el-font-size-base: 14px;
}
```

### 3.2 Vite 注入全局样式

```typescript
// vite.config.ts
export default defineConfig({
  css: {
    preprocessorOptions: {
      scss: {
        additionalData: `@use "@/styles/element-variables.scss" as *;`,
      },
    },
  },
})
```

---

## 4. 组件使用规范

### 4.1 表单（Form）

```vue
<template>
  <el-form
    ref="formRef"
    :model="formData"
    :rules="formRules"
    :label-width="120"
    label-position="right"
    status-icon
  >
    <el-form-item label="用户名" prop="username">
      <el-input
        v-model="formData.username"
        placeholder="请输入用户名"
        maxlength="32"
        show-word-limit
        clearable
      />
    </el-form-item>

    <el-form-item label="角色" prop="role">
      <el-select v-model="formData.role" placeholder="请选择角色" style="width: 100%">
        <el-option
          v-for="item in roleOptions"
          :key="item.value"
          :label="item.label"
          :value="item.value"
        />
      </el-select>
    </el-form-item>

    <el-form-item label="状态" prop="status">
      <el-switch v-model="formData.status" active-text="启用" inactive-text="禁用" />
    </el-form-item>
  </el-form>
</template>

<script setup lang="ts">
import type { FormInstance, FormRules } from 'element-plus'

const formRef = ref<FormInstance>()

// ✅ 表单类型用 interface 定义
interface UserFormData {
  username: string
  role: string
  status: boolean
}

const formData = reactive<UserFormData>({
  username: '',
  role: '',
  status: true,
})

// ✅ 校验规则独立定义，使用类型
const formRules = reactive<FormRules<UserFormData>>({
  username: [
    { required: true, message: '请输入用户名', trigger: 'blur' },
    { min: 3, max: 32, message: '长度在 3 到 32 个字符', trigger: 'blur' },
  ],
  role: [
    { required: true, message: '请选择角色', trigger: 'change' },
  ],
})

// ✅ 表单提交
async function handleSubmit() {
  if (!formRef.value) return
  await formRef.value.validate(async (valid) => {
    if (valid) {
      await createUser(formData)
      ElMessage.success('创建成功')
    }
  })
}

// ✅ 表单重置
function handleReset() {
  formRef.value?.resetFields()
}
</script>
```

### 4.2 表格（Table）

```vue
<template>
  <div class="table-wrapper">
    <!-- ✅ 搜索栏独立组件或区域 -->
    <div class="search-bar">
      <el-input v-model="queryParams.keyword" placeholder="搜索" clearable @clear="handleSearch" @keyup.enter="handleSearch" />
      <el-button type="primary" @click="handleSearch">查询</el-button>
      <el-button @click="handleReset">重置</el-button>
    </div>

    <!-- ✅ 表格 -->
    <el-table
      v-loading="loading"
      :data="tableData"
      border
      stripe
      highlight-current-row
      @selection-change="handleSelectionChange"
    >
      <el-table-column type="selection" width="50" align="center" />
      <el-table-column prop="id" label="ID" width="80" align="center" />
      <el-table-column prop="username" label="用户名" min-width="120" show-overflow-tooltip />
      <el-table-column prop="email" label="邮箱" min-width="180" show-overflow-tooltip />
      <el-table-column prop="status" label="状态" width="100" align="center">
        <template #default="{ row }">
          <el-tag :type="row.status === 'active' ? 'success' : 'danger'" size="small">
            {{ row.status === 'active' ? '启用' : '禁用' }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column prop="createdAt" label="创建时间" width="180" align="center" />
      <el-table-column label="操作" width="200" align="center" fixed="right">
        <template #default="{ row }">
          <el-button link type="primary" size="small" @click="handleEdit(row)">编辑</el-button>
          <el-button link type="danger" size="small" @click="handleDelete(row)">删除</el-button>
        </template>
      </el-table-column>
    </el-table>

    <!-- ✅ 分页 -->
    <div class="pagination-wrapper">
      <el-pagination
        v-model:current-page="queryParams.page"
        v-model:page-size="queryParams.size"
        :total="total"
        :page-sizes="[10, 20, 50, 100]"
        layout="total, sizes, prev, pager, next, jumper"
        background
        @size-change="handleSearch"
        @current-change="handleSearch"
      />
    </div>
  </div>
</template>
```

### 4.3 对话框（Dialog）

```vue
<template>
  <el-dialog
    v-model="visible"
    :title="dialogTitle"
    :width="600"
    :close-on-click-modal="false"
    :close-on-press-escape="true"
    :destroy-on-close="true"
    @close="handleClose"
  >
    <UserForm
      v-if="visible"
      ref="formRef"
      :user-id="editingId"
      :mode="editingId ? 'edit' : 'create'"
    />
    <template #footer>
      <el-button @click="visible = false">取消</el-button>
      <el-button type="primary" :loading="submitLoading" @click="handleConfirm">
        确定
      </el-button>
    </template>
  </el-dialog>
</template>
```

### 4.4 消息提示

```typescript
// ✅ 成功提示
ElMessage.success('操作成功')

// ✅ 错误提示
ElMessage.error('操作失败，请重试')

// ✅ 警告提示
ElMessage.warning('请注意数据安全')

// ✅ 确认弹窗（异步）
async function handleDelete(row: UserDTO) {
  try {
    await ElMessageBox.confirm(
      `确定要删除用户 "${row.username}" 吗？`,
      '删除确认',
      { type: 'warning', confirmButtonText: '确定', cancelButtonText: '取消' },
    )
    await deleteUser(row.id)
    ElMessage.success('删除成功')
    fetchUserList()
  } catch {
    // 用户取消
  }
}

// ✅ 通知
ElNotification({
  title: '系统通知',
  message: '您有新的待办事项',
  type: 'info',
  duration: 5000,
})
```

---

## 5. 禁止事项

- ❌ 禁止全局全量引入 `import ElementPlus from 'element-plus'`（必须按需）
- ❌ 禁止在模板中硬编码中英文混合文案，使用 i18n 或常量
- ❌ 禁止覆盖 Element Plus 组件内部样式（使用 CSS Variables 定制）
- ❌ 禁止在 `el-table-column` 中写复杂业务逻辑，提取为 slot 组件
- ❌ 禁止在表单中直接调用 API，通过 emit 通知父组件处理
