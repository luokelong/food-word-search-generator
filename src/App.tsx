import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AlertCircle, Download, Loader2, Lock, Shuffle } from 'lucide-react';
import { WorkspaceLayout } from './components/WorkspaceLayout';
import { WordSearchCanvas, THEME_OPTIONS } from './components/WordSearchCanvas';
import type {
  DirectionMode,
  FoodPresetId,
  GridSizeId,
  HostContext,
  HostTier,
  PaperSize,
  ThemeId,
  ToastNotice,
} from './types/print';
import {
  DEFAULT_HOST_CONTEXT,
  EXPORT_FALLBACK_TIMEOUT_MS,
  PAPER_CONFIGS,
  createExportRequestId,
  exportSvgStream,
  formatBytes,
  hasReceivedHostInit,
  isStandaloneWindow,
  subscribeExportComplete,
  subscribeHostInit,
} from './utils/printBridge';
import { buildStorageKey, usePersistedFormState } from './utils/formStorage';
import {
  DIRECTION_OPTIONS,
  FOOD_PRESETS,
  GRID_SIZE_CONFIGS,
  GRID_SIZE_ORDER,
  MAX_WORD_COUNT,
  formatWordsText,
  generateWordSearch,
  parseWordList,
} from './utils/wordSearch';

interface FoodWordSearchFormState extends Record<string, unknown> {
  title: string;
  subtitle: string;
  instructions: string;
  presetId: FoodPresetId;
  wordsText: string;
  gridSize: GridSizeId;
  directionMode: DirectionMode;
  includeAnswerKey: boolean;
  showStudentHeader: boolean;
  seed: number;
  paperSize: PaperSize;
  themeId: ThemeId;
}

const TOOL_SLUG = 'food-word-search-generator';
const FORM_STORAGE_KEY = buildStorageKey(TOOL_SLUG, 1);

const DEFAULT_PRESET = FOOD_PRESETS[0];

const DEFAULT_FORM_STATE: FoodWordSearchFormState = {
  title: DEFAULT_PRESET.defaultTitle,
  subtitle: 'WORD SEARCH',
  instructions: 'Find the words listed below and circle or highlight each one.',
  presetId: DEFAULT_PRESET.id,
  wordsText: formatWordsText(DEFAULT_PRESET.words),
  gridSize: '12x9',
  directionMode: 'basic',
  includeAnswerKey: false,
  showStudentHeader: false,
  seed: 1,
  paperSize: 'letter',
  themeId: 'ink-saver',
};

const VALID_THEME_IDS = new Set<ThemeId>(THEME_OPTIONS.map((option) => option.id));
const VALID_GRID_SIZES = new Set<GridSizeId>(GRID_SIZE_ORDER);
const VALID_DIRECTIONS = new Set<DirectionMode>(['basic', 'diagonal', 'all']);
const VALID_PRESETS = new Set<FoodPresetId>([
  ...FOOD_PRESETS.map((preset) => preset.id),
  'custom',
]);
const PRESET_DEFAULT_TITLES = new Set<string>(
  FOOD_PRESETS.map((preset) => preset.defaultTitle.toUpperCase())
);

function sanitizeFormState(
  raw: Record<string, unknown>,
  defaults: FoodWordSearchFormState
): FoodWordSearchFormState {
  const title =
    typeof raw.title === 'string' ? raw.title.slice(0, 40) : defaults.title;
  const subtitle =
    typeof raw.subtitle === 'string' ? raw.subtitle.slice(0, 50) : defaults.subtitle;
  const instructions =
    typeof raw.instructions === 'string'
      ? raw.instructions.slice(0, 120)
      : defaults.instructions;
  const presetId: FoodPresetId =
    typeof raw.presetId === 'string' && VALID_PRESETS.has(raw.presetId as FoodPresetId)
      ? (raw.presetId as FoodPresetId)
      : defaults.presetId;
  const wordsText =
    typeof raw.wordsText === 'string'
      ? raw.wordsText.slice(0, 320)
      : defaults.wordsText;
  const gridSize: GridSizeId =
    typeof raw.gridSize === 'string' && VALID_GRID_SIZES.has(raw.gridSize as GridSizeId)
      ? (raw.gridSize as GridSizeId)
      : defaults.gridSize;
  const directionMode: DirectionMode =
    typeof raw.directionMode === 'string' &&
    VALID_DIRECTIONS.has(raw.directionMode as DirectionMode)
      ? (raw.directionMode as DirectionMode)
      : defaults.directionMode;
  const includeAnswerKey =
    typeof raw.includeAnswerKey === 'boolean'
      ? raw.includeAnswerKey
      : defaults.includeAnswerKey;
  const showStudentHeader =
    typeof raw.showStudentHeader === 'boolean'
      ? raw.showStudentHeader
      : defaults.showStudentHeader;
  const seed =
    typeof raw.seed === 'number' && Number.isInteger(raw.seed) && raw.seed >= 1 && raw.seed <= 999999
      ? raw.seed
      : defaults.seed;
  const paperSize: PaperSize =
    raw.paperSize === 'letter' || raw.paperSize === 'a4'
      ? raw.paperSize
      : defaults.paperSize;
  const themeId: ThemeId =
    typeof raw.themeId === 'string' && VALID_THEME_IDS.has(raw.themeId as ThemeId)
      ? (raw.themeId as ThemeId)
      : defaults.themeId;

  return {
    title,
    subtitle,
    instructions,
    presetId,
    wordsText,
    gridSize,
    directionMode,
    includeAnswerKey,
    showStudentHeader,
    seed,
    paperSize,
    themeId,
  };
}

function toSafeFilename(rawTitle: string): string {
  const cleaned = rawTitle.trim();
  if (!cleaned) {
    return `${TOOL_SLUG}.pdf`;
  }
  const slug = cleaned
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 36);
  if (!slug) {
    return `${TOOL_SLUG}.pdf`;
  }
  return slug.includes('word-search') ? `${slug}.pdf` : `${slug}-word-search.pdf`;
}

export default function App() {
  const [formState, setFormState] = usePersistedFormState(
    FORM_STORAGE_KEY,
    DEFAULT_FORM_STATE,
    sanitizeFormState
  );
  const {
    title,
    subtitle,
    instructions,
    presetId,
    wordsText,
    gridSize,
    directionMode,
    includeAnswerKey,
    showStudentHeader,
    seed,
    paperSize,
    themeId,
  } = formState;

  const pageCount = includeAnswerKey ? 2 : 1;

  const updateFormField = useCallback(
    <K extends keyof FoodWordSearchFormState>(
      field: K,
      value: FoodWordSearchFormState[K]
    ) => {
      setFormState((prev) =>
        prev[field] === value ? prev : { ...prev, [field]: value }
      );
    },
    [setFormState]
  );

  const parsedEntries = useMemo(() => parseWordList(wordsText), [wordsText]);

  const puzzle = useMemo(
    () => generateWordSearch(wordsText, gridSize, directionMode, seed),
    [wordsText, gridSize, directionMode, seed]
  );

  const [hostContext, setHostContext] = useState<HostContext>(DEFAULT_HOST_CONTEXT);
  const showDevTierToggle = useMemo(
    () => import.meta.env.DEV && isStandaloneWindow(),
    []
  );
  const [devTierOverride, setDevTierOverride] = useState<HostTier | null>(null);
  const [toast, setToast] = useState<ToastNotice | null>(null);
  const [isExporting, setIsExporting] = useState(false);

  const svgRefs = useRef<(SVGSVGElement | null)[]>([]);
  const toastTimerRef = useRef<number | null>(null);
  const isExportingRef = useRef(false);
  const activeExportRef = useRef<{
    requestId: string;
    filename: string;
    pageCount: number;
    paperLabel: string;
  } | null>(null);
  const exportTimerRef = useRef<number | null>(null);
  const exportRafRef = useRef<number | null>(null);
  const afterPrintCleanupRef = useRef<(() => void) | null>(null);

  const clearExportPending = useCallback(() => {
    if (exportTimerRef.current !== null) {
      window.clearTimeout(exportTimerRef.current);
      exportTimerRef.current = null;
    }
    if (exportRafRef.current !== null) {
      window.cancelAnimationFrame(exportRafRef.current);
      exportRafRef.current = null;
    }
    if (afterPrintCleanupRef.current) {
      afterPrintCleanupRef.current();
      afterPrintCleanupRef.current = null;
    }
  }, []);

  useEffect(() => {
    return subscribeHostInit((incoming) => {
      setHostContext(incoming);
    });
  }, []);

  // Keep ref array trimmed cleanly when Answer Key page is toggled on/off
  useEffect(() => {
    svgRefs.current.length = pageCount;
  }, [pageCount]);

  useEffect(() => {
    return () => {
      clearExportPending();
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, [clearExportPending]);

  const showToast = useCallback((notice: Omit<ToastNotice, 'id'>) => {
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    setToast({ id: Date.now(), ...notice });
    toastTimerRef.current = window.setTimeout(() => {
      setToast(null);
      toastTimerRef.current = null;
    }, 5500);
  }, []);

  const dismissToast = useCallback(() => {
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
      toastTimerRef.current = null;
    }
    setToast(null);
  }, []);

  const finishExport = useCallback(
    (notice?: Omit<ToastNotice, 'id'>) => {
      clearExportPending();
      activeExportRef.current = null;
      isExportingRef.current = false;
      setIsExporting(false);
      if (notice) {
        showToast(notice);
      }
    },
    [clearExportPending, showToast]
  );

  useEffect(() => {
    return subscribeExportComplete((event) => {
      if (!isExportingRef.current) {
        return;
      }
      const active = activeExportRef.current;
      if (event.requestId && active?.requestId && event.requestId !== active.requestId) {
        return;
      }

      if (event.status === 'error') {
        finishExport({
          tone: 'error',
          title: 'PDF export failed',
          detail:
            event.message ?? 'Unable to generate your vector PDF. Please try again.',
        });
        return;
      }

      if (event.status === 'cancelled') {
        finishExport(
          event.message
            ? {
                tone: 'info',
                title: 'Export cancelled',
                detail: event.message,
              }
            : undefined
        );
        return;
      }

      const pageWord = active?.pageCount === 1 ? 'page' : 'pages';
      finishExport({
        tone: 'success',
        title: 'Vector PDF downloaded',
        detail:
          event.message ??
          (active
            ? `${active.filename} · ${active.pageCount} ${pageWord} · ${active.paperLabel}`
            : 'Your vector PDF is ready.'),
      });
    });
  }, [finishExport]);

  const handleRegisterSvg = useCallback((pageIndex: number, el: SVGSVGElement | null) => {
    svgRefs.current[pageIndex] = el;
  }, []);

  const handleSelectPreset = useCallback(
    (targetPresetId: Exclude<FoodPresetId, 'custom'>) => {
      const found = FOOD_PRESETS.find((item) => item.id === targetPresetId);
      if (!found) {
        return;
      }
      setFormState((prev) => {
        const trimmedTitle = prev.title.trim().toUpperCase();
        const shouldSyncTitle =
          trimmedTitle === '' || PRESET_DEFAULT_TITLES.has(trimmedTitle);
        return {
          ...prev,
          presetId: found.id,
          wordsText: formatWordsText(found.words),
          title: shouldSyncTitle ? found.defaultTitle : prev.title,
        };
      });
    },
    [setFormState]
  );

  const handleWordsChange = useCallback(
    (nextText: string) => {
      setFormState((prev) => ({
        ...prev,
        presetId: 'custom',
        wordsText: nextText.slice(0, 320),
      }));
    },
    [setFormState]
  );

  const handleShuffleGrid = useCallback(() => {
    setFormState((prev) => ({
      ...prev,
      seed: prev.seed >= 999999 ? 1 : prev.seed + 1,
    }));
  }, [setFormState]);

  const handleReset = useCallback(() => {
    setFormState(DEFAULT_FORM_STATE);
    showToast({
      tone: 'info',
      title: 'Worksheet reset',
      detail:
        'Restored World Favorites food words, 12 × 9 grid, US Letter, and Ink Saver theme.',
    });
  }, [setFormState, showToast]);

  const paper = PAPER_CONFIGS[paperSize];
  const activeGridConfig = GRID_SIZE_CONFIGS[gridSize];
  const activeDirectionOption =
    DIRECTION_OPTIONS.find((item) => item.id === directionMode) ?? DIRECTION_OPTIONS[0];
  const activeTheme =
    THEME_OPTIONS.find((option) => option.id === themeId) ?? THEME_OPTIONS[0];
  const effectiveTier: HostTier =
    showDevTierToggle && devTierOverride !== null ? devTierOverride : hostContext.tier;
  const showProLock = activeTheme.isPro && effectiveTier === 'free';

  const handleExport = () => {
    if (isExportingRef.current) {
      return;
    }

    const requestId = createExportRequestId();
    const filename = toSafeFilename(title);
    const activePaper = paper;
    const isProTheme = activeTheme.isPro;

    isExportingRef.current = true;
    setIsExporting(true);
    activeExportRef.current = {
      requestId,
      filename,
      pageCount,
      paperLabel: activePaper.shortLabel,
    };

    // Wait two frames so the loading spinner and disabled button paint before synchronous
    // SVG serialization or window.print() runs.
    exportRafRef.current = window.requestAnimationFrame(() => {
      exportRafRef.current = window.requestAnimationFrame(() => {
        exportRafRef.current = null;
        if (!isExportingRef.current || activeExportRef.current?.requestId !== requestId) {
          return;
        }

        let result;
        try {
          const activeRefs = svgRefs.current.slice(0, pageCount);
          result = exportSvgStream(activeRefs, {
            pageSize: activePaper.id,
            widthPt: activePaper.widthPt,
            heightPt: activePaper.heightPt,
            filename,
            isProTheme,
            requestId,
          });
        } catch {
          finishExport({
            tone: 'error',
            title: 'PDF export failed',
            detail: 'Unable to serialize vector sheets for export. Please try again.',
          });
          return;
        }

        // Native bridges may synchronously invoke __PRINTREADY_EXPORT_COMPLETE__ during exportSvgStream.
        if (!isExportingRef.current || activeExportRef.current?.requestId !== requestId) {
          return;
        }

        if (result.pageCount === 0) {
          finishExport({
            tone: 'error',
            title: 'No printable vector sheets found',
            detail: 'Unable to serialize SVG stream from the preview stage.',
          });
          return;
        }

        const sizeLabel = formatBytes(result.totalBytes);
        const proFlag = isProTheme ? 'Pro theme' : 'Free theme';
        const pageWord = result.pageCount === 1 ? 'page' : 'pages';

        const shouldUseDevPdfDownload =
          import.meta.env.DEV &&
          (result.mode === 'standalone' ||
            (result.mode === 'iframe' && !hasReceivedHostInit()));

        if (import.meta.env.DEV && shouldUseDevPdfDownload) {
          void (async () => {
            try {
              const { exportDevVectorPdf } = await import('./utils/devPdfExport');
              const pdfResult = await exportDevVectorPdf(result.payload);
              if (!isExportingRef.current || activeExportRef.current?.requestId !== requestId) {
                return;
              }
              finishExport({
                tone: 'success',
                title: 'Vector PDF downloaded',
                detail: `${pdfResult.filename} · ${pdfResult.pageCount} ${pageWord} · ${activePaper.shortLabel} · ${formatBytes(pdfResult.pdfBytes)}`,
              });
            } catch {
              if (!isExportingRef.current || activeExportRef.current?.requestId !== requestId) {
                return;
              }
              finishExport({
                tone: 'error',
                title: 'PDF export failed',
                detail: 'Unable to compile your vector PDF in dev mode. Please try again.',
              });
            }
          })();
          return;
        }

        if (result.mode === 'standalone') {
          const completeStandalone = () => {
            finishExport({
              tone: 'success',
              title: 'Vector SVG stream generated',
              detail: `${result.pageCount} ${pageWord} · ${activePaper.shortLabel} · ${proFlag} · ${sizeLabel}`,
            });
          };

          const handleAfterPrint = () => {
            completeStandalone();
          };
          window.addEventListener('afterprint', handleAfterPrint, { once: true });
          afterPrintCleanupRef.current = () => {
            window.removeEventListener('afterprint', handleAfterPrint);
          };

          if (typeof window.print === 'function') {
            window.print();
          }

          exportTimerRef.current = window.setTimeout(() => {
            completeStandalone();
          }, 500);
          return;
        }

        const bridgeTitle =
          result.mode === 'iframe'
            ? 'Sent to PrintReady host'
            : result.mode === 'android'
              ? 'Sent to Android print bridge'
              : 'Sent to iOS print bridge';

        exportTimerRef.current = window.setTimeout(() => {
          finishExport({
            tone: 'info',
            title: bridgeTitle,
            detail: `${result.pageCount} ${pageWord} · ${activePaper.shortLabel} · ${sizeLabel}`,
          });
        }, EXPORT_FALLBACK_TIMEOUT_MS);
      });
    });
  };

  const headerActions = (
    <>
      <span className="text-xs font-medium text-slate-500 sm:hidden">Paper Size</span>

      <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
        {showDevTierToggle ? (
          <div
            role="group"
            aria-label="Simulate host tier"
            className="inline-flex items-center gap-0.5 p-1 bg-slate-200/70 sm:bg-slate-100 border border-slate-200/90 sm:border-slate-200/80 rounded-xl shrink-0"
          >
            {(['free', 'pro'] as const).map((tierValue) => {
              const active = effectiveTier === tierValue;
              return (
                <button
                  key={tierValue}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setDevTierOverride(tierValue)}
                  className={`min-h-[28px] sm:min-h-[30px] px-2.5 py-1 rounded-lg text-xs font-medium capitalize transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-slate-900 ${
                    active
                      ? 'bg-white text-slate-900 shadow-[0_1px_2px_rgba(15,23,42,0.08)]'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {tierValue}
                </button>
              );
            })}
          </div>
        ) : null}

        {/* Paper Size Selector (top bar across desktop & mobile) */}
        <div
          role="group"
          aria-label="Paper size"
          className="inline-flex items-center gap-0.5 p-1 bg-slate-200/70 sm:bg-slate-100 border border-slate-200/90 sm:border-slate-200/80 rounded-xl shrink-0"
        >
          {(['letter', 'a4'] as PaperSize[]).map((sizeKey) => {
            const cfg = PAPER_CONFIGS[sizeKey];
            const isSelected = paperSize === sizeKey;
            return (
              <button
                key={sizeKey}
                type="button"
                aria-pressed={isSelected}
                onClick={() => updateFormField('paperSize', sizeKey)}
                className={`min-h-[28px] sm:min-h-[30px] px-2.5 sm:px-3 py-1 rounded-lg text-xs font-medium whitespace-nowrap transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-slate-900 ${
                  isSelected
                    ? 'bg-white text-slate-900 shadow-[0_1px_2px_rgba(15,23,42,0.08)]'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {cfg.shortLabel}
              </button>
            );
          })}
        </div>
      </div>
    </>
  );

  const primaryAction = (
    <button
      type="button"
      onClick={handleExport}
      disabled={isExporting}
      aria-busy={isExporting}
      className="w-full lg:w-auto lg:min-w-[204px] min-h-[42px] lg:min-h-[40px] px-4 py-2 rounded-xl bg-slate-900 text-white text-sm font-semibold hover:bg-slate-800 active:bg-slate-950 disabled:bg-slate-900/75 disabled:text-white/90 disabled:hover:bg-slate-900/75 disabled:cursor-not-allowed shadow-xs transition-colors inline-flex items-center justify-center gap-2 whitespace-nowrap touch-manipulation cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900"
    >
      {isExporting ? (
        <Loader2 className="w-4 h-4 text-slate-200 shrink-0 animate-spin" aria-hidden="true" />
      ) : showProLock ? (
        <Lock className="w-4 h-4 text-slate-300 shrink-0" aria-hidden="true" />
      ) : (
        <Download className="w-4 h-4 text-slate-200 shrink-0" aria-hidden="true" />
      )}
      <span className="truncate">
        {isExporting ? 'Generating PDF...' : 'Download Vector PDF'}
      </span>
    </button>
  );

  const controls = (
    <>
      {/* 1. Worksheet Header */}
      <section aria-labelledby="section-header" className="space-y-3.5">
        <div className="flex items-center justify-between gap-2">
          <h2 id="section-header" className="text-xs font-semibold text-slate-900">
            1. Worksheet Header
          </h2>
          <button
            type="button"
            onClick={handleReset}
            className="text-xs font-medium text-slate-400 hover:text-slate-900 transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-slate-900 rounded px-1 py-0.5"
          >
            Reset
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <label htmlFor="sheet-title" className="text-xs font-medium text-slate-700">
                Title
              </label>
              <span className="text-[11px] text-slate-400 font-mono font-tabular">
                {title.length}/40
              </span>
            </div>
            <input
              id="sheet-title"
              type="text"
              value={title}
              maxLength={40}
              onChange={(e) => updateFormField('title', e.target.value)}
              placeholder="FOOD"
              className="w-full min-h-[40px] px-3 py-2 text-base lg:text-sm text-slate-900 bg-slate-50/70 border border-slate-300 rounded-xl placeholder:text-slate-400 hover:border-slate-400 focus:bg-white focus:border-slate-900 focus:ring-2 focus:ring-slate-900/10 focus:outline-none transition-colors"
            />
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <label htmlFor="sheet-subtitle" className="text-xs font-medium text-slate-700">
                Subtitle
              </label>
              <span className="text-[11px] text-slate-400 font-mono font-tabular">
                {subtitle.length}/50
              </span>
            </div>
            <input
              id="sheet-subtitle"
              type="text"
              value={subtitle}
              maxLength={50}
              onChange={(e) => updateFormField('subtitle', e.target.value)}
              placeholder="WORD SEARCH"
              className="w-full min-h-[40px] px-3 py-2 text-base lg:text-sm text-slate-900 bg-slate-50/70 border border-slate-300 rounded-xl placeholder:text-slate-400 hover:border-slate-400 focus:bg-white focus:border-slate-900 focus:ring-2 focus:ring-slate-900/10 focus:outline-none transition-colors"
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <label htmlFor="sheet-instructions" className="text-xs font-medium text-slate-700">
              Instructions
            </label>
            <span className="text-[11px] text-slate-400 font-mono font-tabular">
              {instructions.length}/120
            </span>
          </div>
          <input
            id="sheet-instructions"
            type="text"
            value={instructions}
            maxLength={120}
            onChange={(e) => updateFormField('instructions', e.target.value)}
            placeholder="Find the words listed below and circle or highlight each one."
            className="w-full min-h-[40px] px-3 py-2 text-base lg:text-sm text-slate-900 bg-slate-50/70 border border-slate-300 rounded-xl placeholder:text-slate-400 hover:border-slate-400 focus:bg-white focus:border-slate-900 focus:ring-2 focus:ring-slate-900/10 focus:outline-none transition-colors"
          />
        </div>

        <label className="flex items-center justify-between gap-3 pt-1 cursor-pointer select-none">
          <span className="text-xs font-medium text-slate-700">
            Show student Name &amp; Date line
          </span>
          <button
            type="button"
            role="switch"
            aria-checked={showStudentHeader}
            onClick={() => updateFormField('showStudentHeader', !showStudentHeader)}
            className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full border-2 border-transparent transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900 ${
              showStudentHeader ? 'bg-slate-900' : 'bg-slate-200'
            }`}
          >
            <span
              className={`pointer-events-none inline-block h-4 w-4 rounded-full bg-white shadow-xs transition-transform ${
                showStudentHeader ? 'translate-x-5' : 'translate-x-0.5'
              }`}
            />
          </button>
        </label>
      </section>

      <div className="border-t border-slate-100" />

      {/* 2. Food Word Bank */}
      <section aria-labelledby="section-words" className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h2 id="section-words" className="text-xs font-semibold text-slate-900">
            2. Food Word Bank
          </h2>
          <span className="text-[11px] text-slate-500 font-tabular whitespace-nowrap">
            {puzzle.placedWords.length} of {parsedEntries.length} placed
          </span>
        </div>

        {/* Food Category Presets */}
        <div
          role="group"
          aria-label="Food vocabulary presets"
          className="grid grid-cols-2 gap-1.5"
        >
          {FOOD_PRESETS.map((preset) => {
            const isActive = presetId === preset.id;
            return (
              <button
                key={preset.id}
                type="button"
                aria-pressed={isActive}
                onClick={() => handleSelectPreset(preset.id)}
                className={`min-h-[36px] px-2.5 py-1.5 rounded-xl border text-xs font-medium transition-colors truncate cursor-pointer focus-visible:outline-2 focus-visible:outline-slate-900 ${
                  isActive
                    ? 'bg-slate-900 text-white border-slate-900'
                    : 'bg-slate-50/70 text-slate-700 border-slate-200 hover:border-slate-300 hover:bg-slate-100/70'
                }`}
              >
                {preset.label}
              </button>
            );
          })}
        </div>

        {/* Editable Custom Word List */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <label htmlFor="word-list" className="text-xs font-medium text-slate-700">
              Words (one per line or comma-separated)
            </label>
            <span className="text-[11px] text-slate-400 font-mono font-tabular">
              {parsedEntries.length}/{MAX_WORD_COUNT}
            </span>
          </div>
          <textarea
            id="word-list"
            rows={5}
            value={wordsText}
            maxLength={320}
            onChange={(e) => handleWordsChange(e.target.value)}
            placeholder={'SALAD\nPIZZA\nSOUP\nSPAGHETTI'}
            className="w-full px-3 py-2 text-base lg:text-sm font-mono uppercase tracking-wide text-slate-900 bg-slate-50/70 border border-slate-300 rounded-xl placeholder:text-slate-400 hover:border-slate-400 focus:bg-white focus:border-slate-900 focus:ring-2 focus:ring-slate-900/10 focus:outline-none transition-colors resize-y leading-relaxed"
          />
          {puzzle.unplacedWords.length > 0 ? (
            <div
              role="status"
              className="flex items-start gap-2 rounded-xl bg-amber-50 border border-amber-200/90 px-3 py-2 text-[11px] text-amber-900 leading-snug"
            >
              <AlertCircle
                className="w-3.5 h-3.5 text-amber-700 shrink-0 mt-0.5"
                aria-hidden="true"
              />
              <p>
                Could not fit{' '}
                <span className="font-semibold">
                  {puzzle.unplacedWords.map((item) => item.display).join(', ')}
                </span>{' '}
                in the {activeGridConfig.shortLabel} grid. Try clicking{' '}
                <span className="font-semibold">Shuffle Grid</span> or choosing a larger grid.
              </p>
            </div>
          ) : (
            <p className="text-[11px] text-slate-500 leading-snug">
              Letters A–Z only · duplicate words and words under 2 letters are skipped.
            </p>
          )}
        </div>
      </section>

      <div className="border-t border-slate-100" />

      {/* 3. Puzzle Settings */}
      <section aria-labelledby="section-puzzle" className="space-y-3.5">
        <div className="flex items-center justify-between gap-2">
          <h2 id="section-puzzle" className="text-xs font-semibold text-slate-900">
            3. Puzzle Settings
          </h2>
          <span className="text-[11px] text-slate-500 font-tabular whitespace-nowrap">
            Layout #{seed}
          </span>
        </div>

        {/* Grid Size */}
        <div className="space-y-1.5">
          <span className="text-xs font-medium text-slate-700 block">Grid Size</span>
          <div
            role="group"
            aria-label="Grid size"
            className="grid grid-cols-4 gap-1 bg-slate-100 p-1 rounded-xl border border-slate-200/80"
          >
            {GRID_SIZE_ORDER.map((sizeId) => {
              const cfg = GRID_SIZE_CONFIGS[sizeId];
              const isSelected = gridSize === sizeId;
              return (
                <button
                  key={sizeId}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => updateFormField('gridSize', sizeId)}
                  className={`min-h-[32px] px-1.5 py-1 rounded-lg text-xs font-medium font-tabular whitespace-nowrap transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-slate-900 ${
                    isSelected
                      ? 'bg-white text-slate-900 shadow-[0_1px_2px_rgba(15,23,42,0.08)]'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {cfg.shortLabel}
                </button>
              );
            })}
          </div>
          <p className="text-[11px] text-slate-500 leading-snug">
            {activeGridConfig.label} · {activeGridConfig.detail}
          </p>
        </div>

        {/* Word Directions */}
        <div className="space-y-1.5">
          <span className="text-xs font-medium text-slate-700 block">Word Directions</span>
          <div
            role="group"
            aria-label="Word directions"
            className="grid grid-cols-3 gap-1 bg-slate-100 p-1 rounded-xl border border-slate-200/80"
          >
            {DIRECTION_OPTIONS.map((option) => {
              const isSelected = directionMode === option.id;
              return (
                <button
                  key={option.id}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => updateFormField('directionMode', option.id)}
                  className={`min-h-[32px] px-2 py-1 rounded-lg text-xs font-medium whitespace-nowrap transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-slate-900 ${
                    isSelected
                      ? 'bg-white text-slate-900 shadow-[0_1px_2px_rgba(15,23,42,0.08)]'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {option.shortLabel}
                </button>
              );
            })}
          </div>
          <p className="text-[11px] text-slate-500 leading-snug">
            {activeDirectionOption.label} · {activeDirectionOption.description}
          </p>
        </div>

        {/* Shuffle Grid Button */}
        <button
          type="button"
          onClick={handleShuffleGrid}
          className="w-full min-h-[40px] px-3.5 py-2 rounded-xl bg-white border border-slate-300 text-slate-900 text-xs font-semibold hover:bg-slate-50 hover:border-slate-400 active:bg-slate-100 transition-colors inline-flex items-center justify-center gap-2 whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-slate-900"
        >
          <Shuffle className="w-3.5 h-3.5 text-slate-600 shrink-0" aria-hidden="true" />
          <span>Shuffle Grid Layout</span>
        </button>

        {/* Optional Answer Key Toggle */}
        <label className="flex items-center justify-between gap-3 pt-1 cursor-pointer select-none">
          <div className="min-w-0">
            <span className="text-xs font-medium text-slate-700 block">
              Include Answer Key (Page 2)
            </span>
            <span className="text-[11px] text-slate-500 block mt-0.5">
              {includeAnswerKey
                ? '2 pages · Student worksheet + highlighted solution key'
                : '1 page · Student worksheet only'}
            </span>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={includeAnswerKey}
            onClick={() => updateFormField('includeAnswerKey', !includeAnswerKey)}
            className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full border-2 border-transparent transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900 ${
              includeAnswerKey ? 'bg-slate-900' : 'bg-slate-200'
            }`}
          >
            <span
              className={`pointer-events-none inline-block h-4 w-4 rounded-full bg-white shadow-xs transition-transform ${
                includeAnswerKey ? 'translate-x-5' : 'translate-x-0.5'
              }`}
            />
          </button>
        </label>
      </section>

      <div className="border-t border-slate-100" />

      {/* 4. Print Themes */}
      <section aria-labelledby="section-theme" className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h2 id="section-theme" className="text-xs font-semibold text-slate-900">
            4. Print Themes
          </h2>
          <span className="text-[11px] text-slate-500 whitespace-nowrap">
            Live preview
          </span>
        </div>

        <div role="radiogroup" aria-label="Print theme" className="space-y-2.5">
          {THEME_OPTIONS.map((option) => {
            const isSelected = themeId === option.id;
            return (
              <button
                key={option.id}
                type="button"
                role="radio"
                aria-checked={isSelected}
                onClick={() => updateFormField('themeId', option.id)}
                className={`w-full p-3 rounded-xl border-2 text-left transition-colors flex items-center gap-3 cursor-pointer focus-visible:outline-2 focus-visible:outline-slate-900 ${
                  isSelected
                    ? 'border-slate-900 bg-slate-50/90 shadow-[0_1px_2px_rgba(15,23,42,0.06)]'
                    : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50/50'
                }`}
              >
                {/* Left Swatch Preview Tile */}
                <div
                  className="w-10 h-10 rounded-lg border border-slate-200 bg-white flex items-center justify-center shrink-0"
                  aria-hidden="true"
                >
                  <div className="flex items-center gap-1">
                    {option.swatchClasses.map((bgClass, idx) => (
                      <span
                        key={idx}
                        className={`w-2 h-5 rounded-xs border border-slate-900/10 block ${bgClass}`}
                      />
                    ))}
                  </div>
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 text-xs">
                    <span className="font-semibold text-slate-900 whitespace-nowrap">
                      {option.name}
                    </span>
                    <span aria-hidden="true" className="text-slate-300">
                      ·
                    </span>
                    <span
                      className={`text-[11px] font-medium whitespace-nowrap ${
                        option.isPro ? 'text-slate-700' : 'text-slate-500'
                      }`}
                    >
                      {option.isPro ? 'Pro' : 'Free'}
                    </span>
                  </div>
                  <p className="mt-0.5 text-[11px] text-slate-500 leading-snug">
                    {option.description}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </section>
    </>
  );

  const proNotice = showProLock ? (
    <div className="bg-amber-50/90 border-b border-amber-200/90 px-4 sm:px-6 py-2 flex items-center gap-2 text-xs text-amber-950">
      <Lock className="w-3.5 h-3.5 text-amber-700 shrink-0" aria-hidden="true" />
      <p className="leading-snug min-w-0">
        <span className="font-semibold">Pro Theme</span>
        <span aria-hidden="true" className="mx-1.5 text-amber-400">
          ·
        </span>
        <span>Free to preview, Pro required to download.</span>
      </p>
    </div>
  ) : undefined;

  const printGuide = (
    <section
      aria-labelledby="print-guide-heading"
      className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 text-xs text-slate-600"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 mb-3 border-b border-slate-100">
        <h2 id="print-guide-heading" className="text-sm font-semibold text-slate-900">
          Print &amp; Paper Guide
        </h2>
        <span className="text-[11px] text-slate-500 font-tabular">
          Recommended · 20–28 lb (75–105 gsm) copy or classroom paper
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 leading-relaxed">
        <div>
          <strong className="text-slate-900 font-semibold block mb-0.5">
            1. Print at 100% / Actual Size
          </strong>
          Select &ldquo;Actual Size&rdquo; in your PDF viewer so square letter cells and 36 pt
          safe margins print without clipping on US Letter or A4 paper.
        </div>
        <div>
          <strong className="text-slate-900 font-semibold block mb-0.5">
            2. Copier &amp; Color Modes
          </strong>
          Use <strong>Ink Saver</strong> for fast black-and-white school photocopies, or choose{' '}
          <strong>Sunny Kitchen</strong> and <strong>Cafe Terracotta</strong> for colorful handouts.
        </div>
        <div>
          <strong className="text-slate-900 font-semibold block mb-0.5">
            3. Pair With Answer Key
          </strong>
          Turn on <strong>Include Answer Key</strong> to export a 2-page PDF with highlighted word
          paths on Page 2 for quick classroom grading.
        </div>
      </div>
    </section>
  );

  return (
    <WorkspaceLayout
      toolTitle="Food Word Search Generator"
      toolSubtitle="Customize food words, grid size, directions, answer key & themes"
      paper={paper}
      pageCount={pageCount}
      controls={controls}
      headerActions={headerActions}
      primaryAction={primaryAction}
      proNotice={proNotice}
      printGuide={printGuide}
      toast={toast}
      onDismissToast={dismissToast}
      renderPreview={(sheetWidthClass) => (
        <WordSearchCanvas
          title={title}
          subtitle={subtitle}
          instructions={instructions}
          puzzle={puzzle}
          includeAnswerKey={includeAnswerKey}
          showStudentHeader={showStudentHeader}
          paper={paper}
          themeId={themeId}
          hostTier={effectiveTier}
          sheetWidthClass={sheetWidthClass}
          onRegisterSvg={handleRegisterSvg}
        />
      )}
    />
  );
}
