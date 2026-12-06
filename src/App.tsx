/**
 * @license
 * SPDX-License-Identifier: AGPL-3.0
 *
 * 应用外壳：路由 + 全局 Provider。
 */
import { lazy, Suspense, useEffect, useRef, useState, type ComponentType } from 'react';
import { Routes, Route, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { AppProvider, useApp } from './lib/app-context';
import Header from './components/layout/Header';
import Footer from './components/layout/Footer';
import FeedbackFab from './components/feedback/FeedbackFab';
import WelcomeDialog from './components/ui/WelcomeDialog';
import WechatShareOverlay from './components/share/WechatShareOverlay';
import AppErrorBoundary from './components/AppErrorBoundary';
import { AiProvider, useAiContext } from './lib/ai-context';
import { flushFeedbackQueue } from './lib/feedback';
import { installFeedbackAutoFlush } from './lib/feedback-auto-flush';
import { ONBOARDING_PENDING_KEY, ONBOARDING_START_EVENT, ONBOARDING_WELCOME_CLOSED_EVENT } from './lib/use-onboarding-tour';
/**
 * 路由页面一律按需加载：主入口只保留应用外壳（导航、AI 助手、反馈）。
 * 页面自带的 GEO JSON 与重型组件因此落在各自 chunk，不会撑大首屏主包。
 */
const AiAssistant = lazy(() => import('./components/ai/AiAssistant'));
const HomePage = lazy(() => import('./pages/HomePage'));
const SubjectPage = lazy(() => import('./pages/SubjectPage'));
const LabPage = lazy(() => import('./pages/LabPage'));
const NotFoundPage = lazy(() => import('./pages/NotFoundPage'));
const GuidePage = lazy(() => import('./pages/GuidePage'));
const PeriodicTable = lazy(() => import('./pages/PeriodicTable'));
const PhysicalConstants = lazy(() => import('./pages/PhysicalConstants'));
const MathFormulas = lazy(() => import('./pages/MathFormulas'));
const PhysicsFormulas = lazy(() => import('./pages/PhysicsFormulas'));
const ChemistryFormulas = lazy(() => import('./pages/ChemistryFormulas'));
const LicensePage = lazy(() => import('./pages/LicensePage'));
const TtsTestPage = lazy(() => import('./pages/TtsTestPage'));
const LearnPage = lazy(() => import('./pages/LearnPage'));

/** AI 面板按需加载：首次打开后再挂载，并保持挂载以保留同页会话与滚动位置。 */
function AiPanelHost() {
  const { open } = useAiContext();
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    if (open) setSeen(true);
  }, [open]);
  if (!seen) return null;
  return (
    <Suspense fallback={null}>
      <AiAssistant />
    </Suspense>
  );
}

/**
 * 内网性能 HUD：非 eager glob。只有 Alt+P 或 sessionStorage 已开启时才加载，
 * 公网树没有 src/internal/perf 文件时 glob 为空，不产生任何 chunk 或运行时。
 */
const PERF_HUD_PATH = './internal/perf/InternalPerfHud.tsx';
const PERF_HUD_ENABLED_KEY = 'stem:perf-hud';
type PerfHudProps = { onClose?: () => void };
const perfHudLoaders = import.meta.glob('./internal/perf/InternalPerfHud.tsx') as Record<
  string,
  () => Promise<{ default: ComponentType<PerfHudProps> }>
>;
type PerfToggleProps = { enabled: boolean; onToggle: () => void };
const perfToggleModules = import.meta.glob('./internal/perf/InternalPerfToggle.tsx', { eager: true }) as Record<
  string,
  { default?: ComponentType<PerfToggleProps> }
>;
const InternalPerfToggle = perfToggleModules['./internal/perf/InternalPerfToggle.tsx']?.default;

function PerfHudHost() {
  const [enabled, setEnabled] = useState(() => {
    try { return typeof window !== 'undefined' && window.sessionStorage.getItem(PERF_HUD_ENABLED_KEY) === '1'; } catch { return false; }
  });
  const [Hud, setHud] = useState<ComponentType<PerfHudProps> | null>(null);
  useEffect(() => {
    if (!enabled) return;
    const loader = perfHudLoaders[PERF_HUD_PATH];
    if (!loader) return;
    let alive = true;
    void loader().then((mod) => { if (alive) setHud(() => mod.default); }).catch(() => { /* 内网文件缺失时静默 */ });
    return () => { alive = false; };
  }, [enabled]);
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      // macOS 的 Option+P 会先产生「π」而不是「p」，必须用物理键位 event.code 识别；
      // 同时保留 p/P 兜底，兼容 Windows / Linux 与不同输入法。
      const isPKey = event.code === 'KeyP' || event.key === 'p' || event.key === 'P' || event.key === 'π';
      if (event.altKey && isPKey) {
        event.preventDefault();
        setEnabled((prev) => {
          const next = !prev;
          try { window.sessionStorage[next ? 'setItem' : 'removeItem'](PERF_HUD_ENABLED_KEY, '1'); } catch { /* ignore */ }
          return next;
        });
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);
  return (
    <>
      {InternalPerfToggle ? (
        <InternalPerfToggle
          enabled={enabled}
          onToggle={() => {
            setEnabled((prev) => {
              const next = !prev;
              try { window.sessionStorage[next ? 'setItem' : 'removeItem'](PERF_HUD_ENABLED_KEY, '1'); } catch { /* ignore */ }
              return next;
            });
          }}
        />
      ) : null}
      {enabled && Hud ? <Hud onClose={() => {
        setEnabled(false);
        try { window.sessionStorage.removeItem(PERF_HUD_ENABLED_KEY); } catch { /* ignore */ }
      }} /> : null}
    </>
  );
}

/** 无障碍跳转链接：键盘用户 Tab 到第一个焦点即可跳过导航直达内容（仅聚焦时可见） */
function SkipLink() {
  const { t } = useApp();
  return (
    <a
      href="#app-main"
      className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-critical focus:px-3 focus:py-1.5 focus:bg-[var(--bg)] focus:border focus:border-[var(--fg)] focus:text-xs focus:text-[var(--fg)]"
    >
      {t.skipToContent}
    </a>
  );
}

/** 路由 chunk 加载中的轻量占位：不再留一块无提示空白 */
function RouteLoading() {
  const { t } = useApp();
  return (
    <div
      role="status"
      aria-live="polite"
      aria-busy="true"
      className="flex flex-1 items-center justify-center py-16 text-sm text-[var(--muted)]"
    >
      {t.appShell.loading}
    </div>
  );
}

/**
 * 首屏骨架：把构建期预渲染在 #root 里的静态正文原样再显示一次，作为首次挂载期
 * Suspense 的 fallback。这样静态 HTML 被 createRoot 清空的一瞬，React 立刻补上
 * 同样内容的骨架，等路由 chunk 就绪后再无缝换成真正的页面组件——不会出现
 * 「有正文 → 一块全屏加载条 → 正文」的闪跳。
 */
function PrerenderFallback({ html }: { html: string }) {
  return <div className="contents" dangerouslySetInnerHTML={{ __html: html }} />;
}

export default function App({ initialFallbackHtml = '' }: { initialFallbackHtml?: string } = {}) {
  // 路由变化时重建错误边界：某一页 chunk 失败后，点导航去已缓存的页面仍应能打开，
  // 而不是被上一次的错误状态永久锁在提示页。
  const location = useLocation();
  const navigate = useNavigate();
  // GraphLab 样板：二次函数需要 1280px 工作台把画布真正放大；其他页面保持既有版心。
  const WIDE_LABS = ['/lab/quadratic', '/lab/construction', '/lab/polygon-pi', '/lab/similarity', '/lab/congruence', '/lab/linear', '/lab/inverse', '/lab/circle', '/lab/trig'];
  const wideLab = WIDE_LABS.includes(location.pathname);
  const fullCanvasLab = ['/lab/quadratic', '/lab/linear', '/lab/inverse', '/lab/circle', '/lab/trig', '/lab/congruence', '/lab/similarity', '/lab/polygon-pi', '/lab/construction'].includes(location.pathname);
  const sheetLab = fullCanvasLab;
  // 首屏预渲染骨架只在首次进入时用；一旦用户发生路由跳转就退回普通加载占位。
  const [initialFallback, setInitialFallback] = useState(initialFallbackHtml);
  const firstPath = useRef(location.pathname);
  useEffect(() => {
    if (location.pathname !== firstPath.current) setInitialFallback('');
  }, [location.pathname]);
  // 页面加载时补传一次；之后联网或从后台回到前台时继续补传，卸载时移除监听。
  useEffect(() => {
    void flushFeedbackQueue();
    return installFeedbackAutoFlush(window);
  }, []);

  // 首开欢迎弹窗：localStorage 标记 'stem-welcome-seen' 不存在时显示
  const [showWelcome, setShowWelcome] = useState(false);
  // 欢迎弹窗的默认分区：首开自动弹出停在「实验室概览」；Header 帮助入口会先把它指到「快速上手指引」
  const [welcomeTab, setWelcomeTab] = useState<'overview' | 'guide'>('overview');
  useEffect(() => {
    try {
      if (!window.localStorage.getItem('stem-welcome-seen')) {
        setShowWelcome(true);
      }
    } catch {
      // 隐私模式等静默跳过
    }
  }, []);

  const closeWelcome = (permanent: boolean) => {
    if (permanent) {
      try {
        window.localStorage.setItem('stem-welcome-seen', '1');
      } catch {
        // 隐私模式等静默跳过
      }
    }
    setShowWelcome(false);
    try {
      if (location.pathname === '/') {
        // 首页懒加载 chunk 可能晚于欢迎弹窗挂载；先落一个 session 标记，确保事件即使早到也不丢。
        window.sessionStorage.setItem(ONBOARDING_PENDING_KEY, '1');
      }
      window.dispatchEvent(new Event(ONBOARDING_WELCOME_CLOSED_EVENT));
    } catch {
      // SSR / 隐私模式静默
    }
  };

  const replayTour = () => {
    setShowWelcome(false);
    if (location.pathname !== '/') navigate('/');
    // 等首页挂载后再启动，避免在别的路由上派发事件丢失。
    window.setTimeout(() => {
      try {
        window.dispatchEvent(new Event(ONBOARDING_START_EVENT));
      } catch {
        // ignore
      }
    }, 120);
  };

  return (
    <AppProvider>
      <AiProvider>
      {showWelcome && <WelcomeDialog onClose={closeWelcome} initialTab={welcomeTab} onReplayTour={replayTour} />}
      <div
        id="app-main"
        className={`min-h-dvh w-full flex flex-col justify-between py-0 pl-[env(safe-area-inset-left,0px)] pr-[env(safe-area-inset-right,0px)] selection:bg-[var(--accent-light)] selection:text-[var(--fg)] ${fullCanvasLab ? 'lg:py-0' : ''} ${sheetLab ? 'lg:h-dvh lg:overflow-hidden' : ''}`}
      >
        <SkipLink />
        <div>
          <Header
            onOpenGuide={() => {
              setWelcomeTab('guide');
              setShowWelcome(true);
            }}
          />
        </div>
        {/* 内容列：外壳不再限宽（使页头/页脚的分隔线能满幅通栏），
            限宽与水平内边距改由这一层承担，正文列位置与宽度保持不变。
            页头/页脚的内容容器用 px-6 sm:px-12 lg:px-14（= 本层 px + <main> 的 px-2 sm:px-6），
            三区内容的左右边界因此严格同界。
            工作台也走这一列：它与全站页头共用同一套版心，不再 100vw 贴死屏幕边缘。
            flex-1 让这一列吃掉页头与页脚之间的全部剩余高度，
            否则 justify-between 会把空白摊在页头下方，形成一条突兀的断层。 */}
        <div
          className={
            sheetLab
              ? 'mx-auto flex min-h-0 w-full flex-1 flex-col lg:max-w-5xl lg:px-14 xl:max-w-6xl 2xl:max-w-7xl'
              : wideLab
              ? 'mx-auto flex w-full max-w-[1360px] flex-1 flex-col px-4 sm:px-6 lg:px-8'
              : 'mx-auto flex w-full max-w-4xl flex-1 flex-col px-4 sm:px-6 lg:max-w-5xl lg:px-8 xl:max-w-6xl 2xl:max-w-7xl'
          }
        >
          <AppErrorBoundary resetKey={location.pathname}>
          <Suspense fallback={initialFallback ? <PrerenderFallback html={initialFallback} /> : <RouteLoading />}>
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/guide" element={<GuidePage />} />
            <Route path="/subject/:subjectId" element={<SubjectPage />} />
            <Route path="/periodic-table" element={<PeriodicTable />} />
            <Route path="/physics-constants" element={<PhysicalConstants />} />
            <Route path="/math-formulas" element={<MathFormulas />} />
            <Route path="/physics-formulas" element={<PhysicsFormulas />} />
            <Route path="/chemistry-formulas" element={<ChemistryFormulas />} />
            {/* 结构化讲解独立成页：工具页/实验页只留一行入口，正文与数据表在这里 */}
            <Route path="/learn/:contentId" element={<LearnPage />} />
            <Route path="/license" element={<LicensePage />} />
            <Route path="/tts-test" element={<TtsTestPage />} />
            <Route path="/lab/:labId" element={<LabPage />} />
            {/* 电学工作台的规范路径，与顶层查表工具同构；旧路径永久跳转过去 */}
            <Route path="/circuit-bench" element={<LabPage />} />
            <Route path="/physics/circuit-bench" element={<Navigate to="/circuit-bench" replace />} />
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
          </Suspense>
          </AppErrorBoundary>
        </div>
        <div className={fullCanvasLab && !sheetLab ? 'lg:hidden' : ''}><Footer /></div>
        <WechatShareOverlay />
        <FeedbackFab />
        {/* AI 面板是可选浮层：内部渲染异常（如历史坏条目）必须被就地隔离，
            不能再把整站 React 树卸载成白屏（审计 Important-8）。
            独立边界 + 路由级 resetKey：换页后可自愈。 */}
        <AppErrorBoundary resetKey={location.pathname}>
          <AiPanelHost />
        </AppErrorBoundary>
        <PerfHudHost />
      </div>
      </AiProvider>
    </AppProvider>
  );
}
