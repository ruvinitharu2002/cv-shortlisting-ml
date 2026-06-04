import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import './index.css';
import Navbar from './components/Navbar';
import Home from './pages/Home';
import Upload from './pages/Upload';
import Results from './pages/Results';
import BatchResults from './pages/BatchResults';
import ModelInfo from './pages/ModelInfo';

export default function App() {
  return (
    <Router>
      <Toaster
        position="top-right"
        toastOptions={{
          style: {
            fontFamily: "'DM Sans', sans-serif",
            fontSize: '14px',
            background: '#0D1B2A',
            color: '#FAF7F2',
            border: '1px solid #C9A84C',
          },
        }}
      />
      <Navbar />
      <Routes>
        <Route path="/"           element={<Home />} />
        <Route path="/upload"     element={<Upload />} />
        <Route path="/results"    element={<Results />} />
        <Route path="/batch"      element={<BatchResults />} />
        <Route path="/model-info" element={<ModelInfo />} />
      </Routes>
    </Router>
  );
}
