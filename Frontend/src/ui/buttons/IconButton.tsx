// Botón de icono accesible. Área táctil mínima de 44px y estados de foco visibles.
import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { cn } from '@/helpers';

interface IconButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  /** Etiqueta accesible obligatoria (botón sólo-icono). */
  label: string;
  children: ReactNode;
}

export function IconButton({
  label,
  children,
  className,
  ...props
}: IconButtonProps) {
  return (
    <button
      type="button"
      aria-label={label}
      className={cn(
        'inline-flex h-11 w-11 items-center justify-center rounded-full',
        'text-zinc-200 transition-colors duration-200',
        'hover:bg-white/10 hover:text-white',
        'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white/60',
        'cursor-pointer',
        className,
      )}
      {...props}
    >
      {children}
    </button>
  );
}
