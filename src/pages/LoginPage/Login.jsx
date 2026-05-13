import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../api/axios';
import './Login.css';

export default function LoginPage() {
  const navigate = useNavigate();
  
  const [formData, setFormData] = useState({
    email: '',
    password: ''
  });

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault(); 
    
    try {
      const payload = {
        email: formData.email,
        password: formData.password
      };

      console.log("Giriş denemesi yapılıyor...");

      const response = await api.post('/auth/login', payload);

      // Backend'den gelen veriyi alıyoruz
      const token = response.data;
      
      if (token) {
        // 1. Önce token'ı yerleştir
        localStorage.setItem('token', token);
        console.log("Token kaydedildi.");

        // 2. Ufak bir gecikme vererek localStorage'ın yerleştiğinden emin oluyoruz
        // Bu, Home sayfasındaki useEffect'in boş token görmesini engeller.
        setTimeout(() => {
          console.log("Ana sayfaya uçuyoruz...");
          navigate('/', { replace: true });
        }, 100);
      }

    } catch (error) {
      console.error("Giriş hatası:", error);
      alert("Giriş başarısız! E-posta veya şifre yanlış olabilir.");
    }
  };

  return (
    <div className="login-container">
      <div className="login-wrapper">
        <div className="brand-header">
          <h1 className="brand-title">KitHub</h1>
          <p className="brand-subtitle">Your personal AI-powered reading companion</p>
        </div>

        <div className="login-card">
          <h2 className="card-title">Welcome back</h2>
          
          <form onSubmit={handleSubmit}>
            <div className="input-group">
              <label>EMAIL</label>
              <input 
                type="email" 
                name="email"
                className="login-input" 
                placeholder="Enter your email" 
                value={formData.email}
                onChange={handleChange}
                required
              />
            </div>

            <div className="input-group">
              <label>PASSWORD</label>
              <input 
                type="password" 
                name="password"
                className="login-input" 
                placeholder="Enter your password" 
                value={formData.password}
                onChange={handleChange}
                required
              />
            </div>

            <button type="submit" className="login-btn">
              Sign In
            </button>
          </form>

          <p className="switch-mode">
            Don't have an account?{' '}
            <span className="switch-link" onClick={() => navigate('/register')}>
              Sign up
            </span>
          </p>
        </div>
      </div>
    </div>
  );
}