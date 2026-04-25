import React, { useEffect, useState } from 'react';
import './MainCourses.css';
import { NavLink, useNavigate } from 'react-router-dom';
import { IoIosHeartEmpty, IoIosHeart, IoIosCart } from "react-icons/io";
import { FaStar, FaClock, FaUserFriends, FaTag } from "react-icons/fa";
import { useTranslation } from 'react-i18next';
import Toast, { useToast } from '../Toast';

import { getFromLocalStorage, saveToLocalStorage } from '../../../utils/storage';

const MainCourses = () => {
    const { t, i18n } = useTranslation();
    const navigate = useNavigate();
    const [courses, setCourses] = useState([]);
    const [teachers, setTeachers] = useState([]); // Store all teachers
    const [filteredCourses, setFilteredCourses] = useState([]);
    const [loggedInUser, setLoggedInUser] = useState(null);
    const [searchTerm, setSearchTerm] = useState('');
    const [sortBy, setSortBy] = useState('priceLowToHigh');
    const [selectedDurations, setSelectedDurations] = useState([]);
    const [selectedRatings, setSelectedRatings] = useState([]);
    const [maxPrice, setMaxPrice] = useState(1000);
    const { toasts, showToast, removeToast } = useToast();
    
    // fire event so other components sync
    const dispatchUserUpdate = (updatedUser) => {
        window.dispatchEvent(new CustomEvent('userStateChanged', { detail: { user: updatedUser } }));
    };

    const refreshUser = (forceUser = null) => {
        if (forceUser) {
            setLoggedInUser(forceUser);
            return;
        }
        const user = getFromLocalStorage('loggedInUser');
        setLoggedInUser(user);
    };

    useEffect(() => {
        getAllCourses();
        fetchTeachers();
        refreshUser();

        const handleSync = (e) => refreshUser(e.detail?.user);

        window.addEventListener('loginSuccess', () => refreshUser());
        window.addEventListener('logoutSuccess', () => refreshUser());
        window.addEventListener('userStateChanged', handleSync);
        return () => {
            window.removeEventListener('loginSuccess', () => refreshUser());
            window.removeEventListener('logoutSuccess', () => refreshUser());
            window.removeEventListener('userStateChanged', handleSync);
        };
    }, []);

    useEffect(() => {
        filterCourses();
    }, [courses, searchTerm, sortBy, selectedDurations, selectedRatings, maxPrice]);

    const getAllCourses = () => {
        fetch('http://localhost:8080/courses')
            .then(res => res.json())
            .then(data => {
                setCourses(data);
                setFilteredCourses(data);
                if (data.length > 0) {
                    const maxP = Math.max(...data.map(c => c.salePrice || c.price));
                    setMaxPrice(maxP);
                }
            })
            .catch(error => console.error('Error fetching courses:', error)); 
    };

    const fetchTeachers = () => {
        fetch('http://localhost:8080/teachers')
            .then(res => res.json())
            .then(data => setTeachers(data))
            .catch(error => console.error('Error fetching teachers:', error));
    };

    // Helper for average rating
    const getAvg = (item) => {
        if (!item.ratings?.length) return 0;
        return item.ratings.reduce((acc, r) => acc + r.stars, 0) / item.ratings.length;
    };

    const toggleFavorite = (course) => {
        if (!loggedInUser || !loggedInUser._id) {
            return showToast(t('common.loginRequired', { defaultValue: 'Daxil olmaq lazımdır!' }), 'remove', '👤');
        }

        if (!course || !course._id) {
            console.log("Course data is invalid.");
            return;
        }

        // Check if the user has favorites
        const updatedFavs = loggedInUser.favs ? { ...loggedInUser.favs } : {};

        // Toggle favorite status
        if (updatedFavs[course._id]) {
            delete updatedFavs[course._id];
            showToast(t('favs.favRemoved'), 'remove', '🗑️');
        } else {
            updatedFavs[course._id] = course;
            showToast(t('favs.favAdded'), 'add', '❤️');
        }

        const updatedUser = { ...loggedInUser, favs: updatedFavs };
        // Optimistic
        saveToLocalStorage('loggedInUser', updatedUser);
        setLoggedInUser(updatedUser);
        dispatchUserUpdate(updatedUser);

        fetch(`http://localhost:8080/users/${loggedInUser._id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ favs: updatedFavs }),
        })
        .then(res => res.ok ? res.json() : Promise.reject('Update failed'))
        .then(data => {
            saveToLocalStorage('loggedInUser', data);
            setLoggedInUser(data);
        })
        .catch(err => console.error('Favorite toggle failed:', err));
    };

    const toggleCart = (course) => {
        if (!loggedInUser || !loggedInUser._id) {
            return showToast(t('common.loginRequired', { defaultValue: 'Daxil olmaq lazımdır!' }), 'remove', '👤');
        }
        if (!course || !course._id) return;

        const updatedCart = loggedInUser.cart ? { ...loggedInUser.cart } : {};
        const isInCart = !!updatedCart[course._id];

        if (isInCart) {
            // Remove from cart
            delete updatedCart[course._id];
            showToast(t('cart.cartRemoved'), 'remove', '🗑️');
        } else {
            // Add to cart
            updatedCart[course._id] = { ...course, count: 1 };
            showToast(t('cart.cartAdded'), 'add', '🛒');
        }

        const updatedUser = { ...loggedInUser, cart: updatedCart };
        // Optimistic
        saveToLocalStorage('loggedInUser', updatedUser);
        setLoggedInUser(updatedUser);
        dispatchUserUpdate(updatedUser);

        fetch(`http://localhost:8080/users/${loggedInUser._id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ cart: updatedCart }),
        })
        .then(res => res.ok ? res.json() : Promise.reject('Update failed'))
        .then(data => {
            saveToLocalStorage('loggedInUser', data);
            setLoggedInUser(data);
        })
        .catch(err => console.error('Cart toggle failed:', err));
    };

    const filterCourses = () => {
        let filtered = [...courses];

        // Filter by search term
        if (searchTerm) {
            filtered = filtered.filter(course => {
                const titleStr = typeof course.title === 'object' ? (course.title[i18n.language] || course.title.az || "") : (course.title || "");
                const descStr = typeof course.description === 'object' ? (course.description[i18n.language] || course.description.az || "") : (course.description || "");
                return (
                    titleStr.toLowerCase().includes(searchTerm.toLowerCase()) ||
                    descStr.toLowerCase().includes(searchTerm.toLowerCase())
                );
            });
        }

        // Filter by Price Range
        filtered = filtered.filter(course => {
            const price = course.salePrice || course.price;
            return price <= maxPrice;
        });

        // Filter by Duration
        if (selectedDurations.length > 0) {
            filtered = filtered.filter(course => {
                const d = course.duration || 0;
                if (selectedDurations.includes('0-5') && d >= 0 && d <= 5) return true;
                if (selectedDurations.includes('5-10') && d > 5 && d <= 10) return true;
                if (selectedDurations.includes('10+') && d > 10) return true;
                return false;
            });
        }

        // Filter by Rating
        if (selectedRatings.length > 0) {
            filtered = filtered.filter(course => {
                const avg = getAvg(course);
                if (selectedRatings.includes('4+') && avg >= 4) return true;
                if (selectedRatings.includes('3+') && avg >= 3) return true;
                if (selectedRatings.includes('2+') && avg >= 2) return true;
                return false;
            });
        }

        // Advanced Sorting Logic
        filtered.sort((a, b) => {
            const priceA = a.salePrice || a.price;
            const priceB = b.salePrice || b.price;
            const durationA = a.duration || 0;
            const durationB = b.duration || 0;
            const popA = a.purchaseCount || 0;
            const popB = b.purchaseCount || 0;

            switch (sortBy) {
                case 'priceLowToHigh': return priceA - priceB;
                case 'priceHighToLow': return priceB - priceA;
                case 'durationShortToLong': return durationA - durationB;
                case 'durationLongToShort': return durationB - durationA;
                case 'ratingHighToLow': return getAvg(b) - getAvg(a);
                case 'ratingLowToHigh': return getAvg(a) - getAvg(b);
                case 'popularityHighToLow': return popB - popA;
                case 'popularityLowToHigh': return popA - popB;
                default: return 0;
            }
        });

        setFilteredCourses(filtered);
    };

    const handleSearchChange = (e) => setSearchTerm(e.target.value);
    const handleSortChange = (e) => setSortBy(e.target.value);

    const handleDurationToggle = (range) => {
        setSelectedDurations(prev => 
            prev.includes(range) ? prev.filter(r => r !== range) : [...prev, range]
        );
    };

    const handleRatingToggle = (val) => {
        setSelectedRatings(prev => 
            prev.includes(val) ? prev.filter(v => v !== val) : [...prev, val]
        );
    };

    const rateCourse = async (courseId, stars) => {
        if (!loggedInUser || !loggedInUser._id) {
            return showToast(t('common.loginRequired', { defaultValue: 'Daxil olmaq lazımdır!' }), 'remove', '👤');
        }
        try {
            const res = await fetch(`http://localhost:8080/courses/${courseId}/rate`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ userId: loggedInUser._id, stars })
            });
            if (res.ok) {
                const updated = await res.json();
                setCourses(prev => prev.map(c => c._id === courseId ? updated : c));
                showToast(t('courses.rateSuccess', { stars }), 'add', '⭐');
            }
        } catch (error) {
            console.error(error);
        }
    };

    return (
        <div id='coursesGrid'>
            <div className="container">
                <div className="courses-header-section">
                    <h1>{t('courses.title')}</h1>
                </div>

                <div className="courses-layout">
                    {/* Sidebar Filters */}
                    <aside className="filters-sidebar">
                        <div className="filter-group">
                            <h3 className="filter-title">{t('common.search')}</h3>
                            <div className="search-box">
                                <input 
                                    type="text" 
                                    placeholder={t('common.search')} 
                                    value={searchTerm} 
                                    onChange={handleSearchChange} 
                                />
                            </div>
                        </div>

                        <div className="filter-group">
                            <h3 className="filter-title">{t('courses.sortBy')}</h3>
                            <select value={sortBy} onChange={handleSortChange} className="filter-select">
                                <option value="priceLowToHigh">{t('courses.lowToHigh')}</option>
                                <option value="priceHighToLow">{t('courses.highToLow')}</option>
                                <option value="durationShortToLong">{t('courses.durationShortToLong')}</option>
                                <option value="durationLongToShort">{t('courses.durationLongToShort')}</option>
                                <option value="ratingHighToLow">{t('courses.ratingHighToLow')}</option>
                                <option value="ratingLowToHigh">{t('courses.ratingLowToHigh')}</option>
                                <option value="popularityHighToLow">{t('courses.popularityHighToLow')}</option>
                                <option value="popularityLowToHigh">{t('courses.popularityLowToHigh')}</option>
                            </select>
                        </div>

                        <div className="filter-group">
                            <h3 className="filter-title">{t('courses.priceRange')}</h3>
                            <div className="price-slider-wrap">
                                <input 
                                    type="range" 
                                    min="0" 
                                    max={courses.length > 0 ? Math.max(...courses.map(c => c.salePrice || c.price)) : 1000} 
                                    value={maxPrice} 
                                    onChange={(e) => setMaxPrice(Number(e.target.value))}
                                    className="price-range"
                                />
                                <div className="price-labels">
                                    <span>$0</span>
                                    <span>${maxPrice}</span>
                                </div>
                            </div>
                        </div>

                        <div className="filter-group">
                            <h3 className="filter-title">⌛ {t('admin.duration')}</h3>
                            <div className="checkbox-list">
                                {['0-5', '5-10', '10+'].map(range => (
                                    <label key={range} className="checkbox-item">
                                        <input 
                                            type="checkbox" 
                                            checked={selectedDurations.includes(range)}
                                            onChange={() => handleDurationToggle(range)}
                                        />
                                        <span>{t(`courses.duration_${range.replace('-', '_').replace('+', '_plus')}`)}</span>
                                    </label>
                                ))}
                            </div>
                        </div>

                        <div className="filter-group">
                            <h3 className="filter-title">⭐ {t('courses.rating')}</h3>
                            <div className="checkbox-list">
                                {['4+', '3+', '2+'].map(val => (
                                    <label key={val} className="checkbox-item">
                                        <input 
                                            type="checkbox" 
                                            checked={selectedRatings.includes(val)}
                                            onChange={() => handleRatingToggle(val)}
                                        />
                                        <span>{t(`courses.rating_${val.replace('+', '_plus')}`)}</span>
                                    </label>
                                ))}
                            </div>
                        </div>
                    </aside>

                    {/* Main Content Grid */}
                    <main className="courses-content">
                        <div className="courses-grid">
                            {filteredCourses.length > 0 ? (
                                filteredCourses.map(course => {
                                    const ratingTotal = course.ratings?.reduce((a, b) => a + b.stars, 0) || 0;
                                    const ratingCount = course.ratings?.length || 0;
                                    const avgRatingRaw = ratingCount > 0 ? (ratingTotal / ratingCount).toFixed(1) : "0.0";
                                    const avgRatingInt = ratingCount > 0 ? Math.round(ratingTotal / ratingCount) : 0;
                                    const instructor = teachers.find(t => t._id === course.teacherId);
                                    
                                    return (
                                        <div className='courseCard' key={course._id}>
                                            <div
                                                className="img-wrapper"
                                                onClick={() => navigate(`/courses/${course._id}`)}
                                                style={{ cursor: 'pointer' }}
                                            >
                                                {course.salePrice ? (
                                                    <span className="price-badge sale">
                                                        <span className="old-price">${course.price}</span>
                                                        <span className="new-price">${course.salePrice}</span>
                                                    </span>
                                                ) : (
                                                    <span className="price-badge">${course.price}</span>
                                                )}
                                                <div className="course-stats-top">
                                                    <span className="stat-item"><FaClock size={12} /> {course.duration || 0} {t('courses.hoursUnit')}</span>
                                                    <span className="stat-item"><FaUserFriends size={12} /> {course.purchaseCount || 0} {t('courses.purchasedUnit')}</span>
                                                </div>
                                                <img src={course.img} alt={course.title} />
                                            </div>
                                            <div className='courseCardBody'>
                                                <h2
                                                    style={{ cursor: 'pointer' }}
                                                    onClick={() => navigate(`/courses/${course._id}`)}
                                                >{typeof course.title === 'object' ? (course.title[i18n.language] || course.title.az || course.title.en || "") : course.title}</h2>
                                                <p className='description'>{typeof course.description === 'object' ? (course.description[i18n.language] || course.description.az || course.description.en || "") : course.description}</p>
                                                
                                                <p className="instructor-badge">
                                                    {t('courses.instructor')}: <span onClick={() => instructor && navigate(`/teachers/${instructor._id}`)} style={{cursor: 'pointer'}}>{instructor ? `${instructor.name} ${instructor.lastName || ''}` : '---'}</span>
                                                </p>

                                                <div className="course-rating">
                                                    <span className="avg-num">{avgRatingRaw}</span>
                                                    <div className="stars">
                                                        {[1,2,3,4,5].map(star => (
                                                            <FaStar 
                                                                key={star} 
                                                                onClick={() => rateCourse(course._id, star)}
                                                                color={star <= avgRatingInt ? "#ffc107" : "#e4e5e9"} 
                                                                style={{cursor: 'pointer', margin: '0 1px'}}
                                                                size={14}
                                                            />
                                                        ))}
                                                    </div>
                                                    <span className="review-count">
                                                        ({ratingCount} {t('teacher.reviews', { defaultValue: 'rey' })})
                                                    </span>
                                                    {loggedInUser && course.ratings?.some(r => String(r.userId) === String(loggedInUser._id || loggedInUser.id)) && (
                                                        <span className="user-personal-rating" style={{marginLeft: 'auto', fontSize: '13px', color: '#e67e22', fontWeight: 'bold'}}>
                                                            {t('teacher.yourRating', { defaultValue: 'Sizin' })}: {course.ratings.find(r => String(r.userId) === String(loggedInUser._id || loggedInUser.id))?.stars}⭐
                                                        </span>
                                                    )}
                                                </div>

                                                <div className='icons'>
                                                    {loggedInUser?.favs?.[course._id] ? (
                                                        <IoIosHeart onClick={() => toggleFavorite(course)} className='heartIcon' id='dolu' />
                                                    ) : (
                                                        <IoIosHeartEmpty onClick={() => toggleFavorite(course)} className='heartIcon' />
                                                    )}
                                                    <div className="cart-icon-wrapper" onClick={() => toggleCart(course)}>
                                                        <IoIosCart className='cartIcon' />
                                                        <span className={`cart-icon-label ${loggedInUser?.cart?.[course._id] ? 'cart-added' : ''}`}>
                                                            {loggedInUser?.cart?.[course._id] ? '✓' : '+'}
                                                        </span>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    );
                                })
                            ) : (
                                <div className="no-results">
                                    <p>{t('courses.noResults')}</p>
                                </div>
                            )}
                        </div>
                    </main>
                </div>

                {/* Discounted Courses Section */}
                {courses.some(c => c.salePrice) && (
                    <div className="on-sale-section">
                        <h2 className="on-sale-title">{t('courses.onSaleTitle')}</h2>
                        <div className="on-sale-grid">
                            {courses.filter(c => c.salePrice).map(course => {
                                const ratingTotal = course.ratings?.reduce((a, b) => a + b.stars, 0) || 0;
                                const ratingCount = course.ratings?.length || 0;
                                const avgRatingRaw = ratingCount > 0 ? (ratingTotal / ratingCount).toFixed(1) : "0.0";
                                const avgRatingInt = ratingCount > 0 ? Math.round(ratingTotal / ratingCount) : 0;
                                const instructor = teachers.find(t => t._id === course.teacherId);

                                return (
                                    <div className='courseCard' key={course._id}>
                                        <div
                                            className="img-wrapper"
                                            onClick={() => navigate(`/courses/${course._id}`)}
                                            style={{ cursor: 'pointer' }}
                                        >
                                            <span className="price-badge sale">
                                                <span className="old-price">${course.price}</span>
                                                <span className="new-price">${course.salePrice}</span>
                                            </span>
                                            <div className="course-stats-top">
                                                <span className="stat-item"><FaClock size={12} /> {course.duration || 0} {t('courses.hoursUnit')}</span>
                                                <span className="stat-item"><FaUserFriends size={12} /> {course.purchaseCount || 0} {t('courses.purchasedUnit')}</span>
                                            </div>
                                            <img src={course.img} alt={course.title} />
                                        </div>
                                        <div className='courseCardBody'>
                                            <h2 onClick={() => navigate(`/courses/${course._id}`)} style={{ cursor: 'pointer' }}>{typeof course.title === 'object' ? (course.title[i18n.language] || course.title.az || course.title.en || "") : course.title}</h2>
                                            <p className='description'>{typeof course.description === 'object' ? (course.description[i18n.language] || course.description.az || course.description.en || "") : course.description}</p>
                                            <p className="instructor-badge">
                                                {t('courses.instructor')}: <span onClick={() => instructor && navigate(`/teachers/${instructor._id}`)} style={{cursor: 'pointer'}}>{instructor ? `${instructor.name} ${instructor.lastName || ''}` : '---'}</span>
                                            </p>
                                            <div className="course-rating">
                                                <span className="avg-num">{avgRatingRaw}</span>
                                                <div className="stars">
                                                    {[1,2,3,4,5].map(star => (
                                                        <FaStar 
                                                            key={star} 
                                                            onClick={() => rateCourse(course._id, star)}
                                                            color={star <= avgRatingInt ? "#ffc107" : "#e4e5e9"} 
                                                            style={{cursor: 'pointer', margin: '0 1px'}}
                                                            size={14}
                                                        />
                                                    ))}
                                                </div>
                                                <span className="review-count">({ratingCount} {t('teacher.reviews', { defaultValue: 'rey' })})</span>
                                                {loggedInUser && course.ratings?.some(r => String(r.userId) === String(loggedInUser._id || loggedInUser.id)) && (
                                                    <span className="user-personal-rating" style={{marginLeft: 'auto', fontSize: '13px', color: '#e67e22', fontWeight: 'bold'}}>
                                                        {t('teacher.yourRating', { defaultValue: 'Sizin' })}: {course.ratings.find(r => String(r.userId) === String(loggedInUser._id || loggedInUser.id))?.stars}⭐
                                                    </span>
                                                )}
                                            </div>
                                            <div className='icons'>
                                                {loggedInUser?.favs?.[course._id] ? (
                                                    <IoIosHeart onClick={() => toggleFavorite(course)} className='heartIcon' id='dolu' />
                                                ) : (
                                                    <IoIosHeartEmpty onClick={() => toggleFavorite(course)} className='heartIcon' />
                                                )}
                                                <div className="cart-icon-wrapper" onClick={() => toggleCart(course)}>
                                                    <IoIosCart className='cartIcon' />
                                                    <span className={`cart-icon-label ${loggedInUser?.cart?.[course._id] ? 'cart-added' : ''}`}>
                                                        {loggedInUser?.cart?.[course._id] ? '✓' : '+'}
                                                    </span>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                )}
            </div>
            <Toast toasts={toasts} removeToast={removeToast} />
        </div>
    );
};

export default MainCourses;
