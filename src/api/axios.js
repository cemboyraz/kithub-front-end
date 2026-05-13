import axios from 'axios';

// 1. Temel Axios Ayarı (Base Instance)
// Backend'imizin ana adresini veriyoruz ki her defasında uzun uzun yazmayalım.
const api = axios.create({
    baseURL: 'http://localhost:9090/api', // Backend portumuz 9090
    headers: {
        'Content-Type': 'application/json',
    },
});

// 2. Request Interceptor (Gümrükten Çıkış)
// Biz frontend'den backend'e bir istek atmadan hemen önce bu blok araya girer.
api.interceptors.request.use(
    (config) => {
        // Kullanıcı giriş yaptığında token'ı localStorage'a kaydettiğini varsayıyoruz.
        const token = localStorage.getItem('token'); 
        
        // Eğer token varsa, Spring Security'nin beklediği "Bearer " formatıyla Header'a ekle.
        if (token) {
            config.headers['Authorization'] = `Bearer ${token}`;
        }
        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);

// 3. Response Interceptor (Gümrükten Giriş)
// Backend'den bize bir cevap veya hata geldiğinde araya girer.
api.interceptors.response.use(
    (response) => {
        // Her şey yolundaysa datayı direkt geçir.
        return response; 
    },
    (error) => {
        // Eğer backend bize 401 (İzinsiz) veya 403 (Yasak) dönerse, token'ın süresi bitmiş demektir.
        if (error.response && (error.response.status === 401 || error.response.status === 403)) {
            console.error("Token geçersiz veya süresi doldu! Kullanıcıyı dışarı atıyoruz.");
            
            // Token'ı sil ve adamı login sayfasına postala.
            localStorage.removeItem('token');
            // window.location.href = '/login'; // Yorum satırını kendi login rotana göre açarsın
        }
        return Promise.reject(error);
    }
);

export default api;