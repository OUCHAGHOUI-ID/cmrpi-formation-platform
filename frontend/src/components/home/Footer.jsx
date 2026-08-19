import React from 'react';
import { Link } from 'react-router-dom';
import { Mail, Phone, MapPin } from 'lucide-react';
import { FaFacebookF, FaLinkedinIn, FaTwitter, FaYoutube } from 'react-icons/fa';
import { useParametres } from '../../context/useParametres';
import './Footer.css';

export default function Footer() {
  const { parametres } = useParametres();
  const socialLinks = [
    { key: 'facebook', label: 'Facebook', icon: FaFacebookF },
    { key: 'linkedin', label: 'LinkedIn', icon: FaLinkedinIn },
    { key: 'twitter', label: 'Twitter / X', icon: FaTwitter },
    { key: 'youtube', label: 'YouTube', icon: FaYoutube },
  ];

  return (
    <footer className="footer">
      <div className="footer-content">
        <div className="footer-section">
          {parametres.nom_organisation && <h4>{parametres.nom_organisation}</h4>}
          <p>Centre Marocain de Recherche</p>
          <p>Centre d'excellence dédié à la formation professionnelle, la recherche et l'innovation au Maroc.</p>
          <div className="social-links">
            {socialLinks.map(({ key, label, icon: Icon }) => parametres[key] && (
              <a key={key} href={parametres[key]} aria-label={label} target="_blank" rel="noopener noreferrer" className="social-icon">
                <Icon size={18} />
              </a>
            ))}
          </div>
        </div>

        <div className="footer-section">
          <h5>Navigation</h5>
          <ul>
            <li><Link to="/">Accueil</Link></li>
            <li><Link to="/about">À propos</Link></li>
            <li><Link to="/formations">Nos formations</Link></li>
            <li><Link to="/contact">Contact</Link></li>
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
            {parametres.adresse && <span>{parametres.adresse}</span>}
          </div>
          <div className="contact-item">
            <Phone size={18} />
            {parametres.telephone && <a href={`tel:${parametres.telephone}`}>{parametres.telephone}</a>}
          </div>
          <div className="contact-item">
            <Mail size={18} />
            {parametres.email_contact && <a href={`mailto:${parametres.email_contact}`}>{parametres.email_contact}</a>}
          </div>
        </div>
      </div>

      <div className="footer-bottom">
        <p>&copy; {new Date().getFullYear()} {parametres.nom_organisation || ''}. Tous droits réservés.</p>
        <div className="footer-links">
          <a href="#privacy">Politique de confidentialité</a>
          <span className="separator">|</span>
          <a href="#terms">CGU</a>
        </div>
      </div>
    </footer>
  );
}
