import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App'; // Mengimpor App dari App.tsx
import './index.css';
import { GoogleOAuthProvider } from '@react-oauth/google';
import { Toaster } from 'react-hot-toast';

// Ambil Client ID dari variabel lingkungan
const GOOGLE_CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID || "";

const rootElement = document.getElementById('root');

if (!rootElement) {
  throw new Error("Gagal menemukan elemen root. Pastikan index.html memiliki <div id='root'></div>");
}

ReactDOM.createRoot(rootElement).render(
  <React.StrictMode>
    <GoogleOAuthProvider clientId={GOOGLE_CLIENT_ID}>
      {/* Toaster diletakkan di level atas agar bisa muncul di semua halaman */}
      <Toaster
        position="top-center"
        reverseOrder={false}
        toastOptions={{
          duration: 4000,
          style: {
            background: '#333',
            color: '#fff',
          },
        }}
      />
      <App />
    </GoogleOAuthProvider>
  </React.StrictMode>
);