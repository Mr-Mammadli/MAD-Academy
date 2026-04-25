import React, { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import Banner from '../../components/client/Banner';
import './InfoPage.css';

const About = () => {
    const { t } = useTranslation();

    useEffect(() => {
        window.scrollTo(0, 0);
    }, []);

    return (
        <>
            <Banner title={t('footer.aboutTitle', { defaultValue: 'Haqqımızda' })} />
            <div className="info-page">
                <div className="container">
                    <div className="info-container">
                        <h1>{t('footer.about')}</h1>
                        <div className="info-content">
                            <p>{t('footer.aboutText')}</p>
                            <h2>{t('infoPages.about.missionTitle', { defaultValue: 'Bizim Missiyamız' })}</h2>
                            <p>{t('infoPages.about.missionText', { defaultValue: 'MAD Academy olaraq, hər bir tələbənin daxili potensialını aşkar etməsi və seçdiyi sahədə peşəkar olması üçün ən müasir təhsil metodlarını tətbiq edirik. Tələbələrimizin kəşf yolunda hər addımda yanındayıq.' })}</p>
                            <h2>{t('infoPages.about.whyTitle', { defaultValue: 'Niyə Biz?' })}</h2>
                            <p>{t('infoPages.about.whyText', { defaultValue: 'Təcrübəli mentorlar, fərdi yanaşma və real layihələr üzərində işləmək imkanı ilə biz təhsili daha maraqlı və effektiv edirik. Bizimlə öyrənmək sadəcə bilik deyil, həm də gələcəyə atılan möhkəm bir addımdır.' })}</p>
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
};

export default About;
