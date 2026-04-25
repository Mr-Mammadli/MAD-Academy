import React, { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import Banner from '../../components/client/Banner';
import './InfoPage.css';

const Payments = () => {
    const { t } = useTranslation();

    useEffect(() => {
        window.scrollTo(0, 0);
    }, []);

    return (
        <>
            <Banner title={t('footer.payments', { defaultValue: 'Ödənişlər' })} />
            <div className="info-page">
                <div className="container">
                    <div className="info-container">
                        <h1>{t('infoPages.payments.title', { defaultValue: 'Ödəniş Metodları' })}</h1>
                        <div className="info-content">
                            <p>{t('infoPages.payments.subtitle', { defaultValue: 'Biz tələbələrimizə kurs ödənişlərini rahat və təhlükəsiz şəkildə həyata keçirmək üçün müxtəlif seçimlər təklif edirik.' })}</p>
                            <h2>{t('infoPages.payments.methodsTitle', { defaultValue: 'Ödəniş Metodları' })}</h2>
                            <p>{t('infoPages.payments.methodsText', { defaultValue: 'Hal-hazırda onlayn ödənişlər üçün bütün əsas bank kartları (Visa, Mastercard) və rəqəmsal pul kisələri qəbul olunur.' })}</p>
                            <h2>{t('infoPages.payments.securityTitle', { defaultValue: 'Təhlükəsizlik' })}</h2>
                            <p>{t('infoPages.payments.securityText', { defaultValue: 'Bütün tranzaksiyalar 3D Secure sistemi və SSL şifrələmə ilə qorunur. Kart məlumatlarınız bizim sistemdə heç vaxt saxlanılmır.' })}</p>
                            <h2>{t('infoPages.payments.refundTitle', { defaultValue: 'Geri Ödəniş Siyasəti' })}</h2>
                            <p>{t('infoPages.payments.refundText', { defaultValue: 'Əgər kurs keyfiyyətindən narazı qalsanız, kursun ilk 3 günü ərzində müraciət edərək tam geri ödəniş tələb edə bilərsiniz.' })}</p>
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
};

export default Payments;
