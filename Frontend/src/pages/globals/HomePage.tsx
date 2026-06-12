import { Hero } from '@/components/hero/Hero';

// La Home sólo compone secciones; la lógica vive en los componentes.
export function HomePage() {
  return (
    <>
      <Hero />
    </>
  );
}
