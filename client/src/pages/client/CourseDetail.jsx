import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { FaStar, FaArrowLeft, FaShoppingCart, FaHeart, FaRegHeart, FaTag, FaEdit, FaTrashAlt, FaCheck, FaTimes, FaClock, FaUserFriends, FaShoppingBag, FaCommentAlt } from 'react-icons/fa';
import { useTranslation } from 'react-i18next';
import './CourseDetail.css';
import Toast, { useToast } from '../../components/client/Toast';
import ConfirmModal from '../../components/client/ConfirmModal';

import { getFromLocalStorage, saveToLocalStorage } from '../../utils/storage';

const CourseDetail = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const { t, i18n } = useTranslation();
    const { toasts, showToast, removeToast } = useToast();

    const [course, setCourse] = useState(null);
    const [teacher, setTeacher] = useState(null);
    const [loading, setLoading] = useState(true);
    const [hoverStar, setHoverStar] = useState(0);
    const [comment, setComment] = useState('');
    const [editingReviewId, setEditingReviewId] = useState(null);
    const [editReviewText, setEditReviewText] = useState('');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [reviewIdToDelete, setReviewIdToDelete] = useState(null);

    const [loggedInUser, setLoggedInUser] = useState(null);

    const dispatchUserUpdate = (updatedUser) => {
        window.dispatchEvent(new CustomEvent('userStateChanged', { detail: { user: updatedUser } }));
    };

    const refreshUser = (forceUser = null) => {
        if (forceUser) {
            setLoggedInUser(forceUser);
            return;
        }
        const userObj = getFromLocalStorage('loggedInUser');
        const isUserLogin = getFromLocalStorage('isLogin') === 'true';
        setLoggedInUser(userObj && isUserLogin ? userObj : null);
    };

    useEffect(() => {
        window.scrollTo(0, 0);
        refreshUser();

        fetch(`http://localhost:8080/courses/${id}`)
            .then(res => res.json())
            .then(data => {
                setCourse(data);
                if (data.teacherId) {
                    fetch(`http://localhost:8080/teachers/${data.teacherId}`)
                        .then(res => res.json())
                        .then(tData => setTeacher(tData))
                        .catch(err => console.error('Teacher fetch error:', err));
                }
                setLoading(false);
            })
            .catch(() => setLoading(false));

        const handleSync = (e) => refreshUser(e.detail?.user);

        window.addEventListener('loginSuccess', () => refreshUser());
        window.addEventListener('logoutSuccess', () => refreshUser());
        window.addEventListener('userStateChanged', handleSync);
        return () => {
            window.removeEventListener('loginSuccess', () => refreshUser());
            window.removeEventListener('logoutSuccess', () => refreshUser());
            window.removeEventListener('userStateChanged', handleSync);
        };
    }, [id]);


    const avgRating = course?.ratings?.length
        ? (course.ratings.reduce((a, b) => a + b.stars, 0) / course.ratings.length).toFixed(1)
        : "0.0";
    const ratingCount = course?.ratings?.length || 0;

    // Find current user's rating
    const userId = loggedInUser?._id || loggedInUser?.id || null;
    const userRating = userId
        ? (course?.ratings?.find(r => String(r.userId) === String(userId))?.stars || 0)
        : 0;

    const handleRate = async (stars) => {
        const userId = loggedInUser?._id || loggedInUser?.id;
        if (!loggedInUser || !userId) return showToast(t('common.loginRequired', { defaultValue: 'Daxil olmaq lazımdır!' }), 'remove', '👤');
        const res = await fetch(`http://localhost:8080/courses/${id}/rate`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ userId, stars })
        });
        if (res.ok) {
            const updated = await res.json();
            setCourse(updated);
            showToast(t('courses.rateSuccess', { stars }), 'add', '⭐');
        }
    };

    const handleReview = async (e) => {
        e.preventDefault();
        const userId = loggedInUser?._id || loggedInUser?.id;
        if (!loggedInUser || !userId) return showToast(t('common.loginRequired', { defaultValue: 'Daxil olmaq lazımdır!' }), 'remove', '👤');
        if (!comment.trim()) return;

        const res = await fetch(`http://localhost:8080/courses/${id}/review`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ userId, username: loggedInUser.username, comment })
        });
        if (res.ok) {
            const updated = await res.json();
            setCourse(updated);
            setComment('');
            showToast(t('courses.reviewSuccess'), 'add', '💬');
        }
    };

    const handleDeleteReview = (reviewId) => {
        setReviewIdToDelete(reviewId);
        setIsModalOpen(true);
    };

    const confirmDeleteReview = async () => {
        if (!reviewIdToDelete) return;
        try {
            const res = await fetch(`http://localhost:8080/courses/${id}/reviews/${reviewIdToDelete}`, {
                method: 'DELETE'
            });
            if (res.ok) {
                const updated = await res.json();
                setCourse(updated);
                showToast(t('admin.deletedSuccess'), 'add', '🗑️');
                setIsModalOpen(false);
                setReviewIdToDelete(null);
            }
        } catch (error) {
            console.error(error);
        }
    };

    const handleUpdateReview = async (reviewId) => {
        if (!editReviewText.trim()) return;
        try {
            const res = await fetch(`http://localhost:8080/courses/${id}/reviews/${reviewId}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ comment: editReviewText })
            });
            if (res.ok) {
                const updated = await res.json();
                setCourse(updated);
                setEditingReviewId(null);
                showToast(t('admin.updatedSuccess'), 'add', '📝');
            }
        } catch (error) {
            console.error(error);
        }
    };

    const handleCartToggle = () => {
        const userId = loggedInUser?._id || loggedInUser?.id;
        if (!loggedInUser || !userId) return showToast(t('common.loginRequired', { defaultValue: 'Daxil olmaq lazımdır!' }), 'remove', '👤');
        
        const updatedCart = loggedInUser.cart ? { ...loggedInUser.cart } : {};
        if (updatedCart[course._id]) {
            delete updatedCart[course._id];
            showToast(t('cart.cartRemoved'), 'remove', '🗑️');
        } else {
            updatedCart[course._id] = { ...course, count: 1 };
            showToast(t('cart.cartAdded'), 'add', '🛒');
        }

        const updatedUser = { ...loggedInUser, cart: updatedCart };
        // Optimistic
        setLoggedInUser(updatedUser);
        saveToLocalStorage('loggedInUser', updatedUser);
        dispatchUserUpdate(updatedUser);

        fetch(`http://localhost:8080/users/${userId}`, {
            method: 'PUT', headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ cart: updatedCart })
        })
        .then(res => res.ok ? res.json() : Promise.reject('Update failed'))
        .then(data => {
            setLoggedInUser(data);
            saveToLocalStorage('loggedInUser', data);
        })
        .catch(err => console.error('Cart toggle failed:', err));
    };

    const handleFavToggle = () => {
        const userId = loggedInUser?._id || loggedInUser?.id;
        if (!loggedInUser || !userId) return showToast(t('common.loginRequired', { defaultValue: 'Daxil olmaq lazımdır!' }), 'remove', '👤');
        
        const updatedFavs = loggedInUser.favs ? { ...loggedInUser.favs } : {};
        if (updatedFavs[course._id]) {
            delete updatedFavs[course._id];
            showToast(t('favs.favRemoved'), 'remove', '🗑️');
        } else {
            updatedFavs[course._id] = course;
            showToast(t('favs.favAdded'), 'add', '❤️');
        }

        const updatedUser = { ...loggedInUser, favs: updatedFavs };
        // Optimistic
        setLoggedInUser(updatedUser);
        saveToLocalStorage('loggedInUser', updatedUser);
        dispatchUserUpdate(updatedUser);

        fetch(`http://localhost:8080/users/${userId}`, {
            method: 'PUT', headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ favs: updatedFavs })
        })
        .then(res => res.ok ? res.json() : Promise.reject('Update failed'))
        .then(data => {
            setLoggedInUser(data);
            saveToLocalStorage('loggedInUser', data);
        })
        .catch(err => console.error('Fav toggle failed:', err));
    };

    if (loading) return <div className="cd-loading">⏳ Yüklənir...</div>;
    if (!course) return <div className="cd-loading">Kurs tapılmadı.</div>;

    return (
        <>
        {/* HERO */}
        <div className="cd-hero">
            <img src={course.img} alt={course.title} className="cd-hero-img" />
            <div className="cd-hero-content">
                <span className="cd-badge"><FaTag style={{marginRight:6}} />{t('navbar.courses')}</span>
                <h1 className="cd-hero-title">{typeof course.title === 'object' ? (course.title[i18n.language] || course.title.az || course.title.en || "") : course.title}</h1>
                <div className="cd-hero-meta">
                    <span><FaStar color="#e6af2e" /> {avgRating} / 5</span>
                    <span><FaCommentAlt color="#e6af2e" /> {ratingCount} {t('teacher.reviews')}</span>
                    <span><FaClock color="#e6af2e" /> {course.duration || 0} {t('courses.hoursUnit')}</span>
                    <span><FaShoppingBag color="#e6af2e" /> {course.purchaseCount || 0} {t('courses.purchasedUnit')}</span>
                    {course.salePrice ? (
                        <span className="cd-hero-price-wrap">
                            <span className="cd-hero-old-price">${course.price}</span>
                            <span className="cd-hero-new-price">${course.salePrice}</span>
                        </span>
                    ) : (
                        <span><FaTag color="#e6af2e" /> ${course.price}</span>
                    )}
                </div>
            </div>
        </div>

        {/* BODY */}
        <div className="cd-body">
            <div className="cd-layout">

                {/* ── Left: Main Content ── */}
                <div className="cd-main">
                    <div className="cd-section">
                        <h2 className="cd-section-title">📖 {t('courses.aboutTitle', { defaultValue: 'Kurs Haqqında' })}</h2>
                        <p className="cd-desc-text">{typeof course.description === 'object' ? (course.description[i18n.language] || course.description.az || course.description.en || "") : course.description}</p>
                    </div>

                    <div className="cd-section">
                        <h2 className="cd-section-title">⭐ {t('courses.rateTitle', { defaultValue: 'Kursu Qiymətləndir' })}</h2>
                        <div className="cd-stars">
                            {[1,2,3,4,5].map(s => (
                                <FaStar
                                    key={s}
                                    size={36}
                                    color={hoverStar >= s || Number(avgRating) >= s ? '#e6af2e' : '#e0e0e0'}
                                    onMouseEnter={() => setHoverStar(s)}
                                    onMouseLeave={() => setHoverStar(0)}
                                    onClick={() => handleRate(s)}
                                    style={{ cursor: 'pointer', transition: 'transform 0.2s', transform: hoverStar >= s ? 'scale(1.3)' : 'scale(1)' }}
                                />
                            ))}
                            <span className="cd-rating-info">
                                {avgRating} / 5 &nbsp;·&nbsp; {ratingCount} {t('teacher.reviews', { defaultValue: 'rey' })}
                            </span>
                        </div>
                        {userRating > 0 && (
                            <div className="cd-my-rating">
                                {t('teacher.yourRating', { defaultValue: 'Sizin qiymətiniz' })}: {userRating} ⭐ ({t('teacher.clickToChange', { defaultValue: 'dəyişmək üçün yenidən klikləyin' })})
                            </div>
                        )}
                    </div>

                    {/* Review Form */}
                    <div className="cd-section">
                        <h2 className="cd-section-title">💬 {t('teacher.writeReview', { defaultValue: 'Yorum Yaz' })}</h2>
                        <form className="cd-review-form" onSubmit={handleReview}>
                            <textarea
                                className="cd-textarea"
                                placeholder={t('courses.reviewPlaceholder', { defaultValue: 'Kurs haqqında fikirlərinizi paylaşın...' })}
                                value={comment}
                                onChange={e => setComment(e.target.value)}
                                rows={4}
                            />
                            <button type="submit" className="cd-submit-btn">
                                {t('teacher.sendReview', { defaultValue: 'Göndər' })}
                            </button>
                        </form>
                    </div>

                    {/* Reviews List */}
                    <div className="cd-section">
                        <h2 className="cd-section-title">📝 {t('teacher.allReviews', { defaultValue: 'Bütün Yorumlar' })} ({course.reviews?.length || 0})</h2>
                        {course.reviews?.length === 0 && (
                            <p className="cd-no-reviews">{t('teacher.noReviews', { defaultValue: 'Hələ heç bir yorum yoxdur.' })}</p>
                        )}
                        <div className="cd-reviews-list">
                            {[...(course.reviews || [])].reverse().map((rev, i) => (
                                <div className="cd-review-card" key={i}>
                                    <div className="cd-review-header">
                                        <div className="cd-reviewer-avatar">
                                            {rev.username?.[0]?.toUpperCase() || 'U'}
                                        </div>
                                        <div style={{ flex: 1 }}>
                                            <strong className="cd-reviewer-name">
                                                {rev.username === 'Silinmiş İstifadəçi' ? t('common.deletedUser') : rev.username}
                                            </strong>
                                            <span className="cd-review-date">
                                                {rev.createdAt ? new Date(rev.createdAt).toLocaleDateString() : ''}
                                            </span>
                                        </div>
                                        {(loggedInUser?._id === rev.userId || loggedInUser?.id === rev.userId) && editingReviewId !== rev._id && (
                                            <div className="cd-review-actions">
                                                <button 
                                                    className="cd-btn-small cd-btn-edit" 
                                                    onClick={() => {
                                                        setEditingReviewId(rev._id);
                                                        setEditReviewText(rev.comment);
                                                    }}
                                                    title={t('admin.update')}
                                                >
                                                    <FaEdit />
                                                </button>
                                                <button 
                                                    className="cd-btn-small cd-btn-delete" 
                                                    onClick={() => handleDeleteReview(rev._id)}
                                                    title={t('admin.delete')}
                                                >
                                                    <FaTrashAlt />
                                                </button>
                                            </div>
                                        )}
                                    </div>
                                    {editingReviewId === rev._id ? (
                                        <div className="cd-edit-review-container">
                                            <textarea 
                                                value={editReviewText} 
                                                onChange={(e) => setEditReviewText(e.target.value)}
                                                className="cd-edit-textarea"
                                            />
                                            <div className="cd-edit-actions">
                                                <button className="cd-btn-small cd-btn-save" onClick={() => handleUpdateReview(rev._id)}><FaCheck /></button>
                                                <button className="cd-btn-small cd-btn-cancel" onClick={() => setEditingReviewId(null)}><FaTimes /></button>
                                            </div>
                                        </div>
                                    ) : (
                                        <>
                                            <p className="cd-review-text">{rev.comment}</p>
                                            {rev.adminReply && (
                                                <div className="cd-admin-reply">
                                                    <div className="cd-admin-reply-header">
                                                        <span className="cd-admin-badge">Admin</span>
                                                        <span className="cd-reply-title">{t('admin.replyTitle') || 'Admin Cavabı'}</span>
                                                    </div>
                                                    <p className="cd-reply-text">{rev.adminReply}</p>
                                                </div>
                                            )}
                                        </>
                                    )}
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Move Back Button to Bottom */}
                    <div className="cd-back-wrap">
                        <button className="cd-back-btn-below" onClick={() => navigate(-1)}>
                            <FaArrowLeft /> {t('common.back', { defaultValue: 'Geri' })}
                        </button>
                    </div>
                </div>

                {/* ── Right: Sidebar ── */}
                <div className="cd-sidebar">
                    <div className="cd-price-card">
                        <div className="cd-card-img-wrap">
                            <img src={course.img} alt={course.title} className="cd-card-img" />
                            {course.salePrice ? (
                                <div className="cd-price-overlay sale">
                                    <span className="old">${course.price}</span>
                                    <span className="new">${course.salePrice}</span>
                                </div>
                            ) : (
                                <span className="cd-price-overlay">${course.price}</span>
                            )}
                        </div>
                        <div className="cd-card-body">
                            <button
                                className={`cd-add-cart-btn${loggedInUser?.cart?.[course._id] ? ' in-cart' : ''}`}
                                onClick={handleCartToggle}
                            >
                                <FaShoppingCart />
                                {loggedInUser?.cart?.[course._id]
                                    ? t('courses.removeFromCart', { defaultValue: 'Səbətdən Sil' })
                                    : t('courses.addToCart', { defaultValue: 'Səbətə Əlavə Et' })
                                }
                            </button>
                            <button
                                className={`cd-add-fav-btn${loggedInUser?.favs?.[course._id] ? ' is-fav' : ''}`}
                                onClick={handleFavToggle}
                            >
                                {loggedInUser?.favs?.[course._id] ? <FaHeart /> : <FaRegHeart />}
                                {loggedInUser?.favs?.[course._id]
                                    ? t('favs.removeFromFav', { defaultValue: 'Sevimlilərden Sil' })
                                    : t('favs.addToFav', { defaultValue: 'Sevimlilere Əlavə Et' })
                                }
                            </button>

                            <div className="cd-card-details">
                                <div className="cd-detail-row">
                                    <span className="cd-detail-label">💰 {t('courses.price', { defaultValue: 'Qiymət' })}</span>
                                    <span className="cd-detail-value">
                                        {course.salePrice ? (
                                            <>
                                                <span style={{textDecoration: 'line-through', fontSize: '0.8em', marginRight: '5px'}}>${course.price}</span>
                                                <span style={{color: '#e67e22'}}>${course.salePrice}</span>
                                            </>
                                        ) : `$${course.price}`}
                                    </span>
                                </div>
                                <div className="cd-detail-row">
                                    <span className="cd-detail-label">⏳ {t('admin.duration', { defaultValue: 'Müddət' })}</span>
                                    <span className="cd-detail-value">{course.duration || 0} {t('courses.hoursUnit')}</span>
                                </div>
                                <div className="cd-detail-row">
                                    <span className="cd-detail-label"><FaShoppingBag style={{marginRight: 8}} /> {t('admin.purchaseCount', { defaultValue: 'Satış Sayı' })}</span>
                                    <span className="cd-detail-value">{course.purchaseCount || 0}</span>
                                </div>
                                <div className="cd-detail-row">
                                    <span className="cd-detail-label">⭐ {t('courses.rating', { defaultValue: 'Reytinq' })}</span>
                                    <span className="cd-detail-value">{avgRating} / 5</span>
                                </div>
                                <div className="cd-detail-row">
                                    <span className="cd-detail-label"><FaCommentAlt style={{marginRight: 8}} /> {t('teacher.reviews')}</span>
                                    <span className="cd-detail-value">{ratingCount}</span>
                                </div>
                                {teacher && (
                                    <div className="cd-detail-row" style={{cursor: 'pointer'}} onClick={() => navigate(`/teachers/${teacher._id}`)}>
                                        <span className="cd-detail-label">👨‍🏫 {t('courses.instructor', { defaultValue: 'Tədrisçi' })}</span>
                                        <span className="cd-detail-value" style={{color: '#e67e22', fontWeight: 'bold'}}>{teacher.name} {teacher.lastName || ''}</span>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </div>

            </div>
        </div>

        <Toast toasts={toasts} removeToast={removeToast} />
        <ConfirmModal 
            isOpen={isModalOpen}
            title={t('admin.deleteConfirmTitle')}
            message={t('courses.deleteConfirmReview', { defaultValue: 'Yorumunuzu silmək istədiyinizə əminsiniz?' })}
            onConfirm={confirmDeleteReview}
            onCancel={() => setIsModalOpen(false)}
        />
        </>
    );
};

export default CourseDetail;
