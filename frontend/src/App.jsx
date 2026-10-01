import { useState } from 'react';
import LoginPage from './pages/LoginPage.jsx';
import RegisterPage from './pages/RegisterPage.jsx';

function App() {
  const [page, setPage] = useState('login');

  return (
    <>
      {page === 'login' ? (
        <LoginPage
          onRegister={() => setPage('register')}
        />
      ) : (
        <RegisterPage
          onLogin={() => setPage('login')}
        />
      )}
    </>
  );
}

export default App;