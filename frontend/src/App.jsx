import React, { useState } from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import LandingPage from './pages/LandingPage'
import Dashboard from './pages/Dashboard'
import LoginPage from './pages/LoginPage'

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(
    () => localStorage.getItem('ctem_auth') === 'true'
  )

  const login = () => {
    localStorage.setItem('ctem_auth', 'true')
    setIsAuthenticated(true)
  }

  const logout = () => {
    localStorage.removeItem('ctem_auth')
    setIsAuthenticated(false)
  }

  return (
    <Routes>
      <Route path="/" element={<LandingPage isAuthenticated={isAuthenticated} />} />
      <Route
        path="/login"
        element={isAuthenticated ? <Navigate to="/dashboard" /> : <LoginPage onLogin={login} />}
      />
      <Route
        path="/dashboard/*"
        element={isAuthenticated ? <Dashboard onLogout={logout} /> : <Navigate to="/login" />}
      />
    </Routes>
  )
}

export default App
