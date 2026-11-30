import React from 'react';

interface EmptyHintProps {
  /** Ilustración pequeña decorativa (ya viene con aria-hidden). */
  illustration: React.ReactNode;
  children: React.ReactNode;
}

/** Estado vacío: una ilustración pequeña al lado del texto. */
export const EmptyHint: React.FC<EmptyHintProps> = ({ illustration, children }) => (
  <div className="flex items-center gap-3">
    {illustration}
    <div className="flex min-w-0 flex-1 flex-col gap-1">{children}</div>
  </div>
);
