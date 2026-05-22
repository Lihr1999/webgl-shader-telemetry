import { createRoot } from 'react-dom/client';
import { Provider } from 'react-redux';
import { RouterProvider } from 'react-router-dom';
import { store } from '@/app/store';
import { router } from '@/app/router';
import { bindStorePersistence } from '@/app/persist';
import '@/styles/global.css';

bindStorePersistence(store);

const container = document.getElementById('root');
if (!container) throw new Error('Root container not found');

createRoot(container).render(
  <Provider store={store}>
    <RouterProvider router={router} />
  </Provider>,
);
