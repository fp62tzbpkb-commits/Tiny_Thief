// ============================================================
// AIE1101 作业：致敬 Tiny Thief 面包店风车关卡（剧情版）
// 只用原生 p5.js，不加载任何外部图片 / 音频
//
// 功能总览：
//   1. 开始界面 -> 点击进入游戏；失败界面 -> 点击重置（原有逻辑保留）
//   2. 小偷：点击可行走区域平滑移动，不能穿墙（原有逻辑保留）；
//      路线固定成"竖直 -> 水平 -> 竖直"三段折线——先竖直走到小男孩所在的
//      那条水平线，再沿它左/右走到点击处所在的竖线，最后竖直走到点击处，
//      全程不会出现斜线（详细规则见 buildThiefPath）
//   3. 门：一键进门——点关着的门板，小偷走到门前自动开门走进去（原有逻辑保留）
//   4. 木箱躲藏：场景最左边一个木箱，开局小偷就藏在木箱里；
//      点击木箱进入/退出躲藏，躲藏时厨师看不见
//   4b. 草丛（新）：两栋房子之间那条长长的灌木丛（绿色云朵形状），
//      左沿是面包店右墙、右沿是风车左沿，比小偷稍微矮一点点。
//      点草丛 -> 小偷走过去钻进去；已经在里面时点草丛 = 在草丛里左右挪。
//      草丛画在小偷之后（盖在他上面），所以站在草丛里的部分全被遮住，
//      只从草丛顶上露出一小撮脑袋；人在草丛里时厨师看不见（等同躲藏）。
//      原来画面中间那个木桶（那个"洞"）已经删掉了。
//   5. 左边房子（面包店）有一扇开着的窗户；门右边有一个蓝色玻璃橱窗
//      （高脚托盘 + 三层蛋糕的深蓝色剪影）；
//      开局厨师在房子里（画面中不出现），房子里看不见屋外的小偷；
//      厨师在屋内走动时，只有经过放派的窗户或橱窗时才能被看到，
//      其他位置（包括门洞里）默认被房子遮挡；
//      被看到时按窗口矩形裁剪——走到窗边/离开窗边时，身体越过窗口边缘的
//      部分立刻被墙遮住，剩下的部分继续露在窗户里（不是整个人突然消失）
//   6. 剧情状态机：
//      开局 5 秒 -> 厨师上半身出现在窗户里放一个派 -> 离开窗户（仍被房子挡住）
//      窗台上的派被小偷拿走 -> 3 秒后厨师经过窗户（可见）停 1 秒
//        -> 走出门，直走到与小男孩同高的水平线
//        -> 沿这条线左右巡逻各两次（范围 = 房子左端到右端）
//        -> 走回屋里的门 -> 2 秒后又在窗户里放派 -> 循环
//      只要窗台上的派消失，就触发完全一样的行为
//      注意：每一个派都是独立对象（pies 数组），厨师放新派不会让
//      小偷手里 / 地上 / 小男孩手里的旧派消失
//   7. 派的交互：点派走近，再点派拾取；点小偷把派放到身前（地上）；
//      小偷拿着派靠近小男孩时，小男孩头顶出现白色实心圆（内含派图案），
//      点击圆圈 -> 小偷走到小男孩身前，把派交给他（派从小偷胸前移动到小男孩胸前）
//   8. 责骂结束：小男孩把怀里的派放到脚边地上，跑回风车，风车门在身后关上
//      （放下的派变回"地上"的派，小偷可以再捡走）
//   9. 偷橱窗蛋糕（新剧情）：厨师出门后、正往小男孩那边走（或已经骂起来）时，
//      点橱窗里的三层蛋糕 ->
//      小偷走到面包店门口、开门进屋、穿墙走到橱窗后面，
//      踮脚 + 轻微前倾 + 从身体里伸出两条很短的细手臂（只是示意，不必够到蛋糕），
//      手伸到的一刻蛋糕消失（托盘留在原地），
//      随后溜出店门。全过程只要厨师回到屋内（y < 380）就当场被抓
//  10. 发现蛋糕不见（新剧情）：厨师骂完人回到店里，如果橱窗里的蛋糕已经被偷，
//      他就不再回窗台放派了 —— 先走到橱窗玻璃后面看着空托盘，
//      头右上角冒 2 秒红色感叹号，然后直接出门，
//      在"面包店左墙 80 ~ 风车塔底右角 760"这整条街上来回不断巡逻，永不回家
//  11. 老鼠（新剧情）：小男孩把派丢在地上 3 秒后，一只老鼠从画面最右侧、
//      沿着小男孩那条水平线溜过来，停在派旁边啃派（身体轻微震动）；
//      点老鼠 -> 小偷走过去，伸出一只手臂把它连尾巴提起来，
//      老鼠在手里左右简谐摆动 1 秒（正好一个完整来回），
//      随后手臂和老鼠一起消失 —— 老鼠就到小偷手里了
//  12. 把老鼠放到窗台（新剧情）：小偷手里提着老鼠、走到左边房子那扇开着的
//      窗户附近时，窗户正上方冒出一个和小男孩头顶一样的白色实心圆，
//      只是圆里画的是老鼠；点它 -> 小偷走到窗下、抬手拎着老鼠的尾巴，
//      抬起手臂 -> 老鼠被甩出去、落到窗台上（从此坐在窗台上）
//  13. 厨师追老鼠（新剧情）：老鼠被甩到窗台上之后，只要厨师正在街上巡逻
//      （patrol / patrolAll）并且老鼠落在他面朝那一侧、距离 300px 内，
//      他就放弃水平巡逻，用更快的速度（2.6 px/帧）沿斜线直冲窗台；
//      冲到近处（60px）老鼠吓得从窗台跳下、贴着街面往左逃，
//      厨师也追着它一路跑出画面 —— 离开 15 秒后从画面左边走回来，继续巡逻
//  14. 所有点击都有底部文字反馈
//  15. 视野判定（被发现）：厨师在街上巡逻（patrol / patrolAll）时能看见小偷；
//      骂完小男孩转身回房子的路上（entering 的前半截、还在街面上平着走时）
//      也会回头张望 —— 此时小偷出现在他面朝的那一侧就同样被抓；
//      追老鼠的那段时间（chasingRat / chasingOut / offscreen / comingBack）
//      他眼里只有老鼠，不会顺带抓小偷
// ============================================================

// ---------------- 全局常量 ----------------
var CANVAS_W = 900;    // 画布宽度（像素）
var CANVAS_H = 600;    // 画布高度（像素）
var GROUND_TOP = 380;  // 天空/地面分界线的最高点（y）—— 和两栋房子的墙底边（y=380）是同一条线
                      // 也是小偷移动的下限：再往上就是走进天空了

// 地面是一条略上凸的平滑抛物线：
//   最高点在 (GROUND_APEX_X, 380)，画面中心是 450，所以最高点偏右 80px；
//   往两边缓缓下落，最左端比最高点低 GROUND_SAG，右端离最高点近、落得少一点。
// 地面上任何一点的 y 用 groundY(x) 取；房子的底边、门的底边都顺着这条线画。
var GROUND_APEX_X = 530;
var GROUND_SAG = 16;
function groundY(x) {
  var t = (x - GROUND_APEX_X) / GROUND_APEX_X;
  return GROUND_TOP + GROUND_SAG * t * t;
}
// 小偷每帧移动速度（像素/帧）。60fps 下 1 帧 = 16.67ms。
// 现在定成 3.23：从木箱 (50,542) 跑到"窗口前的落脚点"(135,398) 实测正好 72 帧 = 1.20 秒。
// 走的是"竖直 -> 水平 -> 竖直"的折线（见 buildThiefPath），实际路程
// 112 + 85 + 32 = 229px；理论值 229 / 70 帧 ≈ 3.27，但两个拐角各会"吸附"掉小半帧，
// 实测 3.23 刚好落在 72 帧上，所以取 3.23。
// 历史：1.33（按直线 167px / 2.10 秒算的）、1.45（和厨师同速）、1.2（和小男孩同速）。
var THIEF_SPEED = 3.23;
// 厨师移动速度（像素/帧）。原来 1.5，后调慢到 1.45。
// 现在小偷比厨师快得多（3.27 vs 1.45）—— 被发现时靠腿就能甩掉，
// 厨师的威胁变成"视野/突然转身"，而不是速度压制。
var BAKER_SPEED = 1.45;
var THIEF_R = 14;      // 小偷的碰撞半径（当作圆形处理）

// ---------------- 游戏状态 ----------------
// "start"  = 开始界面
// "play"   = 正在游戏
// "caught" = 被厨师抓住（失败界面）
var gameState = "start";

// 开始界面分两段：标题屏（"Tiny Thief" + 播放符号）-> 任务屏（"Your mission: The CAKE" + 蛋糕剪影 + 铅笔画圈动画）
// 点击播放符号 -> mission；画圈动画跑完 -> 自动进入 play
var startPhase = "title";               // "title" | "mission"
var missionStartAt = 0;                 // mission 阶段开始的毫秒时间戳
var MISSION_CIRCLE_TIME = 2000;         // 铅笔在蛋糕上画一圈的总时长（2 秒）
var MISSION_HOLD_AFTER = 700;           // 画完圈后停留多久再正式进游戏

// 记录上一次鼠标按下的时间和位置，用来过滤"双击的第二次按下"
var lastPressTime = 0;
var lastPressX = 0;
var lastPressY = 0;

// ---------------- 点击反馈 ----------------
// 每次点击都会显示一句提示，2.2 秒后消失
var feedbackText = "";
var feedbackUntil = 0;

function showFeedback(msg) {
  feedbackText = msg;
  feedbackUntil = millis() + 2200;
}

// ---------------- 小偷对象 ----------------
var thief = {
  x: 50,          // 开局位置 = 木箱中心（配合 hidingInCrate 表现为藏在木箱里）
  y: 542,
  targetX: 50,
  targetY: 542,
  moving: false,
  hiding: false,  // 最终躲藏状态（木箱 或 草丛，每帧重算）
  inHouse: false, // 是否在房子门洞里（厨师看不见，原有机制保留）
  hidingInCrate: false, // 是否躲在木箱里（由点击木箱切换）
  inBakery: false, // 是否正站在面包店里（偷蛋糕时，走到橱窗后面）
  inBush: false,   // 是否站在草丛里（草丛内可左右移动，且被草丛挡住 = 看不见）

  // 走路路径（全都是轴对齐的折线，见 buildThiefPath）：
  // path 是 {x,y} 队列，pathIndex 是当前要走的那个点
  path: [],
  pathIndex: 0,
  pathTx: null,   // 这条路径是走向哪个目标算出来的（目标一变就重算；null = 需要重算）
  pathTy: null,
  blockedFrames: 0 // 当前这段被墙挡住连续多少帧（挡住太久就放弃这一段）
};

// ---------------- 厨师对象 ----------------
// state 是剧情状态机的当前阶段（详见 updateBaker 的注释）
var baker = {
  x: 320,         // 开局藏在房子内部（被房子挡住，不画出来）
  y: 300,
  facing: 0,      // 面朝方向（弧度），巡逻时用于视野判定
  state: "hidden",     // 剧情阶段：hidden / toWindow / placing / leavingWindow /
                       // waitingPickup / waitingExit / passWindow / pausing /
                       // exiting / patrol / entering /
                       // noticing（发现蛋糕不见了，站橱窗前冒感叹号）/
                       // patrolAll（整条街无限来回巡逻，不再回家放派）
  wp: [],              // 当前阶段的路径点队列（依次走过去）
  wpIndex: 0,          // 正在走向第几个路径点
  stateTimer: 0,       // 停顿类阶段的截止时间（毫秒时间戳）；noticing 里 0 = 还没开始计时
  hiddenUntil: 5000,   // 藏在房子里的截止时间（开局 5 秒后去窗户，resetLevel 会重设）
  pendingExit: false,  // 窗台上的派被拿走后置为 true，触发"出门巡逻"剧情
  alerted: false,      // 是否已经为"蛋糕被偷"冒过感叹号（只冒一次，之后回屋直接出门）
  allRangePatrol: false // 出门后走的是"整条街"的无限巡逻（而不是原来那四段）
};

// ---------------- 剧情用常量（关键坐标） ----------------
// 厨师在房子内部移动用的几个点（画不出来，只用于状态机）
var BAKER_HIDE_X = 320;      // 屋内藏身处（房子深处，靠 state==="hidden" 不绘制来隐身）
var BAKER_WALK_Y = 300;      // 屋内水平移动的高度
var BAKER_DOOR_IN  = { x: 240, y: 345 }; // 面包店门洞内侧中心
var BAKER_DOOR_OUT = { x: 240, y: 402 }; // 门外落脚点（墙外）

// 巡逻参数：范围 = 左边房子左端到右端
// 巡逻高度不再写死，而是跟着小男孩的站立高度（见下方 PATROL_Y）
var PATROL_LEFT = 100;
var PATROL_RIGHT = 400;

// 全图巡逻范围（橱窗蛋糕被偷后进入）：从左边房子（面包店）的左墙外沿，
// 到右边房子（风车）塔底的右角，整条街来回不停。
// 数据源：drawBakery 的墙体 rect(80, 200, 340, 180) 左沿 = 80
//         drawWindmill 的塔底 quad(650, 380, 760, 380, ...) 右角 = 760
var FULL_PATROL_LEFT = 80;
var FULL_PATROL_RIGHT = 760;

// 发现橱窗蛋糕不见后，站在橱窗前冒红色感叹号的时长（毫秒）
var NOTICE_TIME = 2000;

// 剧情计时（毫秒）
var FIRST_PIE_DELAY = 5000;   // 开局到第一次窗口放派
var EXIT_DELAY = 3000;        // 派被拿走 -> 厨师出现在窗前（可见）的总时长（3 秒）
var WINDOW_PAUSE = 1000;      // 经过窗户时的停顿（1 秒）
var REENTER_DELAY = 2000;     // 进门到再次窗口放派
var PLACE_TIME = 1400;        // 在窗口放派停留的时间
var SCOLD_TIME = 15000;       // 责骂小男孩持续的时长（15 秒）
var SCOLD_TIME = 15000;       // 责骂小男孩的持续时间（15 秒）
var SCOLD_SWING_SPEED = 400;  // 锯齿线张角摆动的周期控制（毫秒）

// ---------------- 小男孩（新增） ----------------
// 开局 15 秒后从风车里走出来，站到风车最左侧，之后一直站在那里。
// 纯剧情角色：不和小偷、厨师发生任何交互（不算墙、不算躲藏点、不参与判定）
var BOY_DELAY = 15000; // 开局到小男孩出现的时间

var boy = {
  x: 705,             // 开局位置 = 风车门洞内侧中心（隐藏状态，不画出来）
  y: 360,
  state: "hidden",    // hidden = 藏在风车里 / exiting = 正在走出来 / standing = 站定
                      // returning = 被责骂后跑回风车 / inside = 已回到风车里（门已关）
  wp: [],             // 走出来的路径点队列
  wpIndex: 0,
  appearAt: 15000     // 什么时候走出来（resetLevel 会重设为开局时间 + 15 秒）
};

var BOY_SPEED = 1.2;     // 小男孩走得比大人慢一点
var BOY_RUN_SPEED = 2.8; // 被责骂后跑回风车的速度（比走路快得多）
// 走出来的三个关键点：门洞内侧 -> 门外落脚点 -> 风车最左侧的站位
var BOY_DOOR_IN  = { x: 705, y: 345 }; // 风车门洞内侧（门洞是 675~735 x 310~380，和面包店门同高）
var BOY_DOOR_OUT = { x: 705, y: 402 }; // 门外落脚点（风车墙底边 y=380 之外）
var BOY_STAND    = { x: 650, y: 430 }; // 站位：风车塔身最左边缘（塔底左角 x=650）

// 厨师巡逻的高度 = 小男孩站立的水平线（唯一数据源，改小男孩位置这里自动跟随）
// 出门后先沿门洞的竖直方向直下走到这条线，再在这条线上左右平行走动
var PATROL_Y = BOY_STAND.y;

// 小偷走路时先竖直对齐的那条水平线：和小男孩同高（与厨师巡逻线是同一个高度）
// 走法固定成「竖直 -> 水平 -> 竖直」，全程不出斜线
var THIEF_LANE_Y = BOY_STAND.y;

// ---------------- 小偷把派交给小男孩（新增） ----------------
// 前提：小偷已经拾取过派（hasCarriedPie，即某个派处于 carried 状态）
// 触发：小偷靠近小男孩一定距离 -> 小男孩头顶出现白色实心圆（内含派图案）
//       点击圆圈 -> 小偷走到小男孩身前 -> 派从小偷胸前移动到小男孩胸前
var BOY_GIVE_DIST   = 90;  // 小偷离小男孩多近时，头顶圆圈才会出现
var BOY_GIVE_CLICK_R = 26; // 点击头顶圆圈的判定半径（圆本身画直径 44）
var PIE_HAND_SPEED  = 2;   // 交派动画：派每帧移动的速度
var BOY_GIVE_SPOT   = { x: BOY_STAND.x - 34, y: BOY_STAND.y + 6 }; // 小偷交派站位（男孩身前左侧）
// 责骂时厨师站的位置：小男孩身前（左侧）一点（必须在 BOY_STAND 之后定义）
var BOY_SCOLD_SPOT  = { x: BOY_STAND.x - 42, y: BOY_STAND.y + 6 };

// 是否处于"点了圆圈、小偷正走去交派"的状态
var pendingGive = false;

// ---------------- 窗户、木箱、派 ----------------
// 开着的窗户（ replaces 原来左边的小窗户，就是厨师放派的窗口）
var openWindow = { x: 100, y: 240, w: 70, h: 100 };
var WINDOW_CX = openWindow.x + openWindow.w / 2; // 窗户中心 x = 135
var WINDOW_SILL_Y = openWindow.y + openWindow.h; // 窗台 y = 340

// 蓝色玻璃橱窗：在面包店门的右边，纯装饰
// 里面画着高脚托盘 + 托盘上三层蛋糕的深蓝色剪影，暂无任何交互
//
// 形状：横长方形（104 × 78，原来是 80 × 82 的近正方形，面积 6560 -> 8112）
// 位置：由两条"等距"要求推出来，不写死坐标 ——
//   水平：门右边沿(270) 到房子最右边界(420) 之间居中
//         -> 左右各留 (420-270-104)/2 = 23px
//   竖直：上方小窗户底边(280) 到房子底座/地面线(380) 之间居中
//         -> 上下各留 (380-280-78)/2 = 11px
// 注意：橱窗现在盖住了厨师的屋内藏身处（BAKER_HIDE_X = 320），
// 所以"藏在屋里"时由 drawBaker 按剧情状态直接不画，不再依赖 x 避开
var DISP_W = 104;           // 橱窗宽度
var DISP_H = 78;            // 橱窗高度
var DISP_GAP_LEFT   = 270;  // 左侧参照：面包店门洞右边缘（门洞 210~270）
var DISP_GAP_RIGHT  = 420;  // 右侧参照：房子（面包店墙体 80~420）最右边界
var DISP_GAP_TOP    = 280;  // 上侧参照：上方小窗户底边（小窗 340,240,50,40）
var DISP_GAP_BOTTOM = 380;  // 下侧参照：房子底座 = 地面线（墙体 200~380 的底边）
// 橱窗在"门洞右沿 ~ 墙右沿"、"上留白 ~ 地面"这两段的居中位置上，再整体往左上各挪一点（DISP_SHIFT）
var DISP_SHIFT = { x: -7, y: -7 };
var displayWindow = {
  x: (DISP_GAP_LEFT + DISP_GAP_RIGHT) / 2 - DISP_W / 2 + DISP_SHIFT.x,   // 286
  y: (DISP_GAP_TOP + DISP_GAP_BOTTOM) / 2 - DISP_H / 2 + DISP_SHIFT.y,   // 284
  w: DISP_W,
  h: DISP_H
};
var DISP_CX = displayWindow.x + displayWindow.w / 2; // 橱窗中心 x = 338
var DISP_CY = displayWindow.y + displayWindow.h / 2; // 橱窗中心 y = 323

// ---------------- 橱窗里的三层蛋糕（新剧情道具） ----------------
// 厨师走到屋外、正往小男孩那边去的时候（出门中 / 走向男孩 / 正在骂），
// 玩家就可以点橱窗里的蛋糕：
// 小偷溜进店里、踮脚伸手把三层蛋糕拿走（蛋糕消失，托盘留在橱窗里）。
// 偷的过程中如果厨师回到屋内，他会看见小偷 —— 被抓。
var cake = { stolen: false };        // 蛋糕是否已经被偷走
var CAKE_STEAL_SPOT = { x: 378, y: 350 }; // 店里站位（蛋糕右侧，坐标=小偷胯部高度）
var CAKE_ANIM_TIME  = 1400;          // 踮脚 + 伸手的动画总时长（毫秒）
var CAKE_CATCH_RATIO = 0.7;          // 动画走到 70% 时蛋糕消失（手正好伸到）
var CAKE_TIPTOE_RISE = 4;            // 踮脚抬高多少像素
var CAKE_LEAN       = 5;             // 前倾（向左）多少像素
var CAKE_REACH      = 14;            // 双臂伸出多远（像素）：只是示意，不需要真的够到蛋糕

// 偷蛋糕的流程状态机
//   none      没在偷
//   toDoor    走向面包店门前
//   entering  门开了，走进门洞（门洞内侧）
//   walkIn    店里穿墙走到橱窗后面（这一段不能用碰撞，直接走）
//   stealing  踮脚 + 前倾 + 伸双臂（蛋糕在 70% 时消失）
//   leave     从橱窗后面走回门洞内侧
//   out       走出店门，站在门外
var cakeSteal = {
  phase: "none",
  startAt: 0,     // stealing 阶段的开始时间（毫秒时间戳）
  caughtAt: 0     // 蛋糕被拿走的时刻（用于反馈文字）
};

// ---------------- 老鼠（新剧情道具） ----------------
// 小男孩把派丢在地上 3 秒后，一只老鼠从画面最右侧、沿着小男孩那条水平线溜过来，
// 停在派旁边啃派（身体轻微震动）；这时点老鼠，小偷会走过去，
// 伸出一只手臂把老鼠连尾巴提起来，老鼠在手里左右简谐摆动 1 秒（一个完整来回），
// 随后手臂和老鼠一起消失 —— 老鼠就算到了小偷手里。
var RAT_DELAY      = 3000;  // 小男孩丢下派之后多久老鼠出现（毫秒）
var RAT_RUN_SPEED  = 2;     // 老鼠溜过来的速度（像素/帧）
var RAT_SIDE_GAP   = 24;    // 停在派右边多远开始啃（像素）
var RAT_CLICK_R    = 22;    // 点老鼠的判定半径
var RAT_STAND_GAP  = 34;    // 小偷去抓老鼠时站的位置（在老鼠右边这么远）
var RAT_REACH      = 62;    // 小偷离老鼠多近就能直接抓（否则先走过去）
var RAT_TAIL_LEN   = 16;    // 尾巴长度（手里到身体中心的距离）
var RAT_TAIL_TIP_DY = 6.2;  // 尾巴尖比尾巴根部高这么多（尾巴往上翘），提起来时用来对齐手
var RAT_SWING_AMP  = 0.5;   // 摆动幅度（弧度，约 29°）
var LIFT_TIME      = 1000;  // 提老鼠的动画时长 = 一个完整摆动周期（毫秒）

// 新剧情：把老鼠放到窗台上
// 小偷手里提着老鼠、靠近左边房子那扇开着的窗户时，窗户上方会冒出
// 和小男孩头顶一模一样的白色圆圈，只不过里面画的是老鼠而不是派；
// 点它 -> 小偷走到窗下、把手臂抬到水平，然后把老鼠甩上窗台。
var WINDOW_RAT_DIST     = 130;  // 小偷离窗户多近，圆圈才出现（像素）
var WINDOW_RAT_CLICK_R  = 26;   // 点圆圈的判定半径（圆圈直径 44，和小男孩那个一样）
var WINDOW_RAT_SPOT     = { x: WINDOW_CX, y: 398 }; // 窗下落脚点（和拿窗台派同一个位置）
var RAT_SILL_LIFT_TIME  = 420;  // 站在窗下把手臂抬到与身体垂直（90°）
var RAT_SILL_MOVE_TIME  = 520;  // 甩出去之后，老鼠飞向窗台落下的时间
var THIEF_BODY_W        = 20;   // 小偷躯干宽度（drawThief 里 rect 的宽）
var RAT_SILL_ARM_LEN    = THIEF_BODY_W; // 手臂长度 = 身体宽度，一条直线段
var RAT_SILL_ARC        = 46;   // 被甩出去时，轨迹向上拱起的高度

// 新剧情：厨师在街上巡逻时发现了窗台上的老鼠，冲过去把它吓跑
var RAT_SPOT_DIST       = 300;  // 厨师离窗台上的老鼠多近、且面朝那一侧，才算"看见"
var RAT_SPOT_DELAY      = 400;  // 老鼠刚落到窗台上，先愣 0.4 秒才可能被发现
var RAT_DIVE_DIST       = 60;   // 厨师冲到离老鼠这么近时，老鼠吓得跳下窗台
var BAKER_CHASE_SPEED   = 2.6;  // 追老鼠的速度（巡逻是 1.45，明显更快）
var RAT_FLEE_SPEED      = 3.8;  // 老鼠逃跑的速度（比厨师快，追不上）
var RAT_JUMP_TIME       = 320;  // 从窗台跳下来的动画时长
var RAT_JUMP_ARC        = 14;   // 跳下时先往上弹起的高度
var RAT_LEAP_X          = 90;   // 跳下窗台后的落点 x（窗台左下方的墙脚）
var RAT_FLEE_Y          = PATROL_Y; // 落地后贴着街面跑（和小男孩同一条水平线）
var CHASE_OFFSCREEN_X   = -40;  // 跑出画面左边缘的 x
var BAKER_OFFSCREEN_TIME = 15000; // 厨师追出画面后，过多久从左边回来（15 秒）

// ---------------- 逃跑 / 通关（新） ----------------
// 小偷拿到橱窗里的三层蛋糕之后，点画面最右边的那一条，他就抱着蛋糕从右边跑出画面 = 通关。
// 还没拿到蛋糕就点：只给一句提示，不许空手跑（否则这一局就白点了，场上也没人可操作）。
var EXIT_ZONE_W         = 70;   // 画面最右边这一竖条 = "溜走"按钮
var THIEF_ESCAPE_SPEED  = 3.4;  // 逃跑冲刺速度（比正常走路 3.23 稍快，看得出在跑）
var WIN_BOX_W           = 460;  // 通关方框尺寸
var WIN_BOX_H           = 330;

// 逃跑状态：active = 正在往画面右边冲（这一段不管墙、不管路径、也不会被厨师抓）
var escape = {
  active: false,
  startAt: 0
};
var winShownAt = 0;   // 通关方框"弹出来"的时刻（做一个小小的弹出动画）

// 老鼠的状态机
//   none     还没有老鼠
//   waiting  已经安排好，等着出场（小男孩丢下派后 3 秒）
//   coming   正从画面右侧溜向地上的派
//   eating   停在派旁边啃派（身体轻微震动，可点击）
//   walking  小偷正走过去准备抓它
//   lifting  被小偷提着尾巴，左右简谐摆动（1 秒）
//   carried  已经在小偷手里（不再画出来）
//   onSill   被放到窗户的窗台上了（坐在窗台上，不再跟着小偷）
//   diving   被厨师发现后从窗台跳下来（正在空中）
//   fleeing  落地后贴着街面往画面左边跑
//   gone     已经跑出画面（老鼠这条线结束）
var rat = {
  state: "none",
  x: 0,
  y: 0,          // 脚底（站立的那条线，和小男孩同高）
  targetX: 0,    // 要走到哪个 x 停下
  faceLeft: true,
  appearAt: 0,
  pie: null,     // 正在啃的那个派（对象引用，派被捡走也还留着位置）
  walkTargetX: 0,
  walkTargetY: 0,
  liftStart: 0,
  liftSide: -1,  // 手伸向哪边：-1 = 老鼠在小偷左侧
  sillAt: 0,     // 落到窗台上的时刻（用来先愣一下再被发现）
  jumpStart: 0,  // 跳下窗台的开始时刻
  jumpFromX: 0,
  jumpFromY: 0
};

// "把老鼠放到窗台上"的状态机
//   none     还没有这回事
//   walking  小偷正拎着老鼠走向窗下
//   lifting  站在窗下抬手，老鼠在手里晃
//   placing  老鼠脱手，沿一道弧线飞向窗台、落下
var ratSill = {
  phase: "none",
  startAt: 0,
  side: -1       // 手伸向哪边（朝窗户那一侧）
};

// 木箱（场景最左边，小偷的藏身处之一）
// 尺寸：长和宽都 = 左边房子那扇窗户的宽度（70）。中心点固定在 (50,542) 不动 ——
// 躲藏判定、开局位置、跑向窗台的路程计时都以这个中心为准（见 tryCrateClick / crateCX / crateCY）
var CRATE_SIZE = openWindow.w;                                   // = 70
var crate = { x: 50 - CRATE_SIZE / 2, y: 542 - CRATE_SIZE / 2, w: CRATE_SIZE, h: CRATE_SIZE };   // 15,507 70×70
var crateCX = crate.x + crate.w / 2; // 木箱中心 x = 50
var crateCY = crate.y + crate.h / 2; // 木箱中心 y = 542
var CRATE_TOUCH_DIST = 70; // （旧）离木箱多近算"在箱旁"；现在进箱子一律走到落脚点再翻进去，这个值只留作兼容
var CRATE_OUT_X = 88;      // 从木箱出来后站的位置（木箱右侧）
var CRATE_OUT_Y = 548;

// ---------------- 翻进 / 翻出木箱 ----------------
//   点木箱（人在箱子外）：先走到箱子右侧的落脚点 (CRATE_OUT_X, CRATE_OUT_Y)，站定后原地一蹲，
//   接着一个跟头翻过箱口落进箱子（蓄力 -> 空翻 -> 落进箱子后探头）。
//   在箱子里点外面任何地方：先在箱里往下一缩，一个跟头翻出来落在落脚点，然后直接走向点的地方。
// 整个过程 thief.x / thief.y 沿一条抛物线走（厨师"看见"的判定也按这条线算），人画在木箱后面那一层，
// 箱子正面自然挡住身体：翻进去时越落越看不见，翻出来时头先从箱口冒出来。
var CRATE_FLIP_DUCK_T = 0.14;   // 蓄力（蹲一下 / 缩头）用多久（秒）
var CRATE_FLIP_LEAP_T = 0.42;   // 空中翻一圈用多久
var CRATE_FLIP_LAND_T = 0.20;   // 落地缓冲（探头冒出来 / 蹲一下起身）用多久
var CRATE_FLIP_H = 52;          // 抛物线最高点比起点高多少（人快整个冒出箱口）
var CRATE_FLIP_LEAN = 0.45;     // 空中上半身朝翻的方向前倾多少（弧度）
var CRATE_HEAD_DY = 13;         // 躲在箱里时人的基准点在箱口下面多少：头心在箱口上 14（头整个露在箱口上方，眼罩看得清），肩膀刚到箱沿
var CRATE_HEAD_SINK = 20;       // 缩头 / 探头：头心最多沉到箱口下面多少
var CRATE_PEEK_W = 1.8;         // 躲在箱里时头左右张望的幅度（像素）
var crateFlip = { phase: "none", startAt: 0, dir: 1, fromX: 0, fromY: 0, toX: 0, toY: 0, leaveAfter: false };
var crateWant = "none";         // "in" = 玩家点了木箱，人正走向箱子，到了落脚点就翻进去

// ---------------- 派 ----------------
// 每一个派都是独立对象，存放在 pies 数组里（厨师每次放到窗台的派都保留，永不覆盖）
// 单个派的 location 取值：
//   "sill"     = 在窗台上（厨师放的）
//   "carried"  = 小偷口袋里（看不见；同一时间小偷最多拿一个）
//   "ground"   = 在地上（小偷身前，可再次拾取）
//   "handing"  = 正在从小偷胸前移动到小男孩胸前（交派动画中）
//   "boy"      = 已经交给小男孩（画在小男孩胸前，不可再拾取）
var pies = []; // 场上所有派，只有 resetLevel 才清空

// 小偷当前拿着的派（最多一个），没有就返回 null
// 正在取派的动画期间也返回那个派（取派过程中也能放下 / 交给小男孩）
function getCarriedPie() {
  if (pieLift.phase !== "none" && pieLift.pie) {
    return pieLift.pie;
  }
  for (var i = 0; i < pies.length; i++) {
    if (pies[i].location === "carried") {
      return pies[i];
    }
  }
  return null;
}

// 小偷手里是否有派（正在取派的动画期间也算手里有派，避免重复触发）
function hasCarriedPie() {
  if (pieLift.phase !== "none") {
    return true;
  }
  return getCarriedPie() !== null;
}

// 取消取派动画（放下 / 交出去 / 重置时调用）
function cancelPieLift() {
  pieLift.phase = "none";
  pieLift.pie = null;
}

// 取派动画每帧更新：到时间就把派正式收入手中（location = "carried"）
function updatePieLift() {
  if (pieLift.phase !== "lifting") {
    return;
  }
  // 派被别处改了状态（放下 / 交出去）：动画取消
  if (!pieLift.pie || pieLift.pie.location !== "lifting") {
    pieLift.phase = "none";
    pieLift.pie = null;
    return;
  }
  if (millis() - pieLift.startAt >= PIE_LIFT_TIME) {
    pieLift.pie.location = "carried";
    pieLift.phase = "none";
    pieLift.pie = null;
  }
}

// 窗台上现有的派有几个（放新派时错开位置用）
function countSillPies() {
  var n = 0;
  for (var i = 0; i < pies.length; i++) {
    if (pies[i].location === "sill") {
      n = n + 1;
    }
  }
  return n;
}

// 地上现有的派有几个（放新派时错开位置用）
function countGroundPies() {
  var n = 0;
  for (var i = 0; i < pies.length; i++) {
    if (pies[i].location === "ground") {
      n = n + 1;
    }
  }
  return n;
}
var PIE_SILL_X = WINDOW_CX;          // 窗台上的派的位置
var PIE_SILL_Y = WINDOW_SILL_Y - 8;  // = 332，派的下沿（py+8）正好紧贴窗台上沿（340）
// 老鼠被放到窗台上之后坐的位置：往左偏一点，避免和窗台上的派叠在一起
// （rat.y 一贯表示"脚底那条线"，所以窗台面 340 对应 rat.y = 339）
var RAT_SILL_POS = { x: WINDOW_CX - 18, y: WINDOW_SILL_Y - 1 };
var PIE_REACH = 72;       // 小偷离派多近才能拾取（窗台派在 y=332、小偷在 y=398，距离 66，留 6px 余量）
var PIE_CLICK_R = 24;     // 点击派的判定半径
var THIEF_CLICK_R = 26;   // 点击小偷的判定半径

// ---------------- 取派的动画（向上伸出双臂抓派，然后收回胸口） ----------------
// 小偷够得着派时不会立刻拿到：先向上伸出双臂去抓（派原地不动），再双手把派收回胸口，
// 动画结束才算"到手"（location = "carried"）。动画期间也算手里有派（hasCarriedPie = true）。
var PIE_LIFT_TIME = 700;  // 取派动画总时长（毫秒）
var PIE_LIFT_CHEST_Y = -6; // 胸口比小偷基准点高多少（派最终收回这里）
var pieLift = { phase: "none", startAt: 0, pie: null, fromX: 0, fromY: 0 };

// ---------------- 门（可开关，原有逻辑保留） ----------------
// style 是画法（见 drawOneDoor）：arch = 拱形门 + 深棕门框；recess = 凹入式门洞里的一扇长方形门
var bakeryDoor   = { x: 210, y: 310, w: 60, h: 70, open: false, style: "arch" };     // 面包店的门
var windmillDoor = { x: 675, y: 310, w: 60, h: 70, open: false, style: "recess" }; // 风车的门（放大到和面包店门等大，中轴仍是 705）
var doors = [bakeryDoor, windmillDoor];

// "待进门"的门编号：点了关着的门后先记住，等小偷走到门前再自动开门
var pendingDoorIndex = -1;

// 每扇门背后的"房子内部"区域（小偷中心走进去 = 进房子，厨师看不见）
var houseInteriors = [
  { x: 210, y: 310, w: 60, h: 70 }, // 面包店门洞内部
  { x: 675, y: 310, w: 60, h: 70 }  // 风车门洞内部
];

var DOOR_TOUCH_DIST = 70; // 门开着时，小偷离门多近才响应点击

// ---------------- 视野说明 ----------------
// 厨师面朝哪边，那一侧的整个半屏都能看见（原有规则不变）：
// 以厨师所在位置的竖直线为分界，背后那一侧永远看不见，没有距离限制。
// 新增：厨师只有在"人在街上、眼睛朝着街道"时才看得见小偷
//       （state 为 patrol / patrolAll，或者 entering 里还没进门、平着走的那段）；
// 藏在房子里/窗口里/竖直钻进房门时，看不见屋外的小偷。
// 小偷这边不变：躲藏（木箱 / 草丛）或在房子门洞里，厨师都看不见。

// ---------------- 场景物体 ----------------
var walls = [];       // 墙体列表：{ x, y, w, h }
var hidingSpots = []; // 圆形躲藏点列表：{ x, y, r }
                      // （原来中间那个"洞"（木桶）已经删掉了，现在这个列表是空的；
                      //   躲藏改由两栋房子之间的长草丛负责，见下方 bush）

// ---------------- 草丛（新）：两栋房子之间那条长灌木丛 ----------------
// 位置：左沿 = 面包店右墙外沿（80 + 340 = 420），右沿 = 风车一层左墙（600），
//       底边压在地面高度 556 上（小偷站进去时脚正好踩在草丛底边）。
// 高度："比小偷稍微矮一点点" —— 小偷从脚底到头顶约 43px，草丛 36px，
//       所以只从他头顶露出一小撮，身体全被草丛挡住。
var BUSH_LEFT = 420;
var BUSH_RIGHT = 600;
var BUSH_BOTTOM = 556;             // 草丛底边
var BUSH_H = 36;                   // 草丛高度（比 43px 的小偷矮一点）
var BUSH_WALK_Y = BUSH_BOTTOM - 16; // 小偷在草丛里走动时用的基准 y（脚底 = y + 16）
var bush = {
  x: BUSH_LEFT,
  y: BUSH_BOTTOM - BUSH_H,         // 顶边 = 520
  w: BUSH_RIGHT - BUSH_LEFT,       // 宽 240
  h: BUSH_H
};
// 两片重叠的云朵状灌木丛（原来是一整条 240 宽的连续草丛）
//   `bush` 仍然是两片合起来的外接矩形（420~600 × 520~556）：点击框（bushClickRect）和躲藏判定
//   （inBush / checkHiding）都只看这个矩形，所以形态变了、玩法没变。
//   左片：420~530，高 36；右片：490~600，高 33。两片在 490~530 这 40px 上重叠，右片画在左片之上。
//   白色勾边：每片沿自己的外轮廓描一圈。画法是"先用白色把整片放大 2px 画一遍，再用绿色盖上去"，
//   露出来的白边只在轮廓外侧。右片是后画的，它在重叠处把左片的白边盖住 ——
//   所以不重叠的地方两片都有白边，重叠处只有右片（前面那片）带白边。
var BUSH_CLOUD_W = 110;                // 每片的宽度
var BUSH_CLOUDS = [
  { x: BUSH_LEFT, y: BUSH_BOTTOM - 36, w: BUSH_CLOUD_W, h: 36, phase: 0 },      // 左片
  { x: BUSH_RIGHT - BUSH_CLOUD_W, y: BUSH_BOTTOM - 33, w: BUSH_CLOUD_W, h: 33, phase: 1.1 }   // 右片（在左片之上）
];
var BUSH_OUTLINE_W = 2;                // 白色勾边的粗细
var BUSH_WHITE  = [255, 255, 255];
var BUSH_DARK   = [58, 142, 62];       // 下半部分（比原来的 46,120,52 亮了一点）
var BUSH_LIGHT  = [78, 172, 78];        // 上半部分（比原来的 62,150,66 亮了一点）
var BUSH_HILITE = [118, 205, 116];     // 顶部受光的小高光（原 96,186,100）
// 云朵状上沿的凸起：每片一组 [{ dx, r }]，buildLevel 里按长度一次性铺好（固定值，不会每帧抖）
var BUSH_BUMPS = [[], []];

// ============================================================
// p5.js 核心函数
// ============================================================

function setup() {
  createCanvas(CANVAS_W, CANVAS_H);
  initSign();          // 木牌 / 木杆的位置按地面线算（要在常量都定义完之后）
  buildLevel();
}

function draw() {
  if (gameState === "start") {
    drawStartScreen();
  } else if (gameState === "play") {
    updateGame();
    drawGame();
  } else if (gameState === "caught") {
    drawCaughtScreen();
  } else if (gameState === "win") {
    drawGame();      // 场景定格在"小偷跑出去"的那一帧
    drawWinScreen(); // 压暗 + 画面中央的通关方框
  }
}

// ============================================================
// 关卡搭建
// ============================================================

function buildLevel() {
  walls = [];
  hidingSpots = [];

  // 面包店墙体：门口（210~270 x 310~380）留门洞
  walls.push({ x: 80,  y: 200, w: 130, h: 180 }); // 门左边的墙
  walls.push({ x: 270, y: 200, w: 150, h: 180 }); // 门右边的墙
  walls.push({ x: 210, y: 200, w: 60,  h: 110 }); // 门上方的墙

  // 风车塔墙体：风车门洞（675~735 x 310~380，和面包店门等大）留门洞
  // 一层轮廓放大到 600~794（比例照原作 1:1，见 drawWindmill），碰撞盒同步放宽，
  // 否则新墙有 60px 是画出来却能穿过去的
  walls.push({ x: 600, y: 218, w: 194, h: 92 });  // 门上方的墙（一层上半 + 二层）
  walls.push({ x: 600, y: 310, w: 75,  h: 70 });  // 门左边的墙
  walls.push({ x: 735, y: 310, w: 59,  h: 70 });  // 门右边的墙

  // 画面底部栅栏，防止小偷走出画面
  walls.push({ x: 0, y: 580, w: CANVAS_W, h: 20 });

  // 原来这里有一个木桶（画面中间那个"洞"），已经删掉：
  // 现在两栋房子之间改放一条长草丛，既能躲也会挡住小偷（见 drawBush / checkHiding）
  buildBushBumps();
}

// 草丛上沿那些云朵状的凸起：按长度均匀铺一排大小略有变化的圆
// （用固定公式算，不用 random，免得每帧重算导致边缘抖动）
// 两端的圆往里收一点，保证这一片的整体长度正好是它自己的宽。
// 结果存进 BUSH_BUMPS[c]：[ { dx, r } ]（dx 是在这一片内的 x，r 是半径）
function buildBushBumps() {
  BUSH_BUMPS = [[], []];
  var step = 22;
  for (var c = 0; c < BUSH_CLOUDS.length; c++) {
    var cl = BUSH_CLOUDS[c], list = [];
    var i = 0;
    for (var x = 20; x <= cl.w - 20; x += step) {
      var r = 17 + 3 * sin(i * 1.7 + cl.phase);   // 14 ~ 20 之间
      var cx = constrain(x, r, cl.w - r);
      list.push({ dx: cx, r: r });
      i++;
    }
    BUSH_BUMPS[c] = list;
  }
}

// ============================================================
// 鼠标点击分发
// ============================================================

// ============================================================
// 鼠标事件入口
// ============================================================
// 注意：这里故意【不】定义 p5 的 mousePressed() / doubleClicked()。
// 点击和双击全屏都由 index.html 里的 window 监听负责，它会用 getBoundingClientRect 把
// 屏幕坐标精确换算成游戏坐标（画布被 CSS 缩放、进全屏之后也是对的）。
// 曾经这里也有一个 mousePressed()，用 p5 的 mouseX / mouseY —— p5 1.9 算坐标时不考虑 CSS 缩放，
// 全屏后是错的。一次点击于是被处理两遍：先对的后到错的，后者离上一次点击超过 15px 绕过了双击过滤，
// 小偷就跑向别处了。（index.html 每次按下只调一次 window.handleGameClick(游戏x, 游戏y)）

function handleGameClick(mx, my) {
  // 过滤双击的第二次按下（全屏切换由 dblclick 事件负责）
  var now = millis();
  var isSecondPress = (now - lastPressTime < 400) &&
                      (abs(mx - lastPressX) < 15) &&
                      (abs(my - lastPressY) < 15);
  lastPressTime = now;
  lastPressX = mx;
  lastPressY = my;

  if (gameState === "start") {
    // 开始界面：标题屏点播放符号 -> 进入任务屏；任务屏画圈动画自动跑完进游戏
    if (startPhase === "title") {
      var btn = startButtonPos();
      var dx = mx - btn.x, dy = my - btn.y;
      if (dx * dx + dy * dy <= 44 * 44) {   // 圆形播放符号的点击区（比视觉半径稍大）
        startPhase = "mission";
        missionStartAt = millis();
      }
    }
    // mission 段不响应点击，等铅笔动画跑完自动进游戏
  } else if (gameState === "play") {
    if (isSecondPress) {
      return;
    }
    // 偷蛋糕进行中：这一小段时间由剧情接管，避免玩家乱点打断（蛋糕仍然可以点，用来提示）
    if (cakeSteal.phase !== "none") {
      if (!tryCakeClick(mx, my)) {
        showFeedback("小偷正在动手，先别乱点");
      }
      return;
    }
    // 风车二层的窗户：点开窗、放纸飞机（互动点，不动小偷）
    if (tryMillWindowClick(mx, my)) {
      return;
    }
    // 落在地上的纸飞机：点一下小偷走过去捡（互动点）
    if (tryPlaneClick(mx, my)) {
      return;
    }
    // 画面最右边那一条（木牌）= "从右边溜走"，优先级最高（那一带本来也没有别的东西可点）
    if (tryExitClick(mx, my)) {
      return;
    }
    // 点击优先级：木箱 -> 老鼠 -> 派/小偷 -> 交派圆圈 -> 橱窗蛋糕 -> 门 -> 普通移动
    if (tryCrateClick(mx, my)) {
      return;
    }
    if (tryRatClick(mx, my)) {
      return;
    }
    if (tryPieClick(mx, my)) {
      return;
    }
    // 正翻进 / 翻出木箱（人在空中）：点小偷本人只算改目的地，不当场放下派
    if (crateFlip.phase === "none" && tryThiefClick(mx, my)) {
      return;
    }
    if (tryBushClick(mx, my)) {
      return;
    }
    if (tryRatSillClick(mx, my)) {
      return;
    }
    if (tryGivePieClick(mx, my)) {
      return;
    }
    if (tryCakeClick(mx, my)) {
      return;
    }
    if (tryDoorInteraction(mx, my)) {
      return;
    }
    setThiefTarget(mx, my);
  } else if (gameState === "caught") {
    if (isSecondPress) {
      return;
    }
    // 失败界面：点击重置关卡
    resetLevel();
    gameState = "play";
    showFeedback("重新开始！");
  } else if (gameState === "win") {
    if (isSecondPress) {
      return;
    }
    // 通关界面：点击再来一局
    resetLevel();
    gameState = "play";
    showFeedback("这一票干得漂亮！再来一次？");
  }
}

// ============================================================
// 小偷移动（原有逻辑，仅加了"取消木箱躲藏"）
// ============================================================

function setThiefTarget(mx, my) {
  // 任何新的移动指令都会让小偷离开木箱躲藏状态
  cancelCrateHiding();
  // 玩家改点别的地方了：取消之前"点了门正在走过去"的进门流程
  pendingDoorIndex = -1;
  // 同时取消"走去给小男孩送派"的流程
  pendingGive = false;
  // 以及"走过去捡纸飞机"的流程
  cancelPlanePick();

  var tx = constrain(mx, THIEF_R, CANVAS_W - THIEF_R);
  var ty = constrain(my, GROUND_TOP + THIEF_R, CANVAS_H - THIEF_R);
  thief.targetX = tx;
  thief.targetY = ty;
  thief.moving = true;
  showFeedback("小偷走向目标位置");
}

// 离开木箱躲藏。各处点击处理都是"先调这个，再设目标"：
//   · 人在箱子里 -> 不再是瞬间挪出来，而是先翻出去（翻完落地后再走向调用方设的目标）
//   · 正在往箱子里翻（空中）-> 记下来，落进箱子后马上再翻出来，走向新目标
//   · 已经在往外翻 -> 什么都不用做，调用方改目标即可
//   · 既不在箱子里也没在翻 -> 只清掉"要去箱子"的念头
function cancelCrateHiding() {
  crateWant = "none";
  if (crateFlip.phase === "in") {
    crateFlip.leaveAfter = true;
    return;
  }
  if (crateFlip.phase === "out") {
    return;
  }
  if (!thief.hidingInCrate) {
    return;
  }
  thief.hidingInCrate = false;
  startCrateFlip("out");
}

// 开始一次空翻。kind = "in"（落脚点 -> 箱心）或 "out"（箱心 -> 落脚点）
function startCrateFlip(kind) {
  crateFlip.phase = kind;
  crateFlip.startAt = millis();
  crateFlip.fromX = thief.x;
  crateFlip.fromY = thief.y;
  crateFlip.toX = kind === "in" ? crateCX : CRATE_OUT_X;
  crateFlip.toY = kind === "in" ? crateCY : CRATE_OUT_Y;
  crateFlip.dir = crateFlip.toX >= crateFlip.fromX ? 1 : -1;   // 朝哪边翻：顺着手的方向前滚
  resetThiefPath();     // 这一段由 updateCrateFlip 直接改坐标，折线路径作废，翻完落地再按目标重算
  if (kind === "in") {
    thief.moving = false;
  } else {
    // 翻出去之后还要接着走：对外保持"正在赶路"，送派 / 进门 / 甩老鼠这些流程才会等他落地
    thief.moving = true;
  }
}

// 每帧推进空翻（moveThief 开头调用；翻的过程中普通移动整个跳过）
function updateCrateFlip() {
  var t = (millis() - crateFlip.startAt) / 1000;
  var leapT0 = CRATE_FLIP_DUCK_T;
  var leapT1 = leapT0 + CRATE_FLIP_LEAP_T;
  if (t < leapT0) {
    return;                       // 蓄力：位置不动
  }
  if (t < leapT1) {
    // 空中：沿抛物线飞
    var u = (t - leapT0) / CRATE_FLIP_LEAP_T;
    thief.x = crateFlip.fromX + (crateFlip.toX - crateFlip.fromX) * u;
    thief.y = crateFlip.fromY + (crateFlip.toY - crateFlip.fromY) * u - CRATE_FLIP_H * 4 * u * (1 - u);
    return;
  }
  // 到了：落进箱子 / 落在箱旁
  thief.x = crateFlip.toX;
  thief.y = crateFlip.toY;
  if (t < leapT1 + CRATE_FLIP_LAND_T) {
    if (crateFlip.phase === "in") {
      thief.hidingInCrate = true;     // 人已经落到箱子后面，厨师看不见了
    }
    return;
  }
  var wasIn = crateFlip.phase === "in";
  crateFlip.phase = "none";
  if (wasIn) {
    // 翻进来了：人落定在箱心
    thief.hidingInCrate = true;
    thief.x = crateCX;
    thief.y = crateCY;
    resetThiefPath();
    if (crateFlip.leaveAfter) {
      // 空中的时候玩家点了别处：一落进箱子就再翻出去（目标保留玩家点的那里，不能被箱心盖掉）
      crateFlip.leaveAfter = false;
      showFeedback("小偷刚翻进木箱，又翻了出来");
      cancelCrateHiding();
    } else {
      // 站定在箱心，保持躲藏
      thief.targetX = crateCX;
      thief.targetY = crateCY;
      thief.moving = false;
      showFeedback("小偷翻进了木箱");
    }
  } else {
    // 翻出来了：目标早由点击处理设好了，现在接着走过去
    thief.moving = true;
    resetThiefPath();
    showFeedback("小偷从木箱里翻了出来");
  }
}

// 玩家点了木箱、人也走到了落脚点：开始往箱子里翻（在 updateGame 里每帧检查）
function checkCrateArrival() {
  if (crateWant !== "in" || crateFlip.phase !== "none" || thief.hidingInCrate) {
    return;
  }
  if (thief.moving) {
    return;
  }
  if (Math.abs(thief.x - CRATE_OUT_X) > 0.6 || Math.abs(thief.y - CRATE_OUT_Y) > 0.6) {
    crateWant = "none";           // 站的地方不是落脚点（被墙挡住了）：这次作废
    return;
  }
  crateWant = "none";
  crateFlip.leaveAfter = false;
  pendingDoorIndex = -1;
  pendingGive = false;
  cancelPlanePick();
  startCrateFlip("in");
  showFeedback("小偷纵身翻向木箱");
}

// ============================================================
// 逃跑 / 通关
//   拿到橱窗里的三层蛋糕之后，点画面最右边那一条 -> 小偷抱着蛋糕
//   从右边跑出画面 -> 通关（gameState = "win"，中央弹方框 + 蛋糕）。
//   没拿到蛋糕就点：只提示"先拿蛋糕"，小偷留在场上（不许空手跑）。
// ============================================================

// 点到画面最右边那一条了吗
function inExitZone(mx) {
  return mx >= CANVAS_W - EXIT_ZONE_W;
}

// 处理"点最右边想溜走"。返回 true 表示这次点击被消费
function tryExitClick(mx, my) {
  if (!inExitZone(mx)) {
    return false;
  }
  if (escape.active) {
    showFeedback("小偷正抱着蛋糕往画面外冲");
    return true;
  }
  if (!cake.stolen) {
    showFeedback("橱窗里的三层蛋糕还没到手，现在跑就白忙一趟");
    return true;
  }
  // 人不在街面上（躲着 / 在店里）时先别跑，否则会从墙里穿出去
  if (thief.inBakery) {
    showFeedback("先溜出面包店，站到街上再跑");
    return true;
  }
  if (thief.inHouse) {
    showFeedback("先走出房子再跑");
    return true;
  }
  if (thief.hidingInCrate) {
    showFeedback("先钻出木箱再跑");
    return true;
  }
  // 正翻进 / 翻出木箱（人还在空中）：等落地再跑
  if (crateFlip.phase !== "none") {
    showFeedback("等小偷落地再跑");
    return true;
  }
  if (thief.inBush) {
    showFeedback("先从草丛里出来再跑");
    return true;
  }
  beginEscape();
  return true;
}

// 开始逃跑：清掉一切"正在做别的事"的排队动作，然后一路往右跑
function beginEscape() {
  escape.active = true;
  escape.startAt = millis();
  thief.hiding = false;
  thief.moving = false;        // 目标点标记别留在之前的落点上
  thief.targetX = thief.x;
  thief.targetY = thief.y;
  resetThiefPath();
  pendingDoorIndex = -1;
  pendingGive = false;
  cancelPlanePick();
  showFeedback("小偷抱着三层蛋糕，撒腿往画面右边跑！");
}

// 逃跑中每帧推进一步：直线往右，跑出画面右边就是通关
function updateEscape() {
  thief.x = thief.x + THIEF_ESCAPE_SPEED;
  if (thief.x > CANVAS_W + 40) {
    escape.active = false;
    gameState = "win";         // 蛋糕已经得手 -> 胜利，游戏结束
    winShownAt = millis();
  }
}

function moveThief() {
  // 逃跑冲刺：抱着蛋糕往画面右边跑，不管墙也不管折线路径（这一段由 updateEscape 全权接管）
  if (escape.active) {
    updateEscape();
    return;
  }

  // 翻进 / 翻出木箱：这一段坐标由 updateCrateFlip 直接改，普通移动整个跳过
  if (crateFlip.phase !== "none") {
    updateCrateFlip();
    return;
  }

  // 偷蛋糕的"店里"这一段要穿墙（橱窗后面本来就在墙里），
  // 由 updateCakeSteal 直接改坐标，这里跳过普通移动
  if (cakeSteal.phase === "walkIn" || cakeSteal.phase === "stealing" || cakeSteal.phase === "leave") {
    return;
  }

  // 目标一变（任何地方直接改 thief.targetX / targetY）就重算折线路径
  if (thief.pathTx === null || thief.targetX !== thief.pathTx || thief.targetY !== thief.pathTy) {
    thief.pathTx = thief.targetX;
    thief.pathTy = thief.targetY;
    thief.path = buildThiefPath(thief.targetX, thief.targetY);
    thief.pathIndex = 0;
    thief.blockedFrames = 0;
  }

  // 逐段推进：每一段只沿一个轴移动。走到点位那一帧只做"吸附"，不接着走下一段，
  // 这样任何一帧的画面位移都严格只在一个轴上（不会在拐角处出现小斜线）
  var guard = 0;
  while (thief.pathIndex < thief.path.length && guard < 8) {
    guard++;
    var t = thief.path[thief.pathIndex];
    var dx = t.x - thief.x;
    var dy = t.y - thief.y;
    var d = sqrt(dx * dx + dy * dy);

    if (d < THIEF_SPEED) {
      // 这一段的点到了：吸附上去，下一帧再走下一段
      thief.x = t.x;
      thief.y = t.y;
      thief.pathIndex = thief.pathIndex + 1;
      thief.blockedFrames = 0;
      break;
    }

    var stepX = (dx / d) * THIEF_SPEED;
    var stepY = (dy / d) * THIEF_SPEED;
    var beforeX = thief.x;
    var beforeY = thief.y;
    tryMoveThief(stepX, stepY);
    if (thief.x === beforeX && thief.y === beforeY) {
      // 撞墙：这一帧原地不动。连着卡住太久就放弃这一段，
      // 免得永远贴在某堵墙前面（正常路线不会触发，是兜底）
      thief.blockedFrames = thief.blockedFrames + 1;
      if (thief.blockedFrames > 20) {
        thief.pathIndex = thief.pathIndex + 1;
        thief.blockedFrames = 0;
      }
    } else {
      thief.blockedFrames = 0;
    }
    break;
  }

  if (thief.pathIndex >= thief.path.length) {
    thief.moving = false;
  }
}

// 把小偷的走路路线拆成折线（全程轴对齐，不出斜线）：
//   1. 竖直走到小男孩所在的那条水平线（THIEF_LANE_Y）
//   2. 沿这条线左/右走到点击处所在的竖直位置
//   3. 再竖直走到点击处
// 几个例外，避免"绕一大圈"看起来很傻：
//   · 已经和目标在同一条竖线上 -> 直接竖直走过去
//   · 起点和终点都在这条线下方（比如木箱旁的小挪动）-> 先竖直到目标高度，再水平过去
//   · 起点和终点都在这条线上方（门前那条街 / 门洞里）-> 不再先退回走动线：
//       在门洞里、目标也在同一个门洞里 -> 在门洞里直接挪过去
//       其他 -> 在两者较低的那条水平线上直接横着走，再竖直到位（在门洞里的话先下到门前那条线）
//   （从门洞里出来、目标在走动线下方 -> 照旧先走出门到走动线上，出门本来就是往下走）
function buildThiefPath(tx, ty) {
  var path = [];
  if (abs(tx - thief.x) < 0.5) {
    path.push({ x: tx, y: ty });
  } else if (thief.y > THIEF_LANE_Y && ty > THIEF_LANE_Y) {
    path.push({ x: thief.x, y: ty });
    path.push({ x: tx, y: ty });
  } else if (thief.y < THIEF_LANE_Y && ty < THIEF_LANE_Y) {
    var inDoorway = thief.y < GROUND_TOP + THIEF_R + 2;        // 圆身子已经探进房子那一截 = 站在门洞里
    if (inDoorway && sameDoorwayColumn(thief.x, tx)) {
      // 同一个门洞里挪：先竖直到目标高度，再横着过去
      path.push({ x: thief.x, y: ty });
      path.push({ x: tx, y: ty });
    } else {
      var hy = Math.max(thief.y, ty);                            // 两者较低的那条水平线
      if (inDoorway) hy = Math.max(hy, GROUND_TOP + THIEF_R + 4);   // 从门洞里出来：先下到门前那条线再横着走
      if (Math.abs(hy - thief.y) > 0.5) path.push({ x: thief.x, y: hy });
      path.push({ x: tx, y: hy });
      path.push({ x: tx, y: ty });
    }
  } else {
    path.push({ x: thief.x, y: THIEF_LANE_Y });
    path.push({ x: tx, y: THIEF_LANE_Y });
    path.push({ x: tx, y: ty });
  }
  return path;
}

// 两个 x 是不是都落在同一扇门的门洞宽度里（门洞两侧要给小偷的圆身子留出半径）
function sameDoorwayColumn(x1, x2) {
  for (var i = 0; i < doors.length; i++) {
    var c = doors[i].x + doors[i].w / 2, half = doors[i].w / 2 - THIEF_R;
    if (abs(x1 - c) <= half + THIEF_R && abs(x2 - c) <= half) return true;
  }
  return false;
}

// 直接改坐标的地方（穿墙走、钻木箱）要把折线路径作废，下一帧按新目标重算
function resetThiefPath() {
  thief.path = [];
  thief.pathIndex = 0;
  thief.pathTx = null;
  thief.pathTy = null;
  thief.blockedFrames = 0;
}

function tryMoveThief(stepX, stepY) {
  var newX = thief.x + stepX;
  var newY = thief.y + stepY;
  if (!isHittingWall(newX, newY)) {
    thief.x = newX;
    thief.y = newY;
  }
}

// 圆形小偷 vs 矩形墙/关着的门 的碰撞检测（原有逻辑）
function isHittingWall(px, py) {
  for (var i = 0; i < walls.length; i++) {
    var w = walls[i];
    var closestX = constrain(px, w.x, w.x + w.w);
    var closestY = constrain(py, w.y, w.y + w.h);
    var dx = px - closestX;
    var dy = py - closestY;
    if (dx * dx + dy * dy < THIEF_R * THIEF_R) {
      return true;
    }
  }
  // 关闭状态的门也算墙
  for (var j = 0; j < doors.length; j++) {
    var d = doors[j];
    if (!d.open) {
      var dClosestX = constrain(px, d.x, d.x + d.w);
      var dClosestY = constrain(py, d.y, d.y + d.h);
      var ddx = px - dClosestX;
      var ddy = py - dClosestY;
      if (ddx * ddx + ddy * ddy < THIEF_R * THIEF_R) {
        return true;
      }
    }
  }
  return false;
}

// ============================================================
// 木箱躲藏（新增）
// ============================================================

// 处理点击木箱。返回 true 表示这次点击被木箱消费了
function tryCrateClick(mx, my) {
  // 点的不是木箱区域 -> 不拦截
  if (!pointInRect(mx, my, crate)) {
    return false;
  }

  // 正在往箱子里翻：让他翻完
  if (crateFlip.phase === "in") {
    showFeedback("小偷正翻向木箱呢");
    return true;
  }

  // 在箱子里点木箱本身：翻出来，站在箱子右侧的落脚点
  if (thief.hidingInCrate) {
    cancelCrateHiding();          // -> 开始往外翻
    pendingDoorIndex = -1;
    pendingGive = false;
    thief.targetX = CRATE_OUT_X;
    thief.targetY = CRATE_OUT_Y;
    thief.moving = true;
    showFeedback("小偷从木箱里翻了出来");
    return true;
  }

  // 人在箱子外：不管多远，都先走到箱子右侧的落脚点，站定后直接翻进去（见 checkCrateArrival）
  crateFlip.leaveAfter = false;
  crateWant = "in";
  pendingDoorIndex = -1;
  pendingGive = false;
  cancelPlanePick();
  thief.targetX = CRATE_OUT_X;
  thief.targetY = CRATE_OUT_Y;
  thief.moving = true;
  showFeedback("小偷走向木箱，到了就翻进去");
  return true;
}

// ============================================================
// 草丛：点草丛 -> 小偷走进草丛；已经在里面时，点草丛左右挪
// 草丛里的位置统一吸附到 "BUSH_WALK_Y" 这条走动线上（深度固定，
// 这样他始终只从草丛顶端露出一点点脑袋），x 跟随点击位置
// ============================================================

// 草丛的点击框：比画出来的略微高一点，好点中
function bushClickRect() {
  return { x: bush.x, y: bush.y - 8, w: bush.w, h: bush.h + 14 };
}

function tryBushClick(mx, my) {
  if (!pointInRect(mx, my, bushClickRect())) {
    return false;
  }
  // 进草丛也算"离开木箱 / 放弃进门和送派"
  cancelCrateHiding();
  pendingDoorIndex = -1;
  pendingGive = false;

  var wasIn = thief.inBush;
  thief.targetX = constrain(mx, bush.x + 12, bush.x + bush.w - 12);
  thief.targetY = BUSH_WALK_Y;
  thief.moving = true;
  showFeedback(wasIn ? "小偷在草丛里挪了挪（还是看不见）" : "小偷钻进草丛，藏起来了");
  return true;
}

// ============================================================
// 门：一键进门（原有逻辑保留，加了点击反馈）
// ============================================================

function tryDoorInteraction(mx, my) {
  for (var i = 0; i < doors.length; i++) {
    if (handleOneDoor(doors[i], houseInteriors[i], mx, my, i)) {
      return true;
    }
  }
  return false;
}

function handleOneDoor(d, interior, mx, my, doorIndex) {
  // ---- 门开着：点歪出去的门板竖条 = 关门（小偷要站得够近；小偷在门洞里时不允许关）----
  if (d.open) {
    var leafLeft = d.x + d.w;
    var doorCX0 = d.x + d.w / 2, doorCY0 = d.y + d.h / 2;
    var near0 = Math.hypot(thief.x - doorCX0, thief.y - doorCY0) <= DOOR_TOUCH_DIST;
    if (mx >= leafLeft && mx <= leafLeft + 20 && my >= d.y && my <= d.y + d.h) {
      if (near0 && !isThiefInRect(interior)) {
        d.open = false;
        showFeedback("门关上了");
        return true;
      }
      return false;
    }
  }

  // ---- 点门洞（门关着 / 开着都一样）：不管小偷在哪儿，直接走进去 ----
  //   门关着的话，人一走到门口门就自动打开，不用先在门前停一下、也不用再点第二下；
  //   已经站在门前也是直接进，不会先退到街上再重新走回来（见 buildThiefPath）
  if (pointInRect(mx, my, d)) {
    startDoorEntry(d, doorIndex);
    return true;
  }

  return false;
}

// 点门洞：记住这扇门，目标直接设成门洞中心，小偷自己走过去走进去
function startDoorEntry(d, doorIndex) {
  pendingDoorIndex = doorIndex;
  pendingGive = false;
  cancelCrateHiding();
  thief.targetX = d.x + d.w / 2;
  thief.targetY = d.y + d.h / 2;
  thief.moving = true;
  showFeedback(d.open ? "小偷走进房子" : "小偷走向门口，到了就推门进去");
}

// 一键进门第二步：人一走到门口（门洞下沿、圆身子还没碰到门板）就把门打开，接着往里走；
// 走进门洞中心后这次"进门"才算结束
function checkDoorEntry() {
  if (pendingDoorIndex < 0) {
    return;
  }
  var d = doors[pendingDoorIndex];
  if (!d.open && thief.y <= d.y + d.h + THIEF_R + 6 && abs(thief.x - (d.x + d.w / 2)) <= d.w / 2) {
    d.open = true;
    showFeedback("门开了，小偷走进房子");
  }
  if (!thief.moving) {
    pendingDoorIndex = -1;
  }
}

function pointInRect(px, py, r) {
  return px >= r.x && px <= r.x + r.w &&
         py >= r.y && py <= r.y + r.h;
}

function isThiefInRect(r) {
  return pointInRect(thief.x, thief.y, r);
}

// ============================================================
// 新剧情：偷橱窗里的三层蛋糕
// 厨师走到屋外、正忙着往小男孩那边去的时候（见 isCakeChance：
// exiting 出门中 / toBoyScold 走向男孩 / scolding 正在骂），
// 点橱窗里的蛋糕 -> 小偷走到面包店门口、开门进屋、穿墙走到橱窗后面，
// 踮脚 + 轻微前倾 + 伸出双臂，70% 处蛋糕消失，然后溜出店门。
// 全过程只要厨师回到屋内（y < 380），就当场被发现。
// ============================================================

// 蛋糕在橱窗里的矩形（点击判定用，略微放宽一点好点中）
function getCakeRect() {
  var baseY = displayWindow.y + displayWindow.h - 12; // 托盘底座高度
  return { x: DISP_CX - 30, y: baseY - 58, w: 60, h: 64 };
}

// 现在是不是"偷蛋糕的机会窗口"：厨师已经出了门，并且正忙着往小男孩那边去
//   exiting     刚出门、正往街上走
//   toBoyScold  正走向小男孩（要去骂他）
//   scolding    已经骂起来了
// 原来只认 scolding，厨师一出门口玩家点蛋糕就会被拒（还提示"厨师还在店里"，
// 可他明明已经出来了）；现在没走到小男孩面前之前点也算数，第一次点就能
// 触发整条"进屋 -> 拿到蛋糕 -> 走出门"的流程。
function isCakeChance() {
  // 小偷要溜进店里，得趁厨师彻底走出房子之后（y >= 380 = 人已经在墙外）。
  // 他"正往门外走"的那一段还在屋里，小偷这时候钻进门会跟他撞个正着
  //（小偷速度 3.27 之后，从街上摸到店门只要 1 秒多，这个区别变得很关键）。
  if (baker.state === "exiting") {
    return baker.y >= 380;
  }
  return baker.state === "toBoyScold" || baker.state === "scolding";
}

// 点击橱窗里的蛋糕。返回 true 表示这次点击被蛋糕消费了
function tryCakeClick(mx, my) {
  if (!pointInRect(mx, my, getCakeRect())) {
    return false;
  }
  if (cake.stolen) {
    showFeedback("橱窗里的蛋糕已经被偷走了");
    return true;
  }
  if (cakeSteal.phase !== "none") {
    showFeedback("小偷正在动手，别急");
    return true;
  }
  if (!isCakeChance()) {
    // 厨师还在屋里、还在往门外走，或者正在门口那条街上来回巡逻
    if (baker.state === "exiting") {
      showFeedback("他还在往门外走，等他出了房子再动手");
    } else if (baker.state === "chasingRat" || baker.state === "chasingInside" ||
               baker.state === "chasingOut" || baker.state === "offscreen") {
      showFeedback("厨师正忙着追老鼠，现在没空管橱窗");
    } else if (baker.state === "patrol" || baker.state === "patrolAll") {
      showFeedback("厨师还在门口巡逻，等他往小男孩那边走过去再动手");
    } else {
      showFeedback("厨师还在店里，等他出去责骂小男孩时再来");
    }
    return true;
  }
  beginCakeSteal();
  return true;
}

// 开始偷蛋糕：先走向面包店门前（门关着的话到门口自动开）
function beginCakeSteal() {
  cakeSteal.phase = "toDoor";
  cakeSteal.startAt = 0;
  thief.inBakery = false;
  cancelCrateHiding();
  pendingDoorIndex = -1; // 别和"一键进门"流程打架
  pendingGive = false;
  thief.targetX = BAKER_DOOR_OUT.x;
  thief.targetY = BAKER_DOOR_OUT.y;
  thief.moving = true;
  showFeedback("趁厨师还没回头，小偷悄悄摸向面包店");
}

// 直线走一步（不做碰撞）：店里那段路本来就在墙里，只能用这个
function stepThiefTowards(tx, ty, speed) {
  resetThiefPath(); // 坐标被直接改了，折线队列作废
  var dx = tx - thief.x;
  var dy = ty - thief.y;
  var d = sqrt(dx * dx + dy * dy);
  if (d <= speed) {
    thief.x = tx;
    thief.y = ty;
    return true;
  }
  thief.x = thief.x + (dx / d) * speed;
  thief.y = thief.y + (dy / d) * speed;
  return false;
}

// 每帧推进偷蛋糕流程（放在 moveThief 之后调用）
function updateCakeSteal() {
  var now = millis();

  if (cakeSteal.phase === "toDoor") {
    // 走到门外落脚点 -> 开门 -> 走进门洞
    if (!thief.moving) {
      bakeryDoor.open = true;
      thief.targetX = BAKER_DOOR_IN.x;
      thief.targetY = BAKER_DOOR_IN.y;
      thief.moving = true;
      cakeSteal.phase = "entering";
      showFeedback("店门开了，小偷溜进面包店");
    }
    return;
  }

  if (cakeSteal.phase === "entering") {
    // 站到门洞内侧 -> 开始穿墙走向橱窗后面
    if (!thief.moving) {
      thief.inBakery = true;
      cakeSteal.phase = "walkIn";
    }
    return;
  }

  if (cakeSteal.phase === "walkIn") {
    if (stepThiefTowards(CAKE_STEAL_SPOT.x, CAKE_STEAL_SPOT.y, THIEF_SPEED)) {
      cakeSteal.phase = "stealing";
      cakeSteal.startAt = now;
      showFeedback("小偷踮起脚，伸手去够橱窗里的蛋糕");
    }
    return;
  }

  if (cakeSteal.phase === "stealing") {
    var p = (now - cakeSteal.startAt) / CAKE_ANIM_TIME;
    // 手伸到的那一刻蛋糕消失
    if (p >= CAKE_CATCH_RATIO && !cake.stolen) {
      cake.stolen = true;
      cakeSteal.caughtAt = now;
      showFeedback("三层蛋糕到手了！托盘空了");
    }
    if (now - cakeSteal.startAt >= CAKE_ANIM_TIME) {
      cakeSteal.phase = "leave";
      showFeedback("小偷抱着蛋糕往外溜");
    }
    return;
  }

  if (cakeSteal.phase === "leave") {
    // 从橱窗后面走回门洞内侧
    if (stepThiefTowards(BAKER_DOOR_IN.x, BAKER_DOOR_IN.y, THIEF_SPEED)) {
      thief.inBakery = false;
      cakeSteal.phase = "out";
      thief.targetX = BAKER_DOOR_OUT.x;
      thief.targetY = BAKER_DOOR_OUT.y;
      thief.moving = true;
    }
    return;
  }

  if (cakeSteal.phase === "out") {
    // 走出店门，流程结束
    if (!thief.moving) {
      bakeryDoor.open = false; // 顺手把门带上
      cakeSteal.phase = "none";
      showFeedback("小偷溜出店门，带着蛋糕躲回街角");
    }
  }
}

// ============================================================
// 厨师剧情状态机（新增，替代原来的固定路线巡逻）
// 移动方式与原来的巡逻一致：朝目标点匀速直线走，视野规则不变
// ============================================================

// 每帧更新厨师。各阶段含义：
//   hidden        藏在房子里（画面上看不到），等 hiddenUntil 到点
//   toWindow      在屋内水平移动到窗户位置（经过窗户时上半身可见）
//   placing       在窗户里放派（上半身可见），停留 PLACE_TIME 后离开
//   leavingWindow 屋内移回藏身处，离开窗户视野
//   waitingPickup 藏在屋里，等窗台上的派被拿走
//   waitingExit   派被拿走了，等 EXIT_DELAY 后出来
//   passWindow    屋内走向窗户（"经过窗户"，可见）
//   pausing       在窗户处停 WINDOW_PAUSE 秒
//   exiting       从窗户走到门洞再走出房门（路过门洞时可见）
//   patrol        在房前左右巡逻（左右各两次），此时能看见小偷
//   toBoyScold    巡逻中触发剧情：走向小男孩身前（要责骂他）
//   scolding      责骂小男孩（15 秒，头部前方有摇摆锯齿线 + 红色感叹号）
//   entering      巡逻完/责骂完走回房门进屋，然后等 REENTER_DELAY 再去窗户放派
//                 （在街面上平着走回门口的那段，回头看见小偷也算被抓，
//                   判定见 bakerWatchingStreet）
//   chasingRat    巡逻中看见窗台上的老鼠：斜线冲过去
//   chasingInside 端派时（toWindow / placing）撞见窗台上的老鼠：
//                 把派丢下，从房门冲出去（chasingOut 的前一段）
//   chasingOut    追着逃跑的老鼠跑向画面左边，老鼠跑没了就一路追出画面
//   offscreen     跑出画面，等 15 秒
//   comingBack    从画面左边走回来，然后接着巡逻
function updateBaker() {
  var now = millis();

  if (baker.state === "hidden") {
    // 藏在屋里等时间到（开局 5 秒 / 进门后 2 秒）
    if (now >= baker.hiddenUntil) {
      beginToWindow();
    }
  } else if (baker.state === "toWindow") {
    // 端着派往窗口走的路上，如果窗台上正坐着老鼠：派一丢，立刻改去追
    if (bakerSeesRatAtWindow()) {
      beginDropPieChase();
    } else if (moveAlongWaypoints()) {
      beginPlacing();
    }
  } else if (baker.state === "placing") {
    // 在窗口放派时撞见老鼠：手里的派丢下不管（已经放上窗台的那个就留在那儿），
    // 人跟着从房门冲出去
    if (bakerSeesRatAtWindow()) {
      beginDropPieChase();
    } else if (now >= baker.stateTimer) {
      // 放派停留一会儿
      beginLeavingWindow();
    }
  } else if (baker.state === "leavingWindow") {
    if (moveAlongWaypoints()) {
      if (baker.pendingExit) {
        // 放派过程中派就被拿走了：直接进入"准备出门"的等待
        beginWaitingExit();
      } else {
        // 正常：藏在屋里，等派被拿走
        baker.state = "waitingPickup";
      }
    }
  } else if (baker.state === "waitingPickup") {
    // 什么都不做，等 tryPieClick 里的 onSillPieTaken() 触发
  } else if (baker.state === "waitingExit") {
    if (now >= baker.stateTimer) {
      beginPassWindow();
    }
  } else if (baker.state === "passWindow") {
    if (moveAlongWaypoints()) {
      beginPausing();
    }
  } else if (baker.state === "pausing") {
    if (now >= baker.stateTimer) {
      beginExiting();
    }
  } else if (baker.state === "exiting") {
    if (moveAlongWaypoints()) {
      if (baker.allRangePatrol) {
        beginPatrolAll();   // 蛋糕被偷之后：出门就一直走整条街
      } else {
        beginPatrol();
      }
    }
  } else if (baker.state === "noticing") {
    // 站在橱窗前看着空托盘：先走过去，站定后冒 2 秒红色感叹号
    if (baker.stateTimer === 0) {
      // 还在走向橱窗：走到的这一帧开始计时
      if (moveAlongWaypoints()) {
        baker.stateTimer = millis() + NOTICE_TIME;
      }
    } else if (now >= baker.stateTimer) {
      // 感叹完直接出门，之后整条街循环巡逻（不再回家放派）
      beginExitingAll();
    }
  } else if (baker.state === "patrolAll") {
    // 整条街无限来回：仍然会顺手责骂拿着派的小男孩，
    // 但走完一趟不会回家放派，而是掉头继续走
    if (bakerCanSpotRat()) {
      beginChaseRat();          // 先看见窗台上的老鼠：扔下巡逻去追
    } else if (canStartScold()) {
      beginToBoyScold();
    } else if (moveAlongWaypoints()) {
      // 到这一端了：掉头走向另一端（队列里始终只有一个目标，永不结束）
      var nextX = (baker.x > (FULL_PATROL_LEFT + FULL_PATROL_RIGHT) / 2)
        ? FULL_PATROL_LEFT
        : FULL_PATROL_RIGHT;
      baker.wp = [{ x: nextX, y: PATROL_Y }];
      baker.wpIndex = 0;
    }
  } else if (baker.state === "patrol") {
    // 巡逻中每帧检查两件事（老鼠优先于责骂）
    if (bakerCanSpotRat()) {
      beginChaseRat();          // 看见窗台上的老鼠：斜线冲过去
    } else if (canStartScold()) {
      // 触发"责骂小男孩"剧情（三条件同时满足）
      beginToBoyScold();
    } else if (moveAlongWaypoints()) {
      beginEntering();
    }
  } else if (baker.state === "chasingRat") {
    // 沿斜线用更快的速度直冲窗台；冲到近处老鼠就跳下来
    var arrived = moveAlongWaypoints(BAKER_CHASE_SPEED);
    if (rat.state === "onSill" && distToRat() <= RAT_DIVE_DIST) {
      beginRatDive();
    } else if (arrived) {
      // 老鼠已经不在窗台上了（比如被别的操作带走），直接转成"追出去"
      beginChaseOut();
    }
  } else if (baker.state === "chasingInside") {
    // 从窗户边一路冲出房门（这段也用追的速度，看起来就是"撂下派就走"）
    if (moveAlongWaypoints(BAKER_CHASE_SPEED)) {
      beginChaseOut();          // 出了门就交给"追出去"接着往画面左边跑
    }
  } else if (baker.state === "chasingOut") {
    // 追着逃跑的老鼠往画面左边跑；老鼠跑没了就一路追出画面
    var chaseX = (rat.state === "diving" || rat.state === "fleeing") ? rat.x : CHASE_OFFSCREEN_X;
    // y 只跟老鼠的 x 走，不跟它跳下来的空中轨迹：老鼠 diving 时 y 会到 340 多，
    // 厨师要是照着那个 y 跑就会钻进墙上的窗洞/橱窗里（被裁剪成半个人）。
    // 厨师始终贴在街面上跑，最低到 PATROL_Y，保证 y >= 380 一直画全身。
    var chaseY = PATROL_Y;
    moveBakerStraight(chaseX, chaseY, BAKER_CHASE_SPEED);
    if (baker.x <= CHASE_OFFSCREEN_X + 0.01) {   // 留浮点容差：逐帧步进可能停在 -39.999…，严格 <= 会永远卡在 chasingOut
      beginBakerOffscreen();
    }
  } else if (baker.state === "offscreen") {
    // 已经跑出画面：等 15 秒再从左边回来
    if (now >= baker.stateTimer) {
      beginBackFromLeft();
    }
  } else if (baker.state === "comingBack") {
    // 从画面左边走进来，走到街面上之后接着巡逻
    if (moveAlongWaypoints()) {
      if (baker.allRangePatrol) {
        beginPatrolAll();
      } else {
        beginPatrol();
      }
    }
  } else if (baker.state === "toBoyScold") {
    // 正在走向小男孩身前
    if (moveAlongWaypoints()) {
      beginScolding();
    }
  } else if (baker.state === "scolding") {
    // 责骂中：一直面向右边，到时间后左转返回房子
    baker.facing = 0; // 0 弧度 = 面朝右
    if (now >= baker.stateTimer) {
      // 剧情收尾：小男孩把派放到地上、跑回风车、门在身后关上
      beginBoyReturn();
      // 返回房子：复用"巡逻完回家"的流程（开门 -> 走进屋 -> 关门 -> 再放派）
      beginEntering();
    }
  } else if (baker.state === "entering") {
    if (moveAlongWaypoints()) {
      beginHiddenAfterPatrol();
    }
  }
}

// 通用移动：依次走 baker.wp 里的路径点，全部走完返回 true
// （和原来的巡逻移动一样：朝目标点匀速直线走，facing 跟随移动方向）
// speed 可选：不传就用巡逻速度 BAKER_SPEED，追老鼠时传 BAKER_CHASE_SPEED
function moveAlongWaypoints(speed) {
  var sp = (speed === undefined) ? BAKER_SPEED : speed;
  if (baker.wpIndex >= baker.wp.length) {
    // 队列已经走空：再被调用就当"走完了"处理，不要返回 true 后又去读 wp[i]；
    // 这样即使某个阶段站定后仍在每帧调用本函数，也只是空转，不会崩
    return true;
  }
  var t = baker.wp[baker.wpIndex];
  var dx = t.x - baker.x;
  var dy = t.y - baker.y;
  var dist = sqrt(dx * dx + dy * dy);

  if (dist < sp) {
    baker.x = t.x;
    baker.y = t.y;
    baker.wpIndex = baker.wpIndex + 1;
    if (baker.wpIndex >= baker.wp.length) {
      return true; // 这一阶段的路走完了
    }
    return false;
  }
  baker.facing = atan2(dy, dx);
  baker.x = baker.x + (dx / dist) * sp;
  baker.y = baker.y + (dy / dist) * sp;
  return false;
}

// ---- 各阶段的开始函数 ----

function beginToWindow() {
  baker.state = "toWindow";
  baker.wp = [{ x: WINDOW_CX, y: BAKER_WALK_Y }];
  baker.wpIndex = 0;
}

function beginPlacing() {
  baker.state = "placing";
  baker.stateTimer = millis() + PLACE_TIME;
  // 放下一个全新的派（每个派独立，旧的派不会被覆盖、不会消失）
  // 如果窗台上已经有派没被拿走，新派往右错开一点，避免完全叠在一起
  var offset = countSillPies() * 18;
  pies.push({
    location: "sill",
    x: PIE_SILL_X + offset,
    y: PIE_SILL_Y
  });
}

function beginLeavingWindow() {
  baker.state = "leavingWindow";
  baker.wp = [{ x: BAKER_HIDE_X, y: BAKER_WALK_Y }];
  baker.wpIndex = 0;
}

function beginWaitingExit() {
  baker.state = "waitingExit";
  // EXIT_DELAY 是"派被拿走 -> 他在窗前露头"的总时长（3 秒）。
  // 但玩家真正看见他，还得先让他在屋内从藏身处走到窗前（185px，约 2.1 秒），
  // 所以把这段走路时间从总时长里扣掉，剩下的才是"待在屋里不动"的等待。
  // 这样玩家数出来的是整整 3 秒，而不是 3 秒 + 走路时间（原来 5 秒 + 2.1 秒 ≈ 7.1 秒）。
  var walkMs = abs(WINDOW_CX - BAKER_HIDE_X) / BAKER_SPEED * (1000 / 60);
  baker.stateTimer = millis() + Math.max(EXIT_DELAY - walkMs, 0);
  baker.pendingExit = false;
}

function beginPassWindow() {
  baker.state = "passWindow";
  baker.wp = [{ x: WINDOW_CX, y: BAKER_WALK_Y }];
  baker.wpIndex = 0;
}

function beginPausing() {
  baker.state = "pausing";
  baker.stateTimer = millis() + WINDOW_PAUSE;
}

function beginExiting() {
  baker.state = "exiting";
  // 厨师是店主，出门前自己把门打开
  bakeryDoor.open = true;
  // 出门路线：屋内门洞内侧 -> 走出房门 -> 沿门洞的竖直方向直下到巡逻高度
  // （出门这一段是"直走"：先竖直向前走出门，再竖直向下走到小男孩所在水平线，
  //   不含任何斜线；之后 beginPatrol 才在这条水平线上左右走）
  baker.wp = [
    BAKER_DOOR_IN,
    BAKER_DOOR_OUT,
    { x: BAKER_DOOR_OUT.x, y: PATROL_Y }
  ];
  baker.wpIndex = 0;
}

function beginPatrol() {
  baker.state = "patrol";
  // 左右巡逻各两次：右 -> 左 -> 右 -> 左
  // 四个点都在 PATROL_Y 这条水平线上，所以每一段都是平行于地面的直线
  baker.wp = [
    { x: PATROL_RIGHT, y: PATROL_Y },
    { x: PATROL_LEFT,  y: PATROL_Y },
    { x: PATROL_RIGHT, y: PATROL_Y },
    { x: PATROL_LEFT,  y: PATROL_Y }
  ];
  baker.wpIndex = 0;
}

// 整条街的无限巡逻：从当前这端走向另一端，到了就掉头，永远不停
// （区别只在范围：80 ~ 760，而不是原来房子正面的 100 ~ 400）
function beginPatrolAll() {
  baker.state = "patrolAll";
  baker.allRangePatrol = true;
  // 队列里只放一个目标；走完后在 updateBaker 里换成相反的那一端
  var firstX = (baker.x > (FULL_PATROL_LEFT + FULL_PATROL_RIGHT) / 2)
    ? FULL_PATROL_LEFT
    : FULL_PATROL_RIGHT;
  baker.wp = [{ x: firstX, y: PATROL_Y }];
  baker.wpIndex = 0;
  showFeedback("厨师开始沿线来回巡逻，不再回店里放派了");
}

// 出门，并且出门后走"整条街"的无限巡逻（蛋糕被偷之后的专用出口）
function beginExitingAll() {
  beginExiting();          // 复用同一套直角出门路线（开门 -> 门内 -> 门外 -> 降到巡逻线）
  baker.allRangePatrol = true; // 标记：exiting 走完后进 beginPatrolAll
}

// ============================================================
// 新剧情：厨师巡逻时发现窗台上的老鼠
//   巡逻中（patrol / patrolAll）看见窗台上的老鼠 -> 停下滑稽的水平巡逻，
//   用更快的速度沿斜线直冲窗台 -> 冲到近处老鼠跳下窗台往左逃 ->
//   厨师追着它跑出画面 -> 15 秒后从左边走回来，继续巡逻
// ============================================================

// 厨师到那只老鼠的直线距离
function distToRat() {
  var dx = rat.x - baker.x;
  var dy = rat.y - baker.y;
  return sqrt(dx * dx + dy * dy);
}

// 老鼠是不是正坐在窗台上、而且已经坐稳了（刚落到那 0.4 秒先愣着，还没被发现）
function ratSettledOnSill() {
  return rat.state === "onSill" && millis() - rat.sillAt >= RAT_SPOT_DELAY;
}

// 厨师此刻能不能看见窗台上的老鼠
//   1) 只在街上巡逻时（patrol / patrolAll）才可能看见
//   2) 老鼠必须坐在窗台上，并且已经坐稳了 0.4 秒
//   3) 老鼠得在他面朝的那一侧（和看小偷用同一条半平面规则）
//   4) 距离在 RAT_SPOT_DIST 之内
function bakerCanSpotRat() {
  if (baker.state !== "patrol" && baker.state !== "patrolAll") {
    return false;
  }
  if (!ratSettledOnSill()) {
    return false;
  }
  var facingX = cos(baker.facing);
  if (abs(facingX) < 0.2) {
    return false;   // 正在竖直走，左右都没在看
  }
  if (facingX < 0 ? rat.x >= baker.x : rat.x <= baker.x) {
    return false;   // 老鼠在他背后
  }
  return distToRat() <= RAT_SPOT_DIST;
}

// 另一种"撞见"：他正在屋里端派（toWindow 走向窗口 / placing 在窗口放派），
// 走到窗口跟前就看见窗台上坐着的老鼠。
// 这段时间他手上/眼前就是这个窗口，所以不用看朝向，只要求走到窗口跟前
// （人的半边身子（13px）压在窗洞右沿（170）外就是"到窗口了"= 135 + 48 左右，
//   所以判定半径取 50：还没走到窗口、隔着一堵墙是看不见窗台上的东西的）。
function bakerSeesRatAtWindow() {
  if (baker.state !== "toWindow" && baker.state !== "placing") {
    return false;
  }
  if (!ratSettledOnSill()) {
    return false;
  }
  return abs(baker.x - WINDOW_CX) <= 50;
}

// 第一步：放弃水平巡逻，斜线直冲窗台正下方
function beginChaseRat() {
  baker.state = "chasingRat";
  // 墙外那条线（y=398 > 墙底 380）：厨师全身站在街面上，头/上半身不会插进
  // 放派的窗洞或蓝色橱窗里被"裁剪"成半个人。原来取 380 正好压在墙沿，
  // 头（y-50）会伸进窗洞，看起来像卡进橱窗。
  baker.wp = [{ x: RAT_SILL_POS.x + 8, y: 398 }];
  baker.wpIndex = 0;
  showFeedback("厨师看见了窗台上的老鼠，冲了过去！");
}

// 老鼠从窗台上跳下来的那一瞬间（只改老鼠；厨师怎么反应由调用方决定）
function startRatDive() {
  rat.state = "diving";
  rat.jumpStart = millis();
  rat.jumpFromX = rat.x;
  rat.jumpFromY = rat.y;
  rat.faceLeft = true;
}

// 第二步：老鼠吓得跳下窗台（同时厨师转为"追出去"）
function beginRatDive() {
  startRatDive();
  showFeedback("老鼠吓得从窗台上跳了下来！");
  beginChaseOut();
}

// 端派时撞见窗台上的老鼠（toWindow / placing）：
//   手里那个派就丢下不管了（这一趟不再往窗台上放派），
//   老鼠照样吓得跳下窗台往画面左边跑；厨师改成从房门冲出来追。
function beginDropPieChase() {
  startRatDive();
  baker.state = "chasingInside";
  bakeryDoor.open = true;                 // 自己推门出去
  baker.wp = [
    BAKER_DOOR_IN,
    BAKER_DOOR_OUT,
    { x: BAKER_DOOR_OUT.x, y: PATROL_Y }
  ];
  baker.wpIndex = 0;
  showFeedback("厨师把派一丢：窗台上怎么坐着只老鼠！");
}

// 第三步：厨师追着老鼠往画面左边跑
function beginChaseOut() {
  baker.state = "chasingOut";
  baker.wp = [];
  baker.wpIndex = 0;
}

// 朝某个点直线走（追老鼠用：每帧重新对准目标，路径就是一条斜线）
function moveBakerStraight(tx, ty, speed) {
  var dx = tx - baker.x;
  var dy = ty - baker.y;
  var d = sqrt(dx * dx + dy * dy);
  if (d < 0.0001) {
    return true;
  }
  baker.facing = atan2(dy, dx);
  var step = speed < d ? speed : d;
  baker.x = baker.x + (dx / d) * step;
  baker.y = baker.y + (dy / d) * step;
  return d <= speed;
}

// 第四步：厨师也追出了画面，开始计 15 秒
function beginBakerOffscreen() {
  baker.state = "offscreen";
  baker.stateTimer = millis() + BAKER_OFFSCREEN_TIME;
  baker.x = CHASE_OFFSCREEN_X - 10;
  baker.y = PATROL_Y;
  baker.facing = PI;            // 脸朝左（追着老鼠跑掉的方向）
  if (rat.state === "diving" || rat.state === "fleeing") {
    rat.state = "gone";         // 老鼠也一起跑没了
  }
  showFeedback("厨师追着老鼠跑出了画面……");
}

// 第五步：15 秒后从画面左边走回来
function beginBackFromLeft() {
  baker.state = "comingBack";
  baker.x = CHASE_OFFSCREEN_X - 10;
  baker.y = PATROL_Y;
  baker.facing = 0;
  baker.wp = [{ x: FULL_PATROL_LEFT, y: PATROL_Y }];
  baker.wpIndex = 0;
  showFeedback("过了好一会儿，厨师从街那头走回来了");
}

function beginEntering() {
  baker.state = "entering";
  // 回屋前自己把门打开（也许被小偷关上了）
  bakeryDoor.open = true;
  // 回屋路线：先在巡逻线上平行走回门口正下方 -> 竖直向上走进门洞
  // （同样不含斜线，和出门的直角路线对称）
  baker.wp = [
    { x: BAKER_DOOR_OUT.x, y: PATROL_Y },
    BAKER_DOOR_OUT,
    BAKER_DOOR_IN
  ];
  baker.wpIndex = 0;
  // 立刻把脸转向要走的那个方向（否则"转身"的第一帧脸还朝着小男孩那边，
  // 会被视野判定误当成"面朝右边"，把身后的小偷也算进来）
  var turnDx = baker.wp[0].x - baker.x;
  var turnDy = baker.wp[0].y - baker.y;
  if (turnDx * turnDx + turnDy * turnDy > 0.0001) {
    baker.facing = atan2(turnDy, turnDx);
  }
}

function beginHiddenAfterPatrol() {
  // 蛋糕已经被偷了：厨师彻底离开"端派循环"，再也不去窗台放派
  if (cake.stolen) {
    if (!baker.alerted) {
      // 第一次发现：走到橱窗前，看着空托盘冒红色感叹号（2 秒），然后出门
      beginNoticingCake();
    } else {
      // 已经感叹过了（比如又去责骂了一次小男孩才回屋）：不再感叹，直接出门继续巡逻
      beginExitingAll();
    }
    return;
  }

  // 回到屋内藏身处
  baker.x = BAKER_HIDE_X;
  baker.y = BAKER_WALK_Y;
  baker.state = "hidden";
  baker.hiddenUntil = millis() + REENTER_DELAY; // 2 秒后再去窗户放派
  // 顺手关门（小偷在门洞里就不关，免得把人关进墙里）
  if (!isThiefInRect(houseInteriors[0])) {
    bakeryDoor.open = false;
  }
}

// 发现蛋糕不见了：走到橱窗玻璃后面，站定后冒 2 秒红色感叹号，再出门巡逻
function beginNoticingCake() {
  baker.state = "noticing";
  baker.stateTimer = 0;        // 0 = 还没站定，不计时
  baker.wp = [{ x: DISP_CX, y: BAKER_WALK_Y }];
  baker.wpIndex = 0;
  baker.alerted = true;        // 只冒一次感叹号
  // 顺手关门（小偷在门洞里就不关，免得把人关进墙里）
  if (!isThiefInRect(houseInteriors[0])) {
    bakeryDoor.open = false;
  }
  showFeedback("厨师回到店里，发现橱窗里的蛋糕不见了！");
}

// 窗台上的派被拿走时调用（从 tryPieClick 里触发）
function onSillPieTaken() {
  baker.pendingExit = true;
  if (baker.state === "waitingPickup") {
    // 正常情况：藏在屋里等 5 秒再出来
    beginWaitingExit();
  }
  // 如果厨师还在窗户边/移动中，pendingExit 会在 leavingWindow 结束时生效
}

// ---- 责骂小男孩的剧情（新增） ----

// 巡逻中是否触发责骂剧情：三个条件必须同时满足
//   1) 窗台上没有派
//   2) 厨师正面向右，且小男孩在他右侧视野里（小男孩已站定在屋外）
//   3) 小男孩手里有至少一个派
function canStartScold() {
  // 条件一：窗台上没有派
  for (var i = 0; i < pies.length; i++) {
    if (pies[i].location === "sill") {
      return false;
    }
  }
  // 条件二：小男孩已站定、厨师面向右、男孩在厨师右侧（半平面检查）
  if (boy.state !== "standing") {
    return false;
  }
  if (cos(baker.facing) < 0) {
    return false; // 厨师没有向右转
  }
  if (boy.x <= baker.x) {
    return false; // 小男孩不在厨师右侧
  }
  // 条件三：小男孩手里有派
  for (var j = 0; j < pies.length; j++) {
    if (pies[j].location === "boy") {
      return true;
    }
  }
  return false;
}

// 责骂剧情第一步：暂停巡逻，走到小男孩身前（男孩左侧 60 像素，不重叠）
function beginToBoyScold() {
  baker.state = "toBoyScold";
  baker.wp = [{ x: boy.x - 60, y: PATROL_Y }];
  baker.wpIndex = 0;
  // 剩下的巡逻路径点直接作废（责骂完直接回家，不再继续巡逻）
  showFeedback("厨师发现了拿着派的小男孩，走过去责骂他！");
}

// 责骂剧情第二步：站定开骂，持续 15 秒，期间一直面向右边
function beginScolding() {
  baker.state = "scolding";
  baker.stateTimer = millis() + SCOLD_TIME;
  baker.facing = 0; // 面朝右
  showFeedback("厨师正在责骂小男孩！");
}

// ============================================================
// 小男孩剧情（新增）：开局 15 秒后走出风车，站到风车最左侧；
// 被厨师责骂完后把派放到地上，跑回风车，门在身后关上
// 和厨师一样用"路径点队列"的方式走路，但流程简单得多
// ============================================================

// 每帧更新小男孩
function updateBoy() {
  if (boy.state === "hidden") {
    // 藏在风车里，等开局 15 秒
    if (millis() >= boy.appearAt) {
      beginBoyExit();
    }
  } else if (boy.state === "exiting") {
    // 正在走出门：依次走完路径点
    if (moveBoyAlongWaypoints()) {
      // 走完了：站定在风车最左侧，之后不再移动
      boy.state = "standing";
    }
  } else if (boy.state === "returning") {
    // 被责骂后跑回风车：用跑的速度走完 BOY_DOOR_OUT -> BOY_DOOR_IN
    if (moveBoyAlongWaypoints(BOY_RUN_SPEED)) {
      boy.state = "inside";
    }
  } else if (boy.state === "inside") {
    // 已经进屋：门在身后关上（小偷正好站在门洞里就先等等，下一帧再试）
    tryCloseWindmillDoor();
  }
  // standing 状态：站定不动（唯一的交互是小偷送派给他，见"交派"部分）
}

// 小男孩开始走出风车
function beginBoyExit() {
  boy.state = "exiting";
  // 风车门是男孩自己家的，出门前把门打开
  windmillDoor.open = true;
  // 路径：门洞内侧 -> 门外落脚点 -> 风车最左侧站位
  boy.wp = [BOY_DOOR_OUT, BOY_STAND];
  boy.wpIndex = 0;
  showFeedback("风车的门开了，小男孩走了出来");
}

// ---------------- 责骂之后的收尾：放下派 -> 跑回风车 -> 关门 ----------------

// 被责骂完之后：小男孩把怀里的派放到脚边地上，然后跑回风车
function beginBoyReturn() {
  if (boy.state !== "standing") {
    return; // 还没站定（理论上责骂触发时一定已站定，这里只做防御）
  }
  dropBoyPies();                // 先把派放到地上
  scheduleRat();                // 3 秒后会有一只老鼠来啃这些派
  boy.state = "returning";
  windmillDoor.open = true;     // 自己家的门，自己开门进屋
  boy.wp = [BOY_DOOR_OUT, BOY_DOOR_IN];
  boy.wpIndex = 0;
  showFeedback("小男孩把派放在了地上，跑回风车去了");
}

// ---------------- 小男孩捧着派吃 ----------------
// 收下的派不再糊在胸口：两条胳膊弯起来捧着，派在身前胸口的高度，两只手扒在派的两侧；
// 派上下轻轻晃（往嘴边送），头跟着往后仰一下，看着像在吃。
//   1~2 个：横向排开（间隔 BOY_PIE_GAP）；3 个以上：一行最多 3 个，多出来的往上摞
var BOY_HOLD_DY = 1.3;       // 派的中心比小男孩基准点低多少（晃到最高时派的上沿到了嘴边，但不挡眼睛）
var BOY_EAT_BOB = 3;          // 上下晃动的幅度（px）
var BOY_EAT_PERIOD = 1000;   // 晃一个来回要多少毫秒
var BOY_EAT_NOD = 1.2;       // 头往后仰的程度 = 晃动幅度 × 这个（只在派往上送的那一半：头往后仰，眼睛才不会被派挡住；
                            // 派放下来的时候头回到原位，不跟着往前伸）
var BOY_EAT_TILT = 0.05;     // 派跟着前后倾斜的角度（弧度）= 晃动幅度 × 这个
var BOY_PIE_GAP = 16;        // 两个派之间隔多远
var BOY_HAND_DX = 12;        // 手离派中心多远（扒在派的两侧边上）
var BOY_HAND_DY = -1;        // 手比派中心高多少
var BOY_SKIN = [240, 200, 160];

// 小男孩手里现在捧着几个派
function countBoyPies() {
  var n = 0;
  for (var i = 0; i < pies.length; i++) {
    if (pies[i].location === "boy") n++;
  }
  return n;
}
// 此刻的晃动：-BOY_EAT_BOB（往上送）~ +BOY_EAT_BOB（放下来）
function boyEatBob() {
  return sin(millis() / BOY_EAT_PERIOD * TWO_PI) * BOY_EAT_BOB;
}
// 晃动对应的头部偏移：派往上送（bob < 0）时头往后仰（往上抬），派放下来时头不动
function boyEatNod(bob) {
  return Math.min(bob, 0) * BOY_EAT_NOD;
}
// 一共 n 个派时第 k 个（从 0 数）固定在哪儿（不含晃动）
function boyPieSlot(k, n) {
  var row, col;
  if (n <= 2) {
    row = 0; col = k - (n - 1) / 2;
  } else {
    row = Math.floor(k / 3);
    var inRow = Math.min(3, n - row * 3);          // 这一排有几个（最后一排可能不满 3 个）
    col = (k % 3) - (inRow - 1) / 2;              // 不满的那一排居中
  }
  return { x: boy.x + col * BOY_PIE_GAP, y: boy.y + BOY_HOLD_DY - row * 6, col: col };
}
// 小男孩捧着的派的摆法：没有派 -> null；有的话 -> { pies:[{x,y}...], handL, handR }（手在左右两边的派的外侧）
function boyHoldPose() {
  var n = countBoyPies();
  if (n === 0) return null;
  var bob = boyEatBob(), list = [], minC = 1e9, maxC = -1e9;
  var tilt = bob * BOY_EAT_TILT, ct = Math.cos(tilt), st = Math.sin(tilt);
  var cy = boy.y + BOY_HOLD_DY;     // 整捧派以这个点为中心上下晃、前后倾
  var place = function (dx, dy) { return [boy.x + dx * ct - dy * st, cy + bob + dx * st + dy * ct]; };
  for (var k = 0; k < n; k++) {
    var sl = boyPieSlot(k, n);
    var at = place(sl.x - boy.x, sl.y - cy);
    list.push({ x: at[0], y: at[1] });
    minC = Math.min(minC, sl.col); maxC = Math.max(maxC, sl.col);
  }
  var span = (maxC - minC) * BOY_PIE_GAP / 2 + BOY_HAND_DX;
  return { pies: list, bob: bob, tilt: tilt,
           handL: place(-span, BOY_HAND_DY), handR: place(span, BOY_HAND_DY) };
}

// ---------------- 咬过的派 ----------------
// 小男孩吃过的派丢在地上时边上缺一小口：画派的时候把这一块裁掉，露出后面的地面
var PIE_BITE_R = 4.5;            // 缺口的大小
var PIE_BITE_X = 12, PIE_BITE_Y = -2;   // 缺口在派的哪一侧（右边中间偏上）

// 把"已经交给小男孩"的派全部放到他脚边地上（每个派独立，横向错开摆成一排）
// 正在递送中的派也一并放下（否则它会一直追着跑走的小男孩，最后飘进风车里）
function dropBoyPies() {
  var list = [];
  for (var i = 0; i < pies.length; i++) {
    if (pies[i].location === "boy" || pies[i].location === "handing") {
      list.push(pies[i]);
    }
  }
  for (var j = 0; j < list.length; j++) {
    var ox = (j - (list.length - 1) / 2) * 32; // 以小男孩为中心左右排开（间隔 32 > 派宽 30：互不叠着，每个派的缺口都露在外面）
    list[j].location = "ground";               // 变成地上可再次拾取的派
    list[j].x = constrain(boy.x + ox, 20, CANVAS_W - 20);
    list[j].y = boy.y + 4;                     // 贴在他脚边的地面上
    list[j].bitten = true;                     // 吃过几口：地上这个派缺一小口
  }
}

// 小男孩进屋后把风车门关上
// 小偷正好站在门洞里就先不关（否则会把人关死在墙里），下一帧继续尝试；
// 小偷正在门口进进出出（刚点过这扇门、正往门洞走，或者刚从门洞里出来还没走远）也先不关，
// 否则门刚被打开下一帧又关上，人就被挡在门口进不去
function tryCloseWindmillDoor() {
  if (isThiefInRect(houseInteriors[1])) {
    return;
  }
  var d = windmillDoor;
  if (Math.abs(thief.x - (d.x + d.w / 2)) <= d.w / 2 + THIEF_R && thief.y < d.y + d.h + 44) {
    return;
  }
  windmillDoor.open = false;
}

// 通用移动：依次走 boy.wp 里的路径点，全部走完返回 true
// speed 不传时用走路速度 BOY_SPEED，跑回去时传 BOY_RUN_SPEED
function moveBoyAlongWaypoints(speed) {
  var sp = speed || BOY_SPEED;
  var t = boy.wp[boy.wpIndex];
  var dx = t.x - boy.x;
  var dy = t.y - boy.y;
  var dist = sqrt(dx * dx + dy * dy);

  if (dist < sp) {
    boy.x = t.x;
    boy.y = t.y;
    boy.wpIndex = boy.wpIndex + 1;
    if (boy.wpIndex >= boy.wp.length) {
      return true; // 走完了
    }
    return false;
  }
  boy.x = boy.x + (dx / dist) * sp;
  boy.y = boy.y + (dy / dist) * sp;
  return false;
}

// 小男孩的绘制：站在门外之后一直画出来
function drawBoy() {
  // 藏在风车里 / 已经跑回风车里：都不画
  if (boy.state === "hidden" || boy.state === "inside") {
    return;
  }

  // 小号的火柴人：蓝褂子梯形上身 + 棕色头发
  // 走动时按方向转身（横着走侧面、竖着走正面）；站住了转回正面朝玩家
  var st = walkState('boy', boy.x, boy.y, null, { view: 'front' });
  // 手里捧着派：两条胳膊弯起来扒在派的两侧（手的位置和派一起晃），头往后仰；派和手本身在 drawGivePie 里画
  var hold = boy.state === "standing" ? boyHoldPose() : null;
  // 尺寸：头 17、上宽 7、下宽 10、躯干 15、腿 10（原来 14 / 8 / 6 / 14 / 9）。脚底固定在 boy.y + 18，往上长：
  // 肩 y-7、腰 y+8、头心 y-14.5、头顶 y-23（原来 y-18）
  var R = drawStickFigure({ x: boy.x, y: boy.y, shY: boy.y - 7, hipY: boy.y + 8, footY: boy.y + 18,
    headD: 17, topW: 7, waistW: 10, bodyCol: [70, 130, 180], headCol: [240, 200, 160], st: st, phase: walkPhase(boy.x, boy.y), amp: st.amp,
    hands: hold ? [hold.handL, hold.handR] : null, headDY: hold ? boyEatNod(hold.bob) : 0,
    armCol: hold ? BOY_SKIN : null, armW: 2.6, handR: 2.6, handDot: !hold });
  fill(110, 70, 40);
  ellipse(R.headX, R.headY - 7, 18, 11);          // 头发（棕色的帽子形头发）
  if (R.view !== 'back') {                         // 背面朝玩家时看不见眼睛
    fill(40, 40, 50);
    circle(R.headX - 3.5 + R.face * 2 * R.side, R.headY + 1, 3.2);   // 眼睛（侧面时朝脸的方向偏）
    circle(R.headX + 3.5 + R.face * 2 * R.side, R.headY + 1, 3.2);
  }
  noStroke();
}

// ============================================================
// 老鼠（新剧情）：丢下派 3 秒后从最右侧溜过来啃派 -> 小偷提走它
// 和厨师/小男孩一样用"状态机 + 每帧推进"，不参与碰撞、不算墙
// ============================================================

// 找一个可以啃的地上的派（取最靠右的那个 —— 老鼠就是从右边过来的）
function findRatPie() {
  var best = null;
  for (var i = 0; i < pies.length; i++) {
    if (pies[i].location !== "ground") {
      continue;
    }
    if (best === null || pies[i].x > best.x) {
      best = pies[i];
    }
  }
  return best;
}

// 小男孩丢下派的那一刻调用：安排一只老鼠 3 秒后出场
// 一个派都没掉下来就不安排（没有吃的，老鼠不会来）
function scheduleRat() {
  var p = findRatPie();
  if (p === null) {
    return;
  }
  rat.state = "waiting";
  rat.pie = p;
  rat.x = CANVAS_W + 14;          // 先藏在画面右侧外面
  rat.y = BOY_STAND.y + 8;        // 和小男孩同一条水平线（脚踩在上面）
  rat.targetX = p.x + RAT_SIDE_GAP;
  rat.faceLeft = true;
  rat.appearAt = millis() + RAT_DELAY;
}

// 老鼠每帧更新（在 updateGame 里调用）
function updateRat() {
  var now = millis();

  if (rat.state === "none") {
    return;
  }

  if (rat.state === "waiting") {
    if (now >= rat.appearAt) {
      rat.state = "coming";
      showFeedback("一只老鼠从右边溜过来，盯上了地上的派");
    }
    return;
  }

  if (rat.state === "coming") {
    // 朝目标 x 直线走过去（只沿水平线，不拐弯）
    var dir = rat.targetX > rat.x ? 1 : -1;
    rat.faceLeft = (dir < 0);
    rat.x = rat.x + dir * RAT_RUN_SPEED;
    if ((dir < 0 && rat.x <= rat.targetX) || (dir > 0 && rat.x >= rat.targetX)) {
      rat.x = rat.targetX;
      rat.state = "eating";
    }
    return;
  }

  if (rat.state === "eating") {
    // 正在啃的那个派被小偷捡走了：换一个地上的派继续啃（没有就原地待着）
    if (rat.pie !== null && rat.pie.location !== "ground") {
      var next = findRatPie();
      if (next !== null && next !== rat.pie) {
        rat.pie = next;
        rat.targetX = next.x + RAT_SIDE_GAP;
        if (abs(rat.targetX - rat.x) > 1) {
          rat.state = "coming";    // 新派在另一边，挪过去继续啃
        }
      }
    }
    return;
  }

  if (rat.state === "walking") {
    // 玩家中途点了别的地方 -> 小偷的目标变了，这次抓老鼠作废，老鼠继续啃
    if (thief.targetX !== rat.walkTargetX || thief.targetY !== rat.walkTargetY) {
      rat.state = "eating";
      return;
    }
    if (!thief.moving) {
      var dx = thief.x - rat.x;
      var dy = thief.y - rat.y;
      if (dx * dx + dy * dy <= RAT_REACH * RAT_REACH) {
        startRatLift();
      } else {
        rat.state = "eating";
        showFeedback("小偷离老鼠太远了");
      }
    }
    return;
  }

  if (rat.state === "lifting") {
    // 提起来摆动 1 秒（= 一个完整来回），随后手臂和老鼠一起消失
    if (now - rat.liftStart >= LIFT_TIME) {
      rat.state = "carried";
      showFeedback("老鼠到手了：小偷提着它的尾巴");
    }
    return;
  }

  if (rat.state === "diving") {
    // 从窗台跳下来：一条微微往上弹的弧线，落点是窗台左下方的街面
    var p = constrain((now - rat.jumpStart) / RAT_JUMP_TIME, 0, 1);
    rat.x = rat.jumpFromX + (RAT_LEAP_X - rat.jumpFromX) * p;
    rat.y = rat.jumpFromY + (RAT_FLEE_Y - rat.jumpFromY) * p - RAT_JUMP_ARC * sin(PI * p);
    rat.faceLeft = true;
    if (p >= 1) {
      rat.y = RAT_FLEE_Y;
      rat.state = "fleeing";
    }
    return;
  }

  if (rat.state === "fleeing") {
    // 贴着街面往画面左边跑，跑出去就没了
    rat.faceLeft = true;
    rat.x = rat.x - RAT_FLEE_SPEED;
    if (rat.x <= CHASE_OFFSCREEN_X) {
      rat.state = "gone";
    }
  }
}

// 老鼠是否已经在小偷手里（"拥有老鼠"的状态）
function thiefHasRat() {
  return rat.state === "carried";
}

// 开始"提老鼠"的动画：小偷伸出一只手臂，揪着尾巴把老鼠提起来
function startRatLift() {
  rat.state = "lifting";
  rat.liftStart = millis();
  collectedRat = true;             // 记住：曾经拾取过老鼠（左上角图标亮起）
  // 老鼠在小偷哪一侧，手就往哪边伸
  rat.liftSide = (rat.x < thief.x) ? -1 : 1;
  // 顺手取消"正走去进门 / 正走去交派"这类排队动作（人已经停下来抓老鼠了）
  pendingDoorIndex = -1;
  pendingGive = false;
  showFeedback("小偷伸手揪住老鼠的尾巴，把它提了起来");
}

// 提着老鼠的那只手的位置（绘制和测试共用）
function getRatLiftHand() {
  return { x: thief.x + rat.liftSide * 31, y: thief.y - 42 };
}

// 处理点击老鼠。返回 true 表示点击被消费
function tryRatClick(mx, my) {
  if (rat.state !== "eating") {
    return false;
  }
  if (dist(mx, my, rat.x, rat.y - 8) > RAT_CLICK_R) {
    return false;
  }

  var dx = thief.x - rat.x;
  var dy = thief.y - rat.y;
  if (crateFlip.phase === "none" && dx * dx + dy * dy <= RAT_REACH * RAT_REACH) {
    // 够得着：直接提起来，不用先走（正翻进 / 翻出木箱、人在空中时不算够得着，先落地再走过去）
    startRatLift();
    return true;
  }

  // 够不着：先走到老鼠右边（从右边下手，画面里手是往左伸的）
  cancelCrateHiding();
  pendingDoorIndex = -1;
  pendingGive = false;
  rat.walkTargetX = rat.x + RAT_STAND_GAP;
  rat.walkTargetY = rat.y + 6;
  thief.targetX = rat.walkTargetX;
  thief.targetY = rat.walkTargetY;
  thief.moving = true;
  rat.state = "walking";
  showFeedback("小偷悄悄靠近正在吃派的老鼠");
  return true;
}

// ---------------- 老鼠绘制 ----------------

// 画一只老鼠：以"身体中心"为原点，身体横躺；faceLeft = 头朝左
// tailLen 的尾巴从屁股那端伸出去（提在手里时正好用来对齐手指）
// headDY：只让头（含耳、眼、鼻）上下偏移，身体 / 尾巴 / 腿原地不动
function drawRatBody(cx, cy, faceLeft, tailLen, headDY) {
  var f = faceLeft ? -1 : 1;   // 头的方向
  var hy = headDY || 0;

  // 尾巴：两段折线，先平着出去再往上翘
  stroke(150, 118, 118);
  strokeWeight(1.4);
  line(cx - f * 8, cy + 1, cx - f * (8 + tailLen * 0.55), cy + 1);
  line(cx - f * (8 + tailLen * 0.55), cy + 1,
       cx - f * (8 + tailLen), cy + 1 - tailLen * 0.45);
  noStroke();

  // 身体
  fill(125, 120, 128);
  ellipse(cx, cy, 18, 11);
  // 头
  fill(138, 132, 142);
  circle(cx + f * 8, cy - 1 + hy, 10);
  // 耳朵
  fill(170, 135, 140);
  circle(cx + f * 6, cy - 5 + hy, 5);
  // 鼻子
  fill(232, 150, 160);
  circle(cx + f * 12, cy + hy, 2.4);
  // 眼睛
  fill(30, 30, 40);
  circle(cx + f * 9, cy - 2 + hy, 2);
  // 两条后腿（很短的线，表示站在地上）
  stroke(100, 95, 100);
  strokeWeight(1.2);
  line(cx - f * 4, cy + 4, cx - f * 4, cy + 7);
  line(cx + f * 3, cy + 4, cx + f * 3, cy + 7);
  noStroke();
}

// 地上的老鼠：溜过来 / 啃派（啃的时候身体不动，头轻轻上下点动）
function drawRatOnGround() {
  if (rat.state === "none" || rat.state === "waiting" ||
      rat.state === "lifting" || rat.state === "carried" ||
      rat.state === "onSill" || rat.state === "gone") {
    return;
  }

  // 从窗台跳下来的那一小段：身体渐渐前倾，看起来是"扑"下来的
  if (rat.state === "diving") {
    var dp = constrain((millis() - rat.jumpStart) / RAT_JUMP_TIME, 0, 1);
    push();
    translate(rat.x, rat.y - 6);
    rotate(0.45 * dp);              // 头朝下前方（约 26°）
    drawRatBody(0, 0, rat.faceLeft, RAT_TAIL_LEN);
    pop();
    return;
  }

  // 啃派时整只老鼠不再抖：身体 / 尾巴 / 腿都钉在原地，只有头小幅上下点动
  var headDY = rat.state === "eating" ? sin(millis() / 60) * 1.3 : 0;
  drawRatBody(rat.x, rat.y - 6, rat.faceLeft, RAT_TAIL_LEN, headDY);
}

// 被小偷提着的老鼠 + 那条手臂（画在小偷之后，压在他身上）
// 手臂：从肩膀到手的一条黑色直线，无弯曲；老鼠挂在手里，绕手做简谐摆动
function drawRatLift() {
  if (rat.state !== "lifting") {
    return;
  }
  var hand = getRatLiftHand();
  var side = rat.liftSide;

  // 手臂：从肩膀直接到手的一条黑色直线，无弯曲
  stroke(STICK_LINE[0], STICK_LINE[1], STICK_LINE[2]);
  strokeWeight(STICK_ARM_W);
  line(thief.x + side * 5, thief.y - 15, hand.x, hand.y);
  noStroke();

  // 手
  fill(230, 190, 150);
  circle(hand.x, hand.y, 6);

  // 老鼠：尾巴顶端正好捏在手里，身体垂在下面，按简谐规律左右摆
  // 1 秒一个完整周期（sin 从 0 出发回到 0 正好是一次来回）
  var t = millis() - rat.liftStart;
  var ang = RAT_SWING_AMP * sin(TWO_PI * t / LIFT_TIME);

  push();
  translate(hand.x, hand.y);
  rotate(-HALF_PI + ang);          // 让老鼠的尾巴朝上（朝着手）
  translate(-(8 + RAT_TAIL_LEN), RAT_TAIL_TIP_DY); // 尾巴尖正好对到手上，身体垂在下面
  drawRatBody(0, 0, true, RAT_TAIL_LEN); // 头朝下 = 被倒提着
  pop();
}

// ============================================================
// 取派的动画（向上伸出双臂抓派，然后收回胸口）
// ============================================================

// 画取派动画：双手臂从两个肩膀向上伸到派的原位置，再带着派收回到胸口
// 阶段1 (t<0.5)：双手臂从肩膀伸到派原位置，派原地不动
// 阶段2 (t>=0.5)：双手臂带着派从原位置收回胸口
function drawPieLift() {
  if (pieLift.phase !== "lifting" || !pieLift.pie) {
    return;
  }
  var t = constrain((millis() - pieLift.startAt) / PIE_LIFT_TIME, 0, 1);
  var fromX = pieLift.fromX, fromY = pieLift.fromY;
  var chestX = thief.x, chestY = thief.y + PIE_LIFT_CHEST_Y;
  var shY = thief.y - 17;                       // 肩膀 y
  var shLX = thief.x - THIEF_TOP_W / 2;          // 左肩 x
  var shRX = thief.x + THIEF_TOP_W / 2;          // 右肩 x

  var handX, handY, pieX, pieY;
  if (t < 0.5) {
    // 阶段1：手从肩膀伸向派的原位置（两肩同时向中间收拢到一点），派不动
    var s = t * 2;                              // 0 -> 1
    handX = thief.x + (fromX - thief.x) * s;
    handY = shY + (fromY - shY) * s;
    pieX = fromX; pieY = fromY;
  } else {
    // 阶段2：手带着派从原位置收回到胸口
    var s = (t - 0.5) * 2;                      // 0 -> 1
    handX = fromX + (chestX - fromX) * s;
    handY = fromY + (chestY - fromY) * s;
    pieX = handX; pieY = handY;
  }

  // 两条胳膊（黑色直线），从两个肩膀画到手的位置
  stroke(STICK_LINE[0], STICK_LINE[1], STICK_LINE[2]);
  strokeWeight(STICK_ARM_W);
  strokeCap(ROUND);
  line(shLX, shY, handX, handY);
  line(shRX, shY, handX, handY);
  noStroke();

  // 派（在原位置 / 跟着手走）
  drawPieAt(pieX, pieY);
}

// ============================================================
// 新剧情：把老鼠放到窗台上
// 小偷手里已经提着老鼠（rat.state === "carried"）、靠近左边房子那扇开着的窗户时，
// 窗户上方冒出一个和小男孩头顶一样的白色实心圆（里面画的是老鼠，不是派）；
// 点它 -> 小偷走到窗下 -> 把手臂抬到与身体垂直（90°）-> 甩一下，老鼠脱手落到窗台上。
// ============================================================

// 圆圈的位置：窗台上方、窗户中下位置（圆图标在窗户内部偏下，靠近窗台）
function getRatBubbleCenter() {
  // 窗台上方 26px：圆心在 WINDOW_SILL_Y - 26，圆底（+22）离窗台 4px，圆顶在窗户中下部
  return { x: WINDOW_CX, y: WINDOW_SILL_Y - 26 };
}

// 圆圈能不能出现（点击判定和绘制共用这一个判断）
function canShowRatBubble() {
  if (!thiefHasRat()) {
    return false;                  // 手里没有老鼠
  }
  if (ratSill.phase !== "none") {
    return false;                  // 已经在送的过程中 / 已经放好了
  }
  if (thief.hidingInCrate || thief.inHouse || thief.inBush) {
    return false;                  // 藏着或在屋里，不方便去窗口
  }
  if (cakeSteal.phase !== "none") {
    return false;                  // 偷蛋糕的剧情正在走
  }
  var dx = thief.x - WINDOW_CX;
  var dy = thief.y - WINDOW_SILL_Y;
  return dx * dx + dy * dy < WINDOW_RAT_DIST * WINDOW_RAT_DIST;
}

// 点击窗户上方的白色圆圈。返回 true 表示点击被消费
function tryRatSillClick(mx, my) {
  if (!canShowRatBubble()) {
    return false;
  }
  var c = getRatBubbleCenter();
  if (dist(mx, my, c.x, c.y) >= WINDOW_RAT_CLICK_R) {
    return false;
  }
  // 走到窗下的落脚点（和拿窗台派是同一个位置），到了再抬手
  cancelCrateHiding();
  pendingDoorIndex = -1;
  pendingGive = false;
  thief.targetX = WINDOW_RAT_SPOT.x;
  thief.targetY = WINDOW_RAT_SPOT.y;
  thief.moving = true;
  ratSill.phase = "walking";
  ratSill.side = (RAT_SILL_POS.x < thief.x) ? -1 : 1;  // 手朝窗台上老鼠那侧伸
  rat.faceLeft = true;                             // 头朝左（尾巴朝右，别伸到窗框外面）
  showFeedback("小偷拎着老鼠走向窗口");
  return true;
}

// 肩关节：躯干上缘偏下一点、朝窗户那一侧的外侧（手臂从这里长出来）
function getRatSillShoulder() {
  var side = ratSill.side;
  return { x: thief.x + side * 9, y: thief.y - 2 };
}

// 手臂抬起程度 raise：0 = 垂在身侧，1 = 抬起 90°（水平），>1 = 继续往头顶方向扬。
// 手臂是一条和身体等宽的直线段，手 = 肩 + 绕肩旋转 raise*90° 后的臂长
function getRatSillHand(raise) {
  var s = getRatSillShoulder();
  var a = HALF_PI * constrain(raise, 0, 2);
  return {
    x: s.x + ratSill.side * RAT_SILL_ARM_LEN * sin(a),
    y: s.y + RAT_SILL_ARM_LEN * cos(a)
  };
}

// 每帧更新（在 updateGame 里调用）
function updateRatSill() {
  if (ratSill.phase === "none") {
    return;
  }
  var now = millis();

  if (ratSill.phase === "walking") {
    // 玩家中途点了别处：这趟作废，老鼠还在手里
    if (thief.targetX !== WINDOW_RAT_SPOT.x || thief.targetY !== WINDOW_RAT_SPOT.y) {
      ratSill.phase = "none";
      return;
    }
    if (!thief.moving) {
      ratSill.phase = "lifting";
      ratSill.startAt = now;
      showFeedback("小偷把手臂抬到水平，准备把老鼠甩上去");
    }
    return;
  }

  if (ratSill.phase === "lifting") {
    if (now - ratSill.startAt >= RAT_SILL_LIFT_TIME) {
      ratSill.phase = "placing";
      ratSill.startAt = now;
      showFeedback("老鼠脱手飞了出去");
    }
    return;
  }

  if (ratSill.phase === "placing") {
    if (now - ratSill.startAt >= RAT_SILL_MOVE_TIME) {
      // 放到窗台上：老鼠从此坐在窗台，不再属于小偷
      rat.state = "onSill";
      rat.x = RAT_SILL_POS.x;
      rat.y = RAT_SILL_POS.y;
      rat.faceLeft = true;      // 头朝左、尾巴往右伸，整只老鼠都在窗洞范围内
      rat.sillAt = millis();    // 记下落台时刻：厨师要过 0.4 秒才可能发现它
      ratSill.phase = "none";
      showFeedback("老鼠被甩到了窗台上");
    }
  }
}

// 提起的老鼠（尾巴捏在手里、身体垂在下面），手和老鼠一起画
function drawRatInHand(hx, hy, ang) {
  // 手
  fill(230, 190, 150);
  circle(hx, hy, 6);

  push();
  translate(hx, hy);
  rotate(-HALF_PI + ang);            // 尾巴朝上（对着手）
  translate(-(8 + RAT_TAIL_LEN), RAT_TAIL_TIP_DY); // 尾巴尖正好对到手上
  drawRatBody(0, 0, true, RAT_TAIL_LEN);
  pop();
}

// 甩出去的飞行轨迹：eq 从 0 到 1，返回老鼠身体中心和旋转角
// （起点是吊在手里的位置，终点是窗台上坐正的位置，中途向上拱起一道弧）
function getRatFlyPose(eq) {
  var h0 = getRatSillHand(1);
  var fromX = h0.x + RAT_TAIL_TIP_DY;
  var fromY = h0.y + (8 + RAT_TAIL_LEN);
  var toX = RAT_SILL_POS.x, toY = RAT_SILL_POS.y - 6;
  return {
    x: fromX + (toX - fromX) * eq,
    y: fromY + (toY - fromY) * eq - RAT_SILL_ARC * sin(PI * eq),
    ang: -HALF_PI * (1 - eq)   // -90° = 倒吊着，0° = 坐正
  };
}

// 手臂：从肩到手的一条直线段（长度 = 身体宽度），和身体连着不断开
function drawRatSillArm(hx, hy) {
  var s = getRatSillShoulder();
  stroke(50, 50, 65);
  strokeWeight(4);
  line(s.x, s.y, hx, hy);
  noStroke();
}

// 窗户上方的圆圈 + 送老鼠的过程 + 已经放在窗台上的老鼠
// （画在小偷之后，手臂压在人物身上）
function drawRatSill() {
  // 1) 白色圆圈（手里有老鼠 + 靠近窗户）
  if (canShowRatBubble()) {
    var c = getRatBubbleCenter();
    noStroke();
    fill(255);
    circle(c.x, c.y, 44);
    // 圆里画一只老鼠（和小男孩那个圆里的派一个量级）
    drawRatBody(c.x, c.y + 1, false, 12);
    noFill();
    stroke(120, 90, 60);
    strokeWeight(2);
    circle(c.x, c.y, 44);
    noStroke();
  }

  // 2) 抬手 -> 甩出去 -> 老鼠飞向窗台
  if (ratSill.phase === "lifting" || ratSill.phase === "placing") {
    var now = millis();

    if (ratSill.phase === "lifting") {
      // 手臂从垂下慢慢抬到水平；老鼠还吊在手里，跟着轻轻晃
      var p = constrain((now - ratSill.startAt) / RAT_SILL_LIFT_TIME, 0, 1);
      var e = p * p * (3 - 2 * p);              // 缓入缓出，抬起来不突兀
      var hand = getRatSillHand(e);
      drawRatSillArm(hand.x, hand.y);
      var ang = RAT_SWING_AMP * sin(PI * p) * e;
      drawRatInHand(hand.x, hand.y, ang);
    } else {
      // 手臂已经抬到水平，甩完再稍微回摆一下
      var q = constrain((now - ratSill.startAt) / RAT_SILL_MOVE_TIME, 0, 1);
      var eq = q * q * (3 - 2 * q);
      var hp = getRatSillHand(1 + 0.35 * sin(PI * q));   // 甩上去再收回
      drawRatSillArm(hp.x, hp.y);
      fill(230, 190, 150);
      circle(hp.x, hp.y, 6);                    // 手里已经空了
      noFill();

      // 老鼠脱手：从甩出点沿一道向上的弧线落向窗台，同时从倒吊转正
      var fly = getRatFlyPose(eq);
      push();
      translate(fly.x, fly.y);
      rotate(fly.ang);
      drawRatBody(0, 0, rat.faceLeft, RAT_TAIL_LEN);
      pop();
    }
  }

  // 3) 已经放在窗台上的老鼠
  if (rat.state === "onSill") {
    drawRatBody(rat.x, rat.y - 6, rat.faceLeft, RAT_TAIL_LEN);
  }
}



// ============================================================
// 派的交互（新增）
// ============================================================

// 处理点击派（窗台上 / 地上的，每个派独立）。返回 true 表示点击被消费
function tryPieClick(mx, my) {
  // 遍历所有派，找到被点中的那一个
  for (var i = 0; i < pies.length; i++) {
    var p = pies[i];
    // 只有窗台上和地上的派可以点击（手里的/递送中的/男孩的都不行）
    if (p.location !== "sill" && p.location !== "ground") {
      continue;
    }
    // 点得不够准 -> 看下一个派
    if (dist(mx, my, p.x, p.y) >= PIE_CLICK_R) {
      continue;
    }

    var dx = thief.x - p.x;
    var dy = thief.y - p.y;
    if (crateFlip.phase === "none" && dx * dx + dy * dy < PIE_REACH * PIE_REACH) {   // 空中（翻木箱）不算够得着
      // 够得着：拾取。小偷同一时间只能拿一个派
      if (hasCarriedPie()) {
        showFeedback("小偷手里已经拿着一个派了，先放下或送出去");
        return true;
      }
      var wasOnSill = (p.location === "sill");
      // 开始取派动画：向上伸出双臂抓派，然后收回胸口；动画结束才算"到手"
      pieLift.phase = "lifting";
      pieLift.startAt = millis();
      pieLift.pie = p;
      pieLift.fromX = p.x;
      pieLift.fromY = p.y;
      p.location = "lifting";
      collectedPie = true;             // 记住：曾经拾取过派（左上角图标亮起）
      showFeedback("小偷拿到了派！");
      if (wasOnSill) {
        onSillPieTaken(); // 窗台上的派消失 -> 触发厨师剧情
      }
    } else {
      // 够不着：先走过去（第二次点击再拾取）
      cancelCrateHiding();
      pendingDoorIndex = -1;
      pendingGive = false;
      if (p.location === "sill") {
        // 窗台比较高，走到窗户正下方的墙脚
        thief.targetX = p.x;
        thief.targetY = 398;
      } else {
        thief.targetX = p.x;
        thief.targetY = constrain(p.y + 16, GROUND_TOP, 566);
      }
      thief.moving = true;
      showFeedback("小偷走向派");
    }
    return true;
  }
  return false;
}

// 处理点击小偷本体（把口袋里的派直接放到身前地上）。返回 true 表示点击被消费
function tryThiefClick(mx, my) {
  if (thief.hidingInCrate || thief.inHouse) {
    return false; // 藏起来/在屋里时不响应"点小偷"
  }
  if (dist(mx, my, thief.x, thief.y - 14) < THIEF_CLICK_R) {      // 以胸口（y-14）为圆心
    if (hasCarriedPie()) {
      // 直接把派放到身前（右手边地上），不再经过"头顶"环节
      // 地上已经有派时往右错开一点，避免完全叠在一起
      var carried = getCarriedPie();
      carried.location = "ground";
      carried.x = constrain(thief.x + 28 + countGroundPies() * 18, 20, CANVAS_W - 20);
      carried.y = thief.y;
      cancelPieLift();   // 取派动画也一并取消
      pendingGive = false;
      showFeedback("小偷把派放在了身前");
    } else {
      showFeedback("小偷看了看自己：身上没有派");
    }
    return true;
  }
  return false;
}

// ============================================================
// 把派交给小男孩（新增）
// ============================================================

// 处理点击小男孩头顶的白色实心圆。返回 true 表示点击被消费
// 圆圈出现的条件：小偷手里有派 + 小男孩已站定 + 小偷离小男孩足够近
function tryGivePieClick(mx, my) {
  if (!canShowGiveBubble()) {
    return false;
  }
  // 圆心在小男孩头顶上方
  var bx = boy.x;
  var by = boy.y - 48;      // 头顶（y-23）上方
  if (dist(mx, my, bx, by) < BOY_GIVE_CLICK_R) {
    // 让小偷走到小男孩身前的交派站位
    pendingGive = true;
    cancelCrateHiding();
    pendingDoorIndex = -1;
    cancelPlanePick();
    thief.targetX = BOY_GIVE_SPOT.x;
    thief.targetY = BOY_GIVE_SPOT.y;
    thief.moving = true;
    showFeedback("小偷走过去把派交给小男孩");
    return true;
  }
  return false;
}

// 头顶圆圈能不能出现（点击判定和绘制共用这一个判断）
function canShowGiveBubble() {
  if (!hasCarriedPie()) {
    return false; // 小偷手里没派
  }
  if (boy.state !== "standing") {
    return false; // 小男孩还没走出来 / 还没站定
  }
  if (thief.hidingInCrate || thief.inHouse) {
    return false; // 小偷藏着或在屋里，没法送派
  }
  var dx = thief.x - boy.x;
  var dy = thief.y - boy.y;
  return dx * dx + dy * dy < BOY_GIVE_DIST * BOY_GIVE_DIST;
}

// 交派流程的每帧更新（在 updateGame 里调用）
function updatePieGive() {
  // 阶段一：小偷正走向小男孩身前，到站后开始交派动画
  if (pendingGive && !thief.moving) {
    pendingGive = false;
    var carried = getCarriedPie();
    // 男孩必须还在原地等着，否则这单作废（他已经跑回风车了）
    if (carried !== null && boy.state === "standing") {
      // 派出现在小偷胸前，之后每帧向小男孩胸前移动
      carried.location = "handing";
      carried.x = thief.x;
      carried.y = thief.y - 2;
      cancelPieLift();   // 取派动画也一并取消
      showFeedback("小偷把派递给了小男孩");
    }
  }

  // 阶段二：所有"递送中"的派都向小男孩胸前移动（互不影响，各自独立）
  for (var i = 0; i < pies.length; i++) {
    var p = pies[i];
    if (p.location !== "handing") {
      continue;
    }
    // 男孩已经不在原地（跑回风车了）：派掉在原地地上，不能再追着他进屋
    if (boy.state !== "standing") {
      p.location = "ground";
      p.y = constrain(p.y, GROUND_TOP, 560);
      continue;
    }
    var nBoy = countBoyPies();
    var slot = boyPieSlot(nBoy, nBoy + 1);        // 到了就是第 nBoy+1 个派：落在手里该在的位置（跟着晃）
    var tx = slot.x;
    var ty = slot.y + boyEatBob();
    var dx = tx - p.x;
    var dy = ty - p.y;
    var d = sqrt(dx * dx + dy * dy);
    if (d < PIE_HAND_SPEED) {
      // 到达：这个派正式交给小男孩（其他派不受影响）
      p.location = "boy";
      p.x = tx;
      p.y = ty;
      showFeedback("派交给了小男孩！");
    } else {
      p.x = p.x + (dx / d) * PIE_HAND_SPEED;
      p.y = p.y + (dy / d) * PIE_HAND_SPEED;
    }
  }
}

// ============================================================
// 每帧更新（play 状态）
// ============================================================

function updateGame() {
  moveThief();      // 小偷移动 + 碰撞（翻进 / 翻出木箱的那一段也在里面推进）
  checkCrateArrival(); // 点了木箱、人已走到落脚点：开始往箱子里翻
  updateCakeSteal();// 偷橱窗蛋糕的流程（店里那段穿墙，自己改坐标）
  checkDoorEntry(); // 一键进门：到门前自动开门走进去
  updatePieLift();  // 取派动画（向上伸手抓 -> 收回胸口）
  updatePieGive();  // 送派给小男孩的流程（走到位 + 交派动画）
  updatePlanePick(); // 捡纸飞机的流程（走到纸飞机旁 + 弯腰伸手）
  updateBaker();    // 厨师剧情状态机
  updateBoy();      // 小男孩剧情（走出风车）
  updateRat();      // 老鼠剧情（来啃派 + 被小偷提走）
  updateRatSill();  // 甩老鼠上窗台的流程（走到窗下 -> 抬手 -> 甩出去 -> 落到窗台）
  checkHiding();    // 小偷躲藏判定（木桶 + 木箱）
  checkInHouse();   // 小偷是否在房子门洞里
  checkCaught();    // 是否被发现
}

// ---------------- 躲藏判定 ----------------

function checkHiding() {
  thief.hiding = false;

  // 逃跑冲刺那几秒：他已经"豁出去了"，草丛/躲藏点都不算躲（画面上也画在草丛之上）
  if (escape.active) {
    thief.inBush = false;
    return;
  }

  // 圆形躲藏点（原来只有木桶，现在这个列表是空的，保留兜底）
  for (var i = 0; i < hidingSpots.length; i++) {
    var s = hidingSpots[i];
    var dx = thief.x - s.x;
    var dy = thief.y - s.y;
    if (dx * dx + dy * dy < s.r * s.r) {
      thief.hiding = true;
    }
  }

  // 木箱（新增）：只要处于"躲在木箱里"的标记状态就算躲藏
  if (thief.hidingInCrate) {
    thief.hiding = true;
  }

  // 草丛：人站在草丛那条带子里就算躲藏（可以左右走动，走出来就不再隐藏）
  thief.inBush = inBush(thief.x, thief.y);
  if (thief.inBush) {
    thief.hiding = true;
  }
}

// 某个坐标是不是落在草丛里（用小偷的基准点 = 脚底/胯部那一行来判断）
// 稍稍往里收 4px，避免"贴着边"时一会儿算在里面、一会儿算在外面
function inBush(x, y) {
  return x >= bush.x + 4 && x <= bush.x + bush.w - 4 &&
         y >= bush.y + 4 && y <= BUSH_BOTTOM;
}

// ---------------- 进房子判定（原有逻辑保留） ----------------

function checkInHouse() {
  thief.inHouse = false;
  for (var i = 0; i < houseInteriors.length; i++) {
    if (isThiefInRect(houseInteriors[i])) {
      thief.inHouse = true;
    }
  }
}

// ---------------- 被发现判定（视野规则保留 + 新增厨师在屋内看不见） ----------------

// 厨师此刻是否"人在街上、眼睛朝着街道"（被发现判定的前提条件）
function bakerWatchingStreet() {
  // 两种巡逻：房子正面的四段（patrol）+ 蛋糕被偷后整条街来回（patrolAll）
  if (baker.state === "patrol" || baker.state === "patrolAll") {
    return true;
  }
  if (baker.state === "entering") {
    // 回屋路线是"先平着走回门口，再竖直钻进房门"：
    //   0 号点 = 街面上门口正下方那个点（这一整段都在街面上平着走，回头看得见人）
    //   wpIndex >= 1 时已经在往门洞里竖直上升，脸朝着门里，就看不到街上了
    return baker.wpIndex === 0;
  }
  return false;
}

function checkCaught() {
  // 已经跑起来了（点了画面最右边、抱着蛋糕往画面外冲）：这一段不算被抓，
  // 否则玩家刚点完就被身后巡逻的厨师逮住，等于这个按钮白点
  if (escape.active) {
    return;
  }

  // 新增：小偷正在偷橱窗里的蛋糕，而厨师已经回到屋内（y < 380 = 进了房子）
  // —— 他站在店里/门洞里，一览无余，直接被抓。
  // 这条判断只看"厨师是否进屋"，与原有的半平面视野规则无关。
  var thiefInStore = thief.inBakery ||
                     (cakeSteal.phase === "entering" || cakeSteal.phase === "out");
  if (thiefInStore && baker.y < 380) {
    showFeedback("厨师回到店里，正好撞见你！");
    gameState = "caught";
    return;
  }

  // 小偷躲藏中 -> 看不见
  if (thief.hiding) {
    return;
  }
  // 小偷在房子门洞里 -> 看不见（原有机制）
  if (thief.inHouse) {
    return;
  }
  // 新增：厨师只有在"人在屋外、眼睛朝着街道"时才看得见小偷。
  //   patrol / patrolAll —— 在房子正面 / 整条街上来回巡逻
  //   entering          —— 骂完小男孩（或巡逻走完）转身往房子走，
  //                        还没进门、仍在街面上平着走的那一段，回头也会看见人
  // 藏在房子里 / 在窗户里 / 竖直钻进房门的时候，都看不见屋外的小偷。
  if (!bakerWatchingStreet()) {
    return;
  }

  // 左右半平面检查（原有规则：面朝哪边哪边全可见，背后看不见）
  var facingX = cos(baker.facing);
  // 例外：他正在竖直方向走（facing ≈ ±90°）时，其实是朝着 / 背着镜头走，
  // 左右两边都没在看。以前这里 cos 会算出 ±6e-17，被当成"面朝右"，
  // 于是他一从门洞里迈到街上，就把右边所有人都算进视野了 ——
  // 玩家刚点完橱窗蛋糕（小偷从右边过来）就会被这一帧秒抓。
  if (abs(facingX) < 0.2) {
    return;
  }
  if (facingX < 0) {
    if (thief.x >= baker.x) {
      return;
    }
  } else {
    if (thief.x <= baker.x) {
      return;
    }
  }

  // 木桶遮挡检查（原有规则）
  if (isBlockedByBarrel(baker.x, baker.y, thief.x, thief.y)) {
    return;
  }

  gameState = "caught";
  // 回屋路上被抓：给一句贴合剧情的提示（骂完人一转身就撞见）
  if (baker.state === "entering") {
    showFeedback("厨师一转身，正好看见你站在街上！");
  }
}

// 视线是否被木桶挡住（原有逻辑）
function isBlockedByBarrel(x1, y1, x2, y2) {
  for (var i = 0; i < hidingSpots.length; i++) {
    var s = hidingSpots[i];
    var d = distPointToSegment(s.x, s.y, x1, y1, x2, y2);
    if (d < s.r) {
      return true;
    }
  }
  return false;
}

// 点到线段的最短距离（原有逻辑）
function distPointToSegment(px, py, x1, y1, x2, y2) {
  var segX = x2 - x1;
  var segY = y2 - y1;
  var pointX = px - x1;
  var pointY = py - y1;
  var segLenSq = segX * segX + segY * segY;
  if (segLenSq === 0) {
    return sqrt(pointX * pointX + pointY * pointY);
  }
  var t = (pointX * segX + pointY * segY) / segLenSq;
  t = constrain(t, 0, 1);
  var projX = x1 + segX * t;
  var projY = y1 + segY * t;
  var dx = px - projX;
  var dy = py - projY;
  return sqrt(dx * dx + dy * dy);
}

// ============================================================
// 重置关卡：回到全新的开局状态
// ============================================================

function resetLevel() {
  // 小偷：回到木箱里，直接处于躲藏状态
  thief.x = crateCX;
  thief.y = crateCY;
  thief.targetX = crateCX;
  thief.targetY = crateCY;
  thief.moving = false;
  thief.hiding = false;
  thief.inHouse = false;
  thief.hidingInCrate = true;
  thief.inBakery = false;
  thief.inBush = false;
  resetThiefPath();
  // 没有"正翻进 / 翻出木箱"的半截动作，也没有"要去箱子"的念头
  crateFlip.phase = "none";
  crateFlip.leaveAfter = false;
  crateWant = "none";

  // 橱窗蛋糕：重新长回来，偷蛋糕的流程也清空
  cake.stolen = false;
  cakeSteal.phase = "none";
  cakeSteal.startAt = 0;
  cakeSteal.caughtAt = 0;

  // 取派动画也清空
  pieLift.phase = "none";
  pieLift.pie = null;

  // 逃跑：取消"正往外冲"的状态
  escape.active = false;
  escape.startAt = 0;
  winShownAt = 0;

  // 厨师：藏回房子里，开局 5 秒后去窗户放派
  baker.x = BAKER_HIDE_X;
  baker.y = BAKER_WALK_Y;
  baker.facing = 0;
  baker.state = "hidden";
  baker.wp = [];
  baker.wpIndex = 0;
  baker.pendingExit = false;
  baker.stateTimer = 0;
  baker.alerted = false;        // 清掉"已经为蛋糕被偷感叹过"的标记
  baker.allRangePatrol = false; // 回到原来的四段巡逻
  baker.hiddenUntil = millis() + FIRST_PIE_DELAY;

  // 派：全部清空（每个派都是独立的，重开一局才是全新的一批）
  pies = [];
  pendingGive = false; // 取消未完成的送派流程

  // 门全部关闭、清空待进门记录
  pendingDoorIndex = -1;
  for (var i = 0; i < doors.length; i++) {
    doors[i].open = false;
  }

  // 小男孩：藏回风车里，重新等 15 秒再出来
  boy.x = BOY_DOOR_IN.x;
  boy.y = BOY_DOOR_IN.y;
  boy.state = "hidden";
  boy.wp = [];
  boy.wpIndex = 0;
  boy.appearAt = millis() + BOY_DELAY;

  // 老鼠：这一局还没有老鼠（等小男孩丢下派之后才会安排）
  rat.state = "none";
  rat.x = 0;
  rat.y = 0;
  rat.targetX = 0;
  rat.faceLeft = true;
  rat.appearAt = 0;
  rat.pie = null;
  rat.walkTargetX = 0;
  rat.walkTargetY = 0;
  rat.liftStart = 0;
  rat.liftSide = -1;
  rat.sillAt = 0;
  rat.jumpStart = 0;
  rat.jumpFromX = 0;
  rat.jumpFromY = 0;
  // "把老鼠放到窗台"的流程也归零
  ratSill.phase = "none";
  ratSill.startAt = 0;
  ratSill.side = -1;

  // 风车二层的窗户关回去，纸飞机收走，"捡过纸飞机"也清零
  millWindowOpen = false;
  paperPlane.state = "none";
  planeTaken = false;
  collectedPie = false;
  collectedRat = false;
  cancelPlanePick();

  buildLevel();
}

// ============================================================
// 绘制函数（只画画，不改逻辑）
// ============================================================

// ---------------- 开始界面 ----------------
// 分两段：
//   title   —— 屏幕中间粗花体 "Tiny Thief"（白色勾边），下方一个"圆中包三角形"的播放符号；
//              点击符号 -> 进入 mission 段
//   mission —— 清空标题，改成花体 "Your mission: The CAKE"，下方画一个三层蛋糕剪影；
//              然后用铅笔字迹在蛋糕上画一个圈（2 秒内画完，笔触有轻重缓急）；
//              画完停留一会儿 -> 自动进入游戏

// 播放符号的圆心位置（点击判定也用它）
function startButtonPos() {
  return { x: CANVAS_W / 2, y: CANVAS_H / 2 + 80 };
}

function drawStartScreen() {
  background(30, 35, 60);
  if (startPhase === "title") {
    drawStartTitle();
  } else {
    drawStartMission();
  }
}

// 标题屏：粗花体 "Tiny Thief" + 播放符号
function drawStartTitle() {
  // 标题：粗花体字，暖金色填充 + 白色勾边
  textAlign(CENTER, CENTER);
  textStyle(BOLDITALIC);
  textSize(78);
  stroke(255);
  strokeWeight(4);
  fill(255, 210, 120);
  text("Tiny Thief", CANVAS_W / 2, CANVAS_H / 2 - 70);

  // 播放符号：圆（白色描边）+ 三角形（白色实心），带轻微呼吸缩放
  var btn = startButtonPos();
  var pulse = 1 + 0.06 * Math.sin(millis() / 380);
  var br = 36 * pulse;
  noFill();
  stroke(255);
  strokeWeight(4);
  circle(btn.x, btn.y, br * 2);
  fill(255);
  noStroke();
  var tw = 24 * pulse, th = 28 * pulse;
  // 指向右边的播放三角
  triangle(btn.x - tw * 0.35, btn.y - th / 2,
           btn.x - tw * 0.35, btn.y + th / 2,
           btn.x + tw * 0.65, btn.y);

  noStroke();
  textStyle(NORMAL);
}

// 任务屏：花体 "Your mission: The CAKE" + 三层蛋糕剪影 + 铅笔画圈动画
function drawStartMission() {
  var elapsed = millis() - missionStartAt;

  // 标语：花体字，白色勾边
  textAlign(CENTER, CENTER);
  textStyle(BOLDITALIC);
  textSize(42);
  stroke(255);
  strokeWeight(3);
  fill(255, 210, 120);
  text("Your mission: The CAKE", CANVAS_W / 2, 170);
  noStroke();
  textStyle(NORMAL);

  // 三层蛋糕剪影（浅色实心形状，铅笔痕才看得见）
  var cakeCX = CANVAS_W / 2;
  var cakeTopY = 270;          // 顶层顶的 y
  drawStartCakeSilhouette(cakeCX, cakeTopY);

  // 铅笔字迹在蛋糕上画一圈（2 秒内完成，带轻重缓急）
  var rawT = elapsed / MISSION_CIRCLE_TIME;
  if (rawT < 0) rawT = 0;
  if (rawT > 1) rawT = 1;
  // 缓急：非匀速（中段略快、个别地方顿一下）
  var t = rawT - 0.07 * Math.sin(rawT * Math.PI * 3);
  if (t < 0) t = 0;
  if (t > 1) t = 1;
  // 圆心对准蛋糕中心（顶层顶 270 + 总高 102 的中点 = 321）
  drawPencilCircle(cakeCX, cakeTopY + 51, 100, t);

  // 画完停留后正式进入游戏
  if (elapsed >= MISSION_CIRCLE_TIME + MISSION_HOLD_AFTER) {
    resetLevel();
    gameState = "play";
    startPhase = "title";      // 复位，以备下次回到开始界面
    showFeedback("游戏开始！小偷藏在左边的木箱里");
  }
}

// 开始屏的三层蛋糕剪影：浅色实心形状（顶 cx，顶层顶 cakeTopY）
function drawStartCakeSilhouette(cx, cakeTopY) {
  var w1 = 170, h1 = 38;   // 底层
  var w2 = 128, h2 = 34;   // 中层
  var w3 = 90,  h3 = 30;   // 顶层
  var y1 = cakeTopY + h3 + h2;       // 底层顶
  var y2 = cakeTopY + h3;            // 中层顶
  var y3 = cakeTopY;                 // 顶层顶

  fill(215, 205, 225);
  noStroke();
  // 盘子
  ellipse(cx, y1 + h1 + 6, w1 + 32, 18);
  // 三层（从下往上）
  rect(cx - w1 / 2, y1, w1, h1, 7);
  rect(cx - w2 / 2, y2, w2, h2, 6);
  rect(cx - w3 / 2, y3, w3, h3, 5);
  // 顶上一颗樱桃
  circle(cx, y3 - 8, 16);
}

// 铅笔字迹画圈：从顶部开始顺时针画一圈，progress 0..1
// 笔触粗细随角度起伏（轻重），位置带轻微抖动（手绘感）
function drawPencilCircle(cx, cy, r, progress) {
  if (progress <= 0) return;
  var segs = 96;                       // 把整圈切成 96 段，逐段画才能变粗细
  var startA = -Math.PI / 2;           // 从顶部（12 点钟方向）开始
  var endAngle = startA + progress * Math.PI * 2;
  noFill();
  strokeCap(ROUND);
  for (var i = 0; i < segs; i++) {
    var a0 = startA + (i / segs) * Math.PI * 2;
    if (a0 >= endAngle) break;
    var a1 = startA + ((i + 1) / segs) * Math.PI * 2;
    var aEnd = a1 < endAngle ? a1 : endAngle;
    var mid = (a0 + aEnd) / 2;
    // 轻重：粗细随角度叠加两个频率的正弦，形成明显的轻重起伏
    var w = 2.8 + 1.8 * Math.sin(mid * 4.3) + 1.1 * Math.sin(mid * 11 + 0.6);
    if (w < 1.3) w = 1.3;
    // 石墨色，深浅也随角度微变
    var v = Math.round(22 * Math.sin(mid * 6.7 + 0.4));
    stroke(138 + v, 128 + v, 152 + v);
    strokeWeight(w);
    // 手抖：沿法线方向轻微偏移
    var jx = 0.55 * Math.sin(mid * 21);
    var jy = 0.55 * Math.cos(mid * 27);
    arc(cx + jx, cy + jy, r * 2, r * 2, a0, aEnd, OPEN);
  }
  noStroke();
}

// ---------------- 游戏画面 ----------------

function drawGame() {
  drawSkyAndGround();
  drawWindmill();
  drawBakery();      // 含开着的窗户 + 窗台
  // 躲在木箱里 / 正在翻进翻出：人画在木箱后面那一层，箱子正面挡住身体（见 thiefBehindCrate）
  var thiefBehind = thiefBehindCrateNow();
  if (thiefBehind) {
    drawThief();
  }
  drawCrate();       // 木箱
  drawDoors();
  drawGroundLine();  // 地面边线压在房子和门的底边之上，线才是连续的
  drawPie();         // 窗台上的派 / 地上的派
  drawRatOnGround(); // 来啃派的老鼠（画在派之上）
  drawBaker();       // 厨师（屋内自动被"挡住"，窗口只露上半身）
  drawSillPieOverBaker();  // 厨师正在放派时，窗台上的派压在厨师身上（派在前）
  drawOpenWindowFront();  // 窗框压在厨师之上（上沿是斜的，要把厨师帽子上方漏出来的楔形盖掉）
  // 橱窗里的蛋糕画在厨师之后：厨师走到玻璃后面时，剪影被蛋糕挡住（蛋糕在前、人在后）
  drawThiefInGlassBody();  // 偷蛋糕的小偷：身体（在蛋糕之后，下半身被托盘挡住）
  drawDisplayCake();
  drawDisplayCakeReflection(); // 四条反光斜线扫到蛋糕上的那一段（压在蛋糕之上、小偷双臂之下）
  drawThiefInGlassArms();  // 偷蛋糕的小偷：双臂（在蛋糕之前，伸到蛋糕上面）
  drawDisplayGlassFront(); // 小偷在屋里偷蛋糕时的半透明蓝罩（压在最上面）；厨师经过时不压，橱窗颜色不变
  drawDisplayAwning();     // 橱窗的棚顶：一半搭在橱窗顶上，画在橱窗所有东西之后
  drawBakerAlert();  // 发现蛋糕不见：橱窗里厨师头右上角的红色感叹号（画在最上层）
  drawScoldMarks();  // 责骂小男孩时：头部前方的摇摆锯齿线 + 红色感叹号
  if (!escape.active && !thiefBehind) {
    drawThief();
  }
  drawRatLift();     // 被小偷提着尾巴、左右摆动的老鼠（手臂压在小偷身上）
  drawPieLift();     // 取派动画：向上伸出的双臂 + 移动中的派（压在小偷身上）
  drawRatSill();     // 窗口上方的白圆（里面是老鼠）+ 抬手甩老鼠 + 窗台上的老鼠
  // 草丛画在小偷之后：小偷站在草丛里的那部分被草丛遮住，只从顶端露出一点脑袋
  drawBush();
  // 逃跑冲刺这段画在草丛之上：抱着蛋糕一路冲出画面，穿过草丛也得看得见人
  if (escape.active) {
    drawThief();
  }
  drawBoy();         // 小男孩（走出风车后一直站在风车最左侧）
  drawGivePie();     // 交派相关：头顶白色圆圈 + 胸前移动的派（画在人物之后，盖在上面）
  drawPaperPlane();  // 纸飞机：从风车二层窗户飞出来，落在草丛上（画在草丛和人物之上）
  drawExitSign();    // 画面最右边的木牌（"溜走"出口，从头到尾都在）
  drawCollectIcons();
  drawFeedback();
}

// 天空 + 地面：地面是一条略上凸的曲线（见 groundY），房子的底边顺着同一条线画
function drawSkyAndGround() {
  noStroke();
  fill(110, 160, 220);
  rect(0, 0, CANVAS_W, CANVAS_H);

  fill(180, 140, 90);
  beginShape();
  vertex(0, CANVAS_H);
  vertex(0, groundY(0));
  groundVertices(0, CANVAS_W);
  vertex(CANVAS_W, CANVAS_H);
  endShape(CLOSE);
  noStroke();
}

// 地面那条深色边线：画在房子和门之后，这样线是连续的，
// 看上去就是房子"坐"在线上，而不是把线切断
function drawGroundLine() {
  noFill();
  stroke(120, 90, 55);
  strokeWeight(3);
  beginShape();
  vertex(0, groundY(0));
  groundVertices(0, CANVAS_W);
  endShape();
  noStroke();
}

// 把 xa~xb 这一段地面曲线（每 20px 取一点）加进当前正在画的多边形。
// 调用方向决定顶点顺序：从 xa 往 xb 走，xa 可以大于 xb。
function groundVertices(xa, xb) {
  var step = (xb >= xa) ? 20 : -20;
  var n = Math.floor(Math.abs(xb - xa) / Math.abs(step));
  for (var i = 0; i <= n; i++) {
    var x = xa + step * i;
    vertex(x, groundY(x));
  }
  if (xa + step * n !== xb) {
    vertex(xb, groundY(xb));   // 最后不足一步的零头补上，保证首尾正好落在端点上
  }
}

// 把一块"竖着的矩形底边"换成地面曲线：从 (xa, yTop) 沿曲线走到 (xb, yTop)。
// 用来给房子、门补上 y=380 到地面线之间那一小条 —— 墙底边是平的（380），
// 地面在两边比它低几像素，不补的话房子下面就漏出一条天空。
function groundFoot(xa, xb, yTop) {
  beginShape();
  vertex(xa, yTop);
  vertex(xb, yTop);
  groundVertices(xb, xa);
  endShape(CLOSE);
}

// ---------------- 白色勾边（贴纸风格） ----------------
// 房子、木箱、木牌的外轮廓外侧都加一圈白边，和草丛的白边（BUSH_OUTLINE_W）是同一个做法：
// 先沿着轮廓画一条更粗的白线（线宽 = 本体那条线的线宽 + 2×WHITE_EDGE_W），再把本体盖上去，
// 露在外面的正好是 WHITE_EDGE_W 宽的一圈。拐角都是圆的；线头那一端：
//   roundCap = true  -> 圆头（本体那头也是圆的，比如屋檐的端头，白边跟着它一起变圆）
//   roundCap = false -> 平头（接到地面线、或者被别的部件压住的那一头不会多探出去一截）
var WHITE_EDGE_W = 2;                  // 白边的粗细
var WHITE_EDGE_COL = [255, 255, 255];  // 白边的颜色

// 沿 pts（不闭合的折线）画白色粗线：w = 本体那条线的线宽（本体是一条没有描边的边就传 0）
// 注意：p5 没有 BUTT 常量，strokeCap() 也只认 ROUND / SQUARE / PROJECT（传别的会被悄悄忽略），
// 所以平头线帽直接设画布上下文，画完再恢复成 p5 的默认值 ROUND
function setLineCapFlat(flat) {
  var ctx = (typeof drawingContext !== "undefined") ? drawingContext : null;
  if (ctx) ctx.lineCap = flat ? "butt" : "round";
}

function whiteEdgePath(pts, w, roundCap) {
  noFill();
  stroke(WHITE_EDGE_COL[0], WHITE_EDGE_COL[1], WHITE_EDGE_COL[2]);
  strokeWeight(w + 2 * WHITE_EDGE_W);
  strokeJoin(ROUND);
  setLineCapFlat(!roundCap);
  beginShape();
  for (var i = 0; i < pts.length; i++) vertex(pts[i][0], pts[i][1]);
  endShape();
  setLineCapFlat(false);
  noStroke();
}

// 一个矩形（可以是圆角矩形）的外圈白边：w = 本体描边的线宽
function whiteEdgeRect(x, y, w, h, r, lineW) {
  noFill();
  stroke(WHITE_EDGE_COL[0], WHITE_EDGE_COL[1], WHITE_EDGE_COL[2]);
  strokeWeight(lineW + 2 * WHITE_EDGE_W);
  strokeJoin(ROUND);
  setLineCapFlat(true);
  if (r) rect(x, y, w, h, r); else rect(x, y, w, h);
  setLineCapFlat(false);
  noStroke();
}

// ---------------- 面包店的白/棕分界线 + 木框架构 ----------------

// 分界线：从左檐角 (80,241) 到右檐角 (420,197) 的一条直线（左低右高，落差 44px）。
// 它既是白色山墙和一层暖灰墙的交界，也是木梁的中线。
// （之前是条贝塞尔弧，用户要求改回直线 —— 别再改回去了）
var BAKERY_DIV = { x0: 80, y0: 241, x1: 420, y1: 197 };

function bakeryDivY(x) {
  var t = (x - BAKERY_DIV.x0) / (BAKERY_DIV.x1 - BAKERY_DIV.x0);
  return BAKERY_DIV.y0 + (BAKERY_DIV.y1 - BAKERY_DIV.y0) * t;
}

// 压在分界线上的木梁，左右不等宽：
//   左端 13px（线上 8 / 线下 5）-> 右端 8px（线上 5 / 线下 3）
// 上宽下窄是因为窗顶离梁底只剩 5~8px，多留一点给一层。
function bakeryBeamTop(x) {
  var t = (x - BAKERY_DIV.x0) / (BAKERY_DIV.x1 - BAKERY_DIV.x0);
  return bakeryDivY(x) - (8 - 3 * t);
}
function bakeryBeamBottom(x) {
  var t = (x - BAKERY_DIV.x0) / (BAKERY_DIV.x1 - BAKERY_DIV.x0);
  return bakeryDivY(x) + (5 - 2 * t);
}
// 画 xa~xb 这一段木梁（整根就是 drawBakeryBeam(80, 420)）
// 木纹按整根梁的坐标画（frame 从 x=80 起算），所以开着的窗户里补画的那一段
// 和整根梁上的纹路是接得上的
function drawBakeryBeam(xa, xb) {
  noStroke();
  fill(TIMBER[0], TIMBER[1], TIMBER[2]);
  quad(xa, bakeryBeamTop(xa), xb, bakeryBeamTop(xb),
       xb, bakeryBeamBottom(xb), xa, bakeryBeamBottom(xa));
  var bt = (bakeryBeamTop(420) - bakeryBeamTop(80)) / 340;      // 上沿的斜率（比下沿缓一点：梁是左粗右细的）
  var n = Math.sqrt(1 + bt * bt);
  drawWoodGrain(function (ctx) {
    tracePoly(ctx, [[xa, bakeryBeamTop(xa)], [xb, bakeryBeamTop(xb)], [xb, bakeryBeamBottom(xb)], [xa, bakeryBeamBottom(xa)]]);
  }, [{ ox: 80, oy: bakeryBeamTop(80), ax: 1 / n, ay: bt / n, lx: -bt / n, ly: 1 / n,
        L: 340 * n, Wd: 13, Wd2: 8, rows: 3, seed: 7, pad: 2 }]);   // 顺着上沿走，从左端 13px 宽收窄到右端 8px
}

// ---------------- 深色墙面上的紫灰色方形补丁 ----------------
// 两栋房子一层那块颜色更深的墙上，零星贴几块紫灰色的正方形补丁，纯装饰，让墙面不那么空。
//   位置按固定编号算出来（grainRand），每帧都一样；只落在露在外面的墙上 ——
//   门、窗、橱窗（含棚顶）、木框、石脚、地面附近都留出空，补丁不会被它们压住一半。
//   两种紫灰交替着用，边长 7~11 不等。
var PATCH_COLORS = [[190, 172, 190], [176, 156, 180]];   // 浅一点 / 深一点的紫灰
var PATCH_GAP = 30;                                       // 相邻两块补丁的中心至少隔多远（零星，不扎堆）
var PATCH_MARGIN = 6;                                     // 补丁离墙沿/木框/地面至少留多少

// 在 x0~x1、y0~y1 这块范围里撒 count 块补丁：inside(box) 判定整块在允许的墙面内，
// avoid 是一串 [x0, y0, x1, y1] 的矩形，补丁和它们谁也不许碰
function buildPatches(o) {
  var out = [], i = 0, guard = 0;
  while (out.length < o.count && guard++ < 6000) {
    var s = o.seed + i * 7; i++;
    var sz = 7 + Math.floor(grainRand(s + 5) * 5);              // 边长 7~11
    var x = o.x0 + grainRand(s) * (o.x1 - o.x0 - sz);
    var y = o.y0 + grainRand(s + 1) * (o.y1 - o.y0 - sz);
    var box = [x, y, x + sz, y + sz], c = [x + sz / 2, y + sz / 2];
    var clear = o.avoid.every(function (r) { return box[2] < r[0] || box[0] > r[2] || box[3] < r[1] || box[1] > r[3]; }) &&
                out.every(function (p) { return Math.hypot(p[0] + p[2] / 2 - c[0], p[1] + p[2] / 2 - c[1]) >= PATCH_GAP; });
    if (clear && o.inside(box)) out.push([Math.round(x), Math.round(y), sz]);
  }
  return out;
}

var _bakeryPatches = null, _millPatches = null;

// 面包店一层的暖灰墙：左右两根木柱之间（x=80/404 那两根，各 16 宽）、横梁之下、地面之上；
// 避开开着的窗户（连同窗顶格挡和窗下长方体）、门（含门框）、橱窗 + 棚顶
function bakeryPatches() {
  if (!_bakeryPatches) {
    _bakeryPatches = buildPatches({
      x0: 80, x1: 420, y0: 197, y1: 380, count: 7, seed: 306,
      inside: function (b) {
        var cx = (b[0] + b[2]) / 2;
        return b[0] >= 80 + 16 + PATCH_MARGIN && b[2] <= 404 - PATCH_MARGIN &&
               b[1] >= bakeryBeamBottom(cx) + PATCH_MARGIN && b[3] <= groundY(cx) - 12;
      },
      avoid: [[92, 215, 178, 372], [203, 298, 277, 380], [267, 253, 409, 380]]
    });
  }
  return _bakeryPatches;
}

// 风车一层的暖灰墙：左右立柱里沿之间、斜长条下方、石脚之上；避开门
function millPatches() {
  if (!_millPatches) {
    _millPatches = buildPatches({
      x0: 620, x1: millX(640), y0: 206, y1: 380, count: 6, seed: 520,
      inside: function (b) {
        var cx = (b[0] + b[2]) / 2, xl = millLeftPostInnerX(b[3]), xr = millX(640) - MILL_POST_T;
        return b[0] >= xl + PATCH_MARGIN && b[2] <= xr - PATCH_MARGIN &&
               b[1] >= millBraceY(cx) + MILL_BRACE_T + PATCH_MARGIN &&
               b[3] <= Math.min(groundY(cx) - 12, millY(300) - 5);
      },
      avoid: [[669, 296, 741, 380]]
    });
  }
  return _millPatches;
}

function drawWallPatches(list) {
  noStroke();
  for (var i = 0; i < list.length; i++) {
    var c = PATCH_COLORS[i % 2];
    fill(c[0], c[1], c[2]);
    rect(list[i][0], list[i][1], list[i][2], list[i][2]);
  }
}

// ---------------- 木纹 ----------------
// 大块的木头上顺着长边画几道深浅棕色的断续细线，看着像木头的纹理。
// 纹路是按"木头的编号"算出来的（grainRand），每一帧都一样，不会闪。
var GRAIN_DARK  = [92, 58, 36];     // 深的那道（比 TIMBER 深两档）
var GRAIN_LIGHT = [150, 104, 68];   // 浅的那道（比 TIMBER 浅一档）

function grainRand(i) {
  var s = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
}

// 一块木头的纹路线段（本地坐标：u 顺着长边 0~L，v 垂直于长边 0~Wd，v 大 = 靠上沿）：
//   排 rows 行，每行的高度略有偏差；每行断成几截，长度和空隙都不等长；深浅交替。
//   pad    = 两端各留出的空白（默认 1）
//   Wd2    = 另一端的宽度（默认和 Wd 相同；一头粗一头细的木头，纹路跟着收窄）
//   slant0 / slant1 = 两端斜切时上沿比下沿短多少：靠上的行两端要多留空，不然会伸到斜口外面
function grainSegments(L, Wd, rows, seed, pad, Wd2, slant0, slant1) {
  var segs = [];
  if (!pad) pad = 1;
  if (Wd2 === undefined) Wd2 = Wd;
  if (!slant0) slant0 = 0;
  if (!slant1) slant1 = 0;
  var R = function (k) { return grainRand(seed * 97.3 + k); };
  var vAt = function (v, u) { return v * (Wd + (Wd2 - Wd) * u / L) / Wd; };
  for (var r = 0; r < rows; r++) {
    var v = (r + 0.5) * Wd / rows + (R(r * 11 + 1) - 0.5) * (Wd / rows) * 0.6;
    var u0 = pad + slant0 * v / Wd, u1 = L - pad - slant1 * v / Wd;   // 这一行可用的范围
    var room = u1 - u0;
    if (room < 3) continue;
    var u = u0 + R(r * 11 + 2) * room * 0.2;
    var k = 0;
    while (u < u1 - 1 && k < 5) {
      var len = 3 + R(r * 11 + 3 + k) * room * 0.26;
      var u2 = Math.min(u1, u + len);
      if (u2 - u >= 1.5) segs.push([u, vAt(v, u), u2, vAt(v, u2), (r + k) % 2 === 0]);
      u = u2 + 1.5 + R(r * 11 + 4 + k) * room * 0.1;
      k++;
    }
  }
  return segs;
}

// 把多边形的轮廓描到 canvas 路径上（裁剪用）
function tracePoly(ctx, pts) {
  ctx.moveTo(pts[0][0], pts[0][1]);
  for (var i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
  ctx.closePath();
}

// 给一块木头画木纹：先用 trace(ctx) 把木头的轮廓裁剪出来，再把 frames 里每一组纹路画进去。
//   每组：{ ox, oy, ax, ay, lx, ly, L, Wd, rows, seed } —— 原点、顺着长边的单位向量、
//         垂直于长边的单位向量（指向木头内部）、长度、宽度、行数、编号
// 环境不支持多边形裁剪时干脆不画（否则细线会画到木头外面）。
// 用 push/pop 把裁剪和描边设置一起收起来：画完之后填色、描边都和进来之前一样。
function drawWoodGrain(trace, frames) {
  var ctx = (typeof drawingContext !== "undefined" && drawingContext) ? drawingContext : null;
  if (!ctx || typeof ctx.clip !== "function" || typeof ctx.lineTo !== "function") return;
  push();
  ctx.beginPath();
  trace(ctx);
  ctx.clip();
  noFill();
  strokeWeight(1);
  for (var f = 0; f < frames.length; f++) {
    var F = frames[f];
    var segs = grainSegments(F.L, F.Wd, F.rows, F.seed, F.pad, F.Wd2, F.slant0, F.slant1);
    for (var i = 0; i < segs.length; i++) {
    var s = segs[i];
    var c = (F.light || s[4]) ? GRAIN_LIGHT : GRAIN_DARK;     // light = 这块木头只要浅色纹路
    stroke(c[0], c[1], c[2]);
      line(F.ox + F.ax * s[0] + F.lx * s[1], F.oy + F.ay * s[0] + F.ly * s[1],
           F.ox + F.ax * s[2] + F.lx * s[3], F.oy + F.ay * s[2] + F.ly * s[3]);
    }
  }
  pop();
}

// 给刚画完的矩形木头补木纹（长边当轴；宽 14px 以上排 4 行、9px 以上 3 行，否则 2 行）
//   light = true 时只画浅色的纹路（一层两根贴边立柱：用户要的是"浅色不规则条纹"）
function woodRectGrain(x, y, w, h, seed, light) {
  var vert = h >= w;
  var Wd = vert ? w : h, L = vert ? h : w;
  var rows = Wd >= 14 ? 4 : (Wd >= 9 ? 3 : 2);
  drawWoodGrain(function (ctx) { ctx.rect(x, y, w, h); },
    [vert ? { ox: x, oy: y, ax: 0, ay: 1, lx: 1, ly: 0, L: L, Wd: Wd, rows: rows, seed: seed, light: light }
          : { ox: x, oy: y, ax: 1, ay: 0, lx: 0, ly: 1, L: L, Wd: Wd, rows: rows, seed: seed, light: light }]);
}

// 木框架构：德国半木结构（Fachwerk）那种"梁柱刷在灰泥墙上"的装饰，构图照原作的山墙：
//   线上（白色山墙）：
//     - 中柱：屋脊正下方 -> 木梁
//     - 横梁：厚 10px，不水平 —— 从左往右稍微抬高 9px（见 RAIL_SLOPE），两端一直伸进檐下棕色木条里
//     - 两根梁端柱：横梁左端、中柱右侧各一根，从横梁落到木梁
//     - 两根直撑：从梁端柱顶（横梁下沿）直着斜到中柱脚
//       （原来是两根弯的弧形撑，用户觉得怪，改成了直的 —— 别再改回去）
//     - 横梁上方两根短竖枨（顶着屋坡）；左侧外间一根竖枨；右侧一根竖枨
//     - 中柱两侧的斜三角里各留一块白，不加东西（原作左上是一扇小窗，这里没加）
//   线下（一层）：立柱，和木梁齐平
// 木色和窗框、门框同一个色，画在墙之后、门窗之前，所以门窗会压在梁上。
// 山墙里的每根木头（和分界线上的木梁、檐下木条）都带木纹（见 drawWoodGrain）。
var TIMBER = [121, 79, 50];
var RAIL_T = 10;                                   // 横梁厚度
var RAIL_TOP_MID = 165;                             // 横梁上沿在中柱 (x=246) 处的 y
var RAIL_SLOPE = -9 / (420 - 163);                 // 横梁的斜率：从左梁端柱到右檐一共抬高 9px（约 2°）
function railTop(x) { return RAIL_TOP_MID + (x - 246) * RAIL_SLOPE; }

function drawBakeryTimber() {
  var W = 6;                         // 梁宽
  var mid = 246;                     // 中柱 = 屋脊的 x
  noStroke();
  fill(TIMBER[0], TIMBER[1], TIMBER[2]);

  // 屋坡在 x 处的 y（檐板压在上面，梁柱的端头藏进檐板里）
  function roofY(x) {
    if (x <= 161) return 241 - (x - 64) * 90 / 97;
    if (x <= mid) return 151 - (x - 161) * 61 / 85;
    return 90 + (x - mid) * 107 / 174;
  }
  // 在 lo~hi 之间找屋坡线和横梁某条边的交点（二分）
  function meetX(lo, hi, f) {
    for (var i = 0; i < 40; i++) {
      var m = (lo + hi) / 2;
      if ((f(lo) > 0) === (f(m) > 0)) lo = m; else hi = m;
    }
    return (lo + hi) / 2;
  }

  // ---- 白色山墙 ----
  rect(mid - W / 2, 93, W, bakeryDivY(mid) - 93);                 // 中柱
  woodRectGrain(mid - W / 2, 93, W, bakeryDivY(mid) - 93, 1);

  // 横梁：左右两端一直伸进檐下的棕色木条里。两头的斜边顺着屋坡线走、埋在木条下面，
  // 露出来的部分正好从木条内沿起步（木条和檐板是后画的，会盖住伸进去的那截）
  var xTL = meetX(64, mid, function (x) { return roofY(x) - railTop(x); });
  var xTR = meetX(mid, 420, function (x) { return roofY(x) - railTop(x); });
  var xBR = meetX(mid, 420, function (x) { return roofY(x) - railTop(x) - RAIL_T; });
  var xBL = meetX(64, mid, function (x) { return roofY(x) - railTop(x) - RAIL_T; });
  var rail = [
    { x: xTL, y: railTop(xTL) }, { x: xTR, y: railTop(xTR) },
    { x: xBR, y: railTop(xBR) + RAIL_T }, { x: xBL, y: railTop(xBL) + RAIL_T }
  ];
  quad(rail[0].x, rail[0].y, rail[1].x, rail[1].y, rail[2].x, rail[2].y, rail[3].x, rail[3].y);
  var rn = Math.sqrt(1 + RAIL_SLOPE * RAIL_SLOPE);
  drawWoodGrain(function (ctx) {
    tracePoly(ctx, [[rail[0].x, rail[0].y], [rail[1].x, rail[1].y], [rail[2].x, rail[2].y], [rail[3].x, rail[3].y]]);
  }, [{ ox: rail[3].x, oy: rail[3].y, ax: 1 / rn, ay: RAIL_SLOPE / rn, lx: RAIL_SLOPE / rn, ly: -1 / rn,
        L: (rail[2].x - rail[3].x) * rn, Wd: RAIL_T, rows: 3, seed: 2,
        slant0: rail[0].x - rail[3].x, slant1: rail[2].x - rail[1].x }]);   // 两头的斜口：上沿比下沿短

  // 从横梁落到木梁的三根竖枨：两根梁端柱（163、315）+ 右侧一根（359）。上端插进横梁 1px，不留缝
  var posts = [[163, 3], [315, 4], [359, 5]];
  for (var p = 0; p < posts.length; p++) {
    var px = posts[p][0], py = railTop(px + W / 2) + 1, ph = bakeryDivY(px + W / 2) - py;
    rect(px, py, W, ph);
    woodRectGrain(px, py, W, ph, posts[p][1]);
  }
  // 横梁上方的短竖枨（左、右）：顶着屋坡，下端插进横梁 1px
  var shorts = [[199, 6], [289, 8]];
  for (var s = 0; s < shorts.length; s++) {
    var sx = shorts[s][0], sy = roofY(sx + W / 2) + 1, sh = railTop(sx + W / 2) - sy + 1;
    rect(sx, sy, W, sh);
    woodRectGrain(sx, sy, W, sh, shorts[s][1]);
  }
  var ox = 125, oy = roofY(128) + 1, oh = bakeryDivY(128) - roofY(128) - 1;
  rect(ox, oy, W, oh);                                             // 左外间的竖枨
  woodRectGrain(ox, oy, W, oh, 9);
  // （左外间原来还有一根 y=196 的矮横梁：横梁加厚到 180 之后两根横杠离得太近，去掉了）

  // 两根直撑：从梁端柱顶（横梁下沿）直着斜到中柱脚
  var footY = bakeryDivY(mid) - 1;
  var braces = [
    [[169, railTop(169) + RAIL_T - 1], [245, footY], 11],
    [[315, railTop(315) + RAIL_T - 1], [247, footY], 12]
  ];
  for (var b = 0; b < braces.length; b++) {
    var A = braces[b][0], B = braces[b][1];
    var bl = Math.sqrt((B[0] - A[0]) * (B[0] - A[0]) + (B[1] - A[1]) * (B[1] - A[1]));
    var ux = (B[0] - A[0]) / bl, uy = (B[1] - A[1]) / bl;     // 顺着撑的方向
    var nx = -uy, ny = ux;                                    // 垂直于撑
    var corners = [
      [A[0] + nx * W / 2, A[1] + ny * W / 2], [B[0] + nx * W / 2, B[1] + ny * W / 2],
      [B[0] - nx * W / 2, B[1] - ny * W / 2], [A[0] - nx * W / 2, A[1] - ny * W / 2]
    ];
    quad(corners[0][0], corners[0][1], corners[1][0], corners[1][1], corners[2][0], corners[2][1], corners[3][0], corners[3][1]);
    drawWoodGrain(function (ctx) { tracePoly(ctx, corners); },
      [{ ox: corners[0][0], oy: corners[0][1], ax: ux, ay: uy, lx: -nx, ly: -ny, L: bl, Wd: W, rows: 2, seed: braces[b][2] }]);
  }

  // ---- 木梁（压在分界线上）----
  drawBakeryBeam(BAKERY_DIV.x0, BAKERY_DIV.x1);

  // ---- 一层的立柱：从木梁底一直落到地面曲线 ----
  // （窗/门之间原来还有一根 6px 的立柱 x=191：用户要求去掉，一层只留两端贴边的两根）
  var EW = 16;                                           // 贴边立柱宽度（左右两根一样宽）
  // 贴边立柱：左墙从分界线起，落到地面曲线（80~96，和右边那根 404~420 等宽）
  // 两根贴边立柱只画浅色的不规则木纹（用户要求；山墙上的梁柱是深浅交替的）
  var lp = { x: 80, y: BAKERY_DIV.y0, h: groundY(80 + EW / 2) - BAKERY_DIV.y0 };
  rect(lp.x, lp.y, EW, lp.h);
  woodRectGrain(lp.x, lp.y, EW, lp.h, 41, true);
  // 右墙边的立柱：原来橱窗右边一根 6px、贴墙边一根 6px，中间露 4px 墙色；
  // 现在并成一根 16px 宽的实心木柱（404~420），从木梁底一直落到地面曲线
  var rp = { x: 420 - EW, y: bakeryBeamBottom(420 - EW) - 1 };
  rp.h = groundY(420 - EW / 2) - rp.y + 1;
  rect(rp.x, rp.y, EW, rp.h);
  woodRectGrain(rp.x, rp.y, EW, rp.h, 42, true);
}

// 屋顶折线上第 i 个顶点"往墙里"的方向：单位距离的偏移向量（乘以距离就是偏移量）
// 两个端点就是相邻那段的法线；中间折点取两边法线的角平分线，并按夹角放大，
// 这样相邻两段的偏移线正好交在这一点上（斜接），折点处不裂缝
function roofInward(pts, i) {
  function normal(a, b) {             // a -> b 这段屋坡的法线，指向墙内（右下方）
    var len = Math.sqrt((b.x - a.x) * (b.x - a.x) + (b.y - a.y) * (b.y - a.y));
    return { x: -(b.y - a.y) / len, y: (b.x - a.x) / len };
  }
  var n1 = i > 0 ? normal(pts[i - 1], pts[i]) : null;
  var n2 = i < pts.length - 1 ? normal(pts[i], pts[i + 1]) : null;
  if (!n1) return n2;
  if (!n2) return n1;
  var bx = n1.x + n2.x, by = n1.y + n2.y;
  var bl = Math.sqrt(bx * bx + by * by);
  bx /= bl; by /= bl;
  var k = 1 / (bx * n1.x + by * n1.y);   // 角平分线比法线长 1/cos(半角)
  return { x: bx * k, y: by * k };
}

// 黄色檐板下面的棕色木条：檐板是 9px 粗的描边（中心线两侧各 4.5px），
// 这条木条从 4.5px 处（黄板的下沿）起，再往墙里 EAVE_WOOD_T px，整条紧贴着檐板
var EAVE_WOOD_T = 7;
// 檐板里侧木条的端头：从檐口端点 pe 沿"往墙里"的方向 4.5px（= near，黄板的内沿）到 4.5 + EAVE_WOOD_T（= far）。
//   方向 = roofInward 里用的那段屋坡 a -> b 的法线（左端 = EAVE_L -> CREASE，右端 = RIDGE -> EAVE_R）。
//   画白色勾边时要用（见 drawBakery）
function eaveWoodEnd(pe, a, b) {
  var len = Math.sqrt((b.x - a.x) * (b.x - a.x) + (b.y - a.y) * (b.y - a.y));
  var d = { x: -(b.y - a.y) / len, y: (b.x - a.x) / len };
  return { near: { x: pe.x + d.x * 4.5, y: pe.y + d.y * 4.5 },
           far:  { x: pe.x + d.x * (4.5 + EAVE_WOOD_T), y: pe.y + d.y * (4.5 + EAVE_WOOD_T) } };
}

function drawEaveBoard(p0, p1, p2, p3) {
  var pts = [p0, p1, p2, p3];
  var near = [], far = [];
  for (var i = 0; i < pts.length; i++) {
    var d = roofInward(pts, i);
    near.push({ x: pts[i].x + d.x * 4.5, y: pts[i].y + d.y * 4.5 });
    far.push({ x: pts[i].x + d.x * (4.5 + EAVE_WOOD_T), y: pts[i].y + d.y * (4.5 + EAVE_WOOD_T) });
  }
  fill(TIMBER[0], TIMBER[1], TIMBER[2]);
  noStroke();
  beginShape();
  for (var j = 0; j < near.length; j++) vertex(near[j].x, near[j].y);
  for (var k = far.length - 1; k >= 0; k--) vertex(far[k].x, far[k].y);
  endShape(CLOSE);

  // 木纹：整条木条裁一次，三段屋坡各自顺着坡向画
  var outline = [];
  for (var a = 0; a < near.length; a++) outline.push([near[a].x, near[a].y]);
  for (var b = far.length - 1; b >= 0; b--) outline.push([far[b].x, far[b].y]);
  var frames = [];
  for (var s = 0; s < pts.length - 1; s++) {
    var sx0 = near[s].x, sy0 = near[s].y, dx = near[s + 1].x - sx0, dy = near[s + 1].y - sy0;
    var sl = Math.sqrt(dx * dx + dy * dy);
    frames.push({ ox: sx0, oy: sy0, ax: dx / sl, ay: dy / sl, lx: (far[s].x - sx0) / EAVE_WOOD_T, ly: (far[s].y - sy0) / EAVE_WOOD_T,
                  L: sl, Wd: EAVE_WOOD_T, rows: 2, seed: 20 + s, pad: 6 });   // 两端是斜接着的（屋脊处偏得最多），多留点空
  }
  drawWoodGrain(function (ctx) { tracePoly(ctx, outline); }, frames);
}

// 面包店：墙体 + 橱窗 + 悬挂的松饼招牌
// 轮廓改成参考图左边那栋：正面是个大三角山墙（屋顶就是山墙本身），
// 原来那顶红色三角屋顶去掉了 —— 墙往上收成一个尖，两条坡线压一道浅奶油色檐边
function drawBakery() {
  // ---- 轮廓：照原作 1:1 还原（形状 / 比例 / 大小）----
  // 量自原作截图（ref 像素）：墙 175~435（宽 260）、地面 306、
  //   左檐尖 (163,200)、折角 (237,131)、屋脊 (302,84)、右檐口 (430,166)
  //   => 高 222，高宽比 0.854；屋脊在墙中心（302 vs 305），左右坡不对称
  // 映射到本关：墙仍是 80~420（碰撞不能动，宽 340），缩放 340/260 = 1.307
  //   x' = 80  + (rx - 175) * 1.307
  //   y' = 380 - (306 - ry) * 1.307
  // 于是整栋从 252 高长到 290 高，屋脊从 128 抬到 90，左檐不再挑到画面外。
  var EAVE_L = { x: 64,  y: 241 };   // 左檐尖（只挑出墙外 16px，原作 12px）
  var CREASE = { x: 161, y: 151 };   // 左坡折角（原作折角，不是台阶）
  var RIDGE  = { x: 246, y: 90  };   // 屋脊：墙中心（原作 302/305 ≈ 正中）
  var EAVE_R = { x: 420, y: 197 };   // 右檐口：落在右墙顶角上（原作不外挑）
  var WALL_L = 80, WALL_R = 420, BASE_Y = 380;

  // ---- 白色勾边：先画在所有东西下面（地面线最后压在底边那一截上）----
  // 左墙 + 挑檐的下沿：从地面往上到檐尖；右墙：从地面往上到檐口。底边贴着地面线的那头是平头
  whiteEdgePath([[WALL_L, groundY(WALL_L)], [WALL_L, EAVE_L.y], [EAVE_L.x, EAVE_L.y]], 0, false);
  whiteEdgePath([[WALL_R, groundY(WALL_R)], [WALL_R, EAVE_R.y]], 0, false);
  // 屋檐：黄板 9px 粗，白边要画在黄板的外侧，所以线宽是 9 + 4；两端是圆头，和黄板的圆头一样
  whiteEdgePath([[EAVE_L.x, EAVE_L.y], [CREASE.x, CREASE.y], [RIDGE.x, RIDGE.y], [EAVE_R.x, EAVE_R.y]], 9, true);
  // 黄板里侧那根棕色木条（见 drawEaveBoard）的两头探出黄板圆头下面一小截，白边也要包住它们：
  // 沿木条的两个端头各画一小段白线（far 那头是圆头）
  var tipL = eaveWoodEnd(EAVE_L, EAVE_L, CREASE), tipR = eaveWoodEnd(EAVE_R, RIDGE, EAVE_R);
  whiteEdgePath([[tipL.near.x, tipL.near.y], [tipL.far.x, tipL.far.y]], 0, true);
  whiteEdgePath([[tipR.near.x, tipR.near.y], [tipR.far.x, tipR.far.y]], 0, true);

  // 墙体 + 山墙：一个整体多边形
  // （地面左 -> 地面右 -> 右墙顶 -> 屋脊 -> 折角 -> 左檐尖 -> 檐底 -> 左墙）
  // 颜色照原作：上半截是白灰泥墙（250,246,236），一层临街的墙稍深一档
  fill(250, 246, 236);
  beginShape();
  groundVertices(WALL_L, WALL_R);    // 底边顺着地面曲线走（见 groundY），从左墙脚到右墙脚
  vertex(EAVE_R.x, EAVE_R.y);
  vertex(RIDGE.x, RIDGE.y);
  vertex(CREASE.x, CREASE.y);
  vertex(EAVE_L.x, EAVE_L.y);
  vertex(WALL_L, EAVE_L.y);   // 挑檐的下沿：从檐尖平着回到墙面
  endShape(CLOSE);

  // 一层的墙：暖灰一档。上沿 = 左檐角 -> 右檐角的直线（见 BAKERY_DIV）
  fill(233, 218, 192);
  beginShape();
  vertex(BAKERY_DIV.x0, BAKERY_DIV.y0);
  vertex(BAKERY_DIV.x1, BAKERY_DIV.y1);
  groundVertices(WALL_R, WALL_L);
  endShape(CLOSE);

  // 一层暖灰墙上的紫灰色方形补丁（压在木框和门窗之下）
  drawWallPatches(bakeryPatches());

  // 木框架构（装饰）：压在墙上、门窗之下
  drawBakeryTimber();

  // 屋顶檐边（黄色檐板）：顺着同一条折线画，整条边就是屋顶唯一的痕迹
  // 9px 粗 = 原作 7px * 1.307；颜色取原作那条奶油黄（243,222,150）
  // 先画紧贴在黄板内侧的棕色木条（见 drawEaveBoard），再画黄板压在上沿上，两条边严丝合缝
  drawEaveBoard(EAVE_L, CREASE, RIDGE, EAVE_R);
  noFill();
  stroke(243, 222, 150);
  strokeWeight(9);
  strokeJoin(ROUND);
  beginShape();
  vertex(EAVE_L.x, EAVE_L.y);
  vertex(CREASE.x, CREASE.y);
  vertex(RIDGE.x, RIDGE.y);
  vertex(EAVE_R.x, EAVE_R.y);
  endShape();
  noStroke();

  // 最左边屋檐下那块竖直悬挂的松饼招牌
  drawHangingSign();

  // 原来这里门右边有一扇 340,240,50,40 的浅蓝小窗，已去掉（纯装饰，无点击/碰撞）。
  // DISP_GAP_TOP = 280 这个数当初是按它的底边定的，现在只当作橱窗上沿的留白值，逻辑不变。

  // 门右边的蓝色玻璃橱窗（新增：高脚托盘 + 三层蛋糕剪影，纯装饰）
  drawDisplayWindow();

  // 橱窗的棚顶在 drawGame 里画（要压在蛋糕和反光之上，见 drawDisplayAwning）

  // 开着的窗户（新增：厨师放派的窗口）
  drawOpenWindow();

  // 原来这里山墙下还有一块 190,205,120,26 的奶油色匾（中间一个棕色椭圆），
  // 贴在白色山墙和一层暖灰墙的交界上，已去掉。
}

// ---------------- 橱窗上方的棚顶 ----------------
// 从橱窗顶上垂下来的一块遮阳棚：粉色布面 + 桃红色波点，整体用白线勾边。
//   棚面：上窄下宽的梯形（像从墙上往外探出来，越靠外越宽）
//   垂幔：棚面下沿垂下来的一条，下摆是一排半圆 —— 波浪形
// 范围（按橱窗外框算，见 makeAwning）：
//   左右离橱窗外框等宽（各宽出 AWNING_MARGIN）；右端正好贴着右墙的木柱（x=404）
//   上下：棚顶自己的一半盖在橱窗上（AWNING_OVERLAP = 0.5）——
//         棚顶整高 = 棚面 32 + 波浪 9 = 41，上沿在橱窗外框顶上方 20.5，波浪下尖伸到外框顶下方 20.5。
//         （不是"盖住橱窗的一半高"：那样整个蛋糕都会被挡住）
//   棚顶画在橱窗之后（蛋糕、反光之上），被盖住的那一截橱窗是真的看不见
var AWNING_MARGIN  = 9;    // 棚顶左右比橱窗外框各宽出多少
var AWNING_H       = 32;   // 棚面高（上沿到垂幔起折线）
var AWNING_WAVE_H  = 9;    // 垂幔的波浪往下垂多少
var AWNING_OVERLAP = 0.5;  // 棚顶自己有多高的一截盖在橱窗上（占棚顶整高的比例）
var AWNING_FRAME   = 5;    // 橱窗外框比玻璃大一圈的量（和 drawDisplayWindow 里的 5 一致）
function makeAwning() {
  var fx0 = displayWindow.x - AWNING_FRAME, fx1 = displayWindow.x + displayWindow.w + AWNING_FRAME;
  var fy0 = displayWindow.y - AWNING_FRAME;                 // 橱窗外框顶
  var waveH = AWNING_WAVE_H;
  var total = waveH + AWNING_H;                              // 棚顶整高
  var bottom = fy0 + total * AWNING_OVERLAP;                 // 波浪下尖
  return {
    x0: fx0 - AWNING_MARGIN, x1: fx1 + AWNING_MARGIN,   // 棚面下沿（= 垂幔起折线）的左右端
    inset: 7,            // 上沿比下沿每边收进去多少（梯形的斜边）
    topY: bottom - total,                                 // 上沿
    valY: bottom - waveH,                                 // 垂幔的起折线：棚面到这里为止，往下是垂幔
    waveH: waveH,        // 每个波浪往下垂多少
    waves: 6             // 波浪的个数
  };
}
var AWNING = makeAwning();
var AWNING_PINK  = [243, 150, 190];   // 布面的粉
var AWNING_DOT   = [238, 100, 132];   // 波点的桃红
var AWNING_SEAM  = [216, 118, 162];   // 棚面和垂幔之间那道折痕（深一档的粉）
var AWNING_EDGE  = [255, 255, 255];  // 勾边的白
var AWNING_EDGE_W = 2;
var AWNING_DOT_D = 4.6;               // 波点直径（棚面上和垂幔里一样大）

// 棚面在高度 y 处的左沿 / 右沿（梯形的两条斜边）
function awningLeftAt(y)  { return AWNING.x0 + AWNING.inset * (AWNING.valY - y) / (AWNING.valY - AWNING.topY); }
function awningRightAt(y) { return AWNING.x1 - AWNING.inset * (AWNING.valY - y) / (AWNING.valY - AWNING.topY); }

// 波点（桃红小圆）的位置：棚面上三排交错的小圆（都留在梯形里面），垂幔每个波浪里再一个；
// 全部一样大（AWNING_DOT_D）
function awningDots() {
  var dots = [];
  var D = AWNING_DOT_D, M = 1.5;               // 小圆直径 / 离布边至少留的空
  var rows = [AWNING.topY + 7, AWNING.topY + 16, AWNING.topY + 25];
  for (var r = 0; r < rows.length; r++) {
    var y = rows[r];
    var start = AWNING.x0 + (r % 2 === 0 ? 8 : 14.5);
    for (var x = start; x <= AWNING.x1; x += 13) {
      if (x - D / 2 >= awningLeftAt(y) + M && x + D / 2 <= awningRightAt(y) - M) {
        dots.push([x, y, D]);
      }
    }
  }
  var sw = (AWNING.x1 - AWNING.x0) / AWNING.waves;   // 每个波浪多宽
  for (var w = 0; w < AWNING.waves; w++) {
    dots.push([AWNING.x0 + (w + 0.5) * sw, AWNING.valY + 3.2, D]);
  }
  return dots;
}

function drawDisplayAwning() {
  var A = AWNING;
  var sw = (A.x1 - A.x0) / A.waves;

  // ---- 布面：棚面 + 垂幔，下摆是波浪，一个多边形一起填 ----
  fill(AWNING_PINK[0], AWNING_PINK[1], AWNING_PINK[2]);
  noStroke();
  beginShape();
  awningOutline();
  endShape(CLOSE);

  // ---- 桃红色波点 ----
  fill(AWNING_DOT[0], AWNING_DOT[1], AWNING_DOT[2]);
  var dots = awningDots();
  for (var i = 0; i < dots.length; i++) {
    circle(dots[i][0], dots[i][1], dots[i][2]);
  }

  // ---- 棚面和垂幔之间的折痕 ----
  stroke(AWNING_SEAM[0], AWNING_SEAM[1], AWNING_SEAM[2]);
  strokeWeight(1.5);
  line(A.x0 + 1, A.valY, A.x1 - 1, A.valY);

  // ---- 白线勾边：沿着整个外圈再描一遍（顶边 + 两条斜边 + 波浪下摆） ----
  noFill();
  stroke(AWNING_EDGE[0], AWNING_EDGE[1], AWNING_EDGE[2]);
  strokeWeight(AWNING_EDGE_W);
  strokeJoin(ROUND);
  beginShape();
  awningOutline();
  endShape(CLOSE);
  noStroke();
}

// 棚顶的外圈顶点（从左上角起，顺时针）：上沿 -> 右斜边 -> 右下角 -> 一排波浪（从右往左）-> 左下角
//   波浪是往下半个椭圆：每个宽 sw、下垂 waveH；首尾两个波浪的端点正好就是两个下角
function awningOutline() {
  var A = AWNING;
  var sw = (A.x1 - A.x0) / A.waves;
  vertex(awningLeftAt(A.topY), A.topY);                  // 左上角
  vertex(awningRightAt(A.topY), A.topY);                // 右上角
  vertex(A.x1, A.valY);                                 // 右下角
  for (var w = A.waves - 1; w >= 0; w--) {
    var cx = A.x0 + (w + 0.5) * sw;
    for (var k = 0; k <= 10; k++) {
      var a = PI * k / 10;                              // 0 = 右端，PI/2 = 波谷，PI = 左端
      vertex(cx + (sw / 2) * cos(a), A.valY + A.waveH * sin(a));
    }
  }
}

// 最左边屋檐下竖直悬挂的松饼招牌：
// 一根从墙面挑出来的小横杆 + 两块吊牌挂绳 + 一块竖着的木板，板上画一只松饼
// 位置：新檐尖升到 y=241（原来 230），挂杆必须整体下移才不压屋檐 ——
//       挂杆 228 -> 282，牌面 246 -> 294（牌面 294~352，底边离地 28px）
function drawHangingSign() {
  var armY = 282;                    // 挂杆的高度（在檐尖下方 41px，不再压住屋檐）
  var bx = 34, bw = 34;              // 招牌左沿 / 宽度（竖直的长方形）
  var by = 294, bh = 58;             // 招牌上沿 / 高度

  // 挂杆：一小截深色木条，从墙面探出来。
  // 右端正好收在左墙外沿 x=80 —— 不再伸进墙里（用 rect 而不是 line：line 的圆头会多探出 2.5px）
  fill(105, 72, 48);
  noStroke();
  rect(bx + 4, armY - 2.5, 80 - (bx + 4), 5);

  // 两根吊绳（从挂杆垂到招牌顶部）
  stroke(105, 72, 48);
  strokeWeight(2);
  line(bx + 7, armY, bx + 7, by);
  line(bx + bw - 7, armY, bx + bw - 7, by);
  noStroke();

  // 木板本体
  fill(250, 245, 230);
  rect(bx, by, bw, bh, 3);
  noFill();
  stroke(120, 85, 55);
  strokeWeight(2);
  rect(bx, by, bw, bh, 3);
  noStroke();

  // 松饼：下面一个梯形的杯托，上面一团鼓起来的饼身，饼身上点几颗小屑
  var cx = bx + bw / 2;
  var topY = by + 18;                // 饼身中段
  fill(238, 205, 140);
  ellipse(cx, topY + 1, 23, 22);     // 饼身：鼓起来的一团（下半截被杯托盖住）

  // 杯托（下宽上窄的梯形，偏深一点的咖色）
  fill(206, 160, 104);
  quad(cx - 11, topY + 8, cx + 11, topY + 8, cx + 8, topY + 22, cx - 8, topY + 22);

  // 饼上的小屑
  fill(224, 156, 96);
  circle(cx - 5, topY - 1, 3);
  circle(cx + 3, topY - 4, 2.6);
  circle(cx + 6, topY + 2, 2.4);
  circle(cx - 1, topY + 4, 2.2);
}

// 开着的窗户：深色洞口（上沿左低右高）+ 窗台。窗框在 drawOpenWindowFront 里、画在厨师之后。
// 上窗框的两个端点高度：左 250、右 242（原来整条在 240）。整体降了几像素，
// 左低右高差 8px（70px 宽上约 6.5°，只是"稍微"斜）。
// 注意：openWindow.y 仍是 240，那是点击/裁剪用的逻辑矩形，没动。
var WIN_TOP_L = 250;
var WIN_TOP_R = 242;
function winTopAt(x) { return WIN_TOP_L + (x - openWindow.x) * (WIN_TOP_R - WIN_TOP_L) / openWindow.w; }

// 窗顶的格挡：一块浅青蓝色的挡板，棕色边框，上沿顺着斜窗框，盖住窗洞上五分之一的高度
//   （窗洞可见高度：上沿中点 246 -> 窗台 340，共 94px，五分之一 = 19px）
//   宽度比窗户每边宽 4px，和窗沿下面那个灰色长方体一样宽。画在窗框和厨师之上（见 drawOpenWindowFront）。
var WIN_BAFFLE_W = openWindow.w + 8;                                              // 78
var WIN_BAFFLE_H = 19;
var WIN_BAFFLE_FRAME = 2;                                                         // 棕色边框的粗细
var WIN_BAFFLE_FILL  = [176, 226, 236];   // 浅青蓝
// 窗沿下面的灰色长方体：比窗户稍微宽一点，高度 12px，紧贴在窗沿 (340~350) 下面
var SILL_BOX_W = WIN_BAFFLE_W;
var SILL_BOX_H = 12;
var SILL_BOX_Y = WINDOW_SILL_Y + 10;
var SILL_BOX_GREY = [172, 172, 178];
var SILL_BOX_DARK = [142, 142, 150];      // 长方体的底面（暗一档）

function drawOpenWindow() {
  // 深色的窗洞（里面是屋内，暗暗的）：上沿是斜的
  fill(60, 45, 35);
  beginShape();
  vertex(openWindow.x, WIN_TOP_L);
  vertex(openWindow.x + openWindow.w, WIN_TOP_R);
  vertex(openWindow.x + openWindow.w, openWindow.y + openWindow.h);
  vertex(openWindow.x, openWindow.y + openWindow.h);
  endShape(CLOSE);

  // 窗台（派会放在这里）
  fill(150, 110, 70);
  rect(openWindow.x - 6, WINDOW_SILL_Y, openWindow.w + 12, 10);

  // 窗沿下面的灰色长方体
  var bx = WINDOW_CX - SILL_BOX_W / 2;
  fill(SILL_BOX_GREY[0], SILL_BOX_GREY[1], SILL_BOX_GREY[2]);
  rect(bx, SILL_BOX_Y, SILL_BOX_W, SILL_BOX_H);
  fill(SILL_BOX_DARK[0], SILL_BOX_DARK[1], SILL_BOX_DARK[2]);
  rect(bx, SILL_BOX_Y + SILL_BOX_H - 3, SILL_BOX_W, 3);
}

// 窗框的前半部分：在 drawGame 里排在 drawBaker() 之后。
// 厨师是裁剪到一个直的矩形里画的，上沿斜下去之后，他的帽子会从斜线上方漏出来一截，
// 所以这里先用墙色把斜线之上的那个楔形盖掉，再画窗框压在上面。
function drawOpenWindowFront() {
  var x = openWindow.x, w = openWindow.w;

  // 厨师是裁剪到 y>=240 的矩形里画的，而木梁的底边在窗口这段是 y=244~233，
  // 会和他的裁剪区重叠两三像素 —— 先把这一段木梁重画一遍盖掉，再补下面的楔形
  drawBakeryBeam(x - 3, x + w + 3);

  // 木梁底 -> 斜窗框之间的楔形：墙色
  fill(233, 218, 192);
  beginShape();
  vertex(x - 3, bakeryBeamBottom(x - 3));
  vertex(x + w + 3, bakeryBeamBottom(x + w + 3));
  vertex(x + w + 3, WIN_TOP_R);
  vertex(x, WIN_TOP_L);
  endShape(CLOSE);

  // 窗框：两根竖边 + 一根斜的上边（木色，和梁柱同一个色）
  stroke(TIMBER[0], TIMBER[1], TIMBER[2]);
  strokeWeight(4);
  line(x, WIN_TOP_L, x, WINDOW_SILL_Y);
  line(x + w, WIN_TOP_R, x + w, WINDOW_SILL_Y);
  line(x - 2, WIN_TOP_L, x + w + 2, WIN_TOP_R);
  noStroke();

  // 窗顶的格挡：先画棕色边框那一块（上沿和斜窗框的中线重合，和窗框同色、接成一体；
  //   从窗框内沿往下盖住 WIN_BAFFLE_H 高），再在里面填浅青蓝色，四周留出边框
  var bx0 = WINDOW_CX - WIN_BAFFLE_W / 2, bx1 = WINDOW_CX + WIN_BAFFLE_W / 2;
  var t0 = winTopAt(bx0), t1 = winTopAt(bx1), f = WIN_BAFFLE_FRAME;
  fill(TIMBER[0], TIMBER[1], TIMBER[2]);
  quad(bx0, t0, bx1, t1, bx1, t1 + WIN_BAFFLE_H + f, bx0, t0 + WIN_BAFFLE_H + f);
  fill(WIN_BAFFLE_FILL[0], WIN_BAFFLE_FILL[1], WIN_BAFFLE_FILL[2]);
  var fx0 = bx0 + f, fx1 = bx1 - f, ft0 = winTopAt(fx0) + f, ft1 = winTopAt(fx1) + f;
  quad(fx0, ft0, fx1, ft1, fx1, ft1 + WIN_BAFFLE_H - f, fx0, ft0 + WIN_BAFFLE_H - f);
}

// 橱窗玻璃上的浅蓝色反光：四条不等宽的斜线（照原作左边房子橱窗的斜向反光），从玻璃顶端一直画到底端。
//   排布：左边两条近、右边两条近、中间的间隔略大；线宽和间隔都不一样宽。
// 颜色：我们的玻璃是深蓝底，所以反光画成浅蓝。
// 范围：四条斜线的四个顶点本身就全部落在深蓝玻璃矩形（displayWindow 往里收 GLASS_PAD）之内；
//       外面再套一层裁剪（又往里收 0.5px）做双保险 —— 一点都不会越到浅蓝边和木框上。
var GLASS_PAD = 4;                  // 深蓝玻璃比整块橱窗四周各小 4px（外面一圈浅蓝边）
var GLASS_LEAN = 0.3;               // 斜线的倾斜度：dx / dy（约 17°）—— 玻璃 70px 高，底端比顶端右移 21px
var GLASS_REFLECT = [125, 175, 220]; // 反光的浅蓝
var GLASS_LINE_ALPHA = 140;         // 斜线的透明度（玻璃上的那一层）
var GLASS_LINE_ALPHA_CAKE = 55;    // 斜线扫到蛋糕上的透明度：比玻璃上的深一档，但比蛋糕浅
var GLASS_LINE_INSET = 1;           // 斜线上下各离玻璃边 1px，不贴边
var GLASS_LINES = [                 // 每条线：x = 顶端处的左沿（玻璃内坐标），w = 线宽
  { x: 10, w: 7 },                  // 左 1
  { x: 22, w: 5 },                  // 左 2（和左 1 隔 5）
  { x: 42, w: 9 },                  // 右 1（和左 2 隔 15，中间的大间隔）
  { x: 57, w: 6 }                   // 右 2（和右 1 隔 6）
];
function drawDisplayGlassReflection() {
  var gx = displayWindow.x + GLASS_PAD, gy = displayWindow.y + GLASS_PAD;
  var gw = displayWindow.w - GLASS_PAD * 2, gh = displayWindow.h - GLASS_PAD * 2;

  var ctx = (typeof drawingContext !== "undefined" && drawingContext) ? drawingContext : null;
  var clipped = false;
  if (ctx && typeof ctx.clip === "function") {
    ctx.save();
    ctx.beginPath();
    ctx.rect(gx + 0.5, gy + 0.5, gw - 1, gh - 1);
    ctx.clip();
    clipped = true;
  }

  noStroke();
  fill(GLASS_REFLECT[0], GLASS_REFLECT[1], GLASS_REFLECT[2], GLASS_LINE_ALPHA);
  drawGlassLineQuads(gx, gy, gw, gh);

  if (clipped) ctx.restore();
}

// 把四条斜线画出来（当前 fill / stroke），坐标都以深蓝玻璃矩形为准
function drawGlassLineQuads(gx, gy, gw, gh) {
  var y0 = gy + GLASS_LINE_INSET, y1 = gy + gh - GLASS_LINE_INSET;
  var shift = GLASS_LEAN * (y1 - y0);       // 从顶端到底端，一共向右偏移多少
  for (var i = 0; i < GLASS_LINES.length; i++) {
    var ln = GLASS_LINES[i];
    var xt = gx + ln.x;
    var xb = gx + ln.x + shift;
    quad(xt, y0, xt + ln.w, y0, xb + ln.w, y1, xb, y1);
  }
}

// 斜线画到蛋糕上的那一段：颜色比玻璃上的深一档，但仍然比蛋糕浅
// （隔着玻璃的反光扫过蛋糕，蛋糕上被扫到的地方略略发亮，不是整条线一样亮）
// 做法：蛋糕画完之后，把同样四条线用更低的透明度再画一遍，裁剪在蛋糕剪影里
//       —— 只有蛋糕上能被扫到，不会糊到旁边的玻璃上。
// 环境不支持裁剪时干脆不画（否则低透明度的线会画到玻璃上，和底下那层叠成深色）。
function drawDisplayCakeReflection() {
  if (cake.stolen) return;
  var ctx = (typeof drawingContext !== "undefined" && drawingContext) ? drawingContext : null;
  if (!ctx || typeof ctx.clip !== "function") return;

  var gx = displayWindow.x + GLASS_PAD, gy = displayWindow.y + GLASS_PAD;
  var gw = displayWindow.w - GLASS_PAD * 2, gh = displayWindow.h - GLASS_PAD * 2;

  ctx.save();
  ctx.beginPath();
  ctx.rect(gx + 0.5, gy + 0.5, gw - 1, gh - 1);          // 先限定在玻璃里
  var baseY = displayWindow.y + displayWindow.h - 12;
  traceCakeSilhouette(ctx, DISP_CX, baseY - 22);          // 再限定在蛋糕剪影里
  ctx.clip();

  noStroke();
  fill(GLASS_REFLECT[0], GLASS_REFLECT[1], GLASS_REFLECT[2], GLASS_LINE_ALPHA_CAKE);
  drawGlassLineQuads(gx, gy, gw, gh);

  ctx.restore();
}

// 把蛋糕剪影的轮廓（三层圆角矩形 + 糖霜小圆 + 顶上的花）用 canvas 路径描一遍，
// 只用来做裁剪，不填色 —— 和 drawCakeSilhouette 同一套几何
function traceCakeSilhouette(ctx, cx, plateTopY) {
  var g = cakeSilhouetteShapes(cx, plateTopY);
  for (var i = 0; i < g.tiers.length; i++) {
    var t = g.tiers[i];
    traceRoundRect(ctx, t[0], t[1], t[2], t[3], 3);
  }
  if (typeof ctx.arc !== "function") return;
  for (var k = 0; k < g.circles.length; k++) {
    var c = g.circles[k];
    ctx.moveTo(c[0] + c[2] / 2, c[1]);                   // 新的一段子路径（圆心右缘起笔）
    ctx.arc(c[0], c[1], c[2] / 2, 0, Math.PI * 2);
  }
}

// 圆角矩形路径（不依赖 ctx.roundRect）：中间两块方 + 四个角的整圆，叠起来正好是圆角矩形
function traceRoundRect(ctx, x, y, w, h, r) {
  ctx.rect(x + r, y, w - 2 * r, h);
  ctx.rect(x, y + r, w, h - 2 * r);
  if (typeof ctx.arc !== "function") return;
  var cs = [[x + r, y + r], [x + w - r, y + r], [x + r, y + h - r], [x + w - r, y + h - r]];
  for (var i = 0; i < cs.length; i++) {
    ctx.moveTo(cs[i][0] + r, cs[i][1]);
    ctx.arc(cs[i][0], cs[i][1], r, 0, Math.PI * 2);
  }
}

// 蓝色玻璃橱窗的"壳体"：深木色外框 + 蓝玻璃 + 玻璃内部的阴影
// （里面的蛋糕、玻璃反光拆在 drawDisplayCake / drawDisplayGlassFront，
//   它们要画在厨师之后，这样厨师剪影才会被蛋糕挡住）
function drawDisplayWindow() {
  var dx = displayWindow.x;
  var dy = displayWindow.y;
  var dw = displayWindow.w;
  var dh = displayWindow.h;

  // 深木色外框（比玻璃大一圈）
  fill(90, 60, 40);
  rect(dx - 5, dy - 5, dw + 10, dh + 10);

  // 玻璃底色（浅蓝）
  fill(150, 200, 235);
  rect(dx, dy, dw, dh);

  // 玻璃内部的深蓝色背景（营造"阴影"氛围）
  fill(40, 60, 110);
  rect(dx + GLASS_PAD, dy + GLASS_PAD, dw - GLASS_PAD * 2, dh - GLASS_PAD * 2);

  // 深蓝玻璃上的浅蓝色宽反光（画在托盘和蛋糕剪影之前，蛋糕压在反光上面，和原作一样）
  drawDisplayGlassReflection();

  // 玻璃外框描边
  noFill();
  stroke(60, 40, 25);
  strokeWeight(3);
  rect(dx, dy, dw, dh);
  noStroke();
}

// 橱窗里的高脚托盘 + 三层蛋糕（深蓝色剪影）
// 注意：这个函数在 drawGame 里排在 drawBaker() 之后调用 ——
// 厨师站到玻璃后面时，会被人先画、蛋糕后画，于是剪影被蛋糕挡住
// 三层蛋糕被偷走后，只留下空托盘（托盘不消失，看得出"这里原本有东西"）
function drawDisplayCake() {
  var baseY = displayWindow.y + displayWindow.h - 12;  // 托盘底座的高度

  // 托盘比蛋糕浅一档，好让深色的蛋糕剪影从托盘上分离出来
  fill(32, 50, 96);
  // 托盘底座
  rect(DISP_CX - 22, baseY, 44, 6);
  // 托盘立柱
  rect(DISP_CX - 3.5, baseY - 16, 7, 16);
  // 托盘的盘子（横椭圆）
  ellipse(DISP_CX, baseY - 18, 58, 9);

  // 蛋糕已经被偷走：托盘空着，三层不再画
  if (cake.stolen) {
    return;
  }

  // 三层蛋糕剪影：外形照着通关方框里那块蛋糕（三层圆角矩形 +
  // 每层上沿一排糖霜小圆 + 顶层一朵花），只是整体缩到能坐在托盘上，
  // 并且只用一种深蓝色 —— 隔着蓝玻璃看，它就是一块剪影
  drawCakeSilhouette(DISP_CX, baseY - 22);
}

// 蛋糕剪影（和 drawWinCake 同一个造型，按比例缩小）
//   cx       蛋糕中轴
//   plateTopY 盘面（= 蛋糕底边）的 y
function drawCakeSilhouette(cx, plateTopY) {
  var g = cakeSilhouetteShapes(cx, plateTopY);

  fill(22, 36, 78);
  noStroke();

  for (var i = 0; i < g.tiers.length; i++) {
    var t = g.tiers[i];
    rect(t[0], t[1], t[2], t[3], 3);
  }
  for (var k = 0; k < g.circles.length; k++) {
    var c = g.circles[k];
    circle(c[0], c[1], c[2]);
  }
}

// 蛋糕剪影的几何（画剪影 drawCakeSilhouette 和描轮廓 traceCakeSilhouette 共用）
//   tiers   三层圆角矩形：[左上 x, 左上 y, 宽, 高]
//   circles 小圆：糖霜一排排的 + 顶上的花，[圆心 x, 圆心 y, 直径]
function cakeSilhouetteShapes(cx, plateTopY) {
  var w1 = 50, h1 = 11;   // 底层
  var w2 = 38, h2 = 10;   // 中层
  var w3 = 26, h3 = 9;    // 顶层
  var y1 = plateTopY - h1;   // 底层顶
  var y2 = y1 - h2;          // 中层顶
  var y3 = y2 - h3;          // 顶层顶

  var tiers = [
    [cx - w1 / 2, y1, w1, h1],
    [cx - w2 / 2, y2, w2, h2],
    [cx - w3 / 2, y3, w3, h3]
  ];

  // 每层上沿的糖霜：一排小圆，圆心略低于上沿、冒出去一点点，
  // 剪影的外轮廓就成了一道细波浪边（和通关蛋糕上的裱花一一对应）
  var circles = [];
  var dy = [y1, y2, y3];
  var dw = [w1, w2, w3];
  for (var t = 0; t < 3; t++) {
    for (var x = cx - dw[t] / 2 + 4; x <= cx + dw[t] / 2 - 4.001; x = x + 6.5) {
      circles.push([x, dy[t] + 1.1, 4.6]);
    }
  }

  // 顶层的花（剪影里就是一个圆润的小凸起）
  circles.push([cx, y3 - 2.5, 7]);

  return { tiers: tiers, circles: circles };
}

// 玻璃表面上的东西：只剩"小偷在屋里偷蛋糕"时压的那层半透明蓝（画在最上层，盖在蛋糕与小偷之上）
//   厨师经过橱窗时【不】压罩层 —— 厨师一出现橱窗整体就变浅，看着像玻璃被换了一块；
//   现在厨师直接画在深蓝玻璃上（裁剪到玻璃内，见 drawShopWindowBakerClipped），橱窗颜色始终不变。
// 玻璃前面的一层。原来这里画两道浅蓝色斜条当反光，用户要求去掉
function drawDisplayGlassFront() {
  if (thief.inBakery) {
    fill(130, 190, 235, 80);
    rect(displayWindow.x, displayWindow.y, displayWindow.w, displayWindow.h);
  }
}

// 静态风车（小男孩的家）
// 照着原作 1:1 还原轮廓。量自原作截图（ref 像素）：
//   左檐尖 (483,108)、屋脊 (589,62)、右檐尖 (670,116)（右端还往下勾一小截）
//   二层墙 487~650（檐口 y≈95~116 -> 楼板 y=172）
//   楼板/出挑 480~657 @ y=172~181（比二层两侧各宽 7px）
//   一层 500~640（落地 490~638）、地面 y=305
// 映射：缩放 1.307（和面包店同一比例），锚点 = 一层中轴 570 -> 门中轴 705，地面 305 -> 380
//   X(rx) = 705 + (rx - 570) * 1.307
//   Y(ry) = 380 - (305 - ry) * 1.307
// 得到：一层 600~794、二层 596~810、楼板 587~819、屋脊 (730,62)、左檐 (591,123)、右檐 (836,133)
// 门（690~720）仍在正中，位置一个像素都没动。
// ---------------- 风车二层正中央的四格玻璃窗 ----------------
// 位置：白色部分（二层墙 + 山墙）外接矩形 (X(487)~X(650), Y(62)~Y(172)）的正中央，
//       坐标用和 drawWindmill 同一套换算算出来，房子以后挪位置/改大小窗会跟着走。
var MILL_WIN_W = 44, MILL_WIN_H = 52;     // 窗的外框大小（含边框）
var MILL_WIN_FRAME = 3;                   // 外框和十字窗棂的宽度
var MILL_WIN_GLASS = [168, 212, 236];     // 玻璃的浅蓝
var MILL_WIN_EDGE = [92, 58, 36];         // 窗外一圈深棕描边
var MILL_WIN_DROP = 14;                   // 从正中央再往下挪多少
function millWinRect() {
  var x0 = 705 + (487 - 570) * 1.307, x1 = 705 + (650 - 570) * 1.307;    // = drawWindmill 的 X()
  var y0 = 380 - (305 - 62) * 1.307, y1 = 380 - (305 - 172) * 1.307;     // = drawWindmill 的 Y()
  return { x: (x0 + x1) / 2 - MILL_WIN_W / 2, y: (y0 + y1) / 2 - MILL_WIN_H / 2 + MILL_WIN_DROP };
}
function drawMillWindow() {
  var r = millWinRect(), f = MILL_WIN_FRAME;
  noStroke();
  fill(MILL_WIN_EDGE[0], MILL_WIN_EDGE[1], MILL_WIN_EDGE[2]);
  rect(r.x - 1, r.y - 1, MILL_WIN_W + 2, MILL_WIN_H + 2);
  fill(TIMBER[0], TIMBER[1], TIMBER[2]);                      // 边框 + 十字窗棂
  rect(r.x, r.y, MILL_WIN_W, MILL_WIN_H);
  if (millWindowOpen) {
    // 打开的窗户：窗扇都推开，框里整块填黑（屋里的黑）；十字窗棂不画了
    fill(MILL_WIN_DARK[0], MILL_WIN_DARK[1], MILL_WIN_DARK[2]);
    rect(r.x + f, r.y + f, MILL_WIN_W - f * 2, MILL_WIN_H - f * 2);
    return;
  }
  var pw = (MILL_WIN_W - f * 3) / 2, ph = (MILL_WIN_H - f * 3) / 2;   // 每格玻璃的大小
  fill(MILL_WIN_GLASS[0], MILL_WIN_GLASS[1], MILL_WIN_GLASS[2]);
  for (var i = 0; i < 2; i++) {
    for (var j = 0; j < 2; j++) {
      rect(r.x + f + i * (pw + f), r.y + f + j * (ph + f), pw, ph);
    }
  }
}

// ---------------- 风车二层的窗户：点一下打开，再点放飞纸飞机（互动点，不影响剧情）----------------
//   第一次点窗户：打开，窗里填黑。
//   再点窗里的黑色：一架红色纸飞机从窗里飞出来 ——
//     先绕着窗户螺旋转一圈（由慢到快再收慢，半径越转越大），
//     再顺着抛物线滑翔落地：起点往上扬，到最高点最慢，然后越落越快（轻重缓急），
//     落在两栋房子之间（草丛那一片），落地轻轻颠一下就停住。
//   纸飞机飞着的时候再点窗户不会重新放；落地后再点可以再放一架（地上的那架让位）。
var millWindowOpen = false;                 // 窗户开没开
var MILL_WIN_DARK = [20, 20, 24];           // 打开后窗里的黑
var PLANE_FILL = [236, 72, 72];             // 纸飞机的红
var PLANE_EDGE = [156, 26, 34];             // 深红勾边
var PLANE_FOLD = [190, 44, 50];             // 中间那道折痕
var PLANE_SPIRAL_T = 1.4;                   // 螺旋转一圈用多久（秒）
var PLANE_SPIRAL_R0 = 7, PLANE_SPIRAL_R1 = 48;   // 一圈从小圈转到大圈
var PLANE_SPIRAL_SQUASH = 0.8;              // 圈在竖直方向压扁一点（像是斜着看的）
var PLANE_SPIRAL_TH0 = 2.2;                 // 转到哪儿出圈：出口处切线朝左上
var PLANE_SPIRAL_EASE = 0.6;                // 0~1：越大起步越慢、中间越快、出圈越慢
var PLANE_GLIDE_T = 2.4;                    // 抛物线滑翔用多久（秒）
var PLANE_GLIDE_VY0 = -95;                  // 出滑翔时竖直方向的速度（负 = 向上）
var PLANE_LAND_X = 505;                    // 落点的 x（两栋房子之间，草丛那一片）
var PLANE_LAND_DROP = 22;                  // 落点比地面线低多少：落在街上（小偷能站到旁边弯腰去捡），不是地平线上
var PLANE_SETTLE_T = 0.45;                  // 落地后颠一下用多久
var PLANE_REST_ANG = Math.PI - 0.18;       // 停在地上时机头的朝向（朝左，机头微微扎地）
var PLANE_CLICK_R = 24;                     // 点纸飞机的判定半径
var paperPlane = { state: "none"};             // 纸飞机：none 没有 / fly 飞行中 / landed 落地
var planeTaken = false;                    // 小偷已经捡到过纸飞机（代码里记住；重新开始关卡时清零）
var collectedPie = false;                  // 小偷已经拾取过派（左上角图标亮起；重新开始关卡时清零）
var collectedRat = false;                  // 小偷已经拾取过老鼠（左上角图标亮起；重新开始关卡时清零）

// ---------------- 小偷捡纸飞机 ----------------
//   点击落地的纸飞机 -> 小偷走到它旁边（state = "walk"）-> 到站后弯腰伸手去够（state = "pick"）
//   -> 手够到的那一刻纸飞机消失、planeTaken = true -> 直起身，流程结束。
var PLANE_PICK_SPOT_DX = 30;               // 站位离纸飞机多远（站在来时的那一侧，不跨过去）
var PLANE_PICK_BEND = 0.82;                 // 弯腰的最大角度（弧度，约 47°）
var PLANE_PICK_REACH_T = 0.42;             // 从站定到手够到用多久
var PLANE_PICK_UP_T = 0.42;                // 够到之后多久直起身
var planePick = { state: "none", t0: 0, dir: 1, spot: [0, 0], planeAt: [0, 0] };
// planePick.state：none 没有 / walk 正走过去 / pick 已经站定，正在弯腰

function planeRestPos() {
  return planePos(PLANE_SPIRAL_T + PLANE_GLIDE_T + PLANE_SETTLE_T);
}

// 小偷该站在哪儿：纸飞机的左邻或右邻（挑离小偷近的那一侧），脚和小偷能走到的最高处齐平
function planePickSpot(px, py) {
  var side = thief.x >= px ? 1 : -1;
  return [px + side * PLANE_PICK_SPOT_DX, GROUND_TOP + THIEF_R];
}

// 点纸飞机：只有落了地的能点。返回 true 表示这次点击被消费
function tryPlaneClick(mx, my) {
  if (paperPlane.state !== "landed") return false;
  var p = planeRestPos();
  if (dist(mx, my, p[0], p[1]) > PLANE_CLICK_R) return false;
  if (planePick.state === "pick") {
    showFeedback("小偷正在捡纸飞机");
    return true;
  }
  if (planePick.state === "walk") {
    return true;       // 已经在走过去了
  }
  var spot = planePickSpot(p[0], p[1]);
  planePick.state = "walk";
  planePick.dir = spot[0] > p[0] ? 1 : -1;
  planePick.spot = spot;
  planePick.planeAt = p;
  cancelCrateHiding();
  pendingDoorIndex = -1;
  pendingGive = false;
  thief.targetX = spot[0];
  thief.targetY = spot[1];
  thief.moving = true;
  showFeedback("小偷走过去捡纸飞机");
  return true;
}

// 取消捡纸飞机（玩家点了别的地方 / 要逃跑 / 要去送派时）
function cancelPlanePick() {
  planePick.state = "none";
}

// 捡纸飞机的每帧更新：走到位 -> 开始弯腰 -> 够到 -> 直起身
function updatePlanePick() {
  if (planePick.state === "none") return;
  if (planePick.state === "walk") {
    if (thief.moving) return;
    // 站定的地方不是站位（玩家中途改了目的地，或者被墙挡住了）：这次捡拾作废
    if (Math.abs(thief.x - planePick.spot[0]) > 0.5 || Math.abs(thief.y - planePick.spot[1]) > 0.5 ||
        paperPlane.state !== "landed") {
      planePick.state = "none";
      return;
    }
    planePick.state = "pick";
    planePick.t0 = millis();
    return;
  }
  // pick
  var t = (millis() - planePick.t0) / 1000;
  if (t >= PLANE_PICK_REACH_T && paperPlane.state !== "none") {
    paperPlane.state = "none";          // 手够到了：纸飞机消失，记在代码里
    planeTaken = true;
    showFeedback("小偷捡起了纸飞机");
  }
  if (t >= PLANE_PICK_REACH_T + PLANE_PICK_UP_T) {
    planePick.state = "none";
  }
}

// 此刻的弯腰程度 0~1（0 = 站直，1 = 弯到底、手正好够到纸飞机）
function planePickBend() {
  if (planePick.state !== "pick") return 0;
  var t = (millis() - planePick.t0) / 1000;
  if (t < PLANE_PICK_REACH_T) {
    var u = t / PLANE_PICK_REACH_T;
    return 1 - (1 - u) * (1 - u);            // 先快后慢：伸手的过程
  }
  var v = Math.min(1, (t - PLANE_PICK_REACH_T) / PLANE_PICK_UP_T);
  return 1 - v * v * (3 - 2 * v);             // 直起身：smoothstep
}

// 弯腰时肩膀的位置：靠纸飞机那一侧的肩膀（dir 是小偷站的方位，所以是 -dir 那边的肩膀），
// 离腰 (y+6) 偏 (-dir*9, -14)，跟着上半身一起转（弯腰的角度朝纸飞机那侧，见 thiefStick）
function planePickShoulder(bend) {
  var a = PLANE_PICK_BEND * bend, f = -planePick.dir, c = Math.cos(a), s = Math.sin(a);
  // 腰 (y + 腿长以下 ...) 往上（躯干 - 2 + 4）、往脸的方向 1px，跟着上半身一起转
  var hipY = thief.y + 18 - THIEF_LEG, up = THIEF_TORSO - 2 + 4;
  return [thief.x + f * c + up * s, hipY + f * s - up * c];
}

// 弯腰时手的位置：从肩膀伸向纸飞机（越弯越够得着；够到之后停在纸飞机原来的位置，再跟着身子回来）
function planePickTarget() {
  return [planePick.planeAt[0], planePick.planeAt[1] + 2];
}
function planePickHand(bend) {
  var s = planePickShoulder(bend), t = planePickTarget();
  return [s[0] + (t[0] - s[0]) * bend, s[1] + (t[1] - s[1]) * bend];
}

function millWinCenter() {
  var r = millWinRect();
  return [r.x + MILL_WIN_W / 2, r.y + MILL_WIN_H / 2];
}

// 螺旋段：u = 0~1 的进度。位置 = 圆心 + 半径 * (cos θ, 压扁 * sin θ)，θ 和半径都随进度一起长。
// 进度 s(u) = u - EASE * sin(2πu) / (2π)：两头慢、中间快（s'(0) = s'(1) = 1 - EASE，中间 1 + EASE）
function planeSpiral(c, u) {
  var s = u - PLANE_SPIRAL_EASE * Math.sin(2 * Math.PI * u) / (2 * Math.PI);
  var th = PLANE_SPIRAL_TH0 - 2 * Math.PI + 2 * Math.PI * s;
  var r = PLANE_SPIRAL_R0 + (PLANE_SPIRAL_R1 - PLANE_SPIRAL_R0) * s;
  return [c[0] + r * Math.cos(th), c[1] + PLANE_SPIRAL_SQUASH * r * Math.sin(th)];
}

// 出圈时的位置和朝向（下一步滑翔从这儿接着走）
function planeSpiralExit(c) {
  return planeSpiral(c, 1);
}

function launchPlane() {
  var c = millWinCenter(), P = planeSpiralExit(c);
  paperPlane.state = "fly";
  paperPlane.t0 = millis();
  paperPlane.c = c;
  paperPlane.p0 = P;
  paperPlane.land = [PLANE_LAND_X, groundY(PLANE_LAND_X) + PLANE_LAND_DROP];
  paperPlane.vx = (paperPlane.land[0] - P[0]) / PLANE_GLIDE_T;                         // 水平方向匀速（滑翔）
  // 竖直方向：先往上抛再落下，重力加速度按"正好 GLIDE_T 秒后落到落点"反推
  paperPlane.g = 2 * (paperPlane.land[1] - P[1] - PLANE_GLIDE_VY0 * PLANE_GLIDE_T) / (PLANE_GLIDE_T * PLANE_GLIDE_T);
  paperPlane.trail = [];
  paperPlane.impactAng = Math.atan2(paperPlane.vLandY(), paperPlane.vx);
}
// 落地那一瞬竖直方向的速度
paperPlane.vLandY = function () { return PLANE_GLIDE_VY0 + paperPlane.g * PLANE_GLIDE_T; };

// 纸飞机在时刻 t（秒，从放出算起）的位置 [x, y]
function planePos(t) {
  var T1 = PLANE_SPIRAL_T, T2 = PLANE_GLIDE_T;
  if (t <= T1) return planeSpiral(paperPlane.c, Math.max(0, t) / T1);
  if (t <= T1 + T2) {
    var u = t - T1;
    return [paperPlane.p0[0] + paperPlane.vx * u, paperPlane.p0[1] + PLANE_GLIDE_VY0 * u + 0.5 * paperPlane.g * u * u];
  }
  // 落地后：再往前蹭一小段，同时上下颠一下（越颠越小），然后停住
  var v = Math.min(1, (t - T1 - T2) / PLANE_SETTLE_T);
  var e = 1 - (1 - v) * (1 - v);                                           // 减速滑行
  return [paperPlane.land[0] + paperPlane.vx * 0.12 * e, paperPlane.land[1] - 7 * Math.sin(Math.PI * v) * (1 - v)];
}

// 时刻 t 的机头朝向：飞行中顺着速度方向（前后各取一点求方向），落地后逐渐转到停住的姿势
function planeAngle(t) {
  var T1 = PLANE_SPIRAL_T, T2 = PLANE_GLIDE_T, h = 0.012;
  if (t <= T1) {
    // 螺旋段：起点附近进度很慢，前后各取 1/200 圈来求方向，免得速度太小时方向乱跳
    var u = Math.max(0, t) / T1, a = planeSpiral(paperPlane.c, Math.max(0, u - 0.005)), b = planeSpiral(paperPlane.c, Math.min(1, u + 0.005));
    return Math.atan2(b[1] - a[1], b[0] - a[0]);
  }
  if (t <= T1 + T2) {
    var u2 = t - T1;
    return Math.atan2(PLANE_GLIDE_VY0 + paperPlane.g * u2, paperPlane.vx);
  }
  var v = Math.min(1, (t - T1 - T2) / PLANE_SETTLE_T), e = 1 - (1 - v) * (1 - v) * (1 - v);
  return paperPlane.impactAng + (PLANE_REST_ANG - paperPlane.impactAng) * e;
}

function drawPaperPlane() {
  if (paperPlane.state === "none") return;
  var T1 = PLANE_SPIRAL_T, T2 = PLANE_GLIDE_T;
  var t = (millis() - paperPlane.t0) / 1000;
  if (t >= T1 + T2 + PLANE_SETTLE_T) paperPlane.state = "landed";
  var p = planePos(t), ang = planeAngle(t);

  // 飞行轨迹：一条淡淡的红线，拖着尾巴（越来越淡），落地停稳 1 秒后消失
  if (paperPlane.state === "fly") {
    paperPlane.trail.push([p[0], p[1], t]);
  }
  if (paperPlane.trail && paperPlane.trail.length > 1 && t < T1 + T2 + PLANE_SETTLE_T + 1) {
    noFill();
    strokeJoin(ROUND);
    var age = t - (T1 + T2 + PLANE_SETTLE_T);                              // 停稳之后多久
    for (var i = 1; i < paperPlane.trail.length; i++) {
      var fade = age > 0 ? Math.max(0, 1 - age) : 1;                        // 停稳后整条淡出
      stroke(PLANE_FILL[0], PLANE_FILL[1], PLANE_FILL[2], 70 * fade);
      strokeWeight(1.2);
      line(paperPlane.trail[i - 1][0], paperPlane.trail[i - 1][1], paperPlane.trail[i][0], paperPlane.trail[i][1]);
    }
    noStroke();
  }

  // 落地后贴着地面的一小片影子
  if (paperPlane.state !== "fly" || t > T1 + T2) {
    noStroke();
    fill(60, 50, 40, 60);
    ellipse(p[0] - 2, p[1] + 6, 24, 5);
  }

  // 纸飞机本体：红色，深红勾边，中间一道折痕。机头朝 +x（往右），再整体转到机头朝向
  push();
  translate(p[0], p[1]);
  rotate(ang);
  fill(PLANE_FILL[0], PLANE_FILL[1], PLANE_FILL[2]);
  stroke(PLANE_EDGE[0], PLANE_EDGE[1], PLANE_EDGE[2]);
  strokeWeight(1.5);
  strokeJoin(ROUND);
  beginShape();
  vertex(14, 0);        // 机头
  vertex(-10, 7);       // 机尾下角
  vertex(-4, 1);        // 尾巴中间的凹口
  vertex(-10, -6);      // 机尾上角
  endShape(CLOSE);
  stroke(PLANE_FOLD[0], PLANE_FOLD[1], PLANE_FOLD[2]);
  strokeWeight(1);
  line(14, 0, -4, 1);   // 折痕
  pop();
  noStroke();
}

// 点风车二层的窗户：没开 -> 打开；开着 -> 放飞纸飞机
function tryMillWindowClick(mx, my) {
  var r = millWinRect();
  if (mx < r.x || mx > r.x + MILL_WIN_W || my < r.y || my > r.y + MILL_WIN_H) return false;
  if (!millWindowOpen) {
    millWindowOpen = true;
    showFeedback("窗户打开了！再点一下窗里的黑色，放飞纸飞机");
    return true;
  }
  if (paperPlane.state === "fly") {
    showFeedback("纸飞机还在飞呢，等它落地再放一架");
    return true;
  }
  if (planePick.state !== "none") {
    showFeedback("小偷正要去捡纸飞机，先等他捡完");
    return true;
  }
  launchPlane();
  showFeedback("一架红色纸飞机从窗户里飞了出来！");
  return true;
}

// ---------------- 风车的坐标换算（整个房子共用这一套）----------------
// 房子是按一张 1.307 倍的图搭的：(rx, ry) 是原图上的坐标，换算到画布上。
var MILL_SCALE = 1.307, MILL_AX = 570, MILL_AY = 305, MILL_CX0 = 705, MILL_BASE = 380;
function millX(rx) { return MILL_CX0 + (rx - MILL_AX) * MILL_SCALE; }
function millY(ry) { return MILL_BASE - (MILL_AY - ry) * MILL_SCALE; }

// ---------------- 风车的木框架构 ----------------
//   上面白色部分：沿五边形的边一整圈粗木框（两根斜的顺屋坡、左右两根竖的、底下一根横的）
//   下面一层：左右两根贴边的粗立柱 + 门上方一根斜长条（不碰门）+ 斜条之上两根略微歪的竖枨
// 每根木头都带木纹（drawWoodGrain），颜色和门窗框同一个木色。
var MILL_RING_T = 10;     // 白色部分那一圈木框的厚度
var MILL_POST_T = 11;     // 一层左右两根立柱的厚度
var MILL_BRACE_T = 9;     // 斜长条的厚度
var MILL_STUD_T = 7;      // 两根竖枨的厚度
var MILL_ROOF_T = 9;      // 红色檐边的线宽
var MILL_ROOF_HOOK = 8;   // 红色檐边右端往下勾多少（搭在右竖木框的顶端外侧）

// 一层墙的斜边在高度 yy 处的 x：上窄下略宽（左边 X(500)->X(490)，右边 X(640)->X(638)）。
// 画白色勾边时要知道横带 / 石脚的边到哪里被一层的墙压住
function millGroundFloorEdgeX(side, yy) {
  var top = millY(172);
  var xTop = millX(side < 0 ? 500 : 640), xBot = millX(side < 0 ? 490 : 638);
  return xTop + (xBot - xTop) * (yy - top) / (groundY(xBot) - top);
}

// 白色部分（二层墙 + 山墙）的五个角：左下 -> 左上 -> 屋脊 -> 右上 -> 右下
function millGablePts() {
  return [[millX(487), millY(172)], [millX(487), millY(108)], [millX(589), millY(62)], [millX(650), millY(116)], [millX(650), millY(172)]];
}

// 红色檐边的折线：顺着白色部分木框的两条斜边（左檐角 -> 屋脊 -> 右檐角），
// 整条往外平移 (线宽/2 - 1)：红边整个在木框外侧，里侧贴着木框外沿（重叠 1px 防止抗锯齿露缝）；
// 右端再往下勾一小截（原作的样子），搭在右竖木框的顶端外侧。
//   以前红边画在墙外十几像素处，红边和木框之间要靠一块白色楔形填充来补，现在那块填充去掉了。
function millRoofLine() {
  var g = millGablePts(), off = MILL_ROOF_T / 2 - 1, seg = [];
  for (var i = 1; i <= 2; i++) {                               // 两条斜边：g[1]->g[2]（左坡）、g[2]->g[3]（右坡）
    var dx = g[i + 1][0] - g[i][0], dy = g[i + 1][1] - g[i][1], L = Math.hypot(dx, dy);
    var nx = dy / L, ny = -dx / L;                               // 外法线（指向屋顶上方/外侧）
    seg.push([g[i][0] + nx * off, g[i][1] + ny * off, g[i + 1][0] + nx * off, g[i + 1][1] + ny * off]);
  }
  var a = seg[0], b = seg[1];
  var d1x = a[2] - a[0], d1y = a[3] - a[1], d2x = b[2] - b[0], d2y = b[3] - b[1];
  var t = ((b[0] - a[0]) * d2y - (b[1] - a[1]) * d2x) / (d1x * d2y - d1y * d2x);
  var apex = [a[0] + d1x * t, a[1] + d1y * t];                 // 两条偏移后的屋坡线在屋脊处的交点
  return [[a[0], a[1]], apex, [b[2], b[3]], [b[2], b[3] + MILL_ROOF_HOOK]];
}

// 把凸多边形往里收 d px（相邻两条偏移边求交点 = 斜接的角），顶点顺序不变
function insetPolygon(pts, d) {
  var n = pts.length, out = [];
  var cx = 0, cy = 0;
  for (var k = 0; k < n; k++) { cx += pts[k][0] / n; cy += pts[k][1] / n; }
  for (var i = 0; i < n; i++) {
    var a = pts[(i - 1 + n) % n], b = pts[i], c = pts[(i + 1) % n];
    var offs = function (p, q) {
      var dx = q[0] - p[0], dy = q[1] - p[1], L = Math.hypot(dx, dy);
      var nx = -dy / L, ny = dx / L;                               // 法线，指向哪边还不一定
      var mx = (p[0] + q[0]) / 2, my = (p[1] + q[1]) / 2;
      if ((cx - mx) * nx + (cy - my) * ny < 0) { nx = -nx; ny = -ny; }   // 转成指向内部
      return [p[0] + nx * d, p[1] + ny * d, q[0] + nx * d, q[1] + ny * d];   // 偏移后的线段
    };
    var l1 = offs(a, b), l2 = offs(b, c);
    var d1x = l1[2] - l1[0], d1y = l1[3] - l1[1], d2x = l2[2] - l2[0], d2y = l2[3] - l2[1];
    var den = d1x * d2y - d1y * d2x;
    var t = ((l2[0] - l1[0]) * d2y - (l2[1] - l1[1]) * d2x) / den;
    out.push([l1[0] + d1x * t, l1[1] + d1y * t]);
  }
  return out;
}

// 画一块木头：pts 是它的角（顺序绕一圈），填木色 + 画木纹。
//   木纹顺着 pts[0] -> pts[1] 这条（外侧的）长边走，宽度 = 到 pts[2] -> pts[3] 那条长边的垂直距离；
//   两头如果是斜切（斜接的角），靠里的那一行纹路自动留空，不会伸到斜口外面
function drawWoodPiece(pts, seed) {
  var n = pts.length;
  fill(TIMBER[0], TIMBER[1], TIMBER[2]);
  beginShape();
  for (var i = 0; i < n; i++) vertex(pts[i][0], pts[i][1]);
  endShape(CLOSE);
  var ox = pts[0][0], oy = pts[0][1];
  var dx = pts[1][0] - ox, dy = pts[1][1] - oy, L = Math.hypot(dx, dy);
  var ax = dx / L, ay = dy / L;                                  // 顺着（外侧的）长边
  var lx = -ay, ly = ax;                                        // 垂直于长边，先随便指一边
  var side = function (p) { return (p[0] - ox) * lx + (p[1] - oy) * ly; };   // 某个角到长边所在直线的垂直距离
  var Wd = Math.abs(side(pts[3]));                               // 木头的宽度 = 里沿那条长边到外沿的垂直距离
  if (side(pts[3]) < 0) { lx = -lx; ly = -ly; }                  // 转成指向木头里面（pts[2]、pts[3] 那一侧）
  var u = [0, L, (pts[2][0] - ox) * ax + (pts[2][1] - oy) * ay, (pts[3][0] - ox) * ax + (pts[3][1] - oy) * ay];   // 四个角顺着长边方向的位置
  var rows = Wd >= 14 ? 4 : (Wd >= 9 ? 3 : 2);
  var clip = pts.slice();
  drawWoodGrain(function (ctx) { tracePoly(ctx, clip); },
    [{ ox: ox, oy: oy, ax: ax, ay: ay, lx: lx, ly: ly, L: L, Wd: Wd, rows: rows, seed: seed,
       slant0: Math.max(0, u[3]), slant1: Math.max(0, u[1] - u[2]) }]);
}

// 白色部分一圈粗木框：外沿 = 五边形的边，内沿 = 往里收 MILL_RING_T 的五边形（斜接角），每条边一块
function millRingPieces() {
  var outer = millGablePts(), inner = insetPolygon(outer, MILL_RING_T), pieces = [];
  for (var i = 0; i < outer.length; i++) {
    var j = (i + 1) % outer.length;
    pieces.push([outer[i], outer[j], inner[j], inner[i]]);
  }
  return pieces;
}
function drawMillRing() {
  var P = millRingPieces();
  for (var i = 0; i < P.length; i++) drawWoodPiece(P[i], 61 + i);
}

// 一层的木框：斜长条 -> 两根竖枨 -> 左右立柱（后画的盖住先画的端头，接头处不留缝）
var MILL_BRACE = { x0: 630, y0: 280, x1: 804, y1: 234 };      // 斜长条的中心线（两端伸进左右立柱里）：左低右高，只微微抬起（原来抬 70px，现在抬 46px）
var MILL_STUDS = [[688, 682], [738, 744]];                     // 两根竖枨：[顶端的 x, 底端的 x]，底端落在斜长条上
function millBraceY(x) {                                       // 斜长条中心线在 x 处的 y
  var B = MILL_BRACE;
  return B.y0 + (x - B.x0) * (B.y1 - B.y0) / (B.x1 - B.x0);
}
// 左立柱里沿在高度 yy 处的 x（里沿跟着墙的左沿一起微微内倾）
function millLeftPostInnerX(yy) {
  var top = millY(172), xTop = millX(500) + MILL_POST_T, xBot = millX(490) + MILL_POST_T;
  return xTop + (yy - top) * (xBot - xTop) / (groundY(millX(490)) - top);
}
// 斜长条的四个角：上沿 / 下沿平行于中心线，两端切在左右立柱的里沿上 —— 端头正好顶到立柱，
// 既不会在立柱外面露出一截，也不会和立柱之间留缝
function millBracePts() {
  var B = MILL_BRACE, m = (B.y1 - B.y0) / (B.x1 - B.x0);
  var dv = MILL_BRACE_T / 2 * Math.sqrt(1 + m * m);           // 半厚度在竖直方向上的投影
  var xr = millX(640) - MILL_POST_T;                           // 右端 = 右立柱的里沿（竖直）
  var corner = function (dy) {                                 // 求左端上/下沿和左立柱里沿的交点（迭代几次就够）
    var x = millX(500) + MILL_POST_T + 8, yy;
    for (var k = 0; k < 6; k++) { yy = millBraceY(x) + dy; x = millLeftPostInnerX(yy); }
    return [x, millBraceY(x) + dy];
  };
  var ul = corner(-dv), ll = corner(dv);
  return [ul, [xr, millBraceY(xr) - dv], [xr, millBraceY(xr) + dv], ll];
}
function millStudBar(s) {                                      // 一根竖枨：从楼板横带下面（Y(172)）到斜长条
  var top = millY(172), yb = millBraceY(s[1]);
  return [s[0], top, s[1], yb];
}
function millSidePosts() {                                     // 左右两根贴边立柱：外沿 = 一层墙的两侧，里沿往里收 MILL_POST_T
  var top = millY(172), t = MILL_POST_T;
  var xl0 = millX(500), xl1 = millX(490), xr = millX(640);
  return [
    [[xl0, top], [xl1, groundY(xl1)], [xl1 + t, groundY(xl1 + t)], [xl0 + t, top]],
    [[xr, top], [xr, groundY(xr)], [xr - t, groundY(xr - t)], [xr - t, top]]
  ];
}
function drawMillLowerTimber() {
  drawWoodPiece(millBracePts(), 71);
  var S = MILL_STUDS;
  for (var i = 0; i < S.length; i++) {
    var b = millStudBar(S[i]), h = MILL_STUD_T / 2;           // 竖枨两头水平切平：顶端齐着横带，底端被斜长条盖住
    drawWoodPiece([[b[0] - h, b[1]], [b[2] - h, b[3]], [b[2] + h, b[3]], [b[0] + h, b[1]]], 72 + i);
  }
  var P = millSidePosts();
  for (var j = 0; j < P.length; j++) drawWoodPiece(P[j], 74 + j);
}

function drawWindmill() {
  function X(rx) { return millX(rx); }
  function Y(ry) { return millY(ry); }

  // ---- 风车叶片 ----
  // 原作里没有"贴在立面上的十字叶片"：叶片是装在屋脊后面的大风车，
  // 只有桨尖从屋顶上方探出来（截图左上角那一块灰蓝色就是一片桨叶）。
  // 所以这里把叶片画在房子之前 —— 房子盖住中间，只留屋顶上方的桨尖，
  // 以后再让它转起来时，桨叶就会从屋顶后面一片片转出来。
  var cx = X(589);            // 中轴 = 屋脊
  var cy = Y(70);             // 比屋脊略高一点，桨叶大半在屋顶后面
  var len = 118;
  stroke(122, 112, 104);
  strokeWeight(3);
  for (var i = 0; i < 4; i++) {
    var a = i * HALF_PI + 0.55;
    line(cx, cy, cx + cos(a) * len, cy + sin(a) * len);
  }
  noStroke();
  for (var j = 0; j < 4; j++) {
    var b = j * HALF_PI + 0.55;
    var ex = cx + cos(b) * len;
    var ey = cy + sin(b) * len;
    // 桨叶：一片顺着叶片方向的细长帆布（斜着摆，不是轴对齐的小方块）
    push();
    translate(ex, ey);
    rotate(b);
    fill(196, 212, 222);
    rect(-48, -6, 50, 12, 3);
    pop();
  }

  // ---- 一层（落在石脚上）：上窄下略宽的两侧微斜 ----
  // 顶边做到 Y(172)，和二层底边重叠 12px —— 两层之间不留缝；底边顺着地面曲线
  // 原作这半截在阴影里，比二层白墙深一档（暖灰），这个色差就是"出挑"的读法
  // 白色勾边：一层的两条斜边（上头被楼板横带盖住、下头被石脚盖住，两头都是平头）
  whiteEdgePath([[X(490), groundY(X(490))], [X(500), Y(172)]], 0, false);
  whiteEdgePath([[X(638), groundY(X(638))], [X(640), Y(172)]], 0, false);

  fill(211, 193, 165);
  beginShape();
  vertex(X(490), groundY(X(490)));
  groundVertices(X(490), X(638));
  vertex(X(640), Y(172));
  vertex(X(500), Y(172));
  endShape(CLOSE);

  // 一层暖灰墙上的紫灰色方形补丁（压在木框和石脚之下）
  drawWallPatches(millPatches());

  // 一层的木框：斜长条 + 两根竖枨 + 左右立柱（画在楼板横带和石脚之前，两头被它们盖住）
  noStroke();
  drawMillLowerTimber();

  // 石脚：贴地那一圈浅色基座（原作地面处有一条淡淡的白边），底边也顺着地面
  // 白色勾边：只画探出一层墙外面的那一小截上沿 + 左右两头（上沿的另一头被一层墙压住，是平头）
  whiteEdgePath([[X(486), groundY(X(486))], [X(486), Y(300)], [millGroundFloorEdgeX(-1, Y(300)), Y(300)]], 0, false);
  whiteEdgePath([[X(642), groundY(X(642))], [X(642), Y(300)], [millGroundFloorEdgeX(1, Y(300)), Y(300)]], 0, false);
  fill(232, 220, 202);
  groundFoot(X(486), X(642), Y(300));

  // ---- 楼板 / 出挑：比二层两侧各宽 7px 的一条深色横带 ----
  // 注意高度要写成正数：之前写成 Y(172) - Y(181) = -12，横带整条没画出来，两层之间露出一条天空
  // 白色勾边：横带探出上下两层墙的那些边（上沿两端 + 两头 + 下沿两端），下沿中间被一层墙压住 -> 平头
  whiteEdgePath([[millGroundFloorEdgeX(-1, Y(181)), Y(181)], [X(480), Y(181)], [X(480), Y(172)],
                 [X(657), Y(172)], [X(657), Y(181)], [millGroundFloorEdgeX(1, Y(181)), Y(181)]], 0, false);
  fill(158, 138, 112);
  rect(X(480), Y(172), X(657) - X(480), Y(181) - Y(172));

  // ---- 白色勾边：二层两侧竖边（下头压在楼板横带上，平头）；两条坡上盖着红檐边，白边画在红檐外侧 ----
  var G = millGablePts();
  whiteEdgePath([[G[0][0], G[0][1]], [G[1][0], G[1][1]], [G[2][0], G[2][1]], [G[3][0], G[3][1]], [G[4][0], G[4][1]]], 0, false);
  whiteEdgePath(millRoofLine(), MILL_ROOF_T, true);

  // ---- 二层 + 山墙：白灰泥墙，整块多边形 ----
  fill(246, 242, 232);
  beginShape();
  vertex(X(487), Y(172));
  vertex(X(487), Y(108));
  vertex(X(589), Y(62));     // 屋脊
  vertex(X(650), Y(116));
  vertex(X(650), Y(172));
  endShape(CLOSE);

  // 白色部分一圈粗木框（带木纹），压在墙白之上、玻璃窗和红檐边之下
  noStroke();
  drawMillRing();

  // ---- 二层正中央的四格玻璃窗 ----
  drawMillWindow();

  // ---- 红色檐边：紧贴木框外侧（左檐 -> 屋脊 -> 右檐 -> 末端往下勾一小截）----
  // 折线是木框两条斜边往外平移半个线宽得来的（见 millRoofLine），红边和木框之间不再需要白色填充
  noFill();
  stroke(203, 92, 88);
  strokeWeight(MILL_ROOF_T);
  strokeJoin(ROUND);
  var roof = millRoofLine();
  beginShape();
  for (var r = 0; r < roof.length; r++) vertex(roof[r][0], roof[r][1]);
  endShape();
  noStroke();
}

// 一片灌木丛的轮廓 = 底带 + 下排一排圆 + 上排一排圆。
// grow > 0 时把每个形状往外放大 grow px —— 用白色画一遍，就是外扩的白边
function bushCloudShapes(c, bumps, grow) {
  var g = grow || 0;
  rect(c.x + 18 - g, c.y + 14 - g, c.w - 36 + 2 * g, c.h - 14 + 2 * g);
  for (var j = 0; j < bumps.length; j++) {
    var d = bumps[j];
    // 下排的圆错开半个间距更自然，但两端要收回来，免得深色比亮色多出一截
    var bx = constrain(d.dx + 11, d.r, c.w - d.r);
    ellipse(c.x + bx, c.y + c.h - 7, d.r * 2.0 + 2 * g, d.r * 1.35 + 2 * g);
    ellipse(c.x + d.dx, c.y + 18, d.r * 2 + 2 * g, d.r * 1.9 + 2 * g);
  }
}

// 画一片云朵状的灌木丛：白色勾边 -> 下半部分深绿 -> 上半部分亮绿 -> 顶部小高光
function drawBushCloud(c, bumps) {
  noStroke();
  // 白色勾边：整片轮廓外扩 BUSH_OUTLINE_W 画一遍白色（绿色本体盖上去之后，只剩轮廓外那一圈是白的）
  fill(BUSH_WHITE[0], BUSH_WHITE[1], BUSH_WHITE[2]);
  bushCloudShapes(c, bumps, BUSH_OUTLINE_W);

  // 下半部分（深一点的绿）：底带 + 一排错开的圆，让下缘和两头也是圆头的
  fill(BUSH_DARK[0], BUSH_DARK[1], BUSH_DARK[2]);
  rect(c.x + 18, c.y + 14, c.w - 36, c.h - 14);
  for (var j = 0; j < bumps.length; j++) {
    var d = bumps[j];
    var bx = constrain(d.dx + 11, d.r, c.w - d.r);
    ellipse(c.x + bx, c.y + c.h - 7, d.r * 2.0, d.r * 1.35);
  }

  // 上半部分（亮一点的绿）：云朵状的上沿
  fill(BUSH_LIGHT[0], BUSH_LIGHT[1], BUSH_LIGHT[2]);
  for (var i = 0; i < bumps.length; i++) {
    var b = bumps[i];
    ellipse(c.x + b.dx, c.y + 18, b.r * 2, b.r * 1.9);
  }

  // 顶部受光的小高光
  fill(BUSH_HILITE[0], BUSH_HILITE[1], BUSH_HILITE[2]);
  for (var k = 1; k < bumps.length; k += 2) {
    var lit = bumps[k];
    ellipse(c.x + lit.dx - 3, c.y + 9, 12, 6);
  }
}

// 灌木丛：两片重叠的云朵状灌木丛，各自带白色勾边
// 画在小偷之后，所以站在灌木丛里的小偷只有头顶那一小撮露在外面。
function drawBush() {
  noStroke();
  for (var c = 0; c < BUSH_CLOUDS.length; c++) {
    drawBushCloud(BUSH_CLOUDS[c], BUSH_BUMPS[c] || []);
  }
}

// 木箱（新增）：最左边的藏身处
// 箱面 = 三块横着钉上去的木板（原来是一个长方形里画两条横线 + 两条交叉斜线，都去掉了）：
//   上下两块偏左（左边比右边多伸出去一点），中间一块偏右（右边比左边多伸出去一点）；
//   每块木板两头各钉两颗钉子（共四颗）；板面画横向木纹；
//   木板之间的缝和两端错开的地方用深棕色填死，缝只有 2px 宽。外面一圈深棕外框不变。
var CRATE_GAP = 2;        // 木板之间的缝
var CRATE_STAGGER = 4;    // 上下两块比中间那块偏左多少（中间那块相应偏右）
var CRATE_PLANK_H = 20;
var CRATE_PLANK_INSET = 2;                              // 木板离箱体边缘至少留多少（在外框下面）
var CRATE_PLANK_SHADES = [[168, 118, 62], [160, 110, 58], [166, 116, 60]];   // 上 / 中 / 下
var CRATE_GAP_FILL = [80, 50, 30];                      // 缝里的深棕
var CRATE_NAIL_FILL = [214, 214, 220];
var CRATE_NAIL_D = 3.2;

// 三块木板的矩形：[x, y, w, h]
function cratePlanks() {
  var x = crate.x, y = crate.y, w = crate.w;
  var i0 = x + CRATE_PLANK_INSET, i1 = x + w - CRATE_PLANK_INSET;   // 木板可以占的左右范围
  var pw = i1 - i0 - CRATE_STAGGER;                                 // 每块木板的宽
  var top = y + (crate.h - (3 * CRATE_PLANK_H + 2 * CRATE_GAP)) / 2;   // 上下留边 = 剩余高度的一半（70 高：3 + 20 + 2 + 20 + 2 + 20 + 3）
  return [
    [i0, top, pw, CRATE_PLANK_H],
    [i0 + CRATE_STAGGER, top + CRATE_PLANK_H + CRATE_GAP, pw, CRATE_PLANK_H],
    [i0, top + 2 * (CRATE_PLANK_H + CRATE_GAP), pw, CRATE_PLANK_H]
  ];
}

function drawCrate() {
  // 白色勾边：外框是 3px 深棕描边，白边画在它外侧（3 + 4 粗），箱子本体盖上去
  whiteEdgeRect(crate.x, crate.y, crate.w, crate.h, 0, 3);

  // 缝和错开的地方：先把箱子内部整块填成深棕色，木板盖上去，露出来的就是缝
  fill(CRATE_GAP_FILL[0], CRATE_GAP_FILL[1], CRATE_GAP_FILL[2]);
  rect(crate.x + 1, crate.y + 1, crate.w - 2, crate.h - 2);

  var planks = cratePlanks();
  for (var i = 0; i < planks.length; i++) {
    var p = planks[i], c = CRATE_PLANK_SHADES[i];
    fill(c[0], c[1], c[2]);
    rect(p[0], p[1], p[2], p[3]);
    // 横向木纹：裁在这块木板里
    woodRectGrain(p[0], p[1], p[2], p[3], 51 + i);
    // 两头各两颗钉子（上下各一颗），离板端 3px、离板中线 min(5, 板高/2-3) px
    fill(CRATE_NAIL_FILL[0], CRATE_NAIL_FILL[1], CRATE_NAIL_FILL[2]);
    var cy = p[1] + p[3] / 2, ny = Math.min(5, p[3] / 2 - 3);
    var nx = [p[0] + 3, p[0] + p[2] - 3];
    for (var e = 0; e < 2; e++) {
      circle(nx[e], cy - ny, CRATE_NAIL_D);
      circle(nx[e], cy + ny, CRATE_NAIL_D);
    }
  }

  // 外框
  noFill();
  stroke(100, 65, 32);
  strokeWeight(3);
  rect(crate.x, crate.y, crate.w, crate.h);
  noStroke();
}

// 门的绘制（原有）
function drawDoors() {
  for (var i = 0; i < doors.length; i++) {
    drawOneDoor(doors[i]);
  }
}

function drawOneDoor(d) {
  if (d.style === "arch") {
    drawArchDoor(d);
  } else {
    drawRecessDoor(d);
  }
}

// 拱形门洞：两段竖边 + 顶上半个圆。门洞的矩形是 (x,y,w,h)，
// 拱的半径 = w/2（宽度的一半），起拱线在 y + w/2，拱顶正好是 y
function drawArchShape(x, y, w, h) {
  var r = w / 2;
  rect(x, y + r, w, h - r);
  arc(x + r, y + r, w, 2 * r, PI, TWO_PI);
}

// 面包店的门：拱形 + 一圈深棕色门框，没有把手
function drawArchDoor(d) {
  var x = d.x, y = d.y, w = d.w, h = d.h;
  var r = w / 2;
  var F = 5;                               // 门框宽度

  // 门框：比门洞大一圈，底边顺着地面曲线补到地面上
  fill(90, 55, 35);
  drawArchShape(x - F, y - F, w + 2 * F, h + F);
  groundFoot(x - F, x + w + F, y + h);

  noStroke();
  if (!d.open) {
    // 门板：拱形，底边同样补到地面曲线
    fill(120, 80, 50);
    drawArchShape(x, y, w, h);
    groundFoot(x, x + w, y + h);

    // 门板上的木缝：三条等距的竖纹（把门板分成四条等宽的竖板）。
    //   起拱线上原来还有一条横档，去掉了
    stroke(90, 55, 35);
    strokeWeight(2);
    var LATCH_H = 5;                            // 门闩（长方形）的高
    for (var i = 1; i <= 3; i++) {
      var sx = x + w * i / 4;
      // 上端顶着拱形门板的顶：离门的中轴越远、拱顶越低（中间那条正好到门顶 y，两侧两条在 y+4）
      var dx = sx - (x + r);
      var top = y + r - Math.sqrt(Math.max(0, r * r - dx * dx));
      line(sx, top, sx, groundY(sx));
    }
    // 两个门闩：深棕色长方形（原来是 3px 的横线，加宽成 LATCH_H），中线还在门的 1/3、2/3 高处，
    //   把门大致分成上中下三等份；从门的最右沿一直画到从左往右数第一条竖纹（w/4）
    fill(66, 40, 24);
    noStroke();
    for (var j = 1; j <= 2; j++) {
      var ly = y + h * j / 3, lt = ly - LATCH_H / 2;
      var right = x + w;
      if (lt < y + r) {                         // 长方形的上沿还在拱顶里：右沿是弧线，不是竖边
        var dy = lt - (y + r);
        right = Math.min(right, x + r + Math.sqrt(r * r - dy * dy));
      }
      rect(x + w / 4, lt, right - (x + w / 4), LATCH_H);
    }
  } else {
    // 开着：门洞里是黑的，门板歪出去贴在门框右侧
    fill(40, 28, 20);
    drawArchShape(x, y, w, h);
    groundFoot(x, x + w, y + h);

    // 歪出去的门板：和关着的门正面一样高、一样是拱形，只是被看成很窄的一条
    //   （顶上仍带半圆的拱顶，从 y 到 y+h 整整一门高；原来画成从起拱线往下的一个小长方形）
    fill(120, 80, 50);
    var lw = 12;
    var lx = x + w + F;
    drawArchShape(lx, y, lw, h);
    groundFoot(lx, lx + lw, y + h);
    stroke(90, 55, 35);
    strokeWeight(2);
    strokeArchOutline(lx, y, lw, h);
    noStroke();
  }
}

// 给拱形描一圈边：左竖边 -> 顶上半圆 -> 右竖边（底边交给地面曲线，不描）
//   —— 不能直接把 drawArchShape 描边：那会把矩形上沿也描出来，在起拱线上多出一条横线
function strokeArchOutline(x, y, w, h) {
  var r = w / 2;
  noFill();
  beginShape();
  vertex(x, y + h);
  vertex(x, y + r);
  for (var a = PI; a <= TWO_PI + 1e-6; a += PI / 12) {
    vertex(x + r + r * cos(a), y + r + r * sin(a));
  }
  vertex(x + w, y + h);
  endShape();
}

// 风车的门：门脸整个凹进墙里（门洞 60×70，比墙面深一档），
// 里面是一扇长方形的门板，四边留出"内退"的边；顶上那道内壁背光最深
function drawRecessDoor(d) {
  var x = d.x, y = d.y, w = d.w, h = d.h;
  var T = 8;     // 顶上内壁的厚度（门楣的阴影）
  var S = 6;     // 左侧内壁的厚度

  // 门洞外沿受光的两条细边（墙面的边口），和凹进去的门洞底色
  fill(232, 220, 202);
  rect(x - 2, y - 2, w + 4, 2);
  rect(x - 2, y - 2, 2, h + 2);
  fill(176, 154, 124);
  rect(x, y, w, h);
  groundFoot(x, x + w, y + h);

  // 内壁：顶上一条深、左侧一条中深、右侧一条亮
  fill(139, 117, 92);
  rect(x, y, w, T);
  fill(150, 128, 102);
  rect(x, y + T, S, h - T);
  // 右侧那条 2px 浅色亮边只在门关着时画（见下面两个分支）

  noStroke();
  if (!d.open) {
    // 门板：门洞里的长方形，右边留出亮边
    var lx = x + S, ly = y + T, lw = w - S - 3, lh = h - T;
    fill(214, 197, 170);
    rect(x + w - 2, y + T, 2, h - T);
    fill(120, 80, 50);
    rect(lx, ly, lw, lh);
    groundFoot(lx, lx + lw, ly + lh);          // 门板顺到地面曲线，门底不留缝
    stroke(90, 55, 35);
    strokeWeight(2);
    line(lx + lw / 3, ly, lx + lw / 3, groundY(lx + lw / 3));
    line(lx + lw * 2 / 3, ly, lx + lw * 2 / 3, groundY(lx + lw * 2 / 3));
    noStroke();
    fill(214, 197, 170);
    groundFoot(x + w - 2, x + w, y + h);       // 右侧亮边也顺到地面
    fill(240, 210, 120);
    circle(lx + lw - lw / 4, ly + lh / 2, 7);
  } else {
    // 开着：门洞里是黑的，但内嵌结构（门楣 + 左内壁）原样留着，门板歪到门外贴在墙上
    //       （歪出去的门板上不装把手）。右侧那条浅色亮边开门后不画：
    //       门一开它就夹在黑洞和歪出去的门板中间，看着像一道黄线
    var ix = x + S, iw = w - S, iy = y + T, ih = h - T;       // 黑的门洞 = 内壁围出来的那一块，一直到门框右边
    fill(40, 28, 20);
    rect(ix, iy, iw, ih);
    groundFoot(ix, ix + iw, iy + ih);
    // 左内壁和歪出去的门板都顺到地面曲线：门和地面之间不留缝
    fill(150, 128, 102);
    groundFoot(x, ix, y + h);
    fill(120, 80, 50);
    groundFoot(x + w, x + w + 12, y);
  }
}

// 派的绘制：窗台上的 / 地上的（每个派独立画出，交派相关的派在 drawGivePie 里画）
function drawPie() {
  for (var i = 0; i < pies.length; i++) {
    var p = pies[i];
    if (p.location === "sill" || p.location === "ground") {
      // 厨师正在窗口放派（placing）时，他身体在窗洞里会盖住窗台上的派；
      // 这些 sill 派延迟到 drawBaker 之后再画（见 drawGame 里 drawSillPieOverBaker）
      if (p.location === "sill" && baker.state === "placing") {
        continue;
      }
      drawPieAt(p.x, p.y, p.bitten === true);
    }
  }
}

// 厨师正在窗口放派（placing）时，他身体在窗洞里会盖住窗台上的派；
// 把这些 sill 派画在 drawBaker 之后，让派压在厨师身上（派在前、人在后）
function drawSillPieOverBaker() {
  if (baker.state !== "placing") return;
  for (var i = 0; i < pies.length; i++) {
    var p = pies[i];
    if (p.location === "sill") {
      drawPieAt(p.x, p.y, p.bitten === true);
    }
  }
}

// 交派相关的绘制（画在人物之后，保证盖在身上）：
//   1) 小偷拿着派靠近小男孩时 -> 小男孩头顶白色实心圆（比派大一点点，内含派图案）
//   2) 派在 handing / boy 状态 -> 派画在当前位置（小偷/小男孩胸前）
function drawGivePie() {
  // 先数一下已经交给小男孩的派有几个，用来排位置
  var boyTotal = 0;
  for (var i = 0; i < pies.length; i++) {
    if (pies[i].location === "boy") {
      boyTotal = boyTotal + 1;
    }
  }

  // 逐个画出递送中的派和小男孩收下的派（互不影响）
  var boyIndex = 0;
  var hold = boyTotal > 0 && boy.state === "standing" ? boyHoldPose() : null;
  for (var j = 0; j < pies.length; j++) {
    var p = pies[j];
    if (p.location === "handing") {
      drawPieAt(p.x, p.y); // 正在飞过去的派，画在当前位置
    } else if (p.location === "boy") {
      if (hold) {
        // 捧在手里：位置由 boyHoldPose 决定（胳膊已经弯到那儿了），跟着一起前后倾
        drawPieAt(hold.pies[boyIndex].x, hold.pies[boyIndex].y, false, hold.tilt);
      } else {
        // 还没站定（转身中）：先在胸口摆一排，站定后捧起来
        var ox = (boyIndex - (boyTotal - 1) / 2) * 12;
        drawPieAt(p.x + ox, p.y);
      }
      boyIndex = boyIndex + 1;
    }
  }
  // 两只手扒在最外边两个派的侧面（压在派之上，看着是"捧着"）
  if (hold) {
    noStroke();
    fill(BOY_SKIN[0], BOY_SKIN[1], BOY_SKIN[2]);
    circle(hold.handL[0], hold.handL[1], 5.2);
    circle(hold.handR[0], hold.handR[1], 5.2);
    noStroke();
  }

  // 白色实心圆提示：圆心在小男孩头顶上方
  if (canShowGiveBubble()) {
    var bx = boy.x;
    var by = boy.y - 48;      // 头顶（y-23）上方
    // 白色实心圆（直径 44，只比派大一圈）
    noStroke();
    fill(255);
    circle(bx, by, 44);
    // 圆里画一个派图案（复用画派的函数，稍小一号）
    drawPieAt(bx, by - 1);
    // 细描边让圆更醒目
    noFill();
    stroke(120, 90, 60);
    strokeWeight(2);
    circle(bx, by, 44);
    noStroke();
  }
}

// 画一个派。bitten = true 时边上缺一小口（小男孩吃过）；tilt = 倾斜角度（弧度，捧在手里前后晃的时候用）
// 画一个派。
//   bitten = true  —— 落地的派（背面朝上）：保留有缺口的椭圆形，但不再画格子酥皮纹
//   bitten = falsy —— 侧面剪影：下面梯形糕体（深黄）+ 上面蓬松弧形（浅黄）+ 稀疏巧克力碎，整体更深的黄色勾边
//   tilt = 倾斜角度（弧度，捧在手里前后晃的时候用）
// 派侧面剪影的颜色（上浅黄 / 下深黄 / 更深黄勾边 / 巧克力碎深棕）
var PIE_LIGHT_Y = [245, 215, 135];   // 蓬松弧形顶（浅黄）
var PIE_DARK_Y  = [205, 145, 65];    // 梯形糕体（深黄）
var PIE_EDGE_Y  = [150, 90, 30];     // 整体勾边（更深的黄）
var PIE_CHOC    = [82, 50, 28];      // 巧克力碎
function drawPieAt(px, py, bitten, tilt) {
  var ctx = (typeof drawingContext !== "undefined" && drawingContext) ? drawingContext : null;
  var cut = bitten && ctx && typeof ctx.clip === "function" && typeof ctx.arc === "function";   // 测试替身没有 arc：就当没缺口
  var tilted = !!tilt;
  if (tilted) {              // 以派中心为轴转
    push();
    translate(px, py);
    rotate(tilt);
    translate(-px, -py);
  }
  if (bitten) {
    // 落地的派：背面朝上，保留椭圆 + 缺口，删掉原来的两道格子酥皮纹
    if (cut) {
      ctx.save();
      ctx.beginPath();
      ctx.rect(px - 20, py - 20, 40, 40);
      ctx.arc(px + PIE_BITE_X, py + PIE_BITE_Y, PIE_BITE_R, 0, TWO_PI);
      ctx.clip("evenodd");
    }
    fill(205, 140, 70);
    ellipse(px, py, 30, 16);
    fill(235, 185, 100);
    ellipse(px, py - 3, 24, 11);
    if (cut) ctx.restore();
  } else {
    // 侧面剪影：蓬松弧形顶（浅黄）+ 梯形糕体（深黄）+ 巧克力碎，整体更深黄勾边
    // 1) 蓬松弧形顶：12 个顶点的多边形，顶缘有三个明显的鼓包（蓬松感）
    fill(PIE_LIGHT_Y[0], PIE_LIGHT_Y[1], PIE_LIGHT_Y[2]);
    stroke(PIE_EDGE_Y[0], PIE_EDGE_Y[1], PIE_EDGE_Y[2]);
    strokeWeight(1.5);
    beginShape();
    vertex(px - 13, py - 1);     // 底左
    vertex(px - 12, py - 3);
    vertex(px - 10, py - 5);
    vertex(px - 8,  py - 8);     // 鼓包 1
    vertex(px - 5,  py - 5.5);   // 谷
    vertex(px - 2,  py - 9);     // 鼓包 2（最高）
    vertex(px + 1,  py - 6);     // 谷
    vertex(px + 5,  py - 8.5);   // 鼓包 3
    vertex(px + 8,  py - 5);
    vertex(px + 10, py - 4);
    vertex(px + 12, py - 3);
    vertex(px + 13, py - 1);     // 底右
    endShape(CLOSE);
    // 2) 梯形糕体（下宽上窄，深黄）
    fill(PIE_DARK_Y[0], PIE_DARK_Y[1], PIE_DARK_Y[2]);
    stroke(PIE_EDGE_Y[0], PIE_EDGE_Y[1], PIE_EDGE_Y[2]);
    strokeWeight(1.5);
    quad(px - 13, py - 1, px + 13, py - 1, px + 15, py + 8, px - 15, py + 8);
    noStroke();
    // 3) 稀疏巧克力碎（三颗，散在蓬松顶上）
    fill(PIE_CHOC[0], PIE_CHOC[1], PIE_CHOC[2]);
    ellipse(px - 5, py - 4, 3, 2.2);
    ellipse(px + 1, py - 6.5, 3, 2.2);
    ellipse(px + 6, py - 4, 3, 2.2);
    noStroke();
  }
  if (tilted) pop();
}

// 厨师绘制：可见性规则 ——
// 在屋内走动时，只有经过「放派的窗户」或「蓝色玻璃橱窗」才能被看到；
// 经过门口/门洞或屋内其他位置时，一律默认被房子挡住（不画）。
// 只有走到屋外（门洞底部以下）才恢复全身可见。
// 两个窗口都用"裁剪到玻璃内"的方式绘制：身体越过窗口边缘的部分立刻消失，
// 还留在窗口里的部分继续可见（和放派的窗户一致）。
function drawBaker() {
  // 藏在房子深处：任何窗口都看不到。
  // 这条按剧情状态判断，不依赖 x 坐标 —— 橱窗挪位置后
  // BAKER_HIDE_X(320) 正好落在玻璃后面，靠坐标避开已经不可靠了。
  if (baker.state === "hidden") {
    return;
  }
  // 屋外（门洞底部以下）：画全身
  if (baker.y >= 380) {
    drawFullBaker();
    return;
  }
  // 屋内：两扇窗各自裁剪绘制，落在玻璃里的部分才看得见
  drawWindowBakerClipped();
  drawShopWindowBakerClipped();
}

// 窗洞的裁剪矩形：向内缩 2px，让窗框的描边压在身体之上
// （看起来是"站在窗框后面"，而不是糊在窗框上）
function getWindowClipRect() {
  var pad = 2;
  return {
    x: openWindow.x + pad,
    y: openWindow.y + pad,
    w: openWindow.w - pad * 2,
    h: openWindow.h - pad * 2
  };
}

// 窗户里的厨师：把绘制裁剪到窗洞矩形以内。
// 这样他从窗口往屋里走时，身体越过窗洞边缘的那一部分立刻被墙挡住消失，
// 还留在窗洞里的部分继续可见，直到整个人都走进屋内 ——
// 而不是像以前那样整体判断 |x-135|<=38，走到边缘时"啪"地整个人消失。
function drawWindowBakerClipped() {
  // p5 全局模式下 drawingContext 就是底层 canvas 2D 上下文（官方文档提供）
  var ctx = (typeof drawingContext !== "undefined" && drawingContext) ? drawingContext : null;

  if (!ctx || typeof ctx.clip !== "function") {
    // 兜底：拿不到绘图上下文时退回原来的整体判定，至少不会画错位置
    if (abs(baker.x - WINDOW_CX) <= 38) {
      drawWindowBaker();
    }
    return;
  }

  var cr = getWindowClipRect();
  ctx.save();
  ctx.beginPath();
  ctx.rect(cr.x, cr.y, cr.w, cr.h);
  ctx.clip();
  drawWindowBaker();      // 画的内容和以前一样，只是超出窗洞的部分被裁掉
  ctx.restore();
}

// 厨师全身（巡逻时）
// 和蓝色玻璃橱窗里的厨师一样高：橱窗里从头顶（橱窗顶下 10）到玻璃下沿是 68px，屋外全身也是 68px
//（以前屋外的厨师只有 38 高，一出门就"缩水"）。头 20、上宽 11、下宽 13 和橱窗里一样；
// 躯干 28 + 腿 21（原来 16 + 12，按比例放大）。头心在 baker.y - 40、头顶 y - 50（bakerHeadY）。
// 脚底仍在 baker.y + 18（走位 / 碰撞都按基准点算，不受影响）
var BAKER_BODY = [245, 245, 245], BAKER_SKIN = [240, 200, 160], BAKER_HAT = [255, 255, 255];
var BAKER_HEAD_D = 20, BAKER_TOP_W = 11, BAKER_WAIST_W = 13;
var BAKER_WINDOW_TORSO = (displayWindow.y + displayWindow.h) - (displayWindow.y + 29);   // 49 = 橱窗里肩膀到腰的高度（drawShopWindowBaker 用）
var BAKER_TORSO = 28;
var BAKER_LEG = 21;                                  // 腿长（脚底 = baker.y + 18）
function bakerGeom(y) {                              // 厨师的肩 / 腰 / 脚：脚底固定在 y + 18
  var footY = y + 18, hipY = footY - BAKER_LEG;
  return { shY: hipY - BAKER_TORSO, hipY: hipY, footY: footY };
}
function bakerHeadY() { return bakerGeom(baker.y).shY - BAKER_HEAD_D / 2 + 1; }   // 头心高度（站着、没弯腰时）
function drawFullBaker() {
  // 朝向跟着 baker.facing（走动时 facing 就是走的方向；站着转身看别处时也跟着转）
  var st = walkState('baker', baker.x, baker.y, bakerWant());
  var R = drawStickFigure(Object.assign({ x: baker.x, y: baker.y, headD: BAKER_HEAD_D, topW: BAKER_TOP_W, waistW: BAKER_WAIST_W,
    bodyCol: BAKER_BODY, headCol: BAKER_SKIN, st: st, phase: walkPhase(baker.x, baker.y), amp: st.amp,
    run: bakerIsChasing() }, bakerGeom(baker.y)));
  drawBakerHat(R.headX, R.headY, 1);
  drawBakerFace(R);
}
// 厨师是否在追老鼠的那几段（追出去 / 屋里冲出 / 街上冲刺）—— 这些时候用跑步姿势
function bakerIsChasing() {
  return baker.state === "chasingRat" || baker.state === "chasingInside" ||
         baker.state === "chasingOut" || baker.state === "offscreen";
}
// 厨师面朝的方向换算成人物朝向：竖着（朝玩家 / 背着玩家）还是侧面朝左 / 右
function bakerWant() {
  var cx = Math.cos(baker.facing), sy = Math.sin(baker.facing);
  if (Math.abs(cx) < 0.45) { return { view: sy > 0 ? 'front' : 'back' }; }
  return { view: 'side', face: cx > 0 ? 1 : -1 };
}

// 厨师上半身（在窗户里时）：头 + 帽子 + 白围裙肩膀，下半身被窗台/房子挡住
// 身体高度按"底边正好落在窗洞下沿"算出来（原来写死 30，底边只到 332，
// 比窗洞下沿 340 矮 8px，人看起来是悬在窗口中间的）
var WINDOW_BODY_TOP = 302;                    // 肩膀顶（接在头的下缘 301 上）
var WINDOW_BODY_H = WINDOW_SILL_Y - WINDOW_BODY_TOP; // 38 = 302 -> 340
function drawWindowBaker() {
  var bx = baker.x;
  // 火柴人的上半身：梯形底边 = 窗洞下沿，被窗台接住；腿不画（在窗台后面）
  // 放派时正面朝玩家（横着走到窗口的话，站定后转过来）
  var st = walkState('baker', baker.x, baker.y, { view: 'front' });
  var R = drawStickFigure({ x: bx, y: 0, shY: WINDOW_BODY_TOP, hipY: WINDOW_BODY_TOP + WINDOW_BODY_H, footY: WINDOW_BODY_TOP + WINDOW_BODY_H,
    headD: 22, topW: BAKER_TOP_W, waistW: BAKER_WAIST_W, bodyCol: BAKER_BODY, headCol: BAKER_SKIN, legs: false, st: st, phase: walkPhase(baker.x, baker.y), amp: st.amp });
  drawBakerHat(R.headX, R.headY, 1.1);
  drawBakerFace(R);
}

// 厨师帽：帽箍 + 鼓起来的帽顶。k 用来把帽子按头的大小放大缩小
function drawBakerHat(cx, cy, k) {
  fill(BAKER_HAT[0], BAKER_HAT[1], BAKER_HAT[2]);
  rect(cx - 11 * k, cy - 12 * k, 22 * k, 9 * k);
  ellipse(cx, cy - 12 * k, 24 * k, 12 * k);
  noStroke();
}

// 厨师的眼睛：两点，朝哪边看就往哪边偏（dir：1 = 朝右，-1 = 朝左）
function drawBakerFace(R, dir) {
  if (R.view === 'back') { noStroke(); return; }                       // 背面朝玩家：看不见眼睛
  if (dir === undefined) { dir = R.side > 0.5 ? R.face : (baker.facing < Math.PI / 2 ? 1 : -1); }   // 侧面时眼睛朝脸的方向偏
  fill(40, 40, 50);
  circle(R.headX - 5 + dir * 2, R.headY + 1, 3.4);
  circle(R.headX + 5 + dir * 2, R.headY + 1, 3.4);
  noStroke();
}

// 蓝色玻璃橱窗里的厨师：把绘制裁剪到玻璃以内。
// 他从玻璃左/右边缘走进走出时，身体越界的那一部分被窗框挡住消失，
// 不会像以前那样"进入判定范围就整个人出现、出了范围就整个消失"。
function drawShopWindowBakerClipped() {
  // 离得远：连裁剪都省掉（只是省性能，边界仍由裁剪决定）
  if (baker.x < displayWindow.x - 40 || baker.x > displayWindow.x + displayWindow.w + 40) {
    return;
  }

  var ctx = (typeof drawingContext !== "undefined" && drawingContext) ? drawingContext : null;
  if (!ctx || typeof ctx.clip !== "function") {
    // 兜底：拿不到绘图上下文时退回整体判定，至少不会画错位置
    if (abs(baker.x - DISP_CX) <= displayWindow.w / 2) {
      drawShopWindowBaker();
    }
    return;
  }

  // 裁剪区 = 深蓝玻璃那一块（四周各内缩 GLASS_PAD，和 drawDisplayWindow 里的深蓝底是同一个矩形）：
  // 厨师的边缘正好贴在最内圈浅蓝边的内沿上 —— 既不压到浅蓝边，也不碰木框的描边。
  // 四边都按同一个量内缩（原来底部只缩到窗框内沿，身体会盖掉下沿那 2px 的浅蓝边）。
  var pad = GLASS_PAD;
  ctx.save();
  ctx.beginPath();
  ctx.rect(displayWindow.x + pad, displayWindow.y + pad,
           displayWindow.w - pad * 2, displayWindow.h - pad * 2);
  ctx.clip();
  drawShopWindowBaker();
  ctx.restore();
}

// 厨师经过蓝色玻璃橱窗时：整个人隔着玻璃，画成偏深蓝色的上半身
// （坐标全部相对玻璃上边缘计算，橱窗以后挪位置/改尺寸都不用再改这里）
// 注意：这里不再压半透明蓝罩 —— 厨师出现时橱窗本身的颜色要保持不变
//      （罩层已从 drawDisplayGlassFront 里去掉，见那里的说明）
function drawShopWindowBaker() {
  var bx = baker.x;
  var top = displayWindow.y;
  // 火柴人的上半身（深蓝色调）：梯形底边在玻璃下沿（top + 高度），
  // 站在橱窗里时正好"踩"在下沿上；超出玻璃的部分由裁剪去掉，不会露到墙外
  // 他在玻璃后面横着走过 -> 侧面（胳膊一前一后摆）；站着不动时保持上次的朝向
  var st = walkState('baker', baker.x, baker.y);
  var R = drawStickFigure({ x: bx, y: 0, shY: top + 29, hipY: top + 29 + BAKER_WINDOW_TORSO, footY: top + 29 + BAKER_WINDOW_TORSO,
    headD: BAKER_HEAD_D, topW: BAKER_TOP_W, waistW: BAKER_WAIST_W, bodyCol: [60, 90, 140], headCol: [70, 100, 150], legs: false, st: st, phase: walkPhase(baker.x, baker.y), amp: st.amp });
  fill(80, 110, 160);
  ellipse(R.headX, R.headY - 10, 24, 11);     // 厨师帽
  // 蓝色玻璃的覆盖层不在这里画（只有小偷在屋里偷蛋糕时压，见 drawDisplayGlassFront）
}

// 厨师现在是否真的在橱窗玻璃后面（身体和玻璃矩形有重叠）
// 注意：这个判定不再决定任何罩层 —— 厨师出现时橱窗颜色不变，这里只留给外部查询
function isBakerBehindDisplay() {
  if (baker.state === "hidden" || baker.y >= 380) {
    return false;
  }
  // 身体（半宽 13）与玻璃矩形有重叠才算
  return baker.x + 13 > displayWindow.x && baker.x - 13 < displayWindow.x + displayWindow.w;
}

// ============================================================
// 偷蛋糕：小偷在橱窗玻璃里的剪影
// 身体画在蛋糕之前（下半身被托盘挡住），双臂画在蛋糕之后（伸到蛋糕上面去拿）
// ============================================================

// 把绘制裁剪到橱窗玻璃内部（pad = 内缩像素，避免压到木框上）
function withGlassClip(pad, fn) {
  var ctx = (typeof drawingContext !== "undefined" && drawingContext) ? drawingContext : null;
  if (!ctx || typeof ctx.clip !== "function") {
    fn(); // 拿不到绘图上下文：不裁剪，至少把人画出来
    return;
  }
  ctx.save();
  ctx.beginPath();
  ctx.rect(displayWindow.x + pad, displayWindow.y + pad,
           displayWindow.w - pad * 2, displayWindow.h - pad * 2);
  ctx.clip();
  fn();
  ctx.restore();
}

// 当前姿态：踮脚抬高 / 前倾 / 双臂伸出长度（只有 stealing 阶段才有动画）
function getCakeStealPose() {
  var pose = { x: thief.x, hip: thief.y, rise: 0, lean: 0, reach: 0 };
  if (cakeSteal.phase !== "stealing") {
    return pose;
  }
  var p = (millis() - cakeSteal.startAt) / CAKE_ANIM_TIME;
  if (p < 0) { p = 0; }
  if (p > 1) { p = 1; }

  // 0 ~ 0.30：踮起脚 + 轻微前倾（向左，朝蛋糕）
  var up = p < 0.30 ? p / 0.30 : 1;
  pose.rise = CAKE_TIPTOE_RISE * up;
  pose.lean = CAKE_LEAN * up;

  // 0.15 ~ 0.55：双臂慢慢伸出去，之后保持伸直（蛋糕已经被端走）
  if (p > 0.15) {
    var k = (p - 0.15) / 0.40;
    pose.reach = CAKE_REACH * (k > 1 ? 1 : k);
  }
  return pose;
}

// 身体 + 头（在蛋糕之前画：托盘会挡住他的下半身，像真的站在陈列柜后面）
function drawThiefInGlassBody() {
  if (!thief.inBakery) {
    return;
  }
  withGlassClip(4, function () {
    var pose = getCakeStealPose();
    var x = pose.x;
    var hip = pose.hip - pose.rise;

    // 火柴人（小偷的深色衣服隔着蓝玻璃，画成偏蓝的深色剪影）：腿在陈列柜后面，不画
    var R = drawStickFigure({ x: x, y: hip, shY: hip - 13, hipY: hip + 7, footY: hip + 7,
      headD: THIEF_HEAD_D, topW: THIEF_TOP_W, waistW: THIEF_WAIST_W,
      bodyCol: [46, 74, 120], headCol: [60, 92, 140], legs: false, arms: false, headDX: -pose.lean });
    // 眼罩
    fill(32, 46, 78);
    rect(R.headX - THIEF_MASK_W / 2, R.headY - 2, THIEF_MASK_W, THIEF_MASK_H);
  });
}

// 伸出去的双臂（在蛋糕之后画，免得被托盘盖掉）：
// 两条细短线，起点压进躯干里侧，和身体之间不留缝；长度很短，只是示意"伸手"，
// 不追求真的够到蛋糕（够不到也没关系，这是个示意）
function drawThiefInGlassArms() {
  if (!thief.inBakery || cakeSteal.phase !== "stealing") {
    return;
  }
  withGlassClip(4, function () {
    var pose = getCakeStealPose();
    if (pose.reach < 1) {
      return; // 手臂还没伸出来
    }
    var x = pose.x;               // 躯干中心（前倾只带动头，躯干本身不动）
    var hip = pose.hip - pose.rise;
    var startX = x - 2;           // 起点在躯干里侧 2px：和身体连着，中间不会断开
    var tipX = startX - pose.reach;

    stroke(72, 104, 150);
    strokeWeight(2.4);
    line(startX, hip - 7, tipX, hip - 7); // 上面那条手臂（肩的高度）
    line(startX, hip - 2, tipX, hip - 2); // 下面那条手臂（胸口的高度）
    noStroke();
  });
}

// ---- 责骂特效（新增） ----

// 责骂小男孩时：厨师头部前方画两条锯齿线，
// 两条线的夹角在 90°~120° 之间来回循环摇摆，长度约为厨师与小男孩距离的 3/4；
// 两条线中间画一个红色感叹号
function drawScoldMarks() {
  if (baker.state !== "scolding") {
    return;
  }

  // 起点：厨师头部前方一点
  var hx = baker.x + BAKER_TOP_W + 3;
  var hy = bakerHeadY();               // 头部前方（和头心一样高）

  // 厨师与小男孩的距离
  var dx = boy.x - baker.x;
  var dy = boy.y - baker.y;
  var d = sqrt(dx * dx + dy * dy);
  var L = d * 0.75; // 每条锯齿线的长度 = 距离的 3/4

  // 摇摆的夹角：105° 为中心、15° 为幅度，来回循环（90° ~ 120°）
  var angle = radians(105 + 15 * sin(millis() / 200));

  // 面朝右：两条线分别在水平的上下两侧张开 angle/2
  drawZigzagLine(hx, hy, -angle / 2, L); // 上侧那条
  drawZigzagLine(hx, hy, angle / 2, L);  // 下侧那条

  // 红色感叹号：画在两条线中间（正右方向）大约一半的位置
  fill(220, 30, 30);
  textAlign(CENTER, CENTER);
  textSize(26);
  text("!", hx + L * 0.5, hy);
  textAlign(LEFT, TOP);
}

// 发现橱窗蛋糕不见了：厨师（站在玻璃后）头右上角冒一个红色感叹号，
// 上下轻轻跳动，持续 2 秒（时长由 NOTICE_TIME 控制，状态由 updateBaker 推进）
function drawBakerAlert() {
  if (baker.state !== "noticing" || baker.stateTimer === 0) {
    return; // 还在往橱窗走 / 时间已到，都不画
  }
  var bob = sin(millis() / 90) * 2.5;
  var ax = DISP_CX + 15;              // 头部右上角外侧
  var ay = displayWindow.y + 10 + bob;

  fill(220, 30, 30);
  textAlign(CENTER, CENTER);
  textSize(26);
  text("!", ax, ay);
  textAlign(LEFT, TOP);
}

// 画一条锯齿线：从 (x0, y0) 出发，朝 ang 方向延伸 len 长度，
// 中间分成 8 小段，每段交替向垂直方向偏移，形成锯齿形状
function drawZigzagLine(x0, y0, ang, len) {
  var segs = 8;              // 小段数量
  var segLen = len / segs;   // 每段的长度
  var perp = ang + HALF_PI;  // 垂直方向（用来做锯齿的左右偏移）
  var amp = 5;               // 锯齿偏移幅度（像素）

  noFill();
  stroke(220, 30, 30);
  strokeWeight(3);
  beginShape();
  vertex(x0, y0);
  for (var i = 1; i <= segs; i++) {
    // 奇数段向上偏、偶数段向下偏，形成锯齿
    var off = (i % 2 === 0 ? 1 : -1) * amp;
    vertex(x0 + cos(ang) * segLen * i + cos(perp) * off,
           y0 + sin(ang) * segLen * i + sin(perp) * off);
  }
  endShape();
  noStroke();
}

// 小偷绘制（原有逻辑 + 木箱里探出的头 + 翻进 / 翻出木箱的空翻）
function drawThief() {
  // 正在翻进 / 翻出木箱：蓄力 -> 空翻 -> 落地三段各画各的
  if (crateFlip.phase !== "none") {
    drawCrateFlip();
    return;
  }

  // 躲在木箱里：头探出箱口张望，两只手扒着箱沿；身体留在箱子后面被木箱挡住
  if (thief.hidingInCrate) {
    drawThiefInCrate(0);
    return;
  }

  // 在房子里：图标完全消失（原有机制）
  if (thief.inHouse) {
    return;
  }

  // 在面包店里偷蛋糕：人不在街上，改画成橱窗玻璃里的剪影（见 drawThiefInGlass）
  if (thief.inBakery) {
    return;
  }

  // 圆形躲藏点（原来那个木桶）里：只露一小截
  // 草丛不属于这一支 —— 草丛里要画全身，下半身交给后画的 drawBush 盖住
  if (thief.hiding && !thief.inBush) {
    fill(60, 60, 70);
    circle(thief.x, thief.y - 4, 12);
    return;
  }

  // 正常状态：全身
  var bend = planePickBend();
  var R = thiefStick(bend);

  // 移动目标点标记
  if (thief.moving) {
    noFill();
    stroke(255, 255, 255, 120);
    strokeWeight(2);
    circle(thief.targetX, thief.targetY, 14);
    noStroke();
  }
}

// ---------------- 火柴人 ----------------
// 所有人物都按同一个模子画：头（圆）+ 梯形上半身 + 两条胳膊 + 两条腿。
// 头和梯形用黑色线条勾边；胳膊和腿是黑色线段。
//   o.x, o.y      身子中心（和以前的矩形身体同一个锚点，判定、站位都不用动）
//   o.shY / o.hipY / o.footY   肩线 / 腰线 / 脚底的 y（不传就按 o.y 算）
//   o.headD       头的直径        o.topW / o.waistW   上半宽 / 下半宽（梯形上窄下宽）
//   o.bodyCol / o.headCol        身子 / 头的填色
//   o.st          walkState() 的返回值：朝向（正面 / 背面 / 侧面）+ 转身进度
//   o.phase / o.amp   走路相位（弧度）和摆动幅度 0~1；0 = 站着不动
//   o.legs / o.arms   false = 不画腿 / 胳膊（在窗户里，下半身被窗台挡住）
//   o.headDX      头相对身子横着挪多少
//   o.lean / o.reach / o.bend   上半身以腰为轴转过去的角度；o.reach = 近端那只手要够到的点（按 o.bend 伸过去）
//   o.armCol / o.armW / o.handR   近端那只胳膊的颜色、线宽、手上的圆点（不传 = 黑色线段，没有圆点）
//   朝向分三种（见 walkState）：
//     正面 / 背面：竖着走（屏幕上往下走 = 正面朝玩家，往上走 = 背面）。两条腿轮流抬起来迈步，
//                  两条胳膊小幅前后摆：迈左腿时右臂朝前，迈右腿时左臂朝前。
//     侧面：横着走。身子变窄，两条腿一前一后摆开，朝玩家这侧的胳膊在身子前面摆，
//          背向玩家那侧的胳膊画在身子后面（浅灰），只露出晃出身体轮廓的那一点和手。
//   朝向一变，肢体从旧姿势滑到新姿势（整个人横着压扁一下），这就是"转身"。
//   返回 { headX, headY, shL, shR, hipY, view, face, side, lean }：头心、左右肩膀、腰线，
//   朝向、侧面朝哪边（1 右 / -1 左）、此刻有多少是侧面（0~1）、上半身转了多少（给眼罩用）
var STICK_LINE = [34, 30, 36];     // "黑"色线条（腿、胳膊、勾边）
var STICK_FAR_ARM = [112, 108, 118];   // 侧面时背向玩家那条胳膊：隔着身子，露出部分画成浅灰
var STICK_EDGE_W = 1.6;            // 头和梯形的勾边线宽
var STICK_LIMB_W = 2.6;            // 腿的线宽
var STICK_ARM_W = 2.3;             // 胳膊比腿细一点
var STICK_FOOT_LEN = 4.5;          // 侧面：脚（朝前的一小横）
var STICK_FRONT_SWING = 0.2;       // 正面 / 背面：胳膊前后摆的幅度（弧度）
var STICK_FRONT_LIFT = 6;          // 正面 / 背面：迈出去的腿抬起多少像素
var STICK_SIDE_SWING = 0.5;        // 侧面：腿前后摆开的角度（弧度）
var STICK_SIDE_ARM = 0.5;          // 侧面：胳膊前后摆的角度（弧度）
var STICK_TURN_FRAMES = 7;         // 转身过渡用几帧
var STICK_TURN_SQUASH = 0.5;       // 转身到一半时横着压扁多少（侧面翻面时最明显）

// ---- 跑步姿势（小偷平时移动 + 厨师追老鼠）----
// 胳膊不参与摆臂：屈肘、收在身侧，只在起跑 / 停步时从自然下垂过渡过去。
// 腿按时间交替（1 秒换两回，即每 0.5 秒一次），不跟位移走；速度不变，所以步幅更大、带一点腾空。
// 站立（amp=0）时所有量和走路一样，所以站着的姿势不会变。
var RUN_ELBOW_DEG   = 75;     // 屈肘时大臂与小臂的夹角（以肘为顶点的内角）
var RUN_UPPER_TILT  = 0.20;   // 上臂相对竖直方向往外倾一点（弧度）
var RUN_ARM_FRAC    = 0.2;    // 跑步时手臂起点：躯干从肩到腰往下 1/5 处（站立时仍从肩下 2px 起）
var RUN_STEP_MS     = 500;    // 左右腿交替一次的时间（1 秒两回，完整一个来回 1 秒）
var RUN_HIP_GAP     = 6;      // 侧面跑步：两腿在腰部的间距，避免顶部连成一个点
var RUN_FRONT_GAP   = 3.5;    // 正面 / 背面：两腿靠近中线的半间距（站立 / 走路 / 跑步统一，站姿和跑姿一样收拢）
var RUN_FRONT_FAR   = 0.62;   // 正面 / 背面：远侧腿的视觉长度（近大远小，近的满长、远的缩短）
var RUN_FRONT_ARM_K = 0.30;   // 正面 / 背面：大臂收进身侧后，只露出的一小截小臂长度（占臂长）
var RUN_SIDE_SWING  = 1.18;   // 侧面：腿前后摆的角度（走路 0.5）
var RUN_SIDE_REACH  = 1.35;   // 侧面：脚尖往前伸多少倍（步幅加大）
var RUN_SIDE_LIFT   = 9.5;    // 侧面：前腿抬膝高度（走路 2.2）
var RUN_FRONT_LIFT  = 15;     // 正面 / 背面：抬腿高度（走路 6）
var RUN_FRONT_REACH = 1.0;    // 正面 / 背面：抬腿时往身子中间收多少（加大步幅）
var RUN_HOP         = 3.2;    // 腾空感：一次迈步中身体轻轻抬起的像素
var RUN_KNEE_TUCK   = 0.4;    // 前腿抬起时脚往回收多少（轻巧的小跳，不是扫地腿）
var RUN_BACK_LIFT   = 5;      // 迈步到最开时后脚离地高度（小跳：双脚同时腾空）
var RUN_BACK_TUCK   = 0.7;    // 后脚离地时往腰下收多少
function stickLine(w, col) {
  var c = col || STICK_LINE;
  stroke(c[0], c[1], c[2]);
  strokeWeight(w);
  strokeCap(ROUND);
}
function lerpPt(a, b, t) {
  return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
}
// 一条胳膊：肩膀 s 出发，按角度 ang 摆（ux = +1 表示角度为正时朝 +x），分上臂 / 前臂两段，前臂摆得更多
function stickArm(s, ux, ang, len) {
  var e = [s[0] + ux * Math.sin(ang) * len * 0.5, s[1] + Math.cos(ang) * len * 0.5];
  var a2 = ang * 1.5;
  return { s: [s[0], s[1]], e: e, h: [e[0] + ux * Math.sin(a2) * len * 0.5, e[1] + Math.cos(a2) * len * 0.5] };
}
// 跑步的胳膊：屈肘蜷缩、紧贴身侧，不随腿摆动。
// ux = 这一侧朝身外 / 身前的方向；amp 只负责站定（自然垂下）到跑起来（收手）的过渡。
function stickRunArm(s, ux, len, amp) {
  var a0 = -0.06 * ux;                                   // 站定时胳膊自然垂着，略微向外
  var e0 = [s[0] + ux * Math.sin(a0) * len * 0.5, s[1] + Math.cos(a0) * len * 0.5];
  var h0 = [e0[0] + ux * Math.sin(a0) * len * 0.5, e0[1] + Math.cos(a0) * len * 0.5];
  // 跑起来：上臂从肩膀往腰侧伸出；前臂朝跑动方向折回（ux 方向），肘部内角正好 RUN_ELBOW_DEG
  var upperLen = len * 0.42, foreLen = len * 0.42;
  var u = [ux * Math.sin(RUN_UPPER_TILT), Math.cos(RUN_UPPER_TILT)];
  var phi = ux * (RUN_ELBOW_DEG * PI / 180 - RUN_UPPER_TILT);
  var v = [Math.sin(phi), -Math.cos(phi)];                // 肘 -> 手，朝跑动方向折
  var e1 = [s[0] + u[0] * upperLen, s[1] + u[1] * upperLen];
  var h1 = [e1[0] + v[0] * foreLen, e1[1] + v[1] * foreLen];
  return { s: [s[0], s[1]],
           e: lerpPt(e0, e1, amp),
           h: lerpPt(h0, h1, amp) };
}
// 正面 / 背面跑步的胳膊：大臂往身侧收、被梯形挡住（缩成一点），只留下一小截小臂。
// amp=0 时和站立时的自然垂臂完全一样；amp 越大，大臂越短、小臂越短，跑起来只剩两条短线。
function stickFrontRunArm(s, side, len, amp) {
  var stand = stickArm(s, side, -0.06, len);
  var e1 = [s[0], s[1]];                                     // 大臂收到肩膀那一点（画出来长度为 0，被身子挡住）
  var h1 = [s[0] - side * 6, s[1] + len * RUN_FRONT_ARM_K];    // 露在外面的小臂：探出身侧、往下斜一小截
  return { s: [s[0], s[1]],
           e: lerpPt(stand.e, e1, amp),
           h: lerpPt(stand.h, h1, amp) };
}
// 跑步相位按时间走：1 秒换两回前后腿，和走了多少像素无关（这样降频不会拖慢移动速度）。
function runPhase() {
  return millis() / RUN_STEP_MS * Math.PI;
}
// 某一种朝向下的姿势。g 里是几何参数（x / shY / hipY / footY / headD / topW / waistW / armLen / phase / amp）
// g.run = true 时用跑步姿势（按时间大步轻跳、屈肘不动、两腿腰部错开），否则是原来的走路姿势
function stickPose(g, view, face) {
  var run = !!g.run;
  var phase = run ? runPhase() : g.phase;                // 跑步按时间，走路仍按走过的路程
  var amp = g.amp, s = Math.sin(phase);
  var legLen = g.footY - g.hipY, armLen = g.armLen;
  // 正面站立：胳膊别超过躯干下沿（原来臂长 = 躯干 + 6，手会垂到腰下面）。
  // 只在正面、摆幅为 0 时缩到躯干以内；一跑起来随 amp 平滑恢复原长，侧面 / 背面不受影响。
  var standArmLen = (g.hipY - g.shY) - 2;
  var armLenFront = view === 'front' ? armLen + (standArmLen - armLen) * (1 - amp) : armLen;
  // 跑步时一次迈步轻轻腾空一次；走路时两腿并拢最高、迈开最低
  var bob = run ? -RUN_HOP * amp * Math.abs(s)
                : -0.6 * amp * (1 + Math.cos(2 * phase));
  var P = { view: view, face: face, legs: [], feet: [], body: [], armL: null, armR: null, far: null };
  // 跑步时手臂从躯干往下 1/5 处起；amp=0 时退回原来的肩下 2px，站立姿势不变
  var armShY = g.shY + 2 + (run ? ((g.hipY - g.shY) * RUN_ARM_FRAC - 2) * amp : 0) + bob;
  if (view === 'side') {
    var f = face, hw = g.waistW * 0.62, tw = g.topW * 0.6;     // 侧面身子窄
    var swingK = run ? RUN_SIDE_SWING : STICK_SIDE_SWING;
      var liftK = run ? RUN_SIDE_LIFT : 2.2;
      for (var i = 0; i < 2; i++) {
        var sg = i === 0 ? 1 : -1;                              // 左腿 / 右腿
        var a = f * swingK * amp * s * sg;                      // 左腿在前时右腿在后
        // 跑步：腿摆到最前面时抬膝最高（sin 相位，和迈步同步）；走路：往前甩的那一刻抬一下（cos 相位）
        var lift = amp * liftK * Math.max(0, (run ? s : Math.cos(phase)) * sg);
        var backLift = run ? amp * RUN_BACK_LIFT * Math.max(0, -s * sg) : 0;
        // 跑步时两条腿的腰点左右分开一点，不到连成一个尖角；站立（amp=0）时仍然并拢
        var hx = g.x + (run ? sg * RUN_HIP_GAP * amp * 0.5 : 0), hy = g.hipY + bob;
        var fx = hx + Math.sin(a) * legLen * (run ? RUN_SIDE_REACH : 1), fy = g.footY - lift - backLift;
        if (run && lift > 0) fx -= f * lift * RUN_KNEE_TUCK;    // 抬膝时脚略回收，像轻轻跳过一步
        if (backLift > 0) fx += f * backLift * RUN_BACK_TUCK;    // 后脚同时离地、收到腰下
        P.legs.push([hx, hy, fx, fy]);
        P.feet.push([fx, fy, fx + f * STICK_FOOT_LEN, fy]);
      }
    P.body = [[g.x - tw, g.shY + bob], [g.x + tw, g.shY + bob], [g.x + hw, g.hipY + bob], [g.x - hw, g.hipY + bob]];
    P.head = [g.x + f * 1, g.shY - g.headD / 2 + 1 + g.headDY, g.headD / 2, g.headD / 2];
    var sh = [g.x + f * 1, armShY];
    if (run) {
      P.armL = stickRunArm(sh, f, armLen, amp);               // 两条胳膊固定收在身侧，不随腿摆
      P.armR = stickRunArm(sh, f, armLen, amp);
    } else {
      P.armL = stickArm(sh, f, -f * STICK_SIDE_ARM * amp * s, armLen);   // 左腿在前时右臂在前
      P.armR = stickArm(sh, f, f * STICK_SIDE_ARM * amp * s, armLen);
    }
    P.far = f > 0 ? 'L' : 'R';        // 面朝右时右臂在玩家这侧，左臂在身后；面朝左反之
  } else {
    for (var j = 0; j < 2; j++) {
      var sg2 = j === 0 ? 1 : -1;                              // 屏幕左边 / 右边那条腿
      var hy0 = g.hipY + bob;
      if (run) {
        // 正面跑步是朝（或背）着观众跑：腿几乎贴在一起做前后迈，不往左右摆。
        // 靠视觉长短表现远近 —— 近的那条满长，远的那条缩短，每半个周期换一次。
        var hx0 = g.x - sg2 * RUN_FRONT_GAP;
        var nearK = Math.sqrt(Math.abs(s)) * (s < 0 ? -1 : 1) * sg2;   // +1 = 这条腿在前面（近），-1 = 后面（远）
        var sc = 1 - amp * (1 - RUN_FRONT_FAR) * (1 - nearK) / 2;
        P.legs.push([hx0, hy0, hx0, hy0 + legLen * sc]);
      } else {
        var inward = sg2;                                     // 朝身子中间的方向
        var liftF = amp * STICK_FRONT_LIFT * Math.max(0, s * sg2);
        var hx0 = g.x - inward * RUN_FRONT_GAP;   // 站立 / 普通走路也和正面跑步一样收拢
        P.legs.push([hx0, hy0, hx0 + inward * liftF * 0.35, g.footY - liftF]);
      }
      P.feet.push(null);                                     // 正面没有脚这一横
    }
    P.body = [[g.x - g.topW, g.shY + bob], [g.x + g.topW, g.shY + bob], [g.x + g.waistW, g.hipY + bob], [g.x - g.waistW, g.hipY + bob]];
    P.head = [g.x + g.headDX, g.shY - g.headD / 2 + 1 + g.headDY, g.headD / 2, g.headD / 2];
    // 跑步时大臂收进身侧、只露出一条小臂短线；走路时仍按对侧摆臂
    var m = view === 'back' ? -1 : 1;
    var sw = m * amp * STICK_FRONT_SWING * s;
    var shL = [g.x - g.topW + 1, armShY], shR = [g.x + g.topW - 1, armShY];
    if (run) {
      P.armL = stickFrontRunArm(shL, 1, armLenFront, amp);
      P.armR = stickFrontRunArm(shR, -1, armLenFront, amp);
    } else {
      var fwd = sw / STICK_FRONT_SWING * 0.06 * armLenFront;  // 朝前摆时手略抬高（透视上变短）
      P.armL = stickArm(shL, 1, -0.06 - sw, armLenFront);  if (fwd < 0) P.armL.h[1] -= -fwd;
      P.armR = stickArm(shR, -1, -0.06 + sw, armLenFront); if (fwd > 0) P.armR.h[1] -= fwd;
    }
    P.frontArms = ['L', 'R'];
  }
  return P;
}
function mixArm(a, b, t) {
  return { s: lerpPt(a.s, b.s, t), e: lerpPt(a.e, b.e, t), h: lerpPt(a.h, b.h, t) };
}
// 旧姿势 A -> 新姿势 B 的过渡（t = 0 还在 A，t = 1 到了 B）
function stickMix(A, B, t, cx, cy) {
  var P = { legs: [], feet: [], body: [], head: [0, 0, 0, 0], armL: mixArm(A.armL, B.armL, t), armR: mixArm(A.armR, B.armR, t), behind: null, front: [] };
  for (var i = 0; i < 2; i++) {
    var a = A.legs[i], b = B.legs[i];
    P.legs.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t, a[3] + (b[3] - a[3]) * t]);
    var fa = A.feet[i], fb = B.feet[i];
    if (fa && fb) P.feet.push([fa[0] + (fb[0] - fa[0]) * t, fa[1] + (fb[1] - fa[1]) * t, fa[2] + (fb[2] - fa[2]) * t, fa[3] + (fb[3] - fa[3]) * t]);
    else if (fb) P.feet.push([fb[0], fb[1], fb[0] + (fb[2] - fb[0]) * t, fb[1]]);   // 从正面转过来：脚随着转过来慢慢长出来
  }
  for (var k = 0; k < 4; k++) P.body.push(lerpPt(A.body[k], B.body[k], t));
  P.head = [A.head[0] + (B.head[0] - A.head[0]) * t, A.head[1] + (B.head[1] - A.head[1]) * t,
            A.head[2] + (B.head[2] - A.head[2]) * t, A.head[3] + (B.head[3] - A.head[3]) * t];
  var aSide = A.view === 'side', bSide = B.view === 'side';
  var arm;
  if (bSide) {
    // 新姿势是侧面：背向玩家那条胳膊从身子后面慢慢露出来（前半段还藏在身子里）
    arm = P['arm' + B.far];
    if (t >= 0.5) {
      var k2 = (t - 0.5) * 2;
      P.behind = { s: lerpPt([cx, cy + 2], arm.s, k2), e: lerpPt([cx, cy + 6], arm.e, k2), h: lerpPt([cx, cy + 10], arm.h, k2) };
    }
    P.front = [B.far === 'L' ? 'R' : 'L'];
  } else if (aSide && t < 0.5) {
    // 旧姿势是侧面：背向玩家那条胳膊在转身前半段还在身后，后半段转到身前
    var fa2 = P['arm' + A.far];
    P.behind = { s: fa2.s.slice(), e: fa2.e.slice(), h: fa2.h.slice() };
    P.front = [A.far === 'L' ? 'R' : 'L'];
  } else {
    P.front = ['L', 'R'];
  }
  return P;
}
function drawStickFigure(o) {
  var x = o.x, y = o.y;
  var shY = o.shY !== undefined ? o.shY : y - 10;
  var hipY = o.hipY !== undefined ? o.hipY : y + 6;
  var footY = o.footY !== undefined ? o.footY : y + 18;
  var armLen = o.armLen !== undefined ? o.armLen : Math.abs(shY - hipY) + 6;
  var st = o.st || null;
  var view = st ? st.view : 'front', face = st ? st.face : 1, t = st ? st.turn : 1;
  var g = { x: x, shY: shY, hipY: hipY, footY: footY, headD: o.headD, topW: o.topW, waistW: o.waistW, armLen: armLen,
            phase: o.phase || 0, amp: o.amp !== undefined ? o.amp : 0, headDX: o.headDX || 0, headDY: o.headDY || 0,
            run: !!o.run };
  var A = stickPose(g, st ? st.from : view, st ? st.fromFace : face), B = stickPose(g, view, face);
  var P = stickMix(A, B, t, x, hipY);

  // ---- 转身：整个人横着压扁一下（侧面翻面时压得最扁），像真的转过去了 ----
  var sq = 1 - (A.view === 'side' && B.view === 'side' ? STICK_TURN_SQUASH : 0.15) * Math.sin(Math.PI * t);
  if (sq < 0.999) {
    var sqf = function (p) { return [x + (p[0] - x) * sq, p[1]]; };
    for (var i = 0; i < P.legs.length; i++) {
      P.legs[i] = sqf(P.legs[i].slice(0, 2)).concat(sqf(P.legs[i].slice(2)));
      if (P.feet[i]) P.feet[i] = sqf(P.feet[i].slice(0, 2)).concat(sqf(P.feet[i].slice(2)));
    }
    for (var k = 0; k < 4; k++) P.body[k] = sqf(P.body[k]);
    P.head[0] = sqf([P.head[0], P.head[1]])[0]; P.head[2] *= Math.sqrt(sq);
    P.armL = { s: sqf(P.armL.s), e: sqf(P.armL.e), h: sqf(P.armL.h) };
    P.armR = { s: sqf(P.armR.s), e: sqf(P.armR.e), h: sqf(P.armR.h) };
    if (P.behind) P.behind = { s: sqf(P.behind.s), e: sqf(P.behind.e), h: sqf(P.behind.h) };
  }

  // ---- 上半身以腰为轴转过去（弯腰捡东西）：腿不动，梯形、头、两条胳膊的肩膀都跟着转 ----
  var lean = o.lean || 0;
  if (lean) {
    var cl = Math.cos(lean), sl = Math.sin(lean);
    var rot = function (p) { var dx = p[0] - x, dy = p[1] - hipY; return [x + dx * cl - dy * sl, hipY + dx * sl + dy * cl]; };
    for (var k2 = 0; k2 < 4; k2++) P.body[k2] = rot(P.body[k2]);
    var hc = rot([P.head[0], P.head[1]]); P.head[0] = hc[0]; P.head[1] = hc[1];
    [P.armL, P.armR, P.behind].forEach(function (ar) { if (ar) { ar.s = rot(ar.s); ar.e = rot(ar.e); ar.h = rot(ar.h); } });
  }
  // 近端那只手按弯腰程度伸向目标点（越弯越够得着）
  var near = P.front[P.front.length - 1];
  var nearArm = P['arm' + near];
  if (o.reach && o.bend > 0) {
    var h = lerpPt(nearArm.s, o.reach, o.bend), dxh = h[0] - nearArm.s[0], dyh = h[1] - nearArm.s[1];
    var L = Math.sqrt(dxh * dxh + dyh * dyh) || 1;
    nearArm.e = [nearArm.s[0] + dxh * 0.5 + dyh / L * 2.5, nearArm.s[1] + dyh * 0.5 - dxh / L * 2.5];
    nearArm.h = h;
  }
  // 两只手各捧在一个点上（小男孩捧着派）：上臂从肩膀向外向下走，肘部朝外撇，前臂折回来到手上的点
  if (o.hands) {
    var hl = o.hands[0], hr = o.hands[1];
    P.armL.e = [hl[0] - 2.5, hl[1] + 6]; P.armL.h = [hl[0], hl[1]];
    P.armR.e = [hr[0] + 2.5, hr[1] + 6]; P.armR.h = [hr[0], hr[1]];
  }

  // ---- 腿（+ 侧面的脚）----
  if (o.legs !== false) {
    stickLine(STICK_LIMB_W);
    for (var l = 0; l < 2; l++) { line(P.legs[l][0], P.legs[l][1], P.legs[l][2], P.legs[l][3]); }
    for (var f = 0; f < 2; f++) { var ft = P.feet[f]; if (ft) line(ft[0], ft[1], ft[2], ft[3]); }
    noStroke();
  }
  var drawArm = function (ar, col, w) {
    stickLine(w, col);
    // 长度为 0 的那一段不画（正面跑步时大臂收进身侧被挡住，只剩小臂一条短线）
    var d1 = Math.sqrt((ar.e[0] - ar.s[0]) * (ar.e[0] - ar.s[0]) + (ar.e[1] - ar.s[1]) * (ar.e[1] - ar.s[1]));
    var d2 = Math.sqrt((ar.h[0] - ar.e[0]) * (ar.h[0] - ar.e[0]) + (ar.h[1] - ar.e[1]) * (ar.h[1] - ar.e[1]));
    if (d1 > 0.4) line(ar.s[0], ar.s[1], ar.e[0], ar.e[1]);
    if (d2 > 0.4) line(ar.e[0], ar.e[1], ar.h[0], ar.h[1]);
    noStroke();
  };
  // ---- 背向玩家那条胳膊：画在身子后面，浅灰 ----
  if (o.arms !== false && P.behind) drawArm(P.behind, STICK_FAR_ARM, STICK_ARM_W);
  // ---- 梯形上半身（黑色勾边）----
  fill(o.bodyCol[0], o.bodyCol[1], o.bodyCol[2]);
  stroke(STICK_LINE[0], STICK_LINE[1], STICK_LINE[2]);
  strokeWeight(STICK_EDGE_W);
  strokeJoin(ROUND);
  quad(P.body[0][0], P.body[0][1], P.body[1][0], P.body[1][1], P.body[2][0], P.body[2][1], P.body[3][0], P.body[3][1]);
  noStroke();
  // ---- 头（黑色勾边）----
  fill(o.headCol[0], o.headCol[1], o.headCol[2]);
  stroke(STICK_LINE[0], STICK_LINE[1], STICK_LINE[2]);
  strokeWeight(STICK_EDGE_W);
  ellipse(P.head[0], P.head[1], P.head[2] * 2, P.head[3] * 2);
  noStroke();
  // ---- 身前的胳膊：侧面只有朝玩家这侧的一条；正面 / 背面两条都有 ----
  if (o.arms !== false) {
    for (var q = 0; q < P.front.length; q++) {
      var id = P.front[q], ar = P['arm' + id];
      if ((id === near && o.reach && o.armCol) || (o.hands && o.armCol)) {
        drawArm(ar, o.armCol, o.armW || STICK_ARM_W);
        if (o.handDot !== false) {   // handDot = false：手上的圆点不在这儿画（小男孩的手要压在派之上，在 drawGivePie 里画）
          fill(o.armCol[0], o.armCol[1], o.armCol[2]);
          circle(ar.h[0], ar.h[1], (o.handR || 3.5) * 2);
          noStroke();
        }
      } else {
        drawArm(ar, null, STICK_ARM_W);
      }
    }
  }
  var sideAmt = (A.view === 'side' ? 1 - t : 0) + (B.view === 'side' ? t : 0);
  return { headX: P.head[0], headY: P.head[1], headRX: P.head[2], shL: P.armL.s, shR: P.armR.s, hipY: hipY,
           view: view, face: face, side: sideAmt, lean: lean };
}

// 走路相位：按人走过的路程算（x+y），两条腿按它交替摆
function walkPhase(x, y) {
  return (x + y) * 0.28;
}

// 每个人物的行走状态（按 key 区分）：摆动幅度 + 朝向 + 转身进度。
//   每帧调用一次，传人物此刻的位置：
//     · 位置动了 -> 摆动幅度升到 1；停下来了慢慢落回 0（腿并直站好）
//     · 竖着走（y 变得多）：往下走 = 正面朝玩家，往上走 = 背面
//     · 横着走（x 变得多）：侧面，脸朝走的方向
//     · want：强制朝向（比如弯腰捡东西时侧对着纸飞机）；wantIdle：站着不动时的朝向
//     · 朝向变了 -> 记下旧朝向，turn 从 0 走到 1（STICK_TURN_FRAMES 帧），绘制时在两个姿势间过渡
var WALK_AMPS = {};
function walkState(key, x, y, want, wantIdle) {
  var a = WALK_AMPS[key];
  if (!a) { a = WALK_AMPS[key] = { x: x, y: y, amp: 0, view: 'front', face: 1, from: 'front', fromFace: 1, turn: 1 }; }
  var dx = x - a.x, dy = y - a.y;
  var moving = Math.abs(dx) > 0.01 || Math.abs(dy) > 0.01;
  a.amp = constrain(a.amp + (moving ? 0.25 : -0.12), 0, 1);
  var view = a.view, face = a.face;
  if (moving) {
    if (Math.abs(dy) > Math.abs(dx)) { view = dy > 0 ? 'front' : 'back'; }
    else { view = 'side'; face = dx > 0 ? 1 : -1; }
  } else if (wantIdle) {
    if (wantIdle.view) view = wantIdle.view;
    if (wantIdle.face) face = wantIdle.face;
  }
  if (want) {
    if (want.view) view = want.view;
    if (want.face) face = want.face;
  }
  if (view !== a.view || (view === 'side' && face !== a.face)) {
    a.from = a.view; a.fromFace = a.face; a.view = view; a.face = face; a.turn = 0;
  }
  a.turn = Math.min(1, a.turn + 1 / STICK_TURN_FRAMES);
  a.x = x; a.y = y;
  return a;
}
// 兼容旧名字：只要摆动幅度
function walkAmp(key, x, y) {
  return walkState(key, x, y).amp;
}

// 小偷：火柴人（黑勾边的头 + 深色梯形上半身 + 黑色胳膊和腿）+ 黑眼罩。
// bend = 弯腰程度 0~1：腿不动，梯形 + 头以腰线为轴朝纸飞机那边转过去，近端那条手臂伸向纸飞机
// opt（可选，空翻时用）：st 直接指定朝向、phase / amp 指定腿和胳膊的姿势、lean 上半身前倾
// 尺寸：头 22、上宽 8、下宽 12、躯干 21、腿 14（原来 18 / 10 / 7 / 16 / 12）。脚底固定在 thief.y + 18，
// 往上长：肩 y-17、腰 y+4、头心 y-27、头顶 y-38（原来 y-29）。碰撞 / 走位都按基准点算，不受影响
var THIEF_HEAD_D = 22, THIEF_TOP_W = 8, THIEF_WAIST_W = 12;
var THIEF_TORSO = 21, THIEF_LEG = 14;
var THIEF_BODY = [50, 50, 65], THIEF_SKIN = [230, 190, 150], THIEF_MASK = [30, 30, 40];
var THIEF_MASK_W = 22, THIEF_MASK_H = 6;      // 眼罩：横跨整个头
function thiefGeom(y) {                      // 小偷的肩 / 腰 / 脚：脚底固定在 y + 18
  var footY = y + 18, hipY = footY - THIEF_LEG;
  return { shY: hipY - THIEF_TORSO, hipY: hipY, footY: footY };
}
function thiefStick(bend, opt) {
  opt = opt || {};
  var x = thief.x, y = thief.y;
  var bendNow = bend !== undefined ? bend : planePickBend();
  var picking = planePick.state === 'pick';
  var st = opt.st || walkState('thief', x, y, picking ? { view: 'side', face: -planePick.dir } : null);
  var o = Object.assign({ x: x, y: y, headD: THIEF_HEAD_D, topW: THIEF_TOP_W, waistW: THIEF_WAIST_W, bodyCol: THIEF_BODY, headCol: THIEF_SKIN,
            st: st, phase: opt.phase !== undefined ? opt.phase : walkPhase(x, y),
            amp: opt.amp !== undefined ? opt.amp : st.amp,
            run: opt.phase === undefined && bendNow === 0 }, thiefGeom(y));   // 小偷平时是轻快跑步；空翻 / 弯腰捡东西时保留原来的姿势
  // 正在取派（pieLift）：原本垂下的胳膊不画，只留 drawPieLift 里那两条向上伸的，
  // 否则小偷会有四只手
  if (pieLift.phase === "lifting") {
    o.arms = false;
  }
  if (bendNow > 0) {
    o.lean = -planePick.dir * PLANE_PICK_BEND * bendNow;     // dir = 站在飞机哪一侧（1 右 / -1 左），朝另一侧弯
    o.reach = planePickTarget();
    o.bend = bendNow;
    o.armCol = [226, 182, 140]; o.armW = 4;                    // 肤色的手臂 + 手
  } else if (opt.lean !== undefined) {
    o.lean = opt.lean;
  }
  var R = drawStickFigure(o);
  drawThiefMask(R);     // 眼罩：跟着头一起转
  return R;
}

// 小偷的黑眼罩：眼睛那一行一条横着的深色带子，跟着头的位置和倾斜角走
function drawThiefMask(R) {
  push();
  translate(R.headX, R.headY);
  rotate(R.lean);
  fill(THIEF_MASK[0], THIEF_MASK[1], THIEF_MASK[2]);
  rect(-THIEF_MASK_W / 2, -2, THIEF_MASK_W, THIEF_MASK_H);
  pop();
  noStroke();
}

// 此刻小偷要不要画在木箱后面那一层（箱子正面挡住他）：
//   躲在箱里 -> 后面；翻的过程中人在箱子那一侧（箱子右沿以左）-> 后面；
//   翻进去之前的蓄力（人站在箱子右侧落脚点）、翻出来落到落脚点之后 -> 前面，和平时一样
function thiefBehindCrateNow() {
  if (thief.hidingInCrate) {
    return true;
  }
  if (crateFlip.phase === "none") {
    return false;
  }
  var t = (millis() - crateFlip.startAt) / 1000;
  if (crateFlip.phase === "in" && t < CRATE_FLIP_DUCK_T) {
    return false;
  }
  return thief.x < crate.x + crate.w - 2;
}

// 躲在木箱里：露出来的头和站着的小偷是同一个（肤色圆头 + 黑勾边 + 黑眼罩），头探出箱口、
// 两只手扒着箱沿，还会左右轻轻张望。人整体画在木箱后面，肩膀以下被箱子正面挡住。
// sink = 整个人往下缩了多少（0 = 正常探头；翻出来之前缩头、翻进来之后探头时用）
function drawThiefInCrate(sink) {
  var peek = CRATE_PEEK_W * sin(millis() / 650);          // 张望：头左右晃
  var st = walkState('thief', thief.x, thief.y, { view: 'front', face: 1 });   // 正脸朝着玩家
  var R = drawStickFigure(Object.assign({ x: crateCX, y: crate.y + CRATE_HEAD_DY + sink, headD: THIEF_HEAD_D, topW: THIEF_TOP_W,
                            waistW: THIEF_WAIST_W, bodyCol: THIEF_BODY, headCol: THIEF_SKIN,
                            st: st, phase: 0, amp: 0, headDX: peek, arms: false }, thiefGeom(crate.y + CRATE_HEAD_DY + sink)));
  drawThiefMask(R);
  // 两只手扒着箱沿（胳膊在箱子后面看不见，只露出手）
  if (sink <= 0.01) {
    stroke(STICK_LINE[0], STICK_LINE[1], STICK_LINE[2]);
    strokeWeight(1);
    fill(THIEF_SKIN[0], THIEF_SKIN[1], THIEF_SKIN[2]);
    circle(crateCX - 11 + peek * 0.4, crate.y - 2, 8);
    circle(crateCX + 11 + peek * 0.4, crate.y - 2, 8);
    noStroke();
  }
}

// 蓄力 / 落地：以脚底为支点把人横着拉宽、竖着压扁（蹲一下），其余还是正常的小偷
function drawStickSquash(sx, sy) {
  push();
  translate(thief.x, thief.y + 18);
  scale(sx, sy);
  translate(-thief.x, -(thief.y + 18));
  var R = thiefStick(0);
  pop();
}

// 翻进 / 翻出木箱的三段（位置由 updateCrateFlip 每帧算好）：
//   蓄力：翻进去 = 在落脚点蹲一下；翻出来 = 在箱里缩头（头沉到箱口以下）
//   空中：腿前后分开、上半身前倾，整个人绕着身子中心顺着翻的方向转一整圈（起跳落地那一下慢、中间快）
//   落地：翻进去 = 头从箱口下面升上来；翻出来 = 落在落脚点蹲一下起身
function drawCrateFlip() {
  var t = (millis() - crateFlip.startAt) / 1000;
  var leapT0 = CRATE_FLIP_DUCK_T, leapT1 = leapT0 + CRATE_FLIP_LEAP_T;
  var f = crateFlip.dir, isIn = crateFlip.phase === "in";
  if (t < leapT0) {
    var u = constrain(t / leapT0, 0, 1);
    if (isIn) {
      drawStickSquash(1 + 0.10 * u, 1 - 0.16 * u);
    } else {
      drawThiefInCrate(CRATE_HEAD_SINK * u * u);
    }
    return;
  }
  if (t >= leapT1) {
    var v = constrain((t - leapT1) / CRATE_FLIP_LAND_T, 0, 1);
    if (isIn) {
      drawThiefInCrate(CRATE_HEAD_SINK * (1 - v) * (1 - v));
    } else {
      drawStickSquash(1 + 0.10 * (1 - v), 1 - 0.16 * (1 - v));
    }
    return;
  }
  var w = (t - leapT0) / CRATE_FLIP_LEAP_T;
  var e = w * w * (3 - 2 * w);
  walkState('thief', thief.x, thief.y);        // 只为让朝向 / 摆动状态跟上空中位置（落地后接着用）
  var cy = thief.y - 10;                         // 绕身子中心（腰和头之间）转
  push();
  translate(thief.x, cy);
  rotate(f * TWO_PI * e);
  translate(-thief.x, -cy);
  var R = thiefStick(0, { st: { view: 'side', face: f, from: 'side', fromFace: f, turn: 1 },
                         phase: HALF_PI, amp: 1, lean: f * CRATE_FLIP_LEAN });
  pop();
}

// 小偷怀里那块小蛋糕：只有 18px 宽的三层小方块 + 粉色、咖色小点
function drawHeldCake(cx, cy) {
  stroke(150, 112, 80);
  strokeWeight(1);
  fill(255, 253, 248);
  rect(cx - 9, cy + 4, 18, 6, 2);   // 底层
  fill(255, 253, 248);
  rect(cx - 7, cy, 14, 5, 2);       // 中层
  rect(cx - 5, cy - 4, 10, 5, 2);   // 顶层
  noStroke();
  fill(176, 126, 88);
  rect(cx - 5, cy - 4, 10, 2, 1);   // 顶上的咖色糖霜
  fill(240, 150, 178);
  circle(cx, cy + 7, 3);            // 粉色小点
  circle(cx - 3, cy + 1.5, 2);      // 粉色小点
}

// ---------------- 画面最右边的木牌（"溜走"出口） ----------------
// 从头到尾都立在画面最右边：一根细木杆，顶上接一块横长的木牌，杆底贴着地面线。
// 总高和左边面包店的门差不多（70px）。牌面带楔形的木纹，深棕色勾边；
// 上面画一个朝右的米黄色箭头（箭头用深一点的黄色勾边）。
// 作用和原来的黄色箭头一样：拿到蛋糕之后点最右边这一条 -> 小偷往右边跑出画面 = 通关。
// 拿到蛋糕之后牌后面有一圈暖光轻轻呼吸，提示"这里能点了"。
var SIGN_CX = CANVAS_W - EXIT_ZONE_W / 2;       // 木杆 / 木牌的水平中心
var SIGN_TOTAL_H = 70;                          // 从地面到牌顶：和面包店的门（70px）一样高
var SIGN_POST_W = 7;                            // 木杆宽度
var SIGN_POST_H = 42;                           // 地面到牌底：木杆露出来的长度
var SIGN_BOARD_W = 48, SIGN_BOARD_H = 28;       // 木牌宽高（横长）
var SIGN_GROUND_Y = null;                       // 木杆脚下的地面线 y（setup 之后算，见 signGroundY）
var SIGN_WOOD = [176, 122, 74];        // 牌面木色
var SIGN_POST_WOOD = [150, 102, 60];  // 木杆木色（比牌面深一点）
var SIGN_EDGE = [78, 46, 26];          // 深棕色勾边
var SIGN_WEDGE = [124, 76, 42];        // 楔形纹理（深）
var SIGN_WEDGE_LIGHT = [204, 156, 100]; // 楔形纹理（浅）
var SIGN_SEAM = [110, 66, 38];         // 板缝
var SIGN_ARROW = [255, 238, 176];      // 米黄色的箭头
var SIGN_ARROW_EDGE = [224, 170, 66];  // 深一点的黄色（箭头勾边）
var SIGN_CY = null;                   // 木牌中心 y（setup 之后算）

// 木杆脚下那条地面线的 y：地平线是往下弯的弧线（见 groundY），所以按木杆所在的 x 算
function signGroundY() {
  return groundY(SIGN_CX);
}
function initSign() {
  SIGN_GROUND_Y = signGroundY();
  SIGN_CY = SIGN_GROUND_Y - SIGN_POST_H - SIGN_BOARD_H / 2;
}

// 木牌（牌面）的矩形
function signRect() {
  return { x: SIGN_CX - SIGN_BOARD_W / 2, y: SIGN_GROUND_Y - SIGN_POST_H - SIGN_BOARD_H, w: SIGN_BOARD_W, h: SIGN_BOARD_H };
}
// 木杆的矩形：顶头塞在木牌后面（多出 2px 压在牌底下，接缝不漏光），底端正好在地面线上
function signPostRect() {
  return { x: SIGN_CX - SIGN_POST_W / 2, y: SIGN_GROUND_Y - SIGN_POST_H - 2, w: SIGN_POST_W, h: SIGN_POST_H + 2 };
}

// 牌面上的楔形纹理：两块横木板，每块里撒 5 个细长的楔子（一头宽一头尖），位置、长短按固定编号算，不随帧变
//   每个：[x, y, len, w, 朝左尖, 浅色]
var SIGN_WEDGES = null;
function signWedges() {
  if (SIGN_WEDGES) return SIGN_WEDGES;
  var r = signRect(), list = [], plankH = (r.h - 4) / 2;
  for (var k = 0; k < 2; k++) {
    var top = r.y + 2 + k * plankH;
    for (var j = 0; j < 5; j++) {
      var s = 900 + k * 50 + j * 7;
      var len = 7 + grainRand(s) * 7;
      var w = 1.4 + grainRand(s + 1) * 1.4;
      var flip = grainRand(s + 4) < 0.5;             // 尖头朝左
      var room = r.w - 12 - len;                      // 宽的那头能放的范围（尖头那侧要留出自己的长度）
      var x = r.x + 6 + (flip ? len : 0) + grainRand(s + 2) * room;
      var y = top + 4 + grainRand(s + 3) * (plankH - 8);
      list.push([Math.round(x * 10) / 10, Math.round(y * 10) / 10, len, w, flip, grainRand(s + 5) < 0.35]);
    }
  }
  SIGN_WEDGES = list;
  return list;
}

// 朝右的箭头轮廓（局部坐标，原点在箭头中心）
function signArrowPts() {
  return [[-15, -5], [3, -5], [3, -11], [16, 0], [3, 11], [3, 5], [-15, 5]];
}

function drawExitSign() {
  var r = signRect(), p = signPostRect();

  // 拿到蛋糕之后：牌后面一圈暖光（呼吸）
  if (gameState === "play" && cake.stolen && !escape.active) {
    var pulse = 0.5 + 0.5 * sin(millis() / 380);          // 0~1 来回呼吸
    noStroke();
    for (var g = 3; g >= 1; g--) {                        // 三层一圈套一圈，由里向外越来越淡 = 柔和的光晕
      fill(255, 205, 100, (46 - g * 11) * (0.6 + 0.4 * pulse));
      rect(r.x - g * 6, r.y - g * 6, r.w + g * 12, r.h + g * 12, 6 + g * 5);
    }
  }

  // ---- 白色勾边：木杆（描边 2px）和木牌（描边 3px）各一圈白边，都画在本体外侧 ----
  // 木杆只勾三边：底端贴着地面线的那一头是平头，白边不会戳到地面线下面去
  whiteEdgePath([[p.x, SIGN_GROUND_Y], [p.x, p.y], [p.x + p.w, p.y], [p.x + p.w, SIGN_GROUND_Y]], 2, false);
  whiteEdgeRect(r.x, r.y, r.w, r.h, 4, 3);

  // ---- 木杆（先画，牌压在杆的顶头上）----
  fill(SIGN_POST_WOOD[0], SIGN_POST_WOOD[1], SIGN_POST_WOOD[2]);
  stroke(SIGN_EDGE[0], SIGN_EDGE[1], SIGN_EDGE[2]);
  strokeWeight(2);
  rect(p.x, p.y, p.w, p.h, 2);
  // 杆身上一道浅色木纹
  noStroke();
  fill(SIGN_WEDGE_LIGHT[0], SIGN_WEDGE_LIGHT[1], SIGN_WEDGE_LIGHT[2], 120);
  rect(p.x + 2, p.y + 6, 1.4, p.h - 14, 1);

  // ---- 木牌 ----
  fill(SIGN_WOOD[0], SIGN_WOOD[1], SIGN_WOOD[2]);
  stroke(SIGN_EDGE[0], SIGN_EDGE[1], SIGN_EDGE[2]);
  strokeWeight(3);
  strokeJoin(ROUND);
  rect(r.x, r.y, r.w, r.h, 4);

  // 楔形木纹（裁在牌面里）+ 板缝
  var ctx = (typeof drawingContext !== "undefined" && drawingContext) ? drawingContext : null;
  if (ctx && typeof ctx.clip === "function" && typeof ctx.lineTo === "function") {
    push();
    ctx.beginPath();
    traceRoundRect(ctx, r.x + 2, r.y + 2, r.w - 4, r.h - 4, 3);
    ctx.clip();
    noStroke();
    var list = signWedges();
    for (var i = 0; i < list.length; i++) {
      var g = list[i];
      var tipX = g[4] ? g[0] - g[2] : g[0] + g[2];
      var c = g[5] ? SIGN_WEDGE_LIGHT : SIGN_WEDGE;
      fill(c[0], c[1], c[2]);
      triangle(g[0], g[1] - g[3] / 2, g[0], g[1] + g[3] / 2, tipX, g[1]);
    }
    var seamH = (r.h - 4) / 2;
    stroke(SIGN_SEAM[0], SIGN_SEAM[1], SIGN_SEAM[2], 170);
    strokeWeight(1);
    line(r.x + 2, r.y + 2 + seamH, r.x + r.w - 2, r.y + 2 + seamH);
    pop();
    // 勾边再描一遍（木纹和板缝压在了内侧的半个描边上）
    noFill();
    stroke(SIGN_EDGE[0], SIGN_EDGE[1], SIGN_EDGE[2]);
    strokeWeight(3);
    strokeJoin(ROUND);
    rect(r.x, r.y, r.w, r.h, 4);
  }

  // 米黄色的箭头（深黄色的边）
  var pts = signArrowPts();
  push();
  translate(SIGN_CX, SIGN_CY);
  fill(SIGN_ARROW[0], SIGN_ARROW[1], SIGN_ARROW[2]);
  stroke(SIGN_ARROW_EDGE[0], SIGN_ARROW_EDGE[1], SIGN_ARROW_EDGE[2]);
  strokeWeight(2);
  strokeJoin(ROUND);
  beginShape();
  for (var k = 0; k < pts.length; k++) vertex(pts[k][0], pts[k][1]);
  endShape(CLOSE);
  pop();
  noStroke();
}

// 左上角的三个收集图标：派、老鼠、纸飞机
// 每个图标画在白色描边的深色半透明圆里；未拾取 = 灰色，拾取后 = 原色亮起
// 复用结算画面的 drawTrophyPie / drawTrophyRat / drawTrophyPlane 图案（通过 trophyGray 控制灰度）
var COLLECT_ICON_R = 20;       // 圆背景半径（直径 40）
var COLLECT_ICON_GAP = 50;     // 图标间距
var COLLECT_ICON_X0 = 30;      // 第一个图标中心 x
var COLLECT_ICON_Y0 = 30;      // 中心 y
function drawCollectIcons() {
  var icons = [
    { got: collectedPie,  draw: drawTrophyPie },
    { got: collectedRat,  draw: drawTrophyRat },
    { got: planeTaken,    draw: drawTrophyPlane }
  ];
  for (var i = 0; i < 3; i++) {
    var cx = COLLECT_ICON_X0 + i * COLLECT_ICON_GAP;
    var cy = COLLECT_ICON_Y0;
    // 白色描边的深色半透明圆背景（白色勾边）
    noStroke();
    fill(30, 22, 16, 170);
    circle(cx, cy, COLLECT_ICON_R * 2);
    noFill();
    stroke(255);
    strokeWeight(2);
    circle(cx, cy, COLLECT_ICON_R * 2);
    noStroke();
    // 图标内容：未拾取 = 灰色（trophyGray=1），拾取后 = 原色（trophyGray=0）
    push();
    translate(cx, cy);
    scale(0.85);
    trophyGray = icons[i].got ? 0 : 1;
    icons[i].draw();
    pop();
  }
  trophyGray = 0;
  noStroke();
}

// 底部点击反馈文字（新增）：所有点击都会给出一句提示
function drawFeedback() {
  if (feedbackText === "" || millis() >= feedbackUntil) {
    return;
  }
  // 半透明深色底条，保证文字在地面颜色上也看得清
  fill(40, 30, 20, 180);
  rect(CANVAS_W / 2 - 170, 550, 340, 26, 6);
  fill(255, 240, 200);
  textAlign(CENTER, CENTER);
  textSize(14);
  text(feedbackText, CANVAS_W / 2, 563);
  textAlign(LEFT, TOP);
}

// ---------------- 失败界面（原有逻辑保留） ----------------

function drawCaughtScreen() {
  background(120, 30, 30);

  fill(255);
  textAlign(CENTER, CENTER);
  textSize(52);
  text("被抓住了！", CANVAS_W / 2, 240);

  fill(255, 220, 220);
  textSize(22);
  text("小偷被厨师发现了...", CANVAS_W / 2, 310);

  var alpha = 150 + sin(millis() / 300) * 100;
  fill(255, 255, 255, alpha);
  textSize(20);
  text("点击画布任意位置重试", CANVAS_W / 2, 390);
}

// ---------------- 通关界面（新） ----------------
// 小偷抱着三层蛋糕跑出画面右边 -> 画面定格 + 压暗，中央弹一个方框：
// 上面一行 "You've done it!"，下面画一块白色的三层蛋糕（粉色 + 咖色裱花）。

function drawWinScreen() {
  // 弹出动画：0.24 秒里从 88% 放大到 100%，压暗也跟着一起亮起来
  var p = constrain((millis() - winShownAt) / 240, 0, 1);
  var e = 1 - (1 - p) * (1 - p);        // easeOut
  var k = 0.88 + 0.12 * e;

  // 压暗整个场景（让方框跳出来）
  noStroke();
  fill(25, 18, 12, 155 * e);
  rect(0, 0, CANVAS_W, CANVAS_H);

  var bw = WIN_BOX_W;
  var bh = WIN_BOX_H;
  var bx = (CANVAS_W - bw) / 2;
  var by = (CANVAS_H - bh) / 2 - 8;

  // 以方框中心为原点缩放（弹出）
  push();
  translate(CANVAS_W / 2, by + bh / 2);
  scale(k);
  translate(-CANVAS_W / 2, -(by + bh / 2));

  // 投影
  fill(0, 0, 0, 70);
  rect(bx + 8, by + 10, bw, bh, 20);

  // 方框本体：奶油色底 + 咖色木框 + 里面一圈浅描边
  fill(252, 243, 228);
  stroke(150, 108, 74);
  strokeWeight(5);
  rect(bx, by, bw, bh, 20);
  noFill();
  stroke(214, 180, 148);
  strokeWeight(2);
  rect(bx + 11, by + 11, bw - 22, bh - 22, 14);
  noStroke();

  // 标题
  fill(96, 64, 40);
  textAlign(CENTER, CENTER);
  textSize(42);
  text("You've done it!", CANVAS_W / 2, by + 60);

  // 蛋糕
  drawWinCake(CANVAS_W / 2, by + 118);

  // 蛋糕下面一排三个小图案：派、红色纸飞机、老鼠（都勾边），从左到右一个比一个暗
  drawWinTrophies(CANVAS_W / 2, by + 264);

  // 底部提示（呼吸闪烁）
  var a = 150 + sin(millis() / 300) * 80;
  fill(140, 116, 96, a);
  textSize(16);
  text("点击任意位置再玩一次", CANVAS_W / 2, by + bh - 30);

  pop();                 // 结束弹出缩放的坐标系
  textAlign(LEFT, TOP);
}

// 通关方框里的那块蛋糕：白色三层，顶层咖色糖霜 + 粉色花朵，每层粉色糖珠
function drawWinCake(cx, topY) {
  var w1 = 170, h1 = 38;   // 底层
  var w2 = 128, h2 = 34;   // 中层
  var w3 = 90,  h3 = 30;   // 顶层
  var y3 = topY;           // 顶层顶
  var y2 = y3 + h3;        // 中层顶
  var y1 = y2 + h2;        // 底层顶

  // 盘子（先画，压在蛋糕下面）
  fill(255, 252, 243);
  stroke(170, 130, 98);
  strokeWeight(2);
  ellipse(cx, y1 + h1 + 6, w1 + 32, 16);
  noStroke();
  // 盘子蕾丝边：沿盘面上沿一排小圆（以 cx 对称）
  fill(245, 235, 215);
  for (var i = -7; i <= 7; i++) {
    circle(cx + i * 12, y1 + h1 + 3, 6);
  }

  // 三层（从下往上摞，每层自己带裱花）
  drawCakeTier(cx, y1, w1, h1);
  drawCakeTier(cx, y2, w2, h2);
  drawCakeTier(cx, y3, w3, h3);

  // 层间裱花圆点（底层顶沿 + 中层顶沿，以 cx 对称）
  fill(243, 156, 182);
  for (var i1 = -6; i1 <= 6; i1++) { circle(cx + i1 * 12, y1 + 2, 5); }
  for (var i2 = -4; i2 <= 4; i2++) { circle(cx + i2 * 12, y2 + 2, 5); }

  // 顶层一朵对称的粉色五瓣花 + 花心
  var fy = y3 - 8;
  fill(243, 156, 182);
  for (var p = 0; p < 5; p++) {
    var a = p * TWO_PI / 5 - HALF_PI;
    circle(cx + cos(a) * 7, fy + sin(a) * 7, 9);
  }
  fill(250, 202, 216);
  circle(cx, fy, 7);
  fill(255, 240, 180);            // 花心
  circle(cx, fy, 3);
}

// ---------------- 通关方框里的三个小图案 ----------------
// 蛋糕下面并排三个战利品：派、红色纸飞机、老鼠。
// 一开始三个都覆盖一层灰色，通关方框弹出后每隔 1 秒从左到右逐个恢复原色
// （画的时候所有颜色都过一遍 sfill / sstroke，按当前灰度往灰上混）。
var WIN_TROPHY_GAP = 76;                 // 相邻两个的间距
var WIN_TROPHY_REVEAL_DELAY = 1000;       // 每个图案之间隔多久开始恢复（毫秒）
var WIN_TROPHY_REVEAL_TIME = 450;         // 从灰到原色的过渡时长（毫秒）
var trophyGray = 0;                       // 当前正在画的那个图案的灰度（0 = 原色，1 = 全灰）
function grayBlend(c) {
  var g = (c[0] + c[1] + c[2]) / 3;       // 亮度（用来当灰色）
  return [
    c[0] * (1 - trophyGray) + g * trophyGray,
    c[1] * (1 - trophyGray) + g * trophyGray,
    c[2] * (1 - trophyGray) + g * trophyGray
  ];
}
function sfill(c) {
  var g = grayBlend(c);
  fill(g[0], g[1], g[2]);
}
function sstroke(c) {
  var g = grayBlend(c);
  stroke(g[0], g[1], g[2]);
}

function drawWinTrophies(cx, cy) {
  var elapsed = millis() - winShownAt;
  for (var i = 0; i < 3; i++) {
    // 第 i 个在 (i+1)*WIN_TROPHY_REVEAL_DELAY 时开始恢复原色
    var revealStart = (i + 1) * WIN_TROPHY_REVEAL_DELAY;
    trophyGray = constrain(1 - (elapsed - revealStart) / WIN_TROPHY_REVEAL_TIME, 0, 1);
    push();
    translate(cx + (i - 1) * WIN_TROPHY_GAP, cy);
    if (i === 0) drawTrophyPie();
    else if (i === 1) drawTrophyPlane();
    else drawTrophyRat();
    pop();
  }
  trophyGray = 0;
  noStroke();
}

// 派：侧面剪影 —— 蓬松弧形顶（浅黄）+ 梯形糕体（深黄）+ 稀疏巧克力碎，整体更深黄勾边
//（通关画面和左上角收集图标共用；通过 sfill/sstroke 走灰度混合）
function drawTrophyPie() {
  scale(1.2);             // 放大一点和另外两个齐整
  var lightY = PIE_LIGHT_Y, darkY = PIE_DARK_Y, edge = PIE_EDGE_Y, choc = PIE_CHOC;
  // 1) 蓬松弧形顶（浅黄）：12 顶点多边形，三个鼓包
  sfill(lightY);
  sstroke(edge);
  strokeWeight(1.5);
  beginShape();
  vertex(-13, -1);     // 底左
  vertex(-12, -3);
  vertex(-10, -5);
  vertex(-8,  -8);     // 鼓包 1
  vertex(-5,  -5.5);   // 谷
  vertex(-2,  -9);     // 鼓包 2（最高）
  vertex(1,   -6);     // 谷
  vertex(5,   -8.5);   // 鼓包 3
  vertex(8,   -5);
  vertex(10,  -4);
  vertex(12,  -3);
  vertex(13,  -1);     // 底右
  endShape(CLOSE);
  // 2) 梯形糕体（深黄）
  sfill(darkY);
  sstroke(edge);
  strokeWeight(1.5);
  quad(-13, -1, 13, -1, 15, 8, -15, 8);
  noStroke();
  // 3) 稀疏巧克力碎
  sfill(choc);
  ellipse(-5, -4, 3, 2.2);
  ellipse(1, -6.5, 3, 2.2);
  ellipse(6, -4, 3, 2.2);
  noStroke();
}

// 红色纸飞机：和天上飞的那架同一个形状，深红勾边，中间一道折痕
function drawTrophyPlane() {
  rotate(-0.22);          // 机头微微上扬
  scale(1.25);
  sfill(PLANE_FILL);
  sstroke(PLANE_EDGE);
  strokeWeight(1.5);
  strokeJoin(ROUND);
  beginShape();
  vertex(15, 0);
  vertex(-11, 8);
  vertex(-4, 1);
  vertex(-11, -6);
  endShape(CLOSE);
  sstroke(PLANE_FOLD);
  strokeWeight(1);
  line(15, 0, -4, 1);
  noStroke();
}

// 老鼠：身体 + 头 + 耳朵 + 鼻子 + 眼睛 + 尾巴 + 两条腿，深灰色勾边
function drawTrophyRat() {
  var body = [125, 120, 128], head = [138, 132, 142], ear = [170, 135, 140], nose = [232, 150, 160],
      eye = [30, 30, 40], edge = [52, 46, 58];
  // 尾巴
  sstroke([150, 118, 118]);
  strokeWeight(1.6);
  line(-9, 1, -20, 1);
  line(-20, 1, -26, -5);
  noStroke();
  // 身体
  sstroke(edge);
  strokeWeight(1.5);
  sfill(body);
  ellipse(0, 0, 20, 12);
  noStroke();
  // 耳朵（在头后面）+ 头
  sstroke(edge);
  strokeWeight(1.5);
  sfill(ear);
  circle(7, -6, 6);
  sfill(head);
  circle(9, -1, 11);
  noStroke();
  // 鼻子、眼睛
  sfill(nose);
  circle(15, 0, 2.6);
  sfill(eye);
  circle(11, -2.5, 2.2);
  // 两条腿
  sstroke(edge);
  strokeWeight(1.3);
  line(-5, 5, -5, 9);
  line(4, 5, 4, 9);
  noStroke();
}

// 单层蛋糕：白色奶油 + 咖色糖霜（上沿一排小圆，下缘呈波浪）+ 粉色糖珠
function drawCakeTier(cx, topY, w, h) {
  fill(255, 253, 248);
  stroke(170, 130, 98);
  strokeWeight(2);
  rect(cx - w / 2, topY, w, h, 7);
  noStroke();

  // 咖色糖霜：沿上沿排一排小圆，以 cx 为中心对称（连成波浪边）
  fill(176, 126, 88);
  var nFrost = Math.floor((w / 2 - 7) / 12);   // 每侧多少个（留 7px 边距）
  for (var i = -nFrost; i <= nFrost; i++) {
    circle(cx + i * 12, topY + 6, 13);
  }
  // 粉色糖珠：中间一排，以 cx 为中心对称
  fill(240, 150, 178);
  var nBead = Math.floor((w / 2 - 9) / 18);
  for (var i2 = -nBead; i2 <= nBead; i2++) {
    circle(cx + i2 * 18, topY + h * 0.66, 9);
  }
}
