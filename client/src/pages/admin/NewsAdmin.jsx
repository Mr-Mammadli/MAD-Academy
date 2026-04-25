import React, { useState, useEffect } from 'react';
import './CSS-S-Admin/Admin.css';
import { useTranslation } from 'react-i18next';
import { FaTrashAlt, FaEdit } from 'react-icons/fa';
import ConfirmModal from '../../components/client/ConfirmModal';

const NewsAdmin = () => {
    const { t, i18n } = useTranslation();
    const [news, setNews] = useState([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [titleAZ, setTitleAZ] = useState('');
    const [titleEN, setTitleEN] = useState('');
    const [titleTR, setTitleTR] = useState('');
    const [descriptionAZ, setDescriptionAZ] = useState('');
    const [descriptionEN, setDescriptionEN] = useState('');
    const [descriptionTR, setDescriptionTR] = useState('');
    const [img, setImg] = useState('');
    const [updatingNews, setUpdatingNews] = useState(null); // Track the news being updated

    const filteredNews = news.filter(item => {
        const term = searchTerm.toLowerCase();
        const tAZ = (typeof item.title === 'object' ? item.title?.az : item.title) || '';
        const dAZ = (typeof item.description === 'object' ? item.description?.az : item.description) || '';
        return (
            tAZ.toLowerCase().includes(term) ||
            dAZ.toLowerCase().includes(term) ||
            new Date(item.date).toLocaleDateString().includes(searchTerm)
        );
    });

    const showToast = (message, type = 'success') => {
        window.dispatchEvent(new CustomEvent('showAdminToast', { 
            detail: { message, type } 
        }));
    };

    useEffect(() => {
        fetchNews();
    }, []);

    const fetchNews = async () => {
        try {
            const response = await fetch('http://localhost:8080/news');
            if (response.ok) {
                const data = await response.json();
                setNews(data);
            } else {
                console.error('Failed to fetch news');
            }
        } catch (error) {
            console.error('Error:', error);
        }
    };

    const handleAddNews = async () => {
        if (!titleAZ.trim() || !descriptionAZ.trim()) {
            return showToast(t('admin.teacherFieldsRequired'), 'error');
        }

        try {
            const response = await fetch('http://localhost:8080/news', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ 
                    title: { az: titleAZ, en: titleEN, tr: titleTR }, 
                    description: { az: descriptionAZ, en: descriptionEN, tr: descriptionTR }, 
                    img 
                }),
            });

            if (response.ok) {
                fetchNews();
                resetForm();
                showToast(t('admin.addedSuccess'));
            } else {
                console.error('Failed to add news');
            }
        } catch (error) {
            console.error('Error:', error);
        }
    };

    const resetForm = () => {
        setUpdatingNews(null);
        setTitleAZ(''); setTitleEN(''); setTitleTR('');
        setDescriptionAZ(''); setDescriptionEN(''); setDescriptionTR('');
        setImg('');
    };

    // Delete confirmation states
    const [showDeleteModal, setShowDeleteModal] = useState(false);
    const [newsToDelete, setNewsToDelete] = useState(null);

    const [showReviewDeleteModal, setShowReviewDeleteModal] = useState(false);
    const [reviewToDelete, setReviewToDelete] = useState(null);

    const handleDeleteNews = (newsItem) => {
        setNewsToDelete(newsItem);
        setShowDeleteModal(true);
    };

    const confirmDelete = async () => {
        if (!newsToDelete) return;
        try {
            const response = await fetch(`http://localhost:8080/news/${newsToDelete._id}`, {
                method: 'DELETE',
            });

            if (response.ok) {
                fetchNews();
                setShowDeleteModal(false);
                setNewsToDelete(null);
                showToast(t('admin.deletedSuccess'));
            } else {
                console.error('Failed to delete news');
            }
        } catch (error) {
            console.error('Error:', error);
        }
    };

    const handleUpdateNews = (newsItem) => {
        setUpdatingNews(newsItem);
        window.scrollTo({ top: 0, behavior: 'smooth' });
        
        const t = newsItem.title || {};
        setTitleAZ(typeof t === 'object' ? t.az || '' : t);
        setTitleEN(typeof t === 'object' ? t.en || '' : '');
        setTitleTR(typeof t === 'object' ? t.tr || '' : '');

        const d = newsItem.description || {};
        setDescriptionAZ(typeof d === 'object' ? d.az || '' : d);
        setDescriptionEN(typeof d === 'object' ? d.en || '' : '');
        setDescriptionTR(typeof d === 'object' ? d.tr || '' : '');

        setImg(newsItem.img);
    };

    const saveUpdatedNews = async () => {
        if (!updatingNews) return;

        if (!titleAZ.trim() || !descriptionAZ.trim()) {
            return showToast(t('admin.teacherFieldsRequired'), 'error');
        }

        try {
            const response = await fetch(`http://localhost:8080/news/${updatingNews._id}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    title: { az: titleAZ, en: titleEN, tr: titleTR },
                    description: { az: descriptionAZ, en: descriptionEN, tr: descriptionTR },
                    img,
                }),
            });

            if (response.ok) {
                fetchNews();
                resetForm();
                showToast(t('admin.updatedSuccess'));
            } else {
                console.error('Failed to update news');
            }
        } catch (error) {
            console.error('Error:', error);
        }
    };

    const [selectedNews, setSelectedNews] = useState(null);

    const deleteComment = (newsId, commentId) => {
        setReviewToDelete({ newsId, commentId });
        setShowReviewDeleteModal(true);
    };

    const confirmDeleteComment = async () => {
        if (!reviewToDelete) return;
        const { newsId, commentId } = reviewToDelete;
        
        try {
            const response = await fetch(`http://localhost:8080/news/${newsId}/comments/${commentId}`, {
                method: 'DELETE',
            });

            if (response.ok) {
                const updatedNews = await response.json();
                setNews(prev => prev.map(n => n._id === newsId ? updatedNews : n));
                if (selectedNews && selectedNews._id === newsId) {
                    setSelectedNews(updatedNews);
                }
                showToast(t('admin.reviewDeletedSuccess') || 'Rəy uğurla silindi');
            } else {
                showToast(t('admin.reviewDeleteFailed') || 'Rəy silinərkən xəta baş verdi', 'error');
            }
        } catch (error) {
            console.error('Error deleting comment:', error);
            showToast(t('admin.reviewDeleteFailed'), 'error');
        } finally {
            setShowReviewDeleteModal(false);
            setReviewToDelete(null);
        }
    };

    const [replyingTo, setReplyingTo] = useState(null);
    const [replyText, setReplyText] = useState('');

    const handleReplyComment = async (newsId, commentId) => {
        if (!replyText.trim()) return;

        try {
            const response = await fetch(`http://localhost:8080/news/${newsId}/comments/${commentId}/reply`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ adminReply: replyText })
            });

            if (response.ok) {
                const updatedNews = await response.json();
                setNews(prev => prev.map(n => n._id === newsId ? updatedNews : n));
                if (selectedNews && selectedNews._id === newsId) {
                    setSelectedNews(updatedNews);
                }
                setReplyingTo(null);
                setReplyText('');
                showToast(t('admin.replySuccess') || 'Cavab uğurla göndərildi');
            } else {
                showToast(t('admin.replyFailed') || 'Cavab göndərilərkən xəta baş verdi', 'error');
            }
        } catch (error) {
            console.error('Error replying to comment:', error);
            showToast(t('admin.replyFailed'), 'error');
        }
    };

    return (
        <div id='admin'>
            <div className="admin-header">
                <div>
                    <h2>{t('admin.news')} {t('admin.panel')}</h2>
                    <p>Xəbərləri idarə edin, yeni elanlar və xəbərlər paylaşın.</p>
                </div>
            </div>

            <div className="admin-form-card">
                <h3>{updatingNews ? 'Xəbəri Yenilə' : 'Yeni Xəbər Əlavə Et'}</h3>
                <div className='addform'>
                    <div className="addInputs-row" style={{display: 'flex', gap: '5px', width: '100%', marginBottom: '10px'}}>
                        <input className='addInputs' style={{flex: 1}} type="text" placeholder="Başlıq (AZ)" value={titleAZ} onChange={(e) => setTitleAZ(e.target.value)} />
                        <input className='addInputs' style={{flex: 1}} type="text" placeholder="Title (EN)" value={titleEN} onChange={(e) => setTitleEN(e.target.value)} />
                        <input className='addInputs' style={{flex: 1}} type="text" placeholder="Başlık (TR)" value={titleTR} onChange={(e) => setTitleTR(e.target.value)} />
                    </div>

                    <div className="addInputs-col" style={{display: 'flex', flexDirection: 'column', gap: '5px', width: '100%', marginBottom: '10px'}}>
                        <textarea className='addInputs' placeholder="Açıqlama (AZ)" value={descriptionAZ} onChange={(e) => setDescriptionAZ(e.target.value)} rows={3} />
                        <textarea className='addInputs' placeholder="Description (EN)" value={descriptionEN} onChange={(e) => setDescriptionEN(e.target.value)} rows={3} />
                        <textarea className='addInputs' placeholder="Açıklama (TR)" value={descriptionTR} onChange={(e) => setDescriptionTR(e.target.value)} rows={3} />
                    </div>

                    <input className='addInputs' type="text" placeholder={t('admin.image')} value={img} onChange={(e) => setImg(e.target.value)} />
                    {updatingNews ? (
                        <button className="btn-save" onClick={saveUpdatedNews}>{t('admin.save')}</button>
                    ) : (
                        <button onClick={handleAddNews}>{t('admin.add')}</button>
                    )}
                    {updatingNews && (
                        <button style={{background: '#95a5a6'}} onClick={resetForm}>Ləğv et</button>
                    )}
                </div>
            </div>

            <div className="admin-search-filter" style={{ marginBottom: '20px', background: 'white', padding: '15px', borderRadius: '12px', boxShadow: '0 4px 15px rgba(0,0,0,0.05)' }}>
                <input 
                    type="text" 
                    placeholder={t('admin.searchNews') || 'Xəbərlərdə axtar...'}
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    style={{ width: '100%', padding: '12px 20px', borderRadius: '8px', border: '1.5px solid #eee', fontSize: '15px', outline: 'none' }}
                />
            </div>

            <div className="admin-table-card">
                <table>
                    <thead>
                        <tr>
                            <th>{t('admin.title')}</th>
                            <th>{t('admin.description')}</th>
                            <th>{t('admin.image')}</th>
                            <th>{t('admin.actions')}</th>
                        </tr>
                    </thead>
                    <tbody>
                        {filteredNews.map((newsItem) => (
                            <tr key={newsItem._id}>
                                <td>
                                    <span 
                                        className="course-title-click" 
                                        onClick={() => setSelectedNews(newsItem)}
                                    >
                                        {typeof newsItem.title === 'object' ? (newsItem.title[i18n.language] || newsItem.title.az || "") : newsItem.title}
                                    </span>
                                </td>
                                <td 
                                    className="course-desc-click" 
                                    onClick={() => setSelectedNews(newsItem)}
                                    style={{maxWidth: '300px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap'}}
                                    title={t('admin.viewDescription') || 'Tam təsviri gör'}
                                >
                                    {typeof newsItem.description === 'object' ? (newsItem.description[i18n.language] || newsItem.description.az || "") : newsItem.description}
                                </td>
                                <td><img src={newsItem.img} alt="News" /></td>
                                <td>
                                    <div className="action-btns">
                                        <button className="btn-update" onClick={() => handleUpdateNews(newsItem)} title={t('admin.update')}><FaEdit /></button>
                                        <button className="btn-delete" onClick={() => handleDeleteNews(newsItem)} title={t('admin.delete')}><FaTrashAlt /></button>
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {/* News Details Modal */}
            {selectedNews && (
                <div className="admin-modal-overlay" onClick={() => setSelectedNews(null)}>
                    <div className="admin-modal-content" onClick={e => e.stopPropagation()} style={{maxWidth: '900px'}}>
                        <button className="modal-close-btn" onClick={() => setSelectedNews(null)}>✕</button>
                        <div className="course-detail-card" style={{flexDirection: 'column', gap: '20px'}}>
                            <div style={{display: 'flex', gap: '30px'}}>
                                <div className="course-detail-img">
                                    <img src={selectedNews.img} alt={typeof selectedNews.title === 'object' ? selectedNews.title.az : selectedNews.title} />
                                </div>
                                <div className="course-detail-info">
                                    <h2>{typeof selectedNews.title === 'object' ? (selectedNews.title[i18n.language] || selectedNews.title.az || "") : selectedNews.title}</h2>
                                    <p className="course-id">ID: {selectedNews._id}</p>
                                    <div className="detail-row">
                                        <strong>{t('admin.date', { defaultValue: 'Tarix' })}:</strong>
                                        <span>{new Date(selectedNews.date).toLocaleDateString()}</span>
                                    </div>
                                    <div className="detail-row">
                                        <strong>{t('admin.likes', { defaultValue: 'Bəyənmələr' })}:</strong>
                                        <span>👍 {selectedNews.likes?.length || 0} / 👎 {selectedNews.unlikes?.length || 0}</span>
                                    </div>
                                    <div className="detail-row">
                                        <strong>{t('admin.rating', { defaultValue: 'Reytinq' })}:</strong>
                                        <span>
                                            {selectedNews.ratings?.length > 0 ? (
                                                <>
                                                    {(selectedNews.ratings.reduce((a, b) => a + b.value, 0) / selectedNews.ratings.length).toFixed(1)} / 10 
                                                    ({selectedNews.ratings.length} {t('admin.votes', { defaultValue: 'səs' })})
                                                </>
                                            ) : t('admin.noRatings', { defaultValue: 'Hələ yoxdur' })}
                                        </span>
                                    </div>
                                    <div className="detail-row description">
                                        <strong>{t('admin.description', { defaultValue: 'Açıqlama' })}:</strong>
                                        <p>{typeof selectedNews.description === 'object' ? (selectedNews.description[i18n.language] || selectedNews.description.az || "") : selectedNews.description}</p>
                                    </div>
                                </div>
                            </div>

                            <div className="modal-reviews-section">
                                <h3>{t('admin.comments', { defaultValue: 'Şərhlər' })} ({selectedNews.comments?.length || 0})</h3>
                                {selectedNews.comments && selectedNews.comments.length > 0 ? (
                                    <div className="reviews-list-admin">
                                        {selectedNews.comments.map((rev) => (
                                            <div key={rev._id} className="review-item-admin">
                                                <div className="review-header-admin">
                                                    <div className="review-user-info">
                                                        <span className="review-username">@{rev.user}</span>
                                                        <span className="review-date">{new Date(rev.date).toLocaleDateString()}</span>
                                                    </div>
                                                    <div className="review-actions-admin">
                                                        <button 
                                                            className="btn-reply-review" 
                                                            onClick={() => {
                                                                setReplyingTo(rev._id);
                                                                setReplyText(rev.adminReply || '');
                                                            }}
                                                        >
                                                            {rev.adminReply ? t('admin.editReply') || 'Düzəlt' : t('admin.reply') || 'Cavabla'}
                                                        </button>
                                                        <button 
                                                            className="btn-delete-review" 
                                                            onClick={() => deleteComment(selectedNews._id, rev._id)}
                                                        >
                                                            {t('admin.delete')}
                                                        </button>
                                                    </div>
                                                </div>
                                                <p className="review-comment-admin">{rev.text}</p>
                                                
                                                {rev.adminReply && replyingTo !== rev._id && (
                                                    <div className="admin-reply-box">
                                                        <strong>{t('admin.replyTitle') || 'Admin Cavabı'}:</strong>
                                                        <p>{rev.adminReply}</p>
                                                    </div>
                                                )}

                                                {replyingTo === rev._id && (
                                                    <div className="reply-input-area">
                                                        <textarea 
                                                            value={replyText}
                                                            onChange={(e) => setReplyText(e.target.value)}
                                                            placeholder={t('admin.replyPlaceholder') || 'Cavabınızı yazın...'}
                                                        />
                                                        <div className="reply-btns">
                                                            <button onClick={() => handleReplyComment(selectedNews._id, rev._id)}>{t('admin.send') || 'Göndər'}</button>
                                                            <button className="btn-cancel" onClick={() => setReplyingTo(null)}>{t('admin.cancel') || 'Ləğv et'}</button>
                                                        </div>
                                                    </div>
                                                )}
                                            </div>
                                        ))}
                                    </div>
                                ) : (
                                    <p style={{color: '#999', fontStyle: 'italic'}}>{t('admin.noComments', { defaultValue: 'Hələ şərh yazılmayıb.' })}</p>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Delete Item Modal */}
            <ConfirmModal 
                isOpen={showDeleteModal}
                title={t('admin.deleteConfirmTitle')}
                message={
                    <span>
                        <strong style={{ color: '#1a1a2e' }}>
                            {typeof newsToDelete?.title === 'object' ? (newsToDelete?.title[i18n.language] || newsToDelete?.title.az || "") : newsToDelete?.title}
                        </strong> 
                        {" xəbərini silmək istədiyinizə əminsiniz? Bu əməliyyat geri qaytarıla bilməz."}
                    </span>
                }
                onConfirm={confirmDelete}
                onCancel={() => setShowDeleteModal(false)}
            />

            {/* Delete Comment Modal */}
            <ConfirmModal 
                isOpen={showReviewDeleteModal}
                title={t('admin.deleteConfirmTitle')}
                message={t('admin.deleteReviewConfirm', { defaultValue: 'Bu rəyi silmək istədiyinizə əminsiniz?' })}
                onConfirm={confirmDeleteComment}
                onCancel={() => {
                    setShowReviewDeleteModal(false);
                    setReviewToDelete(null);
                }}
            />
        </div>
    );
};

export default NewsAdmin;
