import { useNavigate } from 'react-router';
import Profile from '../components/Profile.jsx';
import { logoutUser } from '../services/auth.js';

function HomePage() {
    const navigate = useNavigate();

    const handleLogout = () => {
        logoutUser();
        navigate('/login');
    };

    return (
        <div>
            <Profile onLogout={handleLogout} />

            <button
                type="button"
                onClick={handleLogout}
            >
                Logout
            </button>
        </div>
    );
}

export default HomePage;