import { createBrowserRouter } from 'react-router-dom';
import { MobileShell } from '../components/layout/MobileShell';
import { AddPackagePage } from '../pages/AddPackagePage';
import { CheckoutPage } from '../pages/CheckoutPage';
import { ComingSoonPage } from '../pages/ComingSoonPage';
import { EditPackagePage } from '../pages/EditPackagePage';
import { HomePage } from '../pages/HomePage';
import { LoginPage } from '../pages/LoginPage';
import { MyPackagesPage } from '../pages/MyPackagesPage';
import { PackageDetailPage } from '../pages/PackageDetailPage';
import { PackagesPage } from '../pages/PackagesPage';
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
        path: 'packages',
        element: <PackagesPage />,
      },
      {
        path: 'my-packages',
        element: <MyPackagesPage />,
      },
      {
        path: 'packages/add',
        element: <AddPackagePage />,
      },
      {
        path: 'packages/:id/edit',
        element: <EditPackagePage />,
      },
      {
        path: 'checkout/:packageId/:departureId',
        element: <CheckoutPage />,
      },
      {
        path: '*',
        element: <ComingSoonPage />,
      },
    ],
  },
]);
