import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Mail, MapPin, Phone } from 'lucide-react';
import { useParametres } from '../../context/useParametres';
import './HomeExtras.css';

export default function QuickContact() {
  const { parametres } = useParametres();
  return (
    <section className="quick-contact" id="contact" aria-labelledby="contact-title">
      <div className="quick-contact-copy">
        <span className="home-kicker">Une question ?</span>
        <h2 id="contact-title">Parlons de votre prochain parcours</h2>
        <p>Notre équipe vous accompagne pour trouver la formation adaptée à vos objectifs.</p>
      </div>
      <div className="quick-contact-details">
        {parametres.telephone && <div><Phone size={19} /><a href={`tel:${parametres.telephone}`}>{parametres.telephone}</a></div>}
        {parametres.email_contact && <div><Mail size={19} /><a href={`mailto:${parametres.email_contact}`}>{parametres.email_contact}</a></div>}
        {parametres.adresse && <div><MapPin size={19} /><span>{parametres.adresse}</span></div>}
      </div>
      <Link to="/contact" className="quick-contact-button">Nous contacter <ArrowRight size={18} /></Link>
    </section>
  );
}
