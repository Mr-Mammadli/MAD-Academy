import React, { useEffect, useRef, useState } from 'react';
import { NavLink, useNavigate, useLocation } from 'react-router-dom';
import './Header.css';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faBars, faTimes } from '@fortawesome/free-solid-svg-icons';
import { AiOutlineShoppingCart } from 'react-icons/ai';
import { FaRegHeart } from 'react-icons/fa';
import { useTranslation } from 'react-i18next';
import Toast, { useToast } from './Toast';

import { getFromLocalStorage, saveToLocalStorage, removeFromLocalStorage } from '../../utils/storage';

const Header = () => {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const location = useLocation();
  const { toasts, showToast, removeToast } = useToast();
  const navRef = useRef(null);
  const dropdownRef = useRef(null);
  const [isActive, setIsActive] = useState(false);
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const [showLangMenu, setShowLangMenu] = useState(false);
  const [loggedInUser, setLoggedInUser] = useState(null);
  const langDropdownRef = useRef(null);
  const [isScrolled, setIsScrolled] = useState(false);
  const [cartCount, setCartCount] = useState(0);
  const [favCount, setFavCount] = useState(0);

  const calcCounts = () => {
    const u = getFromLocalStorage('loggedInUser');
    if (u) {
      setCartCount(u.cart ? Object.keys(u.cart).length : 0);
      setFavCount(u.favs ? Object.keys(u.favs).length : 0);
    }
  };

  const refreshUser = (e) => {
    const user = getFromLocalStorage('loggedInUser');
    const isLogin = getFromLocalStorage('isLogin') === 'true';
    if (user && isLogin) {
      setLoggedInUser(user);
      // Only show welcome toast when triggered by loginSuccess event
      if (e?.type === 'loginSuccess') {
        const name = user.name || user.username || '';
        showToast(`👋 ${t('welcome.welcomeBack', { defaultValue: 'Xoş gəldiniz' })}${name ? ', ' + name : ''}!`, 'add', '');
      }
    } else {
      setLoggedInUser(null);
    }
    calcCounts();
  };

  useEffect(() => {
    refreshUser();

    // Check for signup success
    const signupSuccess = sessionStorage.getItem('signupSuccess');
    if (signupSuccess === 'true') {
      showToast(`🎉 ${t('welcome.signupSuccess', { defaultValue: 'Qeydiyyat uğurlu oldu!' })}`, 'add', '✅');
      sessionStorage.removeItem('signupSuccess');
    }
    
    const handleScroll = () => {
      if (window.scrollY > 0) {
        setIsScrolled(true);
      } else {
        setIsScrolled(false);
      }
    };

    // Check initial scroll position
    handleScroll();

    const handleSync = (e) => {
      if (e.detail?.user) {
        setLoggedInUser(e.detail.user);
        setCartCount(e.detail.user.cart ? Object.keys(e.detail.user.cart).length : 0);
        setFavCount(e.detail.user.favs ? Object.keys(e.detail.user.favs).length : 0);
      } else {
        refreshUser();
      }
    };

    window.addEventListener('scroll', handleScroll);
    window.addEventListener('userStateChanged', handleSync);
    window.addEventListener('loginSuccess', refreshUser);
    window.addEventListener('logoutSuccess', refreshUser);
    return () => {
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('userStateChanged', handleSync);
      window.removeEventListener('loginSuccess', refreshUser);
      window.removeEventListener('logoutSuccess', refreshUser);
    };
  }, [location.pathname]);

  // Close dropdowns on outside click
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setShowProfileMenu(false);
      }
      if (langDropdownRef.current && !langDropdownRef.current.contains(e.target)) {
        setShowLangMenu(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const changeLanguage = (lng) => {
    i18n.changeLanguage(lng);
  };

  const toggleMenu = () => setIsActive(!isActive);

  const handleLogout = () => {
    saveToLocalStorage('isLogin', 'false');
    removeFromLocalStorage('loggedInUser');
    setLoggedInUser(null);
    setCartCount(0);
    setFavCount(0);
    setShowProfileMenu(false);
    window.dispatchEvent(new Event('logoutSuccess'));
    navigate('/');
  };

  const handleSwitchAccount = () => {
    setShowProfileMenu(false);
    navigate('/login');
  };

  const handleViewProfile = () => {
    setShowProfileMenu(false);
    navigate('/profile');
  };

  const userInitials = loggedInUser
    ? `${loggedInUser.name?.[0] || ''}${loggedInUser.lastName?.[0] || ''}`.toUpperCase() || 'U'
    : '';

  const shouldBeScrolled = isScrolled || (loggedInUser && location.pathname === '/');

  return (
    <>
    <div id='nav' ref={navRef} className={`navbar ${shouldBeScrolled ? 'scrolled' : ''} ${isActive ? 'active' : ''}`}>
      <div className="container">
        <NavLink to="/" className="logo">
          <img src="/mad_favicon.png" alt="MAD Logo" className="navbar-logo-img" />
          <span className="logo-mad">MAD</span> Academy
        </NavLink>
        <div className="menu-toggle" onClick={toggleMenu}>
          <FontAwesomeIcon icon={faBars} />
        </div>
        {isActive && <div className="menu-overlay" onClick={() => setIsActive(false)}></div>}
        <ul>
          <li className="drawer-close-btn" onClick={() => setIsActive(false)}>
            <FontAwesomeIcon icon={faTimes} />
          </li>
          <li><NavLink to="/" onClick={() => setIsActive(false)}>{t('navbar.home')}</NavLink></li>
          <li><NavLink to="/courses" onClick={() => setIsActive(false)}>{t('navbar.courses')}</NavLink></li>
          <li><NavLink to="/teachers" onClick={() => setIsActive(false)}>{t('navbar.teachers')}</NavLink></li>
          <li><NavLink to="/news" onClick={() => setIsActive(false)}>{t('navbar.news')}</NavLink></li>
          <li><NavLink to="/contact" onClick={() => setIsActive(false)}>{t('navbar.contact')}</NavLink></li>
          <li className="lang-switcher" ref={langDropdownRef}>
            <div
              className="lang-btn"
              onClick={() => setShowLangMenu(!showLangMenu)}
              style={{ color: shouldBeScrolled ? '#1a1a2e' : 'white' }}
            >
              {i18n.language.toUpperCase().slice(0,2)} <span className="lang-arrow" style={{ color: shouldBeScrolled ? '#1a1a2e' : 'white' }}>▾</span>
            </div>
            {showLangMenu && (
              <div className="lang-dropdown">
                {['AZ', 'EN', 'TR'].map(lng => (
                  <div
                    key={lng}
                    className={`lang-option ${i18n.language.toUpperCase().slice(0,2) === lng ? 'lang-active' : ''}`}
                    onClick={() => { changeLanguage(lng.toLowerCase()); setShowLangMenu(false); }}
                  >
                    {lng}
                  </div>
                ))}
              </div>
            )}
          </li>
          <li className='mainIcons nav-icon-badge-wrap'>
            <NavLink to="/favs">
              <FaRegHeart />
              {favCount > 0 && <span className="nav-badge">{favCount}</span>}
            </NavLink>
          </li>
          <li className='mainIcons nav-icon-badge-wrap'>
            <NavLink to="/cart">
              <AiOutlineShoppingCart />
              {cartCount > 0 && <span className="nav-badge">{cartCount}</span>}
            </NavLink>
          </li>

          {/* Profile Icon or Login placeholder */}
          <li className='mainIcons profile-icon-wrapper' ref={dropdownRef}>
            {loggedInUser ? (
              <>
                <div
                  className="user-avatar-btn"
                  onClick={() => setShowProfileMenu(!showProfileMenu)}
                  title={loggedInUser.name}
                >
                  {loggedInUser.img ? (
                    <img src={loggedInUser.img} alt="Avatar" className="user-avatar-img" />
                  ) : (
                    userInitials
                  )}
                </div>
                {showProfileMenu && (
                  <div className="profile-dropdown">
                    <div className="profile-dropdown-info">
                      <span className="dropdown-avatar">
                        {loggedInUser.img ? (
                          <img src={loggedInUser.img} alt="Avatar" className="user-avatar-img" />
                        ) : (
                          userInitials
                        )}
                      </span>
                      <div>
                        <strong>{loggedInUser.name} {loggedInUser.lastName}</strong>
                        <small>@{loggedInUser.username}</small>
                      </div>
                    </div>
                    <button onClick={handleViewProfile}>👤 {t('profile.view', { defaultValue: 'Profilə bax' })}</button>
                    <button onClick={handleSwitchAccount}>🔄 {t('profile.switchAccount', { defaultValue: 'Başqa hesaba keç' })}</button>
                    <button onClick={handleLogout} className="logout-btn">🚪 {t('navbar.logout', { defaultValue: 'Çıxış' })}</button>
                  </div>
                )}
              </>
            ) : (
              <NavLink to="/" title="Login">👤</NavLink>
            )}
          </li>
        </ul>
      </div>
    </div>
    <Toast toasts={toasts} removeToast={removeToast} />
    </>
  );
};

export default Header;
