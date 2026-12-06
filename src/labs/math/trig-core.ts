/**
 * @license
 * SPDX-License-Identifier: AGPL-3.0
 *
 * 锐角三角函数计算核（纯函数，零 React / DOM / WASM 依赖）。
 *
 * 供 Trig.tsx 与测试共用：
 * - 角度 ↔ 弧度；
 * - 特殊角的精确 LaTeX 根式与弧度分数；
 * - 浮点零容差归一化（|x| < 1e-12 归零，消除 -0）；
 * - 严格奇点判定：tan 在 90° + 180°k 返回 null，cot 在 180°k 返回 null；
 * - 小角近似 sinθ / θ 与正弦波形切线斜率。
 *
 * 所有对外读数一律走本模块，组件层不再自行 Math.tan / Math.sin，
 * 避免 NaN、Infinity、-0 与 6.12e-17 一类浮点毛刺漏进画布。
 */

/** 浮点零容差：小于该量级一律视作 0。 */
export const TRIG_EPS = 1e-12;

/** 奇点判定容差（角度制，单位：度）。 */
const ANGLE_EPS = 1e-9;

/** 归零：-0 与亚 ulp 毛刺都折叠成 +0。 */
export function normZero(x: number): number {
  if (!Number.isFinite(x)) return 0;
  return Math.abs(x) < TRIG_EPS ? 0 : x;
}

export function degToRad(deg: number): number {
  return (deg * Math.PI) / 180;
}

export function radToDeg(rad: number): number {
  return (rad * 180) / Math.PI;
}

/** 角度规整到 [0, 360)。 */
export function normalizeAngle(deg: number): number {
  const m = deg % 360;
  return m < 0 ? m + 360 : m;
}

/** tan 在 90° + 180°k 处无意义。 */
export function isTanUndefined(deg: number): boolean {
  const d = Math.abs(normalizeAngle(deg) % 180);
  return Math.abs(d - 90) < ANGLE_EPS;
}

/** cot 在 180°k（即 0°、180°、360°…）处无意义。 */
export function isCotUndefined(deg: number): boolean {
  const d = Math.abs(normalizeAngle(deg) % 180);
  return d < ANGLE_EPS || Math.abs(d - 180) < ANGLE_EPS;
}

export interface TrigValue {
  /** 正弦值，已归零。 */
  sin: number;
  /** 余弦值，已归零。 */
  cos: number;
  /** 正切值；奇点返回 null。 */
  tan: number | null;
  /** 余切值；奇点返回 null。 */
  cot: number | null;
}

/** 某一角度的四组三角函数值；奇点返回 null，绝不返回 Infinity / NaN。 */
export function trigAt(deg: number): TrigValue {
  const rad = degToRad(deg);
  const sin = normZero(Math.sin(rad));
  const cos = normZero(Math.cos(rad));
  const tan = isTanUndefined(deg) ? null : normZero(sin / cos);
  const cot = isCotUndefined(deg) ? null : normZero(cos / sin);
  return { sin, cos, tan, cot };
}

/** 正弦值（单独取用，避免组件重复判奇点）。 */
export function sinDeg(deg: number): number {
  return normZero(Math.sin(degToRad(deg)));
}

/** 余弦值。 */
export function cosDeg(deg: number): number {
  return normZero(Math.cos(degToRad(deg)));
}

/* ---------- 特殊角精确值 ---------- */

export interface SpecialAngle {
  deg: number;
  /** 弧度分数的精确 LaTeX。 */
  radLatex: string;
  sinLatex: string;
  cosLatex: string;
  /** 奇点为 null。 */
  tanLatex: string | null;
  /** 奇点为 null。 */
  cotLatex: string | null;
}

const R3 = '\\frac{\\sqrt{3}}{3}';
const R2 = '\\frac{\\sqrt{2}}{2}';
const H3 = '\\frac{\\sqrt{3}}{2}';

export const SPECIAL_ANGLES: readonly SpecialAngle[] = [
  { deg: 0, radLatex: '0', sinLatex: '0', cosLatex: '1', tanLatex: '0', cotLatex: null },
  { deg: 30, radLatex: '\\frac{\\pi}{6}', sinLatex: '\\frac{1}{2}', cosLatex: H3, tanLatex: R3, cotLatex: '\\sqrt{3}' },
  { deg: 45, radLatex: '\\frac{\\pi}{4}', sinLatex: R2, cosLatex: R2, tanLatex: '1', cotLatex: '1' },
  { deg: 60, radLatex: '\\frac{\\pi}{3}', sinLatex: H3, cosLatex: '\\frac{1}{2}', tanLatex: '\\sqrt{3}', cotLatex: R3 },
  { deg: 90, radLatex: '\\frac{\\pi}{2}', sinLatex: '1', cosLatex: '0', tanLatex: null, cotLatex: '0' },
  { deg: 120, radLatex: '\\frac{2\\pi}{3}', sinLatex: H3, cosLatex: '-\\frac{1}{2}', tanLatex: '-\\sqrt{3}', cotLatex: `-${R3}` },
  { deg: 135, radLatex: '\\frac{3\\pi}{4}', sinLatex: R2, cosLatex: `-${R2}`, tanLatex: '-1', cotLatex: '-1' },
  { deg: 150, radLatex: '\\frac{5\\pi}{6}', sinLatex: '\\frac{1}{2}', cosLatex: `-${H3}`, tanLatex: `-${R3}`, cotLatex: '-\\sqrt{3}' },
  { deg: 180, radLatex: '\\pi', sinLatex: '0', cosLatex: '-1', tanLatex: '0', cotLatex: null },
  { deg: 270, radLatex: '\\frac{3\\pi}{2}', sinLatex: '-1', cosLatex: '0', tanLatex: null, cotLatex: '0' },
  { deg: 360, radLatex: '2\\pi', sinLatex: '0', cosLatex: '1', tanLatex: '0', cotLatex: null },
];

/**
 * 精确查找特殊角；非特殊角返回 undefined。
 * 先按原始角度匹配（360° 不会被 0° 抢先命中），未命中再按 [0,360) 规整匹配。
 */
export function exactAt(deg: number): SpecialAngle | undefined {
  const raw = SPECIAL_ANGLES.find((a) => Math.abs(a.deg - deg) < ANGLE_EPS);
  if (raw) return raw;
  const d = normalizeAngle(deg);
  return SPECIAL_ANGLES.find((a) => Math.abs(a.deg - d) < ANGLE_EPS);
}

/** 锐角范围内的精确值（30° / 45° / 60°），供直角三角形模式展示。 */
export function exactAcuteAt(deg: number): SpecialAngle | undefined {
  return SPECIAL_ANGLES.find((a) => a.deg >= 30 && a.deg <= 60 && Math.abs(a.deg - deg) < ANGLE_EPS);
}

/* ---------- 格式化 ---------- */

/**
 * 定点小数格式化：
 * - null / 非有限数 → '—'（由调用方替换为「无意义」）；
 * - 亚容差归零后输出，杜绝「-0.0000」。
 */
export function fmtFixed(x: number | null, digits = 4): string {
  if (x === null || !Number.isFinite(x)) return '—';
  const v = normZero(x);
  let s = v.toFixed(digits);
  if (/^-0(\.0+)?$/.test(s)) s = s.replace(/^-/, '');
  return s;
}

/** 角度读数：整数角不带小数，其余保留一位。 */
export function fmtAngle(deg: number): string {
  const v = normZero(deg);
  return Number.isInteger(v) ? String(v) : v.toFixed(1);
}

/* ---------- 直角三角形 ---------- */

export interface RightTriangleSides {
  /** 斜边 c = AB。 */
  c: number;
  /** ∠A 的对边 a = BC。 */
  a: number;
  /** ∠A 的邻边 b = AC。 */
  b: number;
  /** 当前考察的锐角（度）。 */
  theta: number;
}

/** 由锐角 θ 与斜边 c 生成直角三角形三边。 */
export function rightTriangle(thetaDeg: number, hypotenuse: number): RightTriangleSides {
  const c = Math.max(0, hypotenuse);
  const rad = degToRad(thetaDeg);
  return {
    c,
    a: normZero(c * Math.sin(rad)),
    b: normZero(c * Math.cos(rad)),
    theta: thetaDeg,
  };
}

/* ---------- 微积分直觉 ---------- */

/**
 * 小角近似比值 sinθ / θ（θ 用弧度）。
 * θ = 0 时返回极限值 1，不产生 0 / 0 的 NaN。
 */
export function smallAngleRatio(deg: number): number {
  const t = degToRad(deg);
  if (Math.abs(t) < TRIG_EPS) return 1;
  return normZero(Math.sin(t) / t);
}

/**
 * 正弦波形 y = sin θ 在 θ 处的切线斜率。
 * 与同角度的 cos θ 精确相等；波峰 / 波谷处归零。
 */
export function tangentSlope(deg: number): number {
  return cosDeg(deg);
}
