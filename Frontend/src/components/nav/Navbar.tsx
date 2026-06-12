// Navbar principal. Arriba ocupa todo el ancho; al desplazarse, los grupos
// (logo · enlaces · acciones) se transforman en burbujas flotantes con blur
// para mantener la legibilidad sobre el hero.
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { NavLinks } from './NavLinks';
import { SearchBubble } from './SearchBubble';
import { CartButton } from './CartButton';
import { MobileMenu } from './MobileMenu';
import { LogoMark } from '@/ui/icons/LogoVanta';
import { MenuIcon } from '@/ui/icons';
import { useScrolled } from '@/hooks/useScrolled';
import { cn } from '@/helpers';

/** Estilo de burbuja flotante (se aplica al desplazar). */
const BUBBLE =
  'bg-surface-elevated/70 backdrop-blur-lg border border-white/10 shadow-lg shadow-black/30';

export function Navbar() {
  const scrolled = useScrolled(60);
  const [menuOpen, setMenuOpen] = useState(false);

  const bubble = (extra?: string) =>
    cn(
      'rounded-full transition-all duration-300 ease-out',
      scrolled ? BUBBLE : 'bg-transparent border border-transparent',
      extra,
    );

  return (
    <header className="fixed inset-x-0 top-0 z-50">
      <nav
        className={cn(
          'mx-auto flex max-w-7xl items-center justify-between gap-3 transition-all duration-300 ease-out',
          scrolled ? 'px-4 py-3 sm:px-6' : 'px-5 py-5 sm:px-8',
        )}
      >
        {/* Logo */}
        <Link
          to="/"
          aria-label="VANTA — inicio"
          className={bubble('flex items-center gap-2 px-4 py-2.5 text-white')}
        >
          <LogoMark className="text-accent-pink" />
          <span className="font-display text-xl uppercase leading-none tracking-wide">
            Vanta
          </span>
        </Link>

        {/* Enlaces — centrados en desktop */}
        <div
          className={cn(
            'absolute left-1/2 hidden -translate-x-1/2 px-2 py-1 md:block',
            bubble(),
          )}
        >
          <NavLinks />
        </div>

        {/* Acciones */}
        <div className={bubble('hidden items-center gap-1 px-2 py-1.5 md:flex')}>
          <SearchBubble />
          <CartButton count={0} />
        </div>

        {/* Acciones mobile: carrito + menú */}
        <div className={bubble('flex items-center gap-1 px-2 py-1.5 md:hidden')}>
          <CartButton count={0} />
          <button
            type="button"
            aria-label="Abrir menú"
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen(true)}
            className="grid h-11 w-11 place-items-center rounded-full text-zinc-200 transition-colors hover:bg-white/10 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white/60 cursor-pointer"
          >
            <MenuIcon />
          </button>
        </div>
      </nav>

      <MobileMenu open={menuOpen} onClose={() => setMenuOpen(false)} />
    </header>
  );
}
