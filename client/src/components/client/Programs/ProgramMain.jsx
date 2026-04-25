import React from 'react'
import './ProgramMain.css'
import { GiGraduateCap } from "react-icons/gi";
import { FaUniversity } from "react-icons/fa";
import { useTranslation } from 'react-i18next';

const ProgramMain = () => {
    const { t } = useTranslation();
    return (
        <div className='programMain'>
            <div className="container">
                {/* Removed programMainArticle as it is now in the banner */}
                {/* Removed excellentTitle section as per user request */}

            </div>
        </div>
    )
}

export default ProgramMain