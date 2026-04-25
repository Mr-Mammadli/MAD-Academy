import React, { useState, useEffect } from 'react';
import './CSS-S-Admin/Admin.css';
import { useTranslation } from 'react-i18next';
import { FaTrashAlt, FaEdit } from 'react-icons/fa';
import ConfirmModal from '../../components/client/ConfirmModal';

const TeachersAdmin = () => {
    const { t, i18n } = useTranslation();
    const [teachers, setTeachers] = useState([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [name, setName] = useState('');
    const [lastName, setLastName] = useState('');
    const [subjectAZ, setSubjectAZ] = useState('');
    const [subjectEN, setSubjectEN] = useState('');
    const [subjectTR, setSubjectTR] = useState('');
    const [experience, setExperience] = useState('');
    const [courses, setCourses] = useState([]);
    const [descriptionAZ, setDescriptionAZ] = useState('');
    const [descriptionEN, setDescriptionEN] = useState('');
    const [descriptionTR, setDescriptionTR] = useState('');
    const [img, setImg] = useState('');
    const [email, setEmail] = useState('');
    const [phone, setPhone] = useState('+994');
    const [updatingTeacher, setUpdatingTeacher] = useState(null); // Track the teacher being updated

    const showToast = (message, type = 'success') => {
        window.dispatchEvent(new CustomEvent('showAdminToast', { 
            detail: { message, type } 
        }));
    };

    useEffect(() => {
        fetchTeachers();
        fetchCourses();
    }, []);

    const fetchCourses = async () => {
        try {
            const response = await fetch('http://localhost:8080/courses');
            if (response.ok) {
                const data = await response.json();
                setCourses(data);
            }
        } catch (error) {
            console.error('Error fetching courses:', error);
        }
    };

    const fetchTeachers = async () => {
        try {
            const response = await fetch('http://localhost:8080/teachers');
            if (response.ok) {
                const data = await response.json();
                setTeachers(data);
            } else {
                console.error('Failed to fetch teachers');
            }
        } catch (error) {
            console.error('Error:', error);
        }
    };

    const filteredTeachers = teachers.filter(teacher => {
        const term = searchTerm.toLowerCase();
        // Check both string and object subjects/descriptions for safety
        const subjAZ = (typeof teacher.subject === 'object' ? teacher.subject?.az : teacher.subject) || '';
        const descAZ = (typeof teacher.description === 'object' ? teacher.description?.az : teacher.description) || '';
        
        return (
            `${teacher.name} ${teacher.lastName}`.toLowerCase().includes(term) ||
            subjAZ.toLowerCase().includes(term) ||
            teacher.email?.toLowerCase().includes(term) ||
            teacher.phone?.toLowerCase().includes(term) ||
            teacher.experience?.toString().includes(term) ||
            descAZ.toLowerCase().includes(term)
        );
    });

    const handleAddTeacher = async () => {
        if (!name.trim() || !lastName.trim() || !subjectAZ.trim()) {
            return showToast(t('admin.teacherFieldsRequired'), 'error');
        }

        const expValue = parseInt(experience);
        if (isNaN(expValue) || expValue < 1) {
            return showToast(t('admin.teacherExpError'), 'error');
        }

        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!email.trim() || !emailRegex.test(email)) {
            return showToast(t('admin.emailInvalid') || 'E-poçt düzgün qeyd olunmayıb', 'info');
        }

        const phoneDigits = phone.replace(/\D/g, '').slice(3);
        if (phoneDigits.length !== 9) {
            return showToast(t('common.validation.onlyNumbers'), 'info');
        }

        try {
            const response = await fetch('http://localhost:8080/teachers', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ 
                    name, 
                    lastName, 
                    subject: { az: subjectAZ, en: subjectEN, tr: subjectTR }, 
                    experience: expValue, 
                    description: { az: descriptionAZ, en: descriptionEN, tr: descriptionTR }, 
                    img, 
                    email, 
                    phone 
                }),
            });

            if (response.ok) {
                fetchTeachers();
                resetForm();
                showToast(t('admin.addedSuccess'));
            } else {
                console.error('Failed to add teacher');
            }
        } catch (error) {
            console.error('Error:', error);
        }
    };

    // Delete confirmation states
    const [showDeleteModal, setShowDeleteModal] = useState(false);
    const [teacherToDelete, setTeacherToDelete] = useState(null);

    const [showReviewDeleteModal, setShowReviewDeleteModal] = useState(false);
    const [reviewToDelete, setReviewToDelete] = useState(null);

    const handleDeleteTeacher = (teacher) => {
        setTeacherToDelete(teacher);
        setShowDeleteModal(true);
    };

    const confirmDelete = async () => {
        if (!teacherToDelete) return;
        try {
            const response = await fetch(`http://localhost:8080/teachers/${teacherToDelete._id}`, {
                method: 'DELETE',
            });

            if (response.ok) {
                fetchTeachers();
                setShowDeleteModal(false);
                setTeacherToDelete(null);
                showToast(t('admin.deletedSuccess'));
            } else {
                console.error('Failed to delete teacher');
            }
        } catch (error) {
            console.error('Error:', error);
        }
    };

    const handleUpdateTeacher = (teacher) => {
        setUpdatingTeacher(teacher);
        window.scrollTo({ top: 0, behavior: 'smooth' });
        
        setName(teacher.name);
        setLastName(teacher.lastName || '');
        
        const subj = teacher.subject || {};
        setSubjectAZ(typeof subj === 'object' ? subj.az || '' : subj);
        setSubjectEN(typeof subj === 'object' ? subj.en || '' : '');
        setSubjectTR(typeof subj === 'object' ? subj.tr || '' : '');

        setExperience(teacher.experience.toString());

        const desc = teacher.description || {};
        setDescriptionAZ(typeof desc === 'object' ? desc.az || '' : desc);
        setDescriptionEN(typeof desc === 'object' ? desc.en || '' : '');
        setDescriptionTR(typeof desc === 'object' ? desc.tr || '' : '');

        setImg(teacher.img);
        setEmail(teacher.email || '');
        let p = teacher.phone || '';
        if (p && !p.startsWith('+994')) p = '+994' + p.replace(/\D/g, '');
        setPhone(p || '+994');
    };

    const resetForm = () => {
        setUpdatingTeacher(null);
        setName(''); setLastName(''); 
        setSubjectAZ(''); setSubjectEN(''); setSubjectTR('');
        setExperience(''); 
        setDescriptionAZ(''); setDescriptionEN(''); setDescriptionTR('');
        setImg(''); setEmail(''); setPhone('+994');
    };

    const saveUpdatedTeacher = async () => {
        if (!updatingTeacher) return;

        if (!name.trim() || !lastName.trim() || !subjectAZ.trim()) {
            return showToast(t('admin.teacherFieldsRequired'), 'error');
        }

        const expValue = parseInt(experience);
        if (isNaN(expValue) || expValue < 1) {
            return showToast(t('admin.teacherExpError'), 'error');
        }

        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!email.trim() || !emailRegex.test(email)) {
            return showToast(t('admin.emailInvalid') || 'E-poçt düzgün qeyd olunmayıb', 'info');
        }

        const phoneDigits = phone.replace(/\D/g, '').slice(3);
        if (phoneDigits.length !== 9) {
            return showToast(t('common.validation.onlyNumbers'), 'info');
        }

        // Send update request with new data
        try {
            const response = await fetch(`http://localhost:8080/teachers/${updatingTeacher._id}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    name,
                    lastName,
                    subject: { az: subjectAZ, en: subjectEN, tr: subjectTR },
                    experience: expValue,
                    description: { az: descriptionAZ, en: descriptionEN, tr: descriptionTR },
                    img,
                    email,
                    phone
                }),
            });

            if (response.ok) {
                fetchTeachers();
                resetForm();
                showToast(t('admin.updatedSuccess'));
            } else {
                console.error('Failed to update teacher');
            }
        } catch (error) {
            console.error('Error:', error);
        }
    };

    const deleteReview = (teacherId, reviewId) => {
        setReviewToDelete({ teacherId, reviewId });
        setShowReviewDeleteModal(true);
    };

    const confirmDeleteReview = async () => {
        if (!reviewToDelete) return;
        const { teacherId, reviewId } = reviewToDelete;
        
        try {
            const response = await fetch(`http://localhost:8080/teachers/${teacherId}/reviews/${reviewId}`, {
                method: 'DELETE',
            });

            if (response.ok) {
                const updatedTeacher = await response.json();
                setTeachers(prev => prev.map(t => t._id === teacherId ? updatedTeacher : t));
                if (selectedTeacher && selectedTeacher._id === teacherId) {
                    setSelectedTeacher(updatedTeacher);
                }
                showToast(t('admin.reviewDeletedSuccess') || 'Rəy uğurla silindi');
            } else {
                showToast(t('admin.reviewDeleteFailed') || 'Rəy silinərkən xəta baş verdi', 'error');
            }
        } catch (error) {
            console.error('Error deleting review:', error);
            showToast(t('admin.reviewDeleteFailed'), 'error');
        } finally {
            setShowReviewDeleteModal(false);
            setReviewToDelete(null);
        }
    };

    const [replyingTo, setReplyingTo] = useState(null);
    const [replyText, setReplyText] = useState('');

    const handleReplyReview = async (teacherId, reviewId) => {
        if (!replyText.trim()) return;

        try {
            const response = await fetch(`http://localhost:8080/teachers/${teacherId}/reviews/${reviewId}/reply`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ adminReply: replyText })
            });

            if (response.ok) {
                const updatedTeacher = await response.json();
                setTeachers(prev => prev.map(t => t._id === teacherId ? updatedTeacher : t));
                if (selectedTeacher && selectedTeacher._id === teacherId) {
                    setSelectedTeacher(updatedTeacher);
                }
                setReplyingTo(null);
                setReplyText('');
                showToast(t('admin.replySuccess') || 'Cavab uğurla göndərildi');
            } else {
                showToast(t('admin.replyFailed') || 'Cavab göndərilərkən xəta baş verdi', 'error');
            }
        } catch (error) {
            console.error('Error replying to review:', error);
            showToast(t('admin.replyFailed'), 'error');
        }
    };

    const [selectedTeacher, setSelectedTeacher] = useState(null);

    return (
        <div id='admin'>
            <div className="admin-header">
                <div>
                    <h2>{t('admin.teachers')} {t('admin.panel')}</h2>
                    <p>Müəllimləri idarə edin, profillərini yeniləyin və ya yeni müəllimlər əlavə edin.</p>
                </div>
            </div>

            <div className="admin-form-card">
                <h3>{updatingTeacher ? 'Müəllimi Yenilə' : 'Yeni Müəllim Əlavə Et'}</h3>
                <div className='addform'>
                    <input className='addInputs' type="text" placeholder={t('admin.name')} value={name} onChange={(e) => setName(e.target.value)} />
                    <input className='addInputs' type="text" placeholder={t('admin.lastName')} value={lastName} onChange={(e) => setLastName(e.target.value)} />
                    
                    <div className="addInputs-row" style={{display: 'flex', gap: '5px', width: '100%'}}>
                        <input className='addInputs' style={{flex: 1}} type="text" placeholder="Fənn (AZ)" value={subjectAZ} onChange={(e) => setSubjectAZ(e.target.value)} />
                        <input className='addInputs' style={{flex: 1}} type="text" placeholder="Subject (EN)" value={subjectEN} onChange={(e) => setSubjectEN(e.target.value)} />
                        <input className='addInputs' style={{flex: 1}} type="text" placeholder="Ders (TR)" value={subjectTR} onChange={(e) => setSubjectTR(e.target.value)} />
                    </div>

                    <input className='addInputs' type="number" placeholder={t('admin.experience')} value={experience} onChange={(e) => setExperience(e.target.value)} min="1" />
                    
                    <div className="addInputs-col" style={{display: 'flex', flexDirection: 'column', gap: '5px', width: '100%'}}>
                        <textarea className='addInputs' placeholder="Haqqında (AZ)" value={descriptionAZ} onChange={(e) => setDescriptionAZ(e.target.value)} rows={3} />
                        <textarea className='addInputs' placeholder="About (EN)" value={descriptionEN} onChange={(e) => setDescriptionEN(e.target.value)} rows={3} />
                        <textarea className='addInputs' placeholder="Hakkında (TR)" value={descriptionTR} onChange={(e) => setDescriptionTR(e.target.value)} rows={3} />
                    </div>

                    <input className='addInputs' type="email" placeholder={t('admin.email')} value={email} onChange={(e) => setEmail(e.target.value)} />
                    <input 
                        className='addInputs' 
                        type="text" 
                        placeholder={t('admin.phone')} 
                        value={phone} 
                        onChange={(e) => {
                            let val = e.target.value;
                            if (!val.startsWith('+994')) val = '+994';
                            const digits = val.slice(4).replace(/\D/g, '');
                            if (digits.length <= 9) {
                                setPhone('+994' + digits);
                            }
                        }} 
                    />
                    <input className='addInputs' type="text" placeholder={t('admin.image')} value={img} onChange={(e) => setImg(e.target.value)} />
                    {updatingTeacher ? (
                        <button className="btn-save" onClick={saveUpdatedTeacher}>{t('admin.save')}</button>
                    ) : (
                        <button onClick={handleAddTeacher}>{t('admin.add')}</button>
                    )}
                    {updatingTeacher && (
                        <button style={{background: '#95a5a6'}} onClick={resetForm}>Ləğv et</button>
                    )}
                </div>
            </div>

            <div className="admin-search-filter" style={{ marginBottom: '20px', background: 'white', padding: '15px', borderRadius: '12px', boxShadow: '0 4px 15px rgba(0,0,0,0.05)' }}>
                <input 
                    type="text" 
                    placeholder={t('admin.searchTeacher') || 'Müəllimləri axtar...'}
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    style={{ width: '100%', padding: '12px 20px', borderRadius: '8px', border: '1.5px solid #eee', fontSize: '15px', outline: 'none' }}
                />
            </div>

            <div className="admin-table-card">
                <table>
                    <thead>
                        <tr>
                            <th>{t('admin.name')}</th>
                            <th>{t('admin.subject')}</th>
                            <th>{t('admin.email')}</th>
                            <th>{t('admin.phone')}</th>
                            <th>{t('admin.experience')}</th>
                            <th>{t('admin.description')}</th>
                            <th>{t('admin.image')}</th>
                            <th>{t('admin.actions')}</th>
                        </tr>
                    </thead>
                    <tbody>
                        {filteredTeachers.map((teacher) => (
                            <tr key={teacher._id}>
                                <td 
                                    className="course-title-click" 
                                    onClick={() => setSelectedTeacher(teacher)}
                                    style={{fontWeight: '600'}}
                                >
                                    {teacher.name} {teacher.lastName}
                                </td>
                                <td>{typeof teacher.subject === 'object' ? (teacher.subject[i18n.language] || teacher.subject.az || "") : teacher.subject}</td>
                                <td>
                                    {teacher.email ? (
                                        <a href={`mailto:${teacher.email}`} title="E-poçt göndər">
                                            {teacher.email}
                                        </a>
                                    ) : '-'}
                                </td>
                                <td>
                                    {teacher.phone ? (
                                        <a href={`tel:${teacher.phone}`} title="Zəng et">
                                            {teacher.phone}
                                        </a>
                                    ) : '-'}
                                </td>
                                <td>{teacher.experience} il</td>
                                <td 
                                    className="course-desc-click" 
                                    onClick={() => setSelectedTeacher(teacher)}
                                    style={{maxWidth: '200px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap'}}
                                    title={t('admin.viewDescription') || 'Tam təsviri gör'}
                                >
                                    {typeof teacher.description === 'object' ? (teacher.description[i18n.language] || teacher.description.az || "") : teacher.description}
                                </td>
                                <td><img src={teacher.img} alt="Teacher" /></td>
                                <td>
                                    <div className="action-btns">
                                        <button className="btn-update" onClick={() => handleUpdateTeacher(teacher)} title={t('admin.update')}><FaEdit /></button>
                                        <button className="btn-delete" onClick={() => handleDeleteTeacher(teacher)} title={t('admin.delete')}><FaTrashAlt /></button>
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {/* Teacher Details Modal */}
            {selectedTeacher && (
                <div className="admin-modal-overlay" onClick={() => setSelectedTeacher(null)}>
                    <div className="admin-modal-content" onClick={e => e.stopPropagation()} style={{maxWidth: '900px'}}>
                        <button className="modal-close-btn" onClick={() => setSelectedTeacher(null)}>✕</button>
                        <div className="course-detail-card" style={{flexDirection: 'column', gap: '20px'}}>
                            <div style={{display: 'flex', gap: '30px'}}>
                                <div className="course-detail-img">
                                    <img src={selectedTeacher.img} alt={selectedTeacher.name} />
                                </div>
                                <div className="course-detail-info">
                                    <h2>{selectedTeacher.name} {selectedTeacher.lastName}</h2>
                                    <p className="course-id">ID: {selectedTeacher._id}</p>
                                    <div className="detail-row">
                                        <strong>{t('admin.subject', { defaultValue: 'Fənn' })}:</strong>
                                        <span>{typeof selectedTeacher.subject === 'object' ? (selectedTeacher.subject[i18n.language] || selectedTeacher.subject.az || "") : selectedTeacher.subject}</span>
                                    </div>
                                    <div className="detail-row">
                                        <strong>{t('admin.experience', { defaultValue: 'Təcrübə' })}:</strong>
                                        <span>{selectedTeacher.experience} {t('common.year', { defaultValue: 'il' })}</span>
                                    </div>
                                    <div className="detail-row">
                                        <strong>{t('teachers.coursesTaught', { defaultValue: 'Tədris edilən kurslar' })}:</strong>
                                        <span>
                                            {courses.filter(c => c.teacherId === selectedTeacher._id).length} {t('admin.courses', { defaultValue: 'Kurs' })}
                                            <div className="teacher-courses-sublist">
                                                {courses
                                                    .filter(c => c.teacherId === selectedTeacher._id)
                                                    .map(c => <div key={c._id} className="course-name-tag">• {typeof c.title === 'object' ? (c.title[i18n?.language] || c.title.az || c.title.en || "") : c.title}</div>)
                                                }
                                            </div>
                                        </span>
                                    </div>
                                    <div className="detail-row">
                                        <strong>{t('admin.rating', { defaultValue: 'Qiymətləndirmə' })}:</strong>
                                        <span>
                                            {selectedTeacher.ratings?.length > 0 ? (
                                                <>
                                                    {(selectedTeacher.ratings.reduce((a, b) => a + b.stars, 0) / selectedTeacher.ratings.length).toFixed(1)} ⭐ 
                                                    ({selectedTeacher.ratings.length} {t('admin.votes', { defaultValue: 'səs' })})
                                                </>
                                            ) : t('admin.noRatings', { defaultValue: 'Hələ yoxdur' })}
                                        </span>
                                    </div>
                                    <div className="detail-row">
                                        <strong>{t('admin.email', { defaultValue: 'E-poçt' })}:</strong>
                                        <a href={`mailto:${selectedTeacher.email}`} title="E-poçt göndər">
                                            {selectedTeacher.email || 'Təyin edilməyib'}
                                        </a>
                                    </div>
                                    <div className="detail-row">
                                        <strong>{t('admin.phone', { defaultValue: 'Telefon' })}:</strong>
                                        <a href={`tel:${selectedTeacher.phone}`} title="Zəng et">
                                            {selectedTeacher.phone || 'Təyin edilməyib'}
                                        </a>
                                    </div>
                                    <div className="detail-row description">
                                        <strong>{t('admin.description', { defaultValue: 'Açıqlama' })}:</strong>
                                        <p>{typeof selectedTeacher.description === 'object' ? (selectedTeacher.description[i18n.language] || selectedTeacher.description.az || "") : selectedTeacher.description}</p>
                                    </div>
                                </div>
                            </div>

                            <div className="modal-reviews-section">
                                <h3>{t('admin.reviews', { defaultValue: 'Rəylər' })} ({selectedTeacher.reviews?.length || 0})</h3>
                                {selectedTeacher.reviews && selectedTeacher.reviews.length > 0 ? (
                                    <div className="reviews-list-admin">
                                        {selectedTeacher.reviews.map((rev) => (
                                            <div key={rev._id} className="review-item-admin">
                                                <div className="review-header-admin">
                                                    <div className="review-user-info">
                                                        <span className="review-username">@{rev.username}</span>
                                                        <span className="review-date">{new Date(rev.createdAt).toLocaleDateString()}</span>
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
                                                            onClick={() => deleteReview(selectedTeacher._id, rev._id)}
                                                        >
                                                            {t('admin.delete')}
                                                        </button>
                                                    </div>
                                                </div>
                                                <p className="review-comment-admin">{rev.comment}</p>
                                                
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
                                                            <button onClick={() => handleReplyReview(selectedTeacher._id, rev._id)}>{t('admin.send') || 'Göndər'}</button>
                                                            <button className="btn-cancel" onClick={() => setReplyingTo(null)}>{t('admin.cancel') || 'Ləğv et'}</button>
                                                        </div>
                                                    </div>
                                                )}
                                            </div>
                                        ))}
                                    </div>
                                ) : (
                                    <p style={{color: '#999', fontStyle: 'italic'}}>{t('admin.noReviews', { defaultValue: 'Hələ rəy yazılmayıb.' })}</p>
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
                        <strong style={{ color: '#1a1a2e' }}>{teacherToDelete?.name} {teacherToDelete?.lastName}</strong> 
                        {" müəllimini silmək istədiyinizə əminsiniz? Bu əməliyyat geri qaytarıla bilməz."}
                    </span>
                }
                onConfirm={confirmDelete}
                onCancel={() => setShowDeleteModal(false)}
            />

            {/* Delete Review Modal */}
            <ConfirmModal 
                isOpen={showReviewDeleteModal}
                title={t('admin.deleteConfirmTitle')}
                message={t('admin.deleteReviewConfirm', { defaultValue: 'Bu rəyi silmək istədiyinizə əminsiniz?' })}
                onConfirm={confirmDeleteReview}
                onCancel={() => {
                    setShowReviewDeleteModal(false);
                    setReviewToDelete(null);
                }}
            />
        </div>
    );
};

export default TeachersAdmin;
