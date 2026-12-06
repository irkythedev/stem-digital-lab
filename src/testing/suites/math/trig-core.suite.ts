/**
 * @license
 * SPDX-License-Identifier: AGPL-3.0
 *
 * 三角函数计算核测试（注册模块，不含执行入口）。
 *
 * 覆盖：相似缩放不变性、30°/45°/60° 精确根式、90°/270° 的 tan 奇点与
 * 0°/180°/360° 的 cot 奇点（无 Infinity / NaN / -0）、小角近似收敛、
 * 切线斜率 = cos θ，以及特殊角查找与格式化。
 */
import assert from 'node:assert';
import type { TestFn } from '../../harness';
import * as T from '../../../labs/math/trig-core';

/** 近似相等断言：默认 1e-12，浮点三角函数足够。 */
function close(actual: number, expected: number, eps = 1e-12, msg?: string) {
  assert.ok(Math.abs(actual - expected) <= eps, msg ?? `${actual} ≠ ${expected}`);
}

export function registerTrigCoreTests(test: TestFn): void {
  test('相似缩放：θ 不变时三边同比例伸缩，四组比值恒定', () => {
    for (const theta of [30, 45, 60]) {
      const base = T.rightTriangle(theta, 4);
      const baseSin = base.a / base.c;
      const baseCos = base.b / base.c;
      const baseTan = base.a / base.b;
      const baseCot = base.b / base.a;
      for (const c of [4, 6, 9]) {
        const tri = T.rightTriangle(theta, c);
        close(tri.a / tri.c, baseSin, 1e-12, `θ=${theta}, c=${c} 的 sin 比值漂移`);
        close(tri.b / tri.c, baseCos, 1e-12, `θ=${theta}, c=${c} 的 cos 比值漂移`);
        close(tri.a / tri.b, baseTan, 1e-12, `θ=${theta}, c=${c} 的 tan 比值漂移`);
        close(tri.b / tri.a, baseCot, 1e-12, `θ=${theta}, c=${c} 的 cot 比值漂移`);
      }
      // 斜边翻倍，三边同步翻倍（相似，而非只看比值）
      const one = T.rightTriangle(theta, 4);
      const two = T.rightTriangle(theta, 8);
      close(two.a, one.a * 2);
      close(two.b, one.b * 2);
      close(two.c, one.c * 2);
    }
  });

  test('30°/45°/60° 精确根式与四位小数近似一致', () => {
    const expect: Record<number, { sin: number; cos: number; tan: number; cot: number }> = {
      30: { sin: 0.5, cos: Math.sqrt(3) / 2, tan: Math.sqrt(3) / 3, cot: Math.sqrt(3) },
      45: { sin: Math.sqrt(2) / 2, cos: Math.sqrt(2) / 2, tan: 1, cot: 1 },
      60: { sin: Math.sqrt(3) / 2, cos: 0.5, tan: Math.sqrt(3), cot: Math.sqrt(3) / 3 },
    };
    for (const [deg, v] of Object.entries(expect)) {
      const t = T.trigAt(Number(deg));
      close(t.sin, v.sin, 1e-12, `${deg}° sin`);
      close(t.cos, v.cos, 1e-12, `${deg}° cos`);
      close(t.tan as number, v.tan, 1e-12, `${deg}° tan`);
      close(t.cot as number, v.cot, 1e-12, `${deg}° cot`);
    }
    // 精确 LaTeX 表
    assert.strictEqual(T.exactAcuteAt(30)?.sinLatex, '\\frac{1}{2}');
    assert.strictEqual(T.exactAcuteAt(30)?.cosLatex, '\\frac{\\sqrt{3}}{2}');
    assert.strictEqual(T.exactAcuteAt(45)?.radLatex, '\\frac{\\pi}{4}');
    assert.strictEqual(T.exactAcuteAt(60)?.tanLatex, '\\sqrt{3}');
    assert.strictEqual(T.exactAcuteAt(26), undefined);
    // 360° 与 0° 的弧度分数
    assert.strictEqual(T.exactAt(360)?.radLatex, '2\\pi');
    assert.strictEqual(T.exactAt(0)?.radLatex, '0');
  });

  test('奇点：tan 在 90°/270°、cot 在 0°/180°/360° 返回 null（无 Infinity/NaN/-0）', () => {
    for (const deg of [90, 270, -90, 450]) {
      assert.strictEqual(T.isTanUndefined(deg), true, `${deg}° 应判 tan 无意义`);
      assert.strictEqual(T.trigAt(deg).tan, null, `${deg}° tan 应为 null`);
    }
    for (const deg of [0, 180, 360, -180]) {
      assert.strictEqual(T.isCotUndefined(deg), true, `${deg}° 应判 cot 无意义`);
      assert.strictEqual(T.trigAt(deg).cot, null, `${deg}° cot 应为 null`);
    }
    // 非奇点不得误判
    for (const deg of [0, 30, 45, 60, 180]) assert.strictEqual(T.isTanUndefined(deg), false);
    for (const deg of [30, 45, 90, 270]) assert.strictEqual(T.isCotUndefined(deg), false);

    for (let deg = 0; deg <= 360; deg++) {
      const t = T.trigAt(deg);
      for (const key of ['sin', 'cos', 'tan', 'cot'] as const) {
        const v = t[key];
        if (v === null) continue;
        assert.ok(Number.isFinite(v), `${deg}° 的 ${key} 非有限数`);
        assert.ok(!Object.is(v, -0), `${deg}° 的 ${key} 出现 -0`);
      }
    }
    // 90° 的 cos 不得以 6.12e-17 形式漏出
    assert.strictEqual(T.trigAt(90).cos, 0);
    assert.strictEqual(T.trigAt(90).cot, 0);
  });

  test('格式化：null 读「—」，浮点毛刺归零，绝不出现 -0.0000', () => {
    assert.strictEqual(T.fmtFixed(null), '—');
    assert.strictEqual(T.fmtFixed(6.12e-17), '0.0000');
    assert.strictEqual(T.fmtFixed(-1e-15), '0.0000');
    assert.ok(!T.fmtFixed(-1e-15).includes('-'));
    assert.strictEqual(T.fmtFixed(0.5), '0.5000');
    assert.strictEqual(T.normZero(-0), 0);
    assert.strictEqual(Object.is(T.normZero(-0), -0), false);
    assert.strictEqual(T.fmtAngle(30), '30');
    assert.strictEqual(T.fmtAngle(30.5), '30.5');
  });

  test('小角近似：sinθ/θ → 1，且 sinθ < θ < tanθ', () => {
    assert.strictEqual(T.smallAngleRatio(0), 1, 'θ=0 必须返回极限值 1');
    const ratios = [1, 5, 10, 20].map((d) => T.smallAngleRatio(d));
    for (const r of ratios) assert.ok(r > 0.96 && r <= 1, `比值越界：${r}`);
    // 角度越小，比值越接近 1
    for (let i = 1; i < ratios.length; i++) {
      assert.ok(ratios[i - 1] > ratios[i], 'sinθ/θ 应随角度增大而单调下降');
    }
    close(T.smallAngleRatio(5), 0.99873124, 1e-6);
    // sinθ < θ < tanθ（弧度）
    for (const deg of [1, 5, 10, 20]) {
      const rad = T.degToRad(deg);
      const sin = T.sinDeg(deg);
      const tan = T.trigAt(deg).tan as number;
      assert.ok(sin < rad, `${deg}°：sinθ 应小于 θ`);
      assert.ok(rad < tan, `${deg}°：θ 应小于 tanθ`);
    }
  });

  test('切线斜率恒等于 cos θ（含波峰/原点归零）', () => {
    assert.strictEqual(T.tangentSlope(0), 1);
    assert.strictEqual(T.tangentSlope(90), 0);
    assert.strictEqual(T.tangentSlope(180), -1);
    assert.strictEqual(T.tangentSlope(270), 0);
    for (let deg = 0; deg <= 360; deg++) {
      close(T.tangentSlope(deg), T.cosDeg(deg), 1e-12, `${deg}° 切线斜率 ≠ cos`);
    }
  });

  test('直角三角形三边：a = c·sinθ，b = c·cosθ，无 NaN', () => {
    const tri = T.rightTriangle(30, 6);
    close(tri.a, 3);
    close(tri.b, 3 * Math.sqrt(3));
    close(tri.a ** 2 + tri.b ** 2, tri.c ** 2, 1e-9, '应满足勾股定理');
    for (const deg of [5, 30, 45, 60, 85]) {
      const t = T.rightTriangle(deg, 7);
      assert.ok(Number.isFinite(t.a) && Number.isFinite(t.b) && Number.isFinite(t.c));
      assert.ok(t.a >= 0 && t.b >= 0);
    }
  });
}
