import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Navbar from '../Navbar/Navbar';
import api from '../../api/axios';
import './BookDetailPage.css';

const Cover = ({ book }) => {
  const title = book?.title || "No Title";
  const image = book?.imageUrl?.replace(/^http:\/\//i, 'https://');

  return (
    <div className="detail-cover">
      {image ? (
        <img 
          src={image} 
          alt={title} 
          onError={(e) => { e.target.onerror = null; e.target.src = "https://via.placeholder.com/200x300?text=Kapak+Yok"; }}
        />
      ) : (
        <div style={{ width: '100%', height: '100%', background: '#333', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          {title}
        </div>
      )}
    </div>
  );
};

function Stars({ value, onChange, size = 18 }) {
  const [hover, setHover] = useState(0);

  return (
    <span style={{ display: "inline-flex", gap: 2 }}>
      {[1, 2, 3, 4, 5].map(s => (
        <span
          key={s}
          style={{
            fontSize: size,
            color: s <= (hover || value) ? "#D4922A" : "#6b6355", 
            cursor: onChange ? "pointer" : "default",
            transition: "color 0.2s ease-in-out"
          }}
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

export default function BookDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [book, setBook] = useState(null);
  const [loading, setLoading] = useState(true);

  const [showDropdown, setShowDropdown] = useState(false);
  const [readingStatus, setReadingStatus] = useState(null);
  
  const [userRating, setUserRating] = useState(0); 
  
  const [newComment, setNewComment] = useState("");
  const [comments, setComments] = useState([]);
  
  const [hasCommented, setHasCommented] = useState(false);
  const [myCommentId, setMyCommentId] = useState(null);
  
  const [editingCommentId, setEditingCommentId] = useState(null);
  const [editedText, setEditedText] = useState("");
  const [editedRating, setEditedRating] = useState(0);

  const [currentUsername, setCurrentUsername] = useState(localStorage.getItem('username') || "");
  // 🔥 ROL KONTROLÜ İÇİN STATE EKLENDİ
  const [userRole, setUserRole] = useState(localStorage.getItem('role') || 'USER');

  useEffect(() => {
    const fetchBookAndComments = async () => {
      try {
        const [bookResponse, commentsResponse] = await Promise.all([
          api.get(`/books/details/${id}`),
          api.get(`/comments/book/${id}`)
        ]);
        
        setBook(bookResponse.data);

        const fetchedComments = commentsResponse.data;

        if (fetchedComments && fetchedComments.length > 0) {
          const formattedComments = fetchedComments.map(c => ({
            id: c.id,
            user: c.username || "Bilinmeyen Kullanıcı",
            text: c.text,
            time: new Date(c.createdAt).toLocaleDateString(),
            starCount: c.starCount
          }));
          
          setComments(formattedComments);

          const normalizedLocalUser = currentUsername ? currentUsername.replace(/\s+/g, '').toLowerCase() : "";
          
          const myComment = formattedComments.find(c => {
             const normalizedDbUser = c.user ? c.user.replace(/\s+/g, '').toLowerCase() : "";
             return normalizedDbUser === normalizedLocalUser && normalizedDbUser !== "";
          });
          
          if (myComment) {
            setHasCommented(true);
            setMyCommentId(myComment.id);
            if (myComment.starCount) {
              setUserRating(Number(myComment.starCount)); 
            }
          }
        }
      } catch (error) {
        console.error("Veriler çekilemedi:", error);
      } finally {
        setLoading(false);
      }
    };

    if (id) fetchBookAndComments();
  }, [id, currentUsername]);

  useEffect(() => {
    const checkStatus = async () => {
      try {
        const res = await api.get(`/library/me`);
        const myBookInLibrary = res.data.find(item => 
          item.book?.id === id || item.bookId === id || item.googleBooksId === id
        );

        if (myBookInLibrary && myBookInLibrary.status) {
            setReadingStatus(myBookInLibrary.status.toUpperCase()); 
        }
      } catch (err) {}
    };

    if (id) checkStatus();
  }, [id]);

  if (loading) return <div className="detail-container"><Navbar /><div style={{ textAlign: 'center', padding: '100px', color: '#6b6355' }}><h2>Kitap yükleniyor...</h2></div></div>;
  if (!book) return <div className="detail-container"><Navbar /><div style={{ textAlign: 'center', padding: '100px', color: '#6b6355' }}><h2>Kitap bulunamadı!</h2><button className="action-btn primary" onClick={() => navigate('/')}>Ana Sayfaya Dön</button></div></div>;

  const handleStatusUpdate = async (statusKey) => {
    try {
      await api.post(`/library/me/add`, {
        googleBooksId: book.id, title: book.title || "Bilinmeyen Başlık", author: book.author || "Bilinmeyen Yazar",
        summary: book.summary || "Özet yok.", imageUrl: book.imageUrl || "", category: book.category || "Unknown", status: statusKey
      });
      setReadingStatus(statusKey);
      setShowDropdown(false);
    } catch (error) {
      alert("Listeye eklenemedi, konsola bak.");
    }
  };

  const handlePostComment = async () => {
    if (hasCommented) return; 

    if (!newComment.trim()) {
      alert("Lütfen bir inceleme yazın!");
      return;
    }

    if (!readingStatus) {
      alert("Yorum yapmadan önce kitabı listeye (Okunacaklar, Favori vs.) eklemelisin!");
      return;
    }

    try {
      const response = await api.post(`/comments/add`, {
        googleBooksId: book.id, title: book.title, author: book.author, summary: book.summary,
        imageUrl: book.imageUrl, category: book.category, text: newComment, starCount: userRating
      });

      const fetchedUsername = response.data.username;
      
      if (!currentUsername && fetchedUsername) {
        localStorage.setItem('username', fetchedUsername);
        setCurrentUsername(fetchedUsername);
      }

      const newEntry = {
        id: response.data.id,
        user: fetchedUsername || currentUsername, 
        text: response.data.text,
        time: "Şimdi",
        starCount: response.data.starCount
      };

      setComments([newEntry, ...comments]);
      setNewComment("");
      setHasCommented(true); 
      setMyCommentId(response.data.id);
      
      const bookRes = await api.get(`/books/details/${id}`);
      setBook(bookRes.data);

    } catch (error) {
      alert(error.response?.data?.message || "Yorum kaydedilemedi.");
    }
  };

  const handleStarChange = (newRating) => {
    if(!hasCommented) {
       setUserRating(newRating); 
    }
  };

  const handleSaveEdit = async (commentId) => {
    if (!editedText.trim()) {
        alert("Yorum alanı boş olamaz!");
        return;
    }

    try {
      await api.put(`/comments/${commentId}`, {
        text: editedText,
        starCount: editedRating
      });

      setComments(prev => prev.map(c => c.id === commentId ? { ...c, text: editedText, starCount: editedRating } : c));
      setUserRating(editedRating);
      setEditingCommentId(null);
      
      const bookRes = await api.get(`/books/details/${id}`);
      setBook(bookRes.data);

    } catch (error) {
      console.error("Update Error:", error);
      alert("Yorum güncellenemedi!");
    }
  };

  const handleDeleteComment = async (commentId) => {
    if (window.confirm("Bu yorumu tamamen silmek istediğine emin misin?")) {
      try {
        await api.delete(`/comments/${commentId}`);
        
        setComments(prev => prev.filter(c => c.id !== commentId));
        setHasCommented(false);
        setMyCommentId(null);
        setUserRating(0); 
        
        const bookRes = await api.get(`/books/details/${id}`);
        setBook(bookRes.data);

      } catch (error) {
        console.error("Delete Error:", error);
        alert("Yorum silinemedi!");
      }
    }
  };

  // 🔥 ADMİN İÇİN SİL VE BANLA FONKSİYONU
  const handleAdminDeleteAndBan = async (commentId) => {
    if (window.confirm("DİKKAT: Bu yorumu silip kullanıcıyı KALICI OLARAK BANLAMAK istediğinize emin misiniz?")) {
      try {
        // Senin backend kodunda delete endpoint'ine ADMIN olarak istek attığında
        // zaten backend otomatik olarak userService.banUser() çalıştırıp adamı banlıyor.
        // O yüzden sadece normal delete isteği atıyoruz, backend geri kalanını (banlama) yapıyor!
        await api.delete(`/comments/${commentId}`);
        
        setComments(prev => prev.filter(c => c.id !== commentId));
        
        const bookRes = await api.get(`/books/details/${id}`);
        setBook(bookRes.data);
        
        alert("Kullanıcı banlandı ve yorumu silindi!");
      } catch (error) {
        console.error("Ban Error:", error);
        alert("Ban işlemi başarısız!");
      }
    }
  };

  const STATUS_LABEL = { WILL_READ: "Okunacaklar", READING: "Şu An Okunuyor", FINISHED: "Bitti", FAVORITE: "Favori" };

  return (
    <div className="detail-container">
      <Navbar />

      <div className="detail-content">
        <div className="detail-header">
          <Cover book={book} />

          <div className="detail-info">
            <span className="detail-category">{book.category || "Book"}</span>
            <h1 className="detail-title">{book.title || "No Title"}</h1>
            <p className="detail-author">by <span>{book.author || "Unknown Author"}</span></p>

            <div className="detail-rating">
              <span style={{ color: "#D4922A", fontSize: "18px", marginRight: "5px" }}>
                 {"★".repeat(Math.round(book.averageRating || 0))}{"☆".repeat(5 - Math.round(book.averageRating || 0))}
              </span>
              <span className="rating-text">
                {book.averageRating > 0 ? `${book.averageRating.toFixed(1)} / 5.0 (${book.totalReviews || 0} İnceleme)` : "Henüz puan verilmedi"}
              </span>
            </div>

            <div style={{ position: "relative", display: "inline-block", marginTop: "20px" }}>
              <button className="action-btn primary" onClick={() => setShowDropdown(!showDropdown)}>
                {readingStatus ? `✓ ${STATUS_LABEL[readingStatus]}` : "＋ Listeye Ekle"} ▾
              </button>

              {showDropdown && (
                <div className="status-dropdown">
                  {Object.keys(STATUS_LABEL).map(key => (
                    <div key={key} className="status-option" onClick={() => handleStatusUpdate(key)}>
                      {STATUS_LABEL[key]}
                    </div>
                  ))}

                  {readingStatus && (
                    <div className="status-option remove" onClick={() => { setReadingStatus(null); setShowDropdown(false); }}>
                      ✕ Listeden Çıkar
                    </div>
                  )}
                </div>
              )}
            </div>

            <div className="divider" style={{ margin: "20px 0" }}></div>
            <h3 className="detail-summary-title">Özet</h3>
            <p className="detail-summary">{book.summary || "Bu kitap için özet bulunmamaktadır."}</p>
          </div>
        </div>

        <div className="interactive-section">
          <h3 className="section-title">Puanın</h3>
          <Stars value={userRating} onChange={!hasCommented ? handleStarChange : null} size={24} />
          {userRating > 0 && <p style={{ color: "#D4922A", marginTop: "8px" }}>Bu kitaba {userRating} yıldız verdin.</p>}
        </div>

        <div className="interactive-section">
          <h3 className="section-title">İncelemeler ({comments.length})</h3>
          
          {comments.length > 0 ? (
            <div className="comments-list">
              {comments.map((c, i) => {
                const normalizedDbUser = c.user ? c.user.replace(/\s+/g, '').toLowerCase() : "";
                const normalizedLocalUser = currentUsername ? currentUsername.replace(/\s+/g, '').toLowerCase() : "";
                
                const isMyComment = (normalizedDbUser === normalizedLocalUser) && normalizedDbUser !== "";
                const isAdmin = userRole === 'ADMIN';

                return (
                  <div key={c.id || i} className="comment-item">
                    <div className="comment-header" style={{ display: 'flex', alignItems: 'center', width: '100%' }}>
                      <div className="comment-avatar" style={{ background: '#333', padding: '5px 10px', borderRadius: '50%', marginRight: '10px' }}>
                        {/* 🔥 ROL KONTROLÜ İLE A VEYA U YAZDIRMA */}
                        {isMyComment && isAdmin ? 'A' : (c.user ? c.user[0].toUpperCase() : "U")}
                      </div>
                      <span className="comment-username"><strong>{c.user}</strong></span>
                      
                      <div style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: '15px' }}>
                        <span style={{ fontSize: '12px', color: '#888' }}>
                          <span style={{ color: "#D4922A", marginRight: "10px", fontSize: "14px" }}>
                            {"★".repeat(c.starCount || 0)}{"☆".repeat(5 - (c.starCount || 0))}
                          </span>
                          {c.time}
                        </span>

                        <div style={{ display: 'flex', gap: '10px', fontSize: '16px' }}>
                          {/* 1. EĞER KULLANICININ KENDİ YORUMUYSA */}
                          {isMyComment && (
                            <>
                              <button 
                                style={{ background: '#D4922A', color: 'white', border: 'none', padding: '4px 10px', borderRadius: '4px', cursor: 'pointer', fontSize: '12px', fontWeight: 'bold' }} 
                                onClick={() => { setEditingCommentId(c.id); setEditedText(c.text); setEditedRating(c.starCount); }}
                              >
                                Düzenle
                              </button>
                              <button 
                                style={{ background: '#ff4d4d', color: 'white', border: 'none', padding: '4px 12px', borderRadius: '4px', cursor: 'pointer', fontSize: '14px', fontWeight: 'bold' }} 
                                onClick={() => handleDeleteComment(c.id)}
                              >
                                -
                              </button>
                            </>
                          )}

                          {/* 2. EĞER KULLANICI ADMIN İSE (Başkalarının yorumlarında Banla butonu çıkar) */}
                          {!isMyComment && isAdmin && (
                             <button 
                               style={{ background: 'darkred', color: 'white', border: 'none', padding: '4px 10px', borderRadius: '4px', cursor: 'pointer', fontSize: '12px', fontWeight: 'bold' }} 
                               onClick={() => handleAdminDeleteAndBan(c.id)}
                             >
                               Sil & Banla 🔨
                             </button>
                          )}
                        </div>

                      </div>
                    </div>

                    {editingCommentId === c.id ? (
                      <div style={{ marginTop: '10px' }}>
                        <div style={{ marginBottom: '10px' }}>
                           <span style={{ color: '#aaa', marginRight: '10px', fontSize: '14px' }}>Yeni Puan:</span>
                           <Stars value={editedRating} onChange={(val) => setEditedRating(val)} size={20} />
                        </div>
                        <textarea
                          value={editedText}
                          onChange={e => setEditedText(e.target.value)}
                          style={{ width: '100%', background: '#111', color: 'white', padding: '10px', borderRadius: '5px', border: '1px solid #D4922A' }}
                          rows={3}
                        />
                        <div style={{ marginTop: '10px', display: 'flex', gap: '10px' }}>
                          <button onClick={() => handleSaveEdit(c.id)} className="action-btn" style={{ background: '#D4922A', color: 'white', padding: '5px 15px', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>Kaydet</button>
                          <button onClick={() => setEditingCommentId(null)} className="action-btn" style={{ background: '#333', color: 'white', padding: '5px 15px', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>İptal</button>
                        </div>
                      </div>
                    ) : (
                      <p className="comment-text" style={{ marginTop: '10px', lineHeight: '1.5' }}>{c.text}</p>
                    )}
                  </div>
                );
              })}
            </div>
          ) : (
            <p style={{ color: '#6b6355', fontStyle: 'italic' }}>Henüz yorum yapılmamış. İlk yorumu sen yap!</p>
          )}

          {hasCommented ? (
            <div className="comment-box" style={{ marginTop: '30px', padding: '20px', background: '#1a1915', borderRadius: '8px', textAlign: 'center', border: '1px solid #333' }}>
              <p style={{ color: '#D4922A', fontWeight: 'bold', fontSize: '1.1rem' }}>✓ Bu kitaba inceleme yazdın.</p>
              <p style={{ color: '#888', fontSize: '0.9rem', marginTop: '8px' }}>Yorumunu ve puanını kendi mesajındaki Düzenle butonundan güncelleyebilirsin.</p>
            </div>
          ) : (
            <div className="comment-box" style={{ marginTop: '30px' }}>
              <p className="comment-label">BİR İNCELEME YAZ</p>
              <textarea
                value={newComment}
                onChange={e => setNewComment(e.target.value)}
                placeholder="Bu kitap hakkında ne düşünüyorsun?"
                style={{ width: '100%', background: '#1a1915', color: 'white', padding: '10px', borderRadius: '5px' }}
                rows={3}
              />
              <button className="action-btn" onClick={handlePostComment} style={{ marginTop: '10px', padding: '10px 20px', background: '#D4922A', color: 'white', border: 'none', cursor: 'pointer', borderRadius: '5px' }}>
                Gönder
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}