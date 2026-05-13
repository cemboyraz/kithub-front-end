import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../api/axios'; // Axios instance'ımızı import ettik
import './Register.css';

export default function Register() {
  const navigate = useNavigate();
  
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: ''
  });

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  // İŞTE EKSİK OLAN 2. PARÇA: Gerçek API İsteği (Başına async ekledik)
  const handleSubmit = async (e) => {
    e.preventDefault(); 
    
    if (formData.password !== formData.confirmPassword) {
      alert("Şifreler eşleşmiyor kanka, bi kontrol et!");
      return;
    }
    
    try {
      // Backend'in beklediği formata (DTO'ya) göre paketi hazırlıyoruz
      const payload = {
        username: formData.name, // Backend'de ismi username olduğu için eşledik
        email: formData.email,
        password: formData.password
      };

      console.log("Backend'e giden veri:", payload);

      // Axios ile POST isteğini ateşliyoruz!
      const response = await api.post('/auth/register', payload);

      // Eğer buraya geçerse 200 OK almışız demektir!
      console.log("Sunucudan gelen cevap:", response.data);
      alert("Kayıt Başarılı! 🎉");
      
      // Başarılı olunca adamı login sayfasına yolluyoruz
      navigate('/login'); 

    } catch (error) {
      console.error("Kayıt sırasında hata oluştu:", error);
      if (error.response) {
        alert("Hata: " + (error.response.data.message || error.response.data || "Bilinmeyen sunucu hatası"));
      } else {
        alert("Sunucuya ulaşılamıyor. Spring Boot açık mı kanka?");
      }
    }
  };

  return (
    <div className="register-container">
      <div className="register-wrapper">
        
        <div className="brand-header">
          <h1 className="brand-title">KitHub</h1>
          <p className="brand-subtitle">Your personal AI-powered reading companion</p>
        </div>

        <div className="register-card">
          <h2 className="card-title">Create account</h2>
          
          <form onSubmit={handleSubmit}>
            <div className="input-group">
              <label>FULL NAME</label>
              <input 
                type="text" 
                name="name"
                className="register-input" 
                placeholder="Enter your full name" 
                value={formData.name}
                onChange={handleChange}
                required
              />
            </div>

            <div className="input-group">
              <label>EMAIL</label>
              <input 
                type="email" 
                name="email"
                className="register-input" 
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
                className="register-input" 
                placeholder="Create a password" 
                value={formData.password}
                onChange={handleChange}
                required
                minLength="6"
              />
            </div>

            <div className="input-group">
              <label>CONFIRM PASSWORD</label>
              <input 
                type="password" 
                name="confirmPassword"
                className="register-input" 
                placeholder="Re-enter your password" 
                value={formData.confirmPassword}
                onChange={handleChange}
                required
              />
            </div>

            <button type="submit" className="register-btn">
              Create Account
            </button>
          </form>

          <p className="switch-mode">
            Already have an account?{' '}
            <span className="switch-link" onClick={() => navigate('/login')}>
              Sign in
            </span>
          </p>
          
        </div>
      </div>
    </div>
  );
}