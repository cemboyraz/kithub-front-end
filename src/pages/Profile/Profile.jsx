import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../api/axios'; 
import Navbar from '../Navbar/Navbar'; 
import quotes from '../../assets/quotes.json';
import './Profile.css';

export default function ProfilePage() {
  const navigate = useNavigate();
  
  const [randomQuote, setRandomQuote] = useState({ text: "", author: "" });
  
  // 🔥 Artık verileri backend'den çekeceğimiz için State kullanıyoruz
  const [userData, setUserData] = useState({
    username: "Yükleniyor...",
    role: "USER"
  });

  useEffect(() => {
    // 1. Günün Sözü Mantığı
    if (quotes && quotes.length > 0) {
      const randomIndex = Math.floor(Math.random() * quotes.length);
      setRandomQuote(quotes[randomIndex]);
    } else {
      setRandomQuote({
        text: "Okumak, iki ruh arasında doğan sessiz ve kalıcı bir köprüdür.",
        author: "KitHub"
      });
    }

    // 2. 🔥 BACKEND'DEN GERÇEK KULLANICI BİLGİSİNİ ÇEKME
    // Eğer backend yolun farklıysa '/users/me' kısmını ona göre değiştir (Örn: '/auth/me')
    api.get('/users/me')
      .then(response => {
        setUserData({
          username: response.data.username,
          role: response.data.role
        });
        
        // Tarayıcıdaki o eski 'Cem Amongus'u ve hatalı rolleri de gerçek verilerle eziyoruz
        localStorage.setItem('username', response.data.username);
        localStorage.setItem('role', response.data.role);
        
        // Navbar'ın da anında güncellenmesi için bir tetikleyici gönderiyoruz
        window.dispatchEvent(new Event("authChange"));
      })
      .catch(error => {
        console.error("Kullanıcı bilgileri alınamadı:", error);
        setUserData({ username: "Bilinmeyen Kullanıcı", role: "USER" });
      });

  }, []);

  const handleLogout = async () => {
    try {
      await api.delete('/auth/logout'); 
    } catch (error) {
      console.error("Çıkış işlemi sırasında hata:", error);
    } finally {
      localStorage.removeItem('token');
      localStorage.removeItem('username'); 
      localStorage.removeItem('role');     
      window.dispatchEvent(new Event("authChange")); 
      navigate('/login', { replace: true }); 
    }
  };

  // Dinamik Avatar Harfi
  const userInitial = userData.username !== "Yükleniyor..." 
    ? userData.username.charAt(0).toUpperCase() 
    : "U";

  return (
    <div className="profile-page-wrapper">
      <Navbar />
      
      <div className="profile-centered-container">
        <div className="profile-card">
          
          {/* 🔥 ÜST KISIM: Gerçek Profil Verileri */}
          <div className="profile-header-section">
            <div className="profile-avatar-glow">
              <div className="profile-avatar">{userInitial}</div>
            </div>
            <h2 className="profile-username">@{userData.username}</h2>
            <span className={`profile-role-badge ${userData.role === 'ADMIN' ? 'admin' : 'user'}`}>
              {userData.role === 'ADMIN' ? 'Sistem Yöneticisi' : 'Kitap Kurdu'}
            </span>
          </div>

          <div className="profile-divider"></div>

          <div className="profile-quote-section">
            <p className="quote-label">WISDOM OF THE DAY</p>
            <h2 className="quote-text">"{randomQuote.text}"</h2>
            <p className="quote-author">— {randomQuote.author}</p>
          </div>

          <div className="profile-divider"></div>

          <button className="profile-logout-btn" onClick={handleLogout}>
            Sign Out from KitHub
          </button>
          
        </div>
      </div>
    </div>
  );
}