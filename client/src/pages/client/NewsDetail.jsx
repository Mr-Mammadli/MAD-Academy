import React, { useEffect, useState } from 'react';
import { useParams, NavLink } from 'react-router-dom';
import { FaEdit, FaTrashAlt, FaCheck, FaTimes } from 'react-icons/fa';
import './CSS-ES/NewsDetail.css'; 
import { useTranslation } from 'react-i18next';
import Toast, { useToast } from '../../components/client/Toast';
import ConfirmModal from '../../components/client/ConfirmModal';

import { getFromLocalStorage } from '../../utils/storage';

const NewsDetail = () => {
    const { t, i18n } = useTranslation();
    const { id } = useParams(); 
    const { toasts, showToast, removeToast } = useToast();
    const [newsById, setNewsById] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [comment, setComment] = useState('');
    const [loggedInUser, setLoggedInUser] = useState(null);
    const [editingCommentId, setEditingCommentId] = useState(null);
    const [editCommentText, setEditCommentText] = useState('');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [commentIdToDelete, setCommentIdToDelete] = useState(null);

    const refreshUser = (forceUser = null) => {
        if (forceUser) {
            setLoggedInUser(forceUser);
            return;
        }
        const user = getFromLocalStorage('loggedInUser');
        const isUserLogin = getFromLocalStorage('isLogin') === 'true';
        setLoggedInUser(user && isUserLogin ? user : null);
    };

    useEffect(() => {
        window.scrollTo(0, 0);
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

    const fetchNewsDetail = async () => {
        try {
            const response = await fetch(`http://localhost:8080/news/${id}`);
            if (!response.ok) throw new Error('Failed to fetch news');
            const news = await response.json();
            setNewsById(news);
        } catch (error) {
            setError(error.message);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchNewsDetail();
    }, [id]); 

    const handleLike = async () => {
        if (!loggedInUser) return showToast(t('common.loginRequired'), 'remove', '👤');
        const isLiked = Array.isArray(newsById.likes) && (
            newsById.likes.includes(loggedInUser?._id) || newsById.likes.includes(loggedInUser?.username)
        );
        try {
            const res = await fetch(`http://localhost:8080/news/${id}/like`, { 
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ user: loggedInUser.username, userId: loggedInUser._id })
            });
            if (res.ok) {
                fetchNewsDetail();
                if (isLiked) {
                    showToast(t('news.likeRemoved'), 'remove', '↩️');
                } else {
                    showToast(t('news.likeSuccess'), 'add', '👍');
                }
            }
        } catch (error) {
            console.error('Error:', error);
        }
    };

    const handleUnlike = async () => {
        if (!loggedInUser) return showToast(t('common.loginRequired'), 'remove', '👤');
        const isUnliked = Array.isArray(newsById.unlikes) && (
            newsById.unlikes.includes(loggedInUser?._id) || newsById.unlikes.includes(loggedInUser?.username)
        );
        try {
            const res = await fetch(`http://localhost:8080/news/${id}/unlike`, { 
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ user: loggedInUser.username, userId: loggedInUser._id })
            });
            if (res.ok) {
                fetchNewsDetail();
                if (isUnliked) {
                    showToast(t('news.unlikeRemoved'), 'remove', '↩️');
                } else {
                    showToast(t('news.unlikeSuccess'), 'remove', '😟');
                }
            }
        } catch (error) {
            console.error('Error:', error);
        }
    };

    const handleComment = async (e) => {
        e.preventDefault();
        if (!loggedInUser) return showToast(t('common.loginRequired'), 'remove', '👤');
        if (!comment.trim()) return;

        try {
            const res = await fetch(`http://localhost:8080/news/${id}/comment`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ user: loggedInUser.username, userId: loggedInUser._id, text: comment })
            });
            if (res.ok) {
                setComment('');
                fetchNewsDetail();
                showToast(t('news.commentSuccess'), 'add', '✅');
            }
        } catch (error) {
            console.error('Error:', error);
        }
    };

    const handleRate = async (value) => {
        if (!loggedInUser) return showToast(t('common.loginRequired'), 'remove', '👤');
        try {
            const res = await fetch(`http://localhost:8080/news/${id}/rate`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ user: loggedInUser.username, userId: loggedInUser._id, value })
            });
            if (res.ok) {
                fetchNewsDetail();
                showToast(t('news.rateSuccess', { value }), 'add', '⭐');
            }
        } catch (error) {
            console.error('Error:', error);
        }
    };

    const handleDeleteComment = (commentId) => {
        setCommentIdToDelete(commentId);
        setIsModalOpen(true);
    };

    const confirmDeleteComment = async () => {
        if (!commentIdToDelete) return;
        try {
            const res = await fetch(`http://localhost:8080/news/${id}/comments/${commentIdToDelete}`, {
                method: 'DELETE'
            });
            if (res.ok) {
                fetchNewsDetail();
                showToast(t('admin.deletedSuccess'), 'add', '🗑️');
                setIsModalOpen(false);
                setCommentIdToDelete(null);
            }
        } catch (error) {
            console.error(error);
        }
    };

    const handleUpdateComment = async (commentId) => {
        if (!editCommentText.trim()) return;
        try {
            const res = await fetch(`http://localhost:8080/news/${id}/comments/${commentId}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ text: editCommentText })
            });
            if (res.ok) {
                setEditingCommentId(null);
                fetchNewsDetail();
                showToast(t('admin.updatedSuccess'), 'add', '📝');
            }
        } catch (error) {
            console.error(error);
        }
    };

    const averageRating = newsById?.ratings?.length 
        ? (newsById.ratings.reduce((acc, curr) => acc + curr.value, 0) / newsById.ratings.length).toFixed(1)
        : 0;

    if (loading) return <div className="loading-spinner">{t('common.loading')}</div>;
    if (error) return <div className="error-message">{t('common.error', { message: error })}</div>;

    return (
        <div className='newsDetailContainer'>
            <div className="news-detail-hero">
                <img src={newsById.img} alt={typeof newsById.title === 'object' ? newsById.title.az : newsById.title} />
                <div className="hero-overlay">
                    <div className="container">
                        <h1>{typeof newsById.title === 'object' ? (newsById.title[i18n.language] || newsById.title.az || "") : newsById.title}</h1>
                        <div className="news-meta-info">
                            <span>📅 {new Date(newsById.date).toLocaleDateString()}</span>
                            <span>⭐ {averageRating} / 10 ({newsById.ratings?.length || 0} {t('news.reviews')})</span>
                            <span>👍 {Array.isArray(newsById.likes) ? newsById.likes.length : 0} {t('news.likes')}</span>
                            <span>👎 {Array.isArray(newsById.unlikes) ? newsById.unlikes.length : 0} {t('news.unlikes')}</span>
                            <span>💬 {newsById.comments?.length || 0} {t('news.comments')}</span>
                        </div>
                    </div>
                </div>
            </div>

            <div className="container modern-news-detail">
                <div className='newsDetailMain'>
                    <div className="news-content-card">
                        <div className="content-text">{typeof newsById.description === 'object' ? (newsById.description[i18n.language] || newsById.description.az || "") : newsById.description}</div>
                        
                        <div className="detail-interactions">
                            <div className="detail-likes">
                                <button className={`interaction-btn like large ${Array.isArray(newsById.likes) && (newsById.likes.includes(loggedInUser?._id) || newsById.likes.includes(loggedInUser?.username)) ? 'active' : ''}`} onClick={handleLike}>
                                    <span style={{fontSize: '22px'}}>👍</span> <span>{Array.isArray(newsById.likes) ? newsById.likes.length : 0}</span>
                                </button>
                                <button className={`interaction-btn unlike large ${Array.isArray(newsById.unlikes) && (newsById.unlikes.includes(loggedInUser?._id) || newsById.unlikes.includes(loggedInUser?.username)) ? 'active' : ''}`} onClick={handleUnlike}>
                                    <span style={{fontSize: '22px'}}>👎</span> <span>{Array.isArray(newsById.unlikes) ? newsById.unlikes.length : 0}</span>
                                </button>
                            </div>

                            <div className="rating-compact-vertical">
                                <span className="rating-label-top">{t('news.ratingTitle')}</span>
                                <div className="rating-nums">
                                    {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((num) => (
                                        <div 
                                            key={num} 
                                            className="rate-item"
                                            onClick={() => handleRate(num)}
                                        >
                                            <div 
                                                className={`rate-bar ${num <= (newsById.ratings?.find(r => (loggedInUser?._id && r.userId === loggedInUser._id) || (!r.userId && r.user === loggedInUser?.username))?.value || 0) ? 'active' : ''}`}
                                                style={{ 
                                                    height: num === 1 ? '4px' : `${num * 7 + 3}px`,
                                                    minHeight: '4px'
                                                }}
                                            ></div>
                                            <span className="rate-num-label">{num}</span>
                                        </div>
                                    ))}
                                    <div className="rating-score">⭐ {averageRating}</div>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="comments-sidebar">
                        <h3>💬 {t('news.commentsTitle')} ({newsById.comments?.length || 0})</h3>
                        
                        <form className="comment-form" onSubmit={handleComment}>
                            <textarea 
                                placeholder={loggedInUser ? t('news.commentPlaceholder') : t('news.loginToComment')} 
                                value={comment}
                                onChange={(e) => setComment(e.target.value)}
                                disabled={!loggedInUser}
                            ></textarea>
                            <button type="submit" disabled={!loggedInUser || !comment.trim()}>{t('common.submit')}</button>
                        </form>

                        <div className="comments-list">
                            {newsById.comments?.length > 0 ? (
                                newsById.comments.slice().reverse().map((c, i) => (
                                    <div className="comment-item" key={i}>
                                        <div className="comment-user">
                                            <span className="user-icon">👤</span>
                                            <strong>@{c.user}</strong>
                                            <small>{new Date(c.date).toLocaleDateString()}</small>
                                        </div>
                                        <div className="comment-body-row">
                                            {editingCommentId === c._id ? (
                                                <div className="edit-comment-container">
                                                    <textarea 
                                                        value={editCommentText} 
                                                        onChange={(e) => setEditCommentText(e.target.value)}
                                                        className="edit-comment-textarea"
                                                    />
                                                    <div className="edit-actions">
                                                        <button className="btn-small btn-save-edit" onClick={() => handleUpdateComment(c._id)}><FaCheck /></button>
                                                        <button className="btn-small btn-cancel-edit" onClick={() => setEditingCommentId(null)}><FaTimes /></button>
                                                    </div>
                                                </div>
                                            ) : (
                                                <div style={{ flex: 1 }}>
                                                    <strong className="commenter-name">
                                                        {c.user === 'Silinmiş İstifadəçi' ? t('common.deletedUser') : c.user}
                                                    </strong>
                                                    <p className="comment-text">{c.text}</p>
                                                    {loggedInUser && (loggedInUser._id === c.userId || (!c.userId && loggedInUser.username === c.user)) && (
                                                        <div className="comment-actions">
                                                            <button 
                                                                className="btn-small btn-edit-comment" 
                                                                onClick={() => {
                                                                    setEditingCommentId(c._id);
                                                                    setEditCommentText(c.text);
                                                                }}
                                                                title={t('admin.update')}
                                                            >
                                                                <FaEdit />
                                                            </button>
                                                            <button 
                                                                className="btn-small btn-delete-comment" 
                                                                onClick={() => handleDeleteComment(c._id)}
                                                                title={t('admin.delete')}
                                                            >
                                                                <FaTrashAlt />
                                                            </button>
                                                        </div>
                                                    )}
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                ))
                            ) : (
                                <p className="no-comments">Hələ ki, şərh yazılmayıb.</p>
                            )}
                        </div>
                    </div>
                </div>
                <div className="news-detail-back-container">
                    <NavLink to="/news" className="back-btn-bottom">← {t('common.goBack')}</NavLink>
                </div>
            </div>
            <ConfirmModal 
                isOpen={isModalOpen}
                title={t('admin.deleteConfirmTitle')}
                message={t('news.deleteConfirmComment', { defaultValue: 'Yorumunuzu silmək istədiyinizə əminsiniz?' })}
                onConfirm={confirmDeleteComment}
                onCancel={() => setIsModalOpen(false)}
            />
            <Toast toasts={toasts} removeToast={removeToast} />
        </div>
    );
};

export default NewsDetail;
