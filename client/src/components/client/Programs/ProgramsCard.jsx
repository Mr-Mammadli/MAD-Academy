import React, { useEffect, useState } from 'react';
import './ProgramsCard.css';
import { NavLink } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

const ProgramsCard = () => {
    const { t } = useTranslation();
    const [programs, setPrograms] = useState([]);
    const [searchTerm, setSearchTerm] = useState('');

    const getAllPrograms = () => {
        fetch('http://localhost:8080/programs')
            .then(res => res.json())
            .then(data => setPrograms(data))
            .catch(error => console.error('Error fetching programs:', error));
    };

    useEffect(() => {
        getAllPrograms();
    }, []);

    const filteredPrograms = programs.filter(item => 
        item.title.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div className="container main-programs-container">
            <h1 className="programs-section-title">{t('programs.listTitle')}</h1>
            
            <div className="programs-filters" style={{ marginBottom: '30px' }}>
                <div className="search-box">
                    <input 
                        type="text" 
                        placeholder={t('programs.search')} 
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        style={{
                            padding: '10px 15px',
                            border: '1.5px solid #ddd',
                            borderRadius: '8px',
                            width: '250px',
                            outline: 'none'
                        }}
                    />
                </div>
            </div>

            <div id='programsCards'>
                {filteredPrograms.map(item => (
                    <div id='eachProgramCard' key={item._id}>
                        <img src={item.img} alt="" />
                        <div id='programCardBody'>
                            <h1>{item.title}</h1>
                            <p>{item.description.slice(0, 146)}</p>
                            <NavLink to={`/programs/${item._id}`}>{t('common.more')}</NavLink>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default ProgramsCard;
