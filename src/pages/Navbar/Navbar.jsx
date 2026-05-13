// src/components/Navbar/Navbar.jsx
import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import './Navbar.css';

export default function Navbar() {
  const navigate = useNavigate();
  const location = useLocation();
  const [showMenu, setShowMenu] = useState(false);

  const userInitial = "C"; 

  const handleLogout = () => {
    localStorage.removeItem('token');
    navigate('/login');
  };

  return (
    <nav className="navbar">
      <h1 className="nav-brand" onClick={() => navigate('/')}>KitHub</h1>

      {/* Arama ve diğer linkler aynı kalıyor... */}
      <div className="search-container">
        <input type="text" className="search-input" placeholder="Search books..." />
      </div>

      <div className="nav-links">
        <button className={`nav-link ${location.pathname === '/' ? 'active' : ''}`} onClick={() => navigate('/')}>Home</button>
        <button className="nav-link">My List</button>
      </div>

      {/* SAĞ ÜST AVATAR ALANI */}
      <div 
        className="user-avatar" 
        // İstersek direkt tıklayınca profile gitsin, istersek menü açsın.
        // Senin istediğin gibi direkt profil sayfasına atması için navigate ekliyoruz:
        onClick={() => navigate('/profile')} 
        onMouseEnter={() => setShowMenu(true)} // Üzerine gelince logout menüsü çıksın
        onMouseLeave={() => setShowMenu(false)}
      >
        {userInitial}
        
        {/* Üzerine gelince (Hover) veya tıklayınca açılan Logout seçeneği */}
        {showMenu && (
          <div className="logout-menu" style={{ top: '40px' }}>
            <button className="logout-btn" onClick={(e) => {
              e.stopPropagation(); // Profil sayfasına gitmeyi engelle, sadece logout yap
              handleLogout();
            }}>
              Logout
            </button>
          </div>
        )}
      </div>
    </nav>
  );
}