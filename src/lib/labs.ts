/**
 * @license
 * SPDX-License-Identifier: AGPL-3.0
 *
 * 实验注册表：集中登记所有实验（元信息 + 图标 + 组件），供路由与科目页消费。
 *
 * 新增实验流程：
 *   1) 在 src/labs/<subject>/<Name>.tsx 写好实验组件；
 *   2) 在此 import 并在 labs 数组登记（id、所属学科、中英文名、图标、组件）。
 * 系统会自动接入 /lab/:labId 路由与对应科目页的实验列表。
 *
 * ⚠️ 结构警示：vite.config.ts 的 parseLabs() 用正则解析本文件的字段生成
 * llms.txt / sitemap.xml（GEO 产物）。修改本文件的字段名/结构时，
 * 必须同步检查并更新 vite.config.ts 中的对应正则，否则 GEO 产物会静默劣化。
 *
 * 隐藏实验：从 labs 数组移除即可（文件保留在 src/labs/ 下）。
 * 当前隐藏：pythagorean（勾股定理）——实验流程已转向函数类三幕式探究。
 */
import { lazy, type ComponentType, type LazyExoticComponent } from 'react';
import type { SubjectId } from './subjects';
import type { LabIconProps } from '../components/ui/LabIcon';
import { SimilarityIcon, PolygonIcon, ConstructionIcon, TriangleIcon, ParabolaIcon, HyperbolaIcon, TrigIcon, OhmIcon, NeutralizationIcon, LinearIcon, CircuitsIcon, CircuitBenchIcon, LensIcon, CircleIcon, MassIcon, BuoyancyIcon, LeverIcon, PressureIcon, PulleyIcon, ElectrolysisIcon, MetalIcon } from '../components/ui/LabIcon';
import CircuitEngineBadge from '../labs/physics/circuit-bench/CircuitEngineBadge';

/**
 * 实验组件一律按路由懒加载：
 *   - 主入口只保留注册表元信息，不再带上各实验的代码与各页 GEO JSON；
 *   - 每个实验（含它自己 content/ 下的 JSON）落在独立 chunk，进入实验页才下载。
 * 注册表只读取元信息（名称/图标/描述），组件字段只有 LabPage 真正渲染时才会求值。
 */
const Quadratic = lazy(() => import('../labs/math/Quadratic'));
const Inverse = lazy(() => import('../labs/math/Inverse'));
const Linear = lazy(() => import('../labs/math/Linear'));
const Ohm = lazy(() => import('../labs/physics/Ohm'));
const Circuits = lazy(() => import('../labs/physics/Circuits'));
const CircuitBench = lazy(() => import('../labs/physics/circuit-bench/CircuitBench'));
const Neutralization = lazy(() => import('../labs/chemistry/Neutralization'));
const Lens = lazy(() => import('../labs/physics/Lens'));
const Circle = lazy(() => import('../labs/math/Circle'));
const Congruence = lazy(() => import('../labs/math/Congruence'));
const Similarity = lazy(() => import('../labs/math/Similarity'));
const PolygonPi = lazy(() => import('../labs/math/PolygonPi'));
const Construction = lazy(() => import('../labs/math/Construction'));
const Trig = lazy(() => import('../labs/math/Trig'));
const MassConservation = lazy(() => import('../labs/chemistry/MassConservation'));
const Buoyancy = lazy(() => import('../labs/physics/Buoyancy'));
const Lever = lazy(() => import('../labs/physics/Lever'));
const Pressure = lazy(() => import('../labs/physics/Pressure'));
const Pulley = lazy(() => import('../labs/physics/Pulley'));
const Electrolysis = lazy(() => import('../labs/chemistry/Electrolysis'));
const MetalActivity = lazy(() => import('../labs/chemistry/MetalActivity'));

export interface LabCardMeta {
  /** 教材定位（第 5 项为章节） */
  grade: { zh: string; en: string };
  /** 核心公式或一句话学科要义（Unicode 纯文本：避免内嵌 KaTeX 的双反斜杠坑，卡片内也更紧凑） */
  formula: string;
  /**
   * 是否由 C++ / WebAssembly 计算核驱动（全站七处：欧姆定律 / 凸透镜成像 / 二次函数 /
   * 反比例函数 / 酸碱中和 / 浮力，以及经线性求解核的电学工作台）。
   * 判据是「该实验的算式真的走 stem-engine 门面」，不是「能挂徽标」——
   * 没接入门面的实验不得标 core，否则卡片上的 C++ 芯片就是假的。
   */
  core?: boolean;
  /**
   * 条目性质：标准三幕式实验（缺省）或专业仿真工具台。
   * 工具台不设阶段锁定，列表页用独立徽标与「专业沙盒」说明和其他实验区分。
   */
  kind?: 'lab' | 'tool';
}

export interface LabMeta {
  /** 路由 id，如 'quadratic' → /lab/quadratic */
  id: string;
  /** 规范路由（可选）。有值时入口链接走这里，/lab/:id 仍保持兼容 */
  path?: string;
  subjectId: SubjectId;
  name: { zh: string; en: string };
  /** 一句话描述（首页展示用） */
  description: { zh: string; en: string };
  /** 结构化实验知识（AI 助手系统提示词注入用：目的/操作/规律/考点） */
  aiKnowledge?: string;
  /** 实验级图标（区分于科目图标） */
  icon: ComponentType<LabIconProps>;
  /** 实验组件（懒加载），由 LabPage 在 Suspense 内渲染 */
  component: LazyExoticComponent<ComponentType>;
  /**
   * 页面页头右侧的状态徽标（可选），如工作台的 C++ / JS 计算核标识。
   * 挂在标准实验页头的动作簇末尾，实验自身不再重复渲染一份。
   */
  headerBadge?: ComponentType;
  /** 领域分类（首页学科展开 tab，按教材领域组织） */
  category: LabCategoryId;
  /** 科目页卡片徽标（教材 / 核心公式 / C++ 核）；缺省时卡片退化为「标题 + 描述」 */
  meta?: LabCardMeta;
  /** 新增实验灰度标记：学科页默认隐藏，开启 Beta 预览后展示 */
  beta?: boolean;
}

/** 领域分类 id：函数/几何（数学）、电学/力学/光学（物理）、物质变化/金属与酸碱（化学） */
export type LabCategoryId =
  | 'function'
  | 'geometry'
  | 'electric'
  | 'mechanics'
  | 'optics'
  | 'matterChange'
  | 'metalAcid';

/** 各学科的分类顺序表（首页 tab 显示顺序；分类数 ≥2 时显示 tab 行） */
export const labCategories: Record<SubjectId, { id: LabCategoryId; zh: string; en: string }[]> = {
  math: [
    { id: 'function', zh: '函数', en: 'Functions' },
    { id: 'geometry', zh: '几何', en: 'Geometry' },
  ],
  physics: [
    { id: 'electric', zh: '电学', en: 'Electricity' },
    { id: 'mechanics', zh: '力学', en: 'Mechanics' },
    { id: 'optics', zh: '光学', en: 'Optics' },
  ],
  chemistry: [
    { id: 'matterChange', zh: '物质变化', en: 'Matter & Change' },
    { id: 'metalAcid', zh: '金属与酸碱', en: 'Metals & Acids/Bases' },
  ],
};

export const labs: LabMeta[] = [
  {
    id: 'quadratic',
    subjectId: 'math',
    name: { zh: '二次函数', en: 'Quadratic Functions' },
    description: { zh: '探究 a、b、c 对抛物线开口与位置的影响', en: 'Explore how a, b, c shape the parabola' },
    aiKnowledge: '实验目的：探究二次函数 y=ax²+bx+c 中 a、b、c 三个参数对抛物线的影响。操作要点：拖动滑块分别改变 a、b、c，观察图像变化；参数区可在「一般式 y=ax²+bx+c」与「顶点式 y=a(x-h)²+k」两种写法间切换，顶点式下用 a、h、k 三个滑块直接控制开口与顶点位置（顶点就是 (h,k)，h 左加右减、k 上加下减），切换写法时图像不跳变；另有顶点式平移三步演示（y=x² → y=(x-1)² → y=(x-1)²+2）。关键规律：a 决定开口方向与宽窄（a>0 开口向上、|a| 越大开口越窄）；b 影响对称轴位置（对称轴位置由画布观察归纳）；c 决定与 y 轴交点 (0,c)。考点：配方法化顶点式、顶点坐标公式、对称轴。',
    icon: ParabolaIcon,
    component: Quadratic,
    category: 'function',
    meta: {
      grade: { zh: '人教版 九上第22章', en: 'PEP · G9 Ch.22' },
      formula: 'y = ax² + bx + c',
      core: true,
    },
  },
  {
    id: 'inverse',
    subjectId: 'math',
    name: { zh: '反比例函数', en: 'Inverse Variation' },
    description: { zh: '观察 k 值变化对双曲线形状与位置的影响', en: 'See how k changes the hyperbola' },
    aiKnowledge: '实验目的：观察反比例函数 y=k/x 中 k 值变化对双曲线形状与位置的影响。操作要点：拖动滑块改变 k，观察双曲线变化；图像关于原点对称，分居一、三象限（k>0）或二、四象限（k<0）。关键规律：|k| 越大曲线离原点越远；渐近线为 x=0 与 y=0。考点：反比例函数图像特征、k 的几何意义。',
    icon: HyperbolaIcon,
    component: Inverse,
    category: 'function',
    meta: {
      grade: { zh: '人教版 九上第26章', en: 'PEP · G9 Ch.26' },
      formula: 'y = k / x',
      core: true,
    },
  },
  {
    id: 'linear',
    subjectId: 'math',
    name: { zh: '一次函数', en: 'Linear Functions' },
    description: { zh: '理解 k 与 b 如何决定直线的走向与截距', en: 'Understand how k and b define a line' },
    aiKnowledge: '实验目的：理解一次函数 y=kx+b 中 k 与 b 如何决定直线的走向与截距。操作要点：拖动滑块分别改变 k、b，观察直线变化。关键规律：k 是斜率，k>0 直线上升、k<0 直线下降，|k| 越大越陡；b 是纵截距，直线与 y 轴交于 (0,b)。考点：两点法画直线、k 与 b 的几何意义、函数与方程。',
    icon: LinearIcon,
    component: Linear,
    category: 'function',
    meta: {
      grade: { zh: '人教版 八下第19章', en: 'PEP · G8 Ch.19' },
      formula: 'y = kx + b',
    },
  },
  {
    id: 'ohm',
    subjectId: 'physics',
    name: { zh: '欧姆定律', en: "Ohm's Law" },
    description: { zh: '探究电流与电压、电阻的定量关系', en: 'Explore I = U/R through interactive circuits' },
    aiKnowledge: '实验目的：探究电流与电压、电阻的定量关系（欧姆定律 I=U/R）。操作要点：连接电路后调节滑动变阻器或电源电压，读取电流表与电压表示数；改变电阻重复测量。关键规律：导体电阻一定时电流与电压成正比；电压一定时电流与电阻成反比。考点：欧姆定律公式与变形、伏安法测电阻、串联分压并联分流。',
    icon: OhmIcon,
    component: Ohm,
    category: 'electric',
    meta: {
      grade: { zh: '苏科版 九上', en: 'SJ · G9' },
      formula: 'I = U / R',
      core: true,
    },
  },
  {
    id: 'circuits',
    subjectId: 'physics',
    name: { zh: '串并联电路', en: 'Series & Parallel Circuits' },
    description: { zh: '对比串联与并联的电流、电压分配规律', en: 'Compare current and voltage in series vs parallel' },
    aiKnowledge: '实验目的：对比串联与并联电路中电流、电压的分配规律。操作要点：分别连接串联、并联电路，点击开关控制通断，读取各支路电流表与电压表示数。关键规律：串联电路电流处处相等、总电压等于各用电器电压之和；并联电路各支路电压相等、干路电流等于各支路电流之和。考点：串并联电路特点、电路识别与画图。',
    icon: CircuitsIcon,
    component: Circuits,
    category: 'electric',
    meta: {
      grade: { zh: '苏科版 九上', en: 'SJ · G9' },
      formula: '串联 I = I₁ = I₂｜并联 I = I₁ + I₂',
    },
  },
  {
    id: 'circuit-bench',
    path: '/circuit-bench',
    subjectId: 'physics',
    name: { zh: '电学工作台', en: 'Circuit Workbench' },
    description: { zh: '自由连线 · 读表 · 数据拟合', en: 'Wire · meters · curve fit' },
    aiKnowledge: '工具定位：这是一个专业电学仿真工作台，不是按步骤锁定的三幕式实验。八个经典预设（串并联、欧姆定律、小灯泡伏安特性、惠斯通电桥、短路与保险丝、焦耳定律、影响电阻大小的因素、空白沙盒）只是起点，学生可随时加删元件、自由改线。操作要点：点两个接线柱完成连线，双击开关或点检查器切换通断；画布卡顶栏可运行/暂停仿真、撤销/重做、清空与适配画布；选中元件或导线时，画布右上角浮出检查器，实时显示读数与故障并可旋转、换极性、删除，画布下方测量面板手动记录读数、作最小二乘拟合并导出 CSV。关键规律：串联电流处处相等、电压按电阻分配；并联各支路电压相等、干路电流为支路之和；I=U/R；小灯泡灯丝电阻随温度升高而增大；R=ρL/S；Q=I²Rt。考点：电路连接与故障判断、电表量程与接法、伏安法测电阻、电桥平衡条件、保险丝作用。',
    icon: CircuitBenchIcon,
    component: CircuitBench,
    headerBadge: CircuitEngineBadge,
    category: 'electric',
    meta: {
      grade: { zh: '苏科版 九上 · 专业工具', en: 'SJ · G9 pro tool' },
      formula: 'I = U / R｜P = UI｜Q = I²Rt',
      core: true,
      kind: 'tool',
    },
  },
  {
    id: 'lens',
    subjectId: 'physics',
    name: { zh: '凸透镜成像', en: 'Convex Lens Imaging' },
    description: { zh: '调节物距，观察倒立/正立、放大/缩小的像', en: 'Adjust object distance to see real and virtual images' },
    aiKnowledge: '实验目的：调节物距，观察凸透镜成像的倒立/正立、放大/缩小、实像/虚像规律。操作要点：移动蜡烛（物体）位置，观察光屏上像的变化；比较物距 u 与焦距 f、二倍焦距 2f 的关系。关键规律：u>2f 成倒立缩小实像（照相机）；f<u<2f 成倒立放大实像（投影仪）；u<f 成正立放大虚像（放大镜）。考点：凸透镜成像规律表、物近像远像变大。',
    icon: LensIcon,
    component: Lens,
    category: 'optics',
    meta: {
      grade: { zh: '苏科版 八上第3章', en: 'SJ · G8 Ch.3' },
      formula: '1 / u + 1 / v = 1 / f',
      core: true,
    },
  },
  {
    id: 'circle',
    subjectId: 'math',
    name: { zh: '圆的性质', en: 'Circle Properties' },
    description: { zh: '拖拽验证垂径定理、圆周角定理与直径对直角', en: 'Drag to verify chord and inscribed angle theorems' },
    aiKnowledge: '实验目的：拖拽验证垂径定理、圆周角定理与直径所对圆周角为直角。操作要点：拖动圆上的点改变位置，观察线段与角度关系变化；验证 CD⊥AB 时 AE=EB（垂径定理）；同弧所对圆周角相等，∠BPC=∠BQC；直径所对圆周角 ∠BOC=180° 时对应圆周角为 90°。考点：垂径定理、圆周角定理及推论、弧弦圆心角关系。',
    icon: CircleIcon,
    component: Circle,
    category: 'geometry',
    meta: {
      grade: { zh: '人教版 九上第24章', en: 'PEP · G9 Ch.24' },
      formula: '垂径定理：直径所对圆周角 = 90°',
    },
  },
  {
    id: 'congruence',
    subjectId: 'math',
    name: { zh: '三角形全等', en: 'Triangle Congruence' },
    description: { zh: '按一组条件重画三角形，叠合验证 SSS/SAS/ASA/AAS/HL 与 SSA 反例', en: 'Rebuild a triangle from given parts and overlap it to test each congruence criterion' },
    aiKnowledge: '实验目的：探究判定两个三角形全等的条件，理解 SSA 为什么不能判定。操作要点：在六组条件（SSS/SAS/ASA/AAS/HL/SSA）之间切换，系统会按所选条件用同一组边角重新画一个三角形，点「叠合」把它平移旋转到基准三角形上；能完全重合说明这组条件能唯一确定形状，合不上说明还有别的解。SSA 条件下可点「另一个解」，拿到同样满足条件却形状不同的三角形——这就是反例。关键规律：SSS、SAS、ASA、AAS、HL 都能判定全等（HL 仅限直角三角形）；SSA 不能，因为同一个角和两条边可能对应两个不同的三角形。考点：全等三角形的判定方法、SSA 反例、对应顶点顺序书写。',
    icon: TriangleIcon,
    component: Congruence,
    category: 'geometry',
    beta: true,

  },
  {
    id: 'similarity',
    subjectId: 'math',
    name: { zh: '相似与位似', en: 'Similarity & Homothety' },
    description: { zh: '拖位似中心与顶点、拉位似比，探索周长比 |k| 与面积比 k²', en: 'Drag the centre and vertices, change the ratio, and discover |k| and k²' },
    aiKnowledge: '实验目的：探究位似变换中周长比、面积比与位似比 k 的关系，以及对应点与位似中心的共线关系。操作要点：拖动位似中心 O 或三角形顶点，拖动「位似比 k」滑块（可取负值），画布实时画出位似像，对应点之间用虚线相连；「量一量」表把实测值与理论值并排显示。关键规律：位似图形一定相似，对应边比与周长比都等于 |k|，面积比等于 k²（面积比是周长比的平方）；每一对对应点与位似中心共线；k<0 时像落在 O 的另一侧，等价于先绕 O 旋转 180° 再按 |k| 缩放。考点：位似图形与相似图形的关系、周长比与面积比、位似中心与对应点共线。',
    icon: SimilarityIcon,
    component: Similarity,
    category: 'geometry',
    beta: true,

  },
  {
    id: 'polygon-pi',
    subjectId: 'math',
    name: { zh: '割圆术', en: 'Circle-Cutting (π)' },
    description: { zh: '边数一路翻倍，用内接与外切正多边形夹逼出 π', en: 'Double the sides and squeeze π between inscribed and circumscribed polygons' },
    aiKnowledge: '实验目的：用割圆术理解 π 的逼近，体会「用能算的直边逼近不能直接量的曲线」这一极限思想。操作要点：拖动「边数 n」滑块（3→192，翻倍式递进）或点「边数翻倍」，画布实时画出半径 1 的圆与其内接正多边形，可另开外切正多边形与半径辅助线；读数表把「多边形算得 / 圆的值 / 差」并排显示。关键规律：内接正 n 边形边长 2r sin(π/n)、周长 2nr sin(π/n)、面积 (n/2)r² sin(2π/n)；边数越多，内接周长与面积越接近圆的 2πr 与 πr²，但永远偏小；外切正多边形永远偏大；两者把圆夹在中间，所以「周长÷直径」越来越接近 π。刘徽用正 96 边形得 π≈3.14。考点：正多边形与圆、弧长与扇形面积、π 的意义、逼近思想。',
    icon: PolygonIcon,
    component: PolygonPi,
    category: 'geometry',
    beta: true,

  },
  {
    id: 'construction',
    subjectId: 'math',
    name: { zh: '尺规作图', en: 'Ruler & Compass' },
    description: { zh: '只有直尺和圆规，亲手作出垂直平分线、中点与角平分线', en: 'Construct perpendicular bisectors, midpoints and angle bisectors with only a straightedge and compass' },
    aiKnowledge: '实验目的：理解尺规作图为什么能在没有刻度的条件下作出精确图形，掌握五种基本作图。操作要点：只能用两件事——直尺过两点作直线、圆规以某点为圆心过另一点作圆；每作一个图形，它与已有图形的交点会自动出现，可以继续用这些交点作图；撤销/重来可随时回退。四关目标分别是线段 AB 的垂直平分线、线段 AB 的中点、∠AOB 的平分线、过直线 AB 外一点 P 作 AB 的垂线，判定看几何命题是否成立，步数只作参考不评分。关键规律：圆规画出的圆是「到圆心距离相等的点的集合」，两个等半径圆的交点同时到两个圆心等距，因而落在连心线的垂直平分线上；线段垂直平分线上的点到两端距离相等，角平分线上的点到两边距离相等。考点：五种基本作图、线段垂直平分线与角平分线的性质与判定、尺规作图的规范性。',
    icon: ConstructionIcon,
    component: Construction,
    category: 'geometry',
    beta: true,

  },
  {
    id: 'trig',
    subjectId: 'math',
    name: { zh: '三角函数', en: 'Trigonometric Functions' },
    description: { zh: '拖动锐角与斜边，观察 sin、cos、tan、cot 的比值如何保持或变化', en: 'Drag the acute angle and hypotenuse to see how sin, cos, tan and cot behave' },
    aiKnowledge: '实验目的：在直角三角形与单位圆中理解正弦、余弦、正切、余切的定义和变化规律。操作要点：直角三角形模式下拖动锐角顶点或滑块改变 θ（5°–85°）与斜边 c，可点 30°/45°/60° 快速取特殊角，也可拖动顶点；点画布上的 ∠A、∠B 圆弧可切换参考角，虚线小三角形演示同角缩放时比值不变。单位圆模式拖圆周上的点改变 0°–360° 的角，终边交单位圆得 sin、cos，延长到 x=1 的切线得 tan，交 y=1 的切线得 cot，右侧正弦波形同步移动；另有「小角近似」「切线斜率」两个开关。关键规律：sinA = 对边/斜边、cosA = 邻边/斜边、tanA = 对边/邻边、cotA = 邻边/对边；同角缩放时四组比值不变；sin²A + cos²A = 1，tanA·cotA = 1，sinA = cos(90°−A)；30°/45°/60° 有精确根式；tan 在 90°+180°k、cot 在 180°k 处无意义；小角时 sinθ < θ < tanθ 且 sinθ/θ → 1；sin 波形切线斜率等于 cosθ。考点：锐角三角函数定义、特殊角函数值、同角三角函数关系、互余两角关系、单位圆与弧度制。',
    icon: TrigIcon,
    component: Trig,
    category: 'function',
    meta: {
      grade: { zh: '人教版 九下第28章 · 拓展', en: 'PEP · G9 Ch.28 · Extension' },
      formula: 'sin A = a / c',
    },
  },
  {
    id: 'mass-conservation',
    subjectId: 'chemistry',
    name: { zh: '质量守恒定律', en: 'Conservation of Mass' },
    description: { zh: '三个方案对比验证化学反应前后质量不变', en: 'Three experiments proving mass is conserved' },
    aiKnowledge: '实验目的：通过三个方案对比验证化学反应前后质量不变（质量守恒定律）。操作要点：分别在敞口/密闭/有气体生成的条件下进行反应，称量反应前后总质量。关键规律：化学反应前后原子种类、数目、质量不变，所以总质量守恒；有气体生成时须在密闭容器中称量。考点：质量守恒定律的实质、实验方案设计。',
    icon: MassIcon,
    component: MassConservation,
    category: 'matterChange',
    meta: {
      grade: { zh: '人教版 九上第5单元', en: 'PEP · G9 Unit 5' },
      formula: 'm(反应物) = m(生成物)',
    },
  },
  {
    id: 'neutralization',
    subjectId: 'chemistry',
    name: { zh: '酸碱中和', en: 'Acid-Base Titration' },
    description: { zh: '滴定实验观察 pH 突跃与指示剂颜色变化', en: 'Titrate to see the pH jump and indicator color shift' },
    aiKnowledge: '实验目的：滴定实验观察酸碱中和过程中 pH 突跃与指示剂颜色变化。操作要点：向酸中滴加碱液（或反之），实时观察 pH 变化曲线与指示剂颜色；到达终点时 pH≈7。关键规律：中和反应 H⁺+OH⁻=H₂O；酚酞遇碱变红、遇酸不变色；pH 在终点附近发生突跃。考点：中和反应实质、pH 曲线、指示剂选择。',
    icon: NeutralizationIcon,
    component: Neutralization,
    category: 'metalAcid',
    meta: {
      grade: { zh: '人教版 九下第十单元', en: 'PEP · G9 Unit 10' },
      formula: 'H⁺ + OH⁻ = H₂O',
      core: true,
    },
  },
  {
    id: 'buoyancy',
    subjectId: 'physics',
    name: { zh: '浮力', en: 'Buoyancy' },
    description: { zh: '探究阿基米德原理：浮力与排开液体体积、液体密度的关系', en: 'Explore Archimedes\' principle: buoyancy vs displaced volume and liquid density' },
    aiKnowledge: '实验目的：探究阿基米德原理——浮力与排开液体体积、液体密度的关系。操作要点：改变物体浸入液体的体积或更换液体，读取弹簧测力计示数变化。关键规律：浮力与排开液体体积、液体密度的关系（由画布观察归纳）；完全浸没后排开体积不变，浮力不再随深度增大；部分浸入时浮力随浸入体积增大而增大。考点：阿基米德原理、浮沉条件、浮力计算。',
    icon: BuoyancyIcon,
    component: Buoyancy,
    category: 'mechanics',
    meta: {
      grade: { zh: '苏科版 九上第9章', en: 'SJ · G9 Ch.9' },
      formula: 'F浮 = ρ液 g V排',
      core: true,
    },
  },
  {
    id: 'lever',
    subjectId: 'physics',
    name: { zh: '杠杆', en: 'Levers' },
    description: { zh: '探究杠杆的平衡条件 F₁l₁=F₂l₂，认识省力/费力/等臂杠杆', en: 'Explore the lever balance condition F₁l₁=F₂l₂ and effort-saving/requiring levers' },
    aiKnowledge: '实验目的：探究杠杆平衡条件 F₁l₁=F₂l₂，认识省力/费力/等臂杠杆。操作要点：调节杠杆两端钩码数量与力臂，使杠杆平衡并记录数据。关键规律：动力×动力臂=阻力×阻力臂；l₁>l₂ 省力费距离（如撬棍），l₁<l₂ 费力省距离（如镊子），l₁=l₂ 等臂（如天平）。考点：杠杆平衡条件实验、三类杠杆识别。',
    icon: LeverIcon,
    component: Lever,
    category: 'mechanics',
    meta: {
      grade: { zh: '苏科版 九上第11章', en: 'SJ · G9 Ch.11' },
      formula: 'F₁l₁ = F₂l₂',
    },
  },
  {
    id: 'pressure',
    subjectId: 'physics',
    name: { zh: '压强', en: 'Pressure' },
    description: { zh: '探究压强 p=F/S 与压力、受力面积的关系', en: 'Explore pressure p=F/S vs force and contact area' },
    aiKnowledge: '实验目的：探究压强 p=F/S 与压力、受力面积的关系。操作要点：改变压力大小或受力面积，观察压强计/形变程度变化。关键规律：压力一定时受力面积越小压强越大；受力面积一定时压力越大压强越大。考点：压强定义式、增大减小压强的方法。',
    icon: PressureIcon,
    component: Pressure,
    category: 'mechanics',
    meta: {
      grade: { zh: '苏科版 九上第9章', en: 'SJ · G9 Ch.9' },
      formula: 'p = F / S',
    },
  },
  {
    id: 'pulley',
    subjectId: 'physics',
    name: { zh: '滑轮', en: 'Pulleys' },
    description: { zh: '探究定滑轮与动滑轮的特点', en: 'Explore fixed and movable pulleys' },
    aiKnowledge: '实验目的：探究定滑轮与动滑轮的特点。操作要点：分别使用定滑轮、动滑轮提升重物，比较拉力与重物重力的关系及移动距离。关键规律：定滑轮不省力但改变力的方向；动滑轮省一半力但不改变方向、费距离；滑轮组兼顾两者。考点：滑轮与滑轮组特点、n 段绳子判断、机械效率。',
    icon: PulleyIcon,
    component: Pulley,
    category: 'mechanics',
    meta: {
      grade: { zh: '苏科版 九上第11章', en: 'SJ · G9 Ch.11' },
      formula: '定滑轮 F = G｜动滑轮 F = G / 2',
    },
  },
  {
    id: 'electrolysis',
    subjectId: 'chemistry',
    name: { zh: '电解水', en: 'Electrolysis of Water' },
    description: { zh: '电解水观察正氧负氢，体积比 2:1，探究水的组成', en: 'Electrolyze water to see O₂ and H₂ in a 2:1 ratio and explore water\'s composition' },
    aiKnowledge: '实验目的：电解水观察正氧负氢、体积比 2:1，探究水的组成。操作要点：接通直流电源，观察两电极产生气泡，比较正负极气体体积并检验气体。关键规律：正极产生氧气（使带火星木条复燃）、负极产生氢气（可点燃）；体积比 H₂:O₂=2:1；水由氢、氧元素组成。考点：电解水实验现象与结论、水的组成。',
    icon: ElectrolysisIcon,
    component: Electrolysis,
    category: 'matterChange',
    meta: {
      grade: { zh: '人教版 九上第四单元 课题2', en: 'PEP · G9 Unit 4.2' },
      formula: '2H₂O → 2H₂↑ + O₂↑（体积比 2 : 1）',
    },
  },
  {
    id: 'metal-activity',
    subjectId: 'chemistry',
    name: { zh: '金属活动性', en: 'Metal Activity' },
    description: { zh: '置换反应验证 Al > Cu > Ag 的金属活动性顺序', en: 'Use displacement reactions to verify the activity order Al > Cu > Ag' },
    aiKnowledge: '实验目的：通过置换反应验证 Al > Cu > Ag 的金属活动性顺序。操作要点：将铝片放入硫酸铜溶液、铜片放入硝酸银溶液，观察反应现象；设计对比实验排除干扰。关键规律：活动性强的金属能把弱的从其盐溶液中置换出来；Al>Cu>Ag。考点：金属活动性顺序应用、置换反应判断。',
    icon: MetalIcon,
    component: MetalActivity,
    category: 'metalAcid',
    meta: {
      grade: { zh: '人教版 九下第八单元 课题2', en: 'PEP · G9 Unit 8.2' },
      formula: 'K Ca Na Mg Al Zn Fe Sn Pb (H) Cu Hg Ag Pt Au',
    },
  },
];

/** id → 实验元信息 的快速索引。 */
export const labMap: Record<string, LabMeta> = Object.fromEntries(labs.map((lab) => [lab.id, lab]));

/** 规范路径 → 实验元信息（无 path 的实验仍只走 /lab/:id）。 */
export const labPathMap: Record<string, LabMeta> = Object.fromEntries(
  labs.filter((lab) => !!lab.path).map((lab) => [lab.path as string, lab]),
);

/** 实验入口链接：优先规范路径，未迁移的实验继续用 /lab/:id。 */
export function labHref(lab: LabMeta): string {
  return lab.path ?? `/lab/${lab.id}`;
}

/** 从 pathname 反查实验：先查规范路径，再兼容 /lab/:id。 */
export function labFromPath(pathname: string): LabMeta | undefined {
  const clean = (pathname || '').split('?')[0].split('#')[0].replace(/\/+$/, '') || '/';
  const direct = labPathMap[clean];
  if (direct) return direct;
  const m = /^\/lab\/([A-Za-z0-9_-]+)$/.exec(clean);
  return m ? labMap[m[1]] : undefined;
}

/** 取某科目下的全部条目（按注册顺序：含常规实验与专业工具台）。 */
export function labsForSubject(subjectId: SubjectId): LabMeta[] {
  return labs.filter((lab) => lab.subjectId === subjectId);
}

/** 是否为专业工具台：不设三幕式阶段，科目页归入「// 工具」栏而不是常规实验网格。 */
export function isToolLab(lab: LabMeta): boolean {
  return lab.meta?.kind === 'tool';
}

/** 取某科目下的常规实验（排除专业工具台）。 */
export function regularLabsForSubject(subjectId: SubjectId): LabMeta[] {
  return labsForSubject(subjectId).filter((lab) => !isToolLab(lab));
}

/** 当前学科的所有 Beta 实验（不改变通用首页/常规实验列表行为）。 */
export function betaLabsForSubject(subjectId: SubjectId): LabMeta[] {
  return regularLabsForSubject(subjectId).filter((lab) => !!lab.beta);
}

/** 学科页实验列表：未开启 Beta 时仅返回核心实验，开启后返回全部。 */
export function visibleLabsForSubject(subjectId: SubjectId, showBeta: boolean): LabMeta[] {
  return regularLabsForSubject(subjectId).filter((lab) => showBeta || !lab.beta);
}

/** 取某科目下登记在注册表的专业工具台（与静态查表工具并列展示）。 */
export function toolsForSubject(subjectId: SubjectId): LabMeta[] {
  return labsForSubject(subjectId).filter(isToolLab);
}
