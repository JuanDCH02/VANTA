// Layout raíz: nav fijo + contenido de la ruta activa.
import { Outlet } from 'react-router-dom';
import { Navbar } from '@/components/nav/Navbar';

export function RootLayout() {
  return (
    <div className="min-h-dvh bg-base">
      <Navbar />
      <main>
        <Outlet />
      </main>
    </div>
  );
}
