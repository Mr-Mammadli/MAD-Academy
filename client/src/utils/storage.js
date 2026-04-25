import CryptoJS from 'crypto-js';

const SECRET_KEY = 'mad-academy-secure-key'; // Proje üçün gizli açar

export const saveToLocalStorage = (key, data) => {
    try {
        const jsonData = JSON.stringify(data);
        const encryptedData = CryptoJS.AES.encrypt(jsonData, SECRET_KEY).toString();
        localStorage.setItem(key, encryptedData);
    } catch (error) {
        console.error('Error saving to localStorage:', error);
    }
};

export const getFromLocalStorage = (key) => {
    try {
        const encryptedData = localStorage.getItem(key);
        if (!encryptedData) return null;

        const bytes = CryptoJS.AES.decrypt(encryptedData, SECRET_KEY);
        const decryptedData = bytes.toString(CryptoJS.enc.Utf8);
        
        return JSON.parse(decryptedData);
    } catch (error) {
        // Əgər məlumat şifrəli deyilsə (köhnə məlumat), birbaşa oxumağa cəhd et
        try {
            const data = localStorage.getItem(key);
            return JSON.parse(data);
        } catch (e) {
            return localStorage.getItem(key);
        }
    }
};

export const removeFromLocalStorage = (key) => {
    localStorage.removeItem(key);
};
