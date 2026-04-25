import React from 'react';
import { useTranslation } from 'react-i18next';
import './Why.css';
import { FaChalkboardTeacher, FaUsers, FaTags, FaDesktop, FaComments, FaStar } from "react-icons/fa";

const Why = () => {
  const { t } = useTranslation();

  const advantages = [
    { id: 1, icon: <FaChalkboardTeacher />, title: t('why.adv1Title'), desc: t('why.adv1Desc') },
    { id: 2, icon: <FaUsers />, title: t('why.adv2Title'), desc: t('why.adv2Desc') },
    { id: 3, icon: <FaTags />, title: t('why.adv3Title'), desc: t('why.adv3Desc') },
    { id: 4, icon: <FaDesktop />, title: t('why.adv4Title'), desc: t('why.adv4Desc') },
    { id: 5, icon: <FaComments />, title: t('why.adv5Title'), desc: t('why.adv5Desc') },
    { id: 6, icon: <FaStar />, title: t('why.adv6Title'), desc: t('why.adv6Desc') },
  ];

  return (
    <section className="why-section">
      <div className="container why-container">
        <div className="why-header">
          <span className="why-subtitle">{t('why.subtitle')}</span>
          <h2 className="why-title">{t('why.title')}</h2>
          <p className="why-desc">{t('why.description')}</p>
        </div>

        <div className="why-grid">
          {advantages.map((item) => (
            <div className="why-card" key={item.id}>
              <div className="why-icon-wrap">
                {item.icon}
              </div>
              <div className="why-content">
                <h3>{item.title}</h3>
                <p>{item.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Why;