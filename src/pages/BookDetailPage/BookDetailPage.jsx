import React, { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import Navbar from '../Navbar/Navbar'; // Kendi dosya yoluna göre düzeltirsin
import './BookDetailPage.css';

// --- KÜÇÜK BİLEŞENLER ---

// 1. Kapak Bileşeni
const Cover = ({ book, size = "lg" }) => {
  const sizes = { sm: [64, 96], md: [90, 135], lg: [160, 240] };
  const [w, h] = sizes[size];
  return (
    <div style={{ width: w, height: h, borderRadius: 8, background: book.coverBg, border: `1px solid ${book.coverAccent}40`, position: "relative", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: "12px", flexShrink: 0, boxShadow: "0 10px 30px rgba(0,0,0,0.5)" }}>
      <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: 6, background: book.coverAccent + "88", borderRadius: "8px 0 0 8px" }} />
      <span style={{ fontSize: 14, color: book.coverAccent, fontFamily: "'Playfair Display', serif", fontWeight: 600, textAlign: "center" }}>{book.title}</span>
    </div>
  );
};

// 2. Yıldız Puanlama Bileşeni
function Stars({ value, onChange, size = 18 }) {
  const [hover, setHover] = useState(0);
  return (
    <span style={{ display: "inline-flex", gap: 2 }}>
      {[1, 2, 3, 4, 5].map(s => (
        <span key={s} 
          style={{ fontSize: size, color: s <= (hover || value) ? "#D4922A" : "#2e2a24", cursor: onChange ? "pointer" : "default", transition: "color .1s" }}
          onClick={() => onChange && onChange(s)} 
          onMouseEnter={() => onChange && setHover(s)} 
          onMouseLeave={() => onChange && setHover(0)}
        >
          ★
        </span>
      ))}
    </span>
  );
}

// --- ANA SAYFA BİLEŞENİ ---

export default function BookDetailPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const book = location.state;

  // Etkileşimli UI için State'ler (API gelene kadar burada tutuyoruz)
  const [showDropdown, setShowDropdown] = useState(false);
  const [readingStatus, setReadingStatus] = useState(null); // WILL_READ, READING, FINISHED vb.
  const [userRating, setUserRating] = useState(0);
  const [newComment, setNewComment] = useState("");
  const [comments, setComments] = useState([
    { user: "Ahmet", text: "Kesinlikle okunması gereken bir başyapıt!", time: "2 gün önce" }
  ]);

  if (!book) {
    return (
      <div className="detail-container">
       
        <div style={{ textAlign: 'center', padding: '100px', color: '#6b6355' }}>
          <h2>Kitap bulunamadı!</h2>
          <button className="action-btn primary" onClick={() => navigate('/')}>Ana Sayfaya Dön</button>
        </div>
      </div>
    );
  }

  // Yorum gönderme simülasyonu
  const handlePostComment = () => {
    if (!newComment.trim()) return;
    const newEntry = { user: "Sen", text: newComment, time: "Şimdi" };
    setComments([newEntry, ...comments]); // Yeni yorumu en başa ekle
    setNewComment(""); // Kutuyu temizle
  };

  const STATUS_LABEL = { WILL_READ: "Okunacaklar", READING: "Şu An Okunuyor", FINISHED: "Bitti", FAVORITE: "Favori" };

  return (
    <div className="detail-container">
   
      
      <div className="detail-content">
        {/* Üst Kısım: Kapak ve Bilgiler */}
        <div className="detail-header">
          <Cover book={book} size="lg" />
          
          <div className="detail-info">
            <span className="detail-category">{book.category}</span>
            <h1 className="detail-title">{book.title}</h1>
            <p className="detail-author">by <span>{book.author}</span></p>
            
            <div className="detail-rating">
              <Stars value={book.avgRating} size={18} />
              <span className="rating-text">{book.avgRating} / 5.0 ({book.id * 1234} Değerlendirme)</span>
            </div>
            
            {/* Açılır Menü (Dropdown) - Okuma Durumu */}
            <div style={{ position: "relative", display: "inline-block", marginBottom: "24px" }}>
              <button 
                className="action-btn primary" 
                onClick={() => setShowDropdown(!showDropdown)}
              >
                {readingStatus ? `✓ ${STATUS_LABEL[readingStatus]}` : "＋ Listeye Ekle"} ▾
              </button>
              
              {showDropdown && (
                <div className="status-dropdown">
                  {Object.keys(STATUS_LABEL).map(key => (
                    <div 
                      key={key} 
                      className="status-option"
                      onClick={() => { setReadingStatus(key); setShowDropdown(false); }}
                    >
                      {STATUS_LABEL[key]}
                    </div>
                  ))}
                  {readingStatus && (
                    <div 
                      className="status-option remove"
                      onClick={() => { setReadingStatus(null); setShowDropdown(false); }}
                    >
                      ✕ Listeden Çıkar
                    </div>
                  )}
                </div>
              )}
            </div>
            
            <div className="divider"></div>
            
            <h3 className="detail-summary-title">Özet</h3>
            <p className="detail-summary">{book.description}</p>
          </div>
        </div>

        {/* Orta Kısım: Kullanıcı Puanı */}
        <div className="interactive-section">
          <h3 className="section-title">Puanın</h3>
          <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
            <Stars value={userRating} onChange={setUserRating} size={24} />
            {userRating > 0 && <span style={{ fontSize: "14px", color: "#6b6355" }}>Bu kitaba {userRating} yıldız verdin.</span>}
          </div>
        </div>

        {/* Alt Kısım: Yorumlar */}
        <div className="interactive-section">
          <h3 className="section-title">İncelemeler ({comments.length})</h3>
          
          <div className="comments-list">
            {comments.map((c, i) => (
              <div key={i} className="comment-item">
                <div className="comment-header">
                  <div className="comment-avatar">{c.user[0]}</div>
                  <span className="comment-username">{c.user}</span>
                  <span className="comment-time">{c.time}</span>
                </div>
                <p className="comment-text">{c.text}</p>
              </div>
            ))}
          </div>

          <div className="comment-box">
            <p className="comment-label">BİR İNCELEME YAZ</p>
            <textarea 
              value={newComment} 
              onChange={e => setNewComment(e.target.value)}
              placeholder="Bu kitap hakkında ne düşünüyorsun?"
              rows={3}
              className="comment-textarea"
            />
            <button className="action-btn" style={{ background: "#1a1915" }} onClick={handlePostComment}>
              Gönder
            </button>
          </div>
        </div>

      </div>
    </div>
  );
}