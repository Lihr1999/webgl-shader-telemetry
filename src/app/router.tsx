import { createBrowserRouter } from 'react-router-dom';
import App from '@/App';
import RenderPage from '@/pages/RenderPage';
import ShadersPage from '@/pages/ShadersPage';
import TelemetryPage from '@/pages/TelemetryPage';
import MapPage from '@/pages/MapPage';
import DataPage from '@/pages/DataPage';
import SettingsPage from '@/pages/SettingsPage';

export const router = createBrowserRouter([
  {
    path: '/',
    element: <App />,
    children: [
      { index: true, element: <RenderPage /> },
      { path: 'shaders', element: <ShadersPage /> },
      { path: 'telemetry', element: <TelemetryPage /> },
      { path: 'map', element: <MapPage /> },
      { path: 'data', element: <DataPage /> },
      { path: 'settings', element: <SettingsPage /> },
    ],
  },
]);
