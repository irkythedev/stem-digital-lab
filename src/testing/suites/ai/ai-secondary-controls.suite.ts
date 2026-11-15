/**
 * @license
 * SPDX-License-Identifier: AGPL-3.0
 *
 * AI 次级控件视觉实体尺寸守卫（注册模块，不含执行入口）。
 *
 * 迁移来源：`src/smoke.test.ts` 的同名 describe，**整组 5 个用例一次迁出**。
 * 用例名、断言、正则、错误消息与执行顺序与迁移前逐字相同；1 处 `readFileSync('src/…')`
 * 改走 `readSrc()`，`readAiPanel()` 换成 `./ai-panel-source` 的同义实现。
 *
 * 依赖特征：零 DOM、零 async、零全局改造。
 *
 * 本模块不导入 smoke.test.ts，也不导入 harness 的具体实现，只接收注入的测试注册函数。
 */
import assert from 'node:assert';
import { existsSync, readFileSync } from 'node:fs';
import type { TestFn } from '../../harness';
import { readAiPanel } from '../../ai-panel-source';
import { repoPath, repoTarget } from '../../repo-paths';
import { AI_SHOW_REASONING_KEY, loadAiShowReasoning, saveAiShowReasoning } from '../../../lib/ai-reasoning-preference';

export function registerAiSecondaryControlsTests(test: TestFn): void {
  /** 读仓库内源码：参数保持仓库相对路径，错误消息里的文件标识也不变。 */
  const readSrc = (p: string, enc: BufferEncoding = 'utf8') => readFileSync(repoPath(p), enc);
  const ai = readAiPanel();

  test('全文件零 min-h-10：视觉高度不再被 40px 硬撑', () => {
    assert.doesNotMatch(ai, /min-h-10/, '仍有 min-h-10：桌面端会撑出 40px 方块（应改 py-1.5 + tap-area）');
  });

  test('不再用负外边距伪造紧凑（-m-* 会吃掉 flex 间距，与历史事故同源）', () => {
    assert.doesNotMatch(ai, /-m-[0-9.]+/, '朗读/停止按钮不得再用 -m-1.5 抵消 padding（会吃掉 flex 间距）');
    assert.match(
      ai,
      /tap-area inline-flex items-center justify-center transition-colors p-1\.5/,
      '朗读按钮须改挂 tap-area 兜触屏热区（视觉仍 17px 图标）',
    );
  });

  test('错误卡片：图标 + 文案 + 操作同处一行（横向流式，不再另起一行留白）', () => {
    assert.doesNotMatch(
      ai,
      /bg-\[var\(--error\)\]\/5 px-2\.5 py-2 space-y-1\.5/,
      '错误卡容器不得再用 space-y 竖向堆叠',
    );
    assert.match(
      ai,
      /shrink-0 inline-flex items-center gap-1\.5 px-2\.5 py-1\.5[^"]*tap-area/,
      '重试胶囊须与文案同行（shrink-0）且视觉紧凑',
    );
  });

  test('操作栏 / Prompt chips / 思考折叠：去硬描边、微底色、各带触屏热区', () => {
    // 断言改写说明：推荐追问由「微底色 chip」升级为「细描边交互卡片」后，
    // 原两条断言（微底色计数 ≥2、chip 字符串）断言的正是被替换掉的旧设计，会让改版永远红。
    // 这里保留原意图（复制回答仍为微底色、控件仍承托触屏热区、不得用字符符号），
    // 并把追问项换成新契约：细描边 + 卡片底 + 右侧箭头 + 悬停位移。
    const subtle = ai.match(/border border-transparent bg-\[var\(--accent-light\)\]\/50/g) ?? [];
    assert.ok(subtle.length >= 1, `复制回答须保持微底色（实测 ${subtle.length} 处）`);
    assert.ok(
      // 用纯字符串包含断言：类名里有 [ ] ( ) 等字符，写正则容易在转义上悄悄失配
      ai.includes('group flex w-full items-center justify-between gap-2.5 rounded-lg border border-[var(--border)] bg-[var(--card-bg)] px-3 py-1.5 text-left text-xs leading-snug text-[var(--fg)]'),
      '推荐追问须为细描边卡片、文字左对齐，并挂 tap-area 兜触屏热区',
    );
    assert.match(
      ai,
      /mono-font text-xs text-\[var\(--muted\)\] transition-transform group-hover:translate-x-0\.5 group-hover:text-\[var\(--fg\)\]">→</,
      '追问卡片右侧须有箭头指示（悬停轻微右移并提亮）',
    );
    assert.match(ai, /<RotateCw className="h-3 w-3"/, '「换一批」须带 Lucide 旋转图标，不得用字符符号');
    assert.ok(!ai.includes("'▾ '") && !ai.includes("'▸ '"), '思考折叠不得再用 ▾/▸ 字符符号，应换 Lucide 图标');
    // 守卫升级：原断言是「renderReasoning 之后 900 字符内出现 ChevronDown」——
    // 窗口式断言在头部插任何东西都会红，且对「灯泡呼吸灯」毫无约束。改为先切出 renderReasoning
    // 片段（到下一个 hook 声明为止）再逐条断言，窗口大小不再影响判定。
    const rrStart = ai.indexOf('renderReasoning = (text');
    const rrEnd = ai.indexOf('const [reasoningSec', rrStart);
    assert.ok(rrStart > 0 && rrEnd > rrStart, '思考折叠函数须可定位且未被改名');
    // 注释里会提到被否决的写法（如 animate-pulse），断言前先剥注释，否则守的是注释不是代码
    const rr = ai.slice(rrStart, rrEnd).replace(/\/\*[\s\S]*?\*\//g, '');
    assert.match(rr, /<ChevronDown className=\{`h-3 w-3 shrink-0 transition-transform/, '思考折叠须用 Lucide ChevronDown 表达展开态');
    // 呼吸灯：灯泡在折叠箭头之前（头部最左侧）、14px；正在想＝琥珀黄呼吸，想完＝中性灰静态
    const bulbAt = rr.indexOf('<Lightbulb');
    const chevAt = rr.indexOf('<ChevronDown');
    assert.ok(bulbAt > 0 && bulbAt < chevAt, '灯泡须位于折叠箭头之前（头部最左侧）');
    assert.ok(rr.includes('h-3.5 w-3.5 shrink-0 text-[var(--warn)] bulb-breathe'), '思考中须为琥珀黄（--warn 令牌）+ 呼吸');
    assert.ok(rr.includes('h-3.5 w-3.5 shrink-0 text-[var(--muted)]'), '思考结束须回中性灰静态（不抢正文视线）');
    // 呼吸用自建键帧而非 animate-pulse：后者 1→0.5 会把浅色主题的琥珀洗成浅金
    const cssBulb = readSrc('src/index.css', 'utf8');
    assert.match(cssBulb, /@keyframes bulb-breathe \{\s*0%, 100% \{ opacity: 1; \}\s*50% \{ opacity: 0\.72; \}/, '呼吸键帧须为 1→0.72（保住黄色可辨性）');
    assert.match(cssBulb, /\.bulb-breathe \{ animation: bulb-breathe 1\.8s ease-in-out infinite; \}/, '呼吸周期须 1.8s（1.5–2s 区间）');
    assert.match(cssBulb, /prefers-reduced-motion: reduce\) \{\s*\.bulb-breathe \{ animation: none; opacity: 1; \}/, '减少动效下须停呼吸并回满不透明');
    assert.ok(!rr.includes('animate-pulse'), '灯泡不得再用 animate-pulse（透明度压到 0.5，浅色下黄色失真）');
    // 两个分支必须是互斥整串：同时挂 text-[var(--warn)] 与 text-[var(--muted)] 时，
    // 谁生效取决于 Tailwind 产出的 CSS 顺序（不是 class 书写顺序），等于把颜色交给运气
    assert.doesNotMatch(rr, /text-\[var\(--muted\)\][^'"`]*text-\[var\(--warn\)\]/, '灯泡颜色不得靠类名叠加实现');
    assert.ok(!rr.includes('text-amber') && !/text-\[#[0-9a-f]{3,8}\]/i.test(rr), '黄色须走 --warn 令牌，不得用调色板色或写死色值（深色主题会失真）');
    // 耗时口径：思考中不得出现任何秒数（旧版写「约 ${sec}s」而 sec 恒为 0 → 界面宣称「想了 0 秒」）
    assert.ok(rr.includes('深度推演中 · ${reasoningElapsed}s · ${chars.toLocaleString()} 字'), '思考中须显示实时阶段与字数');
    assert.ok(rr.includes('▸ 已深度思考 ${sec}s（共 ${chars.toLocaleString()} 字，点击展开完整推演）'), '定稿后须为已深度思考摘要');
    assert.doesNotMatch(rr.replace(/\/\*[\s\S]*?\*\//g, ''), /（约 \$\{sec\}s \(≈\$\{sec\}s/, '旧写法「约 Ns」不得回潮（口径已改为「首字约 Ns」）');
    assert.ok(rr.includes('const settled = sec > 0'), '思考/定稿必须由 sec 是否定稿来分派（sec=0 即未定稿）');
    assert.ok(
      rr.includes("id === 'live' && reasoningStreaming"),
      '只有「当前轮且思考仍在推进」才呼吸：历史轮次与正文流式阶段都必须静止',
    );
    // 呼吸的起停在状态机里落点必须齐备，缺一个就会出现「一直闪」或「不闪」
    assert.match(ai, /setReasoningStreaming\(true\); \/\/ 首个思考增量/, '首个思考增量须点亮呼吸灯');
    assert.match(ai, /setReasoningStreaming\(false\); \/\/ 思考到此结束/, '正文首包须停止呼吸');
    assert.match(ai, /setReasoningStreaming\(false\); \/\/ 收尾兜底/, '请求收尾（含失败/中止）须停止呼吸');
  });

  test('思考显示开关：默认关闭、持久化开启、设置 UI 与渲染分支齐备', () => {
    const store = new Map<string, string>();
    const previousWindow = (globalThis as any).window;
    (globalThis as any).window = {
      localStorage: {
        getItem: (k: string) => store.get(k) ?? null,
        setItem: (k: string, v: string) => { store.set(k, v); },
        removeItem: (k: string) => { store.delete(k); },
      },
    };
    try {
      assert.equal(loadAiShowReasoning(), false, '未设置时必须默认关闭');
      saveAiShowReasoning(true);
      assert.equal(store.get(AI_SHOW_REASONING_KEY), '1');
      assert.equal(loadAiShowReasoning(), true);
      saveAiShowReasoning(false);
      assert.equal(store.get(AI_SHOW_REASONING_KEY), '0');
      assert.equal(loadAiShowReasoning(), false);
    } finally {
      if (previousWindow === undefined) delete (globalThis as any).window;
      else (globalThis as any).window = previousWindow;
    }
    const settings = readSrc('src/components/ai/panels/SettingsPanel.tsx', 'utf8');
    assert.ok(settings.includes('显示思考推理明细') && settings.includes('Show reasoning details'), '设置面板须有中英文开关标题');
    assert.ok(settings.includes('展开思考摘要时显示模型的内部推理过程（默认关闭）'), '设置面板须有默认关闭说明');
    assert.ok(settings.includes('<ToggleSwitch'), '须复用 ToggleSwitch 组件');
    assert.ok(ai.includes('showReasoning ?'), '思考折叠区须按开关分支');
    assert.ok(ai.includes('内部推理仅用于生成最终答案，不展示推理明细。'), '关闭态须保留原文提示');
    assert.ok(ai.includes('如需查看，可在'), '关闭态须提供 AI 设置入口提示');
    assert.ok(ai.includes('whitespace-pre-wrap px-2.5 pb-2 pt-1 text-xs leading-relaxed text-[var(--muted)] font-mono'), '开启态须以克制排版显示 reasoning 原文');
  });

  test('尺寸规范：主胶囊内边距统一 px-2.5 py-1.5 + leading-none（≈26–28px 视觉）', () => {
    const pills = ai.match(/px-2\.5 py-1\.5 text-\[0\.6875rem\] mono-font leading-none/g) ?? [];
    assert.ok(pills.length >= 3, `三处主胶囊须统一（实测 ${pills.length}）`);
  });

  test('草稿上提：受控 composerDraft；关闭面板保留，切页/换主题/清空才清（F-01/F-06/F-11）', () => {
    assert.ok(ai.includes("const [composerDraft, setComposerDraft] = useState('');"), '草稿必须上提到会话层');
    assert.ok(ai.includes('const [pendingQuote, setPendingQuote] = useState<string | null>(null);'), '需预留二期划词引用位');
    assert.ok(ai.includes('const resetConversation = (options: { keepDraft?: boolean } = {}) => {'), 'resetConversation 需支持保留草稿');
    const guard = ai.slice(ai.indexOf('if (!options.keepDraft) {'), ai.indexOf('if (!options.keepDraft) {') + 120);
    assert.ok(guard.includes("setComposerDraft('')") && guard.includes('setPendingQuote(null)'), '会话重置默认必须清空草稿与待引用');
    const keepCount = ai.match(/resetConversation\(\{ keepDraft: true \}\)/g)?.length ?? 0;
    assert.ok(keepCount >= 3, `关闭按钮 / Esc / 移动端遮罩三条关闭路径都要保留草稿（实测 ${keepCount}）`);
    assert.ok(ai.includes('draft={composerDraft}') && ai.includes('onDraftChange={setComposerDraft}'), '聊天条必须受控');
  });

  test('防吞字：sendQuestion 返回 boolean，聊天气泡只在 accepted 时清草稿（F-12）', () => {
    assert.ok(ai.includes('): Promise<boolean> => {'), 'sendQuestion 必须返回发送是否被接受');
    assert.ok(ai.includes('if (!q || busy) return false;'), '空消息 / busy 必须返回 false');
    assert.match(ai, /if \(!config\) \{[\s\S]{0,240}?return false;/, '未配置必须返回 false');
    assert.match(ai, /cooldownNow < cooldownUntilRef\.current\) \{[\s\S]{0,200}?return false;/, '冷却拦截必须返回 false');
    assert.ok(ai.includes('sendQuestion(text, true, undefined, \'chat\', false, includeContext, precomposed)'), '内网发送需携带多轮窗口与 precomposed 标记');

    // src/internal 是 NEVER_PUBLIC：公网镜像无该文件，条件跳过，避免剥离后测试失败
    const composerPath = repoTarget('src/internal/ai/InternalChatComposer.tsx');
    if (existsSync(composerPath)) {
      const composer = readFileSync(composerPath, 'utf8');
      assert.ok(composer.includes('const DRAFT_MAX = 2000;') && composer.includes('maxLength={DRAFT_MAX}'), '输入上限须为 2000');
      assert.ok(composer.includes('if (!accepted) return;') && composer.includes("onDraftChange('')"), '只有发送成功才允许清空草稿');
      assert.ok(composer.includes('buildQuotePrompt(quote, value)'), '引用追问须在发送时组合 <引用> 骨架');
      assert.ok(!composer.includes('void onSend(value, includeContext);'), '旧写法（先清后发）会吞字，必须删除');
      assert.ok(composer.includes('quizSlot'), '考考你入口须并入聊天条头部');
    }
  });

  test('includeContext=false 只关资料/读数，阶段、labId、人设、思考档位必须保留（F-03/F-07）', () => {
    const start = ai.indexOf('const systemPromptForPage = (includeContext = true) => {');
    const end = ai.indexOf('const sendQuestion', start);
    assert.ok(start > 0 && end > start, 'systemPromptForPage 签名须支持 includeContext');
    const fn = ai.slice(start, end);
    assert.ok(fn.includes('includeContext ? aiCtx.knowledge : undefined'), '关闭上下文只关页面资料');
    assert.ok(fn.includes('includeContext ? liveState : undefined'), '关闭上下文只关实时读数');
    assert.ok(!fn.includes('buildSystemPrompt(lang, undefined, undefined)'), '不得退回裸提示词');
    for (const keep of ['stageLabel(state?.stage, lang)', 'labId', 'aiCtx.persona', 'labSubmodeOf(labId, state)', 'config?.thinkingEffort']) {
      assert.ok(fn.includes(keep), `includeContext=false 仍须保留 ${keep}`);
    }
    assert.ok(ai.includes('systemPromptForPage(includeContext)'), '发送时必须把开关传给同一套提示词构建');
    assert.ok(!ai.includes('buildSystemPrompt(lang, undefined, undefined)'), '全文件不得再有绕过页面锚定的裸提示词');
  });

  test('停止即解除冷却；旧请求的 catch 不得污染新请求（F-08/F-09）', () => {
    assert.ok(ai.includes('const stopGeneration = () => {') && ai.includes('cooldownUntilRef.current = 0;'), '停止必须同步清零冷却');
    assert.ok(ai.includes('const controller = new AbortController();'), '每轮须持有自己的 controller');
    assert.ok(ai.includes('controller.signal,'), '必须把本轮 signal 传入流式请求');
    assert.ok(ai.includes('abortRef.current === controller && !controller.signal.aborted'), 'catch 必须按本轮 controller 判定');
    assert.ok(!ai.includes('abortRef.current.signal'), '不得再读全局 abortRef 的 signal（停止后重发会误判）');
  });
}
