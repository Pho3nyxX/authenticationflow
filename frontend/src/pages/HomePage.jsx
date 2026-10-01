import Profile from '../components/Profile.jsx';

function HomePage({ onLogout }) {
    return (
        <div>
            <Profile onLogout={onLogout} />
            
            <button
                type="button"
                onClick={onLogout}
            >
                Logout
            </button>
        </div>
    );
}

export default HomePage;