import { createBrowserRouter, RouterProvider } from 'react-router-dom';
import { RootLayout } from '@/layouts/RootLayout';
import { HomePage } from '@/pages/globals/HomePage';
import { ProductsPage } from '@/pages/globals/ProductsPage';
import { SportsPage } from '@/pages/globals/SportsPage';
import { OffersPage } from '@/pages/globals/OffersPage';
import { StoresPage } from '@/pages/globals/StoresPage';

const router = createBrowserRouter([
  {
    path: '/',
    element: <RootLayout />,
    children: [
      { index: true, element: <HomePage /> },
      { path: 'productos', element: <ProductsPage /> },
      { path: 'deportivos', element: <SportsPage /> },
      { path: 'ofertas', element: <OffersPage /> },
      { path: 'sucursales', element: <StoresPage /> },
    ],
  },
]);

export default function App() {
  return <RouterProvider router={router} />;
}
