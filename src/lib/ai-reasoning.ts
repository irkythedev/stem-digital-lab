/**
 * @license
 * SPDX-License-Identifier: AGPL-3.0
 *
 * 长思考展示辅助：只做摘要与阈值判断，不修改/截断模型原始 reasoningText。
 */
/** 从思考尾部提取最近一个完整短句；去换行并限制 max 字（含省略号）。 */
export function extractReasoningDigest(text: string, max = 28): string {
  const cleaned = (text || '').replace(/\s+/g, ' ').trim();
  if (!cleaned) return '';
  // 按中英文句末/分句标点切段，优先取最后一个非空片段。
  const parts = cleaned.split(/(?<=[。！？!?；;])/).map((s) => s.trim()).filter(Boolean);
  const last = (parts[parts.length - 1] || cleaned).replace(/\s+/g, ' ').trim();
  if (last.length <= max) return last;
  return `…${last.slice(Math.max(0, last.length - (max - 1)))}`;
}
