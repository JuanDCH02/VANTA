// Menú lateral para mobile. Scrim oscuro + panel deslizante.
// Cierra al navegar, al tocar el scrim o con Escape.
import { useEffect } from 'react';
import { NavLink } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import { NAV_LINKS } from '@/data/navLinks';
import { SearchBubble } from './SearchBubble';
import { CloseIcon } from '@/ui/icons';
import { cn } from '@/helpers';

interface MobileMenuProps {
  open: boolean;
  onClose: () => void;
}

export function MobileMenu({ open, onClose }: MobileMenuProps) {
  // Cierra con Escape y bloquea el scroll del fondo mientras está abierto.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm md:hidden"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
          />
          <motion.aside
            className="fixed right-0 top-0 z-50 flex h-dvh w-72 max-w-[80vw] flex-col gap-6 border-l border-white/10 bg-surface p-6 md:hidden"
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', stiffness: 320, damping: 34 }}
            role="dialog"
            aria-label="Menú de navegación"
          >
            <div className="flex items-center justify-between">
              <span className="font-display text-lg uppercase tracking-wide text-white">
                Menú
              </span>
              <button
                type="button"
                aria-label="Cerrar menú"
                onClick={onClose}
                className="grid h-11 w-11 place-items-center rounded-full text-zinc-300 hover:bg-white/10 hover:text-white cursor-pointer"
              >
                <CloseIcon />
              </button>
            </div>

            <SearchBubble className="rounded-full bg-surface-elevated px-1" />

            <ul className="flex flex-col gap-1">
              {NAV_LINKS.map(({ label, to }) => (
                <li key={to}>
                  <NavLink
                    to={to}
                    onClick={onClose}
                    className={({ isActive }) =>
                      cn(
                        'block rounded-xl px-4 py-3 text-base font-medium transition-colors',
                        isActive
                          ? 'bg-white/15 text-white'
                          : 'text-zinc-300 hover:bg-white/5 hover:text-white',
                      )
                    }
                  >
                    {label}
                  </NavLink>
                </li>
              ))}
            </ul>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
