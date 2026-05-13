import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Navbar from '../Navbar/Navbar'; // Kendi dosya yoluna göre düzeltirsin
import quotes from '../../assets/quotes.json';
import './Profile.css';

export default function ProfilePage() {
  const navigate = useNavigate();
  const [randomQuote, setRandomQuote] = useState({ text: "", author: "" });

  useEffect(() => {
    // Sayfa her açıldığında JSON'dan rastgele bir söz seçiyoruz
    if (quotes && quotes.length > 0) {
      const randomIndex = Math.floor(Math.random() * quotes.length);
      setRandomQuote(quotes[randomIndex]);
    }
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('token');
    navigate('/login');
  };

  return (
    <div className="profile-page-wrapper">
      <Navbar />
      
      <div className="profile-centered-container">
        <div className="profile-card">
          
          {/* Üst Kısım: Sabit Şık Avatar */}
          <div className="profile-avatar-glow">
            <div className="profile-avatar">C</div>
          </div>

          <div className="profile-divider"></div>

          {/* Orta Kısım: Günün Sözü (Dinamik JSON) */}
          <div className="profile-quote-section">
            <p className="quote-label">WISDOM OF THE DAY</p>
            <h2 className="quote-text">"{randomQuote.text}"</h2>
            <p className="quote-author">— {randomQuote.author}</p>
          </div>

          <div className="profile-divider"></div>

          {/* Alt Kısım: Logout Butonu */}
          <button className="profile-logout-btn" onClick={handleLogout}>
            Sign Out from KitHub
          </button>
          
        </div>
      </div>
    </div>
  );
}