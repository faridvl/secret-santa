'use client';

import React from 'react';
import { useTranslation } from 'react-i18next';
import { Gift } from 'lucide-react';
import { ChristmasTree } from '@/components/common/christmas/christmas-tree';
import { EmptyHint } from '@/components/common/christmas/empty-hint';
import { GiftBox, GiftBoxTone } from '@/components/common/christmas/gift-box';
import { Ornament } from '@/components/common/christmas/ornament';
import { SectionHeading } from '@/components/common/christmas/section-heading';
import { Card } from '@/components/common/card/card';
import { Typography, TypographyVariant } from '@/components/common/typography/typography';
import { useConfettiBurst } from '@/components/containers/group/my-result/use-confetti-burst';
import { GroupSummary } from '@/components/containers/group/group-summary/group-summary';
import { WishlistEditor } from '@/components/containers/group/wishlist-editor/wishlist-editor';
import { formatCurrency } from '@/shared/format/format-currency';
import { formatShortDate } from '@/shared/format/format-short-date';
import { TEXT } from '@/static/texts/i18n';
import type { MyParticipant, PublicGroup } from '@/types/groups/group.types';

const DETAILS_SEPARATOR = ' · ';

interface MyResultProps {
  slug: string;
  group: PublicGroup;
  me: MyParticipant;
}

/** Vista de quien ya eligió su nombre: antes del sorteo la espera, después a quién le toca. */
export const MyResult: React.FC<MyResultProps> = ({ slug, group, me }) => {
  const { t } = useTranslation();
  const { receiver } = group;
  useConfettiBurst(group.isDrawn && Boolean(receiver));

  if (!group.isDrawn || !receiver) {
    return (
      <>
        <GroupSummary group={group} />
        <Card>
          <EmptyHint illustration={<ChristmasTree />}>
            <Typography variant={TypographyVariant.BODY}>
              {t(TEXT.GROUP.ME.NOT_DRAWN, { name: me.name })}
            </Typography>
          </EmptyHint>
        </Card>
        <WishlistEditor slug={slug} initialWishlist={me.wishlist} />
      </>
    );
  }

  const details = [
    group.budgetAmount === null ? null : formatCurrency(group.budgetAmount),
    group.exchangeDate === null ? null : formatShortDate(group.exchangeDate, { withYear: true }),
  ]
    .filter((part): part is string => part !== null)
    .join(DETAILS_SEPARATOR);

  return (
    <>
      <Typography variant={TypographyVariant.HEADLINE} className="break-words">
        {group.name}
      </Typography>
      <section className="relative flex flex-col items-center gap-2 overflow-hidden rounded-card bg-brand p-6 text-center text-white motion-safe:animate-pop-in">
        <Ornament fillClassName="fill-gold" className="absolute left-4 top-0" />
        <Ornament fillClassName="fill-pine-400" className="absolute right-4 top-0 h-10" />
        <GiftBox tone={GiftBoxTone.ON_BRAND} className="h-24 w-24" />
        <Typography variant={TypographyVariant.EYEBROW} as="p" className="text-white">
          {t(TEXT.GROUP.ME.RESULT_EYEBROW)}
        </Typography>
        <p className="break-words text-3xl font-bold">{receiver.name}</p>
        {details && <p className="text-sm text-white">{details}</p>}
      </section>

      <Card className="flex flex-col gap-2">
        <SectionHeading icon={<Gift className="h-5 w-5 shrink-0" aria-hidden />}>
          {t(TEXT.GROUP.ME.RECEIVER_WISHLIST_TITLE, { name: receiver.name })}
        </SectionHeading>
        {receiver.wishlist ? (
          <Typography variant={TypographyVariant.BODY} className="whitespace-pre-wrap break-words">
            {receiver.wishlist}
          </Typography>
        ) : (
          <EmptyHint illustration={<GiftBox className="h-12 w-12" />}>
            <Typography variant={TypographyVariant.HELPER}>
              {t(TEXT.GROUP.ME.RECEIVER_WISHLIST_EMPTY, { name: receiver.name })}
            </Typography>
          </EmptyHint>
        )}
      </Card>

      <WishlistEditor slug={slug} initialWishlist={me.wishlist} />
    </>
  );
};
