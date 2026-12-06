/**
 * @license
 * SPDX-License-Identifier: AGPL-3.0
 *
 * 腾讯混元 provider、长期思考安全阈值与 UI 契约守卫。
 */
import assert from 'node:assert';
import { existsSync, readFileSync } from 'node:fs';
import type { TestFn } from '../../harness';
import { repoPath, repoTarget } from '../../repo-paths';
import { AI_PROVIDERS, inferModelFamily, resolveThinkingDispatch } from '../../../lib/ai-config';
import { extractReasoningDigest } from '../../../lib/ai-reasoning';

export function registerAiHunyuanLongThinkingTests(test: TestFn): void {
  test('腾讯混元 provider 与模型预置完整', () => {
    const provider = AI_PROVIDERS.find((p) => p.id === 'hunyuan');
    assert.ok(provider, 'AI_PROVIDERS 必须包含 hunyuan');
    assert.equal(provider.name, '腾讯混元');
    assert.equal(provider.nameEn, 'Tencent Hunyuan');
    assert.equal(provider.baseUrl, 'https://api.hunyuan.cloud.tencent.com/v1');
    assert.deepEqual(provider.models, ['hunyuan-turbos-latest', 'hunyuan-t1-latest', 'hunyuan-standard']);
    assert.match(provider.docUrl ?? '', /cloud\.tencent\.com/);
  });

  test('混元家族指纹与思考参数：turbos 混合、t1/hy4 深度推理', () => {
    assert.equal(inferModelFamily('hunyuan', 'hunyuan-turbos-latest'), 'hunyuan');
    assert.equal(inferModelFamily('hunyuan', 'hunyuan-t1-latest'), 'hunyuan');
    assert.equal(inferModelFamily('custom', 'auto/hy4free'), 'hunyuan');
    assert.deepEqual(resolveThinkingDispatch({ providerId: 'hunyuan', model: 'hunyuan-turbos-latest', thinkingEffort: 'standard' }, 'chat').params, { enable_thinking: true });
    assert.deepEqual(resolveThinkingDispatch({ providerId: 'custom', model: 'auto/hy4free', thinkingEffort: 'deep' }, 'chat').params, { reasoning_effort: 'high' });
    assert.deepEqual(resolveThinkingDispatch({ providerId: 'hunyuan', model: 'hunyuan-t1-latest', thinkingEffort: 'deep' }, 'quiz').params, { reasoning_effort: 'low' }, '出题任务须降为轻思考');
    assert.deepEqual(resolveThinkingDispatch({ providerId: 'hunyuan', model: 'hunyuan-t1-latest', thinkingEffort: 'deep' }, 'judge').params, { reasoning_effort: 'low' }, '判分任务须降为轻思考');
  });

  test('实时摘要只取尾部完整短句并限制 28 字', () => {
    assert.equal(extractReasoningDigest(''), '');
    assert.ok(extractReasoningDigest('Fe2(SO4)3: 2x + 3*(-2) = 0 => x = +3。').length <= 28);
    assert.equal(extractReasoningDigest('先算化合价。\n再核对代数和；最后检查括号。'), '最后检查括号。');
    const long = extractReasoningDigest('这是一段很长的思考内容，需要被截断成二十八字以内的摘要，避免撑破标题栏。');
    assert.ok(long.startsWith('…') && long.length <= 28, `摘要长度须 <=28，实测 ${long.length}`);
  });

  test('长思考 UI 契约：定高滚动、自动收拢且无立即出结论入口', () => {
    const ai = readFileSync(repoPath('src/components/ai/AiAssistant.tsx'), 'utf8');
    assert.ok(!ai.includes('extractReasoningDigest'), '标题栏不得再显示高频跳动的实时摘要');
    assert.ok(ai.includes('block w-full max-w-full mb-1 rounded-md'), '思考折叠区须完整适配窗口宽度');
    assert.ok(ai.includes('max-h-44 overflow-y-auto overscroll-contain'), '思考内容须定高可手动滚动');
    assert.ok(!ai.includes('reasoningAutoScrollRef'), '思考推演不得再自动滚底');
    assert.ok(ai.includes('reasoningLockedRef'), '须支持用户锁定展开，不被首字自动收拢');
    assert.ok(!ai.includes('立即出结论'), '立即出结论入口必须移除');
    assert.ok(!ai.includes('reasoningTail(text, 1200)'), '不得保留立即出结论续写逻辑');
    // src/internal/ 是 NEVER_PUBLIC 物理隔离目录：公网镜像里该文件不存在。
    // 内网必须守住，公网则条件跳过（与 ui-layer-guards / ai-secondary-controls 同款守卫），
    // 绝不能让剥离子树后的镜像 npm test 失败。
    const composerPath = repoTarget('src/internal/ai/InternalChatComposer.tsx');
    if (existsSync(composerPath)) {
      const chat = readFileSync(composerPath, 'utf8');
      assert.ok(chat.includes('safe-area-inset-bottom'), '自由对话输入条须适配移动端安全区');
      assert.ok(chat.includes('ml-auto flex min-w-0'), '自由对话工具栏须在移动端右对齐');
      assert.ok(chat.includes('max-sm:h-9 max-sm:self-end max-sm:px-2'), '自由对话发送按钮须保持紧凑移动端尺寸');
    }
    const settings = readFileSync(repoPath('src/components/ai/panels/SettingsPanel.tsx'), 'utf8');
    assert.ok(settings.includes('pb-24'), '设置内容须为移动端吸底栏留出底部空间');
    assert.ok(settings.includes('max-sm:gap-x-1 max-sm:gap-y-1.5'), '服务商胶囊须有移动端紧凑间距');
  });
}
