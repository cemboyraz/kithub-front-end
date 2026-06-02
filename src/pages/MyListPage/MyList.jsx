import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Navbar from '../Navbar/Navbar';
import api from '../../api/axios';
import './MyList.css';

const statusLabels = {
  ALL: "All",
  WILL_READ: "Will Read",
  READING: "Reading",
  FINISHED: "Finished",
  FAVORITE: "Favorites"
};

export default function MyList() {
  const navigate = useNavigate();

  const [selectedStatus, setSelectedStatus] = useState("ALL");
  const [myBooks, setMyBooks] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchMyLibrary = async () => {
    try {
      const response = await api.get('/library/me');
      setMyBooks(response.data || []);
    } catch (error) {
      console.error("Kütüphane kitapları çekilemedi:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMyLibrary();
  }, []);

  const handleRemoveBook = async (e, targetGoogleId) => {
    e.stopPropagation(); 
    
    if (window.confirm("Are you sure you want to remove this book from your list?")) {
      try {
        await api.delete(`/library/me/remove/${targetGoogleId}`);
        
        setMyBooks(prevBooks => prevBooks.filter(item => {
           const currentGoogleId = item.googleBooksId || item.bookId || item.googleId;
           return currentGoogleId !== targetGoogleId;
        }));
        
      } catch (error) {
        console.error("Silme hatası:", error);
        alert("Failed to remove the book.");
      }
    }
  };

  const filteredBooks =
    selectedStatus === "ALL"
      ? myBooks
      : myBooks.filter(item => item.status === selectedStatus);

  return (
    <div className="mylist-page">
      <Navbar />
      <main className="mylist-container">
        <div className="mylist-header">
          <div>
            <span className="mylist-eyebrow">MY LIBRARY</span>
            <h1>My Reading List</h1>
            <p>A curated collection of books you want to read, are currently reading, or have finished.</p>
          </div>
        </div>

        <div className="mylist-tabs">
          {Object.keys(statusLabels).map(status => (
            <button
              key={status}
              className={`mylist-tab ${selectedStatus === status ? "active" : ""}`}
              onClick={() => setSelectedStatus(status)}
            >
              {statusLabels[status]}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="mylist-empty-message">Loading your library...</div>
        ) : (
          <div className="mylist-grid">
            {filteredBooks.length === 0 ? (
              <div className="mylist-empty-message">No books found in this list.</div>
            ) : (
              filteredBooks.map((item, index) => {
                
                const trueBookId = item.googleBooksId || item.bookId || item.googleId; 
                
                const bookTitle = item.title || "Unknown Title";
                const bookAuthor = item.author || "Unknown Author";
                const bookCategory = item.category || "Book";
                
                const rawImageUrl = item.imageUrl;
                const imageUrl = rawImageUrl ? rawImageUrl.replace("http://", "https://") : null;

                return (
                  <div
                    key={trueBookId || index}
                    className="mylist-card"
                    style={{ cursor: "pointer", position: "relative" }} 
                    onClick={() => {
                      if (!trueBookId) {
                         alert("Error: Google ID for this book is missing!");
                         return;
                      }
                      navigate(`/book/${trueBookId}`);
                    }}
                  >
                    <button 
                      className="remove-book-btn"
                      onClick={(e) => handleRemoveBook(e, trueBookId)}
                      style={{
                        position: "absolute", top: "10px", right: "10px",
                        background: "rgba(255, 0, 0, 0.7)", color: "white",
                        border: "none", borderRadius: "50%", width: "25px", height: "25px",
                        cursor: "pointer", zIndex: 10, display: "flex",
                        alignItems: "center", justifyContent: "center", fontWeight: "bold"
                      }}
                      title="Remove from list"
                    >
                      ✕
                    </button>

                    <div className="mylist-cover">
                      {imageUrl ? (
                        <img src={imageUrl} alt={bookTitle} />
                      ) : (
                        <span>{bookTitle}</span>
                      )}
                    </div>
                    <div className="mylist-info">
                      <span className="mylist-category">{bookCategory}</span>
                      <h3>{bookTitle}</h3>
                      <p>{bookAuthor}</p>
                      <span className="mylist-status">
                        {statusLabels[item.status] || "Unknown"}
                      </span>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        )}
      </main>
    </div>
  );
}