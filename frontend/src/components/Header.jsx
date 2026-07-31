import React, { useState } from 'react';
import './Header.css';

const Header = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const toggleMenu = () => {
    setIsMenuOpen(!isMenuOpen);
  };

  const closeMenu = () => {
    setIsMenuOpen(false);
  };

  return (
    <header className="header-navbar">
      <div className="header-logo">
        <a href="#about">Burhan Design</a>
      </div>

      {/* MOBILE HAMBURGER BUTTON (3 LINES) */}
      <button className="hamburger-btn" onClick={toggleMenu} aria-label="Toggle Menu">
        <div className={`bar ${isMenuOpen ? 'open' : ''}`}></div>
        <div className={`bar ${isMenuOpen ? 'open' : ''}`}></div>
        <div className={`bar ${isMenuOpen ? 'open' : ''}`}></div>
      </button>

      {/* NAVIGATION LINKS */}
      <div className={`nav-links ${isMenuOpen ? 'active' : ''}`}>
        <a href="#about" onClick={closeMenu} className="nav-item">About</a>
        <a href="#work" onClick={closeMenu} className="nav-item">Work</a>
        <a href="#contact" onClick={closeMenu} className="hire-me-btn">Hire Me</a>
      </div>
    </header>
  );
};

export default Header;