// Enlaces de navegación principales. Fuente única para el nav y el router.
export interface NavLinkItem {
  label: string;
  to: string;
}

export const NAV_LINKS: NavLinkItem[] = [
  { label: 'Productos', to: '/productos' },
  { label: 'Deportivos', to: '/deportivos' },
  { label: 'Ofertas', to: '/ofertas' },
  { label: 'Sucursales', to: '/sucursales' },
];
