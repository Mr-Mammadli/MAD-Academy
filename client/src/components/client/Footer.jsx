import React from 'react'
import { NavLink } from 'react-router-dom'
import { FaPhoneAlt, FaEnvelope, FaInstagram } from 'react-icons/fa';
import './Footer.css'
import { useTranslation } from 'react-i18next';

const Footer = () => {
  const { t } = useTranslation();

  const handleScrollToTop = () => {
    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    });
  };

  return (
    <div id='footer'>
      <div className="container">
        <div id='footMain'>
          <div>
            <h2>{t('footer.about')}</h2>
            <p>{t('footer.aboutText')}</p>
          </div>
          <div>
            <h2>{t('footer.links')}</h2>
            <ul>
              <li><NavLink to='/' onClick={handleScrollToTop}>{t('navbar.home')}</NavLink></li>
              <li><NavLink to='courses' onClick={handleScrollToTop}>{t('navbar.courses')}</NavLink></li>
              <li><NavLink to='teachers' onClick={handleScrollToTop}>{t('navbar.teachers')}</NavLink></li>
              <li><NavLink to='news' onClick={handleScrollToTop}>{t('navbar.news')}</NavLink></li>
              <li><NavLink to='contact' onClick={handleScrollToTop}>{t('navbar.contact')}</NavLink></li>
            </ul>
          </div>
          <div>
            <h2>{t('footer.info')}</h2>
            <ul>
              <li><NavLink to='about' onClick={handleScrollToTop}>{t('footer.aboutTitle', { defaultValue: 'Haqqımızda' })}</NavLink></li>
              <li><NavLink to='privacy' onClick={handleScrollToTop}>{t('footer.privacy')}</NavLink></li>
              <li><NavLink to='terms' onClick={handleScrollToTop}>{t('footer.terms')}</NavLink></li>
              <li><NavLink to='payments' onClick={handleScrollToTop}>{t('footer.payments')}</NavLink></li>
            </ul>
          </div>
          <div className="footContact">
            <h2>{t('footer.contactUs', { defaultValue: 'Bizimlə əlaqə saxlayın' })}</h2>
            <div className="foot-contact-item">
              <FaPhoneAlt />
              <a href="tel:+994507274422">+994507274422</a>
            </div>
            <div className="foot-contact-item">
              <FaEnvelope />
              <a href="mailto:mad@gmail.com">mad@gmail.com</a>
            </div>
            <div className="foot-contact-item">
              <FaInstagram />
              <a href="https://instagram.com/mad_academy" target="_blank" rel="noopener noreferrer">mad_academy</a>
            </div>
          </div>
        </div>


        <div id='footBottom'>
          <p>{t('footer.rights')} <a target='_blank' rel='noopener noreferrer' href="https://github.com/Mr-Mammadli">M.M</a></p>
        </div>
      </div>
    </div>
  )
}

export default Footer