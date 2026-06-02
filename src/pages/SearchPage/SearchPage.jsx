import React, { useEffect, useState } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import api from '../../api/axios';
import Navbar from '../Navbar/Navbar';

export default function SearchPage() {

  const [params] = useSearchParams();
  const navigate = useNavigate();

  const query = params.get("query");

  const [books, setBooks] = useState([]);

  useEffect(() => {

    if (!query) return;

    api.get(`/books/search?query=${query}`)
      .then(res => {
        setBooks(res.data.items || []);
      })
      .catch(err => {
        console.error(err);
      });

  }, [query]);

  return (
    <div className="home-container">

      <Navbar />

      <div className="section-container">

        <h1 className="section-title">
          Search Results: {query}
        </h1>

        <div className="books-grid">

          {books.map(book => {

            const info = book.volumeInfo;

            return (
              <div
                key={book.id}
                className="book-card"
                onClick={() =>
                  navigate(`/book/${book.id}`, {
                    state: {
                      id: book.id,
                      title: info?.title,
                      author: info?.authors?.join(", "),
                      summary: info?.description,
                      imageUrl: info?.imageLinks?.thumbnail,
                      category: info?.categories?.[0]
                    }
                  })
                }
              >

                <div className="cover">
                  <img
                    src={info?.imageLinks?.thumbnail}
                    alt={info?.title}
                  />
                </div>

                <p className="book-title">
                  {info?.title}
                </p>

                <p className="book-author">
                  {info?.authors?.join(", ")}
                </p>

                <p className="book-category">
  {info?.categories?.[0] || "Book"}
</p>

              </div>
            );
          })}

        </div>
      </div>
    </div>
  );
}