import React, { useState } from 'react';
import { Formik, Form, Field, ErrorMessage } from 'formik';
import * as Yup from 'yup';
import { FaEye, FaEyeSlash } from 'react-icons/fa'; // Import eye icons
import './SignUp.css';
import Toast, { useToast } from '../../components/client/Toast';
import { useTranslation } from 'react-i18next';

const SignUp = () => {
  const { t } = useTranslation();
  const initialValues = {
    name: '',
    lastName: '',
    username: '',
    email: '',
    password: '',
    confirmPassword: '', // Add confirmPassword to initial values
    phone: '',
    img: ''
  };

  const [selectedCountry, setSelectedCountry] = useState({ code: '+994', flagUrl: 'https://flagcdn.com/w20/az.png', name: 'Azerbaijan' });
  const [base64Img, setBase64Img] = useState('');
  const [showPassword, setShowPassword] = useState(false); // State for password visibility
  const [showConfirmPassword, setShowConfirmPassword] = useState(false); // State for confirm password visibility

  const countries = [
    { code: '+994', flagUrl: 'https://flagcdn.com/w20/az.png', name: 'Azerbaijan' }
  ];

  const validationSchema = Yup.object().shape({
    name: Yup.string().required(t('common.validation.name')),
    lastName: Yup.string().required(t('common.validation.lastName')),
    username: Yup.string().required(t('common.validation.username')),
    email: Yup.string().email(t('common.validation.invalidEmail')).required(t('common.validation.email')),
    password: Yup.string()
      .min(6, t('common.validation.passwordMin'))
      .required(t('common.validation.password')),
    confirmPassword: Yup.string()
      .oneOf([Yup.ref('password'), null], t('common.validation.passwordsMatch'))
      .required(t('common.validation.confirmPassword')),
    phone: Yup.string()
      .matches(/^[0-9]{9}$/, t('common.validation.onlyNumbers', { defaultValue: 'Yalnız 9 rəqəm daxil edilməlidir' }))
      .required(t('common.validation.phone'))
  });

  const { toasts, showToast, removeToast } = useToast();

  const handleFileChange = (e, setFieldValue) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 2 * 1024 * 1024) { // 2MB limit
        showToast(t('profile.imageTooLarge', { defaultValue: 'Şəkil çox böyükdür (maks 2MB)' }), 'remove', '⚠️');
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        setBase64Img(reader.result);
        setFieldValue('img', reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (values, { setSubmitting, resetForm }) => {
    try {
      // Combine country code with phone number
      const fullPhone = selectedCountry.code + values.phone;
      // Exclude confirmPassword from the final submission
      const { confirmPassword, ...valuesToSubmit } = values;
      const finalValues = { ...valuesToSubmit, phone: fullPhone, img: base64Img };

      const response = await fetch('http://localhost:8080/users', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(finalValues)
      });

      if (!response.ok) {
        const errorData = await response.json();
        if (errorData.error === 'duplicate_username') {
          showToast(t('welcome.usernameTaken'), 'remove', '👤');
        } else if (errorData.error === 'duplicate_email') {
          showToast(t('welcome.emailTaken'), 'remove', '📧');
        } else if (errorData.error === 'duplicate_phone') {
          showToast(t('welcome.phoneTaken'), 'remove', '📱');
        } else {
          showToast(t('welcome.signupError'), 'remove', '⚠️');
        }
        return;
      }

      sessionStorage.setItem('signupSuccess', 'true');
      window.location.href = '/'; 
    } catch (error) {
      console.error('Error adding user to API:', error);
      showToast(t('welcome.signupError'), 'remove', '⚠️');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="signup-container">
      <Formik
        initialValues={initialValues}
        validationSchema={validationSchema}
        onSubmit={handleSubmit}
      >
        {({ isSubmitting, setFieldValue }) => (
          <Form>
                  <h2>{t('welcome.signup')}</h2>

            <div className="form-group profile-upload">
              <label htmlFor="img-upload" className="profile-upload-label">
                {base64Img ? (
                  <img src={base64Img} alt="Profile Preview" className="profile-preview" />
                ) : (
                  <div className="profile-placeholder">📸</div>
                )}
                <span>{t('profile.chooseImage', { defaultValue: 'Profil Şəkili Seç' })}</span>
              </label>
              <input 
                id="img-upload"
                type="file" 
                accept="image/*"
                onChange={(e) => handleFileChange(e, setFieldValue)}
                style={{ display: 'none' }}
              />
            </div>

            <div className="form-group">
              <Field type="text" name="name" placeholder={t('contact.name')} />
              <ErrorMessage name="name" component="div" className="error-message" />
            </div>
            <div className="form-group">
              <Field type="text" name="lastName" placeholder={t('contact.lastName')} />
              <ErrorMessage name="lastName" component="div" className="error-message" />
            </div>
            <div className="form-group">
              <Field type="text" name="username" placeholder={t('cart.paymentInfo.username')} />
              <ErrorMessage name="username" component="div" className="error-message" />
            </div>
            <div className="form-group">
              <Field type="email" name="email" placeholder={t('contact.email')} />
              <ErrorMessage name="email" component="div" className="error-message" />
            </div>
            <div className="form-group">
              <div className="password-input-wrapper">
                <Field 
                  type={showPassword ? "text" : "password"} 
                  name="password" 
                  placeholder={t('admin.password')} 
                />
                <button 
                  type="button" 
                  className="toggle-password-btn" 
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? <FaEyeSlash /> : <FaEye />}
                </button>
              </div>
              <ErrorMessage name="password" component="div" className="error-message" />
            </div>
            <div className="form-group">
              <div className="password-input-wrapper">
                <Field 
                  type={showConfirmPassword ? "text" : "password"} 
                  name="confirmPassword" 
                  placeholder={t('welcome.confirmPassword')} 
                />
                <button 
                  type="button" 
                  className="toggle-password-btn" 
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                >
                  {showConfirmPassword ? <FaEyeSlash /> : <FaEye />}
                </button>
              </div>
              <ErrorMessage name="confirmPassword" component="div" className="error-message" />
            </div>
            <div className="form-group">
              <div className="phone-input-wrapper">
                <div className="country-selector" style={{display: 'flex', alignItems: 'center'}}>
                  <span style={{padding: '0 15px', fontWeight: 'bold', fontSize: '15px', display: 'flex', alignItems: 'center', gap: '8px'}}>
                    <img src={selectedCountry.flagUrl} alt="flag" style={{width: '20px', borderRadius: '2px'}} />
                    AZ {selectedCountry.code}
                  </span>
                </div>
                <Field
                  type="text"
                  name="phone"
                  inputMode="numeric"
                  placeholder={t('contact.phone')}
                  onInput={(e) => {
                    e.target.value = e.target.value.replace(/\D/g, '');
                  }}
                />
              </div>
              <ErrorMessage name="phone" component="div" className="error-message" />
            </div>
            <button id='signBtn' type="submit" disabled={isSubmitting}>{t('welcome.signup')}</button>
          </Form>
        )}
      </Formik>
      <Toast toasts={toasts} removeToast={removeToast} />
    </div>
  );
};

export default SignUp;
