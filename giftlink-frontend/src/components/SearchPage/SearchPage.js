
import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { urlConfig } from '../../config';

import 'bootstrap/dist/css/bootstrap.min.css';
import './SearchPage.css';

function SearchPage() {
    const navigate = useNavigate();

    // Task 1: State variables
    const [searchQuery, setSearchQuery] = useState('');
    const [category, setCategory] = useState('');
    const [condition, setCondition] = useState('');
    const [ageRange, setAgeRange] = useState(6);

    const [allGifts, setAllGifts] = useState([]);
    const [searchResults, setSearchResults] = useState([]);

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [hasSearched, setHasSearched] = useState(false);

    // Fetch all gifts to populate initial results and filters
    useEffect(() => {
        const fetchProducts = async () => {
            try {
                setLoading(true);

                const response = await fetch(
                    `${urlConfig.backendUrl}/api/gifts`
                );

                if (!response.ok) {
                    throw new Error(
                        `HTTP error: ${response.status}`
                    );
                }

                const data = await response.json();

                setAllGifts(data);
                setSearchResults(data);

            } catch (err) {
                setError(err.message);
                console.error('Fetch error:', err);

            } finally {
                setLoading(false);
            }
        };

        fetchProducts();
    }, []);

    // Task 2: Fetch search results from API
    const handleSearch = async () => {
        try {
            setLoading(true);
            setError('');
            setHasSearched(true);

            const params = new URLSearchParams();

            if (searchQuery.trim()) {
                params.append('name', searchQuery.trim());
            }

            if (category) {
                params.append('category', category);
            }

            if (condition) {
                params.append('condition', condition);
            }

            params.append('age_years', ageRange.toString());

            const url = `${urlConfig.backendUrl}/api/search?${params}`;

            const response = await fetch(url);

            if (!response.ok) {
                throw new Error(
                    `Search failed: ${response.status}`
                );
            }

            const data = await response.json();
            setSearchResults(data);

        } catch (err) {
            setError(err.message);
            setSearchResults([]);

        } finally {
            setLoading(false);
        }
    };

    // Task 3: Dynamic dropdown options
    const categories = [
        ...new Set(allGifts.map(gift => gift.category))
    ].filter(Boolean).sort();

    const conditions = [
        ...new Set(allGifts.map(gift => gift.condition))
    ].filter(Boolean).sort();

    // Task 6: Navigate to details page
    const goToDetailsPage = (productId) => {
        navigate(`/app/product/${productId}`);
    };

    return (
        <div className="search-page container mt-5">

            <h2 className="text-center mb-4">
                Search Gifts
            </h2>

            <div className="filter-section p-4 border rounded mb-4">
                <h5 className="mb-3">Filters</h5>

                {/* Task 7: Search text field */}
                <div className="mb-3">
                    <label className="form-label">
                        Search by name
                    </label>

                    <input
                        type="text"
                        className="form-control search-input"
                        placeholder="Enter gift name..."
                        value={searchQuery}
                        onChange={(e) =>
                            setSearchQuery(e.target.value)
                        }
                    />
                </div>

                <div className="row">
                    {/* Task 3: Category dropdown */}
                    <div className="col-md-6 mb-3">
                        <label className="form-label">
                            Category
                        </label>

                        <select
                            className="form-select dropdown-filter"
                            value={category}
                            onChange={(e) =>
                                setCategory(e.target.value)
                            }
                        >
                            <option value="">All</option>

                            {categories.map((cat) => (
                                <option key={cat} value={cat}>
                                    {cat}
                                </option>
                            ))}
                        </select>
                    </div>

                    {/* Task 3: Condition dropdown */}
                    <div className="col-md-6 mb-3">
                        <label className="form-label">
                            Condition
                        </label>

                        <select
                            className="form-select dropdown-filter"
                            value={condition}
                            onChange={(e) =>
                                setCondition(e.target.value)
                            }
                        >
                            <option value="">All</option>

                            {conditions.map((cond) => (
                                <option key={cond} value={cond}>
                                    {cond}
                                </option>
                            ))}
                        </select>
                    </div>
                </div>

                {/* Task 4: Age range slider */}
                <div className="mb-3">
                    <label className="form-label">
                        Less than {ageRange} years
                    </label>

                    <input
                        type="range"
                        className="form-range age-range-slider"
                        min="0"
                        max="6"
                        step="1"
                        value={ageRange}
                        onChange={(e) =>
                            setAgeRange(Number(e.target.value))
                        }
                    />
                </div>

                {/* Task 8: Search button */}
                <button
                    className="btn btn-primary search-button"
                    onClick={handleSearch}
                    disabled={loading}
                >
                    {loading ? 'Searching...' : 'Search'}
                </button>
            </div>

            {/* Errors */}
            {error && (
                <div className="alert alert-danger">
                    {error}
                </div>
            )}

            {/* Task 5: Results */}
            <div className="row search-results-container">
                {searchResults.map((gift) => (
                    <div
                        className="col-md-4 mb-4"
                        key={gift._id || gift.id}
                    >
                        <div className="card search-results-card h-100">

                            {gift.image ? (
                                <img
                                    src={gift.image}
                                    className="card-img-top search-result-image"
                                    alt={gift.name}
                                />
                            ) : (
                                <div className="no-products-image">
                                    No Image Available
                                </div>
                            )}

                            <div className="card-body d-flex flex-column">
                                <h5 className="card-title">
                                    {gift.name}
                                </h5>

                                <p className="card-text">
                                    <strong>Category:</strong> {gift.category}
                                </p>

                                <p className="card-text">
                                    <strong>Condition:</strong> {gift.condition}
                                </p>

                                <p className="card-text">
                                    <strong>Age:</strong> {gift.age_years} years
                                </p>

                                <button
                                    className="btn btn-primary mt-auto"
                                    onClick={() =>
                                        goToDetailsPage(gift.id)
                                    }
                                >
                                    View Details
                                </button>
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            {!loading && !error && hasSearched &&
                searchResults.length === 0 && (
                <div className="alert alert-warning text-center">
                    No products found
                </div>
            )}

        </div>
    );
}

export default SearchPage;
