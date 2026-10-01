import { useEffect, useState } from 'react';
import { getProfile } from '../services/authApi.js';
import { getToken, logoutUser } from '../services/auth.js';

function Profile({ onLogout }) {
    const [user, setUser] = useState(null);
    const [error, setError] = useState('');

    useEffect(() => {
        const loadProfile = async () => {
            const token = getToken();

            if (!token) {
                onLogout();
                return;
            }

            try {
                const data = await getProfile(token);

                setUser(data.user);
            } catch (error) {
                setError(error.message);

                if (error.status === 401) {
                    logoutUser();
                    onLogout();
                }
            }
        };

        loadProfile();
    }, [onLogout]);

    if (error) {
        return <p>{error}</p>;
    }

    if (!user) {
        return <p>Loading profile...</p>;
    }

    return (
        <div>
            <h1>Welcome, {user.firstName}</h1>

            <p>Email: {user.email}</p>
        </div>
    );
}

export default Profile;