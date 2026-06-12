// Buscador compacto: muestra la lupa y, al hacer hover o enfocar,
// expande un input. Accesible por teclado (no depende sólo del hover).
import { useRef, useState } from 'react';
import { motion } from 'motion/react';
import { SearchIcon } from '@/ui/icons';
import { cn } from '@/helpers';

export function SearchBubble({ className }: { className?: string }) {
  const [open, setOpen] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const expand = () => setOpen(true);
  const collapseIfEmpty = () => {
    if (!inputRef.current?.value) setOpen(false);
  };

  return (
    <div
      className={cn('flex items-center', className)}
      onMouseEnter={expand}
      onMouseLeave={collapseIfEmpty}
    >
      <motion.div
        className="flex items-center overflow-hidden"
        animate={{ width: open ? 200 : 44 }}
        initial={false}
        transition={{ type: 'spring', stiffness: 320, damping: 32 }}
      >
        <button
          type="button"
          aria-label="Buscar"
          aria-expanded={open}
          onClick={() => {
            setOpen(true);
            inputRef.current?.focus();
          }}
          className="grid h-11 w-11 shrink-0 place-items-center rounded-full text-zinc-200 transition-colors hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white/60 cursor-pointer"
        >
          <SearchIcon />
        </button>
        <input
          ref={inputRef}
          type="search"
          placeholder="Buscar productos…"
          onFocus={expand}
          onBlur={collapseIfEmpty}
          className="min-w-0 flex-1 bg-transparent pr-3 text-sm text-zinc-100 placeholder:text-zinc-500 focus:outline-none"
        />
      </motion.div>
    </div>
  );
}
