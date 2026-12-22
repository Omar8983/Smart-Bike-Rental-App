import { Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import AppLayout from './components/AppLayout';
import OfflineBanner from './components/OfflineBanner';
import { LoginPage, RegisterPage } from './pages/AuthPages';
import { StationsPage, BikesPage, UnlockPage, RidePage, SummaryPage, HistoryPage, ProfilePage, ReportPage } from './pages/RiderPages';
import { AdminPage } from './pages/AdminPages';

function HomeRedirect(){const {token}=useAuth();return <Navigate to={token?'/stations':'/login'} replace/>;}
function AppRoutes(){
  return <><OfflineBanner/><Routes>
    <Route path="/" element={<HomeRedirect/>}/><Route path="/login" element={<LoginPage/>}/><Route path="/register" element={<RegisterPage/>}/>
    <Route element={<ProtectedRoute/>}><Route element={<AppLayout/>}>
      <Route path="/stations" element={<StationsPage/>}/><Route path="/bikes" element={<BikesPage/>}/><Route path="/unlock" element={<UnlockPage/>}/><Route path="/ride" element={<RidePage/>}/><Route path="/summary" element={<SummaryPage/>}/><Route path="/history" element={<HistoryPage/>}/><Route path="/profile" element={<ProfilePage/>}/><Route path="/report" element={<ReportPage/>}/>
    </Route></Route>
    <Route element={<ProtectedRoute admin/>}><Route element={<AppLayout/>}>
      <Route path="/admin" element={<AdminPage/>}/><Route path="/admin/stats" element={<AdminPage/>}/><Route path="/admin/stations" element={<AdminPage/>}/><Route path="/admin/bikes" element={<AdminPage/>}/><Route path="/admin/reports" element={<AdminPage/>}/>
    </Route></Route>
    <Route path="*" element={<Navigate to="/" replace/>}/>
  </Routes></>;
}
export default function App(){return <AuthProvider><AppRoutes/></AuthProvider>;}
