import React from 'react';
import './Footer.css';

interface FooterProps {
  companyName?: string;
  year?: number;
  links?: Array<{
    title: string;
    url: string;
  }>;
  socialLinks?: Array<{
    name: string;
    url: string;
    icon: string;
  }>;
  contactInfo?: {
    email?: string;
    phone?: string;
    address?: string;
  };
}

const Footer: React.FC<FooterProps> = ({
  companyName = "Sole Craft",
  year = new Date().getFullYear(),
  socialLinks = [
    { name: "Telegram", url: "https://t.me/example", icon: "📱" },
    { name: "VK", url: "https://vk.com/example", icon: "👥" },
    { name: "WhatsApp", url: "https://wa.me/example", icon: "💬" }
  ],
  // contactInfo = {
  //   email: "info@example.com",
  //   phone: "+7 (999) 999-99-99",
  //   address: "г. Москва, ул. Примерная, д. 1"
  // }
}) => {
  return (
    <footer className="footer">
      <div className="footer-container">
        
        {/* Основная часть футера */}
        <div className="footer-main">
          
          {/* Информация о компании */}
          <div className="footer-section">
            <h3 className="footer-title">{companyName}</h3>
            <p className="footer-description">
              Мы создаем лучшие решения для наших клиентов. 
              Качество и надежность - наш приоритет.
            </p>
            {/* <div className="contact-info">
              {contactInfo.phone && (
                <div className="contact-item">
                  <span className="contact-icon">📞</span>
                  <span>{contactInfo.phone}</span>
                </div>
              )}
              {contactInfo.email && (
                <div className="contact-item">
                  <span className="contact-icon">✉️</span>
                  <a href={`mailto:${contactInfo.email}`}>{contactInfo.email}</a>
                </div>
              )}
              {contactInfo.address && (
                <div className="contact-item">
                  <span className="contact-icon">📍</span>
                  <span>{contactInfo.address}</span>
                </div>
              )}
            </div> */}
          </div>

          {/* Быстрые ссылки */}
          {/* <div className="footer-section">
            <h3 className="footer-title">Быстрые ссылки</h3>
            <ul className="footer-links">
              {links.map((link, index) => (
                <li key={index} className="footer-link-item">
                  <a href={link.url} className="footer-link">
                    {link.title}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Социальные сети */}
          <div className="footer-section">
            {/* <h3 className="footer-title">Мы в соцсетях</h3> */}
            <div className="social-links">
              {socialLinks.map((social, index) => (
                <a
                  key={index}
                  href={social.url}
                  className="social-link"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={social.name}
                >
                  <span className="social-icon">{social.icon}</span>
                  {/* <span className="social-name">{social.name}</span> */}
                </a>
              ))}
            </div>
          </div> 
        </div>

        {/* Нижняя часть футера */}
        <div className="footer-bottom">
          <div className="footer-copyright">
            © {year} {companyName}. Все права защищены.
          </div>
          <div className="footer-legal">
            <a href="/privacy">Политика конфиденциальности</a>
            <a href="/terms">Условия использования</a>
          </div>
        </div>

      </div>
    </footer>
  );
};

export default Footer;