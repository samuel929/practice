import { Route, Routes } from 'react-router-dom';
import './App.css'
import Navigation from './components/navigation/navigation'



const App = () => {
  return (
    <Routes>
      {/* Public routes */}
      <Route path="/" element={<Home />} />
      <Route path="/login" element={<Login />} />

      {/* Private routes */}
      <Route element={<PrivateRoute />}>
        <Route element={<DashboardLayout />}>
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/transactions" element={<Transactions />} />
          <Route path="/settings" element={<Settings />} />
        </Route>
      </Route>

      {/* Page not found */}
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
};


export default App
