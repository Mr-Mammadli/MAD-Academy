import React from 'react';
import { useTranslation } from 'react-i18next';
import './Partners.css';

const partnersData = [
  { name: 'Microsoft', logo: 'https://upload.wikimedia.org/wikipedia/commons/4/44/Microsoft_logo.svg' },
  { name: 'Apple', logo: 'https://upload.wikimedia.org/wikipedia/commons/f/fa/Apple_logo_black.svg' },
  { name: 'Cisco', logo: 'https://upload.wikimedia.org/wikipedia/commons/0/08/Cisco_logo_blue_2016.svg' },
  { name: 'Dell', logo: 'https://upload.wikimedia.org/wikipedia/commons/1/18/Dell_logo_2016.svg' },
  { name: 'Samsung', logo: 'https://www.vectorlogo.zone/logos/samsung/samsung-ar21.svg' },
  { name: 'Google', logo: 'https://upload.wikimedia.org/wikipedia/commons/2/2f/Google_2015_logo.svg' },
  { name: 'Amazon', logo: 'https://upload.wikimedia.org/wikipedia/commons/a/a9/Amazon_logo.svg' },
  { name: 'IBM', logo: 'https://upload.wikimedia.org/wikipedia/commons/5/51/IBM_logo.svg' },
  { name: 'Intel', logo: 'https://www.vectorlogo.zone/logos/intel/intel-ar21.svg' }
];

const Partners = () => {
  const { t } = useTranslation();

  return (
    <div className="partners-section">
      <div className="container">
        <h3 className="partners-title">{t('welcome.partnersTitle', { defaultValue: 'Bizimlə əməkdaşlıq edən qurumlar' })}</h3>
        <div className="partners-slider-container">
          <div className="partners-slider">
            {/* İkiqat massiv ki, animasiya davamlı (infinite) görünsün */}
            {[...partnersData, ...partnersData].map((partner, index) => (
              <div key={index} className="partner-slide">
                <img src={partner.logo} alt={partner.name} />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Partners;
