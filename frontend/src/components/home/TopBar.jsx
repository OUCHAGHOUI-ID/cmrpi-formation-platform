import React from 'react';
import { Phone, Mail, Globe } from 'lucide-react';
import './TopBar.css';

export default function TopBar() {
  return (
    <div className="topbar">
      <div className="topbar-container">
        <div className="topbar-left">
          <div className="topbar-item">
            <Phone size={16} />
            <span>+212 5 22 33 44 55</span>
          </div>
          <div className="topbar-item">
            <Mail size={16} />
            <span>contact@cmrpi.ma</span>
          </div>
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
