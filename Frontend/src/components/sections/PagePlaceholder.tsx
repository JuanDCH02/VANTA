// Placeholder de sección para páginas aún no implementadas.
interface PagePlaceholderProps {
  title: string;
  subtitle?: string;
}

export function PagePlaceholder({ title, subtitle }: PagePlaceholderProps) {
  return (
    <section className="mx-auto flex min-h-[60vh] max-w-6xl flex-col items-center justify-center px-6 text-center">
      <p className="mb-3 text-sm font-medium uppercase tracking-[0.3em] text-zinc-500">
        VANTA
      </p>
      <h1 className="font-display text-5xl uppercase tracking-tight text-zinc-100 sm:text-7xl">
        {title}
      </h1>
      {subtitle && (
        <p className="mt-4 max-w-md text-zinc-400">{subtitle}</p>
      )}
    </section>
  );
}
