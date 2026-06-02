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

      // Backend'e gidiyoruz
      const response = await api.post('/auth/login', payload);

      // Backend sadece düz token string'i dönüyor
      const token = typeof response.data === 'string' ? response.data : response.data?.token;
      
      if (token) {
        localStorage.setItem('token', token);

        // 🔥 DEMO TAKTİĞİ 1: E-postanın başını kullanıcı adı yap (Örn: cem@gmail.com -> cem)
        const extractedUsername = formData.email.split('@')[0];
        localStorage.setItem('username', extractedUsername);

        // 🔥 DEMO TAKTİĞİ 2: E-postada 'admin' geçiyorsa rolü ADMIN yap
        const role = formData.email.toLowerCase().includes('admin') ? 'ADMIN' : 'USER';
        localStorage.setItem('role', role);

        window.dispatchEvent(new Event("authChange"));
        navigate('/', { replace: true });
      } else {
        alert("Giriş başarısız: Token alınamadı.");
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