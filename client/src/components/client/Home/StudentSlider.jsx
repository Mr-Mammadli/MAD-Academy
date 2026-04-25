import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import './StudentSlider.css';

const sliderData = [
  {
    image: '/students/slider1.png',
    titleKey: 'welcome.sliderTitle1',
    descKey: 'welcome.sliderDesc1',
    btnLink: '/courses'
  },
  {
    image: '/students/slider2.png',
    titleKey: 'welcome.sliderTitle2',
    descKey: 'welcome.sliderDesc2',
    btnLink: '/courses'
  },
  {
    image: '/students/slider3.png',
    titleKey: 'welcome.sliderTitle3',
    descKey: 'welcome.sliderDesc3',
    btnLink: '/courses'
  }
];

const StudentSlider = () => {
  const { t } = useTranslation();
  const [currentIndex, setCurrentIndex] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentIndex((prevIndex) => (prevIndex + 1) % sliderData.length);
    }, 6000);

    return () => clearInterval(timer);
  }, []);

  return (
    <div className="custom-slider-container">
      {sliderData.map((slide, index) => (
        <div
          key={index}
          className={`custom-slide ${index === currentIndex ? 'active' : ''}`}
          style={{ backgroundImage: `url(${slide.image})` }}
        >
          <div className="slide-content-wrapper">
            {index === currentIndex && (
              <div className="slide-text-box">
                <h2>MAD Academy</h2>
                <h1>{t(slide.titleKey)}</h1>
                <p>{t(slide.descKey)}</p>
                <Link to={slide.btnLink} className="slide-action-btn">
                  {t('welcome.sliderBtn', { defaultValue: 'Kurslara qoşulun!' })}
                </Link>
              </div>
            )}
          </div>
        </div>
      ))}
      <div className="slider-dots">
        {sliderData.map((_, idx) => (
          <span
            key={idx}
            className={`slider-dot ${idx === currentIndex ? 'active' : ''}`}
            onClick={() => setCurrentIndex(idx)}
          ></span>
        ))}
      </div>
    </div>
  );
};

export default StudentSlider;
