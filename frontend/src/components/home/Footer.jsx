import React from 'react';
import { Mail, Phone, MapPin, Share2, Send, Heart } from 'lucide-react';
import './Footer.css';

export default function Footer() {
  return (
    <footer className="footer">
      <div className="footer-content">
        <div className="footer-section">
          <h4>CMRPI</h4>
          <p>Centre Marocain de Recherche Polydisciplinaire et d'Innovation</p>
          <p>Transforming careers through excellence in education.</p>
          <div className="social-links">
            <a href="#facebook" className="social-icon"><Share2 size={20} /></a>
            <a href="#linkedin" className="social-icon"><Send size={20} /></a>
            <a href="#youtube" className="social-icon"><Heart size={20} /></a>
          </div>
        </div>

        <div className="footer-section">
          <h5>Navigation</h5>
          <ul>
            <li><a href="#home">Accueil</a></li>
            <li><a href="#about">À propos</a></li>
            <li><a href="#formations">Formations</a></li>
            <li><a href="#contact">Contact</a></li>
          </ul>
        </div>

        <div className="footer-section">
          <h5>Formations</h5>
          <ul>
            <li><a href="#web">Développement Web</a></li>
            <li><a href="#ai">Intelligence Artificielle</a></li>
            <li><a href="#marketing">Marketing Digital</a></li>
            <li><a href="#management">Management</a></li>
            <li><a href="#security">Cybersécurité</a></li>
          </ul>
        </div>

        <div className="footer-section">
          <h5>Contact</h5>
          <div className="contact-item">
            <MapPin size={18} />
            <span>Casablanca, Maroc</span>
          </div>
          <div className="contact-item">
            <Phone size={18} />
            <span>+212 (0) 5 24 48 65 65</span>
          </div>
          <div className="contact-item">
            <Mail size={18} />
            <span>info@cmrpi.ma</span>
          </div>
        </div>
      </div>

      <div className="footer-bottom">
        <p>&copy; 2024 CMRPI. Tous les droits réservés.</p>
        <div className="footer-links">
          <a href="#privacy">Politique de confidentialité</a>
          <span className="separator">|</span>
          <a href="#terms">CGU</a>
        </div>
      </div>
    </footer>
  );
}
