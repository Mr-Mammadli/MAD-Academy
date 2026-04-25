import React, { useEffect, useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { FaClock, FaUserFriends, FaStar, FaChevronLeft, FaChevronRight } from 'react-icons/fa';
import './DiscountedCourses.css';

const DiscountedCourses = () => {
    const { t, i18n } = useTranslation();
    const navigate = useNavigate();
    const [courses, setCourses] = useState([]);
    const [teachers, setTeachers] = useState([]);
    const sliderRef = useRef(null);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const [coursesRes, teachersRes] = await Promise.all([
                    fetch('http://localhost:8080/courses'),
                    fetch('http://localhost:8080/teachers')
                ]);
                const coursesData = await coursesRes.json();
                const teachersData = await teachersRes.json();
                
                // Filter only discounted courses
                const discounted = coursesData.filter(c => c.salePrice && c.salePrice < c.price);
                setCourses(discounted);
                setTeachers(teachersData);
            } catch (error) {
                console.error('Error fetching discounted courses:', error);
            }
        };
        fetchData();
    }, []);

    const scrollLeft = () => {
        if (sliderRef.current) {
            sliderRef.current.scrollBy({ left: -320, behavior: 'smooth' });
        }
    };

    const scrollRight = () => {
        if (sliderRef.current) {
            sliderRef.current.scrollBy({ left: 320, behavior: 'smooth' });
        }
    };

    if (courses.length === 0) return null;

    return (
        <section className="discount-section">
            <div className="container discount-container">
                {/* Left Side: Info */}
                <div className="discount-info">
                    <div className="discount-badge">% {t('welcome.saleBadge', { defaultValue: 'Endirim' })}</div>
                    <h2 className="discount-title">{t('welcome.discountSectionTitle', { defaultValue: 'Endirimli Kurslarımız' })}</h2>
                    <p className="discount-desc">{t('welcome.discountSectionDesc', { defaultValue: 'Endirimli kurslarımızı qaçırmayın, xüsusi təkliflərimizdən faydalana bilərsiniz.' })}</p>
                    <div className="discount-nav-buttons">
                        <button className="discount-nav-btn" onClick={scrollLeft}><FaChevronLeft /></button>
                        <button className="discount-nav-btn" onClick={scrollRight}><FaChevronRight /></button>
                    </div>
                </div>

                {/* Right Side: Slider */}
                <div className="discount-slider-wrapper">
                    <div className="discount-slider" ref={sliderRef}>
                        {courses.slice(0, 10).map(course => {
                            const instructor = teachers.find(tchr => tchr._id === course.teacherId);
                            const ratingTotal = course.ratings?.reduce((a, b) => a + b.stars, 0) || 0;
                            const ratingCount = course.ratings?.length || 0;
                            const avgRating = ratingCount > 0 ? (ratingTotal / ratingCount).toFixed(1) : "0.0";
                            const titleStr = typeof course.title === 'object' ? (course.title[i18n.language] || course.title.az || "") : course.title;
                            
                            return (
                                <div className="discount-card" key={course._id} onClick={() => navigate(`/courses/${course._id}`)}>
                                    <div className="dc-img-wrapper">
                                        <div className="dc-price-badge">
                                            <span className="dc-old-price">${course.price}</span>
                                            <span className="dc-new-price">${course.salePrice}</span>
                                        </div>
                                        <img src={course.img} alt={titleStr} />
                                    </div>
                                    <div className="dc-body">
                                        <div className="dc-stats">
                                            <span><FaClock /> {course.duration || 0} {t('courses.hoursUnit', { defaultValue: 'saat' })}</span>
                                            <span><FaUserFriends /> {course.purchaseCount || 0}</span>
                                        </div>
                                        <h3 className="dc-title" title={titleStr}>{titleStr}</h3>
                                        <p className="dc-instructor">
                                            {instructor ? `${instructor.name} ${instructor.lastName || ''}` : '---'}
                                        </p>
                                        <div className="dc-footer">
                                            <div className="dc-rating">
                                                <FaStar color="#ffc107" />
                                                <span>{avgRating}</span>
                                                <span className="dc-reviews">({ratingCount})</span>
                                            </div>
                                            <button className="dc-view-btn">{t('welcome.viewDetails', { defaultValue: 'Ətraflı' })}</button>
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>
            </div>
        </section>
    );
};

export default DiscountedCourses;
