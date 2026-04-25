import React from 'react';
import { Formik, Form, Field, ErrorMessage } from 'formik';
import * as Yup from 'yup';
import './Form.css';
import { useTranslation } from 'react-i18next';

import Toast, { useToast } from '../Toast';

const ContactForm = () => {
    const { t } = useTranslation();
    const { toasts, showToast, removeToast } = useToast();

    const ValidationSchema = Yup.object().shape({
        name: Yup.string().required(t('common.validation.name')),
        lastName: Yup.string().required(t('common.validation.lastName')),
        email: Yup.string().email(t('common.validation.invalidEmail')).required(t('common.validation.email')),
        phone: Yup.string()
            .matches(/^[0-9+() -]+$/, t('common.validation.onlyNumbers', { defaultValue: 'Yalnız rəqəmlər daxil edilə bilər' }))
            .required(t('common.validation.phone')),
    });
    
    const handleSubmit = async (values, actions) => {
        try {
            const response = await fetch('http://localhost:8080/contacts', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(values)
            });

            if (!response.ok) {
                throw new Error('Failed to submit form');
            }

            showToast(t('contact.success'), 'add', '📧');
            actions.resetForm();
        } catch (error) {
            console.error('Error submitting form:', error);
            showToast(t('common.error', { message: error.message }), 'error', '❌');
        } finally {
            actions.setSubmitting(false);
        }
    };

    return (
        <div id="formContact">
            <div className="container">
                <h3>{t('contact.formTitle')}</h3>
                <Formik
                    initialValues={{
                        name: '',
                        lastName: '',
                        email: '',
                        phone: '',
                        message: '',
                    }}
                    validationSchema={ValidationSchema}
                    onSubmit={handleSubmit}
                >
                    {({ isSubmitting }) => (
                        <Form>
                            <Field type="text" name="name" placeholder={t('contact.name')} />
                            <ErrorMessage name="name" component="div" className="error-message" />

                            <Field type="text" name="lastName" placeholder={t('contact.lastName')} />
                            <ErrorMessage name="lastName" component="div" className="error-message" />

                            <Field type="text" name="email" placeholder={t('contact.email')} />
                            <ErrorMessage name="email" component="div" className="error-message" />

                            <Field type="text" name="phone" placeholder={t('contact.phone')} />
                            <ErrorMessage name="phone" component="div" className="error-message" />

                            <Field
                                as="textarea"
                                name="message"
                                placeholder={t('contact.message')}
                                rows={10}
                                cols={30}
                            />
                            <button type="submit" disabled={isSubmitting} id='contactSubmit'>
                                {isSubmitting ? t('common.submitting') : t('common.submit')}
                            </button>
                        </Form>
                    )}
                </Formik>
                <Toast toasts={toasts} removeToast={removeToast} />
            </div>
        </div>
    );
};

export default ContactForm;
