/**
 * @license
 * SPDX-License-Identifier: AGPL-3.0
 *
 * 多轮对话滑动窗口 —— 把「同页内存历史」收敛成随请求发送的上下文。
 *
 * 背景：追问原先只带上一轮问答（lastExchange 单轮），连续追问两次以后更早的
 * 讨论就丢了，学生会看到 AI 突然忘记前文。这里统一取最近 N=3 轮，并设一个
 * 总字符预算，既保住连续性，也避免长回答把 prompt 撑爆（初中生一次追问不该
 * 带上万字的旧上下文）。
 *
 * 清洗口径与入历史一致：
 *   - 回答里的思考标签：stripThinkingFromHistory；
 *   - 被「停止」截断的回答：stripStoppedMark 剥掉 [已停止] 人造标记。
 * 两者都是本地标记，回灌给模型会被当成正文，必须先抹掉。
 */
import { stripThinkingFromHistory } from './ai-config';
import { stripStoppedMark } from './ai-history';

/** 默认窗口轮数：3 轮（最多 6 条 user/assistant 消息）。 */
export const HISTORY_WINDOW_TURNS = 3;
/** 窗口内 user+assistant 正文的总字符预算（按 UTF-16 长度计，与 maxLength 同口径）。 */
export const HISTORY_WINDOW_CHAR_BUDGET = 4000;

export interface ConversationTurn {
  user: string;
  assistant: string;
}

export type ConversationMessage = { role: 'user' | 'assistant'; content: string };

/**
 * 取最近 `maxTurns` 轮并压到字符预算内。
 *
 * 预算从最新一轮往回算：能整轮放下就放；放不下的旧轮直接舍弃（保住最近的连续
 * 对话比塞进半截更早的问答更有价值）。若**最新一轮本身**就超预算，则按预算截断
 * 该轮（先保问题、再保回答），而不是把上下文清空——至少让模型知道学生刚问了什么。
 */
export function selectConversationWindow(
  history: readonly ConversationTurn[],
  maxTurns: number = HISTORY_WINDOW_TURNS,
  charBudget: number = HISTORY_WINDOW_CHAR_BUDGET,
): ConversationTurn[] {
  if (!Array.isArray(history) || history.length === 0) return [];
  const turns = history
    .slice(-Math.max(0, maxTurns))
    .map((turn) => ({
      user: turn.user.trim(),
      assistant: stripThinkingFromHistory(stripStoppedMark(turn.assistant)).trim(),
    }))
    .filter((turn) => turn.user || turn.assistant);

  const out: ConversationTurn[] = [];
  let used = 0;
  for (let i = turns.length - 1; i >= 0; i--) {
    const turn = turns[i];
    const cost = turn.user.length + turn.assistant.length;
    if (used + cost <= charBudget) {
      out.unshift(turn);
      used += cost;
      continue;
    }
    if (out.length === 0) {
      const remaining = Math.max(0, charBudget - used);
      const user = turn.user.slice(0, remaining);
      const assistant = turn.assistant.slice(0, Math.max(0, remaining - user.length));
      if (user || assistant) out.unshift({ user, assistant });
    }
    break;
  }
  return out;
}

/** 把窗口展开成可直接 push 进 messages 的 user/assistant 序列。 */
export function historyWindowMessages(
  history: readonly ConversationTurn[],
  maxTurns: number = HISTORY_WINDOW_TURNS,
  charBudget: number = HISTORY_WINDOW_CHAR_BUDGET,
): ConversationMessage[] {
  return selectConversationWindow(history, maxTurns, charBudget).flatMap((turn) => [
    { role: 'user' as const, content: turn.user },
    { role: 'assistant' as const, content: turn.assistant },
  ]);
}
