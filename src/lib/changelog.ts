/**
 * @license
 * SPDX-License-Identifier: AGPL-3.0
 *
 * 版本历史（面向用户的更新记录，非技术性）。
 * 对外展示用，语言贴近使用者而非开发者。
 */
import { APP_VERSION } from './app-version';
export { APP_VERSION };

export interface ChangelogEntry {
  version: string;
  date: string;
  zh: string[];
  en: string[];
}

/** 新版本记录在前。 */
export const CHANGELOG: ChangelogEntry[] = [
  {
    version: '0.55.1',
    date: '2026-12',
    zh: [
      '[优化] AI 问答更稳定：服务繁忙时自动重试，长时间无响应会自动中断并给出提示',
      '[优化] AI 出题质量自检：自动过滤选项重复、答案与解析矛盾的题目，出题更可靠',
    ],
    en: [
      '[Improved] More reliable AI answers: automatically retries when the service is busy, and stops stalled responses with a clear message',
      '[Improved] AI quiz quality checks: automatically filters out questions with duplicate options or answers contradicting their explanations',
    ],
  },
  {
    version: '0.55.0',
    date: '2026-12',
    zh: [
      '[新增] 数学新增「三角函数」实验：拖动锐角与斜边，观察 sin、cos、tan、cot 的取值与单位圆几何意义',
      '[优化] 界面细节与触控体验微调，整体更稳定顺手',
    ],
    en: [
      '[Added] New trigonometry lab in math: drag the acute angle and hypotenuse to see sin, cos, tan, cot values and their unit-circle meaning',
      '[Improved] Refined interface details and touch interactions for a smoother, steadier experience',
    ],
  },
  {
    version: '0.54.0',
    date: '2026-11',
    zh: [
      '[新增] 划词调用 AI：在实验结论或使用说明中选中文字，即可让 AI 解释这句或换个说法',
      '[优化] AI 思考过程与划词工具条展示更统一顺畅，探究与预测回答更贴合教学节奏',
      '[修复] 修复中文输入法按 Enter 误提交、多轮追问被截断、草稿丢失与停止响应异常',
    ],
    en: [
      '[Added] Ask AI about selected text: highlight text in a lab’s conclusion or guide and have AI explain or rephrase it',
      '[Improved] More consistent AI reasoning and selection-toolbar visuals, with explore and predict answers that better match the learning flow',
      '[Fixed] Fixed accidental Enter submissions with CJK input, truncated follow-up chats, lost drafts, and errors when stopping a response',
    ],
  },
  {
    version: '0.53.0',
    date: '2026-11',
    zh: [
      '[新增] 新增腾讯混元模型，长思考展示更完整',
      '[优化] AI 思考过程、用量明细与长对话阅读体验更连贯',
    ],
    en: [
      '[Added] Added Tencent Hunyuan model with a more complete long-thinking view',
      '[Improved] AI reasoning, usage details, and long-conversation reading are more coherent',
    ],
  },
  {
    version: '0.52.0',
    date: '2026-11',
    zh: [
      '[新增] AI 历史与错题支持筛选并导出',
      '[新增] 化学式练习页新增「考考你」入口，可按当前分类让 AI 出题',
      '[优化] AI 模型思考参数识别与面板阅读体验更稳定',
    ],
    en: [
      '[Added] AI history and wrong-answer records can be filtered and exported',
      '[Added] A “Quiz” entry on the chemical formulas practice page generates AI questions for the current category',
      '[Improved] AI model thinking-parameter detection and panel reading are more stable',
    ],
  },
  {
    version: '0.51.0',
    date: '2026-11',
    zh: [
      '[新增] AI 实验助手可理解实验子模式与当前任务',
      '[修复] 修正中和反应、欧姆定律、二次方程与灯泡读数等科学严谨性问题',
      '[优化] 欧姆定律三幕布局与页面间距更紧凑清晰',
    ],
    en: [
      '[Added] The AI lab assistant understands lab submodes and the current task',
      '[Fixed] Corrected science issues in neutralization, Ohm’s law, quadratic equations, and bulb readouts',
      '[Improved] The Ohm’s law three-act layout and page spacing are more compact and clear',
    ],
  },
  {
    version: '0.50.10',
    date: '2026-11',
    zh: [
      '[修复] 修复中文输入法确认候选词时按 Enter 误提交的问题',
      '[优化] 统一速查弹窗关闭按钮样式与触控尺寸',
    ],
    en: [
      '[Fixed] Fixed accidental submissions when pressing Enter to confirm CJK IME candidates',
      '[Improved] Unified the quick lookup close button styling and touch target',
    ],
  },
  {
    version: '0.50.9',
    date: '2026-11',
    zh: [
      '[优化] 优化整体使用体验与运行表现',
      '[优化] 完善若干细节，稳定性进一步提升',
    ],
    en: [
      '[Improved] Overall experience and runtime performance refined',
      '[Improved] Several details polished for greater stability',
    ],
  },
  {
    version: '0.50.8',
    date: '2026-11',
    zh: [
      '[优化] 优化离线教学包状态展示：下载时显示进度，完成后统一在更新记录中查看',
      '[优化] 修复部分界面样式构建提示，显示效果更稳定',
      '[优化] 若干界面细节优化，整体更一致',
    ],
    en: [
      '[Improved] Refined offline teaching pack status: progress while downloading, completion shown in the changelog',
      '[Improved] Fixed some interface style build warnings for more stable rendering',
      '[Improved] Several interface details refined for a more consistent experience',
    ],
  },
  {
    version: '0.50.7',
    date: '2026-11',
    zh: [
      '[优化] 移动端实验界面布局与操作体验进一步优化',
      '[优化] 修复部分窄屏场景下的显示与交互问题',
      '[优化] 若干界面细节优化，整体更稳定',
    ],
    en: [
      '[Improved] Mobile lab layouts and controls are more comfortable to use',
      '[Improved] Fixed some display and interaction issues on narrow screens',
      '[Improved] Several interface details refined for overall stability',
    ],
  },
  {
    version: '0.50.6',
    date: '2026-11',
    zh: [
      '[新增] 实验结论页新增「考考你 / 下一实验」快捷入口',
      '[优化] 移动端实验室导航与工具区更紧凑，点击操作更舒适',
      '[修复] 修复多层浮层同时打开时快捷键可能误关闭底层页面的问题',
      '[优化] 关键状态提示、作图引导与电流表默认位置更清晰，整体更稳定',
    ],
    en: [
      '[Added] Quick “Quiz / Next lab” actions on lab conclusion screens',
      '[Improved] More compact mobile lab navigation and controls with more comfortable tap areas',
      '[Fixed] Fixed shortcut handling that could close underlying panels when multiple overlays were open',
      '[Improved] Clearer critical-state hints, construction guidance and ammeter placement for overall stability',
    ],
  },
  {
    version: '0.50.5',
    date: '2026-11',
    zh: [
      '[新增] 新增速查入口，实验、公式与元素随手可查',
      '[优化] 实验中的预测提示与对照反馈更清晰，操作更顺手',
      '[优化] 更新记录与更多作品浮层更统一，最新内容更容易找到',
      '[优化] 若干搜索、复制与移动端交互细节优化，整体更稳定',
    ],
    en: [
      '[Added] A quick lookup entry for labs, formulas and elements',
      '[Improved] Clearer prediction hints and comparison feedback inside labs',
      '[Improved] More consistent changelog and more-works popovers, with the latest updates easier to find',
      '[Improved] Several search, copy and mobile interaction details refined for overall stability',
    ],
  },
  {
    version: '0.50.4',
    date: '2026-11',
    zh: [
      '[优化] AI 助教朗读体验进一步优化，播放与切换更顺畅',
      '[优化] 历史回答的朗读状态更准确，切换页面时更自然',
      '[修复] 修复连续切换朗读时可能出现的声音错位或重复播放',
      '[优化] 朗读内容更聚焦，减少结尾多余内容的干扰',
    ],
    en: [
      '[Improved] Smoother AI assistant reading with better playback and switching',
      '[Improved] More accurate reading state for history answers and cleaner page transitions',
      '[Fixed] Fixed possible audio mismatch or repeated playback when switching readings quickly',
      '[Improved] Cleaner spoken content with less unwanted trailing text',
    ],
  },
  {
    version: '0.50.3',
    date: '2026-11',
    zh: [
      '[优化] 小屏实验页面更紧凑，画布与操作区显示更协调',
      '[优化] 移动端常用入口更简洁，操作更容易找到',
      '[优化] 底部留白与弹出面板体验进一步优化，整体更接近原生应用',
      '[优化] 若干触控、滚动与主题细节优化，整体更稳定',
    ],
    en: [
      '[Improved] More compact small-screen lab pages with a more balanced canvas and control layout',
      '[Improved] Simplified mobile actions that are easier to find',
      '[Improved] Bottom spacing and pop-up panels refined for a more native app feel',
      '[Improved] Several touch, scrolling and theme details refined for overall stability',
    ],
  },
  {
    version: '0.50.2',
    date: '2026-11',
    zh: [
      '[优化] 移动端实验界面更紧凑，操作更顺手',
      '[优化] 新手引导与欢迎页衔接更顺畅',
      '[优化] 更新提示与版本信息展示更一致，状态更清楚',
      '[优化] 若干实验与交互细节优化，整体更稳定',
    ],
    en: [
      '[Improved] A more compact mobile lab experience with smoother controls',
      '[Improved] Smoother handoff between the first-visit guide and welcome dialog',
      '[Improved] Clearer and more consistent update and version status',
      '[Improved] Several lab and interaction details refined for overall stability',
    ],
  },
  {
    version: '0.50.1',
    date: '2026-11',
    zh: [
      '[优化] AI 助教体验优化：回答与设置流程更顺畅',
      '[优化] 设置面板与用量信息展示优化，查看和调整更方便',
      '[优化] 若干界面细节与显示问题修复，整体更稳定',
      '[优化] 其他常规维护与体验优化',
    ],
    en: [
      '[Improved] AI assistant experience: smoother answers and setup flow',
      '[Improved] Settings and usage information are clearer and easier to adjust',
      '[Improved] Several UI details and display issues fixed for overall stability',
      '[Improved] Routine maintenance and experience polish',
    ],
  },
  {
    version: '0.50.0',
    date: '2026-11',
    zh: [
      '[新增] 首次访问新手引导：四步聚光灯带你认识学科与实验选择、预测-探索-结论、AI 助教与工具栏、更多作品，可跳过或随时重看',
      '[优化] AI 助教按探究阶段启发：探索阶段只给线索、不提前泄露本页目标结论，页面预置问题也已去剧透',
      '[优化] AI 公式与复制体验：分式统一按 LaTeX 规范输出，兼容裸分式写法，复制内容中的公式与上下标更可读',
      '[优化] 物理内容校对：浮力与深度关系、公式速查易错点、每日科学文案按教材口径统一',
    ],
    en: [
      '[New] First-visit onboarding: a four-step spotlight tour covering subject/lab selection, Predict–Explore–Conclude, the AI assistant and toolbar, and More by Ricky; skippable and replayable',
      '[Improved] Stage-aware AI hints: exploration gets clues without spoiling the target conclusion, and preset page questions are de-spoiled',
      '[Improved] Better AI formula and copy output: fractions use LaTeX notation consistently, bare fraction syntax is supported, and copied formulas/subscripts stay readable',
      '[Improved] Physics content review: buoyancy/depth wording, formula-sheet pitfalls and Daily Science copy aligned with textbook conventions',
    ],
  },
  {
    version: '0.49.0',
    date: '2026-11',
    zh: [
      '[新增] 新增 Beta 实验预览开关：全等、相似、割圆术、尺规四个进阶几何实验可在学科页一键展开，支持深链直达与状态持久记忆',
      '[新增] AI 助手回答支持一键复制，自动把公式与上下标转成可读文本',
      '[优化] AI 分科回答贴合初中课标规范（化合价/初中符号边界），思考过程更精炼；化学式在问答中支持行内 LaTeX 显示',
      '[优化] 实验画布工具条与移动端参数区更紧凑，窄屏下读数与按钮不再挤占画布',
    ],
    en: [
      '[New] Beta lab preview: the four advanced geometry labs (congruence, similarity, circle-cutting for π, construction) expand from the subject page, with deep-link access and persisted state',
      '[New] Copy any AI answer in one click — formulas and subscripts are converted into readable text',
      '[Improved] AI answers follow middle-school curriculum conventions (valence/charge and grade-appropriate symbols), with more concise reasoning; chemical formulas support inline LaTeX rendering',
      '[Improved] Canvas toolbars and mobile parameter panels are more compact, so readouts and buttons no longer crowd the canvas',
    ],
  },
  {
    version: '0.48.0',
    date: '2026-11',
    zh: [
      '[优化] 架构底座升级与几何实验内核灰度：几何实验迁入共享画布与灰度框架，默认不改变现有学科页展示',
      '[新增] 几何实验的画布内演示控制栏：可分步推演、连播与步进切换，随时「我来试试」接管',
      '[优化] 二次函数支持一般式与顶点式无损切换，新增基准抛物线对照与对称点配对；一次函数加入斜率阶梯，反比例函数加入 |k| 面积探针',
      '[优化] 新实验接入移动端底部参数抽屉与尺规触屏准星，窄屏读数表更紧凑',
    ],
    en: [
      '[Improved] Architecture base upgrade and geometry-lab kernel soft launch: geometry labs move onto the shared canvas and soft-launch framework without changing the existing subject-page exposure',
      '[New] An in-canvas demo bar for the geometry labs: step through, switch between auto and step modes, and take over at any time',
      '[Improved] Quadratic functions switch losslessly between general and vertex form, with a base-parabola reference and symmetry pairs; linear functions gain a slope staircase and inverse functions an |k| area probe',
      '[Improved] The new labs use the mobile parameter drawer and a touch crosshair for construction, with a tighter narrow-screen readout',
    ],
  },
  {
    version: '0.47.9',
    date: '2026-11',
    zh: [
      '[优化] 更新体验优化：升级过程更平稳，不再影响已保存的本地内容',
      '[修复] 修复了更新时偶发卡顿、重复加载等已知问题',
    ],
    en: [
      '[Improved] Smoother updates: upgrading is more reliable and no longer affects saved local content',
      '[Fixed] Fixed occasional stalls, repeated reloads and other known issues during updates',
    ],
  },
  {
    version: '0.47.8',
    date: '2026-11',
    zh: [
      '[优化] 首屏主包拆分为按需加载，打开与更新更快；补充站点安全响应头',
      '[优化] AI 助手面板支持拖拽/缩放（桌面与触摸），双击复位；移动端底部抽屉可下滑关闭',
    ],
    en: [
      '[Improved] The first-load bundle is split for on-demand loading, so opening and updating are faster; added security response headers',
      '[Improved] The AI panel can be dragged and resized on desktop and touch, resets on double-tap, and the mobile sheet closes with a swipe down',
    ],
  },
  {
    version: '0.47.7',
    date: '2026-11',
    zh: [
      '[优化] 常规维护与体验微调',
      '[修复] 修复了一些已知问题，整体更稳定',
    ],
    en: [
      '[Improved] Routine maintenance and experience tweaks',
      '[Fixed] Some minor issues fixed for overall stability',
    ],
  },
  {
    version: '0.47.6',
    date: '2026-11',
    zh: [
      '[优化] 常规维护与体验微调',
      '[修复] 修复了一些已知问题，整体更稳定',
    ],
    en: [
      '[Improved] Routine maintenance and experience tweaks',
      '[Fixed] Some minor issues fixed for overall stability',
    ],
  },
  {
    version: '0.47.5',
    date: '2026-11',
    zh: [
      '[优化] 常规维护与体验微调',
      '[修复] 修复了一些已知问题，整体更稳定',
    ],
    en: [
      '[Improved] Routine maintenance and experience tweaks',
      '[Fixed] Some minor issues fixed for overall stability',
    ],
  },
  {
    version: '0.47.4',
    date: '2026-11',
    zh: [
      '[优化] 常规维护与体验微调',
      '[修复] 修复了一些已知问题，整体更稳定',
    ],
    en: [
      '[Improved] Routine maintenance and experience tweaks',
      '[Fixed] Some minor issues fixed for overall stability',
    ],
  },
  {
    version: '0.47.3',
    date: '2026-11',
    zh: [
      '[新增] 电学工作台支持正交导线与工程网格两种视图，并加入引脚吸附、故障环、电流流向与诊断预设',
      '[优化] 化学式与化合价页会在同一标签页内记住当前模式与所选元素、离子，刷新或返回不再回到默认速查',
    ],
    en: [
      '[New] The circuit workbench now offers orthogonal wiring and an engineering grid, plus pin snap, fault rings, current flow and diagnostic presets',
      '[Improved] The chemical-formula page keeps your mode, element and ion selection within the same tab, so a refresh or back navigation no longer resets it',
    ],
  },
  {
    version: '0.47.2',
    date: '2026-11',
    zh: [
      '[优化] 常规维护与体验微调',
      '[修复] 修复了一些已知问题，整体更稳定',
    ],
    en: [
      '[Improved] Routine maintenance and experience tweaks',
      '[Fixed] Some minor issues fixed for overall stability',
    ],
  },
  {
    version: '0.47.1',
    date: '2026-11',
    zh: [
      '[优化] 常规维护与体验微调',
      '[修复] 修复了一些已知问题，整体更稳定',
    ],
    en: [
      '[Improved] Routine maintenance and experience tweaks',
      '[Fixed] Some minor issues fixed for overall stability',
    ],
  },
  {
    version: '0.47.0',
    date: '2026-11',
    zh: [
      '[新增] 本地数据管理：设置里可查看问答与错题的存储占用，并自选保留上限（30/100/300/500 条），调低时只安全裁剪最旧记录',
      '[优化] 错题集按题目合并显示重复次数与薄弱点占比；化学式里的多余空格自动压紧',
      '[修复] 更新时「清理旧缓存」状态更清楚，首屏主题不再闪黑/闪白',
    ],
    en: [
      '[New] Local data management: see how much space Q&A and mistakes use and choose a retention limit (30/100/300/500); lowering it only trims the oldest records safely',
      '[Improved] The mistake set merges repeated questions with a count and shows weak-topic share; stray spaces inside chemical formulas are collapsed',
      '[Fixed] The "clearing old cache" update state is clearer, and the first paint no longer flashes dark/light',
    ],
  },
  {
    version: '0.46.4',
    date: '2026-10',
    zh: [
      '[优化] 常规维护与体验微调',
      '[修复] 修复了一些已知问题，整体更稳定',
    ],
    en: [
      '[Improved] Routine maintenance and experience tweaks',
      '[Fixed] Some minor issues fixed for overall stability',
    ],
  },
  {
    version: '0.46.3',
    date: '2026-10',
    zh: [
      '[优化] 介绍视频更新：新增化学式与化合价等功能演示，画面与最新版界面同步',
      '[优化] 常规维护与体验微调',
    ],
    en: [
      '[Improved] Intro video refreshed: adds the chemistry formulas and valence demo, with visuals synced to the latest interface',
      '[Improved] Routine maintenance and experience tweaks',
    ],
  },
  {
    version: '0.46.2',
    date: '2026-10',
    zh: [
      '[优化] 常规维护与体验微调',
      '[修复] 修复了一些已知问题，整体更稳定',
    ],
    en: [
      '[Improved] Routine maintenance and experience tweaks',
      '[Fixed] Some minor issues fixed for overall stability',
    ],
  },
  {
    version: '0.46.1',
    date: '2026-10',
    zh: [
      '[优化] 常规维护与体验微调',
      '[修复] 修复了一些已知问题，整体更稳定',
    ],
    en: [
      '[Improved] Routine maintenance and experience tweaks',
      '[Fixed] Some minor issues fixed for overall stability',
    ],
  },
  {
    version: '0.46.0',
    date: '2026-10',
    zh: [
      '[新增] 化学式工具升级：答案、解析与选项里的化学式自动规范排版，元素带名称提示与分类高亮',
      '[新增] 化学式反推更完整：自动规范大小写，显示中文名、相对分子质量与元素质量分数的分步计算',
      '[优化] 化学式朗读更自然、AI 助手更省心：连点会提示稍候，隐私说明写明密钥存放与清除方法',
      '[修复] 首屏更快看到正文，物理图示与实验标注补齐英文',
    ],
    en: [
      '[New] Richer chemistry formulas: formulas in answers, notes and options are typeset properly, with element names on hover and category highlights',
      '[New] A more complete formula solver: automatic casing, Chinese compound names, and step-by-step relative-mass and mass-fraction workings',
      '[Improved] More natural chemistry read-aloud and a calmer AI assistant: a brief wait notice on repeated taps, and clearer key storage and clearing guidance',
      '[Fixed] Page content appears sooner on first load, and physics diagrams and labs now show complete English labels',
    ],
  },
  {
    version: '0.45.1',
    date: '2026-10',
    zh: [
      '[优化] 欢迎页与使用说明的措辞更清楚',
      '[修复] 修正了一些小问题',
    ],
    en: [
      '[Improved] Clearer wording on the welcome screen and in the guide',
      '[Fixed] Some minor issues fixed',
    ],
  },
  {
    version: '0.45.0',
    date: '2026-10',
    zh: [
      '[优化] 有新版本时，进度直接显示在按钮上，不再弹出提示条',
      '[修复] 电学工作台更顺手：拖动、撤销、删除与落点都更贴合直觉',
      '[修复] 导线与闭合开关的读数不再自相矛盾，检查器说明与画面一致',
      '[优化] 周期表里的原子视角切换换成图标，一眼看出是哪一种视角',
    ],
    en: [
      '[Improved] When a new version is available, its progress shows on the button itself instead of a floating notice',
      '[Fixed] The circuit workbench feels surer: dragging, undo, deleting and drop placement follow what you expect',
      '[Fixed] Wires and closed switches no longer report contradictory numbers, and the inspector agrees with the canvas',
      '[Improved] The atom view switch in the periodic table uses icons, so you can tell the two views apart at a glance',
    ],
  },
  {
    version: '0.44.0',
    date: '2026-10',
    zh: [
      '[新增] 化学式与化合价工具：价态速查、十字交叉生成、由式反推与六类练习',
      '[新增] 首页每日科学：每天一位科学家或一条科学史上的今天',
      '[优化] 实验与工具页更清爽：结构化讲解独立成页，列表页只留一行入口',
      '[优化] 数字与公式更好辨认：等宽字体升级，0 与 O、1 与 l 不再混淆；下拉框改为站内样式',
    ],
    en: [
      '[New] Chemical formulas and valence: a valence reference, the cross rule, formula-to-elements solving and six kinds of practice',
      '[New] Daily science on the home page: a scientist or a moment in the history of science for each day',
      '[Improved] Lab and tool pages read cleaner: the long-form explanation now has its own page and the list keeps a single entry link',
      '[Improved] Digits and formulas are easier to tell apart: the monospaced face separates 0 from O and 1 from l, and dropdowns use the site style',
    ],
  },
  {
    version: '0.43.2',
    date: '2026-10',
    zh: ['[优化] 若干入口的指向更准确', '[修复] 修正了一些小问题'],
    en: ['[Improved] A few entry points now lead where expected', '[Fixed] Some minor issues fixed'],
  },
  {
    version: '0.43.1',
    date: '2026-10',
    zh: ['[优化] 若干界面细节优化', '[修复] 修正了一些小问题'],
    en: ['[Improved] A few interface details refined', '[Fixed] Some minor issues fixed'],
  },
  {
    version: '0.43.0',
    date: '2026-10',
    zh: [
      '[新增] 电学工作台适配手机竖屏：底部抽屉切换元件与读数，按钮更好点按',
      '[修复] 公式朗读更准确：根式、分式与化学式按规范中文念法播报，不再念成字母',
      '[修复] 工作台不再残留上次状态：断开电路或换预设后，加热与实时读数回到初始',
      '[优化] 使用说明页按四层重排，全站操作图标统一为一事一图',
    ],
    en: [
      '[New] The circuit workbench now fits phone screens: bottom sheets switch between components and readings, and buttons are easier to tap',
      '[Fixed] Spoken formulas are more accurate: roots, fractions and chemical formulas are read in standard Chinese instead of letter by letter',
      '[Fixed] The workbench no longer keeps the previous state: after opening the circuit or switching presets, heating and live readings reset',
      '[Improved] The guide page is regrouped into four layers, and one icon now stands for one action across the site',
    ],
  },
  {
    version: '0.42.0',
    date: '2026-10',
    zh: [
      '[新增] 电学工作台：自由画布搭电路——元件拖放、旋转与改接，电路图与仿真图一键切换',
      '[新增] 电路读数与元件状态监控：电压电流随画布实时联动，损坏的元件可一键修复（先断开再更换）',
      '[优化] 工作台移入「工具」区、旧链接自动跳转；介绍视频同步更新',
      '[优化] 「清除 AI 配置」说明更明确：只清本机配置与当前进度，问答历史与错题集不受影响',
    ],
    en: [
      '[New] Circuit Workbench: build circuits on a free canvas — drag, rotate and rewire components, and switch between the circuit and simulation views',
      '[New] Live readings and a live component monitor: voltages and currents follow the canvas, and a damaged component can be repaired in one step (switch the circuit off first)',
      '[Improved] The workbench now sits under Tools and older links redirect automatically; the intro film has been refreshed',
      '[Improved] "Clear AI config" now says exactly what it does: it clears the settings saved on this device and the current session, while your Q&A history and mistake list stay untouched',
    ],
  },
  {
    version: '0.41.0',
    date: '2026-10',
    zh: [
      '[新增] 化学实验支持语音朗读，化学式与反应方程式均按规范中文发音播报',
      '[新增] 移动端全新交互面板：支持在观察实验画面的同时便捷调节参数',
      '[优化] 移动端界面布局与若干交互细节微调',
    ],
    en: [
      '[New] Spoken voice support for chemistry experiments, reading formulas and equations naturally',
      '[New] Redesigned mobile control panel: adjust parameters seamlessly while viewing the experiment',
      '[Improved] Mobile layout refinements and minor interaction improvements',
    ],
  },
  {
    version: '0.40.5',
    date: '2026-10',
    zh: [
      '[优化] 新增官方入口：直接打开所选服务商的官网申请密钥',
      '[修复] AI 讲解更准确：读数按页面实际的物理量说明，不再出现与当前实验无关的量',
      '[优化] 常规维护与体验微调',
    ],
    en: [
      '[Improved] An official link that opens your provider\'s site so you can get a key',
      '[Fixed] More accurate AI explanations: readings are described with the quantities the page actually shows, not ones from another experiment',
      '[Improved] Routine maintenance and minor refinements',
    ],
  },
  {
    version: '0.40.4',
    date: '2026-10',
    zh: [
      '[优化] 顶栏 AI 状态更清楚：没配置时不显示，未验证与连不上可以区分',
      '[优化] AI 状态会自动复查，不用再手动点重新验证',
      '[优化] 常规维护与体验微调',
    ],
    en: [
      '[Improved] Clearer AI status in the header: no dot until set up, and "unverified" reads differently from "can\'t connect"',
      '[Improved] AI status now re-checks itself, so you no longer press re-verify manually',
      '[Improved] Routine maintenance and minor refinements',
    ],
  },
  {
    version: '0.40.3',
    date: '2026-10',
    zh: [
      '[优化] 顶栏 AI 状态点显示真实连通性：未验证是空心环、验证中是呼吸，点它就能直接看状态并重新验证，不必先进设置页',
      '[优化] 打开 AI 面板时会自动确认一次连接，配好之后打开就能用，不再出现「已配置但要自己找地方验」的死角',
      '[优化] 思考过程头部改为「正在思考 · 字数」，出字后显示「首字约 N 秒」，不再固定显示 0 秒；思考时灯泡以琥珀色呼吸，结束后转为静态',
    ],
    en: [
      '[Improved] The header AI dot now reflects real connectivity: a hollow ring while unverified, a breathing ring while checking, and clicking it opens the status and re-checks without going to settings',
      '[Improved] Opening the AI panel now confirms the connection once, so a configured assistant is usable straight away instead of waiting to be verified somewhere else',
      '[Improved] The thinking header reads "in progress · N chars" while the model thinks, then "first token in ≈Ns"; a lightbulb breathes in amber during thinking and settles once the answer starts',
    ],
  },
  {
    version: '0.40.2',
    date: '2026-10',
    zh: [
      '[优化] 顶栏 AI 图标会显示当前状态：未配置、待验证、已就绪、连接异常，一眼看出能不能用',
      '[优化] 「问 AI」和「考考你」移到页面标题旁，并带上你此刻的实验读数与所处阶段——每个实验、每一步的位置都一样',
      '[优化] 追问推荐改为带箭头的卡片式引导，「换一批」收进标题行，整块更紧凑',
      '[优化] 介绍视频更新为最新版',
    ],
    en: [
      '[Improved] The header AI icon now shows its state — not configured, unverified, ready, or connection error',
      '[Improved] Ask AI and Quiz moved beside the page title and now take your current readings and stage into account, in the same place on every lab and every stage',
      '[Improved] Follow-up suggestions are card-style links with an arrow, and "more" moved into the header row',
      '[Improved] The intro video has been updated to the latest cut',
    ],
  },
  {
    version: '0.40.1',
    date: '2026-10',
    zh: [
      '[优化] 欧姆定律与串并联电路实验的滑动变阻器可直接拖动滑片调节，电流小点会跟着滑片连续流动、不再跳变',
      '[优化] 电路图更贴合课本：开关标上 S、定值电阻改为白底黑边矩形、变阻器阻值统一写成下标形式',
      '[优化] 学科页的工具与实验改为网格卡片，一屏能看到更多实验，卡片上直接标出教材位置与核心公式',
    ],
    en: [
      '[Improved] The rheostat wiper can be dragged directly in the Ohm\'s Law and series/parallel circuits labs, and the current dots now flow continuously with the wiper instead of jumping',
      '[Improved] Circuit diagrams match the textbook more closely: the switch is labelled S, the fixed resistor is drawn as a white rectangle with a dark outline, and the rheostat value uses subscript notation',
      '[Improved] The subject pages list tools and labs as grid cards, fitting more labs on screen with the textbook position and core formula shown on each card',
    ],
  },
  {
    version: '0.40.0',
    date: '2026-10',
    zh: [
      '[新增] AI 助教语音朗读功能，支持多端一致的自然语音播报与云端连接状态展示',
      '[优化] 全站交互体验与界面细节，统一导航操作与幽灵按钮视觉样式',
      '[优化] 完善组件圆角规范与各学科视觉符号的几何对齐',
    ],
    en: [
      '[New] AI assistant text-to-speech support with natural voice playback and live connection status',
      '[Improved] Overall interaction experience and interface details with unified ghost button styling',
      '[Improved] Refined component border-radius and geometric alignment for subject icons',
    ],
  },
  {
    version: '0.39.0',
    date: '2026-10',
    zh: [
      '[优化] 物理实验器材按课本实物画法重做：滑动变阻器补齐「一上一下」四个接线柱与滑片，滑片右移时能直接看出接入电路的有效线圈变长；电表指针不再越界，超出量程时停在满偏并变色提示，表盘还能点按换档',
      '[优化] 三科题库与判分统一整理：各题选项的长短与正确答案的位置分布更均衡，不再出现「最长的那一项就是答案」或「答案总在同一个位置」；判分标记统一为矢量图标，不再出现字形误判',
      '[修复] AI 助教更稳：思考型模型偶发的「有思考过程、回答却是空白」不再被当成一次成功的回答存进记录，改为明确提示并可直接重试；回答被截断或中途断开时会标注出来，并可一键接着写；设置里还能自定义单次输出上限（默认不限制）',
      '[新增] 上手引导重做并新增帮助入口：欢迎窗改为两个分页，三个学科分别给出快速上手；演示视频同步更新',
    ],
    en: [
      '[Improved] Physics apparatus redrawn to match the real kit: the rheostat now shows the standard four terminals with its wiper, so moving the wiper visibly lengthens the coil in circuit; meter needles no longer run off the dial and stop at full scale with a colour warning when a reading is over range, and the dial can be tapped to switch ranges',
      '[Improved] Quiz banks and grading across the three subjects regularised: option lengths and correct-answer positions are evenly spread, so the longest option is no longer the answer and the answer no longer always sits in the same place; correctness marks are vector icons instead of glyphs',
      '[Fixed] A steadier AI assistant: when a thinking model returns reasoning but no answer, that is no longer stored as a successful reply — you get a clear notice and a one-tap retry; an answer cut short or interrupted mid-stream is labelled and can be continued in one tap; the per-request output limit can now be set in settings (unlimited by default)',
      '[New] Reworked onboarding plus a new help entry: the welcome window now has two tabs with a quick start for each subject, and the demo video has been refreshed',
    ],
  },
  {
    version: '0.38.0',
    date: '2026-10',
    zh: [
      '[新增] 元素详情卡新增「3D 空间原子模型」：与课本平面图一键切换，拖拽即可旋转观察，核内质子与中子紧密成簇、电子沿倾斜轨道绕行',
      '[优化] 元素详情卡整体重排：可直接翻到相邻元素，电子层按层点看电子数，质子、中子与核外电子配上了与立体视图对应的图例；切换页签时卡片不再上下跳动',
      '[优化] 元素信息与浏览更严谨顺手：副族元素的电子层说明改按化合价可变的实际情况表述，不再套用简单的得失电子判断；周期表上悬停格子即可预览元素概览与实物图',
    ],
    en: [
      '[New] A 3D space model for the atom in the element card: switch between the flat textbook diagram and a rotatable model in one tap, with protons and neutrons packed tightly in the nucleus and electrons orbiting on tilted shells',
      '[Improved] The element card is reorganised: step straight to the neighbouring element, tap a shell for its electron count, and match protons, neutrons and electrons against legend marks that mirror the 3D view; the card no longer shifts up and down when you change tabs',
      '[Improved] Clearer element facts and easier browsing: for transition metals the shell wording now reflects variable valence instead of a simple gain-or-lose count, and hovering a cell previews that element together with its photo',
    ],
  },
  {
    version: '0.37.2',
    date: '2026-10',
    zh: [
      '[优化] 化学虚拟仿真精度与动力学全面升级：微观粒子按成键、解离、重组的真实几何连续演进，天平读数以阻尼摆动呈现，气体收集可按管身刻度直接读出体积比；实验流程贴合真实仪器规范，并加入打磨除氧化膜等前置步骤',
      '[优化] 界面与交互规范统一：全站矢量图标标准化，使用说明改为卡片化分组，评测选项分布更均衡，整体呈现更克制一致',
    ],
    en: [
      '[Improved] Chemistry simulation fidelity and dynamics upgraded across the board: particle animations follow the true geometry of bonding, dissociation and recombination, balance readings settle with a damped swing, collected gas volumes read directly against the tube graduations, and procedures follow real instrument practice with steps such as polishing off the surface oxide film',
      '[Improved] Consistent interface and interaction conventions: icons standardised site-wide, the guide page regrouped into cards, quiz answer positions balanced, all presented with greater restraint and uniformity',
    ],
  },
  {
    version: '0.37.1',
    date: '2026-10',
    zh: [
      '[优化] 全站排版细节打磨：标题质感与正文层次更清晰，长段落的断行与留白更自然',
      '[优化] 使用说明页重新梳理：信息分区更清楚，读起来更顺',
    ],
    en: [
      '[Improved] Site-wide typography polish: clearer headline character and body hierarchy, with more natural line breaks and spacing in long passages',
      '[Improved] Guide page reorganised: information is grouped more clearly and reads more smoothly',
    ],
  },
  {
    version: '0.37.0',
    date: '2026-10',
    zh: [
      '[优化] AI 助教次级操作精简：重试、继续生成、重试测验等按钮改为紧凑胶囊，桌面端高度由 40px 收到 28px，界面更清爽利落',
      '[优化] 出错提示由上下两行改为单行横向排布，报错时不再多占一行高度，重试入口紧随提示文案',
      '[优化] 触屏热区不再靠视觉高度硬撑：桌面保持紧凑，手机上这些控件自动放大到 40px；思考过程折叠、复制回答与推荐追问统一为轻量底色，硬边框一并去掉',
    ],
    en: [
      '[Improved] Slimmer secondary AI actions: retry, continue generation and quiz retry become compact pills, trimming desktop height from 40px to 28px for a tidier panel',
      '[Improved] Error notices now sit in a single horizontal row instead of two stacked rows, so a failure no longer costs an extra line of height and its retry sits right beside the message',
      '[Improved] Touch targets no longer rely on visual height: controls stay compact on desktop and grow to 40px on touch devices; the reasoning toggle, copy answer and follow-up chips share one light-weight look without hard borders',
    ],
  },
  {
    version: '0.36.6',
    date: '2026-10',
    zh: [
      '[新增] 用量明细升级：按模型分色的每日堆叠柱图，一眼看清每天用了哪些模型、各占多少，悬停或轻触柱体可在固定读数条中查看各模型绝对数值与占比',
      '[优化] 用量窗口支持 7 / 14 / 30 天切换，并补上时间标尺与更清爽的图例；没有使用的日子改用极淡短标记，不再是一排小方框',
      '[优化] 用量记录自动保留最近 90 天，长期使用也不会让本地数据无限增长',
      '[优化] 设置面板与控件质感：面板高度随内容自适应，高分辨率屏幕下不再出现大片空白；天数与「思考强度」改为一体式滑槽，服务商改为柔和底色选项，保存改为实底主按钮',
    ],
    en: [
      '[Added] Usage detail upgrade: per-model coloured daily stacked bars — see which models were used each day and how much, with instant breakdown of exact tokens and share on tap or hover',
      '[Improved] Usage windows of 7 / 14 / 30 days with a time ruler and a cleaner legend; days without usage now show as a faint tick instead of a row of empty boxes',
      '[Improved] Usage records are kept for the last 90 days, so local data cannot grow without bound',
      '[Improved] Settings panel and control polish: the panel now fits its content on tall screens; day windows and thinking effort become one-piece segmented slots, providers use soft chips, and Save becomes a solid primary button',
    ],
  },
  {
    version: '0.36.5',
    date: '2026-10',
    zh: [
      '[优化] 异常与重试机制：实现网络断开、429 与服务异常的智能重试状态机，新增 30s 传输停滞超时保护',
      '[新增] 助教断点续写：中途中断或停止生成的回答支持一键「继续生成」，上下文自动剥离标记平滑续写',
      '[优化] 界面规范图标化：全面消除 Emoji 与字符符号，统一使用严谨的 Lucide 矢量图标，重试与交互热区达标 40px',
    ],
    en: [
      '[Improved] Resilience & Smart Retry: Introduced stateful retry handling for offline, 429, and timeouts; added 30s stall watchdog',
      '[Added] Continue Generation: Enabled resuming interrupted or stopped responses without context pollution',
      '[Improved] Design System Iconification: Replaced all text/emoji symbols with precision Lucide icons; enforced 40px touch targets',
    ],
  },
  {
    version: '0.36.4',
    date: '2026-10',
    zh: [
      '[优化] AI 助教交互升级：优化流式对话吸底体验，主动上滑查看历史不再被强制拽回，新增生成状态呼吸光标与打字指示',
      '[优化] 异常与中断保全：优化 AI 对话停止响应机制，中途中断时自动保留已收文本与上下文，新增 20s 响应超时保护',
      '[优化] 使用说明视频体验：重构视频容器为 16:9 响应式比例并消除加载回跳（CLS），新增 1440P 超清离线海报封面',
      '[新增] 顶栏使用说明入口新增媒体播放状态指示，快速直达实验演示与讲解视频',
    ],
    en: [
      '[Improved] AI Assistant Ergonomics: Optimized stream scroll anchoring to prevent unwanted snaps when reading history; added pulsing typing cursor',
      '[Improved] Stream Resilience: Preserved partial answers and context upon user abort or interruption; added a 20s response timeout fallback',
      '[Improved] Guide Video Frame: Re-architected video frame to a locked 16:9 aspect ratio eliminating CLS; added an offline 1440P WebP poster',
      '[Added] Media indicator on the Header Guide link for instant discovery of video walkthroughs',
    ],
  },
  {
    version: '0.36.3',
    date: '2026-10',
    zh: [
      '[优化] 移动端触控与工效学提升：周期表筛选与操作按钮补齐 40px 触控基线，页脚图标加大间距并消除触控重叠，窄屏下实验卡片展示空间更充裕',
      '[修复] 解决 iOS 浏览器点击输入框时画面强制自动放大的问题，触屏输入体验更平滑',
      '[优化] 优化小屏设备上的 AI 助教窗口：在较矮屏幕上自适应调低高度上限，始终保留上方实验现象与画布对照',
      '[优化] 整理公开代码注释与说明，规范开源架构页表述，文案更自然亲切',
    ],
    en: [
      '[Improved] Mobile Ergonomics: Raised Periodic Table filter chips to a 40px touch baseline, spaced footer icons to eliminate overlap, and expanded card canvas on narrow screens',
      '[Fixed] Prevented unwanted auto-zoom on iOS Safari when focusing input fields',
      '[Improved] Adaptive AI Sheet: Dynamically adjusted drawer height on short viewports to keep live experiment context visible',
      '[Improved] Refined open-source code comments and plain-speak architectural docs',
    ],
  },
  {
    version: '0.36.2',
    date: '2026-10',
    zh: [
      '[新增] 「考考你」入口铺到全部实验与工具页：每个实验、元素周期表、公式与常量页都能一键出题练习（此前只有二次函数实验有页面入口）',
      '[优化] 出题更稳、更贴课：AI 把答案写成加粗、带引号、以「答案：」开头或用代码块包起来时也能正确判对；并新增约束让题目不超纲、不泄露你的设置、紧扣页面上当前显示的读数',
      '[优化] 题面更干净：模型偶尔带上的 Markdown 装饰（星号、反引号、代码围栏）会被自动清除，题目里不再夹带符号',
    ],
    en: [
      '[New] "Quiz" is now on every lab and tool page: each experiment, the periodic table, and the formula and constant pages can start a quiz in one tap (previously only the quadratic lab had a page-level entry)',
      '[Improved] More reliable, more classroom-aligned quizzes: answers written in bold, wrapped in quotes, starting with "Answer:", or fenced in code blocks are now recognised correctly, and new constraints keep questions within the syllabus, stay away from your settings, and follow the readings shown on screen',
      '[Improved] Cleaner questions: Markdown decorations the model sometimes adds (asterisks, backticks, code fences) are stripped automatically, so questions no longer carry stray symbols',
    ],
  },
  {
    version: '0.36.1',
    date: '2026-10',
    zh: [
      '[优化] AI 助手窗口更舒展：刚打开、还没提问时不再是一条窄缝；手机上连续追问时能多看几段内容再滚动',
    ],
    en: [
      '[Improved] The AI assistant panel opens taller: a fresh panel is no longer a narrow strip, and on phones you can read more of a longer conversation before scrolling',
    ],
  },
  {
    version: '0.36.0',
    date: '2026-10',
    zh: [
      '[新增] 离线教学包：一键把 104 张元素实物照片、472 段读音和 2 张架构图存到本机（约 13.6 MB），教室断网也能照常上课；下载中有进度、可暂停、之后接着存',
      '[修复] 有新版本时点一次就能更新到最新版本，不必连点好几次；更新过程中也不会再跳回旧版',
      '[新增] 断网会明确提示：AI 助手需要联网才能用（若你配置的是本机或局域网的模型服务，仍然可以继续对话），本地实验、公式手册与错题复习卷照常可用',
      '[优化] 元素照片与读音看过一次就留在本机，之后再打开更快，弱网下也还能看',
    ],
    en: [
      '[New] Offline teaching pack: save 104 element photos, 472 audio clips and 2 diagrams to this device (about 13.6 MB) with one tap, so class still works when the internet is down; progress is visible, and you can pause and resume',
      '[Fixed] When a new version is available, one tap is enough to update; the page no longer falls back to the old version mid-update',
      '[New] Going offline is clearly explained: the AI assistant needs the internet (a local or LAN model service still works), while local experiments, formula sheets and the revision sheet keep working',
      '[Improved] Element photos and audio stay on this device once viewed, so pages open faster and still work on a weak connection',
    ],
  },
  {
    version: '0.35.1',
    date: '2026-10',
    zh: [
      '[新增] 使用说明新增「错题集与复习卷」一节：从错题筛选到排成 A4 复习卷、打印或存成 PDF 的完整流程都写清楚了',
      '[修复] AI 讲解里的公式书写更贴近教材：化学式与元素符号用正体，单位不再当成变量排成斜体，核素与下标也按规范书写',
      '[优化] 自定义接口的提示改直白：连不上时如实说明原因，不再给多余的推测；改了地址还没保存会提醒先保存',
      '[优化] 顶栏各项文字与图标对齐，英文长标签下也不再错位',
    ],
    en: [
      '[New] The guide gains a "Mistake book & revision sheet" section: the full path from filtering mistakes to an A4 sheet, printing it or saving it as PDF',
      '[Fixed] Formulas in AI explanations now read like a textbook: chemical formulas and element symbols upright, units no longer italicised as variables, nuclides and subscripts written the standard way',
      '[Improved] Custom endpoint messages are plainer: when it cannot connect you get the real reason instead of a guess, and unsaved address changes are pointed out before sending',
      '[Improved] Top-bar labels and icons line up, including with longer English labels',
    ],
  },
  {
    version: '0.35.0',
    date: '2026-10',
    zh: [
      '[优化] 全站标题层级重排：首页、实验页、工具页与说明页的标题按屏幕宽度自适应放大，手机上不再出现单字换行',
      '[优化] 文字对比度全面提档：投影、大屏与暗色模式下正文与次要文字都更清晰，输入框边界也更容易辨识',
      '[修复] 手机端顶栏三处问题：点「使用说明」会误跳运行架构页、各项文字与图标不对齐、顶部留白被吃掉——现已全部修正',
      '[优化] 触屏与键盘可访问性：主操作与导航项更容易点中；键盘 Tab 聚焦时的轮廓清晰可见，不再被卡片边界裁掉',
      '[优化] 动效手感统一：全站过渡时长与缓动收敛为同一套节奏，并完整响应系统的「减少动态效果」设置',
    ],
    en: [
      '[Improved] A site-wide type scale: headings on the home, lab, tool and guide pages now scale with the viewport, and phones no longer break a title mid-word',
      '[Improved] Contrast raised across the board: body and secondary text stay legible on projectors, large screens and in dark mode, and input borders are easier to make out',
      '[Fixed] Three mobile top-bar problems: tapping Guide opened the architecture page, the items did not line up, and the top padding was eaten — all corrected',
      '[Improved] Touch and keyboard accessibility: primary actions and navigation are easier to hit, and the keyboard focus ring is clearly visible instead of being clipped by card edges',
      '[Improved] Motion unified: transition timing and easing converge on one feel, and the system reduce-motion setting is fully honoured',
    ],
  },
  {
    version: '0.34.0',
    date: '2026-10',
    zh: [
      '[新增] 错题集支持导出 A4 复习卷：把筛选出的错题排成一份可打印试卷，含答案与解析、演算留白、排序方式都能自选',
      '[优化] 试卷预览所见即所得：打印前先按 A4 纸面预览真实排版，含公式的选项改为单列，长公式不再被挤在一起',
      '[修复] AI 设置里「本次下发」的说明现在与实际发送完全一致，自定义端点的附加参数也会如实列出',
      '[修复] 手机与小窗口下的避让：弹出键盘时面板自动上移，输入框和「保存」不被遮住，导出弹窗与设置面板的操作按钮不再被内容挤出屏幕',
      '[优化] 触屏设备上「保存」「导出错题卷」等主操作按钮加大到拇指容易点中的尺寸',
    ],
    en: [
      '[New] Export your mistake set as an A4 revision sheet: the mistakes you filtered become a printable paper, with answers and explanations, working space and sort order all optional',
      '[Improved] What you preview is what prints: check the real A4 layout first, and options containing formulas now take a single column instead of being squeezed together',
      '[Fixed] The "sending" line in AI settings now matches exactly what is sent, including extra parameters set for a custom endpoint',
      '[Fixed] The panel steps aside on phones and in small windows: the on-screen keyboard no longer covers the input or Save, and the action buttons of the export dialog and settings panel can no longer be pushed off screen',
      '[Improved] On touch screens, Save, Export paper and other primary actions are a comfortable thumb-sized target',
    ],
  },
  {
    version: '0.33.0',
    date: '2026-10',
    zh: [
      '[修复] 元素周期表原子结构示意图按真实电子数逐点绘制：此前每个电子层最多只画 8 个点，与同一面板「电子层排布」的文字自相矛盾（如金 Au 的 18/32/18 只剩 8/8/8）',
      '[优化] AI 设置的模型选择改为单行可输入下拉框：可直接打字，也可点右侧箭头从已拉取的模型列表中选择',
      '[新增] AI 设置新增「常用模型」快捷气泡：按当前服务商列出常用模型，点一下即可填入，网络不通时也能手动选好',
      '[优化] 「获取模型」与「测试连接」拆成两个独立按钮：前者只列出可用模型，后者只验证是否真能对话，失败时能看清是哪一步的问题',
      '[新增] AI 设置新增「思考强度」档位（关闭 / 标准 / 深度思考）：按所选模型的实际能力下发，模型做不到的档位会自动置灰并说明原因，档位下方还写明本次实际下发的参数',
      '[修复] AI 密钥改为按服务商分别保存：切换服务商不再显示上一家的密钥，未配置过的服务商显示为空',
      '[新增] AI 设置新增密钥安全说明：密钥仅保存在本机浏览器，请求直连所选服务商，不上报开发者服务器',
      '[优化] 用量说明改为「本地估算值，非服务商账单口径」，并注明实际计费以服务商后台为准',
      '[新增] 自定义端点支持附加请求参数（如 reasoning_effort），供本机或自建服务使用',
    ],
    en: [
      '[Fixed] The periodic table draws every electron in the Bohr model: each shell used to be capped at 8 dots, contradicting the "electron shells" row in the same panel (gold Au showed 8/8/8 instead of 18/32/18)',
      '[Improved] Model selection is one editable dropdown: type a name, or use the arrow to pick from the fetched list',
      '[New] Suggested models: the current provider\'s common models appear as chips you can click to fill in, so a failed request never blocks you',
      '[Improved] "Fetch models" and "Test connection" are two separate buttons: one lists what the provider offers, the other confirms the model really replies, so a failure tells you which step broke',
      '[New] AI settings gain a thinking-effort tier (Off / Standard / Deep thinking) driven by what the chosen model actually supports; tiers it cannot do are greyed out with the reason, and the panel states the parameters it will send',
      '[Fixed] API keys are stored per provider: switching providers no longer shows the previous provider\'s key, and an unconfigured provider starts empty',
      '[New] A key notice beside the field: the key lives only in this browser, requests go straight to your provider, and nothing is sent to a developer server',
      '[Improved] The usage figure is labelled a local estimate rather than the provider\'s billing figure',
      '[New] Custom endpoints can pass extra request parameters (such as reasoning_effort) for local or self-hosted services',
    ],
  },
  {
    version: '0.32.7',
    date: '2026-10',
    zh: [
      '[优化] 欢迎介绍卡片化重排：四大板块一屏看清，底部说明收拢，需要滚动的内容更少',
      '[优化] 主按钮改为「开始探究」，反馈与开源信息排版更清爽',
    ],
    en: [
      '[Improved] The welcome intro is card-based now: the four subjects read at a glance and the footer notes need less scrolling',
      '[Improved] The main button says "Start exploring", with tidier feedback and open-source notes',
    ],
  },
  {
    version: '0.32.6',
    date: '2026-10',
    zh: [
      '[优化] 完善开源元数据与仓库文档链接',
      '[修复] 统一反馈面板年级班级占位示例文案',
    ],
    en: [
      '[Improved] Open-source metadata and repository links are now complete',
      '[Fixed] The grade/class placeholder in the feedback panel is unified',
    ],
  },
  {
    version: '0.32.5',
    date: '2026-10',
    zh: [
      '[修复] 收起后的 AI 胶囊可以从任意位置随手拖动（图标、文字上按下都行）',
      '[修复] 收起与展开时胶囊和窗口保持同一条边缘，切换大小不再乱跳',
    ],
    en: [
      '[Fixed] The collapsed AI capsule can be dragged from anywhere on it, icons and text included',
      '[Fixed] Collapsing and expanding keep the same edge, so the panel no longer jumps around',
    ],
  },
  {
    version: '0.32.4',
    date: '2026-10',
    zh: [
      '[新增] AI 助手可以收成一个小胶囊：先去看别的，回头点一下就能展开',
      '[优化] 标题栏的设置、历史、关闭更好点：按钮放大、与关闭之间加了分隔，不再误点',
      '[优化] 按 Esc 可以收起助手或回到对话',
    ],
    en: [
      '[New] The assistant can be minimised into a small capsule - click it to bring the panel back',
      '[Improved] The title bar controls are easier to hit and separated from Close, so you stop tapping the wrong one',
      '[Improved] Escape now collapses the assistant or takes you back to the chat',
    ],
  },
  {
    version: '0.32.3',
    date: '2026-10',
    zh: [
      '[优化] 拖动、缩放 AI 助手窗口更跟手，长回答和复杂实验下也不掉帧',
      '[优化] 边界防护更稳：切换显示器或把窗口缩很小之后，AI 助手不会再跑到屏幕外',
    ],
    en: [
      '[Improved] Dragging and resizing the assistant window is smoother, even with long answers on screen',
      '[Improved] Better bounds handling: after switching monitors or shrinking the window, the assistant never ends up off-screen',
    ],
  },
  {
    version: '0.32.2',
    date: '2026-10',
    zh: [
      '[修复] AI 助手窗口改为按内容自适应，不再出现底部大片空白或内容被裁切',
      '[修复] 拖动窗口边缘或角落调整大小时不再误选页面文字，长回答下也不卡顿',
    ],
    en: [
      '[Fixed] The assistant window now fits its content: no more large empty space at the bottom and no clipped rows',
      '[Fixed] Dragging the window edge or corner no longer selects page text, and stays smooth with long answers',
    ],
  },
  {
    version: '0.32.1',
    date: '2026-10',
    zh: [
      '[新增] 支持思考的模型会显示「思考过程」：默认折叠，想看点开就能看到 AI 是怎么一步步想的',
      '[优化] 思考草稿留在这个页面里、不写入本地历史，关掉页面即消失',
      '[修复] 回答结束时的用量数字不再往回跳（思考的消耗也算进去）',
      '[修复] 扫码或直接打开介绍视频、元素照片、朗读音频不再显示「页面不存在」（离线缓存不再抢走这些文件）',
    ],
    en: [
      '[New] Models that think now show a "Thinking" section: collapsed by default, expand it to see how the AI worked it out',
      '[Improved] The thinking draft stays on this page only - it is never written into your local history',
      '[Fixed] The usage number no longer drops back the moment an answer finishes (thinking is counted too)',
      '[Fixed] Opening the intro video, element photos or read-aloud audio from a QR code or a pasted link no longer shows \"Page Not Found\" (the offline cache no longer intercepts those files)',
    ],
  },
  {
    version: '0.31.0',
    date: '2026-09',
    zh: [
      '[新增] 问 AI 的问题会带上你正在调的参数与读数：问的就是眼前这一步（欧姆定律、凸透镜、杠杆先用上）',
      '[优化] AI 回答收尾更干脆：不再反问或说「下次再讲」，直接给 3 个能单独问出口的追问',
      '[修复] 考考你更稳：题目数量不足会自动补齐，答案位置不再总在 A，填空题等价写法也能判对',
    ],
    en: [
      '[New] Ask AI now carries the settings and readings you are working with, so the question matches the step in front of you (Ohm\'s law, lens imaging and lever labs use it first)',
      '[Improved] AI answers end cleanly: no counter-questions or promises, just 3 follow-up questions you can tap, each complete on its own',
      '[Fixed] Quiz practice is steadier: short batches are topped up, the correct option is no longer stuck on A, and equivalent fill-in answers are graded right',
    ],
  },
  {
    version: '0.30.0',
    date: '2026-09',
    zh: [
      '[新增] 欧姆定律、凸透镜与二次函数实验的参数卡新增「计算引擎」标识，可查看实验当前的计算方式',
      '[新增] 新增「运行架构」页：页脚可进入，用一张可交互的图看清站点从代码到上线都经过了什么，支持明暗主题、中英切换、演示模式与导出图片',
    ],
    en: [
      '[New] The parameter card in the Ohm\'s law, lens and quadratic labs now shows which calculation engine powers the experiment',
      '[New] A new "Architecture" page, reachable from the footer: an interactive map of how the site is built and shipped, with dark/light theme, Chinese/English, presentation mode and image export',
    ],
  },
  {
    version: '0.29.0',
    date: '2026-09',
    zh: [
      '[新增] 物理公式朗读升级：读物理量名与单位（如「速度等于路程与时间之比」「110瓦」）',
      '[新增] 朗读完成后可一键重新朗读，无需等待重新加载',
      '[优化] 物理话题的 AI 回答更简洁：公式后不再重复括号读法',
      '[优化] 每日一科学卡片换条目时图标会翻转，切换更有反馈感',
      '[修复] 问 AI 失败时显示你的问题与失败原因，不再空白无提示',
    ],
    en: [
      '[New] Physics formulas read aloud in physics terms: quantity names and units ("speed is distance over time", "110 watts")',
      '[New] Replay a finished reading with one tap — no re-loading needed',
      '[Improved] Physics AI answers are cleaner: no more parenthetical readings after formulas',
      '[Improved] The Daily Science card icon flips when switching entries',
      '[Fixed] Failed AI questions now show your question and the reason instead of a blank state',
    ],
  },
  {
    version: '0.28.0',
    date: '2026-08',
    zh: [
      '[新增] 考考你新增填空题题型：单选、填空、混合三种模式可选',
      '[新增] AI 辅助判分：填空题答案有歧义时，可让 AI 再判断一次是否等价',
      '[优化] 出题更随机：正确答案在选项中分布更均匀，不再总在 A',
      '[优化] AI 回答与出题更稳定：追问、讲解与格式更可靠',
    ],
    en: [
      '[New] Quiz adds fill-in-the-blank questions: single-choice, fill-in or mixed modes',
      '[New] AI-assisted grading: when a fill-in answer is ambiguous, the AI re-checks whether it is equivalent',
      '[Improved] Correct answers are now spread evenly across options — no more always-A',
      '[Improved] More stable answers and quiz generation after prompt refinements',
    ],
  },
  {
    version: '0.27.0',
    date: '2026-08',
    zh: [
      '[新增] 错题集支持按知识点筛选，学情概览一眼看清薄弱点、错误类型与做题趋势',
      '[新增] 错题集显示 AI 解析讲解：每道错题都能看到为什么对、为什么错',
      '[新增] 问答历史与错题集分页展示，每页 8 条，浏览更轻松',
      '[新增] AI 用量统计：设置页可查看累计消耗 token 数，按日期与模型查看明细',
      '[优化] 学情概览默认折叠、设置界面更清爽；AI 总结提示更清晰',
    ],
    en: [
      '[New] Mistake collection: filter by topic, with a learning overview showing weak spots, error patterns and trends at a glance',
      '[New] AI explanations in the mistake collection — see why each answer is right or wrong',
      '[New] Q&A history and mistake collection are paginated (8 per page) for easier browsing',
      '[New] AI usage stats in settings: check total token consumption, with per-day and per-model details',
      '[Improved] Cleaner settings panel and collapsed learning overview; clearer AI-summary prompts',
    ],
  },
  {
    version: '0.26.0',
    date: '2026-08',
    zh: [
      '[新增] 错题集新增学情概览：科目正确率、薄弱知识点、错误类型一目了然，还能看到最近做题趋势',
      '[新增] 错题集新增 AI 归纳：让 AI 根据你的错题自动总结薄弱环节，并给出复习建议',
      '[优化] 错题与公式显示更稳定，作答记录处理更健壮',
    ],
    en: [
      '[New] Mistake collection adds a learning overview: accuracy by subject, weak topics and error patterns at a glance, plus a recent trend',
      '[New] AI diagnosis in the mistake collection: the AI summarizes your weak spots from your wrong answers and suggests what to review',
      '[Improved] More stable display of questions and formulas, with more robust handling of answer records',
    ],
  },
  {
    version: '0.25.0',
    date: '2026-08',
    zh: [
      '[新增] 错题集：考考你答错的题自动收集，错题一目了然，可随时重做',
      '[新增] 考考你支持设置题量、难度、限时，还可一次生成整套题',
      '[修复] 题目与错题中的公式显示更准确：分式、分子式不再出现乱码',
      '[优化] 答题后正确答案标绿、错误标红，对错一眼看出',
      '[优化] AI 出题更贴近教材：题干表述更清楚，解答更规范',
    ],
    en: [
      '[New] Mistake collection: questions you get wrong are collected for review and practice anytime',
      '[New] Quiz supports setting question count, difficulty and a time limit — or generate a whole set at once',
      '[Fixed] Formulas in questions and mistake cards display correctly — no jumbled fraction or glyph artifacts',
      '[Improved] After answering, the correct option turns green and wrong ones red, so the result is clear at a glance',
      '[Improved] Quiz questions are closer to the textbook: clearer phrasing and more standard solutions',
    ],
  },
  {
    version: '0.24.1',
    date: '2026-08',
    zh: [
      '[修复] 反馈表单完善：空内容不能提交，反馈更可靠',
      '[优化] 站点各处文字表述更自然顺畅，阅读更舒服',
      '[优化] 标签页与浏览器栏适配：暗色下图标更清晰',
    ],
    en: [
      '[Fixed] Feedback form refined: empty submissions are blocked for a more reliable way to reach us',
      '[Improved] Various texts across the site are now more natural and comfortable to read',
      '[Improved] Tab icon and browser bar adapt better, staying clear in dark mode',
    ],
  },
  {
    version: '0.24.0',
    date: '2026-08',
    zh: [
      '[新增] AI 出题练习：基于当前页面知识点自动出单选题，作答后即时判分与讲解，学完随时考一考',
      '[优化] 电路图灯泡标注对齐教科书：用电器标识由 R 改为 L，更易区分电阻与灯泡',
    ],
    en: [
      '[New] AI quiz practice: generates single-choice questions from the current topic — answer instantly, get a score and explanation, test yourself anytime',
      '[Improved] Circuit diagrams now label bulbs as L to match the textbook convention, making resistors and bulbs easier to tell apart',
    ],
  },
  {
    version: '0.23.0',
    date: '2026-08',
    zh: [
      '[新增] AI 问答历史：问答记录仅保存在本机浏览器，可随时回看、复制、回到来源页',
      '[新增] 历史支持按科目、知识点筛选，快速定位想看的问答',
      '[优化] AI 朗读更准确：绝对值、比较符号等数学表达按规范读法朗读',
      '[优化] 历史记录中的公式可正常显示，阅读更清晰',
      '[优化] 历史记录标注回答所用的模型，一目了然',
    ],
    en: [
      '[New] AI chat history: Q&A records are stored locally in your browser — review, copy, and jump back to the source page anytime',
      '[New] Filter history by subject or topic to quickly find the Q&A you want',
      '[Improved] AI read-aloud is more accurate: absolute values and comparison symbols now follow standard math pronunciation',
      '[Improved] Formulas in history entries render correctly for a clearer read',
      '[Improved] History entries now show which model produced the answer at a glance',
    ],
  },
  {
    version: '0.22.3',
    date: '2026-08',
    zh: [
      '[修复] 优化触屏设备上的拖拽体验：拖动仪表、圆点等更跟手、更精准',
    ],
    en: [
      '[Fixed] Improved touch drag on tablets and touchscreens: dragging meters and points is now smoother and more precise',
    ],
  },
  {
    version: '0.22.2',
    date: '2026-08',
    zh: [
      '[优化] 首页标题区域排版更清晰，重点更突出',
    ],
    en: [
      '[Improved] Homepage title block is clearer with a stronger visual hierarchy',
    ],
  },
  {
    version: '0.22.1',
    date: '2026-08',
    zh: [
      '[优化] 首页学科卡片更精致：图文居中排布，停留时有更清晰的反馈',
      '[优化] 学科内容清单改为概览显示，阅读更清爽',
    ],
    en: [
      '[Improved] Home subject cards are more polished with centered layout and clearer hover feedback',
      '[Improved] Subject topic lists now shown as a trimmed overview for a cleaner read',
    ],
  },
  {
    version: '0.22.0',
    date: '2026-08',
    zh: [
      '[优化] AI 回答朗读更准确：数学公式、化学式按规范读法朗读，不再读成英文字符',
      '[优化] 优化朗读体验：多字母变量逐个清晰发音，不再连读吞音',
      '[优化] 反馈与朗读功能增加安全保护，交流更放心',
    ],
    en: [
      '[Improved] Read-aloud of AI answers is now more accurate: math formulas and chemical names are read correctly instead of as raw characters',
      '[Improved] Reading clarity: multi-letter variables are pronounced letter by letter with no swallowed sounds',
      '[Improved] Added security protection to feedback and read-aloud features',
    ],
  },
  {
    version: '0.21.17',
    date: '2026-08',
    zh: [
      '[优化] 网站图标支持深浅双主题：深色模式自动切换为高对比实心图标，小尺寸更清晰',
    ],
    en: [
      '[Improved] Theme-aware favicon: dark mode now uses a high-contrast solid icon for clearer rendering at small sizes',
    ],
  },
  {
    version: '0.21.16',
    date: '2026-08',
    zh: [
      '[优化] 优化首次加载体验：加载过程更直观友好',
      '[优化] 更新网站图标设计，更简洁清晰',
    ],
    en: [
      '[Improved] Optimized the first-load experience: the loading screen is now clearer and friendlier',
      '[Improved] Updated the site icon design for a cleaner, simpler look',
    ],
  },

  {
    version: '0.21.15',
    date: '2026-08',
    zh: [
      '[优化] 圆的性质探究：构造动画的「下一步」按钮更突出，预测选项选中后高亮，操作引导更清晰',
      '[优化] 更新使用说明页的项目介绍视频',
    ],
    en: [
      '[Improved] Circle properties: the "Next" button in the construction animation is now highlighted, and selected prediction options are emphasized for clearer guidance',
      '[Improved] Updated the intro video on the guide page',
    ],
  },

  {
    version: '0.21.14',
    date: '2026-08',
    zh: [
      '[修复] 家庭电路：断开总开关后电路清晰示断（灯泡熄灭、电流归零）',
      '[修复] 电压表测点位置校正：不再遮挡用电器，读数更清晰',
      '[优化] 并联电路三只电流表读数方向统一，画面更整齐',
    ],
    en: [
      '[Fixed] Household circuit: opening the main switch now clearly breaks the circuit (lamps off, current zero)',
      '[Fixed] Voltmeter probe point adjusted: no longer covers the appliances, readings clearer',
      '[Improved] Three ammeters in the parallel circuit now read in the same direction for a tidier layout',
    ],
  },

  {
    version: '0.21.12',
    date: '2026-08',
    zh: [
      '[样式] 优化部分实验标题图标，图形更规范统一',
    ],
    en: [
      '[UI] Refined the icons of some experiment titles for a cleaner, more consistent look',
    ],
  },

  {
    version: '0.21.11',
    date: '2026-08',
    zh: [
      '[优化] 元素周期表新增 AI 助手快捷入口',
      '[优化] 优化 AI 助手面板标题显示',
    ],
    en: [
      '[Improved] Added an AI assistant shortcut to the periodic table',
      '[Improved] Refined the AI assistant panel header',
    ],
  },

  {
    version: '0.21.10',
    date: '2026-08',
    zh: [
      '[优化] 优化周期表朗读体验，支持英文发音',
      '[优化] 提升多语言切换时的朗读体验',
    ],
    en: [
      '[Improved] Enhanced periodic-table reading with English pronunciation',
      '[Improved] Smoother reading experience when switching languages',
    ],
  },

  {
    version: '0.21.9',
    date: '2026-08',
    zh: [
      '[新增] AI 回答加载动画升级，等待过久自动变色提示',
      '[优化] 朗读自动匹配界面语言，切换更顺手',
      '[修复] 优化 AI 追问建议，提问更稳定',
    ],
    en: [
      '[New] Upgraded AI loading animation with a color hint when waiting too long',
      '[Improved] Reading aloud now follows the interface language',
      '[Fixed] Made AI follow-up suggestions more reliable',
    ],
  },

  {
    version: '0.21.8',
    date: '2026-08',
    zh: [
      '[新增] 安装应用提供分设备图文引导',
      '[优化] 分享二维码从按钮处弹出',
    ],
    en: [
      '[New] Step-by-step install guide for each device',
      '[Improved] Share QR code pops up from the button',
    ],
  },

  {
    version: '0.21.7',
    date: '2026-08',
    zh: [
      '[修复] 修复移动端页面底部显示问题',
      '[优化] 优化页脚细节显示',
    ],
    en: [
      '[Fixed] Fixed a mobile page bottom display issue',
      '[Improved] Polished footer details',
    ],
  },

  {
    version: '0.21.6',
    date: '2026-08',
    zh: [
      '[优化] 统一实验步骤导航与弹窗交互体验',
      '[优化] 优化实验与工具页的窄屏适配与细节排版',
    ],
    en: [
      '[Improved] Unified lab step navigation and modal interactions',
      '[Improved] Refined narrow-screen layouts across labs and tools',
    ],
  },

  {
    version: '0.21.5',
    date: '2026-08',
    zh: [
      '[优化] 优化移动端与触控体验，适配大屏教学设备',
      '[优化] 优化实验与工具页在窄屏、大屏下的显示',
    ],
    en: [
      '[Improved] Improved mobile touch experience and large-screen display',
      '[Improved] Optimized lab and tool pages on narrow and large screens',
    ],
  },

  {
    version: '0.21.4',
    date: '2026-08',
    zh: [
      '[优化] 大屏教学设备显示优化，字号自动放大',
    ],
    en: [
      '[Improved] Optimized display on large teaching screens with auto-scaling text',
    ],
  },

  {
    version: '0.21.3',
    date: '2026-08',
    zh: [
      '[修复] 修复「换一批」追问未跟随对话主题的问题',
    ],
    en: [
      '[Fixed] Fixed "refresh" follow-ups not following the conversation topic',
    ],
  },

  {
    version: '0.21.2',
    date: '2026-08',
    zh: [
      '[修复] 修复 AI 回答中追问建议重复显示的问题',
    ],
    en: [
      '[Fixed] Fixed duplicate follow-up suggestions in AI answers',
    ],
  },

  {
    version: '0.21.1',
    date: '2026-08',
    zh: [
      '[优化] 优化反馈功能，可留下联系方式便于回访',
      '[优化] 优化界面细节与交互体验',
    ],
    en: [
      '[Improved] Feedback now supports optional contact info for follow-up',
      '[Improved] Polished UI details and interactions',
    ],
  },

  {
    version: '0.21.0',
    date: '2026-08',
    zh: [
      '[新增] AI 助手回答支持语音朗读，可暂停、继续',
      '[优化] 长回答朗读自动分段衔接，等待时显示动效',
    ],
    en: [
      '[New] AI assistant answers support read-aloud with pause and resume',
      '[Improved] Long answers are read in smooth segments, with animation while synthesizing',
    ],
  },

  {
    version: '0.20.10',
    date: '2026-08',
    zh: [
      '[新增] 使用说明页新增项目介绍视频',
    ],
    en: [
      '[New] Guide page now includes a project intro video',
    ],
  },

  {
    version: '0.20.9',
    date: '2026-08',
    zh: [
      '[优化] 语言默认跟随系统，英文系统自动切到英文界面',
      '[优化] 使用说明中反馈与 AI 助手条目改为图标标题，更易识别',
      '[修复] 修复移动端首页底部多余留白，旧设备也生效',
    ],
    en: [
      '[Improved] Language now follows the system preference — English devices start in English',
      '[Improved] Guide page icons for feedback and AI assistant sections',
      '[Fixed] Removed extra whitespace at the bottom of the homepage on mobile (works on older devices too)',
    ],
  },

  {
    version: '0.20.8',
    date: '2026-08',
    zh: [
      '[新增] 微信内打开页面自动提示转发，分享给同学更顺手',
      '[优化] 分享提示更清晰，工具页分享文案更贴合内容',
      '[修复] 修复移动端页面底部多余留白，电路实验图走线更清晰',
    ],
    en: [
      '[New] WeChat visitors get an automatic forward tip for sharing pages with classmates',
      '[Improved] Clearer share hints and tailored share text on tool pages',
      '[Fixed] Removed extra whitespace at the bottom on mobile; cleaner circuit wiring',
    ],
  },

  {
    version: '0.20.7',
    date: '2026-08',
    zh: [
      '[优化] 优化欢迎介绍中的版本信息展示与更新提示',
      '[优化] 优化移动端部分操作按钮的触控体验',
    ],
    en: [
      '[Improved] Polished version info and update hints in the welcome dialog',
      '[Improved] Refined touch targets for some controls on mobile',
    ],
  },

  {
    version: '0.20.6',
    date: '2026-08',
    zh: [
      '[优化] 优化 AI 助手使用须知的提示样式与文案',
      '[优化] 优化部分页面图标与资源加载',
    ],
    en: [
      '[Improved] Polished the AI assistant terms notice style and copy',
      '[Improved] Refined page icons and asset loading',
    ],
  },

  {
    version: '0.20.5',
    date: '2026-08',
    zh: [
      '[优化] 开源协议改为弹窗查看，无需跳转页面',
      '[修复] 修复 AI 助手个别实验信息标注不准确的问题',
    ],
    en: [
      '[Improved] License now opens in a dialog without page navigation',
      '[Fixed] Fix inaccurate info labeling for some labs in the AI assistant',
    ],
  },

  {
    version: '0.20.4',
    date: '2026-08',
    zh: [
      '[优化] 优化首次欢迎介绍的展示细节',
    ],
    en: [
      '[Improved] Polished the welcome dialog display details',
    ],
  },

  {
    version: '0.20.3',
    date: '2026-08',
    zh: [
      '[优化] 优化中英文切换下的界面显示与文案表述',
      '[优化] 优化首次欢迎介绍与页脚的展示布局',
      '[修复] 修复 AI 助手使用须知显示不完整的问题',
    ],
    en: [
      '[Improved] Polished bilingual UI copy and display',
      '[Improved] Refined welcome dialog and footer layouts',
      '[Fixed] Fix incomplete display of AI assistant terms',
    ],
  },

  {
    version: '0.20.2',
    date: '2026-08',
    zh: [
      '[优化] 暗色主题调整为暖色系，夜间阅读更柔和护眼',
      '[优化] 首页布局精简，随机探索入口移至标题旁',
      '[优化] 每日科学支持「翻一翻」随机切换内容',
    ],
    en: [
      '[Improved] Warmer dark theme tones for more comfortable night reading',
      '[Improved] Streamlined homepage — random-explore entry moved next to the title',
      '[Improved] Daily Science "flip" interaction for random content',
    ],
  },

  {
    version: '0.20.1',
    date: '2026-08',
    zh: [
      '[优化] AI 助手追问支持「换一批」，问答过程中实时显示 token 用量',
      '[修复] 修复停止生成后无法继续提问、切换页面后问答未跟随的问题',
      '[优化] 电路实验图更清晰，电压表符号与并联电路布局更规整',
    ],
    en: [
      '[Improved] AI follow-up questions support "refresh"; real-time token usage while answering',
      '[Fixed] Fix inability to continue asking after stopping; answers now follow page switches',
      '[Improved] Clearer circuit diagrams — refined voltmeter symbol and parallel-circuit layout',
    ],
  },

  {
    version: '0.20.0',
    date: '2026-08',
    zh: [
      '[新增] AI 学习助手支持数学公式排版、多轮问答历史与用量统计，窗口尺寸可自由调整',
      '[优化] AI 问答更贴合当前实验内容，预设服务商模型列表同步更新',
      '[优化] 优化部分页面交互与文案描述',
    ],
    en: [
      '[New] AI assistant renders math formulas, supports multi-turn chat and usage stats, with adjustable panel size',
      '[Improved] AI answers better anchored to the current lab content; provider model lists updated',
      '[Improved] Polished interactions and copy across pages',
    ],
  },

  {
    version: '0.19.2',
    date: '2026-08',
    zh: [
      '[优化] 优化部分页面交互与文案描述',
    ],
    en: [
      '[Improved] Polished page interactions and copy',
    ],
  },
  {
    version: '0.19.1',
    date: '2026-08',
    zh: [
      '[优化] 优化部分页面交互与文案描述，多端体验更顺畅',
    ],
    en: [
      '[Improved] Polished interactions and copy across pages for a smoother multi-device experience',
    ],
  },
  {
    version: '0.19.0',
    date: '2026-08',
    zh: [
      '[新增] 圆的性质探究新增分步构造动画，可逐步演示辅助线作法并配合拖拽验证',
      '[新增] 函数图像可实时标注对称轴、渐近线与顶点，二次函数新增顶点式平移演示',
      '[优化] 调整函数图像坐标范围，数值更紧凑、图像更舒展',
    ],
    en: [
      '[New] Circle inquiry adds step-by-step construction animation for its three theorems',
      '[New] Function graphs now highlight axes, asymptotes and vertices live; quadratic adds a vertex-form translation demo',
      '[Improved] Tighter coordinate ranges make function graphs more compact and comfortable',
    ],
  },
  {
    version: '0.18.0',
    date: '2026-08',
    zh: [
      '[新增] 元素周期表跟读新增男声，可在中考跟读面板一键切换，默认女生',
    ],
    en: [
      '[New] Period-table reciting gains a male voice — switch in the recite panel, female by default',
    ],
  },
  {
    version: '0.17.3',
    date: '2026-08',
    zh: [
      '[优化] 每日科学张謇卡片的彩蛋提示文案优化',
    ],
    en: [
      '[Improved] Polished the Zhang Jian easter-egg prompt copy',
    ],
  },
  {
    version: '0.17.2',
    date: '2026-08',
    zh: [
      '[优化] 每日科学张謇卡片的彩蛋图标加载更快且支持离线',
    ],
    en: [
      '[Improved] The Zhang Jian easter-egg icon now loads with the card — faster and works offline',
    ],
  },
  {
    version: '0.17.1',
    date: '2026-08',
    zh: [
      '[修复] 修复 AI 学习助手面板在移动端打开时可能出现在屏幕外的问题：面板位置自动适配当前屏幕',
    ],
    en: [
      '[Fixed] The AI assistant panel no longer opens off-screen on mobile — its position now adapts to the current viewport',
    ],
  },
  {
    version: '0.17.0',
    date: '2026-08',
    zh: [
      '[新增] 每日科学扩充：名人名言增至 48 位科学家（国内为主），新增考点速记 30 条（物理/化学/数学，契合教材），名言与考点自然混合展示',
      '[新增] 新增南通先贤张謇（实业家、教育家）条目，卡片可点击查看「百年回响 · 江海潮声」文博展（确认后跳转）',
      '[优化] 移动端顶部不再显示版本号，有新版本时在图标旁显示提示点；每日科学小故事在手机上直接展示，可点击查看完整内容',
    ],
    en: [
      '[New] Daily Science expanded: quotes from 48 scientists (mostly Chinese) plus 30 textbook-aligned key points (physics / chemistry / math), naturally mixed',
      '[New] Added Zhang Jian — Nantong\'s industrialist-educator — whose cards link (with confirmation) to the "100 Years Echo · Jianghai Tides" cultural expo',
      '[Improved] Mobile: the version number is hidden from the header (an indicator dot appears when an update is available), and the daily story shows inline with a tap-to-read-full option',
    ],
  },
  {
    version: '0.16.1',
    date: '2026-08',
    zh: [
      '[新增] 页脚作者旁新增邮箱入口：点击调起本地邮件客户端，可直接给作者发邮件',
    ],
    en: [
      '[New] An email entry next to the author in the footer: one tap opens your mail app to email the author directly',
    ],
  },
  {
    version: '0.16.0',
    date: '2026-08',
    zh: [
      '[新增] 首页学科实验按领域分类展示：物理分电学/力学/光学，数学分函数/几何，化学分物质变化/金属与酸碱，点击分类快速定位',
      '[优化] 移动端适配：随机探索按钮更紧凑，学科卡片内容在窄屏下居中显示',
      '[优化] 学科卡片内容清单最多显示两行，超出部分省略（悬停可看完整列表），三科卡片对齐更整齐',
    ],
    en: [
      '[New] Homepage labs are grouped by domain tabs: Electricity / Mechanics / Optics (physics), Functions / Geometry (math), Matter & Change / Metals & Acids-Bases (chemistry) — tap to filter',
      '[Improved] Mobile polish: a more compact random-explore button and centered subject-card content on narrow screens',
      '[Improved] Subject-card listings clamp to two lines with an ellipsis (full list on hover) and the three cards align evenly',
    ],
  },
  {
    version: '0.15.5',
    date: '2026-08',
    zh: [
      '[修复] 串并联电路图完善：三电流表样式的干路电流表 A₀ 串联在干路导线上、读数不再压线，分流/汇合处补充节点标记，电表读数统一带底衬',
      '[修复] 电压表初始正确并联在电路两端（并联图跨右侧汇合母线两端、串联图跨元件两端），不再直接搭在电源上；电源处不再有多余引线',
      '[优化] 悬停电路元件（电表/电阻/滑动变阻器）显示公式推导浮层：公式原型 + 数值代入 + 物理原理',
    ],
    en: [
      '[Fixed] Series/parallel circuit diagrams refined: the main-line ammeter A₀ sits on the main-line wire with its reading clear of any wire, junction dots mark branch split/join points, and meter readings share a unified background card',
      '[Fixed] The voltmeter now starts correctly across the circuit (the right bus in parallel diagrams, the first element in series) instead of across the supply; no more dangling leads from the battery',
      '[Improved] Hovering a circuit element (meter / resistor / rheostat) shows a formula tooltip: formula, live substitution, and the physics behind it',
    ],
  },
  {
    version: '0.15.4',
    date: '2026-08',
    zh: [
      '[优化] 首页学科卡片不再显示「建设中」等开发状态标签，展示更干净',
      '[优化] 浏览器标签页标题随页面变化：实验页显示实验名称，工具页显示工具名称',
      '[优化] 无障碍改进：键盘用户可一键跳过导航直达内容；系统开启「减少动效」时停用装饰动画',
    ],
    en: [
      '[Improved] Homepage subject cards no longer show development status labels — cleaner presentation',
      '[Improved] Browser tab titles now match the page: labs show the lab name, tools show the tool name',
      '[Improved] Accessibility: keyboard users can skip navigation to reach content; decorative animations pause when the system "reduce motion" setting is on',
    ],
  },
  {
    version: '0.15.3',
    date: '2026-08',
    zh: [
      '[优化] 首页点击学科后，实验列表紧跟学科卡片展开，内容即时可见，无需向下滚动寻找',
    ],
    en: [
      '[Improved] On the homepage, the lab list now unfolds right below the subject card so the content is immediately visible without scrolling',
    ],
  },
  {
    version: '0.15.2',
    date: '2026-08',
    zh: [
      '[优化] 优化新版本更新机制：检测到新版本后，点击提示一次刷新即可完成更新',
    ],
    en: [
      '[Improved] Improved the update flow: when a new version is detected, one tap on the indicator completes the update with a single refresh',
    ],
  },
  {
    version: '0.15.1',
    date: '2026-08',
    zh: [
      '[优化] 移动端适配调整优化：随机探索按钮触控区域加大，页脚「其他作品」面板在手机上不再超出屏幕，作品名称精简',
    ],
    en: [
      '[Improved] Mobile experience refinements: larger touch target for the random-explore button, the footer "More Works" popover no longer overflows the screen, and shorter work titles',
    ],
  },
  {
    version: '0.15.0',
    date: '2026-08',
    zh: [
      '[新增] 新增「AI 学习助手」（顶栏入口）：支持多种主流 AI 服务商及自定义接入，您自行配置 API Key 即可使用，辅助解释初中数理化知识',
      '[优化] 首次使用先阅读并同意使用须知，再进入设置；Key 仅存本机浏览器、对话直连您所选的服务商、本站无后端不记录任何内容',
      '[优化] AI 会结合当前页面内容作答（如当前公式、实验、元素），模型列表在连接成功后自动获取；AI 内容仅供参考，请以教材和老师讲解为准',
      '[优化] 优化移动端竖屏视觉效果',
    ],
    en: [
      '[New] New "AI Assistant" (header entry): presets for popular AI providers plus a custom endpoint — configure your own API key for help with middle-school math, physics and chemistry',
      '[Improved] Read and accept the terms first, then configure; the key stays in your browser, chats go straight to your chosen provider, and this site has no backend and logs nothing',
      '[Improved] AI answers are grounded in the current page (formula, lab, element); the model list is fetched after a successful connection; output is for reference — trust the textbook and your teacher',
      '[Improved] Improved mobile portrait visuals',
    ],
  },
  {
    version: '0.14.0',
    date: '2026-08',
    zh: [
      '[新增] 首页新增「每日科学」板块：每天展示一位科学家的名言与小故事，可一键换一条，中英双语',
    ],
    en: [
      '[New] Homepage adds a "Daily Science" block: a scientist quote with a short story each day, shuffleable and bilingual',
    ],
  },
  {
    version: '0.13.1',
    date: '2026-08',
    zh: [
      '[修复] 修复串并联电路实验的结论反馈：答题后正确显示判定标记；优化实验视觉效果（灯泡点亮渐变、深色主题下液面颜色更清晰）',
    ],
    en: [
      '[Fixed] Fixed the conclusion feedback in the series-parallel circuits lab: the correctness mark now shows correctly after answering; polished lab visuals (smooth bulb glow, clearer liquid colors in dark theme)',
    ],
  },
  {
    version: '0.13.0',
    date: '2026-08',
    zh: [
      '[新增] 物理新增「物理公式速查」工具：29 个初中物理核心公式按力学/热学/光学/声学/电学分类，点开看公式、单位、适用条件与易错点；公式与常量双向关联——点公式里的相关常量直接跳到常量页（带数值），常量页也能反查用到它的公式',
    ],
    en: [
      '[New] Physics adds a "Physics Formulas" tool: 29 core formulas grouped by mechanics / thermal / optics / sound / electricity, each with units, conditions and pitfalls; formulas and constants are cross-linked both ways — tap a related constant in a formula to jump to it (with its value), and each constant shows the formulas that use it',
    ],
  },
  {
    version: '0.12.2',
    date: '2026-08',
    zh: [
      '[优化] 欧姆定律实验更贴近教材：探究流程按教材表述（保持 R 不变变电压 / 保持电压不变换 R），伏安法按教材操作（变阻器先调至最大保护电路再逐渐调小），电压表读数更准确；电路图符号对齐教科书（滑动变阻器斜向下箭头+接线端子）',
    ],
    en: [
      '[Improved] The Ohm\'s law lab is now closer to the textbook: exploration follows the textbook wording (fix R and vary V / fix V and swap R), the rheostat starts at maximum to protect the circuit, voltmeter readings are more accurate, and circuit symbols match the textbook (sliding rheostat with diagonal arrow and terminals)',
    ],
  },
  {
    version: '0.12.1',
    date: '2026-08',
    zh: [
      '[修复] 修复数学公式速查勾股定理配图：改为课本常见的「竖短横长」画法，三个正方形与三角形边长严格对应，大小比例更协调',
    ],
    en: [
      '[Fixed] Fixed the Pythagorean diagram in Math Formulas: now drawn in the textbook style with the shorter leg vertical, squares strictly matching each side length',
    ],
  },
  {
    version: '0.12.0',
    date: '2026-08',
    zh: [
      '[优化] 反馈更及时：实验/项目反馈提交后直达开发者；离线时自动保存，联网后自动补发',
    ],
    en: [
      '[Improved] Faster feedback delivery: experiment/project feedback reaches the developer directly, and is saved automatically when offline and re-sent once back online',
    ],
  },
  {
    version: '0.11.1',
    date: '2026-08',
    zh: [
      '[优化] 数学公式速查检索升级：可按公式符号（如 kx、π、l=）或章节简称（如「八下」「九上」）直接搜，英文名也能用关键词匹配，找到公式更容易',
    ],
    en: [
      '[Improved] Math Formulas search upgrade: look up by formula symbols (e.g. kx, π, l=) or chapter shorthand (e.g. "八下", "九上"), and English names now match by any keyword',
    ],
  },
  {
    version: '0.11.0',
    date: '2026-08',
    zh: [
      '[新增] 数学新增「数学公式速查」工具：19 个初中数学公式分类速览、随查随搜；点开看公式详解、直观配图与易错点提醒，还能一键跳去对应的函数探究',
      '[优化] 数学公式配图更严谨：函数图像与几何示意图均按教材规范绘制，圆、扇形等图示准确清晰',
      '[优化] 数学实验与公式说明统一为「探究」表述，和教材栏目保持一致',
    ],
    en: [
      '[New] Math adds a "Math Formulas" tool: 19 middle-school formulas at a glance with search; tap a card for the formula, a clear diagram, and common pitfalls, then jump straight to the related function exploration',
      '[Improved] Math diagrams are drawn to textbook standards: accurate function graphs and geometry figures, especially circles and sectors',
      '[Improved] Math labs and formula notes now use "exploration" wording, matching the textbook',
    ],
  },
  {
    version: '0.10.0',
    date: '2026-08',
    zh: [
      '[新增] 物理新增「物理常量速查」工具：常用常量与典型数值一表全览，支持分类筛选与检索，点开查看物理意义、应用场景与关联实验',
    ],
    en: [
      '[New] Physics adds a "Physics Constants" tool: common constants and typical values at a glance, with category filters and search; tap a card for meaning, usage, and related labs',
    ],
  },
  {
    version: '0.9.4',
    date: '2026-08',
    zh: [
      '[修复] 新版本更新一次点击即可到位',
    ],
    en: [
      '[Fixed] a new version now updates in place with a single tap',
    ],
  },
  {
    version: '0.9.3',
    date: '2026-08',
    zh: [
      '[修复] 有新版本时点一次刷新即更新到位（不再需要点两次）',
      '[优化] 元素读音按钮增加加载中/播放中状态提示',
      '[优化] 分享文案更丰富：实验分享带实验名与特色描述',
      '[优化] 图标与实验图优化：favicon 三形状更舒展，实验图线条统一、深色主题可读性提升',
        ],
    en: [
      '[Fixed] one tap on the update dot now refreshes to the latest version',
      '[Improved] Element pronunciation button shows loading/playing states',
      '[Improved] Richer share text: lab shares include the lab name and a highlight',
      '[Improved] Visual polish: roomier favicon shapes, unified stroke weights across experiments, better dark-theme readability',
    ],
  },
  {
    version: '0.9.2',
    date: '2026-08',
    zh: [
      '[新增] 实验页新增「返回学科」与「首页」双导航，浏览更方便',
      '[新增] 首页新增「随机探索」按钮，随机进入一个实验或工具，发现更多内容',
      '[修复] 修复点击版本号时误跳回首页的问题',
    ],
    en: [
      '[New] Lab pages now offer both "Back to subject" and "Home" navigation',
      '[New] New "Random explore" button on the homepage jumps to a random lab or tool',
      '[Fixed] Fixed version badge click accidentally navigating home',
    ],
  },
  {
    version: '0.9.1',
    date: '2026-08',
    zh: [
      '[优化] 元素实物照片移入「百科故事」页签，基础属性页更紧凑',
      '[优化] 超铀元素图片标注更严谨：97-104 号标注为示意图，105-118 号提示为人工合成元素（无实物照片）',
    ],
    en: [
      '[Improved] Element photos moved into the "Story" tab, keeping Properties compact',
      '[Improved] Superheavy element imagery is now labelled accurately: 97-104 shown as illustrations, 105-118 noted as synthetic elements without photos',
    ],
  },
  {
    version: '0.9.0',
    date: '2026-08',
    zh: [
      '[新增] 元素详情新增实物照片：104 个元素可查看真实外观，点击可放大',
      '[优化] 原子结构示意图优化：第一层电子环更容易点击，修复悬停时卡片晃动问题',
      '[优化] 反馈通道升级：提交的反馈可及时送达开发者，离线时自动保存、联网后补发',
    ],
    en: [
      '[New] Element details now show real photos for 104 elements, tappable to enlarge',
      '[Improved] Bohr diagram improvements: inner shell is easier to tap; fixed card jitter on hover',
      '[Improved] Feedback now reaches the developer promptly, saved automatically when offline and re-sent once back online',
    ],
  },
  {
    version: '0.8.1',
    date: '2026-08',
    zh: [
      '[修复] 修复在微信等内置浏览器中跟读只播放前几个元素读音的问题，连读更顺畅',
    ],
    en: [
      '[Fixed] Fixed sequential recitation audio stopping after the first few elements in in-app browsers such as WeChat',
    ],
  },
  {
    version: '0.8.0',
    date: '2026-08',
    zh: [
      '[新增] 元素周期表新增「中考跟读」：前 20 号元素、金属活动性顺序、常见元素三大必背清单，可调朗读次数与跟读间隔，逐元素连读并高亮对应格子',
      '[优化] 元素详情相对原子质量升级为国际标准原子量，数据更准确；无稳定同位素的元素明确标注质量数',
      '[新增] 原子结构示意图可点击/悬停电子层，查看每层电子数',
      '[优化] 元素读音改为内置语音：118 个元素离线发音；修正个别元素数据与类别',
      '[新增] 周期表页与实验入口支持一键分享，界面细节优化',
    ],
    en: [
      '[New] Periodic Table adds a "Recite" mode: three must-memorize lists (first 20 elements, activity series, common elements) with adjustable repeats and gaps, sequential audio with live cell highlighting',
      '[Improved] Atomic masses upgraded to international standard values for greater accuracy; elements without stable isotopes are clearly marked with mass numbers',
      '[New] Tap or hover a shell in the Bohr diagram to see its electron count',
      '[Improved] Element pronunciation now uses built-in offline audio: all 118 elements speak offline; some data and category fixes',
      '[New] Share buttons added to the periodic table and lab entries; UI polish',
    ],
  },
  {
    version: '0.7.0',
    date: '2026-08',
    zh: [
      '[优化] 元素周期表升级：元素详情新增原子结构示意图，并收录发现史与生活常见用途小百科',
    ],
    en: [
      '[Improved] Periodic Table upgraded: element details now include a Bohr-model diagram, along with a brief discovery-and-uses mini-wiki',
    ],
  },
  {
    version: '0.6.0',

    date: '2026-08',
    zh: [
      '[新增] 化学新增「元素周期表」工具：118 个元素一表全览，支持检索、查看元素信息、听中文读音',
    ],
    en: [
      '[New] Chemistry adds a Periodic Table tool: all 118 elements at a glance, with search, element details, and audio pronunciation',
    ],
  },
  {
    version: '0.5.0',

    date: '2026-08',
    zh: [
      '[新增] 新增版本更新提示：当有新版本时，顶部版本号旁会亮起呼吸灯圆点，点击即可刷新到最新版',
      '[优化] 部分样式与交互更新：页面细节更清爽、更顺手',
    ],
    en: [
      '[New] Added an update notice: when a new version is available, a breathing dot lights up beside the version number — tap it to refresh to the latest version',
      '[Improved] Polished some styles and interactions for a cleaner, smoother feel',
    ],
  },
  {
    version: '0.4.3',
    date: '2026-08',
    zh: [
      '[优化] 电解水更贴近教材：装置结构、电极与正负极标注更清晰',
      '[优化] 金属活动性的实验现象与反应过程更自然、更容易观察',
      '[修复] 修正一些实验细节，让操作与观察更顺畅',
    ],
    en: [
      '[Improved] Electrolysis now matches the textbook more closely: clearer apparatus, electrodes and polarity labels',
      '[Improved] Metal-activity reactions look more natural and are easier to observe',
      '[Fixed] Polished several experiment details for smoother operation',
    ],
  },
  {
    version: '0.4.2',
    date: '2026-08',
    zh: [
      '[优化] 电解水装置改为标准双管电解器：两支竖直玻璃管底部连通、电极插入水中，直流电源与导线在电解器外部上方',
    ],
    en: [
      '[Improved] Electrolysis now uses a standard two-tube cell: vertical tubes connected at the base, electrodes in the water, DC supply and wires placed above/outside the cell',
    ],
  },
  {
    version: '0.4.1',

    date: '2026-08',
    zh: [
      '[优化] 电解水改为标准 U 形玻璃管电解器：左右管底部连通、电极接直流电源、气体体积 H₂:O₂=2:1 清晰呈现',
      '[修复] 金属活动性修正：Al+CuSO₄ 反应后溶液变无色、试管改圆底、金属丝与析出物更真实',
      '[新增] 质量守恒三方案新增反应容器动画（锥形瓶加热铜粉、铁钉浸硫酸铜、碳酸钠与盐酸冒泡）',
    ],
    en: [
      '[Improved] Electrolysis now uses a standard U-shaped glass-tube cell: tubes connected at the base, electrodes to a DC supply, gas volume H₂:O₂ = 2:1 clearly shown',
      '[Fixed] Metal activity fixed: Al+CuSO₄ solution turns colorless, round-bottom tube, more realistic wire and deposit',
      '[New] Conservation of mass adds reaction-vessel visuals for all three schemes (flask + copper, iron in CuSO₄, carbonate + HCl bubbling)',
    ],
  },
  {
    version: '0.4.0',

    date: '2026-08',
    zh: [
      '[新增] 新增 2 个化学实验：电解水（正氧负氢、体积比 2:1）、金属活动性（Al > Cu > Ag 置换反应）',
      '[优化] 微观动画支持可控播放：播放/暂停、上一步/下一步步进、重播与阶段指示，便于课堂逐步讲解',
    ],
    en: [
      '[New] Added 2 chemistry labs: electrolysis of water (O₂ and H₂ in a 2:1 ratio) and metal activity (Al > Cu > Ag displacement)',
      '[Improved] Micro-animation now has controlled playback: play/pause, step back/forward, replay, and phase indicator for classroom teaching',
    ],
  },
  {
    version: '0.3.1',

    date: '2026-08',
    zh: [
      '[优化] 参数标签按教材原样显示：一次函数 k、b，二次函数 a、b、c，反比例 k 等小写',
    ],
    en: [
      '[Improved] Parameter labels follow the textbook: linear k, b; quadratic a, b, c; inverse k — all lowercase',
    ],
  },
  {
    version: '0.3.0',

    date: '2026-08',
    zh: [
      '[优化] 函数实验更贴合教材：一次函数/二次函数参数范围与坐标轴范围加大，反比例步进调细',
      '[新增] 一次函数新增「函数类型标注」：k=0 提示常函数非一次函数，b=0 标注正比例函数特例',
      '[新增] 圆的性质新增圆心角 ∠BOC 与圆周角 ∠BPC 实时度数对比，直观呈现「圆周角 = 圆心角一半」',
    ],
    en: [
      '[Improved] Function labs now match the textbook more closely: wider parameter and axis ranges for linear/quadratic, finer steps for inverse',
      '[New] Linear functions now label the function type: k=0 shows a constant function (not linear), b=0 marks a direct-proportion special case',
      '[New] Circle lab adds a live central-angle ∠BOC vs inscribed-angle ∠BPC comparison, showing "inscribed angle = half central angle"',
    ],
  },
  {
    version: '0.2.0',
    date: '2026-08',
    zh: [
      '[新增] 每个实验页标题旁新增分享按钮：一键分享该实验（二维码 / 系统分享 / 复制链接），并针对微信给出转发引导',
      '[优化] 电路图更贴近真实实验：电压表的并联引线改为「接上才显示」，默认不再有悬空的引线',
      '[修复] 修正圆周角定理的证明步骤（补充外角定理推导）',
    ],
    en: [
      '[New] Each lab page now has a share button next to the title: share that lab via QR / native share / copy link, with WeChat forwarding guidance',
      '[Improved] Circuit diagrams match real experiments: voltmeter leads now appear only when attached — no more dangling wires by default',
      '[Fixed] Fixed the inscribed-angle theorem proof (added the exterior-angle derivation)',
    ],
  },
  {
    version: '0.1.0',
    date: '2026-08',
    zh: [
      '[新增] 新增 4 个物理实验：浮力（阿基米德原理）、杠杆的平衡条件、压强、滑轮',
      '[优化] 数学实验升级：圆的性质新增证明步骤引导，函数类补充代数推导，养成「观察 → 猜想 → 证明」的思考习惯',
      '[优化] 欧姆定律更贴合教材伏安法：滑动变阻器调压',
    ],
    en: [
      '[New] Added 4 physics labs: Buoyancy (Archimedes\' principle), Lever balance, Pressure, and Pulleys',
      '[Improved] Math labs upgraded: circle properties now guide proof steps; function labs add algebraic derivation — building an observe → conjecture → prove loop',
      '[Improved] Ohm\'s law now matches the textbook voltmeter-ammeter method: rheostat adjusts voltage',
    ],
  },
  {
    version: '0.0.1',
    date: '2026-08',
    zh: [
      '[优化] 优化触屏与点击操作：开关、按钮、滑块都更容易点中和拖动',
      '[优化] 家庭电路的开关、灯泡等元件在平板上操作更跟手',
      '[修复] 修正若干交互细节，让课堂演示与个人操作更顺滑',
    ],
    en: [
      '[Improved] Improved touch & tap experience: switches, buttons and sliders are easier to tap and drag',
      '[Improved] Household-circuit components (switches, bulbs) respond better on tablets',
      '[Fixed] Refined interaction details for smoother classroom demo and personal use',
    ],
  },
  {
    version: '0.0.0',
    date: '2026-07',
    zh: [
      '项目起步，搭建数字实验平台基础框架',
      '[新增] 首发完整版：覆盖数学、物理、化学三大科目共 9 个探究实验',
      '[新增] 每个实验采用「预测 → 探索 → 结论」三幕式，鼓励先猜想再验证',
      '[新增] 家庭电路改为真实的交流电逻辑：火线、零线、接地三线清晰呈现',
      '[新增] 支持中英双语、深浅主题，课堂投影与个人使用都舒适',
      '[新增] 可安装到手机/电脑桌面，离线也能用',
      '[新增] 支持一键分享、二维码分享，方便同学交流',
      '[新增] 可保存到本机，无需账号、数据不上传',
    ],
    en: [
      'Project inception: basic framework of the digital lab platform',
      '[New] First full release: 9 inquiry labs across Math, Physics and Chemistry',
      '[New] Every lab follows a Predict → Explore → Conclude flow that encourages guessing before verifying',
      '[New] Household circuit now uses real AC logic: live, neutral and earth wires clearly shown',
      '[New] Bilingual (zh/en) and light/dark themes, comfortable for classroom projection and personal use',
      '[New] Installable to your device home screen and usable offline',
      '[New] One-tap and QR-code sharing for easy exchange with classmates',
      '[New] Saves locally — no account, no uploads',
    ],
  },
];
