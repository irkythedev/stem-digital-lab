/**
 * @license
 * SPDX-License-Identifier: AGPL-3.0
 *
 * AI 流式容错底座守卫（注册模块，不含执行入口）。
 *
 * 验证对象：src/lib/ai-config.ts 的
 *   ① parseRetryAfterMs —— Retry-After 两种合法形态（秒数 / HTTP-Date）+ 钳制；
 *   ② streamChat 总时长闸（TOTAL_TIMEOUT_MS）—— 停滞闸盯不住的「keep-alive 僵尸流」兜底；
 *   ③ 首包前退避重试（408/425/429/5xx 各一次，Retry-After 钞位，退避中 abort 立即退出）；
 *   ④ 严格防拼贴：首包（正文 token）已到之后流中断绝不重试。
 *
 * 全部用例 mock globalThis.fetch + ReadableStream，注入 10–30ms 级时长（opts 参数），
 * 不碰真实网络、不等真实秒数——npm test 全链毫秒级。
 */
import assert from 'node:assert';
import type { TestFn } from '../../harness';
import {
  parseRetryAfterMs, streamChat, TOTAL_TIMEOUT_MS,
  type StreamChatOpts,
} from '../../../lib/ai-config';

/** 构造一个可注入节奏的 SSE 流：chunks 依次按 delay 推出 */
function sseChunks(chunks: { delayMs: number; body: string }[]): () => Response {
  const enc = new TextEncoder();
  return () => new Response(
    new ReadableStream({
      async start(c) {
        for (const ch of chunks) {
          await new Promise((r) => setTimeout(r, ch.delayMs));
          c.enqueue(enc.encode(ch.body));
        }
        c.close();
      },
    }),
    { status: 200, headers: { 'Content-Type': 'text/event-stream' } },
  );
}

const sse = (obj: unknown) => `data: ${JSON.stringify(obj)}\n\n`;
const CFG = { providerId: 'custom', apiKey: 'k', baseUrl: 'https://example.com/v1', model: 'm', agreed: true };
/** 毫秒级时长注入：快闸 + 快停滞 + 快总闸 */
const FAST: StreamChatOpts = { firstPacketMs: 20, stallMs: 15, totalMs: 30 };

export function registerAiStreamResilienceTests(test: TestFn, testAsync: TestFn): void {
  test('parseRetryAfterMs：秒数 / HTTP-Date / 非法值 / 钳制', () => {
    const now = Date.parse('2026-01-01T00:00:00Z');
    assert.equal(parseRetryAfterMs('3', now), 3000, '秒数 × 1000');
    assert.equal(parseRetryAfterMs('3600', now), 5000, '超长秒数钳到 5s 上限（学生等不起真 1h）');
    assert.equal(parseRetryAfterMs('0', now), 1000, '0/负数回默认 1s');
    assert.equal(parseRetryAfterMs('-5', now), 1000);
    assert.equal(parseRetryAfterMs('', now), 1000, '空头回默认');
    assert.equal(parseRetryAfterMs('garbage', now), 1000, '非法串回默认');
    // HTTP-Date：未来 2s → 2000ms；过去 → 最小退避 500ms
    assert.equal(parseRetryAfterMs(new Date(now + 2000).toUTCString(), now), 2000);
    assert.equal(parseRetryAfterMs(new Date(now - 60000).toUTCString(), now), 500, '已过期至少给最小退避');
    assert.equal(parseRetryAfterMs(null, now), 1000);
  });

  test('TOTAL_TIMEOUT_MS 常量契约：必须存在且远大于停滞闸', () => {
    assert.equal(TOTAL_TIMEOUT_MS, 300000, '总时长闸 5 分钟');
    assert.ok(TOTAL_TIMEOUT_MS > 60000, '总闸必须长于停滞闸（两道闸语义不同）');
  });

  testAsync('总时长闸：先出 token、再只滴 keep-alive 的僵尸流被掐并给出可识别错误', async () => {
    const originalFetch = (globalThis as any).fetch;
    const enc = new TextEncoder();
    (globalThis as any).fetch = async () => new Response(
      new ReadableStream({
        start(c) {
          // 首包立刻到（真 token，停滞闸被每次 keep-alive 重置），之后永不吐 token 也不收尾
          c.enqueue(enc.encode(sse({ choices: [{ delta: { content: '开' } }] })));
          let stop = false;
          const loop = () => {
            if (stop) return;
            try {
              c.enqueue(enc.encode(': keep-alive\n\n'));
            } catch {
              stop = true; // 流已被掐（cancel 后 enqueue 会抛）：生产端随之停摆
              return;
            }
            setTimeout(loop, 8);
          };
          setTimeout(loop, 8);
        },
        cancel() { /* 生产端停摆 */ },
      }),
      { status: 200, headers: { 'Content-Type': 'text/event-stream' } },
    );
    try {
      await assert.rejects(
        () => streamChat(CFG, [{ role: 'user', content: 'hi' }], () => {}, undefined, undefined, undefined, 'chat', false, FAST),
        /no completion in/,
        '总时长闸必须掐掉僵尸流且换成人话（停滞闸被 keep-alive 重置，只有总闸能兜底）',
      );
    } finally {
      (globalThis as any).fetch = originalFetch;
    }
  });

  testAsync('429 + Retry-After：首包前自动退避重试一次并成功', async () => {
    const originalFetch = (globalThis as any).fetch;
    let calls = 0;
    const timings: number[] = [];
    (globalThis as any).fetch = async (): Promise<Response> => {
      calls++;
      if (calls === 1) {
        return new Response('{"error":{"message":"rate limited"}}', {
          status: 429, headers: { 'Retry-After': '1' },
        });
      }
      timings.push(Date.now());
      return sseChunks([{ delayMs: 0, body: `${sse({ choices: [{ delta: { content: '答' } }] })}data: [DONE]\n\n` }])();
    };
    try {
      const deltas: string[] = [];
      const res = await streamChat(CFG, [{ role: 'user', content: 'hi' }], (d) => deltas.push(d), undefined, undefined, undefined, 'chat', false, FAST);
      assert.equal(calls, 2, '必须恰好重试一次');
      assert.equal(res.text, '答');
      assert.equal(res.complete, true);
      assert.deepEqual(deltas, ['答']);
      assert.equal(timings.length, 1);
    } finally {
      (globalThis as any).fetch = originalFetch;
    }
  });

  testAsync('503 无 Retry-After：默认 1s 退避后重试一次成功', async () => {
    const originalFetch = (globalThis as any).fetch;
    let calls = 0;
    (globalThis as any).fetch = async (): Promise<Response> => {
      calls++;
      if (calls === 1) return new Response('bad gateway', { status: 503 });
      return sseChunks([{ delayMs: 0, body: `${sse({ choices: [{ delta: { content: 'ok' }, finish_reason: 'stop' }] })}data: [DONE]\n\n` }])();
    };
    try {
      const res = await streamChat(CFG, [{ role: 'user', content: 'hi' }], () => {}, undefined, undefined, undefined, 'chat', false, FAST);
      assert.equal(calls, 2);
      assert.equal(res.finishReason, 'stop');
    } finally {
      (globalThis as any).fetch = originalFetch;
    }
  });

  testAsync('重试次数封顶：两次 429 只重试一次，第二次原样抛错（带 status）', async () => {
    const originalFetch = (globalThis as any).fetch;
    let calls = 0;
    (globalThis as any).fetch = async (): Promise<Response> => {
      calls++;
      return new Response('{"error":{"message":"still limited"}}', { status: 429, headers: { 'Retry-After': '1' } });
    };
    try {
      await assert.rejects(
        () => streamChat(CFG, [{ role: 'user', content: 'hi' }], () => {}, undefined, undefined, undefined, 'chat', false, FAST),
        (e: unknown) => {
          assert.equal((e as { status?: number }).status, 429, 'status 必须挂上，供 classifyChatFailure 分类');
          assert.match((e as Error).message, /still limited/);
          return true;
        },
      );
      assert.equal(calls, 2, '封顶一次：第二次 429 直接失败');
    } finally {
      (globalThis as any).fetch = originalFetch;
    }
  });

  testAsync('退避期间学生点停止：立即退出且不再发请求', async () => {
    const originalFetch = (globalThis as any).fetch;
    let calls = 0;
    (globalThis as any).fetch = async (): Promise<Response> => {
      calls++;
      return new Response('rate limited', { status: 429, headers: { 'Retry-After': '1' } });
    };
    try {
      const ctrl = new AbortController();
      // Retry-After: 1s → 真实退避 5s 上限太长；这里靠「退避 sleep 中 abort」路径：
      // 发出请求后立刻 abort，sleepAbortable 必须即刻返回而不是等满退避
      setTimeout(() => ctrl.abort(), 30);
      const t0 = Date.now();
      await assert.rejects(
        () => streamChat(CFG, [{ role: 'user', content: 'hi' }], () => {}, ctrl.signal, undefined, undefined, 'chat', false, FAST),
        (e: unknown) => (e as Error).name === 'AbortError',
      );
      const elapsed = Date.now() - t0;
      assert.ok(elapsed < 800, `退避必须被 abort 打断（实测 ${elapsed}ms，若 >5000ms 说明在干等）`);
      assert.equal(calls, 1, 'abort 后绝不再发第二次请求');
    } finally {
      (globalThis as any).fetch = originalFetch;
    }
  });

  testAsync('严格防拼贴：首包后流中断绝不重试（直接把半截正文返回）', async () => {
    const originalFetch = (globalThis as any).fetch;
    let calls = 0;
    (globalThis as any).fetch = async (): Promise<Response> => {
      calls++;
      if (calls === 1) {
        // 先给一段正文，然后流「挂断」（生产端停摆、永不收尾）：停滞闸掐
        return sseChunks([
          { delayMs: 0, body: sse({ choices: [{ delta: { content: '已收到正文' } }] }) },
        ])();
      }
      return sseChunks([{ delayMs: 0, body: 'data: [DONE]\n\n' }])();
    };
    try {
      const deltas: string[] = [];
      const res = await streamChat(CFG, [{ role: 'user', content: 'hi' }], (d) => deltas.push(d), undefined, undefined, undefined, 'chat', false, FAST);
      assert.equal(calls, 1, '首包已到：任何后续中断都不得重试（防两段正文拼贴）');
      assert.equal(res.text, '已收到正文');
      assert.equal(res.complete, false, '没收到收尾信号必须标 complete=false');
    } finally {
      (globalThis as any).fetch = originalFetch;
    }
  });

  testAsync('400 不进退避重试通道：剥离降级路径不受影响（正交性）', async () => {
    const originalFetch = (globalThis as any).fetch;
    let calls = 0;
    const bodies: string[] = [];
    (globalThis as any).fetch = async (_u: unknown, init?: { body?: string }): Promise<Response> => {
      calls++;
      bodies.push(init?.body ?? '');
      if (calls === 1) return new Response('{"error":{"message":"unknown field"}}', { status: 400 });
      return sseChunks([{ delayMs: 0, body: `${sse({ choices: [{ delta: { content: '好' } }] })}data: [DONE]\n\n` }])();
    };
    try {
      // custom + 自动思考参数可触发的模型名（deepseek-r1 推断出 reasoning_effort）
      const cfgWithThinking = { ...CFG, model: 'deepseek-r1' };
      const res = await streamChat(cfgWithThinking, [{ role: 'user', content: 'hi' }], () => {}, undefined, undefined, undefined, 'chat', false, FAST);
      assert.equal(calls, 2, '400 仍走剥离降级：恰好两次请求');
      assert.equal(res.text, '好');
      const first = JSON.parse(bodies[0]) as Record<string, unknown>;
      const second = JSON.parse(bodies[1]) as Record<string, unknown>;
      assert.ok('reasoning_effort' in first, '首次请求须携带自动思考参数（构造前提）');
      assert.ok(!('reasoning_effort' in second), '第二次请求必须已剥离自动思考参数');
    } finally {
      (globalThis as any).fetch = originalFetch;
    }
  });
}
