import React from 'react'
import { useTranslation } from 'react-i18next';
import './OurTeachers.css'

const OurTeachers = () => {
    const { t } = useTranslation();
    return (
        <div id='teachers'>
            <div className="teachers-header-content">
                <h1>{t('teachers.title')}</h1>
                <p className="teachers-header-desc">{t('teachers.bannerSubTitle')}</p>
            </div>
        </div>)
}

export default OurTeachers