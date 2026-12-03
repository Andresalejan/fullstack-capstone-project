
import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import './LoginPage.css';

function LoginPage() {

    // Task 1: Create state variables
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');

    // Task 2: Handle login
    const handleLogin = (event) => {
        event.preventDefault();

        console.log('Login button clicked');
    };

    return (
        <div className="container mt-5">
            <div className="row justify-content-center">
                <div className="col-12 col-md-8 col-lg-5">

                    <div className="login-card p-4 border rounded">

                        <h2 className="text-center mb-4 font-weight-bold">
                            Login
                        </h2>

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
                                className="btn btn-primary btn-block"
                            >
                                Login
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
