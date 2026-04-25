import React from 'react'
import './ContactUs.css'
import { useTranslation } from 'react-i18next';

const ContactUs = () => {
  const { t } = useTranslation();
  return (
    <div id='contactAll'>

      <div id='contact'>
        <div className="contact-header-content">
          <h1>{t('contact.title')}</h1>
          <p className="contact-header-desc">{t('contact.pageSubTitle')}</p>
        </div>
      </div>
      <div className="container">
        <h2>{t('contact.map')}</h2>
        <iframe src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3039.42867485369!2d49.8513705758253!3d40.37719087144594!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x40307d079efb5163%3A0xc20aa51a5f0b5e01!2sCode%20Academy!5e0!3m2!1sen!2saz!4v1707223643908!5m2!1sen!2saz" ></iframe>

        
      </div>
    </div>
  )
}

export default ContactUs