import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import api from '../../api/axios'; 
import './Navbar.css';

export default function Navbar() {
  const navigate = useNavigate();
  const location = useLocation();

  const [showMenu, setShowMenu] = useState(false);
  const [search, setSearch] = useState("");

  // 🔥 DEĞİŞİM BURADA: Sabit "C" yerine localStorage'daki rolü okuyoruz
  const role = localStorage.getItem('role') || 'USER';
  const displayLetter = role === 'ADMIN' ? 'A' : 'U';

  const handleSearch = (e) => {
    e.preventDefault();
    if (!search.trim()) return;
    navigate(`/search?query=${encodeURIComponent(search.trim())}`);
    setSearch("");
  };

  const handleLogout = async () => {
    try {
      await api.delete('/auth/logout'); 
    } catch (error) {
      console.error("Çıkış işlemi sırasında hata:", error);
    } finally {
      localStorage.removeItem('token');
      // Çıkış yaparken olası kalıntıları da temizliyoruz
      localStorage.removeItem('role');
      localStorage.removeItem('username');
      
      window.dispatchEvent(new Event("authChange"));  // APP.JS'İ TETİKLEYEN KOD
      navigate('/login', { replace: true }); // DİREKT LOGINE YOLLUYORUZ
    }
  };

  return (
    <nav className="navbar">

      <div className="nav-left">
        <h1 className="nav-brand" onClick={() => navigate('/')}>
          KitHub
        </h1>
        <form className="search-container" onSubmit={handleSearch}>
          <input
            type="text"
            className="search-input"
            placeholder="Search books..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </form>
      </div>

      <div className="nav-links">
        <button className={`nav-link ${location.pathname === '/' ? 'active' : ''}`} onClick={() => navigate('/')}>
          Home
        </button>
        <button className={`nav-link ${location.pathname === '/my-list' ? 'active' : ''}`} onClick={() => navigate('/my-list')}>
          My List
        </button>
        <button className={`ai-button ${location.pathname === '/ai-suggestions' ? 'active' : ''}`} onClick={() => navigate('/ai-suggestions')}>
          ✨ AI Suggestions
        </button>
      </div>

      <div
        className="user-avatar"
        onClick={() => navigate('/profile')}
        onMouseEnter={() => setShowMenu(true)}
        onMouseLeave={() => setShowMenu(false)}
        style={{ fontWeight: 'bold' }} // Harf daha belirgin olsun diye bold eklendi
      >
        {/* 🔥 ARTIK DİNAMİK OLARAK A VEYA U YAZACAK */}
        {displayLetter}

        {showMenu && (
          <div className="logout-menu" style={{ top: '40px' }}>
            <button
              className="logout-btn"
              onClick={(e) => {
                e.stopPropagation();
                handleLogout();
              }}
            >
              Logout
            </button>
          </div>
        )}
      </div>

    </nav>
  );
}