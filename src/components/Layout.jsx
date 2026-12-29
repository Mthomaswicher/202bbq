import { Outlet, ScrollRestoration } from 'react-router-dom';
import { CartProvider } from '../context/CartContext.jsx';
import { ToastProvider } from '../context/ToastContext.jsx';
import Header from './Header.jsx';
import ClosedBar from './ClosedBar.jsx';
import Footer from './Footer.jsx';
import ToastContainer from './ToastContainer.jsx';

export default function Layout() {
  return (
    <ToastProvider>
      <CartProvider>
        <a href="#main-content" className="skip-link">Skip to main content</a>
        <ClosedBar />
        <Header />
        <ToastContainer />
        <main id="main-content">
          <Outlet />
        </main>
        <Footer />
        <ScrollRestoration />
      </CartProvider>
    </ToastProvider>
  );
}
