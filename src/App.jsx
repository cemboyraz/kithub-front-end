import { useState, useEffect } from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

import Register from "./pages/RegisterPage/Register";
import Login from "./pages/LoginPage/Login";
import Home from "./pages/HomePage/Home";
import Profile from "./pages/Profile/Profile";
import BookDetailPage from "./pages/BookDetailPage/BookDetailPage";
import SearchPage from "./pages/SearchPage/SearchPage";
import MyList from "./pages/MyListPage/MyList";
import AiSuggestions from "./pages/AiSuggestions/AiSuggestions";

export default function App() {

  const [isAuthenticated, setIsAuthenticated] = useState(!!localStorage.getItem('token'));

  useEffect(() => {
    // Re-check on storage changes (e.g. another tab logs out)
    const handleStorageChange = () => {
      setIsAuthenticated(!!localStorage.getItem('token'));
    };

    // Custom event fired by Login/Logout actions in the same tab
    const handleAuthChange = () => {
      setIsAuthenticated(!!localStorage.getItem('token'));
    };

    window.addEventListener("authChange", handleAuthChange);
    window.addEventListener("storage", handleStorageChange);

    return () => {
      window.removeEventListener("authChange", handleAuthChange);
      window.removeEventListener("storage", handleStorageChange);
    };
  }, []);

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/register" element={<Register />} />
        <Route
          path="/login"
          element={
            isAuthenticated
              ? <Navigate to="/" replace />
              : <Login />
          }
        />

        <Route path="/" element={isAuthenticated ? <Home /> : <Navigate to="/login" replace />} />
        <Route path="/book/:id" element={isAuthenticated ? <BookDetailPage /> : <Navigate to="/login" replace />} />
        <Route path="/profile" element={isAuthenticated ? <Profile /> : <Navigate to="/login" replace />} />
        <Route path="/my-list" element={isAuthenticated ? <MyList /> : <Navigate to="/login" replace />} />
        <Route path="/ai-suggestions" element={isAuthenticated ? <AiSuggestions /> : <Navigate to="/login" replace />} />
        <Route path="/search" element={isAuthenticated ? <SearchPage /> : <Navigate to="/login" replace />} />

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
