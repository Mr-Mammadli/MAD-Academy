import React from 'react'
import { FaPhoneAlt } from "react-icons/fa";
import { IoMail } from "react-icons/io5";
import { FaInstagram } from "react-icons/fa";
import './OurContactData.css'
import { useTranslation } from 'react-i18next';

const OurContactData = () => {
  const { t } = useTranslation();
  return (
    <div id='ourData'>
      <div className="container">
      <h2>{t('contact.otherWays')}</h2>
        <ul>
            <li><FaPhoneAlt />:<a href="tel:+994507274422">+994507274422</a></li>
            <li><IoMail />:<a href="mailto:mad@gmail.com">mad@gmail.com</a></li>
            <li><FaInstagram />: <a href="https://www.instagram.com/mad_academy/" target="_blank" rel="noopener noreferrer">mad_academy</a></li>
        </ul>
      </div>
    </div>
  )
}

export default OurContactData