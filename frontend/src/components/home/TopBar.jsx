import React from 'react';
import { Phone, Mail, Globe } from 'lucide-react';
import { useParametres } from '../../context/useParametres';
import './TopBar.css';

export default function TopBar() {
  const { parametres } = useParametres();
  return (
    <div className="topbar">
      <div className="topbar-container">
        <div className="topbar-left">
          {parametres.telephone && <div className="topbar-item">
            <Phone size={16} />
            <a href={`tel:${parametres.telephone}`}>{parametres.telephone}</a>
          </div>}
          {parametres.email_contact && <div className="topbar-item">
            <Mail size={16} />
            <a href={`mailto:${parametres.email_contact}`}>{parametres.email_contact}</a>
          </div>}
        </div>
        <div className="topbar-right">
          <div className="topbar-language">
            <Globe size={16} />
            <select className="language-select">
              <option>FR</option>
              <option>EN</option>
              <option>AR</option>
            </select>
          </div>
        </div>
      </div>
    </div>
  );
}
