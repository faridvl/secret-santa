import { OG_IMAGE_CONTENT_TYPE, OG_IMAGE_SIZE } from '@/components/common/og-card/og-card';
import { renderOgImage } from '@/components/common/og-card/render-og-image';
import { GROUP_NAME_MAX_LENGTH } from '@/shared/constants/group-limits';
import { formatThousands } from '@/shared/format/format-currency';
import { formatShortDate } from '@/shared/format/format-short-date';
import { getT } from '@/shared/i18n/server';
import { loadShareGroup, type ShareGroup } from '@/shared/og/load-share-group';
import { TEXT } from '@/static/texts/i18n';

export const alt = getT()(TEXT.GENERAL.APP_NAME);
export const size = OG_IMAGE_SIZE;
export const contentType = OG_IMAGE_CONTENT_TYPE;

const ELLIPSIS = '…';
const DETAILS_SEPARATOR = ' · ';

function clampName(name: string): string {
  return name.length > GROUP_NAME_MAX_LENGTH
    ? `${name.slice(0, GROUP_NAME_MAX_LENGTH - 1)}${ELLIPSIS}`
    : name;
}

function buildDetails(group: ShareGroup): string | null {
  const t = getT();
  const parts: string[] = [];
  if (group.budgetAmount !== null) {
    parts.push(t(TEXT.OG.BUDGET, { amount: formatThousands(group.budgetAmount) }));
  }
  if (group.exchangeDate !== null) {
    parts.push(t(TEXT.OG.DATE, { date: formatShortDate(group.exchangeDate, { withYear: true }) }));
  }
  return parts.length > 0 ? parts.join(DETAILS_SEPARATOR) : null;
}

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const t = getT();
  const group = await loadShareGroup(slug);

  if (group === null) {
    return renderOgImage({
      eyebrow: null,
      title: t(TEXT.GENERAL.APP_NAME),
      subtitle: t(TEXT.OG.TAGLINE),
      footer: null,
    });
  }

  return renderOgImage({
    eyebrow: t(TEXT.OG.INVITED_TO),
    title: clampName(group.name),
    subtitle: buildDetails(group),
    footer: t(TEXT.GENERAL.APP_NAME),
  });
}
