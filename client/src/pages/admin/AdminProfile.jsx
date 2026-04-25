import React, { useState, useEffect } from 'react';
import './CSS-S-Admin/AdminProfile.css';
import { useTranslation } from 'react-i18next';
import { FaEye, FaEyeSlash } from 'react-icons/fa';

import { getFromLocalStorage, saveToLocalStorage } from '../../utils/storage';

const AdminProfile = () => {
    const { t } = useTranslation();
    const [admin, setAdmin] = useState(null);
    const [editing, setEditing] = useState(false);
    const [form, setForm] = useState({ 
        username: '', 
        email: '', 
        password: '', 
        currentPassword: '', 
        name: '', 
        lastName: '', 
        phone: '', 
        img: '' 
    });
    const [saving, setSaving] = useState(false);
    const [success, setSuccess] = useState(false);
    const [base64Img, setBase64Img] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [showCurrentPassword, setShowCurrentPassword] = useState(false);

    const showToast = (message, type = 'success') => {
        window.dispatchEvent(new CustomEvent('showAdminToast', { 
            detail: { message, type } 
        }));
    };

    useEffect(() => {
        window.scrollTo(0, 0);
        const loadAdminData = () => {
            const stored = getFromLocalStorage('loggedInAdmin');
            if (stored) {
                setAdmin(stored);
                setForm({ 
                    username: stored.username || '', 
                    email: stored.email || '', 
                    password: '',
                    currentPassword: '',
                    name: stored.name || '',
                    lastName: stored.lastName || '',
                    phone: stored.phone || '+994',
                    img: stored.img || ''
                });
                setBase64Img(stored.img || '');
            }
        };

        loadAdminData();
        window.addEventListener('adminProfileUpdated', loadAdminData);
        return () => window.removeEventListener('adminProfileUpdated', loadAdminData);
    }, []);

    const handleChange = (e) => {
        const { name, value } = e.target;
        if (name === 'phone') {
            let val = value;
            if (!val.startsWith('+994')) val = '+994';
            const digits = val.slice(4).replace(/\D/g, '');
            if (digits.length <= 9) {
                setForm(prev => ({ ...prev, phone: '+994' + digits }));
            }
        } else {
            setForm(prev => ({ ...prev, [name]: value }));
        }
    };

    const handleFileChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onloadend = () => {
                setBase64Img(reader.result);
                setForm(prev => ({ ...prev, img: reader.result }));
            };
            reader.readAsDataURL(file);
        }
    };

    const handleSave = async () => {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (form.email && !emailRegex.test(form.email)) {
            return showToast(t('admin.emailInvalid') || 'E-poçt düzgün qeyd olunmayıb', 'info');
        }

        const phoneDigits = form.phone.replace(/\D/g, '').slice(3); // remove 994
        if (phoneDigits.length !== 9) {
            return showToast(t('common.validation.onlyNumbers'), 'error');
        }

        if (form.password && form.password.length < 6) {
            return showToast(t('common.validation.passwordMin'), 'error');
        }

        if (form.password && !form.currentPassword) {
            return showToast('Şifrəni dəyişmək üçün cari şifrənizi daxil etməlisiniz!', 'error');
        }

        setSaving(true);
        try {
            const body = { 
                username: form.username, 
                email: form.email,
                name: form.name,
                lastName: form.lastName,
                phone: form.phone,
                img: base64Img
            };
            if (form.password) {
                body.password = form.password;
                body.currentPassword = form.currentPassword;
            }

            const response = await fetch(`http://localhost:8080/admins/${admin._id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(body)
            });

            if (response.ok) {
                const updated = await response.json();
                const merged = { ...admin, ...updated };
                saveToLocalStorage('loggedInAdmin', merged);
                setAdmin(merged);
                setEditing(false);
                setSuccess(true);
                // Dispatch event to update header
                window.dispatchEvent(new Event('adminProfileUpdated'));
                showToast(t('admin.updatedSuccess'));
                setTimeout(() => setSuccess(false), 3000);
            } else {
                const errData = await response.json();
                showToast(errData.error || 'Yadda saxlayarkən xəta baş verdi', 'error');
            }
        } catch (err) {
            console.error(err);
        }
        setSaving(false);
    };

    if (!admin) return <div className="admin-profile-loading">Yüklənir...</div>;

    const initials = (admin.username?.[0] || 'A').toUpperCase();

    return (
        <div id="adminProfilePage">
            <div className="admin-profile-hero">
                <div className="admin-profile-avatar-container" style={{position: 'relative', width: '120px', height: '120px', margin: '0 auto 20px'}}>
                    {admin.img || base64Img ? (
                        <img src={base64Img || admin.img} alt="Profile" style={{width: '100%', height: '100%', borderRadius: '50%', objectFit: 'cover', border: '4px solid white'}} />
                    ) : (
                        <div className="admin-profile-avatar-large" style={{width: '100%', height: '100%', borderRadius: '50%', background: '#ffc107', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '40px', fontWeight: 'bold', color: '#1a1a2e'}}>{initials}</div>
                    )}
                    {editing && (
                        <label htmlFor="admin-img-input" style={{
                            position: 'absolute', bottom: '0', right: '0', 
                            background: '#3498db', color: 'white', 
                            width: '35px', height: '35px', borderRadius: '50%', 
                            display: 'flex', alignItems: 'center', justifyContent: 'center', 
                            cursor: 'pointer', border: '2px solid white'
                        }}>
                             📸
                            <input id="admin-img-input" type="file" hidden onChange={handleFileChange} />
                        </label>
                    )}
                </div>
                <h1>{admin.name} {admin.lastName}</h1>
                <p>@{admin.username}</p>
                <span className="role-badge">{admin.role === 'superadmin' ? '⭐ Super Admin' : '🛡️ Admin'}</span>
            </div>

            <div className="admin-profile-card">
                {success && <div className="admin-success-msg">✓ Məlumatlar yadda saxlandı</div>}

                <div className="admin-profile-fields">
                    <div className="admin-field-group">
                        <label>İstifadəçi Adı</label>
                        {editing
                            ? <input name="username" value={form.username} onChange={handleChange} />
                            : <p>{admin.username}</p>}
                    </div>
                    <div className="admin-field-group">
                        <label>Ad</label>
                        {editing
                            ? <input name="name" value={form.name} onChange={handleChange} />
                            : <p>{admin.name || '—'}</p>}
                    </div>
                    <div className="admin-field-group">
                        <label>Soyad</label>
                        {editing
                            ? <input name="lastName" value={form.lastName} onChange={handleChange} />
                            : <p>{admin.lastName || '—'}</p>}
                    </div>
                    <div className="admin-field-group">
                        <label>E-poçt</label>
                        {editing
                            ? <input name="email" type="email" value={form.email} onChange={handleChange} />
                            : (
                                <p>
                                    <a href={`mailto:${admin.email}`} title="E-poçt göndər">
                                        {admin.email || '—'}
                                    </a>
                                </p>
                            )}
                    </div>
                    <div className="admin-field-group">
                        <label>Nömrə</label>
                        {editing
                            ? <input name="phone" value={form.phone} onChange={handleChange} />
                            : (
                                <p>
                                    {admin.phone ? (
                                        <a href={`tel:${admin.phone}`} title="Zəng et">
                                            {admin.phone}
                                        </a>
                                    ) : '—'}
                                </p>
                            )}
                    </div>
                    <div className="admin-field-group">
                        <label>Rol</label>
                        <p>{admin.role === 'superadmin' ? 'Super Admin' : 'Admin'}</p>
                    </div>
                    {editing && (
                        <>
                        <div className="admin-field-group">
                            <label>Cari Şifrə</label>
                            <div className="password-input-wrapper">
                                <input 
                                    name="currentPassword" 
                                    type={showCurrentPassword ? "text" : "password"} 
                                    value={form.currentPassword} 
                                    onChange={handleChange} 
                                    placeholder="Cari şifrənizi daxil edin..." 
                                />
                                <button 
                                    type="button" 
                                    className="toggle-password-btn"
                                    onClick={() => setShowCurrentPassword(!showCurrentPassword)}
                                    title={showCurrentPassword ? "Gizlə" : "Göstər"}
                                >
                                    {showCurrentPassword ? <FaEyeSlash /> : <FaEye />}
                                </button>
                            </div>
                        </div>
                        <div className="admin-field-group">
                            <label>Yeni Şifrə</label>
                            <div className="password-input-wrapper">
                                <input 
                                    name="password" 
                                    type={showPassword ? "text" : "password"} 
                                    value={form.password} 
                                    onChange={handleChange} 
                                    placeholder="Yeni şifrə daxil edin..." 
                                />
                                <button 
                                    type="button" 
                                    className="toggle-password-btn"
                                    onClick={() => setShowPassword(!showPassword)}
                                    title={showPassword ? "Gizlə" : "Göstər"}
                                >
                                    {showPassword ? <FaEyeSlash /> : <FaEye />}
                                </button>
                            </div>
                        </div>
                        </>
                    )}
                </div>

                <div className="admin-profile-actions">
                    {editing ? (
                        <>
                            <button className="admin-btn-save" onClick={handleSave} disabled={saving}>
                                {saving ? '...' : 'Yadda Saxla'}
                            </button>
                            <button className="admin-btn-cancel" onClick={() => setEditing(false)}>Ləğv Et</button>
                        </>
                    ) : (
                        <button className="admin-btn-edit" onClick={() => {
                            setForm({
                                username: admin.username || '',
                                email: admin.email || '',
                                name: admin.name || '',
                                lastName: admin.lastName || '',
                                phone: admin.phone || '+994',
                                img: admin.img || '',
                                password: '',
                                currentPassword: ''
                            });
                            setBase64Img(admin.img || '');
                            setEditing(true);
                        }}>Redaktə Et</button>
                    )}
                </div>
            </div>
        </div>
    );
};

export default AdminProfile;
