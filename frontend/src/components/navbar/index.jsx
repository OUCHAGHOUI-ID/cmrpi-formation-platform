import React, { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import { useParametres } from '../../context/useParametres';
import '../home/Navbar.css';

export default function Navbar() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const location = useLocation();
  const { parametres } = useParametres();

  useEffect(() => {
    const updateMenuState = () => setMobileMenuOpen(window.innerWidth > 800);
    updateMenuState();
    window.addEventListener('resize', updateMenuState);
    return () => window.removeEventListener('resize', updateMenuState);
  }, []);

  const isActive = (path) => {
    if (path === '/') return location.pathname === '/';
    return location.pathname === path || location.pathname.startsWith(path + '/');
  };

  return (
    <nav className="navbar">
      <div className="navbar-container">
        <div className="navbar-logo">
          <span className="logo-mark">CM</span>
          <span className="logo-copy">
            <strong>{parametres.nom_organisation || ''}</strong>
            <small>Centre Marocain de Recherche</small>
          </span>
        </div>

        <ul className={`navbar-menu ${mobileMenuOpen ? 'active' : ''}`}>
          <li>
            <Link to="/" className={isActive('/') ? 'active' : ''}>Accueil</Link>
          </li>
          <li>
            <Link to="/about" className={isActive('/about') ? 'active' : ''}>À propos</Link>
          </li>
          <li>
            <Link to="/formations" className={isActive('/formations') ? 'active' : ''}>Formations</Link>
          </li>
          <li>
            <Link to="/categories" className={isActive('/categories') ? 'active' : ''}>Catégories</Link>
          </li>
          <li>
            <Link to="/contact" className={isActive('/contact') ? 'active' : ''}>Contact</Link>
          </li>
        </ul>


        <div className="navbar-buttons">
          <Link to="/login" className="btn-login">Connexion</Link>
          <Link to="/register" className="btn-signup">S'inscrire</Link>
        </div>
      </div>
    </nav>
  );
}
