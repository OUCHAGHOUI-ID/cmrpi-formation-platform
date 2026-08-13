import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Mail, MapPin, Phone } from 'lucide-react';
import './HomeExtras.css';

export default function QuickContact() {
  return (
    <section className="quick-contact" id="contact" aria-labelledby="contact-title">
      <div className="quick-contact-copy">
        <span className="home-kicker">Une question ?</span>
        <h2 id="contact-title">Parlons de votre prochain parcours</h2>
        <p>Notre équipe vous accompagne pour trouver la formation adaptée à vos objectifs.</p>
      </div>
      <div className="quick-contact-details">
        <div><Phone size={19} /><span>+212 5 22 33 44 55</span></div>
        <div><Mail size={19} /><span>contact@cmrpi.ma</span></div>
        <div><MapPin size={19} /><span>Casablanca, Maroc</span></div>
      </div>
      <Link to="/contact" className="quick-contact-button">Nous contacter <ArrowRight size={18} /></Link>
    </section>
  );
}
