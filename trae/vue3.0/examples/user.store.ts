// ============================================================================
// 示例：用户 Store（Pinia 组合式写法）
// 文件路径：src/stores/modules/user.ts
// 规范要点：
//   1. 使用 defineStore + Setup 函数（组合式）
//   2. State 用 ref，Getters 用 computed，Actions 用普通函数
//   3. 类型完整定义
//   4. 错误处理完善
//   5. 合理的持久化策略
// ============================================================================

import { ref, computed } from 'vue'
import { defineStore } from 'pinia'
import { login, logout, getUserInfo, refreshToken } from '@/api/auth'
import type { UserDTO, LoginParams, TokenResponse } from '@/types/api/user.types'
import router from '@/router'

export const useUserStore = defineStore(
  'user',
  () => {
    // ==================== State ====================
    const token = ref<string>(localStorage.getItem('access_token') || '')
    const refreshTokenStr = ref<string>(localStorage.getItem('refresh_token') || '')
    const userInfo = ref<UserDTO | null>(null)
    const roles = ref<string[]>([])
    const permissions = ref<string[]>([])

    // ==================== Getters ====================
    const isAuthenticated = computed(() => !!token.value)
    const username = computed(() => userInfo.value?.username ?? '')
    const avatar = computed(() => userInfo.value?.avatar ?? '')
    const isAdmin = computed(() => roles.value.includes('admin'))

    // ==================== Actions ====================

    /** 登录 */
    async function loginAction(params: LoginParams): Promise<void> {
      const res = await login(params)
      const data: TokenResponse = res.data

      token.value = data.accessToken
      refreshTokenStr.value = data.refreshToken

      localStorage.setItem('access_token', data.accessToken)
      localStorage.setItem('refresh_token', data.refreshToken)
    }

    /** 获取用户信息 */
    async function getUserInfoAction(): Promise<void> {
      const res = await getUserInfo()
      userInfo.value = res.data
      roles.value = res.data.roles
      permissions.value = res.data.permissions
    }

    /** 刷新 Token */
    async function refreshTokenAction(): Promise<boolean> {
      try {
        const res = await refreshToken(refreshTokenStr.value)
        token.value = res.data.accessToken
        localStorage.setItem('access_token', res.data.accessToken)
        return true
      } catch {
        resetState()
        return false
      }
    }

    /** 退出登录 */
    async function logoutAction(): Promise<void> {
      try {
        await logout()
      } finally {
        resetState()
        router.push('/login')
      }
    }

    /** 重置状态 */
    function resetState(): void {
      token.value = ''
      refreshTokenStr.value = ''
      userInfo.value = null
      roles.value = []
      permissions.value = []
      localStorage.removeItem('access_token')
      localStorage.removeItem('refresh_token')
    }

    // ==================== Return ====================
    return {
      // State
      token,
      refreshTokenStr,
      userInfo,
      roles,
      permissions,
      // Getters
      isAuthenticated,
      username,
      avatar,
      isAdmin,
      // Actions
      loginAction,
      getUserInfoAction,
      refreshTokenAction,
      logoutAction,
      resetState,
    }
  },
  {
    persist: {
      key: 'user-store',
      storage: localStorage,
      pick: ['token', 'refreshTokenStr', 'roles'],
    },
  },
)
