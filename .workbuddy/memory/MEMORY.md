# tiny_thief_p5 项目要点

## 技术栈
- p5.js 1.9.0 全局模式（index.html 从 CDN 加载），主文件 sketch.js（~5900 行，单文件）。
- 画布 900×600，CSS transform 铺满窗口；点击走 window.mousedown → handleGameClick。

## 铁律：交付前必须用真 p5 跑一遍
- `node /tmp/skia/p5_real.js`（jsdom + 真 p5 1.9.0 + Skia canvas，按浏览器流程启动，会打印每帧 draw 的异常栈；`OUT=x.png STATE=play` 出图）。
- `node /tmp/skia/collide.js` 查顶层名字是否和 p5 方法重名（plane/text/rect/box… 都会被 p5 绑到 window 覆盖掉）。
- 回归测试 `/tmp/tt_test.js`、截图器 `/tmp/skia/shot_real.js`（真实渲染）、流程脚本都是手写的 p5 替身，
  **发现不了**：常量不存在（如 BUTT）、全局名被 p5 覆盖、p5 对非法参数的静默忽略。
- p5 1.9.0 没有 BUTT；strokeCap 只认 ROUND/SQUARE/PROJECT，默认 lineCap 是 round → 平头用 `setLineCapFlat(true)`。

## 近期改动（详见 daily log）
- 2026-12-01：白色勾边（WHITE_EDGE_W=2，whiteEdgePath / whiteEdgeRect）；路牌改成木杆 + 横木牌；火柴人分正侧面 + 转身。
- 纸飞机状态变量叫 `paperPlane`（不能叫 plane）。
- 木箱：躲在箱里 = `drawThiefInCrate`（头+眼罩+扒箱沿的手），人画在木箱后面一层（`thiefBehindCrateNow`）；
  翻进 / 翻出 = `crateFlip` 状态机（蓄力→空翻→落地，`moveThief` 开头接管）+ `crateWant="in"`（走到了才翻，`checkCrateArrival`）。
  `cancelCrateHiding()` 不再只清标记：在箱里会触发翻出去；空中点别处记 `leaveAfter`。
- 真 p5 整段翻箱流程的检查：`node /tmp/skia/p5_real_flip.js`；逐帧截图 `/tmp/skia/shot_crate.js`。
- 小男孩捧派：`boyHoldPose()` + drawStickFigure 的 `o.hands` / `o.headDY`；晃动 `boyEatBob`，头只在派往上时后仰 `boyEatNod`。
  咬过的派：`p.bitten` + drawPieAt 用 `drawingContext.clip("evenodd")` 挖缺口。
- 手写画布替身缺方法时在代码里用 `typeof ctx.xxx === "function"` 兜底，别改替身去补方法。
- 人物尺寸：厨师全身 68px（= 橱窗里露出的一段高度，`bakerGeom` / `bakerHeadY`）；小偷 `thiefGeom`（头 22、躯干 21、腿 14）；
  小男孩头 17。脚底都在基准点 y+18，往上长。改尺寸时同步：CRATE_HEAD_DY、提老鼠的手、弯腰肩膀、提示圆 y-48。
  人物截图：`/tmp/skia/shot_chars.js`。
