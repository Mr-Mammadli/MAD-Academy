import React, { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import Banner from '../../components/client/Banner';
import './InfoPage.css';

const Terms = () => {
    const { t } = useTranslation();

    useEffect(() => {
        window.scrollTo(0, 0);
    }, []);

    return (
        <>
            <Banner title={t('footer.terms', { defaultValue: 'İstifadə Şərtləri' })} />
            <div className="info-page">
                <div className="container">
                    <div className="info-container">
                        <h1>{t('footer.terms', { defaultValue: 'İstifadə Şərtləri' })}</h1>
                        <div className="info-content">
                            <p>{t('infoPages.terms.subtitle', { defaultValue: 'Xidmətlərimizdən və platformamızdan istifadə edərək aşağıdakı şərtlərlə tam razılaşdığınızı bəyan edirsiniz.' })}</p>
                            <h2>{t('infoPages.terms.userOblTitle', { defaultValue: 'İstifadəçi Öhdəlikləri' })}</h2>
                            <p>{t('infoPages.terms.userOblText', { defaultValue: 'Platformada qeydiyyatdan keçən hər bir şəxs öz hesab məlumatlarının məxfiliyinə və hesab vasitəsilə edilən bütün hərəkətlərə görə tam cavabdehdir.' })}</p>
                            <h2>{t('infoPages.terms.copyrightTitle', { defaultValue: 'Müəllif Hüquqları' })}</h2>
                            <p>{t('infoPages.terms.copyrightText', { defaultValue: 'MAD Academy daxilindəki bütün təhsil materialları, videolar və kod nümunələri müəllif hüququ ilə qorunur və icazəsiz kopyalanması qadağandır.' })}</p>
                            <h2>{t('infoPages.terms.liabilityTitle', { defaultValue: 'Məsuliyyət' })}</h2>
                            <p>{t('infoPages.terms.liabilityText', { defaultValue: 'Xidmətin fəaliyyəti zamanı baş verə biləcək texniki fasilələr və ya çatışmazlıqlar mümkün olan ən qısa zamanda aradan qaldırılacaqdır.' })}</p>
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
};

export default Terms;
