import React from 'react';
import type { HostTier, PaperConfig, ThemeId, ThemeOption } from '../types/print';
import type { PlacedWord, WordSearchResult } from '../utils/wordSearch';
import {
  LasagnaIllustration,
  MinimalCulinaryEmblem,
  PizzaIllustration,
  SushiIllustration,
} from './FoodIllustrations';

export const THEME_OPTIONS: ThemeOption[] = [
  {
    id: 'ink-saver',
    name: 'Ink Saver',
    description: 'Crisp black & white classroom sheet with low ink usage',
    isPro: false,
    swatchClasses: ['bg-[#FFFFFF]', 'bg-[#111111]', 'bg-[#64748B]'],
  },
  {
    id: 'sunny-kitchen',
    name: 'Sunny Kitchen',
    description: 'Playful yellow frame with illustrated lasagna, sushi & pizza',
    isPro: true,
    swatchClasses: ['bg-[#FAD84E]', 'bg-[#FFFFFF]', 'bg-[#D6452E]'],
  },
  {
    id: 'cafe-terracotta',
    name: 'Cafe Terracotta',
    description: 'Warm linen canvas with terracotta frame & bistro artwork',
    isPro: true,
    swatchClasses: ['bg-[#FAF5EE]', 'bg-[#C65D3B]', 'bg-[#3A261E]'],
  },
  {
    id: 'classic-classroom',
    name: 'Classic Classroom',
    description: 'Navy frame with classic serif type & illustrated food art',
    isPro: true,
    swatchClasses: ['bg-[#1B365D]', 'bg-[#FFFFFF]', 'bg-[#B58D3D]'],
  },
];

interface ThemeVectorStyle {
  pageFill: string;
  cardFill: string | null;
  cardRadius: number;
  cardInset: number;
  frameStroke: string | null;
  frameWidth: number;
  innerFrameStroke: string | null;
  accentColor: string;
  titleFill: string;
  titleStrokeWidth: number;
  subtitleFill: string;
  instructionFill: string;
  gridBgFill: string;
  gridOuterStroke: string;
  gridOuterWidth: number;
  gridCellStroke: string;
  gridCellWidth: number;
  letterFill: string;
  wordBankFill: string;
  bulletFill: string;
  mutedFill: string;
  titleFont: string;
  bodyFont: string;
  gridFont: string;
  metaFont: string;
  showIllustratedFood: boolean;
  showMinimalEmblems: boolean;
  answerHighlights: string[];
}

const THEME_STYLES: Record<ThemeId, ThemeVectorStyle> = {
  'ink-saver': {
    pageFill: '#FFFFFF',
    cardFill: null,
    cardRadius: 0,
    cardInset: 36,
    frameStroke: '#1A1A1A',
    frameWidth: 1,
    innerFrameStroke: null,
    accentColor: '#333333',
    titleFill: '#111111',
    titleStrokeWidth: 0,
    subtitleFill: '#222222',
    instructionFill: '#444444',
    gridBgFill: '#FFFFFF',
    gridOuterStroke: '#111111',
    gridOuterWidth: 2,
    gridCellStroke: '#333333',
    gridCellWidth: 0.75,
    letterFill: '#111111',
    wordBankFill: '#111111',
    bulletFill: '#111111',
    mutedFill: '#555555',
    titleFont: '"Helvetica", Arial, sans-serif',
    bodyFont: '"Helvetica", Arial, sans-serif',
    gridFont: '"Helvetica", Arial, sans-serif',
    metaFont: '"Helvetica", Arial, sans-serif',
    showIllustratedFood: false,
    showMinimalEmblems: true,
    answerHighlights: ['#E2E8F0', '#CBD5E1', '#D6D3D1', '#E5E7EB'],
  },
  'sunny-kitchen': {
    pageFill: '#FAD84E',
    cardFill: '#FFFFFF',
    cardRadius: 24,
    cardInset: 24,
    frameStroke: null,
    frameWidth: 0,
    innerFrameStroke: null,
    accentColor: '#D6452E',
    titleFill: '#111111',
    titleStrokeWidth: 2,
    subtitleFill: '#1A1A1A',
    instructionFill: '#2D2D2D',
    gridBgFill: '#FFFFFF',
    gridOuterStroke: '#111111',
    gridOuterWidth: 2.2,
    gridCellStroke: '#222222',
    gridCellWidth: 0.8,
    letterFill: '#111111',
    wordBankFill: '#181818',
    bulletFill: '#111111',
    mutedFill: '#57534E',
    titleFont: '"Helvetica", Arial, sans-serif',
    bodyFont: '"Helvetica", Arial, sans-serif',
    gridFont: '"Helvetica", Arial, sans-serif',
    metaFont: '"Helvetica", Arial, sans-serif',
    showIllustratedFood: true,
    showMinimalEmblems: false,
    answerHighlights: [
      '#FDE68A',
      '#FED7AA',
      '#BBF7D0',
      '#BAE6FD',
      '#FECDD3',
      '#DDD6FE',
    ],
  },
  'cafe-terracotta': {
    pageFill: '#C65D3B',
    cardFill: '#FAF5EE',
    cardRadius: 18,
    cardInset: 24,
    frameStroke: null,
    frameWidth: 0,
    innerFrameStroke: '#E2CBB8',
    accentColor: '#C65D3B',
    titleFill: '#3A261E',
    titleStrokeWidth: 1.2,
    subtitleFill: '#8F4229',
    instructionFill: '#5B463B',
    gridBgFill: '#FFFFFF',
    gridOuterStroke: '#3A261E',
    gridOuterWidth: 2,
    gridCellStroke: '#9A7D6D',
    gridCellWidth: 0.75,
    letterFill: '#2F1F18',
    wordBankFill: '#3A261E',
    bulletFill: '#C65D3B',
    mutedFill: '#786054',
    titleFont: '"Helvetica", Arial, sans-serif',
    bodyFont: '"Helvetica", Arial, sans-serif',
    gridFont: '"Helvetica", Arial, sans-serif',
    metaFont: '"Helvetica", Arial, sans-serif',
    showIllustratedFood: true,
    showMinimalEmblems: false,
    answerHighlights: [
      '#F7D9C4',
      '#F5E1B9',
      '#D6E3C8',
      '#F2C6B8',
      '#E2D6C8',
      '#DCE7D2',
    ],
  },
  'classic-classroom': {
    pageFill: '#1B365D',
    cardFill: '#FFFFFF',
    cardRadius: 18,
    cardInset: 24,
    frameStroke: null,
    frameWidth: 0,
    innerFrameStroke: '#D4B97A',
    accentColor: '#B58D3D',
    titleFill: '#1B365D',
    titleStrokeWidth: 0.75,
    subtitleFill: '#355078',
    instructionFill: '#475569',
    gridBgFill: '#FFFFFF',
    gridOuterStroke: '#1B365D',
    gridOuterWidth: 2,
    gridCellStroke: '#64748B',
    gridCellWidth: 0.75,
    letterFill: '#0F172A',
    wordBankFill: '#1B365D',
    bulletFill: '#B58D3D',
    mutedFill: '#5B6D87',
    titleFont: '"Times", Georgia, serif',
    bodyFont: '"Times", Georgia, serif',
    gridFont: '"Helvetica", Arial, sans-serif',
    metaFont: '"Times", Georgia, serif',
    showIllustratedFood: true,
    showMinimalEmblems: false,
    answerHighlights: [
      '#DBEAFE',
      '#FEF3C7',
      '#DCFCE7',
      '#E0E7FF',
      '#FCE7F3',
      '#F3E8FF',
    ],
  },
};

function clampText(text: string, maxChars: number): string {
  const cleaned = text.trim();
  if (cleaned.length <= maxChars) {
    return cleaned;
  }
  return `${cleaned.slice(0, maxChars - 1).trimEnd()}…`;
}

function resolveTitleFontSize(text: string, hasCornerArt: boolean): number {
  const len = text.length;
  if (len <= 6) return hasCornerArt ? 46 : 38;
  if (len <= 10) return hasCornerArt ? 38 : 34;
  if (len <= 16) return hasCornerArt ? 28 : 28;
  if (len <= 24) return 22;
  return 18;
}

export interface WordSearchCanvasProps {
  title: string;
  subtitle: string;
  instructions: string;
  puzzle: WordSearchResult;
  includeAnswerKey: boolean;
  showStudentHeader: boolean;
  paper: PaperConfig;
  themeId: ThemeId;
  hostTier?: HostTier;
  sheetWidthClass?: string;
  onRegisterSvg: (pageIndex: number, el: SVGSVGElement | null) => void;
}

export function WordSearchCanvas({
  title,
  subtitle,
  instructions,
  puzzle,
  includeAnswerKey,
  showStudentHeader,
  paper,
  themeId,
  hostTier = 'free',
  sheetWidthClass = 'sheet-fit-letter',
  onRegisterSvg,
}: WordSearchCanvasProps) {
  const style = THEME_STYLES[themeId];
  const activeTheme =
    THEME_OPTIONS.find((option) => option.id === themeId) ?? THEME_OPTIONS[0];
  const showFreeWatermark = hostTier !== 'pro' && !activeTheme.isPro;

  const { widthPt, heightPt, marginPt } = paper;
  const centerX = widthPt / 2;
  const safeLeft = marginPt;
  const safeTop = marginPt;
  const safeW = widthPt - marginPt * 2;
  const safeH = heightPt - marginPt * 2;

  const displayTitle = clampText(title || 'FOOD', 40).toUpperCase();
  const displaySubtitle = clampText(subtitle || 'WORD SEARCH', 50).toUpperCase();
  const displayInstructions = clampText(
    instructions || 'Find the words listed below and circle or highlight each one.',
    92
  );

  const titleFontSize = resolveTitleFontSize(displayTitle, style.showIllustratedFood);

  // Page list: Page 1 is always the Student Worksheet; optional Page 2 is the Answer Key
  const pageConfigs = includeAnswerKey
    ? ([
        { pageNumber: 1, isAnswerKey: false },
        { pageNumber: 2, isAnswerKey: true },
      ] as const)
    : ([{ pageNumber: 1, isAnswerKey: false }] as const);

  const totalPages = pageConfigs.length;
  const aspectClass =
    paper.id === 'a4' ? 'aspect-[595.28/841.89]' : 'aspect-[612/792]';

  // Vertical layout coordinates engineered inside the 36pt safe margin
  const titleY = safeTop + (style.showIllustratedFood ? 64 : 52);
  const subtitleY = titleY + 26;
  const instructionY = subtitleY + 24;
  const footerY = heightPt - marginPt - 10;

  // Word bank geometry (always 3 clean columns)
  const wordCount = puzzle.wordBank.length;
  const bankColCount = wordCount <= 4 ? Math.max(1, wordCount) : 3;
  const bankRows = Math.max(1, Math.ceil(wordCount / bankColCount));
  const bankRowHeight = bankRows > 4 ? 19 : 23;
  const bankHeight = bankRows * bankRowHeight;
  const bankBottomLimit = footerY - 22;
  const bankTopY = bankBottomLimit - bankHeight;

  // Student Name/Date strip sits cleanly right above the grid to never collide with corner artwork
  const studentStripHeight = showStudentHeader ? 28 : 0;
  const gridZoneTop = instructionY + 20 + studentStripHeight;
  const gridZoneBottom = bankTopY - 22;
  const gridZoneH = Math.max(180, gridZoneBottom - gridZoneTop);

  // Horizontal margin for grid (generous breathing room inside card)
  const gridSideMargin = style.showIllustratedFood ? 54 : 56;
  const maxGridW = widthPt - gridSideMargin * 2;
  const cellSize = Math.min(maxGridW / puzzle.cols, gridZoneH / puzzle.rows, 42);
  const gridW = cellSize * puzzle.cols;
  const gridH = cellSize * puzzle.rows;
  const gridX = (widthPt - gridW) / 2;
  const gridY = gridZoneTop + (gridZoneH - gridH) / 2;
  const letterFontSize = Math.max(9.5, Math.min(15.5, cellSize * 0.44));

  // Word bank horizontal columns (shifted subtly left when bottom-right pizza art is shown so 3rd col stays clear)
  const bankLeftX = style.showIllustratedFood ? gridX + 10 : gridX + 14;
  const bankRightLimit = style.showIllustratedFood
    ? widthPt - 142
    : gridX + gridW - 10;
  const bankUsableW = Math.max(240, bankRightLimit - bankLeftX);
  const bankColW = bankUsableW / bankColCount;
  const bankFontSize = bankRows > 4 ? 10.5 : 11.5;

  // Split word bank evenly down columns (column-major order, matching the reference worksheet)
  const bankColumns: Array<Array<{ word: string; placed?: PlacedWord }>> = Array.from(
    { length: bankColCount },
    () => []
  );
  puzzle.wordBank.forEach((word, index) => {
    const colIdx = Math.min(bankColCount - 1, Math.floor(index / bankRows));
    bankColumns[colIdx].push({
      word,
      placed: puzzle.placedWords[index],
    });
  });

  const renderHighlightColor = (word: PlacedWord) =>
    style.answerHighlights[word.colorIndex % style.answerHighlights.length];

  return (
    <>
      {pageConfigs.map(({ pageNumber, isAnswerKey }, pageIndex) => {
        const pageSubtitleText = isAnswerKey
          ? `${displaySubtitle}  ·  ANSWER KEY`
          : displaySubtitle;
        const pageInstructionText = isAnswerKey
          ? `Solution key highlighting all ${puzzle.placedWords.length} hidden words in the ${puzzle.cols} × ${puzzle.rows} grid.`
          : displayInstructions;

        return (
          <div
            key={`${paper.id}-${pageNumber}-${isAnswerKey ? 'key' : 'sheet'}`}
            className={`print-sheet-frame mx-auto shrink-0 overflow-hidden ${aspectClass} ${sheetWidthClass} bg-white shadow-[0_12px_32px_rgba(15,23,42,0.12),0_2px_6px_rgba(15,23,42,0.06)] ring-1 ring-slate-900/8`}
          >
            <svg
              ref={(el) => onRegisterSvg(pageIndex, el)}
              xmlns="http://www.w3.org/2000/svg"
              width={widthPt}
              height={heightPt}
              viewBox={`0 0 ${widthPt} ${heightPt}`}
              preserveAspectRatio="xMidYMid meet"
              className="w-full h-auto block"
              role="img"
              aria-label={`${displayTitle} ${isAnswerKey ? 'Answer Key' : 'Word Search Worksheet'} - Page ${pageNumber} of ${totalPages}`}
            >
              {/* Full-bleed page background */}
              <rect x={0} y={0} width={widthPt} height={heightPt} fill={style.pageFill} />

              {/* Framed rounded inner card for Sunny Kitchen & Cafe Terracotta */}
              {style.cardFill ? (
                <rect
                  x={style.cardInset}
                  y={style.cardInset}
                  width={widthPt - style.cardInset * 2}
                  height={heightPt - style.cardInset * 2}
                  rx={style.cardRadius}
                  ry={style.cardRadius}
                  fill={style.cardFill}
                />
              ) : null}

              {/* Safe margin frame for Ink Saver and Classic Classroom */}
              {style.frameStroke ? (
                <rect
                  x={safeLeft}
                  y={safeTop}
                  width={safeW}
                  height={safeH}
                  fill="none"
                  stroke={style.frameStroke}
                  strokeWidth={style.frameWidth}
                />
              ) : null}

              {/* Subtle secondary inset rule for Classic Classroom / Cafe Terracotta */}
              {style.innerFrameStroke ? (
                <rect
                  x={style.cardFill ? style.cardInset + 7 : safeLeft + 5}
                  y={style.cardFill ? style.cardInset + 7 : safeTop + 5}
                  width={
                    style.cardFill
                      ? widthPt - (style.cardInset + 7) * 2
                      : safeW - 10
                  }
                  height={
                    style.cardFill
                      ? heightPt - (style.cardInset + 7) * 2
                      : safeH - 10
                  }
                  rx={style.cardFill ? Math.max(0, style.cardRadius - 6) : 0}
                  ry={style.cardFill ? Math.max(0, style.cardRadius - 6) : 0}
                  fill="none"
                  stroke={style.innerFrameStroke}
                  strokeWidth={0.85}
                />
              ) : null}

              {/* Corner Food Illustrations (Sunny Kitchen & Cafe Terracotta) */}
              {style.showIllustratedFood ? (
                <g>
                  <LasagnaIllustration
                    x={10}
                    y={26}
                    scale={1.06}
                    themeId={themeId}
                  />
                  <SushiIllustration
                    x={widthPt - 154}
                    y={22}
                    scale={1.04}
                    themeId={themeId}
                  />
                  <PizzaIllustration
                    x={widthPt - 134}
                    y={heightPt - 144}
                    scale={0.98}
                    themeId={themeId}
                  />
                </g>
              ) : null}

              {/* Minimalist Culinary Line Emblems (Ink Saver & Classic Classroom) */}
              {style.showMinimalEmblems ? (
                <g>
                  <MinimalCulinaryEmblem
                    x={safeLeft + 24}
                    y={safeTop + 26}
                    stroke={style.titleFill}
                    accent={style.accentColor}
                    variant="utensils"
                  />
                  <MinimalCulinaryEmblem
                    x={widthPt - safeLeft - 66}
                    y={safeTop + 26}
                    stroke={style.titleFill}
                    accent={style.accentColor}
                    variant="apple"
                  />
                </g>
              ) : null}

              {/* Centered Worksheet Header */}
              <text
                x={centerX}
                y={titleY}
                fill={style.titleFill}
                stroke={style.titleStrokeWidth > 0 ? style.titleFill : 'none'}
                strokeWidth={style.titleStrokeWidth}
                strokeLinejoin="round"
                fontFamily={style.titleFont}
                fontSize={titleFontSize}
                fontWeight={700}
                letterSpacing={displayTitle.length <= 10 ? 2.4 : 1.1}
                textAnchor="middle"
                dominantBaseline="alphabetic"
              >
                {displayTitle}
              </text>

              <text
                x={centerX}
                y={subtitleY}
                fill={isAnswerKey ? style.accentColor : style.subtitleFill}
                fontFamily={style.bodyFont}
                fontSize={14.5}
                fontWeight={isAnswerKey ? 700 : 400}
                letterSpacing={2.2}
                textAnchor="middle"
                dominantBaseline="alphabetic"
              >
                {pageSubtitleText}
              </text>

              {/* Subtle Classic Classroom accent rule under subtitle */}
              {themeId === 'classic-classroom' ? (
                <line
                  x1={centerX - 68}
                  y1={subtitleY + 8}
                  x2={centerX + 68}
                  y2={subtitleY + 8}
                  stroke={style.accentColor}
                  strokeWidth={1}
                />
              ) : null}

              <text
                x={centerX}
                y={instructionY}
                fill={style.instructionFill}
                fontFamily={style.bodyFont}
                fontSize={10.2}
                fontWeight={400}
                textAnchor="middle"
                dominantBaseline="alphabetic"
              >
                {pageInstructionText}
              </text>

              {/* Optional Classroom Student Name & Date Line */}
              {showStudentHeader && !isAnswerKey ? (
                <g>
                  <text
                    x={gridX}
                    y={gridY - 12}
                    fill={style.subtitleFill}
                    fontFamily={style.bodyFont}
                    fontSize={10}
                    fontWeight={700}
                    textAnchor="start"
                    dominantBaseline="alphabetic"
                  >
                    Name:
                  </text>
                  <line
                    x1={gridX + 36}
                    y1={gridY - 11}
                    x2={gridX + gridW * 0.62}
                    y2={gridY - 11}
                    stroke={style.mutedFill}
                    strokeWidth={0.85}
                  />
                  <text
                    x={gridX + gridW * 0.68}
                    y={gridY - 12}
                    fill={style.subtitleFill}
                    fontFamily={style.bodyFont}
                    fontSize={10}
                    fontWeight={700}
                    textAnchor="start"
                    dominantBaseline="alphabetic"
                  >
                    Date:
                  </text>
                  <line
                    x1={gridX + gridW * 0.68 + 31}
                    y1={gridY - 11}
                    x2={gridX + gridW}
                    y2={gridY - 11}
                    stroke={style.mutedFill}
                    strokeWidth={0.85}
                  />
                </g>
              ) : null}

              {/* Puzzle Grid Container */}
              <g>
                {/* Solid White Grid Background */}
                <rect
                  x={gridX}
                  y={gridY}
                  width={gridW}
                  height={gridH}
                  fill={style.gridBgFill}
                />

                {/* Answer Key Flat-Fill Highlight Capsules (drawn behind lines & letters) */}
                {isAnswerKey
                  ? puzzle.placedWords.map((word) => {
                      const x1 = gridX + (word.startCol + 0.5) * cellSize;
                      const y1 = gridY + (word.startRow + 0.5) * cellSize;
                      const x2 = gridX + (word.endCol + 0.5) * cellSize;
                      const y2 = gridY + (word.endRow + 0.5) * cellSize;
                      return (
                        <line
                          key={`ans-${word.letters}`}
                          x1={x1}
                          y1={y1}
                          x2={x2}
                          y2={y2}
                          stroke={renderHighlightColor(word)}
                          strokeWidth={cellSize * 0.68}
                          strokeLinecap="round"
                        />
                      );
                    })
                  : null}

                {/* Interior Vertical Grid Lines */}
                {Array.from({ length: puzzle.cols - 1 }, (_, idx) => {
                  const xPos = gridX + (idx + 1) * cellSize;
                  return (
                    <line
                      key={`v-${idx}`}
                      x1={xPos}
                      y1={gridY}
                      x2={xPos}
                      y2={gridY + gridH}
                      stroke={style.gridCellStroke}
                      strokeWidth={style.gridCellWidth}
                    />
                  );
                })}

                {/* Interior Horizontal Grid Lines */}
                {Array.from({ length: puzzle.rows - 1 }, (_, idx) => {
                  const yPos = gridY + (idx + 1) * cellSize;
                  return (
                    <line
                      key={`h-${idx}`}
                      x1={gridX}
                      y1={yPos}
                      x2={gridX + gridW}
                      y2={yPos}
                      stroke={style.gridCellStroke}
                      strokeWidth={style.gridCellWidth}
                    />
                  );
                })}

                {/* Crisp Outer Grid Border */}
                <rect
                  x={gridX}
                  y={gridY}
                  width={gridW}
                  height={gridH}
                  fill="none"
                  stroke={style.gridOuterStroke}
                  strokeWidth={style.gridOuterWidth}
                />

                {/* Grid Letters */}
                {puzzle.grid.map((row, rIdx) =>
                  row.map((letter, cIdx) => {
                    const cx = gridX + (cIdx + 0.5) * cellSize;
                    const cy = gridY + (rIdx + 0.5) * cellSize + letterFontSize * 0.35;
                    return (
                      <text
                        key={`c-${rIdx}-${cIdx}`}
                        x={cx}
                        y={cy}
                        fill={style.letterFill}
                        fontFamily={style.gridFont}
                        fontSize={letterFontSize}
                        fontWeight={700}
                        textAnchor="middle"
                        dominantBaseline="alphabetic"
                      >
                        {letter}
                      </text>
                    );
                  })
                )}
              </g>

              {/* Bulleted Multi-Column Word Bank */}
              {wordCount > 0 ? (
                <g>
                  {bankColumns.map((colItems, colIdx) =>
                    colItems.map((item, rowIdx) => {
                      const bx = bankLeftX + colIdx * bankColW;
                      const by = bankTopY + rowIdx * bankRowHeight + bankFontSize;
                      const dotFill =
                        isAnswerKey && item.placed
                          ? renderHighlightColor(item.placed)
                          : style.bulletFill;
                      const dotStroke =
                        isAnswerKey && item.placed ? style.gridOuterStroke : 'none';

                      return (
                        <g key={`wb-${colIdx}-${item.word}`}>
                          <circle
                            cx={bx + 3}
                            cy={by - bankFontSize * 0.34}
                            r={isAnswerKey ? 3.5 : 2.1}
                            fill={dotFill}
                            stroke={dotStroke}
                            strokeWidth={isAnswerKey ? 0.7 : 0}
                          />
                          <text
                            x={bx + 13}
                            y={by}
                            fill={style.wordBankFill}
                            fontFamily={style.bodyFont}
                            fontSize={bankFontSize}
                            fontWeight={isAnswerKey ? 700 : 400}
                            letterSpacing={0.5}
                            textAnchor="start"
                            dominantBaseline="alphabetic"
                          >
                            {item.word}
                          </text>
                        </g>
                      );
                    })
                  )}
                </g>
              ) : (
                <text
                  x={centerX}
                  y={bankTopY + 24}
                  fill={style.mutedFill}
                  fontFamily={style.bodyFont}
                  fontSize={10.5}
                  textAnchor="middle"
                  dominantBaseline="alphabetic"
                >
                  Enter food words in the left panel to populate the word bank.
                </text>
              )}

              {/* Footer Metadata & Conditional Free Watermark */}
              <text
                x={safeLeft + 16}
                y={footerY}
                fill={style.mutedFill}
                fontFamily={style.metaFont}
                fontSize={8}
                textAnchor="start"
                dominantBaseline="alphabetic"
              >
                {isAnswerKey
                  ? `Answer Key  ·  ${puzzle.placedWords.length} Words`
                  : `${puzzle.cols} × ${puzzle.rows} Grid  ·  ${puzzle.placedWords.length} Words`}
              </text>

              {showFreeWatermark ? (
                <text
                  x={centerX}
                  y={footerY}
                  fill="#999999"
                  fontFamily={style.bodyFont}
                  fontSize={8}
                  fontWeight={400}
                  letterSpacing={0.4}
                  textAnchor="middle"
                  dominantBaseline="alphabetic"
                >
                  PrintReadyTool.com
                </text>
              ) : null}

              {totalPages > 1 ? (
                <text
                  x={widthPt - safeLeft - 16}
                  y={footerY}
                  fill={style.mutedFill}
                  fontFamily={style.metaFont}
                  fontSize={8}
                  fontWeight={700}
                  textAnchor="end"
                  dominantBaseline="alphabetic"
                >
                  {`Page ${pageNumber} of ${totalPages}`}
                </text>
              ) : null}
            </svg>
          </div>
        );
      })}
    </>
  );
}
