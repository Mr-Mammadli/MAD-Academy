import React, { useEffect, useState } from 'react';
import './TeachersCard.css';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { FaStar, FaEnvelope, FaPhoneAlt } from 'react-icons/fa';

const TeachersCard = () => {
    const { t, i18n } = useTranslation();
    const navigate = useNavigate();
    const [teachers, setTeachers] = useState([]);
    const [filteredTeachers, setFilteredTeachers] = useState([]);
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedExperiences, setSelectedExperiences] = useState([]);
    const [selectedRatings, setSelectedRatings] = useState([]);
    const [sortBy, setSortBy] = useState('expHighToLow');

    const getAllTeachers = () => {
        fetch('http://localhost:8080/teachers')
            .then(res => res.json())
            .then(data => {
                setTeachers(data);
                setFilteredTeachers(data);
            })
            .catch(error => console.error('Error fetching teachers:', error));
    };

    useEffect(() => {
        getAllTeachers();
    }, []);

    useEffect(() => {
        filterTeachers();
    }, [teachers, searchQuery, selectedExperiences, selectedRatings, sortBy]);

    const getAvg = (item) => {
        if (!item.ratings?.length) return 0;
        return item.ratings.reduce((acc, r) => acc + r.stars, 0) / item.ratings.length;
    };

    const filterTeachers = () => {
        let filtered = [...teachers];

        // Search by name
        if (searchQuery) {
            filtered = filtered.filter(teacher =>
                `${teacher.name} ${teacher.lastName || ''}`.toLowerCase().includes(searchQuery.toLowerCase())
            );
        }

        // Filter by Experience
        if (selectedExperiences.length > 0) {
            filtered = filtered.filter(teacher => {
                const exp = Number(teacher.experience) || 0;
                if (selectedExperiences.includes('0-2') && exp >= 0 && exp <= 2) return true;
                if (selectedExperiences.includes('2-5') && exp > 2 && exp <= 5) return true;
                if (selectedExperiences.includes('5-10') && exp > 5 && exp <= 10) return true;
                if (selectedExperiences.includes('10+') && exp > 10) return true;
                return false;
            });
        }

        // Filter by Rating
        if (selectedRatings.length > 0) {
            filtered = filtered.filter(teacher => {
                const avg = getAvg(teacher);
                if (selectedRatings.includes('4+') && avg >= 4) return true;
                if (selectedRatings.includes('3+') && avg >= 3) return true;
                if (selectedRatings.includes('2+') && avg >= 2) return true;
                return false;
            });
        }

        // Sorting
        filtered.sort((a, b) => {
            const expA = Number(a.experience) || 0;
            const expB = Number(b.experience) || 0;
            const avgA = getAvg(a);
            const avgB = getAvg(b);

            switch (sortBy) {
                case 'expLowToHigh': return expA - expB;
                case 'expHighToLow': return expB - expA;
                case 'ratingHighToLow': return avgB - avgA;
                case 'ratingLowToHigh': return avgA - avgB;
                default: return 0;
            }
        });

        setFilteredTeachers(filtered);
    };

    const handleExperienceToggle = (range) => {
        setSelectedExperiences(prev => 
            prev.includes(range) ? prev.filter(r => r !== range) : [...prev, range]
        );
    };

    const handleRatingToggle = (val) => {
        setSelectedRatings(prev => 
            prev.includes(val) ? prev.filter(v => v !== val) : [...prev, val]
        );
    };

    return (
        <div id='teachersListing'>
            <div className="container">
                <div className="teachers-header-section">
                    <h1>{t('teachers.sectionTitle')}</h1>
                </div>
                <div className="teachers-layout">
                    {/* Sidebar Filters */}
                    <aside className="filters-sidebar">
                        <div className="filter-group">
                            <h3 className="filter-title">🔍 {t('common.search')}</h3>
                            <div className="search-box">
                                <input 
                                    type="text" 
                                    placeholder={t('common.search')} 
                                    value={searchQuery} 
                                    onChange={e => setSearchQuery(e.target.value)} 
                                />
                            </div>
                        </div>

                        <div className="filter-group">
                            <h3 className="filter-title">↕️ {t('teachers.sortBy')}</h3>
                            <select value={sortBy} onChange={e => setSortBy(e.target.value)} className="filter-select">
                                <option value="expHighToLow">{t('teachers.expHighToLow')}</option>
                                <option value="expLowToHigh">{t('teachers.expLowToHigh')}</option>
                                <option value="ratingHighToLow">{t('teachers.ratingHighToLow')}</option>
                                <option value="ratingLowToHigh">{t('teachers.ratingLowToHigh')}</option>
                            </select>
                        </div>

                        <div className="filter-group">
                            <h3 className="filter-title">👨‍🏫 {t('teachers.experienceRange')}</h3>
                            <div className="checkbox-list">
                                {['0-2', '2-5', '5-10', '10+'].map(range => (
                                    <label key={range} className="checkbox-item">
                                        <input 
                                            type="checkbox" 
                                            checked={selectedExperiences.includes(range)}
                                            onChange={() => handleExperienceToggle(range)}
                                        />
                                        <span>{t(`teachers.exp_${range.replace('-', '_').replace('+', '_plus')}`)}</span>
                                    </label>
                                ))}
                            </div>
                        </div>

                        <div className="filter-group">
                            <h3 className="filter-title">⭐ {t('teachers.rating')}</h3>
                            <div className="checkbox-list">
                                {['4+', '3+', '2+'].map(val => (
                                    <label key={val} className="checkbox-item">
                                        <input 
                                            type="checkbox" 
                                            checked={selectedRatings.includes(val)}
                                            onChange={() => handleRatingToggle(val)}
                                        />
                                        <span>{t(`courses.rating_${val.replace('+', '_plus')}`)}</span>
                                    </label>
                                ))}
                            </div>
                        </div>
                    </aside>

                    {/* Main Content */}
                    <main className="teachers-content">
                        <div id='teachersCards'>
                            {filteredTeachers.length > 0 ? (
                                filteredTeachers.map(item => {
                                    const ratingTotal = item.ratings?.reduce((a, b) => a + b.stars, 0) || 0;
                                    const ratingCount = item.ratings?.length || 0;
                                    const avgRating = ratingCount > 0 ? (ratingTotal / ratingCount).toFixed(1) : "0.0";
                                    const avgStars = ratingCount > 0 ? Math.round(ratingTotal / ratingCount) : 0;

                                    return (
                                        <div id='eachTeacherCard' key={item._id}>
                                            <div className="teacher-img-wrap" onClick={() => navigate(`/teachers/${item._id}`)}>
                                                <img src={item.img} alt={item.name} />
                                            </div>
                                            <div id='teacherCardBody'>
                                                <h1 onClick={() => navigate(`/teachers/${item._id}`)}>{item.name} {item.lastName || ''}</h1>
                                                <h2>{t('teachers.subject')}: {typeof item.subject === 'object' ? (item.subject[i18n.language] || item.subject.az || item.subject.en || "") : item.subject}</h2>
                                                <h2>{t('teachers.experience')}: {item.experience} {t('common.years')}</h2>
                                                
                                                <div className="teacher-card-contact">
                                                    {item.email && (
                                                        <div>
                                                            <FaEnvelope size={12} /> {item.email}
                                                        </div>
                                                    )}
                                                    {item.phone && (
                                                        <div>
                                                            <FaPhoneAlt size={12} /> {item.phone}
                                                        </div>
                                                    )}
                                                </div>

                                                <p className="teacher-card-desc">{typeof item.description === 'object' ? (item.description[i18n.language] || item.description.az || item.description.en || "") : item.description}</p>

                                                <div className="teacher-card-rating">
                                                    {[1,2,3,4,5].map(s => (
                                                        <FaStar key={s} color={s <= avgStars ? '#e6af2e' : '#ddd'} size={15} />
                                                    ))}
                                                    <span className="teacher-card-rating-text">
                                                        {avgRating} ({ratingCount} {t('teacher.reviews', { defaultValue: 'rey' })})
                                                    </span>
                                                </div>

                                                <button
                                                    className="teacher-profile-btn"
                                                    onClick={() => navigate(`/teachers/${item._id}`)}
                                                >
                                                    {t('teacher.viewProfile', { defaultValue: 'Profili Gör' })} →
                                                </button>
                                            </div>
                                        </div>
                                    );
                                })
                            ) : (
                                <div className="no-teachers">
                                    <p>{t('teachers.noResults')}</p>
                                </div>
                            )}
                        </div>
                    </main>
                </div>
            </div>
        </div>
    );
};

export default TeachersCard;
