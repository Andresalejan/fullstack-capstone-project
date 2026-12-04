
import React, { useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAppContext } from '../../context/AuthContext';

export default function Navbar() {

    const {
        isLoggedIn,
        setIsLoggedIn,
        userName,
        setUserName
    } = useAppContext();

    const navigate = useNavigate();

    // Restore authentication state after refresh
    useEffect(() => {
        const token = sessionStorage.getItem('auth-token');
        const name = sessionStorage.getItem('name');

        if (token) {
            setIsLoggedIn(true);
            setUserName(name || '');
        }

    }, [setIsLoggedIn, setUserName]);

    // Logout handler
    const handleLogout = () => {
        sessionStorage.removeItem('auth-token');
        sessionStorage.removeItem('name');
        sessionStorage.removeItem('email');

        setIsLoggedIn(false);
        setUserName('');

        navigate('/app');
    };

    return (
        <nav className="navbar navbar-expand-lg navbar-light bg-light px-3">

            <a className="navbar-brand" href="/home.html">
                GiftLink
            </a>

            <ul className="navbar-nav flex-row flex-wrap gap-3 align-items-center">

                <li className="nav-item">
                    <a className="nav-link" href="/home.html">
                        Home
                    </a>
                </li>

                <li className="nav-item">
                    <Link className="nav-link" to="/app">
                        Gifts
                    </Link>
                </li>

                <li className="nav-item">
                    <Link className="nav-link" to="/app/search">
                        Search
                    </Link>
                </li>

                {isLoggedIn ? (
                    <>
                        <li className="nav-item">
                            <Link
                                to="/app/profile"
                                className="nav-link text-primary fw-bold"
                                style={{ cursor: 'pointer' }}
                            >
                                {userName || 'My Profile'}
                            </Link>
                        </li>

                        <li className="nav-item">
                            <button
                                type="button"
                                className="btn btn-outline-secondary btn-sm"
                                onClick={handleLogout}
                            >
                                Logout
                            </button>
                        </li>
                    </>
                ) : (
                    <>
                        <li className="nav-item">
                            <Link
                                className="nav-link"
                                to="/app/login"
                            >
                                Login
                            </Link>
                        </li>

                        <li className="nav-item">
                            <Link
                                className="nav-link"
                                to="/app/register"
                            >
                                Register
                            </Link>
                        </li>
                    </>
                )}

            </ul>
        </nav>
    );
}
