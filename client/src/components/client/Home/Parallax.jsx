import React, { useState, useEffect } from 'react';
import './Parallax.css';
import { useTranslation } from 'react-i18next';

const reviewsData = [
  { img: "https://randomuser.me/api/portraits/men/32.jpg", authorKey: "author1", textKey: "text1" },
  { img: "https://randomuser.me/api/portraits/men/46.jpg", authorKey: "author2", textKey: "text2" },
  { img: "https://randomuser.me/api/portraits/men/97.jpg", authorKey: "author3", textKey: "text3" },
];

const Parallax = () => {
  const { t } = useTranslation();
  const [current, setCurrent] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrent((prev) => (prev + 1) % reviewsData.length);
    }, 6000);
    return () => clearInterval(timer);
  }, []);

  return (
    <div id="parallax">
      <div className="parallax-overlay"></div>
      <div className="container" style={{ zIndex: 2, position: 'relative' }}>
        <h2 className="parallax-main-title">{t('parallax.title', { defaultValue: 'Tələbə Rəyləri' })}</h2>
        
        <div className="parallax-slider-wrapper">
          {reviewsData.map((review, index) => {
            const isActive = index === current;
            return (
              <div key={index} className={`parallax-slide ${isActive ? 'active' : ''}`}>
                <div id="parallaxImg">
                  <img src={review.img} alt={t(`parallax.${review.authorKey}`)} />
                </div>
                <div className="content">
                  <h3>{t(`parallax.${review.authorKey}`)}</h3>
                  <p>"{t(`parallax.${review.textKey}`)}"</p>
                </div>
              </div>
            );
          })}
        </div>

        <div className="parallax-dots">
          {reviewsData.map((_, idx) => (
            <span 
              key={idx} 
              className={`dot ${idx === current ? 'active' : ''}`}
              onClick={() => setCurrent(idx)}
            ></span>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Parallax;
