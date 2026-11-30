import React from 'react';
import { BorderToken, RadiusToken, SurfaceToken } from '@/shared/design/tokens';
import { tailwind } from '@/utils/tailwind-utils';

interface CardProps {
  className?: string;
  children: React.ReactNode;
}

/** Contenedor de una sección: fondo de tarjeta con borde suave. */
export const Card: React.FC<CardProps> = ({ className, children }) => (
  <section
    className={tailwind(
      'border p-4',
      SurfaceToken.CARD,
      BorderToken.SUBTLE,
      RadiusToken.CONTAINER,
      className,
    )}
  >
    {children}
  </section>
);
