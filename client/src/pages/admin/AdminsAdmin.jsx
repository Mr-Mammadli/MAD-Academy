import React, { useState, useEffect } from 'react';
import './CSS-S-Admin/Admin.css';
import { useTranslation } from 'react-i18next';
import { FaTrashAlt, FaEdit, FaEye, FaEyeSlash } from 'react-icons/fa';
import ConfirmModal from '../../components/client/ConfirmModal';
import { getFromLocalStorage, saveToLocalStorage } from '../../utils/storage';

const AdminsAdmin = () => {
    const { t } = useTranslation();
    const [admins, setAdmins] = useState([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [currentPassword, setCurrentPassword] = useState('');
    const [email, setEmail] = useState('');
    const [role, setRole] = useState('admin');
    const [name, setName] = useState('');
    const [lastName, setLastName] = useState('');
    const [phone, setPhone] = useState('+994');
    const [img, setImg] = useState('');
    const [updatingAdmin, setUpdatingAdmin] = useState(null);
    const [currAdmin, setCurrAdmin] = useState(null);
    const [showPassword, setShowPassword] = useState(false);
    const [showCurrentPassword, setShowCurrentPassword] = useState(false);

    const showToast = (message, type = 'success') => {
        window.dispatchEvent(new CustomEvent('showAdminToast', { 
            detail: { message, type } 
        }));
    };

    useEffect(() => {
        fetchAdmins();
        const stored = getFromLocalStorage('loggedInAdmin');
        if (stored) setCurrAdmin(stored);
    }, []);

    const fetchAdmins = async () => {
        try {
            const response = await fetch('http://localhost:8080/admins');
            if (response.ok) {
                const data = await response.json();
                setAdmins(data);
            } else {
                console.error('Failed to fetch admins');
            }
        } catch (error) {
            console.error('Error:', error);
        }
    };

    const handleAddAdmin = async () => {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (email && !emailRegex.test(email)) {
            return showToast(t('admin.emailInvalid') || 'E-poçt düzgün qeyd olunmayıb', 'info');
        }

        const phoneDigits = phone.replace(/\D/g, '').slice(3); // remove 994
        if (phoneDigits.length !== 9) {
            return showToast(t('common.validation.onlyNumbers'), 'info');
        }

        if (password.length < 6) {
            return showToast(t('common.validation.passwordMin'), 'info');
        }

        try {
            const response = await fetch('http://localhost:8080/admins', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ username, password, email, role, name, lastName, phone, img }),
            });

            if (response.ok) {
                const newAdmin = await response.json(); 
                setAdmins([...admins, newAdmin]);
                resetForm();
                showToast(t('admin.addedSuccess'));
            } else {
                const errorData = await response.json();
                const errorMessage = errorData.error || 'Failed to add admin';
                showToast(errorMessage, 'error');
                console.error('Failed to add admin:', errorMessage);
            }
        } catch (error) {
            console.error('Error:', error);
        }
    };

    const resetForm = () => {
        setUsername('');
        setPassword('');
        setEmail('');
        setRole('admin');
        setName('');
        setLastName('');
        setPhone('+994');
        setImg('');
        setUpdatingAdmin(null);
        setCurrentPassword('');
    };

    const handleFileChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onloadend = () => {
                setImg(reader.result);
            };
            reader.readAsDataURL(file);
        }
    };

    // Delete confirmation states
    const [showDeleteModal, setShowDeleteModal] = useState(false);
    const [adminToDelete, setAdminToDelete] = useState(null);

    const handleDeleteAdmin = (admin) => {
        setAdminToDelete(admin);
        setShowDeleteModal(true);
    };

    const confirmDelete = async () => {
        if (!adminToDelete) return;
        try {
            const response = await fetch(`http://localhost:8080/admins/${adminToDelete._id}`, {
                method: 'DELETE',
            });

            if (response.ok) {
                fetchAdmins();
                setShowDeleteModal(false);
                setAdminToDelete(null);
                showToast(t('admin.deletedSuccess'));
            } else {
                console.error('Failed to delete admin');
            }
        } catch (error) {
            console.error('Error:', error);
        }
    };

    const handleUpdateAdmin = (admin) => {
        setUpdatingAdmin(admin);
        window.scrollTo({ top: 0, behavior: 'smooth' });
        
        setUsername(admin.username || '');
        setPassword('');
        setCurrentPassword('');
        setEmail(admin.email || '');
        setRole(admin.role || 'admin');
        setName(admin.name || '');
        setLastName(admin.lastName || '');
        setPhone(admin.phone || '+994');
        setImg(admin.img || '');
    };

    const filteredAdmins = admins.filter(admin => 
        admin.username?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        admin.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        admin.lastName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        admin.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        admin.phone?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        admin.role?.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const saveUpdatedAdmin = async () => {
        if (!updatingAdmin) return;

        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (email && !emailRegex.test(email)) {
            return showToast(t('admin.emailInvalid') || 'E-poçt düzgün qeyd olunmayıb', 'info');
        }

        const phoneDigits = phone.replace(/\D/g, '').slice(3); // remove 994
        if (phoneDigits.length !== 9) {
            return showToast(t('common.validation.onlyNumbers'), 'info');
        }

        if (password || currentPassword) {
            if (!currentPassword) return showToast('Cari şifrənizi daxil edin', 'error');
            if (!password) return showToast('Yeni şifrənizi daxil edin', 'error');
            if (password.length < 6) return showToast(t('common.validation.passwordMin'), 'error');
        }

        try {
                const updateData = {
                    username,
                    email,
                    role,
                    name,
                    lastName,
                    phone,
                    img
                };
                if (password) {
                    updateData.password = password;
                    updateData.currentPassword = currentPassword;
                }

                const response = await fetch(`http://localhost:8080/admins/${updatingAdmin._id}`, {
                    method: 'PUT',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify(updateData),
                });

            if (response.ok) {
                const updated = await response.json();
                
                // If updated admin is the current logged-in admin, update local storage
                if (currAdmin && currAdmin._id === updated._id) {
                    const merged = { ...currAdmin, ...updated };
                    saveToLocalStorage('loggedInAdmin', merged);
                    setCurrAdmin(merged);
                    window.dispatchEvent(new Event('adminProfileUpdated'));
                }

                fetchAdmins();
                resetForm();
                showToast(t('admin.updatedSuccess'));
            } else {
                const errData = await response.json();
                showToast(errData.error || 'Failed to update admin', 'error');
                console.error('Failed to update admin');
            }
        } catch (error) {
            console.error('Error:', error);
        }
    };

    return (
        <div id='admin'>
            <div className="admin-header">
                <div>
                    <h2>{t('admin.admins')} {t('admin.panel')}</h2>
                    <p>Admin paneli üçün icazələri və admin hesablarını idarə edin.</p>
                </div>
            </div>
            {(currAdmin?.role === 'superadmin' || updatingAdmin) && (
                <div className="admin-form-card">
                <h3>{updatingAdmin ? 'Admini Yenilə' : 'Yeni Admin Əlavə Et'}</h3>
                <div className='addform'>
                    <input
                        className='addInputs'
                        type="text"
                        placeholder={t('admin.username')}
                        value={username}
                        onChange={(e) => setUsername(e.target.value)}
                    />
                    
                    {updatingAdmin && (
                        <div className="password-input-wrapper">
                            <input
                                className='addInputs'
                                type={showCurrentPassword ? "text" : "password"}
                                placeholder="Cari şifrə"
                                value={currentPassword}
                                onChange={(e) => setCurrentPassword(e.target.value)}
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
                    )}

                    <div className="password-input-wrapper">
                        <input
                            className='addInputs'
                            type={showPassword ? "text" : "password"}
                            placeholder={updatingAdmin ? "Yeni şifrə" : t('admin.password')}
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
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

                    <input
                        className='addInputs'
                        type="email"
                        placeholder={t('admin.email')}
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                    />
                    <input
                        className='addInputs'
                        type="text"
                        placeholder="Ad"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                    />
                    <input
                        className='addInputs'
                        type="text"
                        placeholder="Soyad"
                        value={lastName}
                        onChange={(e) => setLastName(e.target.value)}
                    />
                    <input
                        className='addInputs'
                        type="text"
                        placeholder="Nömrə"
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
                    
                    <div className="admin-form-row">
                        {currAdmin?.role === 'superadmin' ? (
                            <select
                                className='addInputs'
                                value={role}
                                onChange={(e) => setRole(e.target.value)}
                                style={{cursor: 'pointer'}}
                            >
                                <option value="admin">Admin</option>
                                <option value="superadmin">Super Admin</option>
                            </select>
                        ) : (
                            <div className="addInputs" style={{background: '#f8f9fa', display: 'flex', alignItems: 'center', padding: '0 15px'}}>
                                {role === 'superadmin' ? '⭐ Super Admin' : '🛡️ Admin'}
                            </div>
                        )}

                        <div className="admin-image-upload">
                            <label htmlFor="admin-img" className="img-placeholder" style={{cursor: 'pointer', margin: 0}}>
                                🖼️
                            </label>
                            <input id="admin-img" type="file" hidden onChange={handleFileChange} />
                            
                            <label htmlFor="admin-img" style={{
                                background: 'var(--admin-info)', 
                                color: 'white', 
                                padding: '8px 15px', 
                                borderRadius: '8px', 
                                cursor: 'pointer',
                                fontSize: '13px',
                                fontWeight: '600',
                                whiteSpace: 'nowrap'
                            }}>
                                Şəkil Seç
                            </label>

                            {img && (
                                <div style={{position: 'relative', display: 'inline-block'}}>
                                    <img src={img} alt="preview" className="img-preview" style={{width: '40px', height: '40px'}} />
                                    <button 
                                        onClick={() => setImg('')}
                                        className="admin-remove-img-btn"
                                        title="Şəkli sil"
                                    >✕</button>
                                </div>
                            )}
                        </div>
                    </div>

                    <div className="admin-form-row" style={{marginTop: '15px'}}>
                        {updatingAdmin ? (
                            <button className="btn-save" onClick={saveUpdatedAdmin}>{t('admin.save')}</button>
                        ) : (
                            <button onClick={handleAddAdmin} style={{background: '#27ae60'}}>{t('admin.add')}</button>
                        )}
                        {updatingAdmin && (
                            <button style={{background: '#95a5a6'}} onClick={resetForm}>Ləğv et</button>
                        )}
                    </div>
                </div>
            </div>
            )}

            <div className="admin-search-filter" style={{ marginBottom: '20px', background: 'white', padding: '15px', borderRadius: '12px', boxShadow: '0 4px 15px rgba(0,0,0,0.05)' }}>
                <input 
                    type="text" 
                    placeholder={t('admin.searchAdmin') || 'Adminlərdə axtar...'}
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
                            <th>{t('admin.username')}</th>
                            <th>Ad Soyad</th>
                            <th>{t('admin.email')}</th>
                            <th>Nömrə</th>
                            <th>{t('admin.role')}</th>
                            <th>{t('admin.actions')}</th>
                        </tr>
                    </thead>
                    <tbody>
                        {filteredAdmins.map((admin) => (
                            <tr key={admin._id}>
                                <td>
                                    {admin.img ? (
                                        <img src={admin.img} alt="Avatar" style={{width: '35px', height: '35px', borderRadius: '50%', objectFit: 'cover'}} />
                                    ) : (
                                        <div style={{
                                            width: '35px', height: '35px', borderRadius: '50%', 
                                            background: '#ddd', display: 'flex', alignItems: 'center', 
                                            justifyContent: 'center', fontSize: '14px', fontWeight: 'bold'
                                        }}>
                                            {(admin.username?.[0] || 'A').toUpperCase()}
                                        </div>
                                    )}
                                </td>
                                <td>{admin.username}</td>
                                <td>{admin.name} {admin.lastName}</td>
                                <td>
                                    <a href={`mailto:${admin.email}`} title="E-poçt göndər">
                                        {admin.email}
                                    </a>
                                </td>
                                <td>
                                    {admin.phone ? (
                                        <a href={`tel:${admin.phone}`} title="Zəng et">
                                            {admin.phone}
                                        </a>
                                    ) : '-'}
                                </td>
                                <td>
                                    <span style={{
                                        padding: '4px 10px',
                                        borderRadius: '20px',
                                        fontSize: '12px',
                                        fontWeight: '600',
                                        background: admin.role === 'superadmin' ? '#fff3cd' : '#e2e3e5',
                                        color: admin.role === 'superadmin' ? '#856404' : '#383d41'
                                    }}>
                                        {admin.role}
                                    </span>
                                </td>
                                 <td>
                                    <div className="action-btns">
                                        {(currAdmin?.role === 'superadmin' || currAdmin?._id === admin._id) && (
                                            <button className="btn-update" onClick={() => handleUpdateAdmin(admin)} title={t('admin.update')}><FaEdit /></button>
                                        )}
                                        {currAdmin?.role === 'superadmin' && (
                                            <button className="btn-delete" onClick={() => handleDeleteAdmin(admin)} title={t('admin.delete')}><FaTrashAlt /></button>
                                        )}
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {/* Delete Item Modal */}
            <ConfirmModal 
                isOpen={showDeleteModal}
                title={t('admin.deleteConfirmTitle')}
                message={
                    <span>
                        <strong style={{ color: '#1a1a2e' }}>{adminToDelete?.name} {adminToDelete?.lastName} ({adminToDelete?.username})</strong> 
                        {" adlı admini silmək istədiyinizə əminsiniz? Bu əməliyyat geri qaytarıla bilməz."}
                    </span>
                }
                onConfirm={confirmDelete}
                onCancel={() => setShowDeleteModal(false)}
            />
        </div>
    );
};

export default AdminsAdmin
