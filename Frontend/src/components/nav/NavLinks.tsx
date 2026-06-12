// Lista de enlaces principales con un "pill" de fondo que se desliza
// hacia el enlace activo (layoutId de Motion). El fondo activo difiere
// del resto, indicando la página actual.
import { NavLink } from 'react-router-dom';
import { motion } from 'motion/react';
import { NAV_LINKS } from '@/data/navLinks';
import { cn } from '@/helpers';

export function NavLinks({ className }: { className?: string }) {
  return (
    <ul className={cn('flex items-center gap-1', className)}>
      {NAV_LINKS.map(({ label, to }) => (
        <li key={to}>
          <NavLink
            to={to}
            className="group relative block rounded-full px-4 py-2 text-sm font-medium outline-none focus-visible:ring-2 focus-visible:ring-white/60"
          >
            {({ isActive }) => (
              <>
                {isActive && (
                  <motion.span
                    layoutId="nav-active-pill"
                    className="absolute inset-0 -z-10 rounded-full bg-white/15"
                    transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                  />
                )}
                <span
                  className={cn(
                    'relative transition-colors duration-200',
                    isActive
                      ? 'text-white'
                      : 'text-zinc-300 group-hover:text-white',
                  )}
                >
                  {label}
                </span>
              </>
            )}
          </NavLink>
        </li>
      ))}
    </ul>
  );
}
