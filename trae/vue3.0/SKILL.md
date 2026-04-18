---
name: vue3.0
description: Vue 3
---

# Vue 3 前端开发规范 Skill

> Vue 3 + TypeScript + Element Plus + Pinia + Composition API 前端开发全栈规范。

---

## 元信息

- **名称**：vue3-frontend-standards
- **版本**：V1.0
- **维护方**：软件架构部
- **适用场景**：Vue 3.x 企业级前端项目开发、代码审查、技术评审、新项目脚手架搭建
- **触发关键词**：vue3、前端规范、composition api、element plus、pinia、typescript 前端、组合式 api、hooks、vue 项目结构

---

## 规范体系总览

| 维度 | 核心技术 | 规范文件 |
|------|---------|---------|
| 语言基础 | TypeScript 5.x（严格模式） | `references/typescript-rules.md` |
| 核心框架 | Vue 3.4+（Composition API / script setup） | `references/vue-composition-api-rules.md` |
| UI 组件库 | Element Plus | `references/element-plus-rules.md` |
| 状态管理 | Pinia 2.x（组合式 Store） | `references/pinia-rules.md` |
| 组合式函数 | Hooks（useXxx.ts） | `references/hooks-rules.md` |
| 项目结构 | 标准目录组织 | `references/project-structure-rules.md` |
| 构建工具 | Vite 5.x + pnpm | `references/build-toolchain-rules.md` |
| 代码质量 | ESLint + Prettier + Stylelint | `references/code-quality-rules.md` |

---

## 加载规则

当用户请求涉及以下场景时，必须加载对应的规则文件：

1. **编写 Vue 组件** → 加载 `vue-composition-api-rules.md`
2. **使用 Element Plus** → 加载 `element-plus-rules.md`
3. **Pinia 状态管理** → 加载 `pinia-rules.md`
4. **编写组合式函数 / Hooks** → 加载 `hooks-rules.md`
5. **项目初始化 / 目录规划** → 加载 `project-structure-rules.md`
6. **TypeScript 相关** → 加载 `typescript-rules.md`
7. **代码审查 / 质量检查** → 加载 `code-quality-rules.md`
8. **Vite 构建配置** → 加载 `build-toolchain-rules.md`
9. **全量规范检查** → 加载全部规则文件

---

## 核心原则（速查）

1. **组合式 API 优先**：所有组件必须使用 `<script setup lang="ts">`，禁止 Options API
2. **TypeScript 严格模式**：禁止 `any`，使用 `unknown` + 类型守卫替代
3. **Element Plus 按需引入**：通过 `unplugin-vue-components` + `unplugin-auto-import` 自动导入
4. **Pinia 组合式 Store**：优先使用 `defineStore('xxx', () => {...})` 组合式写法
5. **Hooks 封装复用逻辑**：可复用的组合式函数统一放 `src/hooks/`，命名 `useXxx.ts`
6. **BEM + Tailwind**：CSS 命名用 BEM，工具类优先用 Tailwind
7. **文件 PascalCase**：组件文件 `PascalCase.vue`，其余 `camelCase.ts`