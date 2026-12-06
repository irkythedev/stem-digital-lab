/**
 * @license
 * SPDX-License-Identifier: AGPL-3.0
 *
 * 数学探究 · 锐角三角函数三幕式（人教版 九下第 28 章）
 *
 * 幕 1 预测：保持 ∠A = 30°，斜边放大 2 倍，sin A 是否改变？
 * 幕 2 探索：五张任务卡（相似不变性 / 特殊角 / 正切余切 / 单位圆 / 微积分直觉）
 * 幕 3 结论：四题结论 + 考点速记
 *
 * 双模式：
 * - 直角三角形：拖拽顶点或滑块，缩放残影、∠A ↔ ∠B 参照角切换、比值边高亮；
 * - 单位圆与波形：终边追切线、平行即无意义、sin/cos 波形同步、小角对照、切线斜率。
 *
 * 计算全部走 trig-core，组件层不直接 Math.tan / Math.sin，杜绝 NaN / Infinity / -0。
 * 画布内随拖拽更新的 SVG 图元一律零 CSS 过渡。
 */
import { useEffect, useMemo, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react';
import { Check, X } from 'lucide-react';
import Formula from '../../components/ui/Formula';
import StageNav from '../../components/lab/StageNav';
import CanvasSurface from '../../components/lab/CanvasSurface';
import ToggleSwitch from '../../components/lab/ToggleSwitch';
import LabStageShell from '../../components/lab/LabStageShell';
import ParamSlider from '../../components/lab/ParamSlider';
import ExploreStage, { type Observation, type ExploreCard } from '../../components/lab/ExploreStage';
import ConcludeNextActions from '../../components/lab/ConcludeNextActions';
import { useApp } from '../../lib/app-context';
import { useIsDesktopLab } from '../../components/lab/useIsDesktopLab';
import { boolParam, enumParam, numParam, readUrlParams, useLabUrlSync } from '../../lib/lab-url-state';
import { setLabState, setPageQuestion } from '../../lib/ai-dynamic-questions';
import * as T from './trig-core';

type Stage = 'predict' | 'explore' | 'conclude';
type Mode = 'right' | 'circle';
type RefAngle = 'A' | 'B';
type RatioKey = 'sin' | 'cos' | 'tan' | 'cot';
type Side = 'a' | 'b' | 'c';
type PredictChoice = 'double' | 'half' | 'same' | 'unsure';

const RATIO_KEYS: RatioKey[] = ['sin', 'cos', 'tan', 'cot'];
const ANGLE_PRESETS = [30, 45, 60];
const CIRCLE_PRESETS = [0, 30, 45, 60, 90, 180, 270, 360];

const copy = {
  zh: {
    reset: '重置',
    stagePredict: '预测',
    stageExplore: '探索',
    stageConclude: '结论',
    stageDone: '完成',
    nextStage: '下一步 →',
    redoLabel: '重新探究',
    // 模式
    modeRight: '直角三角形',
    modeCircle: '单位圆',
    // 预测
    predictTitle: '预测',
    predictQuestion: '保持 ∠A = 30° 不变，把斜边放大到 2 倍。sin A = a/c 会怎样变化？',
    predictHint: '先选一个答案，答完再拖缩放滑块验证。',
    predictDone: '已记录。拖动斜边滑块，盯住 a/c 的读数。',
    predictLocked: '先选一个答案，再揭示读数。',
    optDouble: '变为原来 2 倍',
    optHalf: '变为原来一半',
    optSame: '保持不变',
    optUnsure: '无法确定',
    revealLabel: '进入探索 →',
    // 探索
    exploreTitle: '探索',
    exploreEmpty: '还没有观察记录。切换任务卡、拖动顶点或滑块，看到有意思的状态时记一条。',
    notePlaceholder: '写一句话：你观察到了什么？',
    recordLabel: '记一条观察',
    clearLabel: '清空记录',
    tryLabel: '试试这个',
    cards: [
      { title: '相似不变性', prompt: '固定 ∠A = 30°，把斜边从 4 拉到 9。三边都变长了，比值 a/c 动了吗？' },
      { title: '特殊角', prompt: '依次点 30°、45°、60°，盯住 sin²A + cos²A——每次都等于 1 吗？' },
      { title: '正切与余切', prompt: '比较 tan A 与 cot A 的读数。把它们相乘，你得到几？' },
      { title: '单位圆与无意义', prompt: '切到单位圆，把 θ 拖向 90°。正切线和终边还相交吗？' },
      { title: '微积分视野', prompt: '开两个开关：先把 θ 压到 5°，再看波峰处切线斜率与 cos θ。' },
    ],
    // 右栏
    params: '参数',
    angleA: '锐角 ∠A',
    angleB: '锐角 ∠B',
    hypotenuse: '斜边 c',
    angleTheta: '角 θ',
    quickAngle: '特殊角',
    refTitle: '考察角',
    refHint: '点画布上的角弧，或点这里切换。',
    ratiosTitle: '四组比值',
    exactTitle: '精确值',
    approx: '≈',
    undefined: '无意义',
    undefinedParallel: '无意义（平行无交点）',
    identityTitle: '恒等式验证',
    identityPythagoras: '平方和',
    identityProduct: '正切乘余切',
    identityComplement: '互余关系',
    sideOpposite: '对边',
    sideAdjacent: '邻边',
    sideHypotenuse: '斜边',
    scaleHint: '浅灰虚线是缩放前的参考三角形：同角套叠，斜坡不变。',
    scaleHintShort: '虚线为缩放前参考三角形',
    // 单位圆
    unitTitle: '单位圆与波形',
    showTan: '正切线',
    showCot: '余切线',
    showCos: '余弦波形',
    smallAngleToggle: '小角近似',
    slopeToggle: '切线斜率',
    smallAngleNote: '角度很小时，弧长几乎和直线段重合。',
    slopeNote: '波峰处切线平了，原点处最陡：斜率就是 cos θ。',
    tanUndefined: '平行 · tan 无意义',
    cotUndefined: '平行 · cot 无意义',
    outOfRange: '越界',
    arcLabel: '弧长 θ',
    sinLabel: '竖边 sin θ',
    tanLabel: '切线 tan θ',
    smallPanelTitle: '小角对照（同一比例）',
    slopeK: '切线斜率 k',
    slopeCos: 'cos θ',
    radians: '弧度',
    // 结论
    concludeTitle: '结论',
    concludeQuestion: '综合你的探索，锐角三角函数有哪些规律？',
    concludeSkipHint: '还没在预测幕猜过——建议先回预测幕完成预测，再做结论会更有意义。',
    concludeHint: '选完四题，看看结论和你的观察是否一致。',
    feedbackText:
      '比值只与角有关，与三角形大小无关。30°、45°、60° 的精确值可由 1 : 2 : √3 与等腰直角三角形的边比得到。' +
      'sin²A + cos²A = 1，tan A · cot A = 1，sin A = cos(90° − A)。锐角范围内，sin A 与 tan A 随角增大，cos A 随角减小。',
    tipsTitle: '考点速记',
    tips: [
      '30°、45°、60° 的正弦、余弦、正切值要背熟。',
      '口诀：正弦对斜，余弦邻斜，正切对邻，余切邻对。',
      '锐角越大，sin A、tan A 越大，cos A 越小。',
      '拓展：小角时 sin θ ≈ θ ≈ tan θ，这是弧度制的用处。',
      '拓展：sin 波形切线斜率等于 cos θ。',
    ],
    q1: '保持 ∠A 不变，斜边放大 2 倍，sin A 会？',
    q1Double: '变为 2 倍',
    q1Half: '变为一半',
    q1Same: '保持不变',
    q2: 'Rt△ABC 中，∠C = 90°，tan A 等于？',
    q2ab: 'a / b',
    q2ba: 'b / a',
    q2ac: 'a / c',
    q2bc: 'b / c',
    q3: '下列恒等式正确的是？',
    q3Pyth: 'sin²A + cos²A = 1',
    q3ProductZero: 'tan A · cot A = 0',
    q3Equal: 'sin A = cos A',
    q3Sec: 'tan A = 1 / cos A',
    q4: '锐角 A 增大时，sin A 与 tan A 会？',
    q4BothUp: '都增大',
    q4BothDown: '都减小',
    q4Mix: 'sin 增大，tan 减小',
    q4Unknown: '无法判断',
  },
  en: {
    reset: 'Reset',
    stagePredict: 'Predict',
    stageExplore: 'Explore',
    stageConclude: 'Conclude',
    stageDone: 'Done',
    nextStage: 'Next →',
    redoLabel: 'Redo',
    modeRight: 'Right triangle',
    modeCircle: 'Unit circle',
    predictTitle: 'Predict',
    predictQuestion: 'Keep ∠A = 30° and double the hypotenuse. What happens to sin A = a/c?',
    predictHint: 'Pick an answer first; then drag the scale slider to verify.',
    predictDone: 'Recorded. Drag the hypotenuse and watch a/c.',
    predictLocked: 'Pick an answer to reveal the readings.',
    optDouble: 'It doubles',
    optHalf: 'It halves',
    optSame: 'It stays the same',
    optUnsure: 'Cannot tell',
    revealLabel: 'Enter Explore →',
    exploreTitle: 'Explore',
    exploreEmpty: 'No observations yet. Switch cards, drag a vertex or slider, then note what you see.',
    notePlaceholder: 'One sentence: what did you observe?',
    recordLabel: 'Note it',
    clearLabel: 'Clear notes',
    tryLabel: 'Try it',
    cards: [
      { title: 'Similarity', prompt: 'Keep ∠A = 30° and stretch the hypotenuse from 4 to 9. All sides grow — does a/c move?' },
      { title: 'Special angles', prompt: 'Tap 30°, 45°, 60° in turn. Does sin²A + cos²A stay 1 every time?' },
      { title: 'Tangent & cotangent', prompt: 'Compare tan A and cot A. What do you get when you multiply them?' },
      { title: 'Unit circle', prompt: 'Switch to the unit circle and drag θ toward 90°. Does the tangent line still meet the terminal side?' },
      { title: 'Calculus view', prompt: 'Turn on both switches: squeeze θ to 5°, then read the slope at the wave peak against cos θ.' },
    ],
    params: 'Parameters',
    angleA: 'Acute ∠A',
    angleB: 'Acute ∠B',
    hypotenuse: 'Hypotenuse c',
    angleTheta: 'Angle θ',
    quickAngle: 'Special angles',
    refTitle: 'Reference angle',
    refHint: 'Tap an angle arc on the canvas, or switch here.',
    ratiosTitle: 'Four ratios',
    exactTitle: 'Exact value',
    approx: '≈',
    undefined: 'Undefined',
    undefinedParallel: 'Undefined (parallel, no intersection)',
    identityTitle: 'Identity checks',
    identityPythagoras: 'Square sum',
    identityProduct: 'tan × cot',
    identityComplement: 'Complement',
    sideOpposite: 'opposite',
    sideAdjacent: 'adjacent',
    sideHypotenuse: 'hypotenuse',
    scaleHint: 'The pale dashed triangle is the pre-scale reference: same angle, same slope.',
    scaleHintShort: 'Dashed: pre-scale reference',
    unitTitle: 'Unit circle & wave',
    showTan: 'Tangent line',
    showCot: 'Cotangent line',
    showCos: 'Cosine wave',
    smallAngleToggle: 'Small-angle',
    slopeToggle: 'Tangent slope',
    smallAngleNote: 'For tiny angles the arc nearly coincides with the straight segments.',
    slopeNote: 'Flat at the peak, steepest at the origin: the slope is cos θ.',
    tanUndefined: 'Parallel · tan undefined',
    cotUndefined: 'Parallel · cot undefined',
    outOfRange: 'off-canvas',
    arcLabel: 'arc θ',
    sinLabel: 'vertical sin θ',
    tanLabel: 'tangent tan θ',
    smallPanelTitle: 'Small-angle comparison (same scale)',
    slopeK: 'tangent slope k',
    slopeCos: 'cos θ',
    radians: 'rad',
    concludeTitle: 'Conclude',
    concludeQuestion: 'What rules of acute trigonometry did your exploration reveal?',
    concludeSkipHint: 'No prediction yet — consider completing Predict first.',
    concludeHint: 'Answer all four, then compare with your observations.',
    feedbackText:
      'A ratio depends only on the angle, not on the triangle size. The exact values at 30°, 45°, 60° come from the 1 : 2 : √3 and isosceles right triangles. ' +
      'sin²A + cos²A = 1, tan A · cot A = 1, and sin A = cos(90° − A). For acute angles, sin A and tan A grow with the angle while cos A falls.',
    tipsTitle: 'Key points',
    tips: [
      'Memorise sin, cos and tan at 30°, 45°, 60°.',
      'Mnemonic: sin = opposite/hypotenuse, cos = adjacent/hypotenuse, tan = opposite/adjacent, cot = adjacent/opposite.',
      'As an acute angle grows, sin A and tan A grow, cos A falls.',
      'Extension: for small θ, sin θ ≈ θ ≈ tan θ — the point of radians.',
      'Extension: the slope of the sine wave equals cos θ.',
    ],
    q1: 'Keep ∠A fixed and double the hypotenuse. sin A will:',
    q1Double: 'Double',
    q1Half: 'Halve',
    q1Same: 'Stay the same',
    q2: 'In Rt△ABC with ∠C = 90°, tan A equals:',
    q2ab: 'a / b',
    q2ba: 'b / a',
    q2ac: 'a / c',
    q2bc: 'b / c',
    q3: 'Which identity is correct?',
    q3Pyth: 'sin²A + cos²A = 1',
    q3ProductZero: 'tan A · cot A = 0',
    q3Equal: 'sin A = cos A',
    q3Sec: 'tan A = 1 / cos A',
    q4: 'As acute A grows, sin A and tan A will:',
    q4BothUp: 'Both grow',
    q4BothDown: 'Both shrink',
    q4Mix: 'sin grows, tan shrinks',
    q4Unknown: 'Cannot tell',
  },
};

type Lang = 'zh' | 'en';

const CHECK_ICON = <Check className="inline-block h-3.5 w-3.5 shrink-0 align-[-0.15em]" aria-hidden="true" />;
const X_ICON = <X className="inline-block h-3.5 w-3.5 shrink-0 align-[-0.15em]" aria-hidden="true" />;

/** 题库注册表：选项顺序与判分答案的单一事实源。 */
export const OPTIONS = {
  q1: [['double', 'q1Double'], ['half', 'q1Half'], ['same', 'q1Same']],
  q2: [['ab', 'q2ab'], ['ba', 'q2ba'], ['ac', 'q2ac'], ['bc', 'q2bc']],
  q3: [['pyth', 'q3Pyth'], ['productZero', 'q3ProductZero'], ['equal', 'q3Equal'], ['sec', 'q3Sec']],
  q4: [['bothUp', 'q4BothUp'], ['bothDown', 'q4BothDown'], ['mix', 'q4Mix'], ['unknown', 'q4Unknown']],
} as const;

export const QUIZ_CORRECT: Record<string, string[]> = {
  q1: ['same'],
  q2: ['ab'],
  q3: ['pyth'],
  q4: ['bothUp'],
};

/** 参照角对应的分子边 / 分母边。 */
function ratioSides(key: RatioKey, ref: RefAngle): { num: Side; den: Side } {
  if (ref === 'A') {
    if (key === 'sin') return { num: 'a', den: 'c' };
    if (key === 'cos') return { num: 'b', den: 'c' };
    if (key === 'tan') return { num: 'a', den: 'b' };
    return { num: 'b', den: 'a' };
  }
  if (key === 'sin') return { num: 'b', den: 'c' };
  if (key === 'cos') return { num: 'a', den: 'c' };
  if (key === 'tan') return { num: 'b', den: 'a' };
  return { num: 'a', den: 'b' };
}

/** 画布局部坐标（viewBox 640×460，处理 letterbox）。 */
function toLocal(svg: SVGSVGElement | null, e: ReactPointerEvent<SVGElement>, w: number, h: number) {
  if (!svg) return { x: 0, y: 0 };
  const rect = svg.getBoundingClientRect();
  const scale = Math.min(rect.width / w, rect.height / h) || 1;
  const ox = (rect.width - w * scale) / 2;
  const oy = (rect.height - h * scale) / 2;
  return { x: (e.clientX - rect.left - ox) / scale, y: (e.clientY - rect.top - oy) / scale };
}

/* ───────────────────────── 直角三角形画布 ───────────────────────── */

interface RightCanvasProps {
  theta: number;
  hyp: number;
  ghostC: number;
  refAngle: RefAngle;
  active: RatioKey | null;
  onAngle: (deg: number) => void;
  onHyp: (c: number) => void;
  onRef: (r: RefAngle) => void;
  onDragStart: () => void;
}

function RightTriangleCanvas({ theta, hyp, ghostC, refAngle, active, onAngle, onHyp, onRef, onDragStart }: RightCanvasProps) {
  // 画布按 4–9 的斜边与 5°–85° 的角共同留边：最大边 9 在 36px/单位下约占 323px，
  // 取 540×430 可让常规 c=6 的三角形占到画布宽度三分之一，不再缩在左下角。
  const W = 540;
  const H = 430;
  const PX = 36;
  const tri = T.rightTriangle(theta, hyp);
  const A = { x: 95, y: 360 };
  const C = { x: A.x + tri.b * PX, y: A.y };
  const B = { x: C.x, y: A.y - tri.a * PX };
  const ghost = T.rightTriangle(theta, ghostC);
  const gC = { x: A.x + ghost.b * PX, y: A.y };
  const gB = { x: gC.x, y: A.y - ghost.a * PX };
  const showGhost = Math.abs(ghostC - hyp) > 0.02;

  const svgRef = useRef<SVGSVGElement>(null);
  const drag = useRef<'A' | 'B' | null>(null);

  const hl = active ? ratioSides(active, refAngle) : null;
  const styleFor = (side: Side) => {
    if (!hl) return { width: 1.6, dash: undefined as string | undefined, opacity: 1 };
    if (hl.num === side) return { width: 3.4, dash: undefined, opacity: 1 };
    if (hl.den === side) return { width: 3.4, dash: '8 5', opacity: 1 };
    return { width: 1.2, dash: undefined, opacity: 0.32 };
  };

  const arcPolyline = (vx: number, vy: number, r: number, a0: number, a1: number) => {
    const pts: string[] = [];
    const n = 18;
    for (let i = 0; i <= n; i++) {
      const a = a0 + ((a1 - a0) * i) / n;
      pts.push(`${(vx + r * Math.cos(a)).toFixed(2)},${(vy + r * Math.sin(a)).toFixed(2)}`);
    }
    return `M ${pts.join(' L ')}`;
  };

  const thetaRad = T.degToRad(theta);
  const arcA = arcPolyline(A.x, A.y, 46, 0, -thetaRad);
  const bAng = Math.atan2(A.y - B.y, A.x - B.x);
  const arcB = arcPolyline(B.x, B.y, 34, Math.PI / 2, bAng);

  const handleDown = (kind: 'A' | 'B', e: ReactPointerEvent<SVGCircleElement>) => {
    drag.current = kind;
    onDragStart();
    e.currentTarget.setPointerCapture(e.pointerId);
    e.preventDefault();
  };

  const handleMove = (e: ReactPointerEvent<SVGSVGElement>) => {
    if (!drag.current) return;
    const p = toLocal(svgRef.current, e, W, H);
    const dx = p.x - A.x;
    const dy = A.y - p.y;
    if (dx <= 2) return;
    const deg = Math.max(5, Math.min(85, (Math.atan2(dy, dx) * 180) / Math.PI));
    onAngle(Math.round(deg * 2) / 2);
    if (drag.current === 'B') {
      const dist = Math.hypot(p.x - A.x, p.y - A.y) / PX;
      onHyp(Math.max(4, Math.min(9, Math.round(dist * 2) / 2)));
    }
  };

  const endDrag = () => {
    drag.current = null;
  };

  const oppA = refAngle === 'A' ? 'a' : 'b';
  const adjA = refAngle === 'A' ? 'b' : 'a';
  const refDeg = refAngle === 'A' ? theta : 90 - theta;

  return (
    <svg
      ref={svgRef}
      viewBox={`0 0 ${W} ${H}`}
      className="h-full w-full touch-none select-none"
      style={{ touchAction: 'none' }}
      role="img"
      aria-label={`right triangle, angle ${T.fmtAngle(refDeg)} degrees`}
      onPointerMove={handleMove}
      onPointerUp={endDrag}
      onPointerCancel={endDrag}
    >
      {/* 缩放参考残影 */}
      {showGhost && (
        <g opacity="0.55">
          <polygon
            points={`${A.x},${A.y} ${gC.x},${gC.y} ${gB.x},${gB.y}`}
            fill="none"
            stroke="var(--border)"
            strokeWidth="1.6"
            strokeDasharray="7 5"
          />
          <text x={(A.x + gC.x) / 2} y={A.y + 20} textAnchor="middle" fontSize="10" fill="var(--muted)" className="mono-font">
            c0 = {T.fmtFixed(ghostC, 1)}
          </text>
        </g>
      )}

      {/* 三边：先画非高亮，保证高亮覆盖在上 */}
      <line x1={C.x} y1={C.y} x2={B.x} y2={B.y} stroke="var(--fg)" strokeWidth={styleFor('a').width} strokeDasharray={styleFor('a').dash} opacity={styleFor('a').opacity} />
      <line x1={A.x} y1={A.y} x2={C.x} y2={C.y} stroke="var(--fg)" strokeWidth={styleFor('b').width} strokeDasharray={styleFor('b').dash} opacity={styleFor('b').opacity} />
      <line x1={A.x} y1={A.y} x2={B.x} y2={B.y} stroke="var(--fg)" strokeWidth={styleFor('c').width} strokeDasharray={styleFor('c').dash} opacity={styleFor('c').opacity} />

      {/* 直角符号 */}
      <path d={`M ${C.x - 16} ${C.y} L ${C.x - 16} ${C.y - 16} L ${C.x} ${C.y - 16}`} fill="none" stroke="var(--fg)" strokeWidth="1.4" />
      <circle cx={C.x - 8} cy={C.y - 8} r="1.6" fill="var(--fg)" />

      {/* 角弧：可点选参照角 */}
      <g role="button" tabIndex={0} aria-label="choose angle A" onClick={() => onRef('A')} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') onRef('A'); }} style={{ cursor: 'pointer' }}>
        <path d={arcA} fill="none" stroke="var(--fg)" strokeWidth={refAngle === 'A' ? 3 : 1.3} />
        <path d={arcA} fill="none" stroke="transparent" strokeWidth="24" />
        <text x={A.x + 30} y={A.y - 18} fontSize="14" fill="var(--fg)" className="serif-font">
          A = {T.fmtAngle(theta)}°
        </text>
      </g>
      <g role="button" tabIndex={0} aria-label="choose angle B" onClick={() => onRef('B')} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') onRef('B'); }} style={{ cursor: 'pointer' }}>
        <path d={arcB} fill="none" stroke="var(--fg)" strokeWidth={refAngle === 'B' ? 3 : 1.3} />
        <path d={arcB} fill="none" stroke="transparent" strokeWidth="24" />
        <text x={B.x - 64} y={B.y + 34} fontSize="14" fill="var(--fg)" className="serif-font">
          B = {T.fmtAngle(90 - theta)}°
        </text>
      </g>

      {/* 顶点标注与拖拽手柄 */}
      <text x={A.x - 20} y={A.y + 20} fontSize="15" fill="var(--fg)" className="serif-font">A</text>
      <text x={B.x + 10} y={B.y - 10} fontSize="15" fill="var(--fg)" className="serif-font">B</text>
      <text x={C.x + 10} y={C.y + 20} fontSize="15" fill="var(--fg)" className="serif-font">C</text>

      <circle cx={A.x} cy={A.y} r="5" fill="var(--fg)" />
      <circle cx={B.x} cy={B.y} r="5" fill="var(--fg)" />
      <circle cx={A.x} cy={A.y} r="20" fill="transparent" style={{ cursor: 'grab' }} onPointerDown={(e) => handleDown('A', e)} />
      <circle cx={B.x} cy={B.y} r="20" fill="transparent" style={{ cursor: 'grab' }} onPointerDown={(e) => handleDown('B', e)} />

      {/* 边名：随参照角实时对调 */}
      <text x={(C.x + 14)} y={(C.y + B.y) / 2} fontSize="12" fill="var(--muted)" className="mono-font">
        {oppA === 'a' ? 'a' : 'b'} · {refAngle === 'A' ? '对边' : '邻边'}
      </text>
      <text x={(A.x + C.x) / 2} y={A.y - 10} textAnchor="middle" fontSize="12" fill="var(--muted)" className="mono-font">
        {adjA} · {refAngle === 'A' ? '邻边' : '对边'}
      </text>
      <text x={(A.x + B.x) / 2 - 18} y={(A.y + B.y) / 2 - 6} textAnchor="middle" fontSize="12" fill="var(--muted)" className="mono-font" transform={`rotate(${-theta} ${(A.x + B.x) / 2 - 18} ${(A.y + B.y) / 2 - 6})`}>
        c · 斜边
      </text>

      {/* 当前读数角 */}
      <text x="20" y="30" fontSize="12" fill="var(--muted)" className="mono-font">
        ∠{refAngle} = {T.fmtAngle(refDeg)}° · c = {T.fmtFixed(hyp, 1)}
      </text>
    </svg>
  );
}

/* ───────────────────────── 单位圆画布 ───────────────────────── */

interface CircleCanvasProps {
  theta: number;
  showTan: boolean;
  showCot: boolean;
  showCosWave: boolean;
  smallAngle: boolean;
  slopeOn: boolean;
  onTheta: (deg: number) => void;
}

function UnitCircleCanvas({ theta, showTan, showCot, showCosWave, smallAngle, slopeOn, onTheta }: CircleCanvasProps) {
  const W = 640;
  const H = 460;
  const cx = 180;
  const cy = 230;
  const R = 120;
  const x0 = 352;
  const x1 = 622;
  const amp = R;
  const svgRef = useRef<SVGSVGElement>(null);
  const dragging = useRef(false);

  const rad = T.degToRad(theta);
  const v = T.trigAt(theta);
  const px = cx + R * Math.cos(rad);
  const py = cy - R * Math.sin(rad);
  const waveX = x0 + (theta / 360) * (x1 - x0);
  const waveY = cy - amp * Math.sin(rad);

  const handleDown = (e: ReactPointerEvent<SVGSVGElement>) => {
    dragging.current = true;
    e.currentTarget.setPointerCapture(e.pointerId);
  };
  const handleMove = (e: ReactPointerEvent<SVGSVGElement>) => {
    if (!dragging.current) return;
    const p = toLocal(svgRef.current, e, W, H);
    let deg = (Math.atan2(cy - p.y, p.x - cx) * 180) / Math.PI;
    if (deg < 0) deg += 360;
    if (smallAngle) deg = Math.max(1, Math.min(20, deg));
    onTheta(Math.round(deg));
  };
  const endDrag = () => {
    dragging.current = false;
  };

  const sinPts = useMemo(() => {
    const pts: string[] = [];
    for (let d = 0; d <= 360; d++) {
      const x = x0 + (d / 360) * (x1 - x0);
      const y = cy - amp * Math.sin(T.degToRad(d));
      pts.push(`${x.toFixed(1)},${y.toFixed(1)}`);
    }
    return pts.join(' ');
  }, []);

  const cosPts = useMemo(() => {
    const pts: string[] = [];
    for (let d = 0; d <= 360; d++) {
      const x = x0 + (d / 360) * (x1 - x0);
      const y = cy - amp * Math.cos(T.degToRad(d));
      pts.push(`${x.toFixed(1)},${y.toFixed(1)}`);
    }
    return pts.join(' ');
  }, []);

  const tan = v.tan;
  const cot = v.cot;
  const tangentX = cx + R;
  const tangentY = cy - R;
  const tanRawY = cy - R * (tan ?? 0);
  const cotRawX = cx + R * (cot ?? 0);
  const inTan = tan !== null && tanRawY >= 26 && tanRawY <= 434;
  const inCot = cot !== null && cotRawX >= 22 && cotRawX <= 338;
  const tanY = inTan ? tanRawY : tanRawY < 26 ? 26 : 434;
  const cotX = inCot ? cotRawX : cotRawX < 22 ? 22 : 338;

  const arcR = 36;
  const arcPath = useMemo(() => {
    const pts: string[] = [];
    const n = 24;
    for (let i = 0; i <= n; i++) {
      const a = (rad * i) / n;
      pts.push(`${(cx + arcR * Math.cos(a)).toFixed(2)},${(cy - arcR * Math.sin(a)).toFixed(2)}`);
    }
    return `M ${pts.join(' L ')}`;
  }, [rad]);

  const smallScale = tan !== null && Math.abs(tan) > 1e-6 ? 170 / Math.abs(tan) : 0;
  const smallSin = smallScale * Math.abs(v.sin);
  const smallArc = smallScale * Math.abs(rad);
  const smallTan = smallScale * Math.abs(tan ?? 0);

  // 切线小直角三角形：底边 = 1（弧度），高 = k
  const basePx = (x1 - x0) / (2 * Math.PI);
  const slopeK = T.tangentSlope(theta);
  const dir = waveX > x1 - 58 ? -1 : 1;
  const triX = waveX + dir * basePx;
  const triY = waveY - amp * slopeK * dir;
  const slopeDx = 30;
  const slopeDy = -((amp * slopeK) / basePx) * slopeDx;

  const parallelMarks = (x: number, y: number) => (
    <g stroke="var(--fg)" strokeWidth="1.6">
      <line x1={x - 7} y1={y - 7} x2={x + 7} y2={y + 7} />
      <line x1={x - 7} y1={y + 1} x2={x + 7} y2={y + 15} />
    </g>
  );

  return (
    <svg
      ref={svgRef}
      viewBox={`0 0 ${W} ${H}`}
      className="h-full w-full touch-none select-none"
      style={{ touchAction: 'none' }}
      role="img"
      aria-label={`unit circle, angle ${T.fmtAngle(theta)} degrees`}
      onPointerDown={handleDown}
      onPointerMove={handleMove}
      onPointerUp={endDrag}
      onPointerCancel={endDrag}
    >
      {/* 坐标轴与单位圆 */}
      <line x1="24" y1={cy} x2="338" y2={cy} stroke="var(--border-strong)" strokeWidth="1" />
      <line x1={cx} y1="44" x2={cx} y2="414" stroke="var(--border-strong)" strokeWidth="1" />
      <circle cx={cx} cy={cy} r={R} fill="none" stroke="var(--fg)" strokeWidth="1.4" />
      <line x1={cx} y1={cy} x2={px} y2={py} stroke="var(--fg)" strokeWidth="2" />
      <line x1={px} y1={py} x2={px} y2={cy} stroke="var(--fg)" strokeWidth="2.4" />
      <line x1={cx} y1={cy} x2={px} y2={cy} stroke="var(--fg)" strokeWidth="2.4" strokeDasharray="6 4" />
      <circle cx={px} cy={py} r="5" fill="var(--fg)" />
      <text x={px + 9} y={py - 9} fontSize="13" fill="var(--fg)" className="serif-font">P</text>

      {/* 角弧与弧度标注 */}
      <path d={arcPath} fill="none" stroke="var(--fg)" strokeWidth="1.6" opacity="0.7" />
      <text x={cx + 44} y={cy - 14} fontSize="12" fill="var(--muted)" className="mono-font">
        θ = {T.fmtAngle(theta)}°
      </text>

      {/* 正切线 x = 1 */}
      {showTan && (
        <g>
          <line x1={tangentX} y1="50" x2={tangentX} y2="410" stroke="var(--border-strong)" strokeWidth="1" strokeDasharray="4 4" />
          <text x={tangentX + 4} y="46" fontSize="10" fill="var(--muted)" className="mono-font">x = 1</text>
          {tan === null ? (
            <>
              {parallelMarks(tangentX, 120)}
              {parallelMarks(cx, 120)}
              <text x={tangentX + 10} y="136" fontSize="11" fill="var(--fg)" className="mono-font">平行</text>
            </>
          ) : (
            <>
              <line x1={tangentX} y1={cy} x2={tangentX} y2={tanY} stroke="var(--fg)" strokeWidth="3" />
              {!inTan && (
                <g>
                  <line x1={tangentX} y1={tanRawY < 26 ? 30 : 430} x2={tangentX} y2={tanRawY < 26 ? 18 : 442} stroke="var(--fg)" strokeWidth="2" />
                  <polygon points={tanRawY < 26 ? `${tangentX - 5},24 ${tangentX + 5},24 ${tangentX},14` : `${tangentX - 5},436 ${tangentX + 5},436 ${tangentX},446`} fill="var(--fg)" />
                </g>
              )}
              <circle cx={tangentX} cy={tanY} r="3.5" fill="var(--fg)" />
            </>
          )}
        </g>
      )}

      {/* 余切线 y = 1 */}
      {showCot && (
        <g>
          <line x1="26" y1={tangentY} x2="334" y2={tangentY} stroke="var(--border-strong)" strokeWidth="1" strokeDasharray="4 4" />
          <text x="26" y={tangentY - 5} fontSize="10" fill="var(--muted)" className="mono-font">y = 1</text>
          {cot === null ? (
            <>
              {parallelMarks(120, tangentY)}
              {parallelMarks(120, cy)}
              <text x="132" y={tangentY - 10} fontSize="11" fill="var(--fg)" className="mono-font">平行</text>
            </>
          ) : (
            <>
              <line x1={cx} y1={tangentY} x2={cotX} y2={tangentY} stroke="var(--fg)" strokeWidth="3" />
              {!inCot && (
                <g>
                  <line x1={cotRawX < 22 ? 28 : 332} y1={tangentY} x2={cotRawX < 22 ? 16 : 344} y2={tangentY} stroke="var(--fg)" strokeWidth="2" />
                  <polygon points={cotRawX < 22 ? `22,${tangentY - 5} 22,${tangentY + 5} 12,${tangentY}` : `338,${tangentY - 5} 338,${tangentY + 5} 348,${tangentY}`} fill="var(--fg)" />
                </g>
              )}
              <circle cx={cotX} cy={tangentY} r="3.5" fill="var(--fg)" />
            </>
          )}
        </g>
      )}

      {/* 终边延长线 */}
      <line
        x1={px}
        y1={py}
        x2={cx + 220 * Math.cos(rad)}
        y2={cy - 220 * Math.sin(rad)}
        stroke="var(--muted)"
        strokeWidth="1.2"
        strokeDasharray="6 5"
      />

      {/* 波形 */}
      <line x1={x0} y1={cy} x2={x1} y2={cy} stroke="var(--border-strong)" strokeWidth="1" />
      <polyline points={sinPts} fill="none" stroke="var(--fg)" strokeWidth="1.8" />
      {showCosWave && <polyline points={cosPts} fill="none" stroke="var(--muted)" strokeWidth="1.6" strokeDasharray="6 4" />}
      <line x1={px} y1={py} x2={waveX} y2={waveY} stroke="var(--muted)" strokeWidth="1" strokeDasharray="4 4" />
      <circle cx={waveX} cy={waveY} r="4" fill="var(--fg)" />
      {[0, 90, 180, 270, 360].map((d) => {
        const x = x0 + (d / 360) * (x1 - x0);
        return (
          <g key={d}>
            <line x1={x} y1={cy - 4} x2={x} y2={cy + 4} stroke="var(--muted)" strokeWidth="1" />
            {/* 刻度文字下沉到波谷线以下：180°/270°/360° 的曲线会穿过轴上文字区，落在这里不压曲线 */}
            <line x1={x} y1={cy + 6} x2={x} y2={cy + amp + 6} stroke="var(--border)" strokeWidth="0.75" strokeDasharray="2 4" />
            <text x={x} y={cy + amp + 20} fontSize="9" fill="var(--muted)" textAnchor="middle" className="mono-font">{d}°</text>
          </g>
        );
      })}
      <text x={x0} y={cy - amp - 13} fontSize="11" fill="var(--muted)" className="mono-font">y = sin θ</text>

      {/* 切线斜率：动态切线段 + 底 1 高 k 的小直角三角形 */}
      {slopeOn && (
        <g>
          <line x1={waveX - slopeDx} y1={waveY - slopeDy} x2={waveX + slopeDx} y2={waveY + slopeDy} stroke="var(--fg)" strokeWidth="2" />
          <path
            d={`M ${waveX} ${waveY} L ${triX} ${waveY} L ${triX} ${triY} Z`}
            fill="none"
            stroke="var(--fg)"
            strokeWidth="1.2"
            strokeDasharray="4 3"
          />
          <path d={`M ${triX - 7 * dir} ${waveY} L ${triX - 7 * dir} ${waveY - 7} L ${triX} ${waveY - 7}`} fill="none" stroke="var(--fg)" strokeWidth="1" />
          {/* 读数固定在波形顶行右端：贴着动点会与曲线/刻度打架 */}
          <text x={x1} y={cy - amp - 13} fontSize="10" fill="var(--fg)" textAnchor="end" className="mono-font">
            k = {T.fmtFixed(slopeK, 4)}
          </text>
        </g>
      )}

      {/* 小角对照：sinθ < 弧长 θ < tanθ */}
      {smallAngle && (
        <g>
          <text x="16" y="368" fontSize="11" fill="var(--fg)" className="mono-font">{`小角对照 · θ = ${T.fmtFixed(T.degToRad(theta), 4)} rad`}</text>
          {[
            { y: 384, len: smallSin, label: 'sin θ', val: v.sin },
            { y: 402, len: smallArc, label: 'θ', val: T.degToRad(theta) },
            { y: 420, len: smallTan, label: 'tan θ', val: tan ?? 0 },
          ].map((row) => (
            <g key={row.label}>
              <text x="16" y={row.y + 8} fontSize="10" fill="var(--muted)" className="mono-font">{row.label}</text>
              <rect x="72" y={row.y} width={Math.max(1, row.len)} height="9" fill="var(--fg)" opacity={row.label === 'tan θ' ? 0.35 : 0.8} />
              <text x={78 + Math.max(1, row.len)} y={row.y + 9} fontSize="10" fill="var(--fg)" className="mono-font">{T.fmtFixed(row.val, 4)}</text>
            </g>
          ))}
        </g>
      )}
    </svg>
  );
}

/* ───────────────────────── 主组件 ───────────────────────── */

export default function Trig() {
  const { lang } = useApp();
  const isDesktop = useIsDesktopLab();
  const txt = copy[lang as Lang] ?? copy.zh;
  const initialUrl = readUrlParams();

  const [stage, setStage] = useState<Stage>(() => enumParam(initialUrl.get('stage'), ['predict', 'explore', 'conclude'] as const, 'predict'));
  const [mode, setMode] = useState<Mode>(() => enumParam(initialUrl.get('mode'), ['right', 'circle'] as const, 'right'));
  const [theta, setTheta] = useState(() => numParam(initialUrl.get('angle'), 30, 5, 85));
  const [circleTheta, setCircleTheta] = useState(() => numParam(initialUrl.get('deg'), 30, 0, 360));
  const [hyp, setHyp] = useState(() => numParam(initialUrl.get('c'), 6, 4, 9));
  const [ghostC, setGhostC] = useState(() => numParam(initialUrl.get('c'), 6, 4, 9));
  const [refAngle, setRefAngle] = useState<RefAngle>(() => enumParam(initialUrl.get('ref'), ['A', 'B'] as const, 'A'));
  const [active, setActive] = useState<RatioKey | null>(null);
  const [showTanLine, setShowTanLine] = useState(() => boolParam(initialUrl.get('tanline'), true));
  const [showCotLine, setShowCotLine] = useState(() => boolParam(initialUrl.get('cotline'), false));
  const [showCosWave, setShowCosWave] = useState(() => boolParam(initialUrl.get('coswave'), false));
  const [smallAngle, setSmallAngle] = useState(() => boolParam(initialUrl.get('small'), false));
  const [slopeOn, setSlopeOn] = useState(() => boolParam(initialUrl.get('slope'), false));

  const [predict, setPredict] = useState<PredictChoice | null>(null);
  const [observations, setObservations] = useState<Observation[]>([]);
  const [obsId, setObsId] = useState(0);
  const [conclude, setConclude] = useState<Record<string, string | null>>({ q1: null, q2: null, q3: null, q4: null });
  const [showFeedback, setShowFeedback] = useState(false);
  const [activeCard, setActiveCard] = useState(0);

  const angleForRatios = mode === 'right' ? (refAngle === 'A' ? theta : 90 - theta) : circleTheta;
  const ratios = T.trigAt(angleForRatios);
  const released = stage !== 'predict' || predict !== null;
  const predComplete = predict !== null;
  const concludeComplete = !!(conclude.q1 && conclude.q2 && conclude.q3 && conclude.q4);
  const refDeg = mode === 'right' ? (refAngle === 'A' ? theta : 90 - theta) : circleTheta;
  const ratioName = (k: RatioKey) => `${k} ${mode === 'circle' ? 'θ' : refAngle}`;
  const exact = mode === 'right' ? T.exactAcuteAt(refDeg) : T.exactAt(circleTheta);

  useLabUrlSync(
    {
      stage,
      mode,
      angle: theta,
      deg: circleTheta,
      c: hyp,
      ref: refAngle,
      tanline: showTanLine,
      cotline: showCotLine,
      coswave: showCosWave,
      small: smallAngle,
      slope: slopeOn,
    },
    { stage: 'predict', mode: 'right', angle: 30, deg: 30, c: 6, ref: 'A', tanline: true, cotline: false, coswave: false, small: false, slope: false },
    [stage, mode, theta, circleTheta, hyp, refAngle, showTanLine, showCotLine, showCosWave, smallAngle, slopeOn],
  );

  // 小角模式把角度收进 1°–20°
  useEffect(() => {
    if (smallAngle && circleTheta > 20) setCircleTheta(20);
  }, [smallAngle, circleTheta]);

  // AI 实时状态：奇点明确标注「无意义」
  useEffect(() => {
    const v = T.trigAt(angleForRatios);
    setLabState('trig', {
      stage,
      mode,
      angle: Math.round(mode === 'right' ? theta : circleTheta),
      refAngle,
      hypotenuse: mode === 'right' ? Number(hyp.toFixed(1)) : 1,
      sin: Number(v.sin.toFixed(4)),
      cos: Number(v.cos.toFixed(4)),
      tan: v.tan === null ? '无意义' : Number(v.tan.toFixed(4)),
      cot: v.cot === null ? '无意义' : Number(v.cot.toFixed(4)),
      smallAngle,
      slopeOn,
    });
  }, [stage, mode, theta, circleTheta, refAngle, hyp, angleForRatios, smallAngle, slopeOn]);

  useEffect(() => {
    setPageQuestion(
      'trig',
      lang === 'zh'
        ? '改变锐角或斜边时，哪些比值不变？切到单位圆后，tan 为什么会在 90° 无意义？'
        : 'As the acute angle or hypotenuse changes, which ratios stay fixed? In the unit circle, why is tan undefined at 90°?',
    );
  }, [lang]);

  function redoAll() {
    setStage('predict');
    setMode('right');
    setTheta(30);
    setCircleTheta(30);
    setHyp(6);
    setGhostC(6);
    setRefAngle('A');
    setActive(null);
    setShowTanLine(true);
    setShowCotLine(false);
    setShowCosWave(false);
    setSmallAngle(false);
    setSlopeOn(false);
    setPredict(null);
    setObservations([]);
    setObsId(0);
    setConclude({ q1: null, q2: null, q3: null, q4: null });
    setShowFeedback(false);
    setActiveCard(0);
  }

  function addObservation(note: string) {
    const snapshot = [
      { label: lang === 'zh' ? '模式' : 'Mode', value: mode === 'right' ? txt.modeRight : txt.modeCircle },
      { label: lang === 'zh' ? '角度' : 'Angle', value: `${T.fmtAngle(refDeg)}°` },
      { label: 'sin', value: T.fmtFixed(ratios.sin, 4) },
      { label: 'cos', value: T.fmtFixed(ratios.cos, 4) },
      { label: 'tan', value: ratios.tan === null ? txt.undefined : T.fmtFixed(ratios.tan, 4) },
      { label: 'cot', value: ratios.cot === null ? txt.undefined : T.fmtFixed(ratios.cot, 4) },
    ];
    setObservations((prev) => [...prev, { id: obsId, snapshot, note }]);
    setObsId((p) => p + 1);
  }

  const cards: ExploreCard[] = useMemo(
    () =>
      txt.cards.map((card, i) => ({
        key: card.title,
        title: card.title,
        prompt: card.prompt,
        tryLabel: txt.tryLabel,
        tryIt: () => {
          setActiveCard(i);
          if (i === 0) {
            setMode('right');
            setRefAngle('A');
            setTheta(30);
            setHyp(4);
            setGhostC(4);
            setSmallAngle(false);
            setSlopeOn(false);
          } else if (i === 1) {
            setMode('right');
            setRefAngle('A');
            setTheta(30);
            setSmallAngle(false);
            setSlopeOn(false);
          } else if (i === 2) {
            setMode('right');
            setRefAngle('A');
            setTheta(45);
            setSmallAngle(false);
            setSlopeOn(false);
          } else if (i === 3) {
            setMode('circle');
            setCircleTheta(80);
            setShowTanLine(true);
            setShowCotLine(false);
            setSmallAngle(false);
            setSlopeOn(false);
          } else {
            setMode('circle');
            setCircleTheta(5);
            setShowTanLine(true);
            setShowCotLine(false);
            setSmallAngle(true);
            setSlopeOn(true);
          }
        },
      })),
    [txt],
  );

  function renderConcludeQ(key: keyof typeof OPTIONS, question: string, options: { value: string; label: string }[]) {
    const selected = conclude[key];
    const correctKeys = QUIZ_CORRECT[key];
    return (
      <div className="space-y-2">
        <p className="text-sm serif-font text-[var(--fg)]">{question}</p>
        <div className="grid gap-1.5 sm:grid-cols-2">
          {options.map((opt) => {
            const isSel = selected === opt.value;
            const isCorrect = correctKeys.includes(opt.value);
            let cls = 'text-left text-sm px-3 py-2 border transition-colors ';
            if (showFeedback) {
              if (isSel && isCorrect) cls += 'border-[var(--fg)] text-[var(--fg)]';
              else if (isSel && !isCorrect) cls += 'border-[var(--error)] text-[var(--error)]';
              else cls += 'border-[var(--border)] text-[var(--muted)] opacity-50';
            } else {
              cls += isSel ? 'border-[var(--fg)] text-[var(--fg)]' : 'border-[var(--border)] text-[var(--muted)] hover:border-[var(--fg)]';
            }
            const prefix = showFeedback ? (isCorrect ? CHECK_ICON : isSel ? X_ICON : '') : '';
            return (
              <button
                key={opt.value}
                type="button"
                onClick={() => setConclude((prev) => ({ ...prev, [key]: opt.value }))}
                disabled={showFeedback}
                className={`${cls} ${showFeedback ? 'opacity-60 cursor-not-allowed' : ''}`}
              >
                {prefix}{opt.label}
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  const stageNav = (
    <StageNav
      stage={stage}
      setStage={setStage}
      labels={{ predict: txt.stagePredict, explore: txt.stageExplore, conclude: txt.stageConclude, next: txt.nextStage, redo: txt.redoLabel }}
      onRedo={redoAll}
      isDone={{ predict: predComplete, explore: observations.length > 0, conclude: concludeComplete }}
    />
  );

  const measureBar = (
    <div className="flex min-w-0 flex-wrap items-center gap-x-3 gap-y-1 text-[0.625rem] mono-font tabular-nums text-[var(--fg)]">
      {mode === 'right' ? (
        <>
          <span>a <b>{T.fmtFixed(T.rightTriangle(theta, hyp).a, 2)}</b></span>
          <span>b <b>{T.fmtFixed(T.rightTriangle(theta, hyp).b, 2)}</b></span>
          <span>c <b>{T.fmtFixed(hyp, 1)}</b></span>
          <span>∠A <b>{T.fmtAngle(theta)}°</b></span>
          <span>∠B <b>{T.fmtAngle(90 - theta)}°</b></span>
          <span className="text-[var(--muted)]">比值与 c 无关</span>
        </>
      ) : (
        <>
          <span>θ <b>{T.fmtAngle(circleTheta)}°</b></span>
          <span>sin <b>{T.fmtFixed(ratios.sin, 4)}</b></span>
          <span>cos <b>{T.fmtFixed(ratios.cos, 4)}</b></span>
          <span>tan <b>{ratios.tan === null ? txt.undefined : T.fmtFixed(ratios.tan, 4)}</b></span>
          <span>cot <b>{ratios.cot === null ? txt.undefined : T.fmtFixed(ratios.cot, 4)}</b></span>
        </>
      )}
    </div>
  );

  const readoutCards = (
    <div className="space-y-2">
      <div className="flex items-center justify-between gap-2">
        <h3 className="text-[0.6875rem] font-bold tracking-widest text-[var(--muted)] mono-font uppercase">// {txt.ratiosTitle}</h3>
        {mode === 'right' && <span className="text-[0.5625rem] mono-font text-[var(--muted)]">∠{refAngle} = {T.fmtAngle(refDeg)}°</span>}
      </div>
      {!released ? (
        <p className="border border-dashed border-[var(--border)] px-3 py-4 text-xs serif-font text-[var(--muted)]">{txt.predictLocked}</p>
      ) : (
        <div className="grid grid-cols-2 gap-1.5">
          {RATIO_KEYS.map((k) => {
            const val = ratios[k];
            const isActive = active === k;
            return (
              <button
                key={k}
                type="button"
                aria-pressed={isActive}
                onMouseEnter={() => setActive(k)}
                onMouseLeave={() => setActive(null)}
                onFocus={() => setActive(k)}
                onBlur={() => setActive(null)}
                onClick={() => setActive((prev) => (prev === k ? null : k))}
                className={`flex min-h-[54px] flex-col items-start gap-0.5 rounded border px-2 py-1.5 text-left transition-colors ${isActive ? 'border-[var(--fg)] bg-[var(--accent-light)]' : 'border-[var(--border)] hover:border-[var(--fg)]'}`}
              >
                <span className="text-[0.625rem] mono-font text-[var(--muted)]">{ratioName(k)}</span>
                <span className="text-sm font-semibold tabular-nums text-[var(--fg)]">
                  {val === null ? txt.undefined : T.fmtFixed(val, 4)}
                </span>
              </button>
            );
          })}
        </div>
      )}
      {released && exact && (
        <div className="border border-[var(--border)] px-2.5 py-2">
          <p className="mb-1 text-[0.5625rem] uppercase tracking-widest text-[var(--muted)] mono-font">// {txt.exactTitle}</p>
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[var(--fg)]">
            <span className="inline-flex items-center gap-1"><Formula tex={`\\sin ${mode === 'circle' ? '\\theta' : refAngle}`} /> <span>=</span> <Formula tex={exact.sinLatex} /></span>
            <span className="inline-flex items-center gap-1"><Formula tex={`\\cos ${mode === 'circle' ? '\\theta' : refAngle}`} /> <span>=</span> <Formula tex={exact.cosLatex} /></span>
            <span className="inline-flex items-center gap-1"><Formula tex={`\\tan ${mode === 'circle' ? '\\theta' : refAngle}`} /> <span>=</span> {exact.tanLatex ? <Formula tex={exact.tanLatex} /> : <span className="mono-font">{txt.undefined}</span>}</span>
          </div>
          {mode === 'circle' && (
            <p className="mt-1 flex items-center gap-1 text-xs text-[var(--muted)]">
              <Formula tex={`\\theta = ${exact.radLatex}`} />
            </p>
          )}
        </div>
      )}
    </div>
  );

  const identityBlock = released ? (
    <div className="space-y-1.5 border-t border-[var(--border)] pt-2">
      <h3 className="text-[0.6875rem] font-bold tracking-widest text-[var(--muted)] mono-font uppercase">// {txt.identityTitle}</h3>
      <div className="space-y-1 text-xs text-[var(--fg)]">
        <p className="flex flex-wrap items-center gap-1.5">
          <Formula tex={`\\sin^2 ${mode === 'circle' ? '\\theta' : refAngle} + \\cos^2 ${mode === 'circle' ? '\\theta' : refAngle}`} />
          <span>=</span><b className="tabular-nums">{T.fmtFixed(ratios.sin ** 2 + ratios.cos ** 2, 4)}</b>
        </p>
        <p className="flex flex-wrap items-center gap-1.5">
          <Formula tex={`\\tan ${mode === 'circle' ? '\\theta' : refAngle} \\cdot \\cot ${mode === 'circle' ? '\\theta' : refAngle}`} />
          <span>=</span>
          <b className="tabular-nums">{ratios.tan === null || ratios.cot === null ? txt.undefined : T.fmtFixed(ratios.tan * ratios.cot, 4)}</b>
        </p>
        <p className="flex flex-wrap items-center gap-1.5">
          <Formula tex={`\\sin ${mode === 'circle' ? '\\theta' : refAngle} = \\cos(90^\\circ - ${mode === 'circle' ? '\\theta' : refAngle})`} />
          <span>=</span><b className="tabular-nums">{T.fmtFixed(T.cosDeg(90 - refDeg), 4)}</b>
        </p>
      </div>
    </div>
  ) : null;

  const controlsPanel = (
    <div className="space-y-3 border-b border-[var(--border)] pb-3">
      <h3 className="text-[0.6875rem] font-bold uppercase tracking-widest text-[var(--muted)] mono-font">// {txt.params}</h3>
      {mode === 'right' ? (
        <>
          <ParamSlider label={txt.angleA} value={theta} min={5} max={85} step={1} onChange={setTheta} format={(v) => `${T.fmtAngle(v)}°`} />
          <ParamSlider label={txt.hypotenuse} value={hyp} min={4} max={9} step={0.5} onChange={setHyp} onAdjustStart={() => setGhostC(hyp)} format={(v) => T.fmtFixed(v, 1)} />
          <div className="grid grid-cols-3 gap-1.5">
            {ANGLE_PRESETS.map((a) => (
              <button key={a} type="button" onClick={() => { setTheta(a); setRefAngle('A'); }} className={`h-8 max-sm:h-10 rounded border text-xs mono-font tabular-nums transition-colors ${theta === a && refAngle === 'A' ? 'border-[var(--fg)] text-[var(--fg)] bg-[var(--accent-light)]' : 'border-[var(--border)] text-[var(--muted)] hover:border-[var(--fg)] hover:text-[var(--fg)]'}`}>{a}°</button>
            ))}
          </div>
          <div>
            <p className="mb-1 text-[0.5625rem] uppercase tracking-widest text-[var(--muted)] mono-font">// {txt.refTitle}</p>
            <div className="grid grid-cols-2 gap-1.5">
              {(['A', 'B'] as const).map((r) => (
                <button key={r} type="button" onClick={() => setRefAngle(r)} className={`h-8 max-sm:h-10 rounded border text-xs mono-font transition-colors ${refAngle === r ? 'border-[var(--fg)] text-[var(--fg)] bg-[var(--accent-light)]' : 'border-[var(--border)] text-[var(--muted)] hover:border-[var(--fg)] hover:text-[var(--fg)]'}`}>∠{r}</button>
              ))}
            </div>
          </div>
          {Math.abs(ghostC - hyp) > 0.02 && <p className="text-[0.6875rem] serif-font text-[var(--muted)]">{txt.scaleHint}</p>}
        </>
      ) : (
        <>
          <ParamSlider label={txt.angleTheta} value={circleTheta} min={smallAngle ? 1 : 0} max={smallAngle ? 20 : 360} step={1} onChange={setCircleTheta} format={(v) => `${T.fmtAngle(v)}°`} />
          <div className="grid grid-cols-4 gap-1.5">
            {CIRCLE_PRESETS.map((a) => (
              <button key={a} type="button" onClick={() => setCircleTheta(a)} className={`h-8 max-sm:h-10 rounded border text-xs mono-font tabular-nums transition-colors ${circleTheta === a ? 'border-[var(--fg)] text-[var(--fg)] bg-[var(--accent-light)]' : 'border-[var(--border)] text-[var(--muted)] hover:border-[var(--fg)] hover:text-[var(--fg)]'}`}>{a}°</button>
            ))}
          </div>
          <div className="grid grid-cols-2 gap-x-3 gap-y-2">
            <ToggleSwitch label={txt.showTan} checked={showTanLine} onChange={setShowTanLine} compact />
            <ToggleSwitch label={txt.showCot} checked={showCotLine} onChange={setShowCotLine} compact />
            <ToggleSwitch label={txt.showCos} checked={showCosWave} onChange={setShowCosWave} compact />
            <ToggleSwitch label={txt.smallAngleToggle} checked={smallAngle} onChange={setSmallAngle} compact />
            <ToggleSwitch label={txt.slopeToggle} checked={slopeOn} onChange={setSlopeOn} compact />
          </div>
          {smallAngle && <p className="text-[0.6875rem] serif-font text-[var(--muted)]">{txt.smallAngleNote}</p>}
          {slopeOn && <p className="text-[0.6875rem] serif-font text-[var(--muted)]">{txt.slopeNote}</p>}
        </>
      )}
    </div>
  );

  return (
    <LabStageShell titleZh="三角函数" titleEn="Trigonometric Functions" labId="trig" variant={isDesktop ? 'sheet' : 'default'} center={stageNav}>
      <div className="flex h-full min-h-0 w-full flex-col overflow-y-auto">
        <div className="flex h-full min-h-0 w-full flex-col gap-4 overflow-hidden">
          <div className="shrink-0 lg:hidden">{stageNav}</div>

          <div className="grid min-h-0 flex-1 grid-cols-1 gap-4 overflow-hidden lg:grid-cols-[minmax(0,1fr)_350px]">
            <CanvasSurface
              showToolbar={stage !== 'predict'}
              titleSlot={
                <div className="flex min-w-0 items-center gap-2 max-sm:w-full max-sm:justify-center">
                  <span className="hidden truncate sm:inline">//</span>
                  <div className="inline-flex h-7 shrink-0 items-center gap-0.5 rounded-md border border-[var(--border)] bg-[var(--panel-bg)] p-0.5">
                    {([['right', txt.modeRight], ['circle', txt.modeCircle]] as const).map(([m, label]) => (
                      <button
                        key={m}
                        type="button"
                        onClick={() => setMode(m)}
                        className={`compact inline-flex h-6 items-center rounded px-1.5 text-xs transition-colors ${mode === m ? 'bg-[var(--fg)] text-[var(--card-bg)]' : 'text-[var(--muted)] hover:text-[var(--fg)]'}`}
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                </div>
              }
              footerBar={stage === 'predict' ? undefined : measureBar}
            >
              {mode === 'right' ? (
                <RightTriangleCanvas
                  theta={theta}
                  hyp={hyp}
                  ghostC={ghostC}
                  refAngle={refAngle}
                  active={active}
                  onAngle={setTheta}
                  onHyp={setHyp}
                  onRef={setRefAngle}
                  onDragStart={() => setGhostC(hyp)}
                />
              ) : (
                <UnitCircleCanvas
                  theta={circleTheta}
                  showTan={showTanLine}
                  showCot={showCotLine}
                  showCosWave={showCosWave}
                  smallAngle={smallAngle}
                  slopeOn={slopeOn}
                  onTheta={setCircleTheta}
                />
              )}
            </CanvasSurface>

            <div className="min-h-0 overflow-y-auto border-t border-[var(--border)] pt-2 lg:border-l lg:border-t-0 lg:pl-3 lg:pt-0">
              {controlsPanel}
              {stage === 'predict' && (
                <div className="space-y-4 border border-[var(--border)] p-4">
                  <h3 className="text-[0.6875rem] font-bold uppercase tracking-widest text-[var(--muted)] mono-font">// {txt.predictTitle}</h3>
                  <p className="text-sm serif-font leading-relaxed text-[var(--fg)]">{txt.predictQuestion}</p>
                  <div className="grid gap-1.5 sm:grid-cols-2">
                    {([
                      ['double', txt.optDouble],
                      ['half', txt.optHalf],
                      ['same', txt.optSame],
                      ['unsure', txt.optUnsure],
                    ] as [PredictChoice, string][]).map(([value, label]) => (
                      <button
                        key={value}
                        type="button"
                        onClick={() => setPredict(value)}
                        className={`rounded border px-3 py-2 text-left text-sm transition-[border-color,background-color,color,transform] touch-manipulation active:scale-95 ${predict === value ? 'border-[var(--accent)] bg-[var(--accent-light)] font-medium text-[var(--fg)]' : 'border-[var(--border)] text-[var(--muted)] hover:border-[var(--fg)] hover:text-[var(--fg)]'}`}
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                  <p className="text-sm serif-font text-[var(--muted)]">{predComplete ? txt.predictDone : txt.predictHint}</p>
                  {predComplete && (
                    <button type="button" onClick={() => setStage('explore')} className="border border-[var(--fg)] px-4 py-2 text-sm text-[var(--fg)] transition-colors hover:bg-[var(--fg)] hover:text-[var(--card-bg)]">
                      {txt.revealLabel}
                    </button>
                  )}
                  {readoutCards}
                </div>
              )}

              {stage === 'explore' && (
                <div className="space-y-4">
                  <ExploreStage
                    cards={cards}
                    observations={observations}
                    onAddObservation={addObservation}
                    onClearObservations={() => setObservations([])}
                    notePlaceholder={txt.notePlaceholder}
                    recordLabel={txt.recordLabel}
                    clearLabel={txt.clearLabel}
                    emptyLabel={txt.exploreEmpty}
                    title={txt.exploreTitle}
                    activeIndex={activeCard}
                    onIndexChange={setActiveCard}
                  />
                  {readoutCards}
                  {identityBlock}
                </div>
              )}

              {stage === 'conclude' && (
                <div className="space-y-4 border border-[var(--border)] p-4">
                  <h3 className="text-[0.6875rem] font-bold uppercase tracking-widest text-[var(--muted)] mono-font">// {txt.concludeTitle}</h3>
                  <p className="text-sm serif-font leading-relaxed text-[var(--fg)]">{txt.concludeQuestion}</p>
                  {!predComplete && <p className="text-sm serif-font text-[var(--accent)]">{txt.concludeSkipHint}</p>}
                  {renderConcludeQ('q1', txt.q1, [{ value: 'double', label: txt.q1Double }, { value: 'half', label: txt.q1Half }, { value: 'same', label: txt.q1Same }])}
                  {renderConcludeQ('q2', txt.q2, [{ value: 'ab', label: txt.q2ab }, { value: 'ba', label: txt.q2ba }, { value: 'ac', label: txt.q2ac }, { value: 'bc', label: txt.q2bc }])}
                  {renderConcludeQ('q3', txt.q3, [{ value: 'pyth', label: txt.q3Pyth }, { value: 'productZero', label: txt.q3ProductZero }, { value: 'equal', label: txt.q3Equal }, { value: 'sec', label: txt.q3Sec }])}
                  {renderConcludeQ('q4', txt.q4, [{ value: 'bothUp', label: txt.q4BothUp }, { value: 'bothDown', label: txt.q4BothDown }, { value: 'mix', label: txt.q4Mix }, { value: 'unknown', label: txt.q4Unknown }])}
                  {!showFeedback && concludeComplete && (
                    <button type="button" onClick={() => setShowFeedback(true)} className="border border-[var(--fg)] px-4 py-2 text-sm text-[var(--fg)] transition-colors hover:bg-[var(--fg)] hover:text-[var(--card-bg)]">
                      {lang === 'zh' ? '查看反馈' : 'Check answers'}
                    </button>
                  )}
                  {!concludeComplete && <p className="text-sm serif-font text-[var(--muted)]">{txt.concludeHint}</p>}
                  {showFeedback && (
                    <div className="space-y-3 border-t border-[var(--border)] pt-2">
                      <p className="text-sm serif-font leading-relaxed text-[var(--fg)]">{txt.feedbackText}</p>
                      <div>
                        <h4 className="mb-2 text-[0.6875rem] font-bold uppercase tracking-widest text-[var(--muted)] mono-font">// {txt.tipsTitle}</h4>
                        <ul className="space-y-1">
                          {txt.tips.map((tip, i) => (
                            <li key={i} className="border-l border-[var(--border)] pl-3 text-sm serif-font text-[var(--fg)]">{tip}</li>
                          ))}
                        </ul>
                      </div>
                      <ConcludeNextActions labId="trig" />
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>

        </div>
      </div>
    </LabStageShell>
  );
}
