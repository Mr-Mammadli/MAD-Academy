import React, { useEffect, useRef, useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faBars, faBell, faTimes } from '@fortawesome/free-solid-svg-icons';
import './AdminHeader.css';
import { useTranslation } from 'react-i18next';

import { getFromLocalStorage, saveToLocalStorage, removeFromLocalStorage } from '../../utils/storage';

const AdminHeader = () => {
  const { i18n } = useTranslation();
  const navigate = useNavigate();
  const navRef = useRef(null);
  const dropdownRef = useRef(null);
  const [isActive, setIsActive] = useState(false);
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const [loggedInAdmin, setLoggedInAdmin] = useState(null);
  const [toasts, setToasts] = useState([]);
  
  // Notification states
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [showNotifMenu, setShowNotifMenu] = useState(false);
  const notifDropdownRef = useRef(null);

  // Admin panel always uses AZ language
  useEffect(() => {
    i18n.changeLanguage('az');
  }, [i18n]);

  const refreshAdmin = () => {
    const stored = getFromLocalStorage('loggedInAdmin');
    if (stored) setLoggedInAdmin(stored);
  };

  useEffect(() => {
    refreshAdmin();

    const handleNewToast = (e) => {
      const { message, type = 'success' } = e.detail;
      const id = Date.now();
      setToasts(prev => [...prev, { id, message, type }]);

      // Remove toast after 3 seconds
      setTimeout(() => {
        setToasts(prev => prev.map(t => t.id === id ? { ...t, fadingOut: true } : t));
        setTimeout(() => {
          setToasts(prev => prev.filter(t => t.id !== id));
        }, 400); // Wait for fade-out animation
      }, 3000);
    };

    fetchNotifications();
    const notifInterval = setInterval(fetchNotifications, 60000); // Check every minute

    window.addEventListener('adminProfileUpdated', refreshAdmin);
    window.addEventListener('showAdminToast', handleNewToast);

    return () => {
      window.removeEventListener('adminProfileUpdated', refreshAdmin);
      window.removeEventListener('showAdminToast', handleNewToast);
      clearInterval(notifInterval);
    };
  }, []);

  const fetchNotifications = async () => {
    try {
      const [uRes, pRes, cRes] = await Promise.all([
        fetch('http://localhost:8080/users'),
        fetch('http://localhost:8080/purchases'),
        fetch('http://localhost:8080/contacts')
      ]);

      if (uRes.ok && pRes.ok && cRes.ok) {
        const users = await uRes.json();
        const purchases = await pRes.json();
        const contacts = await cRes.json();

        const allNotifs = [
          ...users.map(u => ({
            id: u._id,
            type: 'user',
            title: 'Yeni İstifadəçi',
            desc: `@${u.username} qeydiyyatdan keçdi`,
            date: u.createdAt ? new Date(u.createdAt) : new Date(parseInt(u._id.substring(0, 8), 16) * 1000),
            link: 'adminusers'
          })),
          ...purchases.map(p => ({
            id: p._id,
            type: 'sale',
            title: 'Yeni Satış',
            desc: `${p.userName} ${p.price}$ məbləğində kurs aldı`,
            date: new Date(p.date),
            link: 'adminpurchases'
          })),
          ...contacts.map(c => ({
            id: c._id,
            type: 'contact',
            title: 'Yeni Mesaj',
            desc: `${c.name} ${c.lastName || ''} sizə mesaj göndərdi`,
            date: c.createdAt ? new Date(c.createdAt) : new Date(parseInt(c._id.substring(0, 8), 16) * 1000),
            link: 'admincontacts'
          }))
        ].sort((a, b) => b.date - a.date).slice(0, 15);

        setNotifications(allNotifs);

        const lastCheck = parseInt(getFromLocalStorage('lastNotifCheck') || '0');
        const unread = allNotifs.filter(n => n.date.getTime() > lastCheck).length;
        setUnreadCount(unread);
      }
    } catch (error) {
      console.error('Error fetching notifications:', error);
    }
  };

  const toggleNotifMenu = () => {
    if (!showNotifMenu) {
      // Mark as read when opening
      saveToLocalStorage('lastNotifCheck', Date.now().toString());
      setUnreadCount(0);
    }
    setShowNotifMenu(!showNotifMenu);
  };

  // Close dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setShowProfileMenu(false);
      }
      if (notifDropdownRef.current && !notifDropdownRef.current.contains(e.target)) {
        setShowNotifMenu(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    const handleScroll = () => {
      const navbar = navRef.current;
      if (window.scrollY > 0) {
        navbar.classList.add('scrolled');
      } else {
        navbar.classList.remove('scrolled');
      }
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const toggleMenu = () => setIsActive(!isActive);

  const handleAdminLogout = () => {
    removeFromLocalStorage('loggedInAdmin');
    saveToLocalStorage('isAdminLogin', 'false');
    setLoggedInAdmin(null);
    setShowProfileMenu(false);
    navigate('/admin');
  };

  const adminInitials = loggedInAdmin
    ? (loggedInAdmin.username?.[0] || 'A').toUpperCase()
    : 'A';

  return (
    <div id='navAdmin' ref={navRef} className={`navbarAdmin ${isActive ? 'active' : ''}`}>
      <div className="container">
        <NavLink to="/admin" className="logo">
          <img src="/mad_favicon.png" alt="MAD Logo" className="navbar-logo-img" />
          <span className="logo-mad">MAD</span> Academy Admin
        </NavLink>
        <div className="admin-menu-toggle" onClick={() => setIsActive(!isActive)}>
          <FontAwesomeIcon icon={faBars} />
        </div>
        {isActive && <div className="admin-menu-overlay" onClick={() => setIsActive(false)}></div>}
        <ul>
          <li className="admin-drawer-close-btn" onClick={() => setIsActive(false)}>
            <FontAwesomeIcon icon={faTimes} />
          </li>
          <li><NavLink to="dashboard" onClick={() => setIsActive(false)}>İdarə Paneli</NavLink></li>
          <li><NavLink to="admincourses" onClick={() => setIsActive(false)}>Kurslar</NavLink></li>
          <li><NavLink to="adminteachers" onClick={() => setIsActive(false)}>Müəllimlər</NavLink></li>
          <li><NavLink to="adminnews" onClick={() => setIsActive(false)}>Xəbərlər</NavLink></li>
          <li><NavLink to="admincontacts" onClick={() => setIsActive(false)}>Əlaqələr</NavLink></li>
          <li><NavLink to="adminadmins" onClick={() => setIsActive(false)}>Adminlər</NavLink></li>
          <li><NavLink to="adminusers" onClick={() => setIsActive(false)}>İstifadəçilər</NavLink></li>
          <li><NavLink to="adminpurchases" onClick={() => setIsActive(false)}>Satışlar</NavLink></li>

          {/* Notifications Bell */}
          <li className="admin-notif-icon-wrapper" ref={notifDropdownRef}>
            <div className={`admin-notif-btn ${unreadCount > 0 ? 'pulse' : ''}`} onClick={toggleNotifMenu}>
              <FontAwesomeIcon icon={faBell} />
              {unreadCount > 0 && <span className="notif-badge">{unreadCount}</span>}
            </div>
            {showNotifMenu && (
              <div className="admin-notif-dropdown">
                <div className="notif-header">
                  <h3>Bildirişlər</h3>
                </div>
                <div className="notif-list">
                  {notifications.length > 0 ? (
                    notifications.map(n => (
                      <div key={n.id} className="notif-item" onClick={() => { navigate(n.link); setShowNotifMenu(false); }}>
                        <div className={`notif-icon-circle ${n.type}`}>
                          {n.type === 'user' ? '👤' : n.type === 'sale' ? '💰' : '✉️'}
                        </div>
                        <div className="notif-content">
                          <strong>{n.title}</strong>
                          <p>{n.desc}</p>
                          <small>{new Date(n.date).toLocaleString('az-AZ', { hour: '2-digit', minute: '2-digit', day: '2-digit', month: '2-digit' })}</small>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="notif-empty">Siyahı boşdur</div>
                  )}
                </div>
                <div className="notif-footer">
                  <button onClick={() => { navigate('dashboard'); setShowNotifMenu(false); }}>Hamısına bax</button>
                </div>
              </div>
            )}
          </li>

          {/* Admin Profile */}
          <li className="admin-profile-icon-wrapper" ref={dropdownRef}>
            <div
              className="admin-avatar-btn"
              onClick={() => setShowProfileMenu(!showProfileMenu)}
              title={loggedInAdmin?.username || 'Admin'}
            >
              {loggedInAdmin?.img ? (
                <img src={loggedInAdmin.img} alt="Admin" style={{width: '100%', height: '100%', borderRadius: '50%', objectFit: 'cover'}} />
              ) : (
                adminInitials
              )}
            </div>
            {showProfileMenu && (
              <div className="admin-profile-dropdown">
                <div className="admin-dropdown-info">
                  <span className="admin-dropdown-avatar">
                    {loggedInAdmin?.img ? (
                      <img src={loggedInAdmin.img} alt="Admin" style={{width: '100%', height: '100%', borderRadius: '50%', objectFit: 'cover'}} />
                    ) : (
                      adminInitials
                    )}
                  </span>
                  <div>
                    <strong>{loggedInAdmin?.name} {loggedInAdmin?.lastName}</strong>
                    <small>@{loggedInAdmin?.username}</small>
                  </div>
                </div>
                <button onClick={() => { navigate('adminprofile'); setShowProfileMenu(false); }}>
                  👤 Profilim
                </button>
                <button className="admin-logout-btn" onClick={handleAdminLogout}>
                  🚪 Çıxış
                </button>
              </div>
            )}
          </li>
        </ul>
      </div>

      {/* Admin Toast Container */}
      <div className="admin-toast-container">
        {toasts.map(toast => (
          <div key={toast.id} className={`admin-toast ${toast.type} ${toast.fadingOut ? 'fadeOut' : ''}`}>
            <span className="admin-toast-icon">
              {toast.type === 'success' ? '✅' : '❌'}
            </span>
            <span className="admin-toast-message">{toast.message}</span>
          </div>
        ))}
      </div>
    </div>
  );
};

export default AdminHeader;
