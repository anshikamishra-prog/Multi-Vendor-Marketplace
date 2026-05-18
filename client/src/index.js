import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import App from './App';
import './styles/global.css';

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(
  <React.StrictMode>
    <BrowserRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
      <App />
      <Toaster
        position="top-right"
        toastOptions={{
          duration: 3000,
          style: {
            fontFamily: 'var(--font-display)',
            fontWeight: 600,
            fontSize: 13,
            borderRadius: 'var(--radius-sm)',
          },
          success: { iconTheme: { primary: 'var(--success)', secondary: 'white' } },
          error:   { iconTheme: { primary: 'var(--error)',   secondary: 'white' } },
        }}
      />
    </BrowserRouter>
  </React.StrictMode>
);
