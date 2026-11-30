'use client';

import React from 'react';
import { useTranslation } from 'react-i18next';
import { Typography, TypographyVariant } from '@/components/common/typography/typography';
import { formatCurrency } from '@/shared/format/format-currency';
import { formatShortDate } from '@/shared/format/format-short-date';
import { TEXT } from '@/static/texts/i18n';
import type { PublicGroup } from '@/types/groups/group.types';

interface GroupSummaryProps {
  group: PublicGroup;
}

interface SummaryItem {
  label: string;
  value: string;
}

/** Nombre del grupo y, si existen, las tarjetas de presupuesto y fecha del intercambio. */
export const GroupSummary: React.FC<GroupSummaryProps> = ({ group }) => {
  const { t } = useTranslation();

  const items: SummaryItem[] = [];
  if (group.budgetAmount !== null) {
    items.push({ label: t(TEXT.GROUP.BUDGET), value: formatCurrency(group.budgetAmount) });
  }
  if (group.exchangeDate !== null) {
    items.push({
      label: t(TEXT.GROUP.DATE),
      value: formatShortDate(group.exchangeDate, { withYear: true }),
    });
  }

  return (
    <div className="flex flex-col gap-4">
      <Typography variant={TypographyVariant.HEADLINE} as="h1" className="break-words">
        {group.name}
      </Typography>
      {items.length > 0 && (
        <div className="grid grid-cols-2 gap-3">
          {items.map((item) => (
            <div
              key={item.label}
              className="rounded-card border border-ink-100 bg-white p-3 text-center"
            >
              <Typography variant={TypographyVariant.HELPER}>{item.label}</Typography>
              <Typography variant={TypographyVariant.BODY_BOLD}>{item.value}</Typography>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
