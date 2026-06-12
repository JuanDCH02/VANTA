// Slides del hero — datos placeholder editables.
// Cuando exista el endpoint de destacados, reemplazar por una query a la API.
import type { HeroSlide } from '@/types/hero.types';
import zapa1 from '@/assets/hero/zapa-1.png';
import zapa2 from '@/assets/hero/zapa-2.png';
import zapa3 from '@/assets/hero/zapa-3.png';
import zapa4 from '@/assets/hero/zapa-4.png';

const SIZES_FOOTWEAR = ['38', '39', '40', '41', '42', '43', '44', '45'];

export const heroSlides: HeroSlide[] = [
  {
    id: 'aj1-shattered',
    model: 'Air Jordan 1 High',
    brand: 'Nike',
    type: 'footwear',
    price: 289999,
    discount: 0,
    sizes: ['39', '40', '41', '42', '43', '44'],
    accent: 'orange',
    image: zapa1,
  },
  {
    id: 'aj4-rm-red',
    model: 'Jordan 4 RM',
    brand: 'Nike',
    type: 'footwear',
    price: 254999,
    discount: 15,
    sizes: SIZES_FOOTWEAR,
    accent: 'red',
    image: zapa2,
  },
  {
    id: 'legacy-312',
    model: 'Jordan Legacy 312',
    brand: 'Nike',
    type: 'footwear',
    price: 219999,
    discount: 0,
    sizes: ['40', '41', '42', '43', '44', '45'],
    accent: 'sand',
    image: zapa3,
  },
  {
    id: 'air-max-plus-tn',
    model: 'Air Max Plus TN',
    brand: 'Nike',
    type: 'footwear',
    price: 274999,
    discount: 20,
    sizes: ['38', '39', '40', '41', '42', '43'],
    accent: 'pink',
    image: zapa4,
  },
];
