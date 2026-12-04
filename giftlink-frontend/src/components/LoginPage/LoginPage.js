
import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { urlConfig } from '../../config';
import { useAppContext } from '../../context/AuthContext';
import './LoginPage.css';

function LoginPage() {

    // Form state
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');

    // Task 4: Error state
    const [errorMessage, setErrorMessage] = useState('');
    const [loading, setLoading] = useState(false);

    // Task 5: Navigation, token and auth context
    const navigate = useNavigate();
    const { setIsLoggedIn, setUserName } = useAppContext();

    // Task 6: Redirect if already logged in
    useEffect(() => {
        const bearerToken =
            sessionStorage.getItem('auth-token');

        if (bearerToken) {
            navigate('/app', { replace: true });
        }
    }, [navigate]);

    // Tasks 7-9: Call the login API
    const handleLogin = async (event) => {
        event.preventDefault();
        setErrorMessage('');
        setLoading(true);

        try {
            const response = await fetch(
                `${urlConfig.backendUrl}/api/auth/login`,
                {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify({
                        email,
                        password
                    })
                }
            );

            // Step 2 - Task 1: Read JSON response
            const data = await response.json().catch(
                () => ({})
            );

            if (!response.ok) {
                throw new Error(
                    data.error ||
                    data.message ||
                    'Invalid email or password'
                );
            }

            if (!data.authtoken) {
                throw new Error(
                    'Login response does not contain authtoken'
                );
            }

            // Step 2 - Task 2: Store user details
            sessionStorage.setItem(
                'auth-token',
                data.authtoken
            );

            sessionStorage.setItem(
                'name',
                data.userName || ''
            );

            sessionStorage.setItem(
                'email',
                data.userEmail || email
            );

            // Step 2 - Task 3: Update auth context
            setIsLoggedIn(true);
            setUserName(data.userName || '');

            // Step 2 - Task 4: Navigate to MainPage
            navigate('/app', { replace: true });

        } catch (error) {

            // Step 2 - Tasks 5 and 6:
            // Clear password and display error
            setPassword('');
            setErrorMessage(
                error.message || 'Login failed'
            );

        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="container mt-5">
            <div className="row justify-content-center">
                <div className="col-12 col-md-8 col-lg-5">

                    <div className="login-card p-4 border rounded">

                        <h2 className="text-center mb-4 font-weight-bold">
                            Login
                        </h2>

                        {errorMessage && (
                            <div
                                className="alert alert-danger"
                                role="alert"
                            >
                                {errorMessage}
                            </div>
                        )}

                        <form onSubmit={handleLogin}>

                            <div className="form-group">
                                <label htmlFor="loginEmail">
                                    Email
                                </label>

                                <input
                                    type="email"
                                    id="loginEmail"
                                    className="form-control"
                                    value={email}
                                    onChange={(e) =>
                                        setEmail(e.target.value)
                                    }
                                    required
                                />
                            </div>

                            <div className="form-group">
                                <label htmlFor="loginPassword">
                                    Password
                                </label>

                                <input
                                    type="password"
                                    id="loginPassword"
                                    className="form-control"
                                    value={password}
                                    onChange={(e) =>
                                        setPassword(e.target.value)
                                    }
                                    required
                                />
                            </div>

                            <button
                                type="submit"
                                className="btn btn-primary w-100"
                                disabled={loading}
                            >
                                {loading ? 'Logging in...' : 'Login'}
                            </button>

                        </form>

                        <p className="mt-4 text-center">
                            New here?{' '}
                            <Link to="/app/register">
                                Register Here
                            </Link>
                        </p>

                    </div>
                </div>
            </div>
        </div>
    );
}

export default LoginPage;
