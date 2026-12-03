
import React from 'react';
import { Link } from 'react-router-dom';

export default function Navbar() {
    return (
        <nav className="navbar navbar-light bg-light px-3">
            <a className="navbar-brand" href="/home.html">
                GiftLink
            </a>

            <ul className="navbar-nav flex-row gap-3">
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
                    <Link
                        className="nav-link"
                        to="/app/search"
                    >
                        Search
                    </Link>
                </li>
            </ul>
        </nav>
    );
}
