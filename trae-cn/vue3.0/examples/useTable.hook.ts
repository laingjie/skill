// ============================================================================
// 示例：useTable Hook
// 文件路径：src/hooks/useTable.ts
// 规范要点：
//   1. 泛型定义完整
//   2. 组合多个底层 Hook（useAsync + usePagination）
//   3. 提供搜索/重置/刷新方法
//   4. 搜索时自动重置页码
// ============================================================================

import { ref, reactive } from 'vue'
import type { Ref } from 'vue'

/** 分页状态 */
interface PaginationState {
  page: number
  size: number
  total: number
}

/** 分页请求参数 */
type PaginatedQuery<Q> = Q & { page: number; size: number }

/** 分页响应数据 */
interface PaginatedResult<T> {
  list: T[]
  total: number
}

/** useTable 配置选项 */
interface UseTableOptions<T, Q extends Record<string, unknown>> {
  /** 数据请求函数 */
  fetchFn: (params: PaginatedQuery<Q>) => Promise<PaginatedResult<T>>
  /** 默认查询条件 */
  defaultQuery: Q
  /** 默认每页条数 */
  defaultPageSize?: number
  /** 是否立即加载 */
  immediate?: boolean
}

/** useTable 返回值 */
interface UseTableReturn<T, Q extends Record<string, unknown>> {
  /** 表格数据 */
  tableData: Ref<T[]>
  /** 查询条件（含分页） */
  query: PaginatedQuery<Q>
  /** 加载状态 */
  loading: Ref<boolean>
  /** 分页状态 */
  pagination: PaginationState
  /** 搜索（重置到第一页） */
  handleSearch: () => Promise<void>
  /** 重置查询条件 + 分页 */
  handleReset: () => void
  /** 刷新当前页 */
  refresh: () => Promise<void>
}

/**
 * 通用表格 Hook
 *
 * @example
 * ```ts
 * const { tableData, query, loading, handleSearch, handleReset, refresh } = useTable({
 *   fetchFn: getUserList,
 *   defaultQuery: { keyword: '', status: undefined },
 * })
 * ```
 */
export function useTable<T, Q extends Record<string, unknown>>(
  options: UseTableOptions<T, Q>,
): UseTableReturn<T, Q> {
  const { fetchFn, defaultQuery, defaultPageSize = 10, immediate = true } = options

  // ==================== State ====================
  const tableData = ref<T[]>([]) as Ref<T[]>
  const loading = ref(false)

  const pagination = reactive<PaginationState>({
    page: 1,
    size: defaultPageSize,
    total: 0,
  })

  // 合并查询条件和分页参数
  const query = reactive<PaginatedQuery<Q>>({
    ...defaultQuery,
    page: 1,
    size: defaultPageSize,
  })

  // ==================== Methods ====================

  /** 内部数据加载方法 */
  async function loadData(): Promise<void> {
    loading.value = true
    try {
      // 同步分页参数到 query
      query.page = pagination.page
      query.size = pagination.size

      const res = await fetchFn({ ...query })
      tableData.value = res.list
      pagination.total = res.total
    } catch (error) {
      console.error('[useTable] loadData error:', error)
      throw error
    } finally {
      loading.value = false
    }
  }

  /** 搜索：重置到第一页并重新加载 */
  async function handleSearch(): Promise<void> {
    pagination.page = 1
    await loadData()
  }

  /** 重置：恢复默认查询条件 + 重置分页 */
  function handleReset(): void {
    // 保留分页参数，重置业务查询条件
    const { page, size, ...defaultBusinessQuery } = {
      ...defaultQuery,
      page: 1,
      size: defaultPageSize,
    }
    Object.assign(query, defaultBusinessQuery, { page: 1, size: defaultPageSize })
    pagination.page = 1
    pagination.size = defaultPageSize
    pagination.total = 0
    loadData()
  }

  /** 刷新当前页 */
  async function refresh(): Promise<void> {
    await loadData()
  }

  // ==================== Init ====================
  if (immediate) {
    loadData()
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
