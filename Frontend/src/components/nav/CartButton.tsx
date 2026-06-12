// Botón de carrito con contador. La cantidad es placeholder por ahora.
import { CartIcon } from '@/ui/icons';

export function CartButton({ count = 0 }: { count?: number }) {
  return (
    <button
      type="button"
      aria-label={`Carrito, ${count} ${count === 1 ? 'producto' : 'productos'}`}
      className="relative grid h-11 w-11 place-items-center rounded-full text-zinc-200 transition-colors hover:bg-white/10 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white/60 cursor-pointer"
    >
      <CartIcon />
      {count > 0 && (
        <span className="absolute right-1 top-1 grid h-4 min-w-4 place-items-center rounded-full bg-accent-pink px-1 text-[10px] font-bold leading-none text-white">
          {count > 9 ? '9+' : count}
        </span>
      )}
    </button>
  );
}
