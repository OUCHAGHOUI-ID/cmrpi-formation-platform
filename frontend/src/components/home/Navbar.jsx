import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import './Navbar.css';

export default function Navbar() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <nav className="navbar">
      <div className="navbar-container">
        <div className="navbar-logo">
          <span className="logo-mark">CM</span>
          <span className="logo-copy"><strong>CMRPI</strong><small>Centre Marocain de Recherche</small></span>
        </div>

        <button 
          className="mobile-menu-btn"
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
        >
          {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
        </button>

        <ul className={`navbar-menu ${mobileMenuOpen ? 'active' : ''}`}>
          <li><a className="active" href="#accueil">Accueil</a></li>
          <li><a href="#about">À propos</a></li>
          <li><a href="#formations">Formations</a></li>
          <li><a href="#categories">Catégories</a></li>
          <li><a href="#contact">Contact</a></li>
        </ul>

        <div className="navbar-buttons">
          <Link to="/login" className="btn-login">Connexion</Link>
          <Link to="/register" className="btn-signup">S'inscrire</Link>
        </div>
      </div>
    </nav>
  );
}
