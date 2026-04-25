import React from 'react'
import './OurCourses.css'
import { useTranslation } from 'react-i18next';

const OurCourses = () => {
  const { t } = useTranslation();
  return (
    <div id='courses'>
      <div className="courses-header-content">
        <h1>{t('courses.pageTitle', { defaultValue: 'KURSLARIMIZ' })}</h1>
        <p className="courses-header-desc">{t('courses.pageSubTitle')}</p>
      </div>
    </div>
  )
}

export default OurCourses