<template>
  <!--
    标准对话框组件示例：用户新增/编辑弹窗
    规范要点：
    1. v-model:visible 双向绑定
    2. editingId 区分新增/编辑模式
    3. destroy-on-close 每次打开重新创建
    4. 表单校验 + 提交
    5. emit success 通知父组件刷新
  -->
  <el-dialog
    :model-value="visible"
    :title="editingId ? '编辑用户' : '新增用户'"
    width="600px"
    :close-on-click-modal="false"
    :destroy-on-close="true"
    @update:model-value="$emit('update:visible', $event)"
    @closed="handleClosed"
  >
    <el-form
      ref="formRef"
      :model="formData"
      :rules="formRules"
      :label-width="100"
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

      <el-form-item label="邮箱" prop="email">
        <el-input
          v-model="formData.email"
          placeholder="请输入邮箱地址"
          maxlength="64"
          show-word-limit
          clearable
        />
      </el-form-item>

      <el-form-item v-if="!editingId" label="密码" prop="password">
        <el-input
          v-model="formData.password"
          type="password"
          placeholder="请输入密码"
          maxlength="32"
          show-password
        />
      </el-form-item>

      <el-form-item label="角色" prop="role">
        <el-select v-model="formData.role" placeholder="请选择角色" style="width: 100%">
          <el-option label="管理员" value="admin" />
          <el-option label="操作员" value="operator" />
          <el-option label="观察员" value="viewer" />
        </el-select>
      </el-form-item>

      <el-form-item label="状态" prop="status">
        <el-radio-group v-model="formData.status">
          <el-radio value="active">启用</el-radio>
          <el-radio value="inactive">禁用</el-radio>
        </el-radio-group>
      </el-form-item>
    </el-form>

    <template #footer>
      <el-button @click="$emit('update:visible', false)">取消</el-button>
      <el-button type="primary" :loading="submitLoading" @click="handleSubmit">确定</el-button>
    </template>
  </el-dialog>
</template>

<script setup lang="ts">
// ==================== 1. 外部依赖 ====================
import { ref, reactive, watch } from 'vue'
import type { FormInstance, FormRules } from 'element-plus'
import { ElMessage } from 'element-plus'

// ==================== 2. 内部模块 ====================
import { createUser, updateUser, getUserDetail } from '@/api/user'
import type { CreateUserRequest, UpdateUserRequest } from '@/types/api/user.types'

// ==================== 3. Props & Emits ====================
interface Props {
  visible: boolean
  editingId?: number | null
}

const props = withDefaults(defineProps<Props>(), {
  editingId: null,
})

const emit = defineEmits<{
  (e: 'update:visible', value: boolean): void
  (e: 'success'): void
}>()

// ==================== 4. 类型定义 ====================
interface UserFormData {
  username: string
  email: string
  password: string
  role: string
  status: string
}

// ==================== 5. 响应式状态 ====================
const formRef = ref<FormInstance>()
const submitLoading = ref(false)

const formData = reactive<UserFormData>({
  username: '',
  email: '',
  password: '',
  role: 'viewer',
  status: 'active',
})

// ==================== 6. 表单校验规则 ====================
const formRules = reactive<FormRules<UserFormData>>({
  username: [
    { required: true, message: '请输入用户名', trigger: 'blur' },
    { min: 3, max: 32, message: '用户名长度为 3 到 32 个字符', trigger: 'blur' },
    { pattern: /^[a-zA-Z0-9_]+$/, message: '仅支持字母、数字和下划线', trigger: 'blur' },
  ],
  email: [
    { required: true, message: '请输入邮箱地址', trigger: 'blur' },
    { type: 'email', message: '请输入正确的邮箱格式', trigger: 'blur' },
  ],
  password: [
    { required: true, message: '请输入密码', trigger: 'blur' },
    { min: 8, max: 32, message: '密码长度为 8 到 32 个字符', trigger: 'blur' },
    { pattern: /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/, message: '密码需包含大小写字母和数字', trigger: 'blur' },
  ],
  role: [
    { required: true, message: '请选择角色', trigger: 'change' },
  ],
})

// ==================== 7. Watch ====================
watch(
  () => props.visible,
  async (isVisible) => {
    if (isVisible && props.editingId) {
      await fetchUserDetail(props.editingId)
    }
  },
)

// ==================== 8. 方法 ====================
async function fetchUserDetail(id: number) {
  try {
    const res = await getUserDetail(id)
    Object.assign(formData, {
      username: res.data.username,
      email: res.data.email,
      password: '',
      role: res.data.role,
      status: res.data.status,
    })
  } catch {
    ElMessage.error('获取用户信息失败')
  }
}

async function handleSubmit() {
  if (!formRef.value) return

  await formRef.value.validate(async (valid) => {
    if (!valid) return

    submitLoading.value = true
    try {
      if (props.editingId) {
        const params: UpdateUserRequest = {
          email: formData.email,
          role: formData.role as CreateUserRequest['role'],
          status: formData.status as CreateUserRequest['status'],
        }
        await updateUser(props.editingId, params)
        ElMessage.success('用户更新成功')
      } else {
        const params: CreateUserRequest = {
          username: formData.username,
          email: formData.email,
          password: formData.password,
          role: formData.role as CreateUserRequest['role'],
          status: formData.status as CreateUserRequest['status'],
        }
        await createUser(params)
        ElMessage.success('用户创建成功')
      }

      emit('update:visible', false)
      emit('success')
    } catch {
      ElMessage.error(props.editingId ? '更新失败' : '创建失败')
    } finally {
      submitLoading.value = false
    }
  })
}

function handleClosed() {
  formRef.value?.resetFields()
}
</script>
