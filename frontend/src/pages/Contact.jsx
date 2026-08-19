import React, { useState } from 'react';
import TopBar from '../components/home/TopBar';
import Navbar from '../components/navbar';
import Footer from '../components/home/Footer';
import { MapPin, Phone, Mail, Clock } from 'lucide-react';
import { Globe } from 'lucide-react';
import toast from 'react-hot-toast';
import { sendContactMessage } from '../services/contact.service';
import { useParametres } from '../context/useParametres';
import './Contact.css';

const initialForm = {
  first_name: '',
  last_name: '',
  email: '',
  phone: '',
  subject: 'Informations générales',
  message: '',
};

export default function Contact() {
  const { parametres } = useParametres();
  const [form, setForm] = useState(initialForm);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [formError, setFormError] = useState('');

  const validate = () => {
    const e = {};
    if (!form.first_name.trim()) e.first_name = "Veuillez saisir votre prénom.";
    if (!form.last_name.trim()) e.last_name = "Veuillez saisir votre nom.";
    if (!form.email.trim()) e.email = "Veuillez saisir votre email.";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) e.email = 'Email invalide.';
    // phone is optional
    if (form.phone && form.phone.length > 100) e.phone = "Le numéro de téléphone est trop long.";
    if (!form.subject.trim()) e.subject = "Veuillez choisir un sujet.";
    if (!form.message.trim()) e.message = "Le message est obligatoire.";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((s) => ({ ...s, [name]: value }));
  };

  const handleSubmit = (ev) => {
    ev.preventDefault();
    if (!validate()) return;
    setFormError('');
    setLoading(true);
    // send to backend
    sendContactMessage(form)
      .then((res) => {
        const msg = res && res.message ? res.message : 'Votre message a été envoyé avec succès.';
        toast.success(msg);
        setForm(initialForm);
        setErrors({});
      })
      .catch((err) => {
        // Handle backend validation errors (express-validator) which return { errors: [...] }
        const resp = err?.response?.data;
        if (resp && Array.isArray(resp.errors) && resp.errors.length > 0) {
          const fieldErrors = {};
          resp.errors.forEach((it) => {
            if (it.param) fieldErrors[it.param] = it.msg;
          });
          setErrors((prev) => ({ ...prev, ...fieldErrors }));
          // focus first error field optionally
          const firstField = resp.errors[0]?.param;
          if (firstField) {
            const el = document.querySelector(`[name="${firstField}"]`);
            if (el && typeof el.focus === 'function') el.focus();
          }
        } else if (resp && resp.message) {
          setFormError(resp.message);
          toast.error(resp.message);
        } else {
          const serverMessage = err?.message || 'Une erreur est survenue lors de l\'envoi de votre message.';
          setFormError(serverMessage);
          toast.error(serverMessage);
        }
      })
      .finally(() => setLoading(false));
  };

  return (
    <div className="contact-page">
      <TopBar />
      <Navbar />

      <section
        className="contact-hero"
        style={{ background: 'linear-gradient(135deg,#142A61 0%,#1F4380 100%)' }}
      >
        <div className="contact-hero-inner">
          <h1>Contactez-nous</h1>
          <p>Notre équipe est à votre disposition pour répondre à toutes vos questions</p>
        </div>
      </section>

      <main className="contact-main">
        <div className="contact-container">
          <div className="contact-grid">
            <div className="contact-left">
              <h2>Nous joindre</h2>

              <div className="info-card">
                <div className="icon"><MapPin size={28} /></div>
                <div className="info-copy">
                  <div className="info-label">ADRESSE</div>
                  <div className="info-text">{parametres.adresse || ' '}</div>
                </div>
              </div>

              <div className="info-card">
                <div className="icon"><Phone size={28} /></div>
                <div className="info-copy">
                  <div className="info-label">TÉLÉPHONE</div>
                  <a className="info-text" href={parametres.telephone ? `tel:${parametres.telephone}` : undefined}>{parametres.telephone || ' '}</a>
                </div>
              </div>

              <div className="info-card">
                <div className="icon"><Mail size={28} /></div>
                <div className="info-copy">
                  <div className="info-label">EMAIL</div>
                  <a className="info-text" href={parametres.email_contact ? `mailto:${parametres.email_contact}` : undefined}>{parametres.email_contact || ' '}</a>
                </div>
              </div>

              <div className="info-card">
                <div className="icon"><Globe size={28} /></div>
                <div className="info-copy">
                  <div className="info-label">SITE WEB</div>
                  <a className="info-text break-all" href={parametres.site_web || undefined} target="_blank" rel="noopener noreferrer">{parametres.site_web || ' '}</a>
                </div>
              </div>

              <div className="info-card">
                <div className="icon"><Clock size={28} /></div>
                <div className="info-copy">
                  <div className="info-label">HORAIRES</div>
                  <div className="info-text">Lun – Ven : 8h30 – 17h30</div>
                </div>
              </div>
            </div>

            <div className="contact-right">
              <div className="form-card">
                <h3>Envoyer un message</h3>
                <form onSubmit={handleSubmit} noValidate>
                  <div className="grid grid-cols-2 gap-4 contact-name-row">
                    <div>
                      <input
                        name="first_name"
                        placeholder="Prénom"
                        value={form.first_name}
                        onChange={handleChange}
                        className="input"
                      />
                      {errors.first_name && <div className="error">{errors.first_name}</div>}
                    </div>
                    <div>
                      <input
                        name="last_name"
                        placeholder="Nom"
                        value={form.last_name}
                        onChange={handleChange}
                        className="input"
                      />
                      {errors.last_name && <div className="error">{errors.last_name}</div>}
                    </div>
                  </div>

                  <div className="mt-4">
                    <input name="email" placeholder="Email" value={form.email} onChange={handleChange} className="input" />
                    {errors.email && <div className="error">{errors.email}</div>}
                  </div>

                  <div className="mt-4">
                    <input name="phone" placeholder="Téléphone" value={form.phone} onChange={handleChange} className="input" />
                    {errors.phone && <div className="error">{errors.phone}</div>}
                  </div>

                  <div className="mt-4">
                    <select name="subject" value={form.subject} onChange={handleChange} className="input">
                      <option>Informations générales</option>
                      <option>Formation</option>
                      <option>Inscription</option>
                      <option>Question</option>
                      <option>Partenariat</option>
                      <option>Autre</option>
                    </select>
                    {errors.subject && <div className="error">{errors.subject}</div>}
                  </div>

                  <div className="mt-4">
                    <textarea
                      name="message"
                      placeholder="Votre message..."
                      value={form.message}
                      onChange={handleChange}
                      className="input textarea-input"
                      style={{ minHeight: 150 }}
                    />
                    {errors.message && <div className="error">{errors.message}</div>}
                  </div>

                  <div className="mt-6">
                    <button type="submit" className="btn-submit" disabled={loading}>
                      {loading ? 'Envoi...' : 'Envoyer le message'}
                    </button>
                    {formError && <div className="error" style={{ marginTop: 12 }}>{formError}</div>}
                  </div>
                </form>
              </div>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
