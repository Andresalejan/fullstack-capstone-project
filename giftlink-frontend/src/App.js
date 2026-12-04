
import React from 'react';
import { Routes, Route } from 'react-router-dom';

import 'bootstrap/dist/css/bootstrap.min.css';
import './App.css';

// Shared navigation
import Navbar from './components/Navbar/Navbar';

// Main page
import MainPage from './components/MainPage/MainPage';

// Authentication pages
import RegisterPage from './components/RegisterPage/RegisterPage';
import LoginPage from './components/LoginPage/LoginPage';

// Gift pages
import DetailsPage from './components/DetailsPage/DetailsPage';
import SearchPage from './components/SearchPage/SearchPage';

// User profile
import Profile from './components/Profile/Profile';


function App() {
    return (
        <>
            <Navbar />

            <Routes>

                {/* Main Page */}
                <Route
                    path="/"
                    element={<MainPage />}
                />

                <Route
                    path="/app"
                    element={<MainPage />}
                />

                {/* Authentication */}
                <Route
                    path="/app/register"
                    element={<RegisterPage />}
                />

                <Route
                    path="/app/login"
                    element={<LoginPage />}
                />

                {/* Gift Details */}
                <Route
                    path="/app/product/:productId"
                    element={<DetailsPage />}
                />

                {/* Search */}
                <Route
                    path="/app/search"
                    element={<SearchPage />}
                />

                {/* User Profile */}
                <Route
                    path="/app/profile"
                    element={<Profile />}
                />

            </Routes>
        </>
    );
}

export default App;
