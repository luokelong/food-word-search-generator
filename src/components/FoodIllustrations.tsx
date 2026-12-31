import React from 'react';
import type { ThemeId } from '../types/print';

interface IllustrationPalette {
  plateMain: string;
  plateRim: string;
  plateShadow: string;
  pastaCrust: string;
  pastaCheese: string;
  pastaSauce: string;
  pastaEdge: string;
  herbLight: string;
  herbDark: string;
  noriMain: string;
  noriDark: string;
  riceMain: string;
  riceDot: string;
  salmon: string;
  avocado: string;
  egg: string;
  chopstickMain: string;
  chopstickShade: string;
  pizzaCrust: string;
  pizzaCrustEdge: string;
  pizzaCheese: string;
  pizzaSauce: string;
  pepperoni: string;
  olive: string;
  basil: string;
}

const SUNNY_PALETTE: IllustrationPalette = {
  plateMain: '#EEF2F8',
  plateRim: '#D5DCE8',
  plateShadow: '#B8C2D4',
  pastaCrust: '#E69A28',
  pastaCheese: '#F6C647',
  pastaSauce: '#B83924',
  pastaEdge: '#922A19',
  herbLight: '#58B347',
  herbDark: '#3A8731',
  noriMain: '#1E3C2F',
  noriDark: '#142920',
  riceMain: '#F8F9FA',
  riceDot: '#DCE2E8',
  salmon: '#EF7D6B',
  avocado: '#77B848',
  egg: '#F8DC64',
  chopstickMain: '#C9965E',
  chopstickShade: '#A97742',
  pizzaCrust: '#D98E38',
  pizzaCrustEdge: '#B86E22',
  pizzaCheese: '#F9C94A',
  pizzaSauce: '#D6452E',
  pepperoni: '#C43729',
  olive: '#33302E',
  basil: '#4A9341',
};

const TERRACOTTA_PALETTE: IllustrationPalette = {
  plateMain: '#F4EDE4',
  plateRim: '#DFD2C3',
  plateShadow: '#C7B6A4',
  pastaCrust: '#D47E3E',
  pastaCheese: '#EAB865',
  pastaSauce: '#A6412A',
  pastaEdge: '#7F2E1D',
  herbLight: '#6B8E55',
  herbDark: '#4D6B3C',
  noriMain: '#2E4035',
  noriDark: '#202E26',
  riceMain: '#FAF6F0',
  riceDot: '#E3D9CD',
  salmon: '#D9725B',
  avocado: '#7D9B5A',
  egg: '#E9CA6C',
  chopstickMain: '#B57F4E',
  chopstickShade: '#8E5E35',
  pizzaCrust: '#C97B3A',
  pizzaCrustEdge: '#A35C24',
  pizzaCheese: '#ECC064',
  pizzaSauce: '#B94832',
  pepperoni: '#A83B28',
  olive: '#3D312C',
  basil: '#5B7A4A',
};

const CLASSIC_PALETTE: IllustrationPalette = {
  plateMain: '#EDF2F9',
  plateRim: '#C5D3E6',
  plateShadow: '#9DB2CE',
  pastaCrust: '#D9942E',
  pastaCheese: '#F0C351',
  pastaSauce: '#B53D32',
  pastaEdge: '#8A2B22',
  herbLight: '#56935E',
  herbDark: '#386B40',
  noriMain: '#1B3648',
  noriDark: '#122634',
  riceMain: '#F8FAFC',
  riceDot: '#CBD5E1',
  salmon: '#DF6E5C',
  avocado: '#689C56',
  egg: '#F1CC5A',
  chopstickMain: '#B98C53',
  chopstickShade: '#916A3A',
  pizzaCrust: '#CF8A38',
  pizzaCrustEdge: '#A46622',
  pizzaCheese: '#F0C351',
  pizzaSauce: '#B83D32',
  pepperoni: '#B0362D',
  olive: '#1E293B',
  basil: '#4A8252',
};

function getIllustrationPalette(themeId: ThemeId): IllustrationPalette {
  if (themeId === 'cafe-terracotta') return TERRACOTTA_PALETTE;
  if (themeId === 'classic-classroom') return CLASSIC_PALETTE;
  return SUNNY_PALETTE;
}

/**
 * Pure-vector flat-fill lasagna slice on a plate (top-left corner artwork).
 * Designed within a 150x120 local coordinate system; uses only flat fills & crisp strokes.
 */
export function LasagnaIllustration({
  x,
  y,
  scale = 1,
  themeId,
}: {
  x: number;
  y: number;
  scale?: number;
  themeId: ThemeId;
}) {
  const p = getIllustrationPalette(themeId);

  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      {/* Ceramic Plate */}
      <ellipse cx={64} cy={76} rx={72} ry={34} fill={p.plateShadow} />
      <ellipse cx={64} cy={73} rx={70} ry={32} fill={p.plateMain} stroke={p.plateRim} strokeWidth={1.5} />
      <ellipse cx={64} cy={72} rx={52} ry={22} fill="none" stroke={p.plateRim} strokeWidth={1} />

      {/* Bottom Lasagna Layer */}
      <path
        d="M 10 66 Q 58 84 116 64 L 122 54 Q 62 72 14 55 Z"
        fill={p.pastaSauce}
      />
      <path
        d="M 8 56 Q 60 72 120 52 L 116 47 Q 58 65 12 50 Z"
        fill={p.pastaCheese}
      />

      {/* Middle Lasagna Layer */}
      <path
        d="M 12 49 Q 60 65 117 46 L 121 37 Q 62 54 15 39 Z"
        fill={p.pastaSauce}
      />
      <path
        d="M 10 40 Q 60 55 120 35 L 114 30 Q 58 48 14 34 Z"
        fill={p.pastaCheese}
      />

      {/* Upper Sauce Edge */}
      <path
        d="M 14 33 Q 58 47 115 29 L 118 22 Q 60 39 17 26 Z"
        fill={p.pastaEdge}
      />

      {/* Baked Golden Cheese Top */}
      <polygon
        points="14,26 42,8 118,22 72,39"
        fill={p.pastaCrust}
      />
      <polygon
        points="20,25 44,12 108,22 70,35"
        fill={p.pastaCheese}
      />
      {/* Toasted cheese spots */}
      <ellipse cx={54} cy={20} rx={11} ry={3.5} fill={p.pastaCrust} />
      <ellipse cx={82} cy={24} rx={9} ry={3} fill={p.pastaCrust} />
      <ellipse cx={42} cy={27} rx={8} ry={2.5} fill={p.pastaCrust} />

      {/* Fresh Basil Leaves */}
      <path
        d="M 28 24 C 14 14, 16 2, 32 8 C 36 12, 34 20, 28 24 Z"
        fill={p.herbLight}
        stroke={p.herbDark}
        strokeWidth={1}
      />
      <path
        d="M 30 23 C 34 10, 48 6, 50 18 C 46 25, 36 26, 30 23 Z"
        fill={p.herbLight}
        stroke={p.herbDark}
        strokeWidth={1}
      />
      <path
        d="M 28 25 C 18 28, 12 36, 22 40 C 30 40, 32 32, 28 25 Z"
        fill={p.herbDark}
      />
      <line x1={27} y1={22} x2={25} y2={11} stroke={p.herbDark} strokeWidth={1} />
      <line x1={32} y1={21} x2={44} y2={15} stroke={p.herbDark} strokeWidth={1} />
    </g>
  );
}

/**
 * Pure-vector flat-fill sushi maki roll with wooden chopsticks (top-right corner artwork).
 * Designed within a 140x130 local coordinate system.
 */
export function SushiIllustration({
  x,
  y,
  scale = 1,
  themeId,
}: {
  x: number;
  y: number;
  scale?: number;
  themeId: ThemeId;
}) {
  const p = getIllustrationPalette(themeId);

  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      {/* Back Chopstick (passes behind sushi) */}
      <polygon
        points="4,84 134,6 138,11 8,87"
        fill={p.chopstickShade}
      />
      <polygon
        points="4,84 134,6 136,8 6,85"
        fill={p.chopstickMain}
      />

      {/* Nori Cylinder Body */}
      <path
        d="M 16 54 L 26 98 C 32 114, 82 112, 92 94 L 98 48 Z"
        fill={p.noriMain}
      />
      {/* Subtle Nori Side Shadow */}
      <path
        d="M 68 58 L 62 108 C 78 106, 88 100, 92 94 L 98 48 Z"
        fill={p.noriDark}
      />

      {/* Top Nori Rim */}
      <ellipse cx={57} cy={50} rx={41} ry={20} fill={p.noriDark} />

      {/* Sushi Rice Top */}
      <ellipse cx={57} cy={50} rx={36.5} ry={17} fill={p.riceMain} />
      {/* Subtle Rice Grain Dots */}
      <circle cx={34} cy={49} r={1.8} fill={p.riceDot} />
      <circle cx={40} cy={42} r={1.5} fill={p.riceDot} />
      <circle cx={75} cy={44} r={1.7} fill={p.riceDot} />
      <circle cx={81} cy={52} r={1.6} fill={p.riceDot} />
      <circle cx={48} cy={60} r={1.7} fill={p.riceDot} />
      <circle cx={68} cy={59} r={1.6} fill={p.riceDot} />
      <circle cx={31} cy={55} r={1.4} fill={p.riceDot} />
      <circle cx={58} cy={38} r={1.5} fill={p.riceDot} />

      {/* Maki Center Filling: Salmon, Avocado, Tamago Egg */}
      <path
        d="M 57 50 L 42 56 A 17 9 0 0 1 56 41 Z"
        fill={p.salmon}
      />
      <path
        d="M 57 50 L 56 41 A 17 9 0 0 1 73 48 Z"
        fill={p.egg}
      />
      <path
        d="M 57 50 L 73 48 A 17 9 0 0 1 42 56 Z"
        fill={p.avocado}
      />

      {/* Front Chopstick (rests across front of sushi) */}
      <polygon
        points="42,118 136,24 140,29 46,121"
        fill={p.chopstickShade}
      />
      <polygon
        points="42,118 136,24 138,26 44,119"
        fill={p.chopstickMain}
      />
    </g>
  );
}

/**
 * Pure-vector flat-fill pepperoni pizza with lifted slice (bottom-right corner artwork).
 * Designed within a 130x130 local coordinate system.
 */
export function PizzaIllustration({
  x,
  y,
  scale = 1,
  themeId,
}: {
  x: number;
  y: number;
  scale?: number;
  themeId: ThemeId;
}) {
  const p = getIllustrationPalette(themeId);

  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      {/* Main Partial Pizza Pie (missing top-left slice) */}
      <path
        d="M 88 88 L 40 28 A 74 74 0 1 0 120 40 Z"
        fill={p.pizzaCrust}
        stroke={p.pizzaCrustEdge}
        strokeWidth={1.5}
      />
      <path
        d="M 88 88 L 47 37 A 62 62 0 1 0 112 48 Z"
        fill={p.pizzaCheese}
      />

      {/* Slice Divider Lines */}
      <line x1={88} y1={88} x2={22} y2={88} stroke={p.pizzaCrustEdge} strokeWidth={1.2} />
      <line x1={88} y1={88} x2={46} y2={132} stroke={p.pizzaCrustEdge} strokeWidth={1.2} />
      <line x1={88} y1={88} x2={88} y2={146} stroke={p.pizzaCrustEdge} strokeWidth={1.2} />

      {/* Pepperoni & Toppings on Main Pie */}
      <circle cx={48} cy={70} r={8.5} fill={p.pepperoni} />
      <circle cx={66} cy={104} r={8.5} fill={p.pepperoni} />
      <circle cx={42} cy={108} r={7.5} fill={p.pepperoni} />
      <circle cx={96} cy={118} r={8.5} fill={p.pepperoni} />

      {/* Olive Rings */}
      <circle cx={58} cy={55} r={4.2} fill="none" stroke={p.olive} strokeWidth={2.2} />
      <circle cx={34} cy={84} r={4} fill="none" stroke={p.olive} strokeWidth={2.2} />
      <circle cx={75} cy={122} r={4.2} fill="none" stroke={p.olive} strokeWidth={2.2} />

      {/* Basil Leaves */}
      <ellipse cx={64} cy={74} rx={5.5} ry={3} fill={p.basil} />
      <ellipse cx={54} cy={96} rx={5} ry={2.8} fill={p.basil} />
      <ellipse cx={82} cy={106} rx={5} ry={2.8} fill={p.basil} />

      {/* Pulled-Out Top Slice */}
      <g transform="translate(-8 -12)">
        <path
          d="M 94 78 L 44 20 A 70 70 0 0 1 118 22 Z"
          fill={p.pizzaCrust}
          stroke={p.pizzaCrustEdge}
          strokeWidth={1.5}
        />
        <path
          d="M 94 78 L 52 29 A 58 58 0 0 1 112 31 Z"
          fill={p.pizzaCheese}
        />
        <circle cx={76} cy={42} r={7.5} fill={p.pepperoni} />
        <circle cx={96} cy={44} r={7} fill={p.pepperoni} />
        <circle cx={88} cy={59} r={3.8} fill="none" stroke={p.olive} strokeWidth={2} />
        <ellipse cx={84} cy={32} rx={4.8} ry={2.5} fill={p.basil} />
      </g>
    </g>
  );
}

/**
 * Minimalist monochrome / academic culinary line emblem for Ink Saver and Classic Classroom themes.
 * Uses only crisp strokes and zero heavy ink fills.
 */
export function MinimalCulinaryEmblem({
  x,
  y,
  stroke,
  accent,
  variant,
}: {
  x: number;
  y: number;
  stroke: string;
  accent: string;
  variant: 'utensils' | 'apple';
}) {
  if (variant === 'utensils') {
    return (
      <g transform={`translate(${x} ${y})`} fill="none" stroke={stroke} strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round">
        {/* Fork */}
        <line x1={10} y1={6} x2={10} y2={16} />
        <line x1={14} y1={6} x2={14} y2={16} />
        <line x1={18} y1={6} x2={18} y2={16} />
        <path d="M 10 16 C 10 21, 18 21, 18 16" />
        <line x1={14} y1={20} x2={14} y2={38} />
        {/* Knife */}
        <path d="M 28 6 C 33 10, 33 20, 28 24 L 28 38" />
        <line x1={28} y1={6} x2={28} y2={24} />
        {/* Accent Dot */}
        <circle cx={21} cy={38} r={1.8} fill={accent} stroke="none" />
      </g>
    );
  }

  return (
    <g transform={`translate(${x} ${y})`} fill="none" stroke={stroke} strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round">
      {/* Minimalist Apple Line Icon */}
      <path d="M 22 15 C 14 13, 8 20, 10 29 C 12 36, 17 39, 22 37 C 27 39, 32 36, 34 29 C 36 20, 30 13, 22 15 Z" />
      <path d="M 22 15 C 22 10, 24 7, 27 6" />
      <path d="M 22 12 C 18 9, 15 10, 15 13 C 17 14, 20 14, 22 12 Z" stroke={accent} />
    </g>
  );
}
