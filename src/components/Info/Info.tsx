// components/Info.tsx
import React from 'react';
import './Info.css';

const Info: React.FC = () => {
    return (
        <section className="info-section">
            <div className="info-container">
                {/* Левая часть - изображение */}
                <div className="info-image-container">
                    
                    {/* <div className="image-overlay">
                        <span className="overlay-text">Art Duo Custom</span>
                    </div> */}
                </div>

                {/* Правая часть - текст */}
                <div className="info-content">
                    <div className="info-header">
                        <h2 className="info-main-title">Sole Craft — это больше, чем просто кастомизация кроссовок.</h2>
                        <p className="info-subtitle">Сегодня мы создаем не просто кроссовки — мы создаем эмоции. 
                            Каждая пара, которую мы выпускаем, — это чья-то история, мечта или важное событие. </p>
                    </div>

                    
                
                   
                </div>
            </div>
        </section>
    );
};

export default Info;