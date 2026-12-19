import { Route, Routes } from 'react-router-dom';
import './App.css'
import Navigation from './components/navigation/navigation'
import DashboardLayout from './components/dashbaordLayout/dashboardLayout';
import Payments from './components/payments/payments';
import Transactions from './components/transactions/transactions';
import Settings from './components/settings/settings';
import NotFound from './components/NotFound/NotFound';



const App = () => {
  return (
    <div>
      <Navigation/>
    <Routes>
      {/* Public routes */}
      {/* <Route path="/" element={<Home />} />
      <Route path="/login" element={<Login />} /> */}

      {/* Private routes */}
      {/* <Route element={<PrivateRoute />}> */}
        <Route element={<DashboardLayout />}>
          <Route path="/payments" element={<Payments />} />
          <Route path="/transactions" element={<Transactions />} />
          <Route path="/settings" element={<Settings />} />
        </Route>
      {/* </Route> */}

      {/* Page not found */}
      <Route path="*" element={<NotFound />} />
    </Routes>
    </div>
  );
};


export default App
