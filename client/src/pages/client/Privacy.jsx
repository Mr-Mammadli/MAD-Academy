import React, { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import Banner from '../../components/client/Banner';
import './InfoPage.css';

const Privacy = () => {
    const { t } = useTranslation();

    useEffect(() => {
        window.scrollTo(0, 0);
    }, []);

    return (
        <>
            <Banner title={t('footer.privacy', { defaultValue: 'Məxfilik Siyasəti' })} />
            <div className="info-page">
                <div className="container">
                    <div className="info-container">
                        <h1>{t('footer.privacy', { defaultValue: 'Məxfilik Siyasəti' })}</h1>
                        <div className="info-content">
                            <p>{t('infoPages.privacy.subtitle', { defaultValue: 'Bizim üçün sizin şəxsi məlumatlarınızın təhlükəsizliyi və məxfiliyi hər şeydən üstündür.' })}</p>
                            <h2>{t('infoPages.privacy.dataCollTitle', { defaultValue: 'Məlumatların Toplanması' })}</h2>
                            <p>{t('infoPages.privacy.dataCollText', { defaultValue: 'Qeydiyyat və istifadə zamanı tələb olunan məlumatlar (ad, soyad, email və s.) yalnız sizə göstərilən xidmətin keyfiyyətini artırmaq və şəxsi təhsil təcrübənizi optimallaşdırmaq üçün istifadə olunur.' })}</p>
                            <h2>{t('infoPages.privacy.dataProtTitle', { defaultValue: 'Məlumatların Qorunması' })}</h2>
                            <p>{t('infoPages.privacy.dataProtText', { defaultValue: 'Biz məlumatlarınızı heç bir üçüncü şəxsə satmırıq və ötürmürük. Şəxsi məlumatlarınız ən yüksək rəqəmsal təhlükəsizlik standartları və şifrələmə üsulları ilə qorunur.' })}</p>
                            <h2>{t('infoPages.privacy.cookiesTitle', { defaultValue: 'Kukilər (Cookies)' })}</h2>
                            <p>{t('infoPages.privacy.cookiesText', { defaultValue: 'Veb saytımızda istifadəçi təcrübəsini təhlil etmək və daha rahat naviqasiya təmin etmək üçün kukilərdən istifadə oluna bilər.' })}</p>
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
};

export default Privacy;
