import React from 'react';
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Landingpage from './components/Landingpage';
import Login from './components/LoginForm';
import Signup from './components/SignUp';
import Dashboard from './components/Dashboard';
import Portfolio from './components/Portfolio';
import Market from './components/Market';
import ProtectedRoute from './components/utils/ProtectedRoute';
import PrivateRoute from './components/utils/PrivateRoute';

function App () {
  return (
    <Router>
      <Routes>
        <Route path="/" element={ <PrivateRoute> <Landingpage /> </PrivateRoute>}  />
        <Route path="/login" element={  <PrivateRoute> <Login /> </PrivateRoute>} />
        <Route path="/signup" element={<PrivateRoute> <Signup /> </PrivateRoute>} />
        <Route path="/Dashboard" element={<ProtectedRoute><Dashboard/></ProtectedRoute> }/>
        <Route path="/portfolio" element={<Portfolio/>}/>
        <Route path="/market" element={<ProtectedRoute> <Market/> </ProtectedRoute> }/>
      </Routes>
    </Router>
  );
}

export default App;
