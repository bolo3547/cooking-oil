import React from 'react';
import NavBar from './NavBar';

const Layout = ({ children }) => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex">
      <NavBar />
      <main className="flex-1 transition-all duration-300 ease-in-out sidebar-adjusted py-6 px-4 sm:px-6 lg:px-8 overflow-auto">
        {children}
      </main>
    </div>
  );
};

export default Layout;