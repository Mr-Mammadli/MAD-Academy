import React, { useEffect, useState } from 'react';
import './FavoritesPage.css';
import { IoIosTrash, IoIosCart } from 'react-icons/io';
import { useTranslation } from 'react-i18next';
import Toast, { useToast } from '../../components/client/Toast';
import { useNavigate } from 'react-router-dom';
import { FaStar, FaClock, FaUserFriends, FaTag, FaArrowLeft } from "react-icons/fa";

const dispatchUserUpdate = (updatedUser) => {
  window.dispatchEvent(new CustomEvent('userStateChanged', { detail: { user: updatedUser } }));
};

import { getFromLocalStorage, saveToLocalStorage } from '../../utils/storage';

const FavoritesPage = () => {
    const { t, i18n } = useTranslation();
    const { toasts, showToast, removeToast } = useToast();
    const navigate = useNavigate();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  const [favorites, setFavorites] = useState([]);
  const [allCourses, setAllCourses] = useState([]);
  const [teachers, setTeachers] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(6);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [addedToCart, setAddedToCart] = useState({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [coursesRes, teachersRes] = await Promise.all([
          fetch('http://localhost:8080/courses'),
          fetch('http://localhost:8080/teachers')
        ]);
        const coursesData = await coursesRes.json();
        const teachersData = await teachersRes.json();
        setAllCourses(coursesData);
        setTeachers(teachersData);

        const loggedInUser = getFromLocalStorage('loggedInUser');
        const userLoggedIn = loggedInUser && getFromLocalStorage('isLogin') === 'true';
        setIsLoggedIn(userLoggedIn);

        if (userLoggedIn && loggedInUser.favs) {
          const favIds = Object.keys(loggedInUser.favs);
          // Filter fresh courses from DB that are in user's favs
          const favoritesArray = coursesData.filter(c => favIds.includes(c._id));
          setFavorites(favoritesArray);

          if (loggedInUser.cart) {
            const existing = {};
            Object.keys(loggedInUser.cart).forEach(id => { existing[id] = true; });
            setAddedToCart(existing);
          }
        }
      } catch (error) {
        console.error('Error fetching data:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();

    const handleSync = (e) => {
      if (e.detail?.user) {
        setIsLoggedIn(true);
        const favIds = Object.keys(e.detail.user.favs || {});
        // Note: we can't easily get the full course objects without refetching or having allCourses
        // Since we have allCourses in state, we can use it.
        setFavorites(allCourses.filter(c => favIds.includes(c._id)));
      } else {
        setIsLoggedIn(false);
        setFavorites([]);
      }
    };

    window.addEventListener('userStateChanged', handleSync);
    return () => {
      window.removeEventListener('userStateChanged', handleSync);
    };
  }, [allCourses]);

  // Logic to get current favorites for the current page
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentFavorites = favorites.slice(indexOfFirstItem, indexOfLastItem);

  // Logic to paginate
  const paginate = (pageNumber) => setCurrentPage(pageNumber);

  const removeFromFavorites = (id) => {
    const updatedFavorites = favorites.filter(favorite => (favorite._id || favorite.id) !== id);
    setFavorites(updatedFavorites);
    const loggedInUser = getFromLocalStorage('loggedInUser');
    loggedInUser.favs = updatedFavorites.reduce((acc, fav) => {
      acc[fav._id || fav.id] = fav;
      return acc;
    }, {});
    saveToLocalStorage('loggedInUser', loggedInUser);
    showToast(t('favs.favRemoved'), 'remove', '🗑️');
    dispatchUserUpdate(loggedInUser);
    fetch(`http://localhost:8080/users/${loggedInUser._id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ favs: loggedInUser.favs }),
    })
    .then(res => res.ok ? res.json() : Promise.reject('Sync failed'))
    .catch(err => console.error('Error syncing favs:', err));
  };

  const toggleFavCart = (favorite) => {
    const loggedInUser = getFromLocalStorage('loggedInUser');
    const updatedCart = { ...(loggedInUser.cart || {}) };
    const isInCart = !!updatedCart[favorite._id || favorite.id];

    if (isInCart) {
      // Remove from cart
      delete updatedCart[favorite._id || favorite.id];
      loggedInUser.cart = updatedCart;
      saveToLocalStorage('loggedInUser', loggedInUser);
      setAddedToCart(prev => ({ ...prev, [favorite._id || favorite.id]: false }));
      showToast(t('cart.cartRemoved'), 'remove', '🗑️');
    } else {
      // Add to cart
      updatedCart[favorite._id || favorite.id] = { ...favorite, count: 1 };
      loggedInUser.cart = updatedCart;
      saveToLocalStorage('loggedInUser', loggedInUser);
      setAddedToCart(prev => ({ ...prev, [favorite._id || favorite.id]: true }));
      showToast(t('cart.cartAdded'), 'add', '🛒');
    }

    dispatchUserUpdate(loggedInUser);
    fetch(`http://localhost:8080/users/${loggedInUser._id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ cart: updatedCart }),
    })
    .then(res => res.ok ? res.json() : Promise.reject('Sync failed'))
    .catch(err => console.error('Error syncing cart:', err));
  };

  if (loading) {
    return <div className="loading-container" style={{height:'100vh', display:'flex', alignItems:'center', justifyContent:'center'}}>Loading...</div>;
  }

  if (!isLoggedIn) {
    return (
      <div className="favs-container">
        <div className='favsTit'>
          <h1>{t('favs.title')}</h1>
        </div>
        <div className="container">
          <div className="empty-state">
            <div className="empty-message-card">
              <p>{t('favs.notLoggedIn')}</p>
            </div>
            <button className="browse-courses-btn" onClick={() => navigate('/')}>
              {t('welcome.logIn', { defaultValue: 'Daxil Ol' })}
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className='favsTit'>
        <h1>{t('favs.title')}</h1>
      </div>
      <div className="container">
        {currentFavorites.length > 0 ? (
          <div className="favorites-list">
            {currentFavorites.map(course => {
                const ratingTotal = course.ratings?.reduce((a, b) => a + b.stars, 0) || 0;
                const ratingCount = course.ratings?.length || 0;
                const avgRatingRaw = ratingCount > 0 ? (ratingTotal / ratingCount).toFixed(1) : "0.0";
                const avgRatingInt = ratingCount > 0 ? Math.round(ratingTotal / ratingCount) : 0;
                const instructor = teachers.find(t => t._id === course.teacherId);

                return (
                <div key={course._id} className="favorite-item">
                    <div className="fav-img-wrapper" onClick={() => navigate(`/courses/${course._id}`)} style={{cursor: 'pointer'}}>
                        {course.salePrice ? (
                            <span className="fav-price-badge sale-badge">
                                <span className="old-price">${course.price}</span>
                                <span className="new-price">${course.salePrice}</span>
                            </span>
                        ) : (
                            <span className="fav-price-badge">${course.price}</span>
                        )}
                        <div className="fav-stats-top">
                            <span className="fav-stat-item"><FaClock size={12} /> {course.duration || 0} {t('courses.hoursUnit')}</span>
                            <span className="fav-stat-item"><FaUserFriends size={12} /> {course.purchaseCount || 0} {t('courses.purchasedUnit')}</span>
                        </div>
                        <img src={course.img} alt={course.title} />
                    </div>

                    <div className="fav-card-body">
                        <h2 className="favorite-name" onClick={() => navigate(`/courses/${course._id}`)} style={{cursor: 'pointer'}}>
                            {typeof course.title === 'object' ? (course.title[i18n.language] || course.title.az || course.title.en || "") : course.title}
                        </h2>
                        <p className="fav-desc">{typeof course.description === 'object' ? (course.description[i18n.language] || course.description.az || course.description.en || "") : course.description}</p>
                        
                        <p className="fav-instructor">
                            {t('courses.instructor')}: <span onClick={(e) => { e.stopPropagation(); instructor && navigate(`/teachers/${instructor._id}`) }} style={{cursor: 'pointer'}}>{instructor ? `${instructor.name} ${instructor.lastName || ''}` : '---'}</span>
                        </p>

                        <div className="fav-rating">
                            <span className="fav-avg">{avgRatingRaw}</span>
                            <div className="fav-stars">
                                {[1,2,3,4,5].map(star => (
                                    <FaStar 
                                        key={star} 
                                        color={star <= avgRatingInt ? "#ffc107" : "#e4e5e9"} 
                                        size={14}
                                    />
                                ))}
                            </div>
                            <span className="fav-review-count">({ratingCount} {t('teacher.reviews', { defaultValue: 'rey' })})</span>
                        </div>

                        <div className="favorite-actions">
                            <div className="fav-cart-wrapper" onClick={() => toggleFavCart(course)}>
                                <IoIosCart className='fav-cart-icon' />
                                <span className={`fav-cart-label ${addedToCart[course._id] ? 'cart-added' : ''}`}>
                                    {addedToCart[course._id] ? '✓' : '+'}
                                </span>
                            </div>
                            <button className="fav-remove-btn" onClick={() => removeFromFavorites(course._id)} title={t('favs.removed')}>
                                <IoIosTrash />
                            </button>
                        </div>
                    </div>
                </div>
            )})}
          </div>
        ) : (
          <div className="empty-state">
            <div className="empty-message-card">
              <p>{t('favs.empty')}</p>
            </div>
            <button className="browse-courses-btn" onClick={() => navigate('/courses')}>
              {t('favs.browseCourses', { defaultValue: 'Kurslara bax' })}
            </button>
          </div>
        )}
        <div className="pagination">
          {Array.from({ length: Math.ceil(favorites.length / itemsPerPage) }, (_, i) => (
            <button key={i + 1} className={currentPage === i + 1 ? 'active' : ''} onClick={() => paginate(i + 1)}>{i + 1}</button>
          ))}
        </div>
      </div>
      <Toast toasts={toasts} removeToast={removeToast} />
    </div>
  );
};

export default FavoritesPage;
