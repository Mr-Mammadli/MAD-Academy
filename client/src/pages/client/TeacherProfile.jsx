import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { FaStar, FaArrowLeft, FaUserCircle, FaEnvelope, FaPhoneAlt, FaEdit, FaTrashAlt, FaCheck, FaTimes } from 'react-icons/fa';
import { useTranslation } from 'react-i18next';
import './TeacherProfile.css';
import Toast, { useToast } from '../../components/client/Toast';
import ConfirmModal from '../../components/client/ConfirmModal';

import { getFromLocalStorage } from '../../utils/storage';

const TeacherProfile = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const { t, i18n } = useTranslation();
    const { toasts, showToast, removeToast } = useToast();

    const [teacher, setTeacher] = useState(null);
    const [courses, setCourses] = useState([]);
    const [hoverStar, setHoverStar] = useState(0);
    const [comment, setComment] = useState('');
    const [loading, setLoading] = useState(true);
    const [editingReviewId, setEditingReviewId] = useState(null);
    const [editReviewText, setEditReviewText] = useState('');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [reviewIdToDelete, setReviewIdToDelete] = useState(null);

    const [loggedInUser, setLoggedInUser] = useState(null);

    const refreshUser = (forceUser = null) => {
        if (forceUser) {
            setLoggedInUser(forceUser);
            return;
        }
        const user = getFromLocalStorage('loggedInUser');
        const isUserLogin = getFromLocalStorage('isLogin') === 'true';
        setLoggedInUser(user && isUserLogin ? user : null);
    };

    const userId = loggedInUser?._id || loggedInUser?.id || null;

    const fetchTeacher = async () => {
        try {
            const res = await fetch(`http://localhost:8080/teachers/${id}`);
            const data = await res.json();
            setTeacher(data);
        } catch (e) {
            console.error(e);
        } finally {
            setLoading(false);
        }
    };

    const fetchCourses = async () => {
        try {
            const res = await fetch(`http://localhost:8080/courses`);
            const data = await res.json();
            // Filter courses taught by this teacher
            const teacherCourses = data.filter(c => c.teacherId === id);
            setCourses(teacherCourses);
        } catch (e) {
            console.error('Courses fetch error:', e);
        }
    };

    useEffect(() => {
        refreshUser();
        fetchTeacher();
        fetchCourses();
        window.scrollTo(0, 0);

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

    const avgRating = teacher?.ratings?.length
        ? (teacher.ratings.reduce((a, b) => a + b.stars, 0) / teacher.ratings.length).toFixed(1)
        : 0;
    const ratingCount = teacher?.ratings?.length || 0;

    // Find current user's rating — compare both as strings
    const userRating = userId
        ? (teacher?.ratings?.find(r => String(r.userId) === String(userId))?.stars || 0)
        : 0;

    const handleRate = async (stars) => {
        if (!loggedInUser || !userId) {
            return showToast(t('common.loginRequired', { defaultValue: 'Daxil olmaq lazımdır!' }), 'remove', '👤');
        }
        try {
            const res = await fetch(`http://localhost:8080/teachers/${id}/rate`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ userId: String(userId), stars })
            });
            if (res.ok) {
                const updated = await res.json();
                setTeacher(updated);
                showToast(`${stars} ⭐ qiymətiniz qeyd edildi!`, 'add', '⭐');
            }
        } catch (err) {
            console.error('Rate error:', err);
        }
    };

    const handleReview = async (e) => {
        e.preventDefault();
        if (!loggedInUser || !userId) return showToast(t('common.loginRequired', { defaultValue: 'Daxil olmaq lazımdır!' }), 'remove', '👤');
        if (!comment.trim()) return;
        try {
            const res = await fetch(`http://localhost:8080/teachers/${id}/review`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    userId: String(userId),
                    username: loggedInUser.username || loggedInUser.name || loggedInUser.email || 'İstifadəçi',
                    comment
                })
            });
            if (res.ok) {
                const updated = await res.json();
                setTeacher(updated);
                setComment('');
                showToast('Yorumunuz uğurla göndərildi! ✅', 'add', '💬');
            }
        } catch (err) {
            console.error('Review error:', err);
        }
    };

    const handleDeleteReview = (reviewId) => {
        setReviewIdToDelete(reviewId);
        setIsModalOpen(true);
    };

    const confirmDeleteReview = async () => {
        if (!reviewIdToDelete) return;
        try {
            const res = await fetch(`http://localhost:8080/teachers/${id}/reviews/${reviewIdToDelete}`, {
                method: 'DELETE'
            });
            if (res.ok) {
                const updated = await res.json();
                setTeacher(updated);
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
            const res = await fetch(`http://localhost:8080/teachers/${id}/reviews/${reviewId}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ comment: editReviewText })
            });
            if (res.ok) {
                const updated = await res.json();
                setTeacher(updated);
                setEditingReviewId(null);
                showToast(t('admin.updatedSuccess'), 'add', '📝');
            }
        } catch (error) {
            console.error(error);
        }
    };

    if (loading) return <div className="tp-loading">Yüklənir...</div>;
    if (!teacher) return <div className="tp-loading">Müəllim tapılmadı.</div>;

    return (
        <div className="tp-page-wrapper">
            {/* HERO BANNER */}
            <div className="tp-hero-banner" style={{ background: `linear-gradient(rgba(0,0,0,0.55), rgba(0,0,0,0.55)), url(https://images.unsplash.com/photo-1524178232363-1fb2b075b655?ixlib=rb-4.0.3&auto=format&fit=crop&w=1470&q=80)` }}>
                <div className="tp-hero-banner-content">
                    <h1>{t('teachers.profileTitle', { defaultValue: 'Müəllim profili' })}</h1>
                </div>
            </div>

            <div className="tp-container">

            {/* Hero Card */}
            <div className="tp-hero">
                <div className="tp-hero-img-wrap">
                    <img src={teacher.img} alt={`${teacher.name} ${teacher.lastName || ''}`} className="tp-hero-img" />
                </div>
                <div className="tp-hero-info">
                    <h1 className="tp-name">{teacher.name} {teacher.lastName || ''}</h1>
                    <p className="tp-subject">🎓 {t('teachers.subject', { defaultValue: 'Fənn' })}: <strong>{typeof teacher.subject === 'object' ? (teacher.subject[i18n.language] || teacher.subject.az || teacher.subject.en || "") : teacher.subject}</strong></p>
                    <p className="tp-exp">⏳ {t('teachers.experience', { defaultValue: 'Təcrübə' })}: <strong>{teacher.experience} {t('common.years', { defaultValue: 'il' })}</strong></p>
                    
                    {/* Contact Info */}
                    {(teacher.email || teacher.phone) && (
                        <div className="tp-contact-info-list">
                            {teacher.email && (
                            <a href={`mailto:${teacher.email}`} className="tp-contact-item" title="E-poçt göndər">
                                <FaEnvelope /> {teacher.email}
                            </a>
                            )}
                            {teacher.phone && (
                            <a href={`tel:${teacher.phone}`} className="tp-contact-item" title="Zəng et">
                                <FaPhoneAlt /> {teacher.phone}
                            </a>
                            )}
                        </div>
                    )}

                    <p className="tp-desc">{typeof teacher.description === 'object' ? (teacher.description[i18n.language] || teacher.description.az || teacher.description.en || "") : teacher.description}</p>

                    {/* Rating Display */}
                    <div className="tp-rating-display">
                        {[1,2,3,4,5].map(s => (
                            <FaStar key={s} color={s <= avgRating ? '#e6af2e' : '#ddd'} size={22} />
                        ))}
                        <span className="tp-rating-text">{avgRating} ({ratingCount} {t('teacher.reviews', { defaultValue: 'rey' })})</span>
                    </div>
                </div>
            </div>

            {/* Courses Taught Section */}
            {courses.length > 0 && (
                <div className="tp-section">
                    <h2 className="tp-section-title">📚 {t('teachers.coursesTaught', { defaultValue: 'Tədris edilən kurslar' })}</h2>
                    <div className="tp-courses-grid">
                        {courses.map(course => {
                            const cAvgRating = course.ratings?.length
                                ? (course.ratings.reduce((a, b) => a + b.stars, 0) / course.ratings.length).toFixed(1)
                                : 0;
                            const cRatingCount = course.ratings?.length || 0;

                            return (
                                <div 
                                    key={course._id} 
                                    className="tp-course-card" 
                                    onClick={() => navigate(`/courses/${course._id}`)}
                                >
                                    <div className="tp-course-img-wrap">
                                        <img src={course.img} alt={course.title} className="tp-course-img" />
                                    </div>
                                    <div className="tp-course-body">
                                        <h3 className="tp-course-title">{typeof course.title === 'object' ? (course.title[i18n.language] || course.title.az || "") : course.title}</h3>
                                        <div className="tp-course-meta">
                                            <div className="tp-course-rating">
                                                <FaStar color="#e6af2e" size={14} />
                                                <span>{cAvgRating} ({cRatingCount})</span>
                                            </div>
                                            <div className="tp-course-stats">
                                                <span>⏳ {course.duration || 0} {t('courses.hoursUnit')}</span>
                                                <span>👥 {course.purchaseCount || 0} {t('courses.purchasedUnit')}</span>
                                            </div>
                                        </div>
                                        <div className="tp-course-footer">
                                            <div className="tp-course-price-wrap">
                                                {course.salePrice ? (
                                                    <>
                                                        <span className="tp-course-old-price">${course.price}</span>
                                                        <span className="tp-course-new-price">${course.salePrice}</span>
                                                    </>
                                                ) : (
                                                    <span className="tp-course-price">${course.price}</span>
                                                )}
                                            </div>
                                            <span className="tp-course-more">{t('courses.aboutTitle', { defaultValue: 'Details' })} →</span>
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>
            )}

            {/* Rate Section */}
            <div className="tp-section">
                <h2 className="tp-section-title">⭐ {t('teacher.rateTitle', { defaultValue: 'Müəllimi Qiymətləndir' })}</h2>
                <div className="tp-stars-input">
                    {[1,2,3,4,5].map(s => (
                        <FaStar
                            key={s}
                            size={40}
                            style={{
                                cursor: 'pointer',
                                transition: 'transform 0.2s',
                                transform: hoverStar >= s ? 'scale(1.25)' : 'scale(1)',
                                filter: hoverStar >= s ? 'drop-shadow(0 0 6px #e6af2e)' : 'none'
                            }}
                            color={hoverStar >= s || userRating >= s ? '#e6af2e' : '#ddd'}
                            onMouseEnter={() => setHoverStar(s)}
                            onMouseLeave={() => setHoverStar(0)}
                            onClick={() => handleRate(s)}
                        />
                    ))}
                    {userRating > 0 && (
                        <span className="tp-my-rating">
                            {t('teacher.yourRating', { defaultValue: 'Sizin qiymətiniz' })}: {userRating} ⭐ ({t('teacher.clickToChange', { defaultValue: 'dəyişmək üçün yenidən klikləyin' })})
                        </span>
                    )}
                </div>
            </div>

            {/* Review Section */}
            <div className="tp-section">
                <h2 className="tp-section-title">💬 {t('teacher.writeReview', { defaultValue: 'Yorum Yaz' })}</h2>
                <form className="tp-review-form" onSubmit={handleReview}>
                    <textarea
                        className="tp-textarea"
                        placeholder={t('teacher.reviewPlaceholder', { defaultValue: 'Müəllim haqqında fikirlərinizi paylaşın...' })}
                        value={comment}
                        onChange={e => setComment(e.target.value)}
                        rows={4}
                    />
                    <button type="submit" className="tp-submit-btn">
                        {t('teacher.sendReview', { defaultValue: 'Göndər' })}
                    </button>
                </form>
            </div>

            {/* Reviews List */}
            <div className="tp-section">
                <h2 className="tp-section-title">📝 {t('teacher.allReviews', { defaultValue: 'Bütün Yorumlar' })} ({teacher.reviews?.length || 0})</h2>
                {teacher.reviews?.length === 0 && (
                    <p className="tp-no-reviews">{t('teacher.noReviews', { defaultValue: 'Hələ heç bir yorum yoxdur.' })}</p>
                )}
                <div className="tp-reviews-list">
                    {[...(teacher.reviews || [])].reverse().map((rev, i) => (
                        <div className="tp-review-card" key={i}>
                            <div className="tp-review-header">
                                <FaUserCircle size={30} color="#1a1a2e" />
                                <div style={{ flex: 1 }}>
                                    <strong className="tp-reviewer-name">
                                        {rev.username === 'Silinmiş İstifadəçi' ? t('common.deletedUser') : rev.username}
                                    </strong>
                                    <span className="tp-review-date">
                                        {rev.createdAt ? new Date(rev.createdAt).toLocaleDateString() : ''}
                                    </span>
                                </div>
                                {userId && String(userId) === String(rev.userId) && editingReviewId !== rev._id && (
                                    <div className="tp-review-actions">
                                        <button 
                                            className="tp-btn-small tp-btn-edit" 
                                            onClick={() => {
                                                setEditingReviewId(rev._id);
                                                setEditReviewText(rev.comment);
                                            }}
                                            title={t('admin.update')}
                                        >
                                            <FaEdit />
                                        </button>
                                        <button 
                                            className="tp-btn-small tp-btn-delete" 
                                            onClick={() => handleDeleteReview(rev._id)}
                                            title={t('admin.delete')}
                                        >
                                            <FaTrashAlt />
                                        </button>
                                    </div>
                                )}
                            </div>
                            {editingReviewId === rev._id ? (
                                <div className="tp-edit-review-container">
                                    <textarea 
                                        value={editReviewText} 
                                        onChange={(e) => setEditReviewText(e.target.value)}
                                        className="tp-edit-textarea"
                                    />
                                    <div className="tp-edit-actions">
                                        <button className="tp-btn-small tp-btn-save" onClick={() => handleUpdateReview(rev._id)}><FaCheck /></button>
                                        <button className="tp-btn-small tp-btn-cancel" onClick={() => setEditingReviewId(null)}><FaTimes /></button>
                                    </div>
                                </div>
                            ) : (
                                <>
                                    <p className="tp-review-text">{rev.comment}</p>
                                    {rev.adminReply && (
                                        <div className="tp-admin-reply">
                                            <div className="tp-admin-reply-header">
                                                <span className="tp-admin-badge">Admin</span>
                                                <span className="tp-reply-title">{t('admin.replyTitle') || 'Admin Cavabı'}</span>
                                            </div>
                                            <p className="tp-reply-text">{rev.adminReply}</p>
                                        </div>
                                    )}
                                </>
                            )}
                        </div>
                    ))}
                </div>
            </div>

            {/* Back Button at Bottom */}
            <div style={{ display: 'flex', justifyContent: 'center', paddingBottom: '40px' }}>
                <button className="tp-back-btn-bottom" onClick={() => navigate(-1)}>
                    <FaArrowLeft /> {t('common.back', { defaultValue: 'Geri' })}
                </button>
            </div>

            </div>
            <Toast toasts={toasts} removeToast={removeToast} />
            <ConfirmModal 
                isOpen={isModalOpen}
                title={t('admin.deleteConfirmTitle')}
                message={t('teachers.deleteConfirmReview', { defaultValue: 'Yorumunuzu silmək istədiyinizə əminsiniz?' })}
                onConfirm={confirmDeleteReview}
                onCancel={() => setIsModalOpen(false)}
            />
        </div>
    );
};

export default TeacherProfile;
