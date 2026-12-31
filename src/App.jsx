import { createBrowserRouter, RouterProvider } from 'react-router-dom';
import Layout from './components/Layout';
import Home from './pages/Home';
import FarmerRegistration from './pages/FarmerRegistration';
import FarmerLogin from './pages/FarmerLogin';
import FarmerDashboard from './pages/FarmerDashboard';
import SubmitCropDetails from './pages/SubmitCropDetails';
import ProcurementSchedule from './pages/ProcurementSchedule';
import TrackApplication from './pages/TrackApplication';
import AdminDashboard from './pages/AdminDashboard';

const router = createBrowserRouter([
  {
    path: '/',
    element: <Layout />,
    children: [
      { index: true, element: <Home /> },
      { path: 'register', element: <FarmerRegistration /> },
      { path: 'login', element: <FarmerLogin /> },
      { path: 'dashboard', element: <FarmerDashboard /> },
      { path: 'submit-crop', element: <SubmitCropDetails /> },
      { path: 'schedule', element: <ProcurementSchedule /> },
      { path: 'track', element: <TrackApplication /> },
      { path: 'admin', element: <AdminDashboard /> },
      { path: '*', element: <Home /> },
    ],
  },
]);

export default function App() {
  return <RouterProvider router={router} />;
}
