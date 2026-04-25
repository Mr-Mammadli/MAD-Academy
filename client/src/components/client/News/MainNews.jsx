import React, { useEffect, useState } from 'react';
import './MainNews.css';
import { NavLink, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import Toast, { useToast } from '../Toast';

import { getFromLocalStorage } from '../../../utils/storage';

const MainNews = () => {
    const { t, i18n } = useTranslation();
    const navigate = useNavigate();
    const [news, setNews] = useState([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [sortOrder, setSortOrder] = useState('newest'); // 'newest' or 'oldest'
    const [loggedInUser, setLoggedInUser] = useState(null);
    const { toasts, showToast, removeToast } = useToast();

    const refreshUser = () => {
        const user = getFromLocalStorage('loggedInUser');
        const isUserLogin = getFromLocalStorage('isLogin') === 'true';

        if (user && isUserLogin) {
            setLoggedInUser(user);
        } else {
            setLoggedInUser(null);
        }
    };

    useEffect(() => {
        refreshUser();
        window.addEventListener('loginSuccess', refreshUser);
        window.addEventListener('logoutSuccess', refreshUser);
        return () => {
            window.removeEventListener('loginSuccess', refreshUser);
            window.removeEventListener('logoutSuccess', refreshUser);
        };
    }, []);

    const getAllNews = () => {
        fetch('http://localhost:8080/news')
            .then(res => res.json())
            .then(data => setNews(data))
            .catch(error => console.error('Error fetching programs:', error));
    };

    useEffect(() => {
        getAllNews();
    }, []);

    const filteredAndSortedNews = news
        .filter(item => {
            const titleStr = typeof item.title === 'object' ? (item.title[i18n.language] || item.title.az || "") : (item.title || "");
            return titleStr.toLowerCase().includes(searchTerm.toLowerCase());
        })
        .sort((a, b) => {
            const dateA = new Date(a.date);
            const dateB = new Date(b.date);
            const likesA = Array.isArray(a.likes) ? a.likes.length : 0;
            const likesB = Array.isArray(b.likes) ? b.likes.length : 0;
            const commentsA = a.comments?.length || 0;
            const commentsB = b.comments?.length || 0;
            const ratingA = a.ratings?.length ? (a.ratings.reduce((acc, curr) => acc + curr.value, 0) / a.ratings.length) : 0;
            const ratingB = b.ratings?.length ? (b.ratings.reduce((acc, curr) => acc + curr.value, 0) / b.ratings.length) : 0;

            switch (sortOrder) {
                case 'newest': return dateB - dateA;
                case 'oldest': return dateA - dateB;
                case 'mostLiked': return likesB - likesA;
                case 'leastLiked': return likesA - likesB;
                case 'mostRated': return ratingB - ratingA;
                case 'mostCommented': return commentsB - commentsA;
                case 'leastCommented': return commentsA - commentsB;
                default: return 0;
            }
        });

    const handleLike = async (id, e) => {
        e.preventDefault();
        e.stopPropagation();
        if (!loggedInUser) return showToast(t('common.loginRequired'), 'remove', '👤');
        const isLiked = Array.isArray(news.find(n => n._id === id)?.likes) && (
            news.find(n => n._id === id).likes.includes(loggedInUser?._id) || 
            news.find(n => n._id === id).likes.includes(loggedInUser?.username)
        );
        try {
            const res = await fetch(`http://localhost:8080/news/${id}/like`, { 
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ user: loggedInUser.username, userId: loggedInUser._id })
            });
            if (res.ok) {
                getAllNews();
                if (isLiked) {
                    showToast(t('news.likeRemoved'), 'remove', '↩️');
                } else {
                    showToast(t('news.likeSuccess'), 'add', '👍');
                }
            }
        } catch (error) {
            console.error('Error liking news:', error);
        }
    };

    const handleUnlike = async (id, e) => {
        e.preventDefault();
        e.stopPropagation();
        if (!loggedInUser) return showToast(t('common.loginRequired'), 'remove', '👤');
        const isUnliked = Array.isArray(news.find(n => n._id === id)?.unlikes) && (
            news.find(n => n._id === id).unlikes.includes(loggedInUser?._id) || 
            news.find(n => n._id === id).unlikes.includes(loggedInUser?.username)
        );
        try {
            const res = await fetch(`http://localhost:8080/news/${id}/unlike`, { 
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ user: loggedInUser.username, userId: loggedInUser._id })
            });
            if (res.ok) {
                getAllNews();
                if (isUnliked) {
                    showToast(t('news.unlikeRemoved'), 'remove', '↩️');
                } else {
                    showToast(t('news.unlikeSuccess'), 'remove', '😟');
                }
            }
        } catch (error) {
            console.error('Error unliking news:', error);
        }
    };

    return (
        <div id='newsListingPage'>
            <div className="container main-news-container">
                <h1 className="news-section-title">{t('news.mainTitle')}</h1>
                <div className="news-layout">
                    {/* Sidebar Filters */}
                    <aside className="filters-sidebar">
                        <div className="filter-group">
                            <h3 className="filter-title">🔍 {t('news.filters')}</h3>
                            <div className="search-box">
                                <input 
                                    type="text" 
                                    placeholder={t('news.search')} 
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                />
                            </div>
                        </div>

                        <div className="filter-group">
                            <h3 className="filter-title">↕️ {t('news.sortBy')}</h3>
                            <select value={sortOrder} onChange={(e) => setSortOrder(e.target.value)} className="filter-select">
                                <option value="newest">{t('news.newest')}</option>
                                <option value="oldest">{t('news.oldest')}</option>
                                <option value="mostLiked">{t('news.mostLiked')}</option>
                                <option value="leastLiked">{t('news.leastLiked')}</option>
                                <option value="mostRated">{t('news.mostRated')}</option>
                                <option value="mostCommented">{t('news.mostCommented')}</option>
                                <option value="leastCommented">{t('news.leastCommented')}</option>
                            </select>
                        </div>
                    </aside>

                    {/* Main Content Area */}
                    <main className="news-content">
                        <div id='newsCard'>
                            {filteredAndSortedNews.length > 0 ? (
                                filteredAndSortedNews.map(item => {
                                    const avgRating = item.ratings?.length 
                                        ? (item.ratings.reduce((acc, curr) => acc + curr.value, 0) / item.ratings.length).toFixed(1)
                                        : 0;
                                    
                                    return (
                                        <div id='eachNewsCard' key={item._id} className="modern-news-card">
                                            <div className="news-image-wrapper" onClick={() => navigate(`/news/${item._id}`)} style={{cursor: 'pointer'}}>
                                                <img src={item.img} alt={typeof item.title === 'object' ? item.title.az : item.title} />
                                                <div className="news-date-badge">
                                                    {new Date(item.date).toLocaleDateString('az-AZ', { day: '2-digit', month: 'short' })}
                                                </div>
                                            </div>
                                            <div id='newsCardBody'>
                                                <h1 onClick={() => navigate(`/news/${item._id}`)} style={{cursor: 'pointer'}}>
                                                    {typeof item.title === 'object' ? (item.title[i18n.language] || item.title.az || "") : item.title}
                                                </h1>
                                                <p>{(typeof item.description === 'object' ? (item.description[i18n.language] || item.description.az || "") : (item.description || "")).slice(0, 100)}...</p>
                                                
                                                <div className="news-card-stats">
                                                    <div className="news-stat-item">
                                                        ⭐ <span>{avgRating} <small>({item.ratings?.length || 0})</small></span>
                                                    </div>
                                                    <div className="news-stat-item">
                                                        💬 <span>{item.comments?.length || 0}</span>
                                                    </div>
                                                </div>

                                                <div className="news-card-footer">
                                                    <button 
                                                        className={`interaction-btn like ${Array.isArray(item.likes) && (item.likes.includes(loggedInUser?._id) || item.likes.includes(loggedInUser?.username)) ? 'active' : ''}`} 
                                                        onClick={(e) => handleLike(item._id, e)}
                                                    >
                                                        👍 <span>{Array.isArray(item.likes) ? item.likes.length : 0}</span>
                                                    </button>
                                                    <button 
                                                        className={`interaction-btn unlike ${Array.isArray(item.unlikes) && (item.unlikes.includes(loggedInUser?._id) || item.unlikes.includes(loggedInUser?.username)) ? 'active' : ''}`} 
                                                    onClick={(e) => handleUnlike(item._id, e)}
                                                    >
                                                        👎 <span>{Array.isArray(item.unlikes) ? item.unlikes.length : 0}</span>
                                                    </button>
                                                </div>
                                            </div>
                                        </div>
                                    );
                                })
                            ) : (
                                <div className="no-news">
                                    <p>Heç bir xəbər tapılmadı.</p>
                                </div>
                            )}
                        </div>
                    </main>
                </div>
            </div>
            <Toast toasts={toasts} removeToast={removeToast} />
        </div>
    );
};

export default MainNews;
