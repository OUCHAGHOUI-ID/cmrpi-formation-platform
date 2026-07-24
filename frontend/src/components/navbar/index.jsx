import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import '../home/Navbar.css';

export default function Navbar() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const updateMenuState = () => setMobileMenuOpen(window.innerWidth > 800);
    updateMenuState();
    window.addEventListener('resize', updateMenuState);
    return () => window.removeEventListener('resize', updateMenuState);
  }, []);

  return (
    <nav className="navbar">
      <div className="navbar-container">
        <div className="navbar-logo">
          <span className="logo-mark">CM</span>
          <span className="logo-copy">
            <strong>CMRPI</strong>
            <small>Centre Marocain de Recherche</small>
          </span>
        </div>

        <ul className={`navbar-menu ${mobileMenuOpen ? 'active' : ''}`}>
          <li><a className="active" href="#accueil">Accueil</a></li>
          <li><a href="#about">À propos</a></li>
          <li><a href="#formations">Formations</a></li>
          <li><a href="#categories">Catégories</a></li>
          <li><a href="#contact">Contact</a></li>
        </ul>

        <button
          className="mobile-menu-btn"
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          aria-label="Basculer le menu"
        >
          {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
        </button>

        <div className="navbar-buttons">
          <Link to="/login" className="btn-login">Connexion</Link>
          <Link to="/register" className="btn-signup">S'inscrire</Link>
        </div>
      </div>
    </nav>
  );
}
