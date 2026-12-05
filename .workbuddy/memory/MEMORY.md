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
- 所有角色躯干一律**上窄下宽**：小偷 `THIEF_TOP_W=8/THIEF_WAIST_W=12`，厨师 `BAKER_TOP_W=11/BAKER_WAIST_W=13`，小男孩 `topW:7/waistW:10`；
  手臂起点和腿的腰点都跟着这两个半宽走，别再改回上宽下窄。
- 跑步（最终版）：`g.run` 时 `stickPose` 用 `runPhase()`（`millis()/RUN_STEP_MS*π`，`RUN_STEP_MS=500` = 1 秒交替两回）而不是路程相位；
  手臂固定屈肘收在身侧（`stickRunArm(s,ux,len,amp)` 无摆动参数，肘内角 `RUN_ELBOW_DEG=75`），只腿动、大步轻跳（前后脚同时短暂离地）；
  侧面两腿腰点用 `RUN_HIP_GAP=6` 分开，不连成一个尖角；前臂朝跑动方向折回；手臂起点按 `RUN_ARM_FRAC=0.2` 下移到躯干 1/5 处（站立不变）。
  速度仍按 THIEF_SPEED/BAKER_CHASE_SPEED 原值；改跑姿别再恢复对侧摆臂。放大截图 `/tmp/skia/run_zoom.js`。
- 正面/背面跑步**另走一套**（侧面绝对不动）：`RUN_FRONT_GAP=3.5` 双腿收拢、`RUN_FRONT_FAR=0.62` 用腿长差表现前后远近（每半周期互换，不左右摆）；
  `stickFrontRunArm()` 把大臂缩成一个点，`drawArm` 跳过长度 <0.4 的段，所以只看见两条小臂短线（`RUN_FRONT_ARM_K` 控制长度，端点要探出身侧约 6px 才看得见）。
  正面站立/走路的腿起点也统一用 `RUN_FRONT_GAP`（不再是 `waistW-2`），三个角色站姿腿距都是 7px，与跑姿一致；侧面腿距不受影响。
  正面站立臂长另收短：`armLenFront = armLen + ((hipY-shY)-2 - armLen)*(1-amp)`，手不越过躯干下沿；只作用于 `view==='front'`，跑起来（amp=1）自动恢复原长，侧面/背面不变。
  正面截图脚本 `/tmp/skia/run_front_zoom.js`；侧面截图逐像素对比脚本见 `/tmp/run2_before_*.png`。
- 老鼠吃派：整只不再抖；`drawRatBody(cx,cy,faceLeft,tailLen,headDY)` 的可选头部偏移只作用于头/耳/眼/鼻，`drawRatOnGround` 里 `headDY=sin(millis()/60)*1.3`；身体/尾巴/腿完全静止。截图脚本 `/tmp/skia/rat_eat_zoom.js`。
