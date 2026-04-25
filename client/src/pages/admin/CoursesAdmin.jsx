import React, { useState, useEffect } from 'react';
import './CSS-S-Admin/Admin.css';
import { useTranslation } from 'react-i18next';
import { FaTrashAlt, FaEdit, FaSort, FaSortUp, FaSortDown } from 'react-icons/fa';
import ConfirmModal from '../../components/client/ConfirmModal';

const CoursesAdmin = () => {
    const { t, i18n } = useTranslation();
    const [courses, setCourses] = useState([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [sortConfig, setSortConfig] = useState({ key: null, direction: 'asc' });
    const [titleAZ, setTitleAZ] = useState('');
    const [titleEN, setTitleEN] = useState('');
    const [titleTR, setTitleTR] = useState('');
    const [price, setPrice] = useState('');
    const [descriptionAZ, setDescriptionAZ] = useState('');
    const [descriptionEN, setDescriptionEN] = useState('');
    const [descriptionTR, setDescriptionTR] = useState('');
    const [img, setImg] = useState('');
    const [duration, setDuration] = useState('');
    const [salePrice, setSalePrice] = useState('');
    const [teachers, setTeachers] = useState([]);
    const [teacherId, setTeacherId] = useState('');
    const [updatingCourse, setUpdatingCourse] = useState(null); // Track the course being updated

    const showToast = (message, type = 'success') => {
        window.dispatchEvent(new CustomEvent('showAdminToast', { 
            detail: { message, type } 
        }));
    };

    useEffect(() => {
        fetchCourses();
        fetchTeachers();
    }, []);

    const fetchTeachers = async () => {
        try {
            const response = await fetch('http://localhost:8080/teachers');
            if (response.ok) {
                const data = await response.json();
                setTeachers(data);
            }
        } catch (error) {
            console.error('Error fetching teachers:', error);
        }
    };

    const fetchCourses = async () => {
        try {
            const response = await fetch('http://localhost:8080/courses');
            if (response.ok) {
                const data = await response.json();
                setCourses(data);
            } else {
                console.error('Failed to fetch courses');
            }
        } catch (error) {
            console.error('Error:', error);
        }
    };

    const requestSort = (key) => {
        let direction = 'asc';
        if (sortConfig.key === key && sortConfig.direction === 'asc') {
            direction = 'desc';
        }
        setSortConfig({ key, direction });
    };

    const filteredAndSortedCourses = courses
        .filter(course => {
            const term = searchTerm.toLowerCase();
            const teacher = teachers.find(t => t._id === course.teacherId);
            const teacherName = teacher ? `${teacher.name} ${teacher.lastName}`.toLowerCase() : '';
            
            const courseTitle = (typeof course.title === 'object' ? course.title?.az : course.title) || '';
            const courseDesc = (typeof course.description === 'object' ? course.description?.az : course.description) || '';
            
            return (
                courseTitle.toLowerCase().includes(term) ||
                courseDesc.toLowerCase().includes(term) ||
                course.price?.toString().includes(term) ||
                course.salePrice?.toString().includes(term) ||
                course.duration?.toString().includes(term) ||
                course.purchaseCount?.toString().includes(term) ||
                teacherName.includes(term)
            );
        })
        .sort((a, b) => {
            if (!sortConfig.key) return 0;
            
            const aValue = a[sortConfig.key];
            const bValue = b[sortConfig.key];

            if (aValue < bValue) {
                return sortConfig.direction === 'asc' ? -1 : 1;
            }
            if (aValue > bValue) {
                return sortConfig.direction === 'asc' ? 1 : -1;
            }
            return 0;
        });

    const getSortIcon = (key) => {
        if (sortConfig.key !== key) return <FaSort style={{ marginLeft: '5px', opacity: 0.3 }} />;
        return sortConfig.direction === 'asc' ? 
            <FaSortUp style={{ marginLeft: '5px', color: '#e6af2e' }} /> : 
            <FaSortDown style={{ marginLeft: '5px', color: '#e6af2e' }} />;
    };

    const handleAddCourse = async () => {
        if (!titleAZ.trim() || !price || !teacherId || !duration) {
            return showToast(t('admin.fieldsRequired'), 'error');
        }
        
        const numPrice = parseFloat(price);
        const numDur = parseFloat(duration);
        const numSale = salePrice ? parseFloat(salePrice) : null;

        if (isNaN(numPrice) || numPrice < 1 || isNaN(numDur) || numDur < 1 || (numSale !== null && (isNaN(numSale) || numSale < 1))) {
            return showToast(t('admin.minValError'), 'error');
        }

        try {
            const response = await fetch('http://localhost:8080/courses', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ 
                    title: { az: titleAZ, en: titleEN, tr: titleTR }, 
                    price: numPrice, 
                    description: { az: descriptionAZ, en: descriptionEN, tr: descriptionTR }, 
                    img, 
                    teacherId,
                    duration: numDur,
                    salePrice: numSale
                }),
            });

            if (response.ok) {
                fetchCourses();
                setTitleAZ(''); setTitleEN(''); setTitleTR('');
                setPrice('');
                setDescriptionAZ(''); setDescriptionEN(''); setDescriptionTR('');
                setImg('');
                setDuration('');
                setSalePrice('');
                setTeacherId('');
                showToast(t('admin.addedSuccess'));
            } else {
                console.error('Failed to add course');
                showToast(t('admin.addFailed'), 'error');
            }
        } catch (error) {
            console.error('Error:', error);
            showToast(t('admin.addFailed'), 'error');
        }
    };

    // Delete confirmation states
    const [showDeleteModal, setShowDeleteModal] = useState(false);
    const [courseToDelete, setCourseToDelete] = useState(null);

    const [showReviewDeleteModal, setShowReviewDeleteModal] = useState(false);
    const [reviewToDelete, setReviewToDelete] = useState(null);
    const [teacherReviewToDelete, setTeacherReviewToDelete] = useState(null);

    const handleDeleteCourse = (course) => {
        setCourseToDelete(course);
        setShowDeleteModal(true);
    };

    const confirmDelete = async () => {
        if (!courseToDelete) return;
        try {
            const response = await fetch(`http://localhost:8080/courses/${courseToDelete._id}`, {
                method: 'DELETE',
            });

            if (response.ok) {
                fetchCourses();
                setShowDeleteModal(false);
                setCourseToDelete(null);
                showToast(t('admin.deletedSuccess'));
            } else {
                console.error('Failed to delete course');
                showToast(t('admin.deleteFailed'), 'error');
            }
        } catch (error) {
            console.error('Error:', error);
            showToast(t('admin.deleteFailed'), 'error');
        }
    };

    const handleUpdateCourse = (course) => {
        setUpdatingCourse(course);
        // Automatically scroll to the top so the user can see the edit form
        window.scrollTo({ top: 0, behavior: 'smooth' });

        const ttl = course.title || {};
        setTitleAZ(typeof ttl === 'object' ? ttl.az || '' : ttl);
        setTitleEN(typeof ttl === 'object' ? ttl.en || '' : '');
        setTitleTR(typeof ttl === 'object' ? ttl.tr || '' : '');

        setPrice(course.price.toString());
        
        const dsc = course.description || {};
        setDescriptionAZ(typeof dsc === 'object' ? dsc.az || '' : dsc);
        setDescriptionEN(typeof dsc === 'object' ? dsc.en || '' : dsc);
        setDescriptionTR(typeof dsc === 'object' ? dsc.tr || '' : dsc);

        setImg(course.img);
        setTeacherId(course.teacherId || '');
        setDuration(course.duration?.toString() || '');
        setSalePrice(course.salePrice?.toString() || '');
    };

    const saveUpdatedCourse = async () => {
        if (!updatingCourse) return;

        if (!titleAZ.trim() || !price || !teacherId || !duration) {
            return showToast(t('admin.fieldsRequired'), 'error');
        }
        
        const numPrice = parseFloat(price);
        const numDur = parseFloat(duration);
        const numSale = salePrice ? parseFloat(salePrice) : null;

        if (isNaN(numPrice) || numPrice < 1 || isNaN(numDur) || numDur < 1 || (numSale !== null && (isNaN(numSale) || numSale < 1))) {
            return showToast(t('admin.minValError'), 'error');
        }

        // Send update request with new title, price, description, and img
        try {
            const response = await fetch(`http://localhost:8080/courses/${updatingCourse._id}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    title: { az: titleAZ, en: titleEN, tr: titleTR },
                    price: numPrice,
                    description: { az: descriptionAZ, en: descriptionEN, tr: descriptionTR },
                    img,
                    teacherId,
                    duration: numDur,
                    salePrice: numSale
                }),
            });

            if (response.ok) {
                fetchCourses();
                fetchCourses();
                setUpdatingCourse(null); // Reset updatingCourse after successful update
                setTitleAZ(''); setTitleEN(''); setTitleTR('');
                setPrice('');
                setDescriptionAZ(''); setDescriptionEN(''); setDescriptionTR('');
                setImg('');
                setDuration('');
                setSalePrice('');
                setTeacherId('');
                showToast(t('admin.updatedSuccess'));
            } else {
                console.error('Failed to update course');
                showToast(t('admin.updateFailed'), 'error');
            }
        } catch (error) {
            console.error('Error:', error);
            showToast(t('admin.updateFailed'), 'error');
        }
    };

    const deleteReview = (courseId, reviewId) => {
        setReviewToDelete({ courseId, reviewId });
        setShowReviewDeleteModal(true);
    };

    const confirmDeleteReview = async () => {
        if (!reviewToDelete) return;
        const { courseId, reviewId } = reviewToDelete;
        
        try {
            const response = await fetch(`http://localhost:8080/courses/${courseId}/reviews/${reviewId}`, {
                method: 'DELETE',
            });

            if (response.ok) {
                const updatedCourse = await response.json();
                setCourses(prev => prev.map(c => c._id === courseId ? updatedCourse : c));
                if (selectedCourse && selectedCourse._id === courseId) {
                    setSelectedCourse(updatedCourse);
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

    const handleReplyReview = async (courseId, reviewId) => {
        if (!replyText.trim()) return;

        try {
            const response = await fetch(`http://localhost:8080/courses/${courseId}/reviews/${reviewId}/reply`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ adminReply: replyText })
            });

            if (response.ok) {
                const updatedCourse = await response.json();
                setCourses(prev => prev.map(c => c._id === courseId ? updatedCourse : c));
                if (selectedCourse && selectedCourse._id === courseId) {
                    setSelectedCourse(updatedCourse);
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

    const [selectedCourse, setSelectedCourse] = useState(null);
    const [selectedTeacher, setSelectedTeacher] = useState(null);

    // Teacher Review Management within CoursesAdmin
    const [replyingToTeacher, setReplyingToTeacher] = useState(null);
    const [teacherReplyText, setTeacherReplyText] = useState('');

    const deleteTeacherReview = (teacherId, reviewId) => {
        setTeacherReviewToDelete({ teacherId, reviewId });
        setShowReviewDeleteModal(true);
    };

    const confirmDeleteTeacherReview = async () => {
        if (!teacherReviewToDelete) return;
        const { teacherId, reviewId } = teacherReviewToDelete;
        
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
                showToast(t('admin.reviewDeleteFailed'), 'error');
            }
        } catch (error) {
            console.error('Error deleting teacher review:', error);
        } finally {
            setShowReviewDeleteModal(false);
            setTeacherReviewToDelete(null);
        }
    };

    const handleReplyTeacherReview = async (teacherId, reviewId) => {
        if (!teacherReplyText.trim()) return;

        try {
            const response = await fetch(`http://localhost:8080/teachers/${teacherId}/reviews/${reviewId}/reply`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ adminReply: teacherReplyText })
            });

            if (response.ok) {
                const updatedTeacher = await response.json();
                setTeachers(prev => prev.map(t => t._id === teacherId ? updatedTeacher : t));
                if (selectedTeacher && selectedTeacher._id === teacherId) {
                    setSelectedTeacher(updatedTeacher);
                }
                setReplyingToTeacher(null);
                setTeacherReplyText('');
                showToast(t('admin.replySuccess'));
            } else {
                showToast(t('admin.replyFailed'), 'error');
            }
        } catch (error) {
            console.error('Error replying to teacher review:', error);
        }
    };

    return (
        <div id='admin'>
            <div className="admin-header">
                <div>
                    <h2>{t('admin.courses')} {t('admin.panel')}</h2>
                    <p>Kursları idarə edin, yeni kurslar əlavə edin və ya mövcud olanları yeniləyin.</p>
                </div>
            </div>

            <div className="admin-form-card">
                <h3>{updatingCourse ? 'Kursu Yenilə' : 'Yeni Kurs Əlavə Et'}</h3>
                <div className='addform'>
                    <div className="addInputs-row" style={{display: 'flex', gap: '5px', width: '100%'}}>
                        <input className='addInputs' style={{flex: 1}} type="text" placeholder="Kursun Adı (AZ)" value={titleAZ} onChange={(e) => setTitleAZ(e.target.value)} />
                        <input className='addInputs' style={{flex: 1}} type="text" placeholder="Course Title (EN)" value={titleEN} onChange={(e) => setTitleEN(e.target.value)} />
                        <input className='addInputs' style={{flex: 1}} type="text" placeholder="Kurs Adı (TR)" value={titleTR} onChange={(e) => setTitleTR(e.target.value)} />
                    </div>

                    <input
                        className='addInputs'
                        type="number"
                        placeholder={t('admin.price')}
                        value={price}
                        onChange={(e) => setPrice(e.target.value)}
                        min="1"
                    />

                    <div className="addInputs-col" style={{display: 'flex', flexDirection: 'column', gap: '5px', width: '100%'}}>
                        <textarea className='addInputs' placeholder="Açıqlama (AZ)" value={descriptionAZ} onChange={(e) => setDescriptionAZ(e.target.value)} rows={3} />
                        <textarea className='addInputs' placeholder="Description (EN)" value={descriptionEN} onChange={(e) => setDescriptionEN(e.target.value)} rows={3} />
                        <textarea className='addInputs' placeholder="Açıklama (TR)" value={descriptionTR} onChange={(e) => setDescriptionTR(e.target.value)} rows={3} />
                    </div>
                    <input
                        className='addInputs'
                        type="text"
                        placeholder={t('admin.image')}
                        value={img}
                        onChange={(e) => setImg(e.target.value)}
                    />
                    <input
                        className='addInputs'
                        type="number"
                        placeholder={t('admin.duration')}
                        value={duration}
                        onChange={(e) => setDuration(e.target.value)}
                        min="1"
                    />
                    <input
                        className='addInputs'
                        type="number"
                        placeholder={t('admin.salePrice')}
                        value={salePrice}
                        onChange={(e) => setSalePrice(e.target.value)}
                        min="1"
                    />
                    <select
                        className='addInputs'
                        value={teacherId}
                        onChange={(e) => setTeacherId(e.target.value)}
                        style={{padding: '12px', borderRadius: '8px', border: '1px solid #ddd'}}
                    >
                        <option value="">{t('teachers.title') || 'Öğretmen Seçin'}</option>
                        {teachers.map(t => (
                            <option key={t._id} value={t._id}>{t.name} {t.lastName || ''}</option>
                        ))}
                    </select>
                    {updatingCourse ? (
                        <button className="btn-save" onClick={saveUpdatedCourse}>{t('admin.save')}</button>
                    ) : (
                        <button onClick={handleAddCourse}>{t('admin.add')}</button>
                    )}
                    {updatingCourse && (
                        <button style={{background: '#95a5a6'}} onClick={() => {
                            setUpdatingCourse(null);
                            setTitleAZ(''); setTitleEN(''); setTitleTR('');
                            setPrice('');
                            setDescriptionAZ(''); setDescriptionEN(''); setDescriptionTR('');
                            setImg('');
                            setTeacherId('');
                            setDuration('');
                            setSalePrice('');
                        }}>{t('admin.cancel') || 'Ləğv et'}</button>
                    )}
                </div>
            </div>

            <div className="admin-search-filter" style={{ marginBottom: '20px', background: 'white', padding: '15px', borderRadius: '12px', boxShadow: '0 4px 15px rgba(0,0,0,0.05)' }}>
                <input 
                    type="text" 
                    placeholder={t('admin.searchCourse') || 'Kurs axtar...'}
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    style={{ width: '100%', padding: '12px 20px', borderRadius: '8px', border: '1.5px solid #eee', fontSize: '15px', outline: 'none' }}
                />
            </div>

            <div className="admin-table-card">
                <table>
                    <thead>
                        <tr>
                            <th onClick={() => requestSort('title')} style={{ cursor: 'pointer' }}>
                                {t('admin.title')} {getSortIcon('title')}
                            </th>
                            <th onClick={() => requestSort('price')} style={{ cursor: 'pointer' }}>
                                {t('admin.price')} {getSortIcon('price')}
                            </th>
                            <th>{t('admin.description')}</th>
                            <th>{t('admin.image')}</th>
                            <th onClick={() => requestSort('duration')} style={{ cursor: 'pointer' }}>
                                {t('admin.duration')} {getSortIcon('duration')}
                            </th>
                            <th onClick={() => requestSort('salePrice')} style={{ cursor: 'pointer' }}>
                                {t('admin.salePrice')} {getSortIcon('salePrice')}
                            </th>
                            <th onClick={() => requestSort('purchaseCount')} style={{ cursor: 'pointer' }}>
                                {t('admin.purchaseCount')} {getSortIcon('purchaseCount')}
                            </th>
                            <th>{t('teachers.title') || 'Müəllim'}</th>
                            <th>{t('admin.actions')}</th>
                        </tr>
                    </thead>
                    <tbody>
                        {filteredAndSortedCourses.map((course) => (
                            <tr key={course._id}>
                                <td>
                                    <span 
                                        className="course-title-click" 
                                        onClick={() => setSelectedCourse(course)}
                                    >
                                        {typeof course.title === 'object' ? course.title?.az : course.title}
                                    </span>
                                </td>
                                <td>${course.price}</td>
                                <td 
                                    className="course-desc-click" 
                                    onClick={() => setSelectedCourse(course)}
                                    style={{maxWidth: '200px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap'}}
                                    title={t('admin.viewDescription') || 'Tam təsviri gör'}
                                >
                                    {typeof course.description === 'object' ? course.description?.az : course.description}
                                </td>
                                <td><img src={course.img} alt="Course" /></td>
                                <td>{course.duration || 0} {t('courses.hoursUnit')}</td>
                                <td>{course.salePrice ? `$${course.salePrice}` : '-'}</td>
                                <td>{course.purchaseCount || 0}</td>
                                <td>
                                    {teachers.find(t => t._id === course.teacherId) ? (
                                        <span 
                                            className="course-title-click"
                                            onClick={() => setSelectedTeacher(teachers.find(t => t._id === course.teacherId))}
                                        >
                                            {teachers.find(t => t._id === course.teacherId).name} {teachers.find(t => t._id === course.teacherId).lastName || ''}
                                        </span>
                                    ) : '-'}
                                </td>
                                <td>
                                    <div className="action-btns">
                                        <button className="btn-update" onClick={() => handleUpdateCourse(course)} title={t('admin.update')}><FaEdit /></button>
                                        <button className="btn-delete" onClick={() => handleDeleteCourse(course)} title={t('admin.delete')}><FaTrashAlt /></button>
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {/* Course Details Modal */}
            {selectedCourse && (
                <div className="admin-modal-overlay" onClick={() => setSelectedCourse(null)}>
                    <div className="admin-modal-content" onClick={e => e.stopPropagation()}>
                        <button className="modal-close-btn" onClick={() => setSelectedCourse(null)}>✕</button>
                        <div className="course-detail-card">
                            <div className="admin-course-details-top">
                                <div className="course-detail-img">
                                    <img src={selectedCourse.img} alt={selectedCourse.title} />
                                </div>
                                <div className="course-detail-info">
                                    <h2>{typeof selectedCourse.title === 'object' ? selectedCourse.title?.az : selectedCourse.title}</h2>
                                    <p className="course-id">ID: {selectedCourse._id}</p>
                                    <div className="detail-row">
                                        <strong>{t('admin.price')}:</strong>
                                        <span>${selectedCourse.price} {selectedCourse.salePrice && <>({t('admin.salePrice')}: ${selectedCourse.salePrice})</>}</span>
                                    </div>
                                    <div className="detail-row">
                                        <strong>{t('admin.duration')}:</strong>
                                        <span>{selectedCourse.duration || 0} {t('courses.hoursUnit')}</span>
                                    </div>
                                    <div className="detail-row">
                                        <strong>{t('admin.purchaseCount')}:</strong>
                                        <span>{selectedCourse.purchaseCount || 0}</span>
                                    </div>
                                    <div className="detail-row">
                                        <strong>{t('admin.rating', { defaultValue: 'Qiymətləndirmə' })}:</strong>
                                        <span>
                                            {selectedCourse.ratings?.length > 0 ? (
                                                <>
                                                    {(selectedCourse.ratings.reduce((a, b) => a + b.stars, 0) / selectedCourse.ratings.length).toFixed(1)} ⭐ 
                                                    ({selectedCourse.ratings.length} {t('admin.votes', { defaultValue: 'səs' })})
                                                </>
                                            ) : t('admin.noRatings', { defaultValue: 'Hələ yoxdur' })}
                                        </span>
                                    </div>
                                    <div className="detail-row">
                                        <strong>{t('teachers.title', { defaultValue: 'Müəllim' })}:</strong>
                                        <span 
                                            className="course-title-click"
                                            onClick={() => {
                                                const tcr = teachers.find(t => t._id === selectedCourse.teacherId);
                                                if (tcr) {
                                                    setSelectedTeacher(tcr);
                                                    setSelectedCourse(null);
                                                }
                                            }}
                                        >
                                            {teachers.find(t => t._id === selectedCourse.teacherId) ? 
                                                `${teachers.find(t => t._id === selectedCourse.teacherId).name} ${teachers.find(t => t._id === selectedCourse.teacherId).lastName || ''}` 
                                                : 'Təyin edilməyib'}
                                        </span>
                                    </div>
                                    <div className="detail-row description">
                                        <strong>{t('admin.description')}:</strong>
                                        <p>{typeof selectedCourse.description === 'object' ? selectedCourse.description?.az : selectedCourse.description}</p>
                                    </div>
                                </div>
                            </div>

                            <div className="modal-reviews-section">
                                <h3>{t('admin.reviews', { defaultValue: 'Rəylər' })} ({selectedCourse.reviews?.length || 0})</h3>
                                {selectedCourse.reviews && selectedCourse.reviews.length > 0 ? (
                                    <div className="reviews-list-admin">
                                        {selectedCourse.reviews.map((rev) => (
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
                                                            onClick={() => deleteReview(selectedCourse._id, rev._id)}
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
                                                            <button onClick={() => handleReplyReview(selectedCourse._id, rev._id)}>{t('admin.send') || 'Göndər'}</button>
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

            {/* Teacher Details Modal */}
            {selectedTeacher && (
                <div className="admin-modal-overlay" onClick={() => setSelectedTeacher(null)}>
                    <div className="admin-modal-content" onClick={e => e.stopPropagation()}>
                        <button className="modal-close-btn" onClick={() => setSelectedTeacher(null)}>✕</button>
                        <div className="course-detail-card">
                            <div className="admin-course-details-top">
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
                                                    .map(c => <div key={c._id} className="course-name-tag">• {typeof c.title === 'object' ? (c.title[i18n.language] || c.title.az || "") : c.title}</div>)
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
                                                                setReplyingToTeacher(rev._id);
                                                                setTeacherReplyText(rev.adminReply || '');
                                                            }}
                                                        >
                                                            {rev.adminReply ? t('admin.editReply') || 'Düzəlt' : t('admin.reply') || 'Cavabla'}
                                                        </button>
                                                        <button 
                                                            className="btn-delete-review" 
                                                            onClick={() => deleteTeacherReview(selectedTeacher._id, rev._id)}
                                                        >
                                                            {t('admin.delete')}
                                                        </button>
                                                    </div>
                                                </div>
                                                <p className="review-comment-admin">{rev.comment}</p>
                                                
                                                {rev.adminReply && replyingToTeacher !== rev._id && (
                                                    <div className="admin-reply-box">
                                                        <strong>{t('admin.replyTitle') || 'Admin Cavabı'}:</strong>
                                                        <p>{rev.adminReply}</p>
                                                    </div>
                                                )}

                                                {replyingToTeacher === rev._id && (
                                                    <div className="reply-input-area">
                                                        <textarea 
                                                            value={teacherReplyText}
                                                            onChange={(e) => setTeacherReplyText(e.target.value)}
                                                            placeholder={t('admin.replyPlaceholder') || 'Cavabınızı yazın...'}
                                                        />
                                                        <div className="reply-btns">
                                                            <button onClick={() => handleReplyTeacherReview(selectedTeacher._id, rev._id)}>{t('admin.send') || 'Göndər'}</button>
                                                            <button className="btn-cancel" onClick={() => setReplyingToTeacher(null)}>{t('admin.cancel') || 'Ləğv et'}</button>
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
                        <strong style={{ color: '#1a1a2e' }}>
                            {typeof courseToDelete?.title === 'object' ? (courseToDelete?.title[i18n.language] || courseToDelete?.title.az || "") : courseToDelete?.title}
                        </strong> 
                        {" kursunu silmək istədiyinizə əminsiniz?"}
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
                onConfirm={reviewToDelete ? confirmDeleteReview : confirmDeleteTeacherReview}
                onCancel={() => {
                    setShowReviewDeleteModal(false);
                    setReviewToDelete(null);
                    setTeacherReviewToDelete(null);
                }}
            />
        </div>
    );
};

export default CoursesAdmin;
