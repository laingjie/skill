# 代码质量规范

> ESLint、Prettier、Stylelint、Git Hook 代码质量保障体系。

---

## 1. 代码质量体系架构

```
编码 → 本地检查 → 提交检查 → CI 检查 → 代码审查 → 合并
 │       │            │            │           │          │
 │    ESLint       husky +     SonarQube    审查清单    合并
 │    Prettier     lint-staged  覆盖率报告  人工审查
 │    Stylelint
```

---

## 2. Git Commit 规范

### 2.1 Conventional Commits

```
<type>(<scope>): <subject>

<body>

<footer>
```

**type 类型：**

| 类型 | 说明 | 示例 |
|------|------|------|
| `feat` | 新功能 | `feat(user): 添加用户导出功能` |
| `fix` | 修复 Bug | `fix(table): 修复分页跳转后数据未刷新` |
| `docs` | 文档变更 | `docs(api): 更新接口文档` |
| `style` | 代码格式（不影响逻辑） | `style(login): 统一缩进格式` |
| `refactor` | 重构 | `refactor(hooks): 抽取 useTable 组合函数` |
| `perf` | 性能优化 | `perf(list): 使用虚拟滚动优化长列表` |
| `test` | 测试相关 | `test(user): 补充用户 Store 单元测试` |
| `chore` | 构建/工具链 | `chore(deps): 升级 Vue 到 3.4` |
| `ci` | CI/CD | `ci(github): 添加 E2E 测试步骤` |

### 2.2 提交信息示例

```
feat(device): 添加设备实时状态监控面板

- 新增设备状态 WebSocket 实时推送
- 添加设备在线/离线/告警状态指示
- 优化设备列表数据加载性能

Closes #123
```

---

## 3. Git Hook 配置（husky + lint-staged）

```bash
pnpm add -D husky lint-staged
npx husky init
```

```json
// package.json
{
  "lint-staged": {
    "*.{ts,tsx,vue}": [
      "eslint --fix",
      "prettier --write"
    ],
    "*.{scss,css}": [
      "stylelint --fix",
      "prettier --write"
    ],
    "*.{json,md}": [
      "prettier --write"
    ]
  }
}
```

```bash
# .husky/pre-commit
pnpm lint-staged
```

```bash
# .husky/commit-msg
npx --no -- commitlint --edit $1
```

---

## 4. Code Review 审查清单

### 4.1 通用检查

- [ ] 代码是否符合 TypeScript 严格模式（无 any）
- [ ] 是否使用 Composition API（script setup）
- [ ] 组件是否单一职责（不超过 500 行）
- [ ] 命名是否语义化、符合团队规范
- [ ] 是否有必要的类型定义和注释
- [ ] 是否有潜在的性能问题（不必要的 watch、大量计算）

### 4.2 Vue 组件检查

- [ ] Props 是否有类型定义和默认值
- [ ] Emits 是否显式声明
- [ ] v-for 是否有稳定的 key（禁止 index）
- [ ] v-if / v-for 是否分离
- [ ] 响应式数据选择是否合理（ref vs reactive vs shallowRef）
- [ ] 组件卸载时是否清理副作用（定时器、事件监听）

### 4.3 Element Plus 检查

- [ ] 表单是否有校验规则
- [ ] 表格是否使用 show-overflow-tooltip 防止溢出
- [ ] 对话框是否设置 destroy-on-close
- [ ] 是否有合适的 loading 状态

### 4.4 API 检查

- [ ] 是否使用统一的 Axios 实例
- [ ] 错误处理是否完善
- [ ] 是否有请求取消（防止竞态）
- [ ] TypeScript 类型是否完整

### 4.5 Pinia 检查

- [ ] State 是否初始化（无 undefined）
- [ ] 组合式 Store 是否使用 storeToRefs
- [ ] Action 中是否有错误处理
- [ ] 持久化是否只保留必要字段

---

## 5. 代码复杂度限制

| 指标 | 限制值 | 说明 |
|------|-------|------|
| 组件总行数 | ≤ 500 行 | 超出则拆分子组件或 Hook |
| 方法行数 | ≤ 50 行 | 超出则拆分 |
| 方法参数 | ≤ 5 个 | 超出使用对象参数 |
| 嵌套深度 | ≤ 4 层 | 使用提前返回 |
| 文件数量/模块 | ≤ 10 个文件 | 超出则拆分子模块 |
| Props 数量 | ≤ 10 个 | 超出考虑拆分组件 |
| 组件模板行数 | ≤ 200 行 | 复杂 UI 抽取为子组件 |

---

## 6. 禁止事项

- ❌ 禁止提交 `console.log` / `debugger` 到生产代码
- ❌ 禁止提交 `TODO` / `FIXME` 未关联 Issue
- ❌ 禁止跳过 ESLint 规则（除非有注释说明原因）
- ❌ 禁止直接修改 `node_modules`
- ❌ 禁止提交 `.env.local` 到版本库
- ❌ 禁止 `pnpm-lock.yaml` 不同步
