import { Hero } from '@/components/hero/Hero';
import { FeaturedProducts } from '@/components/products/FeaturedProducts';

// La Home sólo compone secciones; la lógica vive en los componentes.
export function HomePage() {
  return (
    <>
      <Hero />
      <FeaturedProducts />
    </>
  );
}
