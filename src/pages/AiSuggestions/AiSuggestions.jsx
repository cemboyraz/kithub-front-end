import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Navbar from '../Navbar/Navbar';
import api from '../../api/axios';
import './AiSuggestions.css';

export default function AiSuggestions() {
  const navigate = useNavigate();
  
  const [loading, setLoading] = useState(false);
  const [recommendation, setRecommendation] = useState(null);
  const [errorMsg, setErrorMsg] = useState("");

  const handleGenerate = async () => {
    setLoading(true);
    setErrorMsg("");
    setRecommendation(null);

    try {
      // Backend'deki POST /api/ai/recommend endpoint'ini tetikliyoruz
      const response = await api.post('/ai/recommend');
      setRecommendation(response.data);
    } catch (error) {
      console.error("AI Error:", error);
      // Backend'den gelen özel hataları (Örn: "Günlük limite ulaştınız", "En az 1 kitap bitirmelisiniz") ekrana basıyoruz
      setErrorMsg(error.response?.data?.message || error.response?.data || "Yapay zeka ile iletişim kurulurken bir hata oluştu.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="ai-page">
      <Navbar />

      <main className="ai-container">
        <section className="ai-hero">
          <span className="ai-eyebrow">KITHUB AI (OLLAMA + GEMINI)</span>
          <h1>Sıradaki Mükemmel Kitabını Bul</h1>
          <p>
            Yapay zeka asistanımız, kütüphanende "Bitti" olarak işaretlediğin kitapları 
            analiz ederek okuma zevkini haritalandırır ve sana en uygun kitabı önerir.
          </p>
        </section>

        <section className="ai-panel" style={{ textAlign: 'center' }}>
          <p style={{ color: '#9a8f7f', marginBottom: '20px' }}>
            Not: Analiz işlemi lokal LLM ve bulut modellerini kullandığı için 10-15 saniye sürebilir. Günde 1 kez öneri alabilirsin.
          </p>
          <button 
            className="generate-btn" 
            onClick={handleGenerate} 
            disabled={loading}
            style={{ 
              opacity: loading ? 0.7 : 1, 
              cursor: loading ? 'not-allowed' : 'pointer',
              padding: '15px 30px',
              fontSize: '18px',
              background: '#D4922A',
              color: '#0e0d0b',
              border: 'none',
              borderRadius: '8px',
              fontWeight: 'bold',
              transition: 'all 0.3s'
            }}
          >
            {loading ? "✨ Yapay Zeka Düşünüyor..." : "✨ Bana Bir Kitap Öner"}
          </button>

          {errorMsg && (
            <div style={{ marginTop: '20px', padding: '15px', background: 'rgba(255, 77, 77, 0.1)', border: '1px solid #ff4d4d', color: '#ff4d4d', borderRadius: '8px' }}>
              ⚠️ {errorMsg}
            </div>
          )}
        </section>

        {loading && (
          <div style={{ textAlign: 'center', marginTop: '40px', color: '#D4922A' }}>
            <div className="spinner" style={{ fontSize: '40px', marginBottom: '15px' }}>🧠</div>
            <p>Ollama okuma geçmişini özetliyor ve Gemini senin için kütüphaneyi tarıyor...</p>
          </div>
        )}

        {recommendation && !loading && (
          <section className="ai-results">
            <h2>Senin İçin Seçilen Kitap</h2>

            <div className="ai-card" style={{ display: 'flex', gap: '30px', background: '#1a1915', padding: '30px', borderRadius: '12px', border: '1px solid #2e2a24', marginTop: '20px' }}>
              
              <div className="ai-cover" style={{ flexShrink: 0 }}>
                {recommendation.book.imageUrl ? (
                  <img 
                    src={recommendation.book.imageUrl.replace("http://", "https://")} 
                    alt={recommendation.book.title} 
                    style={{ width: '150px', borderRadius: '8px', boxShadow: '0 4px 15px rgba(0,0,0,0.5)' }}
                    onError={(e) => { e.target.onerror = null; e.target.src = "https://via.placeholder.com/150x220?text=Kapak+Yok"; }}
                  />
                ) : (
                  <div style={{ width: '150px', height: '220px', background: '#333', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#888' }}>
                    Kapak Yok
                  </div>
                )}
              </div>

              <div className="ai-info" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '15px', marginBottom: '10px' }}>
                  <span className="ai-card-tag" style={{ background: '#D4922A', color: '#000', padding: '4px 10px', borderRadius: '12px', fontSize: '12px', fontWeight: 'bold' }}>
                    % {recommendation.matchScore} Eşleşme
                  </span>
                  <span style={{ color: '#888', fontSize: '14px' }}>
                    Kategori: {recommendation.book.category || "Genel"}
                  </span>
                </div>
                
                <h3 style={{ fontSize: '28px', color: '#e8e0d0', margin: '0 0 10px 0' }}>{recommendation.book.title}</h3>
                <p className="ai-author" style={{ color: '#9a8f7f', fontSize: '16px', margin: '0 0 20px 0' }}>Yazar: {recommendation.book.author}</p>
                
                <div style={{ background: '#0e0d0b', padding: '15px', borderRadius: '8px', borderLeft: '4px solid #D4922A', marginBottom: '20px' }}>
                  <p style={{ margin: 0, color: '#e8e0d0', fontStyle: 'italic', lineHeight: '1.6' }}>
                    "{recommendation.aiReasoning}"
                  </p>
                </div>

                <button 
                  className="action-btn primary" 
                  onClick={() => navigate(`/book/${recommendation.book.id}`)}
                  style={{ alignSelf: 'flex-start', padding: '10px 20px', background: '#D4922A', color: '#0e0d0b', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold' }}
                >
                  Kitabı İncele & Listene Ekle
                </button>
              </div>

            </div>
          </section>
        )}
      </main>
    </div>
  );
}