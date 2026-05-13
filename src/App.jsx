import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import Register from "./pages/RegisterPage/Register"; 
import Login from "./pages/LoginPage/Login"; 
import Home from "./pages/HomePage/Home";
import Profile from "./pages/Profile/Profile";
// Navbar'ı burada değil, Home ve Detail sayfalarının içinde kullanacağız 
// ki Login/Register sayfalarında tepede görünmesin.
import BookDetailPage from "./pages/BookDetailPage/BookDetailPage";

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* 1. ANA SAYFA: Artık kök dizin (/) direkt Home'u açacak */}
        <Route path="/" element={<Home />} />

        {/* 2. KAYIT VE GİRİŞ: */}
        <Route path="/register" element={<Register />} />
        <Route path="/login" element={<Login />} />

        {/* 3. DETAY SAYFASI: */}
        <Route path="/book/:id" element={<BookDetailPage />} />
        <Route path="/profile" element={<Profile />} />

        {/* 4. GÜVENLİK (Opsiyonel): 
            Eğer kullanıcı saçma bir URL yazarsa direkt login'e atalım */}
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </BrowserRouter>
  );
}