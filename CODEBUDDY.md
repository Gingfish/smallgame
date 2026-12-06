# 项目规则：鲸鱼岛乐乐站

## 项目定位
- 本项目名为「鲸鱼岛乐乐站」，是纯前端的小游戏合集，整体定位是随手可玩的消遣内容，界面文案保持轻松简洁。
- 所有页面标题、首页品牌、页脚与项目文档统一使用「鲸鱼岛乐乐站」，游戏页标题格式为「游戏名 · 鲸鱼岛乐乐站」。
- 共 **50 个小游戏**，其中 **30 个消遣类（占 60%）**、**20 个意志类（占 40%）**，另有 **1 个总入口页面**（根目录 `index.html`）。
- 消遣类统一放在 `games/casual/`，编号为 `g06`–`g12`、`g19`–`g26`、`g32`–`g38`、`g44`–`g50`、`g51`；`g13` 已移除，编号存在空档是刻意的。
- 意志类保留四大分类，每类 5 个；首页按「消遣」在前、四大意志分类在后的顺序展示。
- 所有游戏必须保持一致的目录结构和视觉语言。

## 分类与占比
| 分类 | 标识 | 编号 | 数量 | 说明 |
| --- | --- | --- | --- | --- |
| 消遣 | `casual` | g06–g12、g19–g26、g32–g38、g44–g50、g51 | 30 | 轻松随手玩，占 60% |
| 专注力 | `focus` | g01–g05 | 5 | 注意集中、目标锁定、短时记忆 |
| 自制力 | `control` | g14–g18 | 5 | 抑制冲动、延迟满足、克制诱饵 |
| 忍耐力 | `patience` | g27–g31 | 5 | 持续坚持、稳定输出、长时间维持 |
| 抗干扰 | `resistance` | g39–g43 | 5 | 排除干扰、反向指令、复杂规则 |

## 每个小游戏严格使用三个文件
```
games/<分类目录>/gNN/index.html
games/<分类目录>/gNN/style.css
games/<分类目录>/gNN/game.js
```
- `index.html`：引入 `../../../common/engine.css`、`../../../common/icons.js`、`../../../common/engine.js`、本地 `style.css` 与 `game.js`，最后调用 `window.WillGame.boot()`。
- `style.css`：只放本游戏的主题变量与少量专属样式，不重复引擎样式。
- `game.js`：只定义 `window.GAME_CONFIG`（编号、标题、分类、说明、机制、参数、图标），逻辑由共享引擎执行。
- 禁止在某个游戏目录中出现第四个文件；共享代码只能放在 `common/` 或 `assets/`。

## 强制视觉规范
- **全程禁止使用 emoji 或任何表情字符**（包括注释、标题、按钮、结果页）。
- 所有图标、图形、进度装饰一律使用**内联 SVG 矢量图形**，由 `common/icons.js` 统一提供。
- 不使用 canvas、不使用图片文件、不引用外部图标库或网络字体。
- **全部取消渐变**：禁止 `linear-gradient` / `radial-gradient` 等渐变，一律使用纯色填充。
- **全部取消阴影**：禁止 `box-shadow` / `drop-shadow` / `text-shadow`，不得用阴影制造层次。
- **圆角统一为 12px**：所有元素的 `border-radius` 必须为 `12px`，不使用圆形、胶囊形或其他数值。
- 界面文字使用简体中文，字体栈使用系统字体。

## 技术约束
- 原生 HTML / CSS / JavaScript，零依赖、零构建步骤。
- 双击任意 `index.html` 即可运行，同时兼容静态文件服务器。
- 交互统一使用 pointer events，兼容鼠标与触摸。
- 分数、最佳记录、完成状态写入 `localStorage`，键名以 `willgame:` 开头。

## 共享资源约定
- `common/icons.js`：SVG 图标与形状库（`WillIcons.icon`、`WillIcons.shape`、`WillIcons.bird`）。
- `common/engine.css`：统一界面样式与全部机制所需布局；只允许纯色、12px 圆角、无阴影。
- `common/engine.js`：游戏引擎，支持 `tap-rush`、`target-grid`、`hold`、`reaction`、`wait`、`memory-seq`、`timing`、`count`、`stroop`、`balance`、`order`、`flappy` 等机制。`flappy` 为小鸟撞柱掉落、过柱累加数字并记录最高分的消遣机制。
- `assets/portal.css`、`assets/portal.js`：总入口页样式与筛选/进度逻辑；游戏清单在 `assets/portal.js` 的 `GAME_INDEX` 中维护。

## 开发约定
- 新增游戏时先确定编号、分类、机制，再按三文件模板创建，并同步更新总入口页的 `GAME_INDEX`。
- 所有游戏必须提供可完成的胜负判定、得分、重新开始与返回大厅入口。
- 禁止改动其他游戏的目录结构；每个游戏始终保持三文件。
