import React from 'react';
import Link from 'next/link';
import { ButtonVariant, buttonClasses } from '@/components/common/button/button';

interface ButtonLinkProps {
  href: string;
  variant?: ButtonVariant;
  /** Enlace a otro sitio (WhatsApp): `<a>` con `target=_blank` en vez de navegación interna. */
  isExternal?: boolean;
  icon?: React.ReactNode;
  className?: string;
  children: React.ReactNode;
}

/** Enlace con la apariencia de un botón: navegar es un `<a>`, no un `<button>` con onClick. */
export const ButtonLink: React.FC<ButtonLinkProps> = ({
  href,
  variant = ButtonVariant.PRIMARY,
  isExternal = false,
  icon,
  className,
  children,
}) => {
  const classes = buttonClasses(variant, className);

  if (isExternal) {
    return (
      <a href={href} target="_blank" rel="noopener noreferrer" className={classes}>
        {icon}
        {children}
      </a>
    );
  }

  return (
    <Link href={href} className={classes}>
      {icon}
      {children}
    </Link>
  );
};
