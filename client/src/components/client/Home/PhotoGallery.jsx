import React, { useState } from 'react'
import './PhotoGallery.css'
import { useTranslation } from 'react-i18next';

const PhotoGallery = () => {
  const { t } = useTranslation();
  const [selectedImg, setSelectedImg] = useState(null);

  const images = [
    "https://www.hubspot.com/hubfs/free-online-courses_8.webp",
    "https://tse2.mm.bing.net/th/id/OIP.-o7cfkH1iHKrN5TuMfqqBQHaEK?rs=1&pid=ImgDetMain&o=7&rm=3",
    "https://www.cstjean.qc.ca/sites/cstjean.qc.ca/files/styles/main_image_content/public/2021-02/AEC-small_0.jpg?itok=t383DWWG",
    "https://www.aacc.edu/media/college/images/areas-of-study/teaching-and-child-care/shutterstock_160511093.jpg",
    "https://s30383.pcdn.co/wp-content/uploads/2019/11/Principles_of_Effective_College_Teaching_Course.jpg",
    "https://www.timeshighereducation.com/student/sites/default/files/shutterstock_96451256.jpg",
    "https://www.hindustantimes.com/ht-img/img/2023/09/02/550x309/teachers_day_1693652054152_1693652065719.jpg",
    "https://veo.co.uk/wp-content/uploads/2021/04/VEO-self-reflection-blog-header-1024x683.jpeg",
    "https://thegirlsguidetolawschool.com/wp-content/uploads/2018/07/shutterstock_218038963.jpg"
  ];

  return (
    <div id='gallery'>
        <div className="container">
            <h3>{t('gallery.title')}</h3>
            <div id='photos'>
              {images.map((src, index) => (
                <img 
                  key={index} 
                  src={src} 
                  alt={`Gallery img ${index}`} 
                  onClick={() => setSelectedImg(src)}
                />
              ))}
            </div>
        </div>

        {selectedImg && (
          <div className="gallery-modal" onClick={() => setSelectedImg(null)}>
            <button className="gallery-modal-close">✕</button>
            <div className="gallery-modal-content" onClick={e => e.stopPropagation()}>
              <img src={selectedImg} alt="Preview" />
            </div>
          </div>
        )}
    </div>
  )
}

export default PhotoGallery