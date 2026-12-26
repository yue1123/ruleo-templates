# 样式和动画

## Tailwind

样式写 Tailwind v4 的类名，入口是 `src/style.css`。

- 颜色用 `src/style.css` 的 `@theme` 里定义的：`bg-background`、`bg-surface`、`border-border`、`text-foreground`、`text-muted`、`text-accent`。要新颜色先加到 `@theme`，不在类名里写死色值
- 应用默认只有深色，按深色背景配色，不写 `dark:`；要浅色或切换主题时由本项目自己实现
- 类名写完整，不要拼接（`` `text-${color}` `` 扫描不到）；随数据变的值用 `:style` 传 CSS 变量，再写 `bg-(--color)`
- 小按钮、图标按钮用 `hit-2`、`hit-x-3` 扩大点击范围，布局不变。同一个元素上不要再写 `after:`
- 不要用 v3 的旧类名（`flex-shrink-0`、`bg-opacity-50`），`pnpm lint` 会报，多数能自动修

## 动画

- 普通的界面动画（显示隐藏、展开收起、hover）用 CSS transition、Vue 的 `<Transition>` 或 `element.animate()`，不写逐帧的 JS
- 会动的加上 `motion-safe:`，尊重系统的「减弱动态效果」
- 必须逐帧执行时（跟随指针、拖拽、滚动联动、canvas）用 `@ruleo/frame`，不要直接调 `requestAnimationFrame`：
  - 读 DOM 放 `frame.read`，计算放 `frame.update`，写 DOM 放 `frame.render`
  - 第二个参数传 `true` 每帧都执行，组件卸载时用 `cancelFrame(同一个函数)` 取消，回调写成具名函数
  - 用法和 Motion 的 `frame`（https://motion.dev/docs/frame）一样
