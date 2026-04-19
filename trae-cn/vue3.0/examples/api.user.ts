// ============================================================================
// 示例：用户 API 模块
// 文件路径：src/api/user.ts
// 规范要点：
//   1. 使用统一 Axios 实例（来自 @/utils/request）
//   2. 类型定义与 API 方法分离
//   3. 方法命名：getXxx / createXxx / updateXxx / deleteXxx
//   4. 泛型 ApiResponse 统一返回
// ============================================================================

import request from '@/utils/request'
import type {
  UserDTO,
  CreateUserRequest,
  UpdateUserRequest,
  UserQueryParams,
} from '@/types/api/user.types'
import type { ApiResponse, PaginatedResponse } from '@/types/api/common.types'

/** 获取用户列表 */
export function getUserList(params: UserQueryParams): Promise<ApiResponse<PaginatedResponse<UserDTO>>> {
  return request.get('/users', { params })
}

/** 获取用户详情 */
export function getUserDetail(id: number): Promise<ApiResponse<UserDTO>> {
  return request.get(`/users/${id}`)
}

/** 创建用户 */
export function createUser(data: CreateUserRequest): Promise<ApiResponse<UserDTO>> {
  return request.post('/users', data)
}

/** 更新用户 */
export function updateUser(id: number, data: UpdateUserRequest): Promise<ApiResponse<UserDTO>> {
  return request.put(`/users/${id}`, data)
}

/** 删除用户 */
export function deleteUser(id: number): Promise<ApiResponse<void>> {
  return request.delete(`/users/${id}`)
}

/** 批量删除用户 */
export function batchDeleteUsers(ids: number[]): Promise<ApiResponse<void>> {
  return request.post('/users/batch-delete', { ids })
}

/** 导出用户列表 */
export function exportUsers(params: UserQueryParams): Promise<Blob> {
  return request.get('/users/export', {
    params,
    responseType: 'blob',
  })
}
