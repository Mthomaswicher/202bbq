import React from 'react';
import ReactDOM from 'react-dom/client';
import { createBrowserRouter, RouterProvider } from 'react-router-dom';
import '@fontsource/alfa-slab-one';
import '@fontsource-variable/source-serif-4';
import '@fontsource-variable/source-serif-4/wght-italic.css';
import './styles/tokens.css';
import './styles/app.css';
import Layout from './components/Layout.jsx';
import Home from './pages/Home.jsx';
import Order from './pages/Order.jsx';
import Catering from './pages/Catering.jsx';
import Events from './pages/Events.jsx';

const router = createBrowserRouter([
  {
    element: <Layout />,
    children: [
      { path: '/', element: <Home /> },
      { path: '/order', element: <Order /> },
      { path: '/catering', element: <Catering /> },
      { path: '/events', element: <Events /> },
      { path: '*', element: <Home /> },
    ],
  },
]);

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <RouterProvider router={router} />
  </React.StrictMode>
);
