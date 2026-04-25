import React, { useState, useEffect } from 'react';
import 'typeface-roboto';
import { NavLink, useNavigate } from 'react-router-dom';
import './SignIn.css';
import { useTranslation } from 'react-i18next';
import { FaEye, FaEyeSlash } from 'react-icons/fa';
import Toast, { useToast } from '../Toast';

import { saveToLocalStorage, getFromLocalStorage } from '../../../utils/storage';

const SignIn = ({ users, setUsers }) => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [usernameLogin, setUsernameLogin] = useState("");
  const [passwordLogin, setPasswordLogin] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  // Forgot password modal state
  const [showForgotModal, setShowForgotModal] = useState(false);
  const [resetUsername, setResetUsername] = useState("");
  const [resetPhone, setResetPhone] = useState("");
  const [resetNewPassword, setResetNewPassword] = useState("");
  const [resetConfirmPassword, setResetConfirmPassword] = useState("");
  const [resetError, setResetError] = useState("");
  const [resetLoading, setResetLoading] = useState(false);
  const [showLoginPassword, setShowLoginPassword] = useState(false);
  const [showResetNewPassword, setShowResetNewPassword] = useState(false);
  const [showResetConfirmPassword, setShowResetConfirmPassword] = useState(false);

  const { toasts, showToast, removeToast } = useToast();

  useEffect(() => {

    if (sessionStorage.getItem('signupSuccess') === 'true') {
      showToast(t('welcome.signupSuccess'), 'add', '🎉');
      sessionStorage.removeItem('signupSuccess');
    }
  }, []);

  const userLogin = async () => {
    const enteredUsername = usernameLogin.trim().toLowerCase();
    const enteredPassword = passwordLogin.trim();
    
    if (!enteredUsername || !enteredPassword) {
      setErrorMsg(t('welcome.wrongCredentials'));
      return;
    }

    try {
      const response = await fetch('http://localhost:8080/users/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: enteredUsername, password: enteredPassword })
      });

      if (response.ok) {
        const foundUser = await response.json();
        saveToLocalStorage('isLogin', 'true');
        saveToLocalStorage('loggedInUser', foundUser);
        setUsernameLogin("");
        setPasswordLogin("");
        window.dispatchEvent(new Event('loginSuccess'));
        navigate('/');
      } else {
        setErrorMsg(t('welcome.wrongCredentials'));
        setTimeout(() => setErrorMsg(""), 3000);
      }
    } catch (err) {
      console.error('Login error:', err);
      setErrorMsg('Giriş zamanı xəta baş verdi');
    }
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    userLogin();
  };

  const handleForgotPasswordOpen = (e) => {
    e.preventDefault();
    setShowForgotModal(true);
    setResetUsername("");
    setResetPhone("");
    setResetNewPassword("");
    setResetConfirmPassword("");
    setResetError("");
  };

  const handleForgotPasswordClose = () => {
    setShowForgotModal(false);
    setResetError("");
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    setResetError("");

    // Validation
    if (!resetUsername.trim()) {
      setResetError(t('welcome.userNotFound'));
      return;
    }
    if (!resetPhone.trim()) {
      setResetError(t('contact.phone') + ' ' + t('common.required'));
      return;
    }
    if (resetNewPassword.length < 6) {
      setResetError(t('welcome.passwordTooShort'));
      return;
    }
    if (resetNewPassword !== resetConfirmPassword) {
      setResetError(t('welcome.passwordMismatch'));
      return;
    }

    // Find user by username
    const foundUser = users.find(
      u => u.username.toLowerCase() === resetUsername.toLowerCase()
    );

    if (!foundUser) {
      setResetError(t('welcome.userNotFound'));
      return;
    }

    // Verify phone number matches
    const storedPhone = (foundUser.phone || '').replace(/\s|-/g, '');
    const enteredPhone = resetPhone.replace(/\s|-/g, '');
    if (storedPhone !== enteredPhone) {
      setResetError(t('welcome.phoneNotMatch', { defaultValue: 'Telefon nömrəsi uyğun gəlmir!' }));
      return;
    }

    setResetLoading(true);
    try {
      const response = await fetch(`http://localhost:8080/users/${foundUser._id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password: resetNewPassword }),
      });

      if (!response.ok) throw new Error('Failed');

      // Update parent state so login works immediately without refresh
      const updatedUsers = users.map(u => 
        u._id === foundUser._id ? { ...u, password: resetNewPassword } : u
      );
      setUsers(updatedUsers);

      showToast(t('welcome.resetSuccess'), 'add', '🔐');
      setShowForgotModal(false);
    } catch (err) {
      setResetError('Xəta baş verdi. Yenidən cəhd edin.');
    } finally {
      setResetLoading(false);
    }
  };

  return (
    <div id='sign'>
      <div className="container">
        <div id='signArticle'>
          <h2>{t('welcome.greeting')}</h2>
          <p>{t('welcome.subtext')}</p>
        </div>
        <div id='signForm'>
          <h3>{t('welcome.logIn')}</h3>
          <form onSubmit={handleSubmit}>
            <input type="text" placeholder={t('admin.username')} value={usernameLogin} onChange={(e) => setUsernameLogin(e.target.value)} />
            <div className="signin-password-wrapper">
              <input 
                type={showLoginPassword ? "text" : "password"} 
                placeholder={t('admin.password')} 
                value={passwordLogin} 
                onChange={(e) => setPasswordLogin(e.target.value)} 
              />
              <button 
                type="button" 
                className="signin-eye-btn" 
                onClick={() => setShowLoginPassword(!showLoginPassword)}
              >
                {showLoginPassword ? <FaEyeSlash /> : <FaEye />}
              </button>
            </div>
            <a href="#" className="forgot-password" onClick={handleForgotPasswordOpen}>
              {t('welcome.forgotPassword')}
            </a>
            {errorMsg && <p style={{ color: '#e74c3c', fontSize: '13px', margin: '4px 0' }}>{errorMsg}</p>}
            <button type="submit">{t('welcome.logIn')}</button>
            <p>{t('welcome.noAccount')} <NavLink to="/signup">{t('welcome.signup')}</NavLink> </p>
          </form>
        </div>
      </div>

      {/* Forgot Password Modal */}
      {showForgotModal && (
        <div className="forgot-modal-overlay" onClick={handleForgotPasswordClose}>
          <div className="forgot-modal" onClick={(e) => e.stopPropagation()}>
            <button className="forgot-modal-close" onClick={handleForgotPasswordClose}>×</button>
            <div className="forgot-modal-icon">🔐</div>
            <h2>{t('welcome.forgotPasswordTitle')}</h2>
            <p className="forgot-modal-desc">{t('welcome.forgotPasswordDesc')}</p>
            <form onSubmit={handleResetPassword} className="forgot-modal-form">
              <input
                type="text"
                placeholder={t('admin.username')}
                value={resetUsername}
                onChange={(e) => setResetUsername(e.target.value)}
              />
              <input
                type="tel"
                placeholder={t('contact.phone')}
                value={resetPhone}
                onChange={(e) => setResetPhone(e.target.value)}
              />
              <div className="signin-password-wrapper reset-password-wrapper">
                <input
                  type={showResetNewPassword ? "text" : "password"}
                  placeholder={t('welcome.newPassword')}
                  value={resetNewPassword}
                  onChange={(e) => setResetNewPassword(e.target.value)}
                />
                <button 
                  type="button" 
                  className="signin-eye-btn" 
                  onClick={() => setShowResetNewPassword(!showResetNewPassword)}
                >
                  {showResetNewPassword ? <FaEyeSlash /> : <FaEye />}
                </button>
              </div>
              <div className="signin-password-wrapper reset-password-wrapper">
                <input
                  type={showResetConfirmPassword ? "text" : "password"}
                  placeholder={t('welcome.confirmPassword')}
                  value={resetConfirmPassword}
                  onChange={(e) => setResetConfirmPassword(e.target.value)}
                />
                <button 
                  type="button" 
                  className="signin-eye-btn" 
                  onClick={() => setShowResetConfirmPassword(!showResetConfirmPassword)}
                >
                  {showResetConfirmPassword ? <FaEyeSlash /> : <FaEye />}
                </button>
              </div>
              {resetError && <p className="forgot-modal-error">{resetError}</p>}
              <button type="submit" disabled={resetLoading}>
                {resetLoading ? '...' : t('welcome.resetPassword')}
              </button>
            </form>
          </div>
        </div>
      )}

      <Toast toasts={toasts} removeToast={removeToast} />
    </div>
  );
};

export default SignIn;
