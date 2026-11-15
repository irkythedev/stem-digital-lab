/**
 * @license
 * SPDX-License-Identifier: AGPL-3.0
 *
 * 历史/错题导出：纯函数负责筛选、Markdown / JSON / 打印 HTML 格式化。
 * UI 只负责下载与调起打印，避免把筛选口径散落在面板 JSX 里。
 */
import { type AiHistoryEntry } from './ai-history';
import { stripThinkingFromHistory } from './ai-config';
import type { QuizHistoryEntry } from './quiz-history';

export type ExportCategory = 'all' | 'qa' | 'wrong';
export type ExportSubject = 'all' | 'math' | 'physics' | 'chemistry';
export type ExportQuestionType = 'all' | 'choice' | 'fill';
export type ExportTimeRange = 'all' | '7d' | '30d';

export interface HistoryExportFilters {
  category: ExportCategory;
  subject: ExportSubject;
  qtype: ExportQuestionType;
  range: ExportTimeRange;
}

export interface HistoryExportRecord {
  kind: 'qa' | 'quiz';
  id: string;
  ts: number;
  subject: string;
  topic: string;
  question: string;
  answer: string;
  options?: string[];
  answerIdx?: number;
  pickedIdx?: number;
  correct?: boolean;
  type?: 'choice' | 'fill';
  fillAnswers?: string[];
  userAnswer?: string;
  explanation?: string;
}

export const DEFAULT_EXPORT_FILTERS: HistoryExportFilters = {
  category: 'all',
  subject: 'all',
  qtype: 'all',
  range: 'all',
};

function subjectFamily(subject: string): ExportSubject {
  const s = (subject || '').toLowerCase();
  if (s.includes('数学') || s.includes('math')) return 'math';
  if (s.includes('物理') || s.includes('physics')) return 'physics';
  if (s.includes('化学') || s.includes('chemistry')) return 'chemistry';
  return 'all';
}

function withinRange(ts: number, range: ExportTimeRange, now: number): boolean {
  if (range === 'all') return true;
  const days = range === '7d' ? 7 : 30;
  return Number.isFinite(ts) && now - ts <= days * 24 * 60 * 60 * 1000;
}

/** 把历史与错题按四个维度筛成统一导出记录；默认全量、按时间倒序。 */
export function filterHistoryForExport(
  history: readonly AiHistoryEntry[],
  quiz: readonly QuizHistoryEntry[],
  filters: HistoryExportFilters,
  now = Date.now(),
): HistoryExportRecord[] {
  const subjectOk = (subject: string) => filters.subject === 'all' || subjectFamily(subject) === filters.subject;
  const out: HistoryExportRecord[] = [];

  if (filters.category === 'all' || filters.category === 'qa') {
    for (const h of history) {
      if (!subjectOk(h.subject) || !withinRange(h.ts, filters.range, now)) continue;
      out.push({
        kind: 'qa',
        id: h.id,
        ts: h.ts,
        subject: h.subject,
        topic: h.topic,
        question: h.question,
        answer: stripThinkingFromHistory(h.answer),
      });
    }
  }

  if (filters.category === 'all' || filters.category === 'wrong') {
    for (const q of quiz) {
      if (filters.category === 'wrong' && q.correct) continue;
      if (!subjectOk(q.subject) || !withinRange(q.ts, filters.range, now)) continue;
      const type = q.type ?? 'choice';
      if (filters.qtype !== 'all' && type !== filters.qtype) continue;
      const answer = type === 'fill'
        ? (q.fillAnswers ?? []).join(' / ')
        : q.options[q.answerIdx] ?? '';
      out.push({
        kind: 'quiz',
        id: q.id,
        ts: q.ts,
        subject: q.subject,
        topic: q.topic,
        question: q.question,
        answer,
        options: q.options,
        answerIdx: q.answerIdx,
        pickedIdx: q.pickedIdx,
        correct: q.correct,
        type,
        fillAnswers: q.fillAnswers,
        userAnswer: q.userAnswer,
        explanation: q.explanation,
      });
    }
  }

  return out.sort((a, b) => b.ts - a.ts);
}

function groupKey(record: HistoryExportRecord): string {
  return `${record.subject || '未分类'}\u0000${record.topic || '未分类'}`;
}

function latexToMarkdown(text: string): string {
  return (text || '')
    .replace(/\\\[([\s\S]*?)\\\]/g, (_m, body) => `$$${body}$$`)
    .replace(/\\\(([\s\S]*?)\\\)/g, (_m, body) => `$${body}$`);
}

function formatRecord(record: HistoryExportRecord, lang: 'zh' | 'en'): string {
  const lines: string[] = [];
  const date = new Date(record.ts).toISOString().slice(0, 10);
  const label = record.kind === 'qa' ? (lang === 'zh' ? '问答' : 'Q&A') : (record.correct ? (lang === 'zh' ? '答对' : 'Correct') : (lang === 'zh' ? '错题' : 'Mistake'));
  lines.push(`### ${label} · ${date}`);
  lines.push('');
  lines.push(`**${lang === 'zh' ? '题目' : 'Question'}：** ${latexToMarkdown(record.question)}`);
  lines.push('');
  if (record.kind === 'quiz' && record.options?.length) {
    record.options.forEach((option, i) => {
      const mark = i === record.pickedIdx ? (lang === 'zh' ? '（我的作答）' : ' (my answer)') : '';
      lines.push(`- ${String.fromCharCode(65 + i)}. ${latexToMarkdown(option)}${mark}`);
    });
    lines.push('');
    lines.push(`**${lang === 'zh' ? '正确答案' : 'Answer'}：** ${latexToMarkdown(record.answer)}`);
    if (record.userAnswer) lines.push(`**${lang === 'zh' ? '我的作答' : 'My answer'}：** ${latexToMarkdown(record.userAnswer)}`);
  } else {
    lines.push(`**${lang === 'zh' ? '回答' : 'Answer'}：**`);
    lines.push('');
    lines.push(latexToMarkdown(record.answer));
  }
  if (record.explanation) {
    lines.push('');
    lines.push(`**${lang === 'zh' ? '解析' : 'Explanation'}：** ${latexToMarkdown(record.explanation)}`);
  }
  lines.push('');
  return lines.join('\n');
}

function recordTypeLabel(record: HistoryExportRecord, lang: 'zh' | 'en'): string {
  if (record.kind === 'qa') return lang === 'zh' ? '问答' : 'Q&A';
  return record.type === 'fill' ? (lang === 'zh' ? '填空' : 'Fill-in') : (lang === 'zh' ? '单选' : 'Choice');
}

/** Markdown 笔记：按「学科 → 实验专题 → 题型」结构化。 */
export function formatHistoryMarkdown(records: readonly HistoryExportRecord[], lang: 'zh' | 'en' = 'zh'): string {
  const title = lang === 'zh' ? '学习笔记导出' : 'Study Notes Export';
  const bySubject = new Map<string, Map<string, HistoryExportRecord[]>>();
  for (const record of records) {
    const subject = record.subject || (lang === 'zh' ? '未分类' : 'Uncategorized');
    const topic = record.topic || (lang === 'zh' ? '未分类' : 'Uncategorized');
    if (!bySubject.has(subject)) bySubject.set(subject, new Map());
    const topics = bySubject.get(subject)!;
    if (!topics.has(topic)) topics.set(topic, []);
    topics.get(topic)!.push(record);
  }
  const out: string[] = [`# ${title}`, '', `> ${lang === 'zh' ? '导出时间' : 'Exported'}：${new Date().toISOString()}`, ''];
  for (const [subject, topics] of bySubject) {
    out.push(`## ${subject}`, '');
    for (const [topic, list] of topics) {
      out.push(`### ${topic}`, '');
      const byType = new Map<string, HistoryExportRecord[]>();
      for (const record of list) {
        const type = recordTypeLabel(record, lang);
        if (!byType.has(type)) byType.set(type, []);
        byType.get(type)!.push(record);
      }
      for (const [type, typeRecords] of byType) {
        out.push(`#### ${type}`, '');
        for (const record of typeRecords) out.push(formatRecord(record, lang));
      }
    }
  }
  return out.join('\n');
}

/** JSON 备份：只输出筛选后的原始结构化记录。 */
export function formatHistoryJson(records: readonly HistoryExportRecord[]): string {
  return JSON.stringify(records, null, 2);
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/** 黑白打印视图；hideAnswers=true 时只留题干/选项，方便重做。 */
export function formatHistoryPrintHtml(
  records: readonly HistoryExportRecord[],
  opts: { hideAnswers: boolean; lang: 'zh' | 'en' },
): string {
  const title = opts.lang === 'zh' ? '错题本 / 学习记录' : 'Mistake Notebook / Study Records';
  const body = records.map((record, index) => {
    const date = new Date(record.ts).toISOString().slice(0, 10);
    const options = record.kind === 'quiz' && record.options?.length
      ? `<ol class="options">${record.options.map((o) => `<li>${escapeHtml(latexToMarkdown(o))}</li>`).join('')}</ol>`
      : '';
    const answer = opts.hideAnswers
      ? '<p class="hidden-answer">[重做模式：答案已隐藏]</p>'
      : `<p><strong>${opts.lang === 'zh' ? '答案' : 'Answer'}：</strong>${escapeHtml(latexToMarkdown(record.answer))}</p>${record.explanation ? `<p><strong>${opts.lang === 'zh' ? '解析' : 'Explanation'}：</strong>${escapeHtml(latexToMarkdown(record.explanation))}</p>` : ''}`;
    return `<article class="item"><div class="meta"><span>${index + 1}. ${date}</span><span>${escapeHtml(record.subject)} · ${escapeHtml(record.topic)}</span></div><p class="question">${escapeHtml(latexToMarkdown(record.question))}</p>${options}${answer}</article>`;
  }).join('');
  return `<!doctype html><html lang="${opts.lang}"><head><meta charset="utf-8"><title>${title}</title><style>
    @page{size:185mm 255mm;margin:12mm}
    *{box-sizing:border-box}body{font-family:system-ui,sans-serif;color:#111;background:#fff;font-size:11pt;line-height:1.6}
    h1{font-size:16pt;border-bottom:1px solid #999;padding-bottom:6px}.item{border-bottom:1px solid #bbb;padding:10px 0;page-break-inside:avoid}
    .meta{display:flex;justify-content:space-between;color:#555;font-size:9pt}.question{font-weight:600}.options{margin:4px 0 8px 18px;padding:0}
    .hidden-answer{color:#777;font-style:italic}.item strong{color:#111}
  </style></head><body><h1>${title}</h1>${body}</body></html>`;
}
