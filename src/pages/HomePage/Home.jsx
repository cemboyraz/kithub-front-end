import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../api/axios'; // Axios'u import ettik
import Navbar from '../Navbar/Navbar'; // Navbar'ı import ettik
import './Home.css';

// --- COVER BİLEŞENİ ---
const Cover = ({ book, size = "md" }) => {
  const sizes = { sm: [64, 96], md: [90, 135], lg: [140, 210] };
  const [w, h] = sizes[size];
  const title = book?.volumeInfo?.title || "No Title";
  const image = book?.volumeInfo?.imageLinks?.thumbnail;

  return (
    <div style={{ width: w, height: h, borderRadius: 6, background: "#111", border: "1px solid #333", display: "flex", alignItems: "center", justifyContent: "center", overflow: "hidden" }}>
      {image ? (
        <img src={image} alt={title} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
      ) : (
        <span style={{ fontSize: 10, color: "#aaa", padding: 4 }}>{title}</span>
      )}
    </div>
  );
};

export default function Home() {
  const navigate = useNavigate();
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);

  // AUTH CHECK
  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) navigate('/login');
  }, [navigate]);

  // FETCH REAL BOOKS (Axios ile güncellendi)
  useEffect(() => {
    // Port 9090 olarak güncellendi ve api instance kullanıldı
    api.get("/books/popular")
      .then(res => {
        setBooks(res.data.items || []);
        setLoading(false);
      })
      .catch((err) => {
        console.error("Kitaplar yüklenemedi:", err);
        setLoading(false);
      });
  }, []);

  const featured = books[0];
  const trending = books.slice(1, 10);

  return (
    <div className="home-container">
      {/* 1. NAVBAR HER ZAMAN BURADA OLMALI */}
      <Navbar />

      {/* 2. İÇERİK KONTROLÜ NAVBAR'IN ALTINDA OLMALI */}
      {loading ? (
        <div style={{ padding: "40px", textAlign: "center" }}>Yükleniyor...</div>
      ) : !featured ? (
        <div style={{ padding: "40px", textAlign: "center" }}>
          Henüz popüler kitap bulunamadı. Backend'i kontrol et kanka!
        </div>
      ) : (
        <>
          {/* HERO SECTION */}
          <div className="hero-section" style={{ background: "#0e0d0b" }}>
            <Cover book={featured} size="lg" />
            <div>
              <span className="hero-tag">FEATURED BOOK</span>
              <h1 className="hero-title">{featured.volumeInfo?.title}</h1>
              <p className="hero-author">{featured.volumeInfo?.authors?.join(", ")}</p>
              <p className="hero-desc">{featured.volumeInfo?.description?.slice(0, 250)}...</p>
              <div className="hero-buttons">
                <button 
                  className="btn-primary" 
                  onClick={() => navigate(`/book/${featured.id}`, { state: featured })}
                >
                  View Details
                </button>
                <button className="btn-ghost">❤️ Favorite</button>
              </div>
            </div>
          </div>

          {/* TRENDING SECTION */}
          <div className="section-container">
            <h3 className="section-title">Trending Now</h3>
            <div className="books-row">
              {trending.map(book => (
                <div 
                  key={book.id} 
                  className="book-card" 
                  onClick={() => navigate(`/book/${book.id}`, { state: book })}
                >
                  <Cover book={book} size="md" />
                  <p className="book-title">{book.volumeInfo?.title}</p>
                  <p className="book-author">{book.volumeInfo?.authors?.join(", ")}</p>
                </div>
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  );
}