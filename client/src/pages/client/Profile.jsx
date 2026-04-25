import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate, useLocation } from 'react-router-dom';
import { FaEye, FaEyeSlash } from 'react-icons/fa';
import Toast, { useToast } from '../../components/client/Toast';
import './Profile.css';

import { getFromLocalStorage, saveToLocalStorage, removeFromLocalStorage } from '../../utils/storage';

const Profile = () => {
    const { t, i18n } = useTranslation();
    const navigate = useNavigate();
    const location = useLocation();
    const { toasts, showToast, removeToast } = useToast();
    const [user, setUser] = useState(null);
    const [editing, setEditing] = useState(false);
    const [form, setForm] = useState({ name: '', lastName: '', username: '', email: '', currentPassword: '', password: '', phone: '', img: '' });
    const [saving, setSaving] = useState(false);
    const [success, setSuccess] = useState(false);
    const [base64Img, setBase64Img] = useState('');
    const [purchases, setPurchases] = useState([]);
    const [selectedPurchase, setSelectedPurchase] = useState(null);
    const [showCurrentPassword, setShowCurrentPassword] = useState(false);
    const [showNewPassword, setShowNewPassword] = useState(false);
    const toastShown = React.useRef(false);

    useEffect(() => {
        if (location.state?.purchaseSuccess && !toastShown.current) {
            toastShown.current = true;
            showToast(t('cart.purchaseSuccess', { defaultValue: 'Təbriklər! Kurs uğurla alındı.' }), 'success', '🎉');
            
            // Clear the state completely to prevent any chance of re-triggering
            navigate(location.pathname, { replace: true, state: {} });
        }
    }, [location.state, navigate, location.pathname, showToast, t]);

    useEffect(() => {
        window.scrollTo(0, 0);
        const storedUser = getFromLocalStorage('loggedInUser');
        if (!storedUser) {
            navigate('/');
            return;
        }

        // Set initial data from storage
        setUser(storedUser);
        setForm({
            name: storedUser.name || '',
            lastName: storedUser.lastName || '',
            username: storedUser.username || '',
            email: storedUser.email || '',
            currentPassword: '',
            password: '',
            phone: (storedUser.phone || '').replace(/^\+?994/, ''),
            img: storedUser.img || ''
        });
        setBase64Img(storedUser.img || '');

        // Fetch latest data from server
        const fetchUserData = async () => {
            try {
                const response = await fetch(`http://localhost:8080/users/${storedUser._id}`);
                if (response.ok) {
                    const latestData = await response.json();
                    setUser(latestData);
                    saveToLocalStorage('loggedInUser', latestData);
                    setForm({
                        name: latestData.name || '',
                        lastName: latestData.lastName || '',
                        username: latestData.username || '',
                        email: latestData.email || '',
                        currentPassword: '',
                        password: '',
                        phone: (latestData.phone || '').replace(/^\+?994/, ''),
                        img: latestData.img || ''
                    });
                    setBase64Img(latestData.img || '');
                }
            } catch (error) {
                console.error('Failed to fetch user data:', error);
            }
        };

        const fetchPurchases = async () => {
            try {
                const response = await fetch(`http://localhost:8080/purchases/user/${storedUser._id}`);
                if (response.ok) {
                    const data = await response.json();
                    setPurchases(data);
                }
            } catch (error) {
                console.error('Failed to fetch purchases:', error);
            }
        };

        fetchUserData();
        fetchPurchases();
    }, [navigate]);

    const handleChange = (e) => {
        let value = e.target.value;
        if (e.target.name === 'phone') {
            value = value.replace(/\D/g, '');
        }
        setForm({ ...form, [e.target.name]: value });
    };

    const handleFileChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            if (file.size > 2 * 1024 * 1024) { // 2MB limit
                alert(t('profile.imageTooLarge', { defaultValue: 'Şəkil çox böyükdür (maks 2MB)' }));
                return;
            }
            const reader = new FileReader();
            reader.onloadend = () => {
                setBase64Img(reader.result);
                setForm(prev => ({ ...prev, img: reader.result }));
            };
            reader.readAsDataURL(file);
        }
    };

    const handleSave = async () => {
        // Email validation
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(form.email)) {
            showToast(t('common.validation.invalidEmail'), 'error', '✉️');
            return;
        }

        // Current password check logic:
        // 1. If user entered something in "Current Password" field, validate it even if they aren't changing the password.
        // 2. If user is trying to set a NEW password, then Current Password is MANDATORY and must be correct.
        // Check if sensitive fields are being changed
        const isSensitiveChange = 
            form.username.toLowerCase() !== user.username ||
            form.email !== user.email ||
            ('+994' + form.phone) !== user.phone ||
            form.password;

        if (isSensitiveChange || form.currentPassword) {
            if (!form.currentPassword) {
                let msg = t('profile.currentPasswordRequired');
                if (form.password) msg = t('profile.passwordChangePasswordRequired');
                else if (('+994' + form.phone) !== user.phone) msg = t('profile.phoneChangePasswordRequired');
                else if (form.email !== user.email) msg = t('profile.emailChangePasswordRequired');
                else if (form.username.toLowerCase() !== user.username) msg = t('profile.usernameChangePasswordRequired');

                showToast(msg, 'error', '🔑');
                setSaving(false);
                return;
            }
            if (form.currentPassword !== user.password) {
                showToast(t('profile.currentPasswordWrong'), 'error', '❌');
                setSaving(false);
                return;
            }
        }

        // Phone exact 9-digit validation
        if (form.phone && !/^[0-9]{9}$/.test(form.phone)) {
            showToast(t('common.validation.onlyNumbers', { defaultValue: 'Nömrə yalnız 9 rəqəmdən ibarət olmalıdır. (Məs: 501234567)' }), 'error', '📱');
            return;
        }

        setSaving(true);
        try {
            const body = { 
                name: form.name, 
                lastName: form.lastName, 
                username: form.username, 
                email: form.email, 
                phone: '+994' + form.phone,
                img: base64Img,
                currentPassword: form.currentPassword
            };
            if (form.password) body.password = form.password;

            const response = await fetch(`http://localhost:8080/users/${user._id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(body)
            });

            if (response.ok) {
                const updated = await response.json();
                // Update storage
                const stored = getFromLocalStorage('loggedInUser');
                const merged = { ...stored, ...updated };
                saveToLocalStorage('loggedInUser', merged);
                setUser(merged);
                setEditing(false);
                setSuccess(true);
                // Clear password fields
                setForm(prev => ({ ...prev, password: '', currentPassword: '' }));
                // Notify Header to update name/avatar
                window.dispatchEvent(new Event('loginSuccess'));
                showToast(t('profile.saved'), 'success', '✅');
                setTimeout(() => setSuccess(false), 3000);
            } else {
                const errorData = await response.json();
                if (errorData.error === 'current_password_wrong') {
                    showToast(t('profile.currentPasswordWrong'), 'error', '❌');
                } else if (errorData.error === 'current_password_required') {
                    showToast(t('profile.currentPasswordRequired'), 'error', '🔑');
                } else if (errorData.error === 'duplicate_username') {
                    showToast(t('profile.usernameTaken'), 'error', '👤');
                } else if (errorData.error === 'duplicate_email') {
                    showToast(t('profile.emailTaken'), 'error', '✉️');
                } else if (errorData.error === 'duplicate_phone') {
                    showToast(t('profile.phoneTaken', { defaultValue: 'Bu telefon nömrəsi artıq başqa istifadəçi tərəfindən qeydiyyatdan keçib!' }), 'error', '📱');
                } else {
                    const fallbackError = t('common.error').includes('{{message}}') ? t('common.error', { message: t('common.unknownError', { defaultValue: 'Bilinməyən xəta' }) }) : t('common.error');
                    showToast(errorData.message || fallbackError, 'error', '❌');
                }
            }
        } catch (err) {
            console.error(err);
            showToast(t('common.error', { message: err.message }), 'error', '❌');
        }
        setSaving(false);
    };

    const handleLogout = () => {
        saveToLocalStorage('isLogin', 'false');
        removeFromLocalStorage('loggedInUser');
        window.dispatchEvent(new Event('logoutSuccess'));
        navigate('/');
    };

    if (!user) return <div className="profile-loading">{t('common.loading')}</div>;

    const initials = `${user.name?.[0] || ''}${user.lastName?.[0] || ''}`.toUpperCase() || 'U';

    return (
        <div id="profilePage">
            <div className="profile-hero">
                <div className="profile-avatar-container">
                    {user.img ? (
                        <img src={user.img} alt="Profile" className="profile-avatar-img" />
                    ) : (
                        <div className="profile-avatar-large">{initials}</div>
                    )}
                    {editing && (
                        <label htmlFor="profile-img-input" className="edit-avatar-overlay">
                            <span>{t('profile.change', { defaultValue: 'Dəyiş' })}</span>
                            <input 
                                id="profile-img-input"
                                type="file" 
                                accept="image/*" 
                                onChange={handleFileChange} 
                                style={{ display: 'none' }} 
                            />
                        </label>
                    )}
                </div>
                <h1>{user.name} {user.lastName}</h1>
                <p>@{user.username}</p>
            </div>

            <div className="profile-card">
                {success && <div className="success-msg">✓ {t('profile.saved')}</div>}

                <div className="profile-fields">
                    <div className="field-group">
                        <label>{t('profile.name')}</label>
                        {editing
                            ? <input name="name" value={form.name} onChange={handleChange} />
                            : <p>{user.name}</p>}
                    </div>
                    <div className="field-group">
                        <label>{t('profile.lastName')}</label>
                        {editing
                            ? <input name="lastName" value={form.lastName} onChange={handleChange} />
                            : <p>{user.lastName}</p>}
                    </div>
                    <div className="field-group">
                        <label>{t('profile.username')}</label>
                        {editing
                            ? <input name="username" value={form.username} onChange={handleChange} />
                            : <p>@{user.username}</p>}
                    </div>
                    <div className="field-group">
                        <label>{t('profile.email')}</label>
                        {editing
                            ? <input name="email" type="email" value={form.email} onChange={handleChange} />
                            : <p>{user.email}</p>}
                    </div>
                    <div className="field-group">
                        <label>{t('profile.phone')}</label>
                        {editing
                            ? (
                                <div className="phone-input-wrapper-profile">
                                    <div className="country-prefix">
                                        <img src="https://flagcdn.com/w20/az.png" alt="AZ" />
                                        <span>+994</span>
                                    </div>
                                    <input 
                                        name="phone" 
                                        value={form.phone} 
                                        onChange={handleChange} 
                                        inputMode="numeric"
                                        placeholder="XXXXXXXXX"
                                        maxLength={9}
                                    />
                                </div>
                            )
                            : <p>{user.phone || '-'}</p>}
                    </div>
                    {editing && (
                        <>
                            <div className="field-group">
                                <label>{t('profile.currentPassword', { defaultValue: 'Cari Şifrə' })}</label>
                                <div className="password-input-wrapper">
                                    <input 
                                        name="currentPassword" 
                                        type={showCurrentPassword ? "text" : "password"} 
                                        value={form.currentPassword} 
                                        onChange={handleChange} 
                                        placeholder={t('profile.currentPasswordPlaceholder', { defaultValue: 'Cari şifrənizi daxil edin' })} 
                                    />
                                    <button 
                                        type="button" 
                                        className="toggle-password-btn-profile"
                                        onClick={() => setShowCurrentPassword(!showCurrentPassword)}
                                    >
                                        {showCurrentPassword ? <FaEyeSlash /> : <FaEye />}
                                    </button>
                                </div>
                            </div>
                            <div className="field-group">
                                <label>{t('profile.newPassword')}</label>
                                <div className="password-input-wrapper">
                                    <input 
                                        name="password" 
                                        type={showNewPassword ? "text" : "password"} 
                                        value={form.password} 
                                        onChange={handleChange} 
                                        placeholder={t('profile.passwordPlaceholder')} 
                                    />
                                    <button 
                                        type="button" 
                                        className="toggle-password-btn-profile"
                                        onClick={() => setShowNewPassword(!showNewPassword)}
                                    >
                                        {showNewPassword ? <FaEyeSlash /> : <FaEye />}
                                    </button>
                                </div>
                            </div>
                        </>
                    )}
                </div>

                <div className="profile-actions">
                    {editing ? (
                        <>
                            <button className="btn-save" onClick={handleSave} disabled={saving}>
                                {saving ? '...' : t('profile.save')}
                            </button>
                            <button className="btn-cancel" onClick={() => setEditing(false)}>{t('profile.cancel')}</button>
                        </>
                    ) : (
                        <button className="btn-edit" onClick={() => setEditing(true)}>{t('profile.edit')}</button>
                    )}
                    <button className="btn-logout" onClick={handleLogout}>{t('navbar.logout')}</button>
                </div>
            </div>

            <div className="my-courses-section">
                <h2>{t('profile.myCourses', { defaultValue: 'Mənim Kurslarım' })}</h2>
                {purchases.length > 0 ? (
                    <div className="purchases-grid">
                        {Object.values(purchases.reduce((acc, curr) => {
                            // Composite key: code IF available, otherwise timestamp (down to the minute/second)
                            // This ensures that even for old data without codes, items bought together stay together
                            const date = new Date(curr.date);
                            const timeKey = `${date.getFullYear()}-${date.getMonth()}-${date.getDate()}-${date.getHours()}-${date.getMinutes()}-${date.getSeconds()}`;
                            const groupKey = curr.code || `time-${timeKey}`;
                            
                            if (!acc[groupKey]) {
                                acc[groupKey] = { 
                                    ...curr, 
                                    allItems: [curr], 
                                    totalTransactionPrice: curr.price 
                                };
                            } else {
                                // Simple check to avoid double adding same item if API returns duplicate (safeguard)
                                if (!acc[groupKey].allItems.find(item => item._id === curr._id)) {
                                    acc[groupKey].allItems.push(curr);
                                    acc[groupKey].totalTransactionPrice += curr.price;
                                }
                            }
                            return acc;
                        }, {})).map(group => (
                            <div key={group._id} className="purchase-item-grouped">
                                <div className="purchase-info">
                                    <div className="purchase-titles-list">
                                        {group.allItems.map((item, i) => (
                                            <h3 key={i}>{typeof item.courseTitle === 'object' ? (item.courseTitle[i18n.language] || item.courseTitle.az || item.courseTitle.en || "") : item.courseTitle}</h3>
                                        ))}
                                    </div>
                                    <p className="purchase-date">{new Date(group.date).toLocaleString('az-AZ')}</p>
                                </div>
                                <div className="purchase-meta">
                                    <div className="purchase-price">${group.totalTransactionPrice}</div>
                                    <button className="view-receipt-btn-modern" onClick={() => setSelectedPurchase(group)}>
                                        {t('profile.viewReceipt', { defaultValue: 'Çeki görüntülə' })}
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                ) : (
                    <p className="no-courses">{t('profile.noPurchases', { defaultValue: 'Hələ heç bir kurs almamısınız.' })}</p>
                )}
            </div>

            {/* Receipt Modal */}
            {selectedPurchase && (
                <div className="receipt-modal-overlay" onClick={() => setSelectedPurchase(null)}>
                    <div className="receipt-modal-content premium-receipt" onClick={e => e.stopPropagation()}>
                        <span className="receipt-close" onClick={() => setSelectedPurchase(null)}>&times;</span>
                        
                        <div className="receipt-header">
                            <img src="/mad_favicon.png" alt="MAD Academy" className="receipt-logo" />
                            <h2>{t('cart.paymentInfo.title', { defaultValue: 'ÖDƏNİŞ ÇEKİ' })}</h2>
                            {selectedPurchase.code && (
                                <div className="receipt-code">ID: {selectedPurchase.code}</div>
                            )}
                        </div>

                        <div className="receipt-divider"></div>

                        <div className="receipt-section">
                            <div className="receipt-row">
                                <span>{t('profile.username', { defaultValue: 'İstifadəçi adı' })}:</span>
                                <strong>@{user.username}</strong>
                            </div>
                            <div className="receipt-row">
                                <span>{t('profile.name', { defaultValue: 'Ad Soyad' })}:</span>
                                <strong>{user.name} {user.lastName}</strong>
                            </div>
                            <div className="receipt-row">
                                <span>{t('admin.date', { defaultValue: 'Tarix' })}:</span>
                                <strong>{new Date(selectedPurchase.date).toLocaleString('az-AZ')}</strong>
                            </div>
                        </div>

                        <div className="receipt-divider"></div>

                        <div className="receipt-items-section">
                            <h4>{t('navbar.courses', { defaultValue: 'Kurslar' })}</h4>
                            {/* Group items with the same code or same timestamp to show full transaction */}
                            {purchases.filter(p => {
                                if (selectedPurchase.code) {
                                    return p.code === selectedPurchase.code;
                                }
                                // If no code, group by exact timestamp string
                                return new Date(p.date).toLocaleString() === new Date(selectedPurchase.date).toLocaleString();
                            }).map((item, idx) => (
                                <div key={idx} className="receipt-item-row">
                                    <span className="item-title">{typeof item.courseTitle === 'object' ? (item.courseTitle[i18n.language] || item.courseTitle.az || item.courseTitle.en || "") : item.courseTitle} (x{item.count || 1})</span>
                                    <span className="item-price">${item.price}</span>
                                </div>
                            ))}
                        </div>

                        <div className="receipt-divider"></div>

                        <div className="receipt-total-row">
                            <span>{t('cart.total', { defaultValue: 'Cəmi' })}:</span>
                            <span className="receipt-total-amount">
                                ${purchases
                                    .filter(p => {
                                        if (selectedPurchase.code) {
                                            return p.code === selectedPurchase.code;
                                        }
                                        return new Date(p.date).toLocaleString() === new Date(selectedPurchase.date).toLocaleString();
                                    })
                                    .reduce((acc, curr) => acc + curr.price, 0)}
                            </span>
                        </div>

                        <div className="receipt-footer">
                            <div className="signature-area">
                                <p>{t('admin.admins', { defaultValue: 'Admin Təsdiqi' })}</p>
                                <div className="signature-line"></div>
                                <span className="signature-text">MAD Academy Digital Sign</span>
                            </div>
                            <div className="paid-stamp-box">
                                <div className="paid-stamp-modern">{t('cart.paymentInfo.paid', { defaultValue: 'ÖDƏNİLDİ' })}</div>
                            </div>
                        </div>

                        <button className="receipt-print-btn" onClick={() => window.print()}>
                            {t('cart.paymentInfo.note', { defaultValue: 'Çeki Çap Et' })}
                        </button>
                    </div>
                </div>
            )}
            
            <Toast toasts={toasts} removeToast={removeToast} />
        </div>
    );
};

export default Profile;
