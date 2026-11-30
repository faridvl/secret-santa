import { OG_COLORS } from '@/shared/design/og-palette';

export const OG_IMAGE_SIZE = { width: 1200, height: 630 } as const;
export const OG_IMAGE_CONTENT_TYPE = 'image/png';

const FRAME_PADDING = 72;
const TOP_BAND_HEIGHT = 20;
const GIFT_SIZE = 380;
const TEXT_GAP = 20;
const TITLE_MAX_LINES = 3;
const TITLE_LINE_HEIGHT = 1.1;
const EYEBROW_FONT_SIZE = 40;
const SUBTITLE_FONT_SIZE = 38;
const FOOTER_FONT_SIZE = 32;
/** Cuántos caracteres caben en cada tamaño de título antes de pasar al siguiente más chico. */
const TITLE_SIZES = [
  { maxLength: 22, fontSize: 112 },
  { maxLength: 44, fontSize: 84 },
  { maxLength: Infinity, fontSize: 64 },
] as const;

export interface OgCardProps {
  eyebrow: string | null;
  title: string;
  subtitle: string | null;
  footer: string | null;
}

function pickTitleSize(title: string): number {
  return TITLE_SIZES.find((size) => title.length <= size.maxLength)!.fontSize;
}

/** Regalo dibujado con formas: Satori no pinta emojis sin una fuente de emoji. */
function Gift() {
  return (
    <svg width={GIFT_SIZE} height={GIFT_SIZE} viewBox="0 0 200 200">
      <path d="M100 70 C80 20 30 30 45 58 C55 72 85 70 100 70 Z" fill={OG_COLORS.pine} />
      <path d="M100 70 C120 20 170 30 155 58 C145 72 115 70 100 70 Z" fill={OG_COLORS.pine700} />
      <rect x="24" y="66" width="152" height="36" rx="6" fill={OG_COLORS.brand700} />
      <rect x="34" y="102" width="132" height="84" rx="6" fill={OG_COLORS.brand} />
      <rect x="86" y="66" width="28" height="120" fill={OG_COLORS.cream50} />
      <circle cx="100" cy="68" r="14" fill={OG_COLORS.pine} />
    </svg>
  );
}

export function OgCard({ eyebrow, title, subtitle, footer }: OgCardProps) {
  return (
    <div
      style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        background: OG_COLORS.cream,
      }}
    >
      <div style={{ display: 'flex', height: TOP_BAND_HEIGHT, background: OG_COLORS.brand }} />
      <div
        style={{
          flex: 1,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: FRAME_PADDING,
          gap: FRAME_PADDING / 2,
        }}
      >
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            flex: 1,
            minWidth: 0,
            gap: TEXT_GAP,
          }}
        >
          {eyebrow !== null && (
            <div
              style={{
                display: 'flex',
                fontSize: EYEBROW_FONT_SIZE,
                color: OG_COLORS.pine,
                fontWeight: 700,
              }}
            >
              {eyebrow}
            </div>
          )}
          <div
            style={{
              display: 'flex',
              fontSize: pickTitleSize(title),
              lineHeight: TITLE_LINE_HEIGHT,
              fontWeight: 800,
              color: OG_COLORS.ink900,
              lineClamp: TITLE_MAX_LINES,
              wordBreak: 'break-word',
            }}
          >
            {title}
          </div>
          {subtitle !== null && (
            <div style={{ display: 'flex', fontSize: SUBTITLE_FONT_SIZE, color: OG_COLORS.ink500 }}>
              {subtitle}
            </div>
          )}
          {footer !== null && (
            <div
              style={{
                display: 'flex',
                marginTop: TEXT_GAP,
                fontSize: FOOTER_FONT_SIZE,
                fontWeight: 700,
                color: OG_COLORS.brand,
              }}
            >
              {footer}
            </div>
          )}
        </div>
        <div style={{ display: 'flex', flexShrink: 0 }}>
          <Gift />
        </div>
      </div>
    </div>
  );
}
