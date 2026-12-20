/**
 * @license
 * SPDX-License-Identifier: AGPL-3.0
 *
 * Quiz 零 Token 自洽校验守卫（注册模块，不含执行入口）。
 *
 * 验证对象：src/lib/ai-quiz.ts 的
 *   ① salvageJsonObjectsFromTruncatedArray —— 截断 JSON 数组的闭合对象抢救
 *      （转义引号 / LaTeX 花括号不能骗到状态机；未闭合尾巴必须被丢弃）；
 *   ② validateQuizQuestionConsistency —— L1 逐题自洽筛选
 *      （选项去重 / 解析收尾结论与 answerIdx 矛盾 / 排除句字母绝不误伤）；
 *   ③ parseQuizBatchChecked 的 droppedInvalid 接线（合法批量零误伤）。
 *
 * 全部纯本地、零网络、零定时器——毫秒级。
 */
import assert from 'node:assert';
import type { TestFn } from '../../harness';
import {
  parseQuizBatchChecked,
  salvageJsonObjectsFromTruncatedArray,
  validateQuizQuestionConsistency,
  type QuizQuestion,
} from '../../../lib/ai-quiz';

const q = (over: Partial<QuizQuestion>): QuizQuestion => ({
  question: '题干',
  options: ['甲', '乙', '丙', '丁'],
  answerIdx: 0,
  explanation: '解析',
  type: 'choice',
  fillAnswers: [],
  ...over,
});

export function registerAiQuizGuardTests(test: TestFn, testAsync: TestFn): void {
  test('抢救器：闭合对象全部救回，未闭合尾巴丢弃', () => {
    assert.deepEqual(salvageJsonObjectsFromTruncatedArray(''), [], '空输入');
    assert.deepEqual(salvageJsonObjectsFromTruncatedArray('[]'), [], '空数组');
    assert.deepEqual(salvageJsonObjectsFromTruncatedArray('不是 JSON'), []);
    const a = JSON.stringify({ q: '第一题' });
    const b = JSON.stringify({ q: '第二题' });
    assert.deepEqual(salvageJsonObjectsFromTruncatedArray(`[${a},${b}]`), [a, b], '完整数组全救回');
    assert.deepEqual(salvageJsonObjectsFromTruncatedArray(`[${a},${b}`), [a, b], '截断尾巴（b 未闭合）丢弃');
    assert.deepEqual(salvageJsonObjectsFromTruncatedArray(`[${a},`), [a], '截断在分隔符后');
    assert.deepEqual(salvageJsonObjectsFromTruncatedArray(`[{"q":`), [], '第一个对象都没闭合：零抢救');
  });

  test('抢救器：转义引号与 LaTeX 花括号不能骗到状态机', () => {
    // 含转义引号 \" 与 LaTeX \frac{a}{b} 的题干 —— 正则扫描会在这里翻车
    const tricky = JSON.stringify({ q: '他说：\\"你好\\"，公式 \\(\\frac{a}{b}\\)' });
    assert.deepEqual(salvageJsonObjectsFromTruncatedArray(`[${tricky}]`), [tricky], '转义+花括号完整对象');
    // 截断点在字符串中间（转义引号之后）：closed 部分只有前一个对象
    const part = tricky.slice(0, tricky.length - 6); // 砍掉结尾 6 字符（字符串被切一半）
    assert.deepEqual(
      salvageJsonObjectsFromTruncatedArray(`[{"n":1},${part}`),
      ['{"n":1}'],
      '切在转义串中间：只有前面的对象能救',
    );
    // 字符串里的 { } 不参与配对
    const braces = JSON.stringify({ q: '集合 {1,2} 与 {3}' });
    assert.deepEqual(salvageJsonObjectsFromTruncatedArray(`[${braces}`), [braces]);
  });

  test('抢救器：嵌套对象按顶层配对（内层 } 不截断外层）', () => {
    const nested = JSON.stringify({ q: '题', meta: { a: 1, b: { c: 2 } } });
    assert.deepEqual(salvageJsonObjectsFromTruncatedArray(`[${nested},${JSON.stringify({ z: 9 })}`), [nested, '{"z":9}']);
  });

  test('L1 校验：合法选择题/填空题全保留（零误伤）', () => {
    const good: QuizQuestion[] = [
      q({}), // 标准四选一
      q({ answerIdx: 3 }), // 末位答案
      q({ type: 'fill', options: [], answerIdx: -1, fillAnswers: ['0.5A', '500mA'] }), // 合法填空
    ];
    const [kept, dropped] = validateQuizQuestionConsistency(good);
    assert.equal(kept.length, 3, '合法题必须全保留');
    assert.equal(dropped.length, 0);
  });

  test('L1 校验：基本完整性（空题干/选项不足/答案越界/空选项）', () => {
    const cases: QuizQuestion[] = [
      q({ question: '' }),
      q({ options: ['甲'], answerIdx: 0 }), // 只有 1 个选项
      q({ answerIdx: 4 }), // 越界
      q({ answerIdx: -1 }), // 未解析出答案
      q({ options: ['甲', '', '丙', '丁'] }), // 空选项
    ];
    for (const bad of cases) {
      const [kept, dropped] = validateQuizQuestionConsistency([bad]);
      assert.equal(kept.length, 0, `「${JSON.stringify(bad)}」必须被筛掉`);
      assert.equal(dropped.length, 1);
    }
  });

  test('L1 校验：选项去重（剥字母前缀与空白后比对）', () => {
    const [kept, dropped] = validateQuizQuestionConsistency([
      q({ options: ['A. 5 Ω', 'B. 5Ω', 'C. 3Ω', 'D. 4Ω'] }), // 前缀+空白后同值
      q({ options: ['(A) 5Ω', 'B. 5 Ω', 'C. 3Ω', 'D. 4Ω'] }), // 括号前缀形态
      q({ options: ['5Ω', '5Ω', '3Ω', '4Ω'] }), // 裸重复
    ]);
    assert.equal(kept.length, 0, '三组重复都必须被筛掉');
    assert.equal(dropped.length, 3);
    // 选项含相同数字但语义不同（如 5Ω 与 5.0Ω 不同串）不算重复
    const [kept2] = validateQuizQuestionConsistency([q({ options: ['5Ω', '5.0Ω', '3Ω', '4Ω'] })]);
    assert.equal(kept2.length, 1, '不同串不算重复');
  });

  test('L1 校验：解析收尾结论与 answerIdx 矛盾 → 整题丢弃（核心）', () => {
    const [kept, dropped] = validateQuizQuestionConsistency([
      q({ answerIdx: 1, explanation: '由公式可得，故选 C' }), // 结论 C(2) ≠ 答案 B(1)
      q({ answerIdx: 0, explanation: '因此选 D' }),
      q({ answerIdx: 2, explanation: '综上所述，选 A' }),
      q({ answerIdx: 1, explanation: '答案为 A' }),
      q({ answerIdx: 0, explanation: '正确答案是 B' }),
      q({ answerIdx: 3, explanation: 'Answer: A' }),
    ]);
    assert.equal(kept.length, 0, '六种矛盾形态必须全部被筛掉');
    assert.equal(dropped.length, 6);
    // 结论一致时不误伤
    const [kept2] = validateQuizQuestionConsistency([q({ answerIdx: 2, explanation: '故选 C' })]);
    assert.equal(kept2.length, 1);
  });

  test('L1 校验：排除句里提到的字母绝不误伤（取最后一次结论引导词）', () => {
    const [kept] = validateQuizQuestionConsistency([
      // 排除 A、B 之后选 C：不能因为开头提到 A 就当成结论
      q({ answerIdx: 2, explanation: 'A 项错误，电流没有这么算的；B 项有误，单位不对；故选 C' }),
      q({ answerIdx: 2, explanation: 'A 错。B 也不对。因此选 C' }),
      // 解析里先出现干扰句、末尾才是真结论：以最后一次为准
      q({ answerIdx: 1, explanation: '有人会误以为答案是 A，但那样量纲不对；所以正确答案是 B' }),
    ]);
    assert.equal(kept.length, 3, '排除句形态必须全部保留');
    // 结论引导词出现多次：最后一次说了算
    const [kept2, dropped2] = validateQuizQuestionConsistency([
      q({ answerIdx: 3, explanation: '答案为 A？不对，重新算：故选 D' }), // 最后结论 D，一致
    ]);
    assert.equal(kept2.length + dropped2.length, 1);
    assert.equal(kept2.length, 1, '最后一次结论（D）与 answerIdx 一致：保留');
    // 末尾结论与答案矛盾（即使开头提过一致的字母）
    const [kept3] = validateQuizQuestionConsistency([
      q({ answerIdx: 0, explanation: 'A 是对的；综上，选 B' }), // 最后结论 B(1) ≠ A(0)
    ]);
    assert.equal(kept3.length, 0, '末尾结论矛盾必须筛掉');
  });

  test('parseQuizBatchChecked：droppedInvalid 接线 + 既有格式零回归', () => {
    const GOOD = '【第1题】\n【类型】单选\n【题目】下列说法正确的是\nA. 甲\nB. 乙\nC. 丙\nD. 丁\n【答案】B\n【解析】乙符合定义，故选 B。\n\n【第2题】\n【类型】填空\n【题目】阻值是 ____。\n【答案】20 欧姆\n【解析】R=U/I。';
    const r = parseQuizBatchChecked(GOOD, 2);
    assert.equal(r.items.length, 2, '合法批量零误伤');
    assert.equal(r.droppedInvalid.length, 0);
    // 混入一道解析与答案矛盾的题（第2题答案 B 但解析说故选 C）
    const POISONED = `${GOOD}\n\n【第3题】\n【类型】单选\n【题目】说法错误的是\nA. 甲\nB. 乙\nC. 丙\nD. 丁\n【答案】B\n【解析】错误的是丙，故选 C。`;
    const r2 = parseQuizBatchChecked(POISONED, 3);
    assert.equal(r2.items.length, 2, '毒题被 L1 筛掉');
    assert.equal(r2.droppedInvalid.length, 1, '且进 droppedInvalid 不静默');
    assert.equal(r2.short, true, '题数因此不足');
  });
}

