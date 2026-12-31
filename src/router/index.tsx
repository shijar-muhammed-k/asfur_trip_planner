import { createBrowserRouter } from 'react-router-dom';
import { MobileShell } from '../components/layout/MobileShell';
import { AddPackagePage } from '../pages/AddPackagePage';
import { AiChatPage } from '../pages/AiChatPage';
import { CheckoutPage } from '../pages/CheckoutPage';
import { ComingSoonPage } from '../pages/ComingSoonPage';
import { EditPackagePage } from '../pages/EditPackagePage';
import { HomePage } from '../pages/HomePage';
import { LoginPage } from '../pages/LoginPage';
import { MyBookingsPage } from '../pages/MyBookingsPage';
import { MyPackagesPage } from '../pages/MyPackagesPage';
import { PackageDetailPage } from '../pages/PackageDetailPage';
import { PackagesPage } from '../pages/PackagesPage';
import { RazorpayPaymentPage } from '../pages/RazorpayPaymentPage';
import { SignUpPage } from '../pages/SignUpPage';
import { StripePaymentPage } from '../pages/StripePaymentPage';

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
    path: '/payment/stripe',
    element: <StripePaymentPage />,
  },
  {
    path: '/payment/stripe/:amount',
    element: <StripePaymentPage />,
  },
  {
    path: '/payment/stripe/:amount/:bookingId',
    element: <StripePaymentPage />,
  },
  {
    path: '/payment/razorpay',
    element: <RazorpayPaymentPage />,
  },
  {
    path: '/payment/razorpay/:amount',
    element: <RazorpayPaymentPage />,
  },
  {
    path: '/payment/razorpay/:amount/:bookingId',
    element: <RazorpayPaymentPage />,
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
        path: 'my-bookings',
        element: <MyBookingsPage />,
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
        path: 'custom-trip',
        element: <AiChatPage />,
      },
      {
        path: 'ai-planner',
        element: <AiChatPage />,
      },
      {
        path: '*',
        element: <ComingSoonPage />,
      },
    ],
  },
]);
