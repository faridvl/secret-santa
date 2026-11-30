'use client';

import React from 'react';
import { get, useFormContext, type FieldError } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { tailwind } from '@/utils/tailwind-utils';
import { Typography, TypographyVariant } from '@/components/common/typography/typography';
import { TEXT } from '@/static/texts/i18n';

/** `text-base` y no `text-sm`: por debajo de 16px iOS hace zoom al enfocar el campo. */
export const inputBaseClasses =
  'w-full rounded-lg border border-ink-200 bg-white px-3 py-2.5 text-base text-ink-800 ' +
  'placeholder:text-ink-400 transition-colors ' +
  'focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/20 ' +
  'disabled:cursor-not-allowed disabled:bg-ink-50';

export enum FormFieldElement {
  INPUT = 'input',
  SELECT = 'select',
  TEXTAREA = 'textarea',
}

interface FormFieldProps {
  name: string;
  label: string;
  type?: React.HTMLInputTypeAttribute;
  placeholder?: string;
  required?: boolean;
  /** Marca el campo como "(Opcional)" junto al label, en vez de usar el placeholder para eso. */
  optional?: boolean;
  disabled?: boolean;
  as?: FormFieldElement;
  maxLength?: number;
  hint?: string;
  className?: string;
  /** Opciones de un `select`. */
  children?: React.ReactNode;
  /** Teclado virtual correcto en iOS/Android para campos numéricos. */
  inputMode?: React.HTMLAttributes<HTMLInputElement>['inputMode'];
  autoComplete?: React.InputHTMLAttributes<HTMLInputElement>['autoComplete'];
  /** Etiqueta de la tecla de acción del teclado virtual ("Listo", "Enviar"...). */
  enterKeyHint?: React.HTMLAttributes<HTMLElement>['enterKeyHint'];
  /** Botón de ícono dentro del campo, a la derecha (posicionado `absolute`, ancho `w-11`). */
  endAdornment?: React.ReactNode;
  /** Texto fijo dentro del campo, a la izquierda (por ejemplo la moneda). */
  prefix?: string;
}

/** Campo de formulario conectado a react-hook-form: debe vivir dentro de un `FormProvider`. */
export const FormField: React.FC<FormFieldProps> = ({
  name,
  label,
  type = 'text',
  placeholder,
  required = false,
  optional = false,
  disabled = false,
  as = FormFieldElement.INPUT,
  maxLength,
  hint,
  className,
  children,
  inputMode,
  autoComplete,
  enterKeyHint,
  endAdornment,
  prefix,
}) => {
  const { t } = useTranslation();
  const {
    register,
    formState: { errors },
  } = useFormContext();

  const error: FieldError | undefined = get(errors, name);

  const sharedProps = {
    id: name,
    disabled,
    'aria-invalid': Boolean(error),
    ...register(name),
  };

  const fieldClasses = tailwind(
    inputBaseClasses,
    as === FormFieldElement.TEXTAREA && 'min-h-[88px] resize-none',
    Boolean(endAdornment) && 'pr-11',
    Boolean(prefix) && 'pl-8',
    error && 'border-danger focus:border-danger focus:ring-danger/20',
  );

  const renderControl = () => {
    if (as === FormFieldElement.SELECT) {
      return (
        <select className={fieldClasses} {...sharedProps}>
          {children}
        </select>
      );
    }
    if (as === FormFieldElement.TEXTAREA) {
      return (
        <textarea
          className={fieldClasses}
          placeholder={placeholder}
          maxLength={maxLength}
          enterKeyHint={enterKeyHint}
          {...sharedProps}
        />
      );
    }
    return (
      <input
        className={fieldClasses}
        type={type}
        placeholder={placeholder}
        maxLength={maxLength}
        inputMode={inputMode}
        autoComplete={autoComplete}
        enterKeyHint={enterKeyHint}
        {...sharedProps}
      />
    );
  };

  return (
    <div className={tailwind('flex flex-col gap-1.5', className)}>
      <label htmlFor={name}>
        <Typography variant={TypographyVariant.BODY} inline>
          {label}
          {required && <span className="ml-0.5 text-danger">*</span>}
          {optional && <span className="ml-1 text-ink-400">{t(TEXT.GENERAL.FORM.OPTIONAL)}</span>}
        </Typography>
      </label>

      <div className="relative">
        {prefix && (
          <span
            aria-hidden
            className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-base text-ink-500"
          >
            {prefix}
          </span>
        )}
        {renderControl()}
        {endAdornment}
      </div>

      {hint && <Typography variant={TypographyVariant.HELPER}>{hint}</Typography>}

      {error?.message && <Typography variant={TypographyVariant.ERROR}>{error.message}</Typography>}
    </div>
  );
};
