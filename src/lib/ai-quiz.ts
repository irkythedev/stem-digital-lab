/**
 * @license
 * SPDX-License-Identifier: AGPL-3.0
 *
 * AI 出题练习（Quiz）数据解析与判分：
 * - 解析：把 AI 按 buildQuizPrompt 输出的格式化单题解析为结构化对象。
 *   宽容解析：精确 marker 优先，变体回退，最后降级为「原样题目 + 无选项」。
 * - 判分：judgeFillAnswer 填空题三级归一化（数字容差 / 单位归一 / LaTeX 等价）。
 *
 * 题型：choice（四选一）与 fill（填空）。填空记录 options=[] 且 answerIdx=-1，
 * 与「解析失败」（options 非空但 answerIdx=-1）不冲突。
 */

import { QUIZ_SENTINEL } from './ai-config';

export type QuizType = 'choice' | 'fill';

export interface QuizQuestion {
  /** 题干（可能含 LaTeX 公式）；填空题为含空位（____）的题干 */
  question: string;
  /** 选项（选择题 0-4 个；填空题为空数组） */
  options: string[];
  /** 正确选项下标（0-3；填空题恒 -1；选择题解析失败也为 -1） */
  answerIdx: number;
  /** 解析（为什么对/错） */
  explanation: string;
  /** 题型：choice / fill（老数据缺省按 options 长度回退为 choice） */
  type: QuizType;
  /** 填空题标准答案（可多个等价写法；选择题为空数组） */
  fillAnswers: string[];
}

/** 提取连续选项行（A./B./C./D. 或 A、B、… 开头），返回选项数组与消费到的下标 */
function extractOptions(lines: string[], from: number): { options: string[]; next: number } {
  const options: string[] = [];
  let i = from;
  while (i < lines.length && options.length < 4) {
    const line = lines[i].trim();
    const m = line.match(/^([A-Da-d])[.、)．:：]\s*(.*)$/);
    if (m) {
      const idx = m[1].toUpperCase().charCodeAt(0) - 65;
      // 允许跳过缺失的选项字母（如只有 B C D），但仍要尽量对齐 A B C D
      while (options.length < idx) options.push('');
      options.push(m[2].trim());
      i++;
    } else {
      break;
    }
  }
  return { options, next: i };
}

/** 判断答案文本是否为「选项字母」形式（A/B/C/D 单字母） */
function choiceLetter(text: string): string {
  // 模型输出形态极不稳定：**B**、`B`、"B"、B.、B。、B（正确答案）、答案：B 都应认成选项字母。
  // 先去掉括号注释与「答案：」前缀，再去掉 Markdown/引号/中英标点与空白，最后取唯一字母。
  // 注意：调用方必须用本函数的返回值取字母——拿原始串取首字符会在 **B** 这类形态上算错。
  const t = text
    .trim()
    .replace(/^答案\s*[:：]\s*/, '')
    .replace(/[（(][^）)]*[）)]/g, '')
    .replace(/[`*_"'「」『』【】\[\]{}().,。，、；;:：!！?？\s]/g, '');
  return /^[A-Da-d]$/.test(t) ? t.toUpperCase() : '';
}

function isChoiceLetter(text: string): boolean {
  return choiceLetter(text) !== '';
}

/**
 * 剥离模型爱加的包裹：整段被 ``` / ~~~ 围起来时，【答案】行尾会挂上围栏字符，
 * 导致选项字母识别失败、单选被误判成填空。独立行的围栏与行内残片都要清掉。
 */
export function stripModelDecorations(raw: string): string {
  return (raw || '')
    .replace(/^[ \t]*(?:```|~~~)[a-zA-Z0-9_-]*[ \t]*$/gm, '')
    .split('```')
    .join('')
    .split('~~~')
    .join('')
    .replace(/\r\n?/g, '\n');
}

/**
 * 把 AI 原始输出解析为 QuizQuestion（宽容失败降级）。
 * 答案段为 A-D 单字母 → 选择题；否则 → 填空题（fillAnswers 按「或/or」拆分）。
 */
export function parseQuizQuestion(raw: string): QuizQuestion {
  const src = stripModelDecorations(raw);
  if (!src || !src.trim()) {
    return { question: '', options: [], answerIdx: -1, explanation: '', type: 'choice', fillAnswers: [] };
  }
  const text = src.trim();
  // 按字段名切分（支持中文【】）
  const parts = text.split(/\n(?=【题目】|【答案】|【解析】|【类型】)/);
  let question = '';
  let answerRaw = '';
  let explanation = '';
  let typeRaw = '';
  let body = text; // 默认：整段作为题目区（解析失败兜底）

  for (const seg of parts) {
    if (seg.startsWith('【题目】')) {
      question = seg.slice('【题目】'.length).trim();
      body = seg;
    } else if (seg.startsWith('【答案】')) {
      answerRaw = seg.slice('【答案】'.length).trim();
    } else if (seg.startsWith('【解析】')) {
      explanation = seg.slice('【解析】'.length).trim();
    } else if (seg.startsWith('【类型】')) {
      typeRaw = seg.slice('【类型】'.length).trim();
    }
  }

  // 从 body 提取选项（跳过题干行）
  const bodyLines = body.split('\n');
  const { options, next } = extractOptions(bodyLines, 1);

  // 若 body 内选项不足 4 个，回退到全文本里找（AI 可能把选项和题干混排）
  let opts = options;
  if (opts.length < 4) {
    const { options: o2 } = extractOptions(text.split('\n'), 0);
    if (o2.length > opts.length) opts = o2;
  }

  // 题干里剥离选项行（AI 有时把选项写在题干行内，如 "请问...？A. ... B. ..."）
  const qLines = question.split('\n').filter((l) => !/^[A-Da-d][.、)．:：]/.test(l.trim()));
  question = qLines.join('\n').trim();

  // 题型判定：显式【类型】优先；否则按答案形态回退
  const answerLetter = choiceLetter(answerRaw);
  const type: QuizType =
    (typeRaw || '').toLowerCase().includes('填') || /fill/i.test(typeRaw)
      ? 'fill'
      : (typeRaw || '').toLowerCase().includes('单') || /choice|select/i.test(typeRaw)
        ? 'choice'
        : answerLetter
          ? 'choice'
          : 'fill';
  const answerIdx = answerLetter ? answerLetter.charCodeAt(0) - 65 : -1;

  // 填空答案拆分：按「或 / or / ｜ / |」分隔，trim + 去空
  const fillAnswers = type === 'fill'
    ? answerRaw.split(/\s*(?:或|或者|or|｜|\|)\s*/i)
        .map((s) => s.trim())
        .filter((s) => s.length > 0 && s.length <= 60)
    : [];

  return {
    question: question || text.slice(0, 200),
    options: opts.slice(0, 4),
    answerIdx: answerIdx >= 0 && answerIdx < 4 ? answerIdx : -1,
    explanation,
    type,
    fillAnswers,
  };
}

/**
 * 批量解析 AI 出题输出（buildQuizPrompt 的「第 N 题」分组格式）。
 * 按「【第N题】」或空行分组，对每组复用 parseQuizQuestion 的宽容解析；
 * 选择题要求 options≥2 且 answerIdx≥0；填空题要求 fillAnswers 非空。
 */
export function parseQuizBatch(raw: string, expectedCount?: number): QuizQuestion[] {
  const cleaned = stripModelDecorations(raw);
  if (!cleaned || !cleaned.trim()) return [];
  const text = cleaned.trim();
  // 1) 按【第N题】显式分组
  const marked = text.split(/\n(?=【第\d+题】)/).filter((s) => s.includes('【第'));
  // 2) 无显式标记时按空行分组（AI 可能省略编号）
  const grouped = marked.length > 0 ? marked : text.split(/\n\s*\n/).filter((s) => s.includes('【题目】'));
  const out: QuizQuestion[] = [];
  const isAcceptable = (q: QuizQuestion) => {
    if (!q.question) return false;
    if (q.type === 'fill') return q.fillAnswers.length > 0;
    return q.options.length >= 2 && q.answerIdx >= 0;
  };
  for (const group of grouped) {
    // 去掉「第N题」行本身
    const clean = group.replace(/^【第\d+题】\s*\n?/, '');
    const q = parseQuizQuestion(clean);
    if (isAcceptable(q)) out.push(q);
  }
  // 3) 兜底：分组解析不足时，尝试按【题目】出现次数切分整段
  if (out.length === 0 && text.includes('【题目】')) {
    const byField = text.split(/\n(?=【题目】)/).filter((s) => s.includes('【题目】'));
    for (const group of byField) {
      const q = parseQuizQuestion(group);
      if (isAcceptable(q)) out.push(q);
    }
  }
  return out;
}

/**
 * 出题输出的完整性判定：哨兵在不在、题数够不够、末题是否可能被截断。
 * 解析逻辑不变（仍走 parseQuizBatch 的三层兜底），只额外给出「要不要修复重试」的信息。
 */
export interface QuizBatchParse {
  items: QuizQuestion[];
  /** 模型输出了结束哨兵，说明它认为自己写完了 */
  complete: boolean;
  /** 解析出的题数少于要求 */
  short: boolean;
  /** 空串 = 无需修复；否则是给模型看的修复原因 */
  reason: string;
  /** L1 自洽校验筛掉的坏题（零 Token；丢弃不静默，供调用方提示/记录） */
  droppedInvalid: QuizQuestion[];
}

/** 带完整性判定的批量解析（解析端与提示词共用同一个哨兵常量） */
export function parseQuizBatchChecked(raw: string, expected: number): QuizBatchParse {
  const text = raw || '';
  const complete = text.includes(QUIZ_SENTINEL);
  const items = parseQuizBatch(text.split(QUIZ_SENTINEL).join('\n'), expected);
  const [valid, droppedInvalid] = validateQuizQuestionConsistency(items);
  const short = valid.length < expected;
  const reason = valid.length === 0
    ? '没有解析出任何一道题'
    : short
      ? `只解析出 ${valid.length} 道题，达不到要求的 ${expected} 道`
      : !complete
        ? '缺少结束标记，末题可能被截断'
        : '';
  return { items: valid, complete, short, reason, droppedInvalid };
}

/** 题干去重：修复重试最容易产生重复题，用题干前 40 字（去空白）做键 */
export function dedupeQuizQuestions(items: QuizQuestion[]): QuizQuestion[] {
  const seen = new Set<string>();
  const out: QuizQuestion[] = [];
  for (const q of items) {
    const key = (q.question || '').replace(/\s+/g, '').slice(0, 40);
    if (!key || seen.has(key)) continue;
    seen.add(key);
    out.push(q);
  }
  return out;
}

/**
 * 选项洗牌（Fisher-Yates）：把「正确答案位置要均匀分布」交给代码，不指望模型自觉。
 * 只对选择题生效（填空题 options 为空，原样返回）。rnd 可注入固定序列，便于测试断言。
 */
export function shuffleOptions(q: QuizQuestion, rnd: () => number = Math.random): QuizQuestion {
  if (q.type !== 'choice' || q.options.length < 2 || q.answerIdx < 0) return q;
  const order = q.options.map((_, i) => i);
  for (let i = order.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    const tmp = order[i];
    order[i] = order[j];
    order[j] = tmp;
  }
  const options = order.map((i) => q.options[i]);
  const answerIdx = order.indexOf(q.answerIdx);
  return { ...q, options, answerIdx };
}

/** 判分结论解析：取第一个 Y/N。
 *  模型常输出 **Y** / "Y" / Y。 / `Y`，只看首字符会把它们判成「非 Y」→ 冤判。
 *  与提示词的「只输出一个大写字母」契约配对，抽成纯函数便于回归测试。 */
export function parseJudgeVerdict(raw: string): boolean {
  const m = (raw || '').match(/[YN]/i);
  return !!m && m[0].toUpperCase() === 'Y';
}

/* ── 填空题判分：三级归一化 ── */

/** 常用初中数理化单位归一词典（英文 / 中文别名 → 规范形式） */
const UNIT_ALIASES: Record<string, string> = {
  // 电流 / 电压 / 电阻 / 电功率 / 电能
  a: 'A', amp: 'A', amps: 'A', ampere: 'A', 安: 'A', 安培: 'A',
  v: 'V', volt: 'V', volts: 'V', 伏: 'V', 伏特: 'V',
  ohm: 'Ω', ohms: 'Ω', 欧: 'Ω', 欧姆: 'Ω',
  w: 'W', watt: 'W', watts: 'W', 瓦: 'W', 瓦特: 'W',
  // 质量 / 长度 / 时间 / 温度 / 力 / 面积 / 体积
  kg: 'kg', 千克: 'kg', 公斤: 'kg',
  g: 'g', 克: 'g',
  mg: 'mg', 毫克: 'mg',
  m: 'm', 米: 'm',
  cm: 'cm', 厘米: 'cm',
  mm: 'mm', 毫米: 'mm',
  km: 'km', 千米: 'km',
  s: 's', sec: 's', secs: 's', second: 's', seconds: 's', 秒: 's',
  min: 'min', minute: 'min', minutes: 'min', 分: 'min', 分钟: 'min',
  h: 'h', hr: 'h', hour: 'h', hours: 'h', 时: 'h', 小时: 'h',
  '°c': '°C', '℃': '°C', 摄氏度: '°C',
  n: 'N', newton: 'N', newtons: 'N', 牛: 'N', 牛顿: 'N',
  'm2': 'm²', 'm^2': 'm²', 平方米: 'm²',
  'm3': 'm³', 'm^3': 'm³', 立方米: 'm³',
  l: 'L', 升: 'L', ml: 'mL', 毫升: 'mL',
};

/** 全角 → 半角 + 大小写统一（用于无关紧要的比较） */
function normalizeCase(s: string): string {
  return s
    .replace(/[Ａ-Ｚａ-ｚ０-９]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0xfee0))
    .replace(/（/g, '(')
    .replace(/）/g, ')')
    .replace(/。|．/g, '.');
}

/** 去除 LaTeX 格式符号（\ { } _ ^ 与命令），用于化学式等纯文本比较 */
function stripLatex(s: string): string {
  return s
    // 1) 先移除公式定界符 \( \) \[ \] $$
    .replace(/\\\(|\\\)|\\\[|\\\]|\$\$?/g, '')
    // 2) 将 \frac{a}{b} 转为 a/b（核心修复：用户 i=u/r 应匹配 I=U/R）
    .replace(/\\(?:frac|dfrac)\s*\{([^}]*)\}\s*\{([^}]*)\}/g, '$1/$2')
    // 3) 移除口语读法注释（（即...） 或 (that is, ...)），这些是 AI 出题时加的，不改变答案含义
    .replace(/[（(]即[^）)]*[）)]/g, '')
    .replace(/\(that is,[^)]*\)/gi, '')
    // 4) 移除其他 LaTeX 命令
    .replace(/\\(?:mathrm|text|rm|bf|mathit|displaystyle|cdot)\b(?:\s*\{[^}]*\})?/g, '')
    // 5) 移除花括号和反斜杠等符号
    .replace(/[\\{}_^]/g, '')
    // 6) 去空格，小写
    .replace(/\s+/g, '')
    .toLowerCase();
}

/** 从字符串中提取数值（支持小数 / 科学计数 / 分数 / 带单位），失败返回 null */
function extractNumber(s: string): number | null {
  const t = s.trim().toLowerCase();
  const frac = t.match(/^(-?\d+(?:\.\d+)?)\s*\/\s*(-?\d+(?:\.\d+)?)/);
  if (frac && parseFloat(frac[2]) !== 0) return parseFloat(frac[1]) / parseFloat(frac[2]);
  const num = t.match(/-?\d+(?:\.\d+)?(?:e[+-]?\d+)?/i);
  if (num) return parseFloat(num[0]);
  return null;
}

/** 从字符串末尾剥离单位（如 "0.5A" → 数值 0.5 + 单位 A），返回 [数值, 剩余串] */
function splitNumberUnit(s: string): { value: number | null; rest: string } {
  const t = s.trim();
  const m = t.match(/^(-?\d+(?:\.\d+)?(?:e[+-]?\d+)?)(.*)$/i);
  if (!m) return { value: null, rest: t };
  return { value: parseFloat(m[1]), rest: (m[2] || '').trim() };
}

/** 单位归一：别名词典 + 去空格/全半角，返回规范单位或原串 */
function normalizeUnit(u: string): string {
  if (!u) return '';
  const key = normalizeCase(u).replace(/\s+/g, '');
  return UNIT_ALIASES[key] ?? normalizeCase(u).replace(/\s+/g, '');
}

/** 判分填空答案：三级归一化（数字容差 / 单位归一 / LaTeX 与格式等价） */
export function judgeFillAnswer(studentInput: string, fillAnswers: string[]): boolean {
  const stu = (studentInput || '').trim();
  if (!stu || fillAnswers.length === 0) return false;
  return fillAnswers.some((ans) => judgeSingle(stu, ans.trim()));
}

/** 单条标准答案比较 */
function judgeSingle(stu: string, ans: string): boolean {
  if (!stu || !ans) return false;

  // 1) 数值容差：双方都是纯数字 / 分数 / 科学计数
  const stuNum = extractNumber(stu);
  const ansNum = extractNumber(ans);
  if (stuNum !== null && ansNum !== null && !hasAlphabeticAfterNumber(stu) && !hasAlphabeticAfterNumber(ans)) {
    return Math.abs(stuNum - ansNum) <= 1e-6;
  }

  // 2) 数字 + 单位：拆分数值与单位后分别比较
  const ss = splitNumberUnit(stu);
  const sa = splitNumberUnit(ans);
  if (ss.value !== null && sa.value !== null && Math.abs(ss.value - sa.value) <= 1e-6) {
    const u1 = normalizeUnit(ss.rest);
    const u2 = normalizeUnit(sa.rest);
    if (u1 === u2 && u1 !== '') return true;
  }

  // 3) LaTeX / 格式等价：去 LaTeX 符号、去空白、大小写不敏感
  return stripLatex(stu) === stripLatex(ans);
}

/** 判断字符串在数值后是否还带字母（用于阻止把 "0.5A" 与 "0.5" 误判为纯数值比较） */
function hasAlphabeticAfterNumber(s: string): boolean {
  return /[a-zа-я]|[A-Z]|°|℃/i.test(s.replace(/^\s*-?\d+(?:\.\d+)?(?:e[+-]?\d+)?/, ''));
}

/* ── 零信任：截断抢救 + L1 自洽校验（纯逻辑，无 UI、无网络） ── */

/**
 * 从被截断的 JSON 对象数组原文里抢救「已完整闭合」的顶层 {...}。
 *
 * 为什么不用正则：题干/解析里合法地含有转义引号（\"）与 LaTeX 花括号（\\frac{a}{b}），
 * 任何「匹配到下一个 }」的正则都会被这些假边界骗到。这里用一遍状态机扫描：
 *   - inString：只在非字符串内才认结构字符，转义符（\\）成对消费；
 *   - depth：花括号计数，0 时截取完整对象（数组方括号不参与配对，顶层对象直接落在 depth 0→1→0）。
 * 截断尾巴（最后一个未闭合对象）天然被丢弃——半道题比少一道题更害人。
 *
 * 返回按出现顺序的对象原文；一个都没闭合就返回空数组。
 */
export function salvageJsonObjectsFromTruncatedArray(raw: string): string[] {
  const s = raw || '';
  const out: string[] = [];
  let depth = 0;
  let inString = false;
  let escaped = false;
  let start = -1;
  for (let i = 0; i < s.length; i++) {
    const c = s[i];
    if (inString) {
      if (escaped) {
        escaped = false;
      } else if (c === '\\') {
        escaped = true;
      } else if (c === '"') {
        inString = false;
      }
      continue;
    }
    if (c === '"') {
      inString = true;
      continue;
    }
    if (c === '{') {
      if (depth === 0) start = i;
      depth++;
    } else if (c === '}') {
      if (depth > 0) {
        depth--;
        if (depth === 0 && start >= 0) {
          out.push(s.slice(start, i + 1));
          start = -1;
        }
      }
    }
  }
  return out;
}

/**
 * 解析「选项字母 + 标点」前缀（A. A、 A) A．(A) 等），返回剥离后的选项正文。
 * 用于选项去重比对：模型常给每个选项重复带上字母前缀，剥掉才能比出真重复。
 */
function stripOptionPrefix(o: string): string {
  return (o || '')
    .replace(/^\s*[（(]\s*[A-Da-d]\s*[）)]\s*/, '') // (A) 形态
    .replace(/^\s*[A-Da-d]\s*[.、)．:：]\s*/, '')   // A. / A、 / A) 形态
    .trim();
}

/**
 * L1 逐题自洽校验（零 Token）：只靠题面自身的内部一致性筛掉坏题，批量里其他题不受牵连。
 *
 * 筛的依据（全部可在题面内判定，不需要模型/网络）：
 *   ① 基本完整性：题干非空；选择题有 ≥2 个选项且 answerIdx 落在选项范围内；
 *      填空题（options 为空、answerIdx 恒 -1，见文件头说明）不套选项规则，只要求 fillAnswers 非空；
 *   ② 选项去重：剥离空白与「A.」类字母前缀后归一，出现重复选项 → 整题不可信（模型常在
 *      截断重生成时抄错行，「A. 5 Ω」与「B. 5Ω」就是同一项被写了两遍）；
 *   ③ 解析与答案自相矛盾（核心）：解析的**收尾结论**指了另一个字母 → 这题的答案字段不可信。
 *      只认结论引导词（故选 / 因此选 / 综上所述 / 答案选|为|是 / Answer）**最后一次**出现，
 *      并列排除项里提到的字母（「A 项错误…B 有误，故选 C」）绝不误伤——排除句里没有引导词。
 *
 * 返回 [保留的题, 被筛掉的题]：丢弃不静默，调用方可据此记录与提示。
 */
export function validateQuizQuestionConsistency(
  items: QuizQuestion[],
): [kept: QuizQuestion[], dropped: QuizQuestion[]] {
  const kept: QuizQuestion[] = [];
  const dropped: QuizQuestion[] = [];
  for (const q of items) {
    const bad = !quizQuestionSelfConsistent(q);
    (bad ? dropped : kept).push(q);
  }
  return [kept, dropped];
}

/** 单题自洽判定（validateQuizQuestionConsistency 的内部实现，独立成函数便于测试注入） */
function quizQuestionSelfConsistent(q: QuizQuestion): boolean {
  const stem = (q.question || '').trim();
  if (!stem) return false;
  if (q.type === 'fill') {
    // 填空：不套选项规则（options=[] answerIdx=-1 是合法形态）；但必须有可判分的标准答案
    return q.fillAnswers.length > 0;
  }
  // 选择题：基本完整性
  if (q.options.length < 2 || q.answerIdx < 0 || q.answerIdx >= q.options.length) return false;
  // 选项去重：剥前缀 + 归一空白后两两比对
  const norm = q.options.map((o) => stripOptionPrefix(o).replace(/\s+/g, ''));
  for (let i = 0; i < norm.length; i++) {
    if (!norm[i]) return false; // 空选项同样是坏题
    for (let j = i + 1; j < norm.length; j++) {
      if (norm[i] === norm[j]) return false;
    }
  }
  // 解析收尾结论 vs answerIdx：只认结论引导词的最后一次出现
  const conclusion = extractConclusionLetter(q.explanation || '');
  if (conclusion && conclusion.charCodeAt(0) - 65 !== q.answerIdx) return false;
  return true;
}

/** 结论引导词（按优先级排列；解析必须以这些词引出最终选择才可信） */
const CONCLUSION_PATTERNS: RegExp[] = [
  /故选\s*[:：]?\s*([A-Da-d])/g,
  /因此选\s*[:：]?\s*([A-Da-d])/g,
  /综上(?:所述)?\s*[,，]?\s*选\s*[:：]?\s*([A-Da-d])/g,
  /答案\s*(?:选|为|是|应选)\s*[:：]?\s*([A-Da-d])/g,
  /正确答案\s*(?:是|为)\s*[:：]?\s*([A-Da-d])/g,
  /Answer\s*[:：]?\s*\(?([A-Da-d])\)?/gi,
];

/**
 * 从解析文本提取「最终结论」字母：取所有引导词命中里**位置最靠后**的那次，
 * 排除性提及（「A 项错误」「B 有误」）不含引导词，天然不参与匹配。
 * 注意：不能按模式数组顺序取「最后命中的模式」——「答案为 A？不对…故选 D」里
 * 「答案为」模式排在后面但位置靠前，语义上的最终结论是位置最靠后的那次。
 */
function extractConclusionLetter(explanation: string): string {
  let last = '';
  let lastAt = -1;
  for (const re of CONCLUSION_PATTERNS) {
    re.lastIndex = 0; // 全局正则是状态化的：逐题复用前必须归零
    let m: RegExpExecArray | null;
    while ((m = re.exec(explanation)) !== null) {
      if (m.index > lastAt) {
        lastAt = m.index;
        last = m[1].toUpperCase();
      }
    }
  }
  return last;
}
