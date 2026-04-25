import React from 'react';
import './Banner.css';
import { useTranslation } from 'react-i18next';

const Banner = ({ title, image }) => {
    const { t, i18n } = useTranslation();
    const defaultImage = "https://images.unsplash.com/photo-1524178232363-1fb2b075b655?ixlib=rb-4.0.3&auto=format&fit=crop&w=1470&q=80";
    
    return (
        <div 
            className="common-banner" 
            style={{ backgroundImage: `linear-gradient(rgba(0, 0, 0, 0.6), rgba(0, 0, 0, 0.6)), url(${image || defaultImage})` }}
        >
            <div className="container" lang={i18n.language}>
                <h1 className="banner-title">{title}</h1>
            </div>
        </div>
    );
};

export default Banner;
