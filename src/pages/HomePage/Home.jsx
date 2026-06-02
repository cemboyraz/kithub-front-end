import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../api/axios';
import Navbar from '../Navbar/Navbar';
import './Home.css';

const PAGE_SIZE = 12;

const allowedCategories = [
  "Fiction",
  "Fantasy",
  "Romance",
  "Science",
  "Technology",
  "History",
  "Business",
  "Psychology",
  "Biography",
  "Education",
  "Drama",
  "Poetry",
  "Adventure",
  "Young Adult"
];

const Cover = ({ book, size = "md" }) => {

  const sizes = {
    sm: [70, 105],
    md: [110, 165],
    lg: [150, 225]
  };

  const [w, h] = sizes[size];

  const title = book?.title || "No Title";

  const image =
    book?.imageUrl?.replace("http://", "https://");

  return (
    <div
      className="cover"
      style={{ width: w, height: h }}
    >
      {image ? (
        <img src={image} alt={title} />
      ) : (
        <span>{title}</span>
      )}
    </div>
  );
};

export default function Home() {

  const navigate = useNavigate();

  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);

  const [page, setPage] = useState(0);

  const [pageInput, setPageInput] = useState("");

  const [selectedCategory, setSelectedCategory] =
    useState("All");

  useEffect(() => {

    api.get("/books/home")
      .then(res => {
        setBooks(res.data || []);
      })
      .catch(err => {
        console.error("Kitaplar yüklenemedi:", err);
      })
      .finally(() => {
        setLoading(false);
      });

  }, []);

  const featured = books[0];

  const categories = [
    "All",
    ...Array.from(
      new Set(
        books
          .map(book => book.category)
          .filter(category =>
            category &&
            allowedCategories.includes(category)
          )
      )
    )
  ];

  const filteredBooks =
    selectedCategory === "All"
      ? books.slice(1)
      : books
          .slice(1)
          .filter(
            book => book.category === selectedCategory
          );

  const totalPages =
    Math.ceil(filteredBooks.length / PAGE_SIZE);

  const start = page * PAGE_SIZE;

  const currentBooks =
    filteredBooks.slice(start, start + PAGE_SIZE);

  const scrollTop = () => {

    window.scrollTo({
      top: 0,
      behavior: "smooth"
    });

  };

  const handleCategoryChange = (category) => {

    setSelectedCategory(category);

    setPage(0);

    setPageInput("");

    scrollTop();
  };

  const goPrev = () => {

    if (page > 0) {

      setPage(page - 1);

      scrollTop();
    }
  };

  const goNext = () => {

    if (page < totalPages - 1) {

      setPage(page + 1);

      scrollTop();
    }
  };

  const goToPage = (e) => {

    e.preventDefault();

    const targetPage = Number(pageInput);

    if (
      !targetPage ||
      targetPage < 1 ||
      targetPage > totalPages
    ) {
      setPageInput("");
      return;
    }

    setPage(targetPage - 1);

    setPageInput("");

    scrollTop();
  };

  return (
    <div className="home-container">

      <Navbar />

      {loading ? (

        <div className="state-message">
          Yükleniyor...
        </div>

      ) : !featured ? (

        <div className="state-message">
          Kitap bulunamadı.
        </div>

      ) : (

        <>

          <section className="hero-section">

            <Cover
              book={featured}
              size="lg"
            />

            <div className="hero-content">

              <span className="hero-tag">
                FEATURED BOOK
              </span>

              <h1 className="hero-title">
                {featured.title}
              </h1>

              <p className="hero-author">
                {featured.author || "Unknown Author"}
              </p>

              <p className="hero-desc">
                {featured.summary
                  ? featured.summary.slice(0, 260) + "..."
                  : "No description available."}
              </p>

              <div className="hero-buttons">

                <button
                  className="btn-primary"
                  onClick={() =>
                    navigate(
                      `/book/${featured.id}`,
                      {
                        state: featured
                      }
                    )
                  }
                >
                  View Details
                </button>

                <button className="btn-ghost">
                  ❤️ Favorite
                </button>

              </div>
            </div>
          </section>

          <section className="section-container">

            <div className="section-header">
              <h3 className="section-title">
                Trending Now
              </h3>
            </div>

            <div className="category-filter">

              {categories.map(category => (

                <button
                  key={category}
                  className={`category-chip ${
                    selectedCategory === category
                      ? "active"
                      : ""
                  }`}
                  onClick={() =>
                    handleCategoryChange(category)
                  }
                >
                  {category}
                </button>

              ))}

            </div>

            {currentBooks.length === 0 ? (

              <div className="state-message">
                Bu kategoride kitap bulunamadı.
              </div>

            ) : (

              <div className="books-grid">

                {currentBooks.map(book => (

                  <div
                    key={book.id}
                    className="book-card"
                    onClick={() =>
                      navigate(
                        `/book/${book.id}`,
                        {
                          state: book
                        }
                      )
                    }
                  >

                    <Cover
                      book={book}
                      size="md"
                    />

                    <div className="book-info">

                      <p className="book-title">
                        {book.title}
                      </p>

                      <p className="book-author">
                        {book.author || "Unknown Author"}
                      </p>

                      <p className="book-category">
                        {book.category || "Book"}
                      </p>

                    </div>
                  </div>

                ))}

              </div>

            )}

            <form
              className="pagination-bottom"
              onSubmit={goToPage}
            >

              <button
                type="button"
                onClick={goPrev}
                disabled={page === 0}
              >
                Prev
              </button>

              <span>
                Page {page + 1} of {totalPages || 1}
              </span>

              <input
                className="page-input"
                type="number"
                min="1"
                max={totalPages || 1}
                placeholder="Go"
                value={pageInput}
                onChange={(e) =>
                  setPageInput(e.target.value)
                }
              />

              <button type="submit">
                Go
              </button>

              <button
                type="button"
                onClick={goNext}
                disabled={page >= totalPages - 1}
              >
                Next
              </button>

            </form>

          </section>

        </>
      )}
    </div>
  );
}