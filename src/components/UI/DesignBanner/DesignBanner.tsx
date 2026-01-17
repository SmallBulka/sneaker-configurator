import React from 'react';
import './DesignBanner.css';

const DesignBanner: React.FC = () => {
  return (
    <div className="banner">
      <div className="banner-content">
        <div className="banner-text">
          <h1 className="banner-title">
            <span className="title-line">YOUR VISION,</span>
            <span className="title-line">YOUR SNEAKERS</span>
          </h1>
          {/* <div className="banner-brand">PRIVEN</div>
          <div className="banner-price">PROCE.5,999-99</div> */}
        </div>
        
        <div className="banner-side">
          <div className="side-text">Listenin to creativity with content</div>
          <div className="side-title">SIGHT GUIDING</div>
          <div className="side-subtitle">possibilities</div>
        </div>
      </div>
    </div>
  );
};

export default DesignBanner;