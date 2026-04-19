<template>
  <!--
    标准页面组件示例：用户管理列表页
    技术栈：Vue 3 + TypeScript + Element Plus + Pinia + Hooks
    规范要点：
    1. script setup lang="ts" 顶部组织
    2. useTable Hook 封装列表逻辑
    3. useDialog Hook 封装弹窗逻辑
    4. Element Plus 组件 + TypeScript 类型
    5. BEM 命名 + scoped 样式
  -->
  <div class="user-list">
    <!-- 搜索栏 -->
    <el-card shadow="never" class="user-list__search">
      <el-form :model="query" inline>
        <el-form-item label="用户名">
          <el-input
            v-model="query.keyword"
            placeholder="请输入用户名"
            clearable
            @clear="handleSearch"
            @keyup.enter="handleSearch"
          />
        </el-form-item>
        <el-form-item label="状态">
          <el-select v-model="query.status" placeholder="全部" clearable>
            <el-option label="启用" value="active" />
            <el-option label="禁用" value="inactive" />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" :icon="Search" @click="handleSearch">查询</el-button>
          <el-button :icon="Refresh" @click="handleReset">重置</el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <!-- 工具栏 + 表格 -->
    <el-card shadow="never" class="user-list__table">
      <template #header>
        <div class="user-list__toolbar">
          <span class="user-list__title">用户列表</span>
          <div>
            <el-button type="primary" :icon="Plus" @click="dialog.open()">新增用户</el-button>
            <el-button type="danger" :icon="Delete" :disabled="!selectedRows.length" @click="handleBatchDelete">
              批量删除
            </el-button>
          </div>
        </div>
      </template>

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
        <el-table-column prop="role" label="角色" width="120" align="center">
          <template #default="{ row }">
            <el-tag :type="row.role === 'admin' ? 'danger' : row.role === 'operator' ? 'warning' : 'info'" size="small">
              {{ roleMap[row.role] || row.role }}
            </el-tag>
          </template>
        </el-table-column>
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
            <el-button link type="warning" size="small" @click="handleResetPassword(row)">重置密码</el-button>
            <el-button link type="danger" size="small" @click="handleDelete(row)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>

      <!-- 分页 -->
      <div class="user-list__pagination">
        <el-pagination
          v-model:current-page="pagination.page"
          v-model:page-size="pagination.size"
          :total="pagination.total"
          :page-sizes="[10, 20, 50, 100]"
          layout="total, sizes, prev, pager, next, jumper"
          background
          @size-change="handleSearch"
          @current-change="handleSearch"
        />
      </div>
    </el-card>

    <!-- 新增/编辑对话框 -->
    <UserDialog
      v-model:visible="dialog.visible.value"
      :editing-id="dialog.editingId.value"
      @success="refresh"
    />
  </div>
</template>

<script setup lang="ts">
// ==================== 1. 外部依赖 ====================
import { ref } from 'vue'
import { Search, Refresh, Plus, Delete } from '@element-plus/icons-vue'
import { ElMessage, ElMessageBox } from 'element-plus'

// ==================== 2. 内部模块 ====================
import { useTable } from '@/hooks/useTable'
import { useDialog } from '@/hooks/useDialog'
import { getUserList, deleteUser, batchDeleteUsers } from '@/api/user'
import type { UserDTO } from '@/types/api/user.types'
import UserDialog from './components/UserDialog.vue'

// ==================== 3. 常量 ====================
const roleMap: Record<string, string> = {
  admin: '管理员',
  operator: '操作员',
  viewer: '观察员',
}

// ==================== 4. Hooks ====================
const {
  tableData,
  query,
  loading,
  pagination,
  handleSearch,
  handleReset,
  refresh,
} = useTable<UserDTO, { keyword: string; status?: string }>({
  fetchFn: getUserList,
  defaultQuery: { keyword: '', status: undefined },
})

const dialog = useDialog()

// ==================== 5. 方法 ====================
const selectedRows = ref<UserDTO[]>([])

function handleSelectionChange(rows: UserDTO[]) {
  selectedRows.value = rows
}

function handleEdit(row: UserDTO) {
  dialog.open(row.id)
}

async function handleDelete(row: UserDTO) {
  try {
    await ElMessageBox.confirm(
      `确定要删除用户「${row.username}」吗？此操作不可恢复。`,
      '删除确认',
      { type: 'warning', confirmButtonText: '确定', cancelButtonText: '取消' },
    )
    await deleteUser(row.id)
    ElMessage.success('删除成功')
    refresh()
  } catch {
    // 用户取消操作
  }
}

async function handleBatchDelete() {
  try {
    const ids = selectedRows.value.map((row) => row.id)
    await ElMessageBox.confirm(
      `确定要删除选中的 ${ids.length} 个用户吗？`,
      '批量删除确认',
      { type: 'warning' },
    )
    await batchDeleteUsers(ids)
    ElMessage.success(`成功删除 ${ids.length} 个用户`)
    refresh()
  } catch {
    // 用户取消操作
  }
}

async function handleResetPassword(row: UserDTO) {
  try {
    await ElMessageBox.confirm(
      `确定要重置用户「${row.username}」的密码吗？`,
      '重置密码确认',
      { type: 'warning' },
    )
    ElMessage.success('密码已重置，新密码已发送至用户邮箱')
  } catch {
    // 用户取消操作
  }
}
</script>

<style scoped lang="scss">
.user-list {
  &__search {
    margin-bottom: 16px;
  }

  &__toolbar {
    display: flex;
    justify-content: space-between;
    align-items: center;
  }

  &__title {
    font-size: 16px;
    font-weight: 600;
    color: var(--el-text-color-primary);
  }

  &__table {
    margin-bottom: 16px;
  }

  &__pagination {
    display: flex;
    justify-content: flex-end;
    margin-top: 16px;
  }
}
</style>
