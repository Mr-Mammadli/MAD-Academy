import React from 'react'
import './LastNews.css'
import { useTranslation } from 'react-i18next';

const LastNews = () => {
  const { t } = useTranslation();
  return (
    <div id='news'>
      <div className="news-header-content">
        <h1>{t('news.pageTitle')}</h1>
        <p className="news-header-desc">{t('news.sectionDesc')}</p>
      </div>
    </div>
  )
}

export default LastNews