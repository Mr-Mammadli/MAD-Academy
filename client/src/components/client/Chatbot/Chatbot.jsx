import React, { useState, useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import './Chatbot.css';
import { IoIosChatbubbles, IoIosClose } from 'react-icons/io';
import { FaRobot } from 'react-icons/fa';

const Chatbot = () => {
    const { t, i18n } = useTranslation();
    const [isOpen, setIsOpen] = useState(false);
    const [messages, setMessages] = useState([]);
    const messagesEndRef = useRef(null);

    // Set initial welcome message
    useEffect(() => {
        setMessages([{ type: 'bot', text: t('chatbot.welcome') }]);
    }, [i18n.language]); // Re-run when language changes

    const questions = [
        { q: t('chatbot.q1'), a: t('chatbot.a1') },
        { q: t('chatbot.q2'), a: t('chatbot.a2') },
        { q: t('chatbot.q3'), a: t('chatbot.a3') },
        { q: t('chatbot.q4'), a: t('chatbot.a4') }
    ];

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    useEffect(() => {
        if (isOpen) {
            scrollToBottom();
        }
    }, [messages, isOpen]);

    const handleQuestionClick = (q, a) => {
        setMessages([...messages, { type: 'user', text: q }, { type: 'bot', text: a }]);
    };

    const toggleChat = () => {
        setIsOpen(!isOpen);
    };

    return (
        <div className={`chatbot-wrapper ${isOpen ? 'open' : ''}`}>
            {!isOpen && (
                <div className="chatbot-icon" onClick={toggleChat}>
                    <IoIosChatbubbles />
                </div>
            )}

            {isOpen && (
                <div className="chatbot-window">
                    <div className="chatbot-header">
                        <div className="chatbot-header-title">
                            <FaRobot className="robot-icon" />
                            <h3>{t('chatbot.title')}</h3>
                        </div>
                        <IoIosClose onClick={toggleChat} className="close-icon" />
                    </div>
                    <div className="chatbot-messages">
                        {messages.map((msg, index) => (
                            <div key={index} className={`message ${msg.type}`}>
                                {msg.text}
                            </div>
                        ))}
                        <div ref={messagesEndRef} />
                    </div>
                    <div className="chatbot-questions">
                        {questions.map((item, index) => (
                            <button key={index} onClick={() => handleQuestionClick(item.q, item.a)}>
                                {item.q}
                            </button>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
};

export default Chatbot;
