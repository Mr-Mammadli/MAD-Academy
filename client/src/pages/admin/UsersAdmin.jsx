import React, { useState, useEffect } from 'react';
import './CSS-S-Admin/Admin.css';
import { useTranslation } from 'react-i18next';
import { useLocation, useNavigate } from 'react-router-dom';
import { FaTrashAlt } from 'react-icons/fa';
import ConfirmModal from '../../components/client/ConfirmModal';

const UsersAdmin = () => {
    const { t, i18n } = useTranslation();
    const location = useLocation();
    const navigate = useNavigate();
    const [users, setUsers] = useState([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedUser, setSelectedUser] = useState(null);
    const [purchases, setPurchases] = useState([]);
    const [allCourses, setAllCourses] = useState([]);
    const [allTeachers, setAllTeachers] = useState([]);
    const [allNews, setAllNews] = useState([]);

    const showToast = (message, type = 'success') => {
        window.dispatchEvent(new CustomEvent('showAdminToast', { 
            detail: { message, type } 
        }));
    };

    useEffect(() => {
        const init = async () => {
            const fetchedUsers = await fetchUsers();
            await fetchGlobalData();
            
            // Check if we arrived here from Purchases with a specific user to open
            if (location.state?.openUserId && fetchedUsers) {
                const user = fetchedUsers.find(u => u._id === location.state.openUserId);
                if (user) {
                    setSelectedUser(user);
                    // Clear state to avoid reopening on refresh
                    navigate(location.pathname, { replace: true, state: {} });
                }
            }
        };
        init();
    }, [location.state]);

    const fetchUsers = async () => {
        try {
            const response = await fetch('http://localhost:8080/users');
            if (response.ok) {
                const data = await response.json();
                setUsers(data);
                return data;
            } else {
                console.error('Failed to fetch users');
            }
        } catch (error) {
            console.error('Error:', error);
        }
    };

    const fetchGlobalData = async () => {
        try {
            const [pRes, cRes, tRes, nRes] = await Promise.all([
                fetch('http://localhost:8080/purchases'),
                fetch('http://localhost:8080/courses'),
                fetch('http://localhost:8080/teachers'),
                fetch('http://localhost:8080/news')
            ]);
            
            if (pRes.ok) setPurchases(await pRes.json());
            if (cRes.ok) setAllCourses(await cRes.json());
            if (tRes.ok) setAllTeachers(await tRes.json());
            if (nRes.ok) setAllNews(await nRes.json());
        } catch (error) {
            console.error('Error fetching global data:', error);
        }
    };

    // Delete confirmation states
    const [showDeleteModal, setShowDeleteModal] = useState(false);
    const [userToDelete, setUserToDelete] = useState(null);

    const handleDeleteUser = (user) => {
        setUserToDelete(user);
        setShowDeleteModal(true);
    };

    const filteredUsers = users.filter(user => 
        user.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        user.lastName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        user.username?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        user.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        user.phone?.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const confirmDelete = async () => {
        if (!userToDelete) return;
        try {
            const response = await fetch(`http://localhost:8080/users/${userToDelete._id}`, {
                method: 'DELETE',
            });

            if (response.ok) {
                fetchUsers();
                setShowDeleteModal(false);
                setUserToDelete(null);
                showToast(t('admin.deletedSuccess'));
            } else {
                console.error('Failed to delete user');
            }
        } catch (error) {
            console.error('Error:', error);
        }
    };

    return (
        <div id='admin'>
            <div className="admin-header">
                <div>
                    <h2>{t('admin.users')} {t('admin.panel')}</h2>
                    <p>Qeydiyyatdan keçmiş istifadəçilərin məlumatlarını idarə edin.</p>
                </div>
            </div>

            <div className="admin-search-filter" style={{ marginBottom: '20px', background: 'white', padding: '15px', borderRadius: '12px', boxShadow: '0 4px 15px rgba(0,0,0,0.05)' }}>
                <input 
                    type="text" 
                    placeholder={t('admin.searchUser') || 'İstifadəçilərdə axtar...'}
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    style={{ width: '100%', padding: '12px 20px', borderRadius: '8px', border: '1.5px solid #eee', fontSize: '15px', outline: 'none' }}
                />
            </div>

            <div className="admin-table-card">
                <table>
                    <thead>
                        <tr>
                            <th>Şəkil</th>
                            <th>{t('admin.name')}</th>
                            <th>{t('admin.lastName')}</th>
                            <th>{t('admin.username')}</th>
                            <th>{t('admin.email')}</th>
                            <th>{t('admin.phone')}</th>
                            <th>{t('admin.password')}</th>
                            <th>{t('admin.actions')}</th>
                        </tr>
                    </thead>
                    <tbody>
                        {filteredUsers.map((user) => (
                            <tr key={user._id}>
                                <td>
                                    {user.img ? (
                                        <img src={user.img} alt={user.name} style={{width: '40px', height: '40px', borderRadius: '50%', objectFit: 'cover'}} />
                                    ) : (
                                        <div style={{width: '40px', height: '40px', borderRadius: '50%', background: '#eee', display: 'flex', alignItems: 'center', justifyContent: 'center'}}>👤</div>
                                    )}
                                </td>
                                <td>{user.name}</td>
                                <td>{user.lastName}</td>
                                <td>
                                    <span 
                                        className="course-title-click" 
                                        onClick={() => {
                                            fetchGlobalData(); // Refresh data from DB
                                            setSelectedUser(user);
                                        }}
                                    >
                                        {user.username}
                                    </span>
                                </td>
                                <td>
                                    <a href={`mailto:${user.email}`} title="E-poçt göndər">
                                        {user.email}
                                    </a>
                                </td>
                                <td>
                                    {user.phone ? (
                                        <a href={`tel:${user.phone}`} title="Zəng et">
                                            {user.phone}
                                        </a>
                                    ) : '-'}
                                </td>
                                <td>********</td>
                                <td>
                                    <div className="action-btns">
                                        <button className="btn-delete" style={{width: '100%'}} onClick={() => handleDeleteUser(user)} title={t('admin.delete')}><FaTrashAlt /></button>
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {/* User Details Modal */}
            {selectedUser && (
                <div className="admin-modal-overlay" onClick={() => setSelectedUser(null)}>
                    <div className="admin-modal-content" onClick={e => e.stopPropagation()} style={{maxWidth: '1000px'}}>
                        <button className="modal-close-btn" onClick={() => setSelectedUser(null)}>✕</button>
                        
                        <div className="user-detail-container">
                            <div className="user-detail-info-header">
                                <div className="user-detail-avatar-large">
                                    {selectedUser.img ? (
                                        <img src={selectedUser.img} alt={selectedUser.username} />
                                    ) : (
                                        <div className="avatar-placeholder">👤</div>
                                    )}
                                </div>
                                <div className="user-detail-main-text">
                                    <h2>{selectedUser.name} {selectedUser.lastName}</h2>
                                    <p className="user-handle">@{selectedUser.username}</p>
                                    <div className="user-contact-stats">
                                        <span>📧 {selectedUser.email}</span>
                                        {selectedUser.phone && <span>📞 {selectedUser.phone}</span>}
                                    </div>
                                </div>
                            </div>

                            <div className="user-detail-grid">
                                <section className="user-detail-section">
                                    <h3>📚 {t('admin.purchasedCourses', { defaultValue: 'Alınan Kurslar' })}</h3>
                                    <div className="user-purchases-list">
                                        {purchases.filter(p => p.userId === selectedUser._id).length > 0 ? (
                                            purchases.filter(p => p.userId === selectedUser._id).map((p, idx) => (
                                                <div key={idx} className="user-p-item">
                                                    <div className="user-p-title">{typeof p.courseTitle === 'object' ? (p.courseTitle[i18n.language] || p.courseTitle.az || "") : p.courseTitle} (x{p.count || 1})</div>
                                                    <div className="user-p-meta">
                                                        <span>${p.price}</span>
                                                        <span>{new Date(p.date).toLocaleDateString()}</span>
                                                    </div>
                                                </div>
                                            ))
                                        ) : (
                                            <p className="no-data-msg">Kurs alınmayıb.</p>
                                        )}
                                    </div>
                                </section>

                                <section className="user-detail-section">
                                    <h3>💬 {t('admin.userActivity', { defaultValue: 'Fəaliyyət (Rəylər və Qiymətlər)' })}</h3>
                                    <div className="user-all-reviews">
                                        {(() => {
                                            const allActivities = [
                                                // Reviews & Comments
                                                ...allCourses.flatMap(c => (c.reviews || []).filter(r => r.userId === selectedUser._id).map(r => ({ ...r, type: 'course', activity: 'review', target: typeof c.title === 'object' ? (c.title[i18n.language] || c.title.az || "") : c.title, date: r.createdAt, text: r.comment }))),
                                                ...allTeachers.flatMap(t => (t.reviews || []).filter(r => r.userId === selectedUser._id).map(r => ({ ...r, type: 'teacher', activity: 'review', target: `${t.name} ${t.lastName}`, date: r.createdAt, text: r.comment }))),
                                                ...allNews.flatMap(n => (n.comments || []).filter(c => c.userId === selectedUser._id || (c.user === selectedUser.username && !c.userId)).map(c => ({ ...c, type: 'news', activity: 'comment', target: typeof n.title === 'object' ? (n.title[i18n.language] || n.title.az || "") : n.title, date: c.date, text: c.text }))),
                                                
                                                // Ratings
                                                ...allCourses.flatMap(c => (c.ratings || []).filter(r => r.userId === selectedUser._id).map(r => ({ type: 'course', activity: 'rating', target: typeof c.title === 'object' ? (c.title[i18n.language] || c.title.az || "") : c.title, value: `${r.stars} ⭐` }))),
                                                ...allTeachers.flatMap(t => (t.ratings || []).filter(r => r.userId === selectedUser._id).map(r => ({ type: 'teacher', activity: 'rating', target: `${t.name} ${t.lastName}`, value: `${r.stars} ⭐` }))),
                                                ...allNews.flatMap(n => (n.ratings || []).filter(r => r.userId === selectedUser._id || (r.user === selectedUser.username && !r.userId)).map(r => ({ type: 'news', activity: 'rating', target: typeof n.title === 'object' ? (n.title[i18n.language] || n.title.az || "") : n.title, value: `${r.value}/10 🌟` }))),
                                                
                                                // Likes & Unlikes
                                                ...allNews.filter(n => (n.likes || []).some(l => l === selectedUser._id || l === selectedUser.username)).map(n => ({ type: 'news', activity: 'like', target: typeof n.title === 'object' ? (n.title[i18n.language] || n.title.az || "") : n.title, date: n.date })),
                                                ...allNews.filter(n => (n.unlikes || []).some(u => u === selectedUser._id || u === selectedUser.username)).map(n => ({ type: 'news', activity: 'unlike', target: typeof n.title === 'object' ? (n.title[i18n.language] || n.title.az || "") : n.title, date: n.date })),
                                            ].sort((a, b) => {
                                                const dateA = new Date(a.date || a.createdAt || 0);
                                                const dateB = new Date(b.date || b.createdAt || 0);
                                                return dateB - dateA;
                                            });

                                            return allActivities.length > 0 ? (
                                                allActivities.map((act, idx) => (
                                                    <div key={idx} className={`user-activity-item act-${act.activity}`}>
                                                        <div className="activity-header">
                                                            <span className={`activity-badge ${act.type}`}>{act.type === 'course' ? 'Kurs' : act.type === 'teacher' ? 'Müəllim' : 'Xəbər'}</span>
                                                            <span className="activity-type-badge">{
                                                                act.activity === 'review' ? 'Rəy' : 
                                                                act.activity === 'comment' ? 'Şərh' : 
                                                                act.activity === 'rating' ? 'Qiymət' : 
                                                                act.activity === 'like' ? 'Bəyənmə' : 'Bəyənməmə'
                                                            }</span>
                                                            <span className="activity-target">{act.target}</span>
                                                            {act.date && <span className="activity-date">{new Date(act.date).toLocaleDateString()}</span>}
                                                        </div>
                                                        {act.activity === 'rating' ? (
                                                            <p className="activity-value-text">{act.value}</p>
                                                        ) : (act.activity === 'like' || act.activity === 'unlike') ? (
                                                            <p className="activity-action-text">{act.activity === 'like' ? '👍 Xəbəri bəyəndi' : '👎 Xəbəri bəyənmədi'}</p>
                                                        ) : (
                                                            <p className="activity-text">{act.text}</p>
                                                        )}
                                                    </div>
                                                ))
                                            ) : (
                                                <p className="no-data-msg">Heç bir aktivlik yoxdur.</p>
                                            );
                                        })()}
                                    </div>
                                </section>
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
                        <strong style={{ color: '#1a1a2e' }}>{userToDelete?.name} {userToDelete?.lastName} ({userToDelete?.username})</strong> 
                        {" adlı istifadəçini silmək istədiyinizə əminsiniz? Bu əməliyyat geri qaytarıla bilməz."}
                    </span>
                }
                onConfirm={confirmDelete}
                onCancel={() => setShowDeleteModal(false)}
            />
        </div>
    );
};

export default UsersAdmin;
