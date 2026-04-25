import React, { useState } from 'react';
import './CSS-S-Admin/Login.css';
import { saveToLocalStorage } from '../../utils/storage';
import { useTranslation } from 'react-i18next';
import { FaEye, FaEyeSlash } from 'react-icons/fa';

const LoginAdmin = () => {
    const { t } = useTranslation();
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [usernameError, setUsernameError] = useState('');
    const [passwordError, setPasswordError] = useState('');
    const [role, setRole] = useState('admin');
    const [error, setError] = useState('');
    const [showPassword, setShowPassword] = useState(false);

    const handleLogin = async (e) => {
        e.preventDefault();
        setError('');
        setUsernameError('');
        setPasswordError('');

        let hasError = false;
        if (!username.trim()) {
            setUsernameError(t('common.validation.username'));
            hasError = true;
        }
        if (!password.trim()) {
            setPasswordError(t('common.validation.password'));
            hasError = true;
        }

        if (hasError) return;

        try {
            const response = await fetch('http://localhost:8080/admins/login', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ username, password, role })
            });

            if (response.ok) {
                const matchedAdmin = await response.json();
                // Save admin info to localStorage using encryption
                saveToLocalStorage('loggedInAdmin', matchedAdmin);
                saveToLocalStorage('isAdminLogin', 'true');
                window.location.href = '/73QmFV5$1cNlDzO!S6p9oWvXr8Kt2yG3JhU*AqIbR7dExP4gTfHnZsYwMeCaB0iL/dashboard';
            } else {
                const errorData = await response.json();
                setError(errorData.error || 'İstifadəçi adı, şifrə və ya rol yanlışdır');
            }
        } catch (err) {
            console.error('Error:', err);
            setError('Giriş zamanı xəta baş verdi');
        }
    };

    return (
        <div className="login-container">
            <div className="login-card">
                <div className="login-icon" style={{textAlign: 'center', fontSize: '50px', marginBottom: '15px'}}>🛡️</div>
                <h2 className="login-heading">Admin Girişi</h2>
                <p className="login-subheading">Zəhmət olmasa daxil olmaq üçün məlumatlarınızı daxil edin</p>
                <form className="login-form" onSubmit={handleLogin} noValidate>
                    <div className="form-group">
                        <label htmlFor="username">İstifadəçi Adı</label>
                        <input
                            type="text"
                            id="username"
                            placeholder="İstifadəçi adınızı daxil edin"
                            value={username}
                            onChange={(e) => {
                                setUsername(e.target.value);
                                if (e.target.value) setUsernameError('');
                            }}
                        />
                        {usernameError && <span className="field-error">{usernameError}</span>}
                    </div>
                    <div className="form-group">
                        <label htmlFor="password">Şifrə</label>
                        <div className="admin-login-pw-wrapper">
                            <input
                                type={showPassword ? "text" : "password"}
                                id="password"
                                placeholder="••••••••"
                                value={password}
                                onChange={(e) => {
                                    setPassword(e.target.value);
                                    if (e.target.value) setPasswordError('');
                                }}
                            />
                            <button 
                                type="button" 
                                className="admin-login-pw-toggle"
                                onClick={() => setShowPassword(!showPassword)}
                            >
                                {showPassword ? <FaEyeSlash /> : <FaEye />}
                            </button>
                        </div>
                        {passwordError && <span className="field-error">{passwordError}</span>}
                    </div>
                    <div className="form-group">
                        <label htmlFor="role">Rol</label>
                        <select id="role" value={role} onChange={(e) => setRole(e.target.value)} style={{cursor: 'pointer'}}>
                            <option value="admin">Admin</option>
                            <option value="superadmin">Super Admin</option>
                        </select>
                    </div>
                    <button type="submit" className="login-btn">
                        Daxil ol
                    </button>
                    {error && <div className="error-message">{error}</div>}
                </form>
            </div>
            <div className="login-footer">
                © 2026 Admin Panel UI. Bütün hüquqlar qorunur.
            </div>
        </div>
    );
};

export default LoginAdmin;
