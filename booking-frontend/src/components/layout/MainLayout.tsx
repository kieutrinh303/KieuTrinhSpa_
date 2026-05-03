// src/components/layout/MainLayout.tsx
import React from 'react';
import { Outlet } from 'react-router-dom';
import Navbar from './Navbar';
import Footer from './Footer';

const MainLayout: React.FC = () => {
  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      {/* Tăng padding-top lên 32 (128px) để chắc chắn không bị che */}
      <main className="flex-grow pt-32 md:pt-36">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
};

export default MainLayout;