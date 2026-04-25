import React, { useState } from 'react';
import { PaymentElement, useStripe, useElements } from '@stripe/react-stripe-js';
import { useTranslation } from 'react-i18next';
import './StripePaymentForm.css';

const StripePaymentForm = ({ totalAmount, onSuccess, onError, userData }) => {
    const { t } = useTranslation();
    const stripe = useStripe();
    const elements = useElements();
    const [message, setMessage] = useState(null);
    const [isLoading, setIsLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!stripe || !elements) return;

        setIsLoading(true);
        setMessage(null);

        const { error, paymentIntent } = await stripe.confirmPayment({
            elements,
            confirmParams: {
                payment_method_data: {
                    billing_details: {
                        name: userData?.name || '',
                        email: userData?.email || '',
                        phone: userData?.phone || '',
                    }
                }
            },
            redirect: 'if_required',
        });

        if (error) {
            if (error.type === "card_error" || error.type === "validation_error") {
                // If the error has a code, try to translate it, otherwise fallback to Stripe's message
                const translatedMessage = error.code ? t(`cart.stripeErrors.${error.code}`, { defaultValue: error.message }) : error.message;
                setMessage(translatedMessage);
                onError(translatedMessage);
            } else {
                const genericError = t('cart.purchaseError', { defaultValue: 'Ödəniş zamanı xəta baş verdi.' });
                setMessage(genericError);
                onError(genericError);
            }
        } else if (paymentIntent && paymentIntent.status === 'succeeded') {
            onSuccess(paymentIntent);
        }

        setIsLoading(false);
    };

    return (
        <form id="payment-form" className="premium-payment-form" onSubmit={handleSubmit}>
            <div className="payment-user-info-box">
                <div className="user-info-header">
                    <h3>{t('cart.paymentDetails', { defaultValue: 'Ödəniş Məlumatları' })}</h3>
                </div>
                <div className="user-data-row">
                    <span className="user-label">{t('profile.name', { defaultValue: 'Ad' })}:</span>
                    <span className="user-value">{userData?.name || '---'} {userData?.lastName || ''}</span>
                </div>
                <div className="user-data-row">
                    <span className="user-label">{t('profile.email', { defaultValue: 'Elektron poçt' })}:</span>
                    <span className="user-value">{userData?.email || '---'}</span>
                </div>
                <div className="user-data-row">
                    <span className="user-label">{t('profile.phone', { defaultValue: 'Telefon' })}:</span>
                    <span className="user-value">{userData?.phone || '---'}</span>
                </div>
            </div>

            <div className="stripe-card-element-container">
                <label className="card-input-label">{t('cart.cardInfo', { defaultValue: 'Kart Məlumatları' })}</label>
                <PaymentElement id="payment-element" options={{ layout: 'tabs' }} />
            </div>

            <button disabled={isLoading || !stripe || !elements} id="submit" className="pay-now-action-btn">
                <span id="button-text">
                    {isLoading ? <div className="spinner" id="spinner"></div> : `${t('cart.payNow')} ($${totalAmount})`}
                </span>
            </button>

            {message && <div id="payment-message" className="payment-msg-status">{message}</div>}
        </form>
    );
};

export default StripePaymentForm;
