import { useState } from 'react';
import LoginPage from './pages/LoginPage.jsx';
import RegisterPage from './pages/RegisterPage.jsx';
import HomePage from './pages/HomePage.jsx';
import { logoutUser } from './services/auth.js';

function App() {
  const [page, setPage] = useState('login');

  const [isAuthenticated, setIsAuthenticated] = useState(
    localStorage.getItem('token') !== null
  );

  return (
    <>
      {isAuthenticated ? (
        <HomePage
          onLogout={() => {
            logoutUser();
            setIsAuthenticated(false);
          }}
        />
      ) : (
        <>
          {page === 'login' ? (
            <LoginPage
              onRegister={() => setPage('register')}
              onLogin={() => setIsAuthenticated(true)}
            />
          ) : (
            <RegisterPage
              onLogin={() => setPage('login')}
            />
          )}
        </>
      )}
    </>
  );
}

export default App;