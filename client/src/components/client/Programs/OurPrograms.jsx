import React from 'react'
import { useTranslation } from 'react-i18next';
import './OurPrograms.css'

const OurPrograms = () => {
    const { t } = useTranslation();
    return (
        <div id='programs'>
            <div className="programs-header-content">
                <h1>{t('programs.title')}</h1>
                <p className="programs-header-desc">{t('programs.mainDesc')}</p>
            </div>
        </div>)
}

export default OurPrograms