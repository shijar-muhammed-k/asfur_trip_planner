import { createBrowserRouter } from 'react-router-dom';
import { MobileShell } from '../components/layout/MobileShell';
import { ComingSoonPage } from '../pages/ComingSoonPage';
import { HomePage } from '../pages/HomePage';
import { LoginPage } from '../pages/LoginPage';
import { PackageDetailPage } from '../pages/PackageDetailPage';
import { SignUpPage } from '../pages/SignUpPage';

export const router = createBrowserRouter([
  {
    path: '/login',
    element: <LoginPage />,
  },
  {
    path: '/signup',
    element: <SignUpPage />,
  },
  {
    path: '/packages/:id',
    element: <PackageDetailPage />,
  },
  {
    path: '/',
    element: <MobileShell />,
    children: [
      {
        index: true,
        element: <HomePage />,
      },
      {
        path: '*',
        element: <ComingSoonPage />,
      },
    ],
  },
]);
