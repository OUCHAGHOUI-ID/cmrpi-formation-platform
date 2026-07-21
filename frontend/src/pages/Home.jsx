import { useEffect, useState } from 'react';
import {
  ArrowRight,
  BadgeCheck,
  BookOpen,
  Brain,
  ChevronLeft,
  ChevronRight,
  Cpu,
  GraduationCap,
  Laptop,
  Mail,
  MapPin,
  Menu,
  Phone,
  Play,
  ShieldCheck,
  Sparkles,
  Star,
  Users,
  X,
} from 'lucide-react';
import { FaFacebook, FaLinkedin, FaYoutube } from 'react-icons/fa';
import './home.css';
import './home.overrides.css';

const features = [
  {
    icon: GraduationCap,
    title: 'Formateurs qualifiés',
    description:
      'Bénéficiez d’un accompagnement par des experts et des professionnels reconnus.',
  },
  {
    icon: BadgeCheck,
    title: 'Certifications reconnues',
    description:
      'Obtenez des certifications valorisables pour renforcer votre profil professionnel.',
  },
  {
    icon: Laptop,
    title: 'Formations pratiques',
    description:
      'Des modules concrets et orientés projet pour une montée en compétences rapide.',
  },
  {
    icon: Users,
    title: 'Accompagnement personnalisé',
    description:
      'Un suivi attentif pour vous aider à progresser à votre rythme et atteindre vos objectifs.',
  },
];

const categories = [
  { icon: Cpu, name: 'Informatique', description: 'Développement, data et outils numériques modernes.' },
  { icon: Brain, name: 'Intelligence Artificielle', description: 'IA, machine learning et automatisation intelligente.' },
  { icon: Sparkles, name: 'Marketing Digital', description: 'Stratégies, contenu, campagnes et growth.' },
  { icon: ShieldCheck, name: 'Cybersécurité', description: 'Protection des données et bonnes pratiques de sécurité.' },
  { icon: BookOpen, name: 'Management', description: 'Pilotage de projets et leadership d’équipe.' },
  { icon: BadgeCheck, name: 'Finance', description: 'Analyse, budgétisation et gestion des performances.' },
];

const courses = [
  {
    title: 'Développement Web Avancé',
    category: 'Informatique',
    level: 'Intermédiaire',
    duration: '6 semaines',
    price: '2 500 MAD',
    image:
      'https://images.unsplash.com/photo-1516321497487-e288fb19713f?auto=format&fit=crop&w=900&q=80',
  },
  {
    title: 'Intelligence Artificielle Pratique',
    category: 'IA',
    level: 'Avancé',
    duration: '8 semaines',
    price: '3 200 MAD',
    image:
      'https://images.unsplash.com/photo-1677442136019-21780ecad995?auto=format&fit=crop&w=900&q=80',
  },
  {
    title: 'Marketing Digital Stratégique',
    category: 'Marketing',
    level: 'Débutant',
    duration: '4 semaines',
    price: '1 800 MAD',
    image:
      'https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&w=900&q=80',
  },
  {
    title: 'Gestion de Projet Agile',
    category: 'Management',
    level: 'Intermédiaire',
    duration: '5 semaines',
    price: '2 100 MAD',
    image:
      'https://images.unsplash.com/photo-1552664730-d307ca884978?auto=format&fit=crop&w=900&q=80',
  },
  {
    title: 'Cybersécurité Fondamentale',
    category: 'Sécurité',
    level: 'Intermédiaire',
    duration: '7 semaines',
    price: '2 900 MAD',
    image:
      'https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=900&q=80',
  },
  {
    title: 'Finance Digitale',
    category: 'Finance',
    level: 'Débutant',
    duration: '3 semaines',
    price: '1 600 MAD',
    image:
      'https://images.unsplash.com/photo-1554224155-6726b3ff858f?auto=format&fit=crop&w=900&q=80',
  },
];

const steps = [
  'Créer un compte',
  'Choisir une formation',
  'S’inscrire',
  'Obtenir son certificat',
];

const testimonials = [
  {
    name: 'Amina El Youssfi',
    role: 'Consultante en data',
    quote:
      'Le parcours proposé a été structuré, moderne et très orienté résultat. J’ai pu évoluer rapidement.',
    avatar:
      'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=400&q=80',
  },
  {
    name: 'Youssef Benali',
    role: 'Product Manager',
    quote:
      'Une plateforme professionnelle qui allie qualité pédagogique et accompagnement de bout en bout.',
    avatar:
      'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=400&q=80',
  },
  {
    name: 'Salma Idrissi',
    role: 'Designer UX',
    quote:
      'Les contenus sont pertinents et les formations m’ont réellement aidée à gagner en confiance.',
    avatar:
      'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=400&q=80',
  },
];

export default function Home() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeTestimonial, setActiveTestimonial] = useState(0);
  const [visibleSections, setVisibleSections] = useState({});

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const id = entry.target.dataset.reveal;
            setVisibleSections((prev) => ({ ...prev, [id]: true }));
          }
        });
      },
      { threshold: 0.15 }
    );

    document.querySelectorAll('[data-reveal]').forEach((item) => observer.observe(item));

    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const interval = setInterval(() => {
      setActiveTestimonial((prev) => (prev + 1) % testimonials.length);
    }, 6000);

    return () => clearInterval(interval);
  }, []);

  const currentTestimonial = testimonials[activeTestimonial];

  return (
    <div className="home-page">
      <div className="top-info-bar">
        <div className="top-info-inner">
          <div className="contact">+212 5 22 33 44 55</div>
          <div className="contact">contact@cmrpi.ma</div>
        </div>
        <div className="lang">FR</div>
      </div>

      <header className="topbar">
        <a href="#hero" className="brand">
          <div className="brand-badge">CM</div>
          <div>
            <strong>CMRPI</strong>
            <span>Centre Marocain de Recherche</span>
          </div>
        </a>

        <button
          className="menu-toggle"
          onClick={() => setMenuOpen((prev) => !prev)}
          aria-label="Ouvrir le menu"
        >
          {menuOpen ? <X size={22} /> : <Menu size={22} />}
        </button>

        <nav className={`nav-links ${menuOpen ? 'open' : ''}`}>
          <a href="#hero" onClick={() => setMenuOpen(false)}>Accueil</a>
          <a href="#about" onClick={() => setMenuOpen(false)}>À propos</a>
          <a href="#formations" onClick={() => setMenuOpen(false)}>Formations</a>
          <a href="#categories" onClick={() => setMenuOpen(false)}>Catégories</a>
          <a href="#contact" onClick={() => setMenuOpen(false)}>Contact</a>
          <a href="#" className="nav-link muted" onClick={() => setMenuOpen(false)}>Connexion</a>
          <a href="#" className="nav-link primary" onClick={() => setMenuOpen(false)}>Inscription</a>
        </nav>
      </header>

      <main>
        <section id="hero" className="hero-section">
          <div className={`hero-copy reveal ${visibleSections.hero ? 'visible' : ''}`} data-reveal="hero">
            <span className="eyebrow">Centre d’excellence & innovation</span>
            <h1>
              Développez vos <span className="accent">Compétences</span>
              <br />avec le CMRPI
            </h1>
            <p>
              Une plateforme moderne dédiée à l’apprentissage, à la recherche et à l’innovation,
              pensée pour accompagner les professionnels vers l’excellence.
            </p>
            <div className="hero-actions">
              <a href="#formations" className="btn btn-primary">
                Découvrir les formations <ArrowRight size={18} />
              </a>
              <a href="#about" className="btn btn-secondary">
                <Play size={18} /> Commencer maintenant
              </a>
            </div>
            <div className="hero-stats">
              <div>
                <strong>50+</strong>
                <span>Formations</span>
              </div>
              <div>
                <strong>20</strong>
                <span>Catégories</span>
              </div>
              <div>
                <strong>1000+</strong>
                <span>Apprenants</span>
              </div>
              <div>
                <strong>500</strong>
                <span>Certificats</span>
              </div>
            </div>
          </div>

          <div className={`hero-visual reveal ${visibleSections['hero-visual'] ? 'visible' : ''}`} data-reveal="hero-visual">
            <div className="visual-card main-card">
              <div className="orb orb-blue" />
              <div className="orb orb-orange" />
              <div className="visual-content">
                <div className="mini-pill">Apprentissage</div>
                <h2>Innovation. Recherche. Technologie.</h2>
                <p>Des formations conçues pour transformer vos ambitions en compétences concrètes.</p>
                <div className="icon-grid">
                  <span><Brain size={18} /> IA</span>
                  <span><Cpu size={18} /> Data</span>
                  <span><BookOpen size={18} /> Learning</span>
                </div>
              </div>
            </div>
            <div className="cert-badge">
              <div className="cert-icon">🏅</div>
              <div className="cert-text">
                <strong>Certifié</strong>
                <span>Officiel</span>
              </div>
            </div>
            <div className="visual-card secondary-card">
              <div>
                <strong>+95%</strong>
                <span>de satisfaction</span>
              </div>
              <div>
                <strong>24/7</strong>
                <span>accompagnement</span>
              </div>
            </div>
          </div>
        </section>

        <section id="about" className="section">
          <div className={`section-title reveal ${visibleSections.about ? 'visible' : ''}`} data-reveal="about">
            <span className="eyebrow">Pourquoi choisir le CMRPI ?</span>
            <h2>Un cadre d’apprentissage premium, moderne et efficace</h2>
          </div>
          <div className="feature-grid">
            {features.map((feature, index) => {
              const Icon = feature.icon;
              return (
                <article className={`feature-card reveal ${visibleSections[`feature-${index}`] ? 'visible' : ''}`} key={feature.title} data-reveal={`feature-${index}`}>
                  <div className="feature-icon">
                    <Icon size={24} />
                  </div>
                  <h3>{feature.title}</h3>
                  <p>{feature.description}</p>
                </article>
              );
            })}
          </div>
        </section>

        <section className="stats-section section">
          <div className="stats-grid">
            <div className={`stat-card reveal ${visibleSections['stats-1'] ? 'visible' : ''}`} data-reveal="stats-1">
              <strong>50+</strong>
              <span>Formations</span>
            </div>
            <div className={`stat-card reveal ${visibleSections['stats-2'] ? 'visible' : ''}`} data-reveal="stats-2">
              <strong>20</strong>
              <span>Catégories</span>
            </div>
            <div className={`stat-card reveal ${visibleSections['stats-3'] ? 'visible' : ''}`} data-reveal="stats-3">
              <strong>1000+</strong>
              <span>Apprenants</span>
            </div>
            <div className={`stat-card reveal ${visibleSections['stats-4'] ? 'visible' : ''}`} data-reveal="stats-4">
              <strong>500</strong>
              <span>Certificats</span>
            </div>
          </div>
        </section>

        <section id="categories" className="section">
          <div className={`section-title reveal ${visibleSections.categories ? 'visible' : ''}`} data-reveal="categories">
            <span className="eyebrow">Nos catégories</span>
            <h2>Des thématiques variées pour chaque ambition</h2>
          </div>
          <div className="category-grid">
            {categories.map((category, index) => {
              const Icon = category.icon;
              return (
                <article className={`category-card reveal ${visibleSections[`category-${index}`] ? 'visible' : ''}`} key={category.name} data-reveal={`category-${index}`}>
                  <div className="feature-icon">
                    <Icon size={22} />
                  </div>
                  <h3>{category.name}</h3>
                  <p>{category.description}</p>
                </article>
              );
            })}
          </div>
        </section>

        <section id="formations" className="section">
          <div className={`section-title reveal ${visibleSections.formations ? 'visible' : ''}`} data-reveal="formations">
            <span className="eyebrow">Formations populaires</span>
            <h2>Des programmes à la pointe pour progresser rapidement</h2>
          </div>
          <div className="course-grid">
            {courses.map((course, index) => (
              <article className={`course-card reveal ${visibleSections[`course-${index}`] ? 'visible' : ''}`} key={course.title} data-reveal={`course-${index}`}>
                <div className="course-image-wrap">
                  <img src={course.image} alt={course.title} />
                  <div className="badge-cat">{course.category}</div>
                  <div className="badge-status">Actif</div>
                </div>
                <div className="course-content">
                  <div className="course-meta">
                    <span>{course.category}</span>
                    <span>{course.level}</span>
                  </div>
                  <h3>{course.title}</h3>
                  <div className="course-footer">
                    <span>{course.duration}</span>
                    <strong>{course.price}</strong>
                  </div>
                  <a href="#" className="text-link">
                    Voir les détails <ArrowRight size={16} />
                  </a>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section className="section timeline-section">
          <div className={`section-title reveal ${visibleSections.timeline ? 'visible' : ''}`} data-reveal="timeline">
            <span className="eyebrow">Comment ça fonctionne</span>
            <h2>Un parcours simple, clair et rapide</h2>
          </div>
          <div className="timeline">
            {steps.map((step, index) => (
              <div className={`timeline-step reveal ${visibleSections[`step-${index}`] ? 'visible' : ''}`} key={step} data-reveal={`step-${index}`}>
                <div className="timeline-number">0{index + 1}</div>
                <div>
                  <h3>{step}</h3>
                  <p>Découvrez une expérience d’apprentissage fluide et efficace à chaque étape.</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="section testimonials-section">
          <div className={`section-title reveal ${visibleSections.testimonials ? 'visible' : ''}`} data-reveal="testimonials">
            <span className="eyebrow">Témoignages</span>
            <h2>Ce que disent nos apprenants</h2>
          </div>
          <div className="testimonials-grid">
            {testimonials.map((t, i) => (
              <article className={`testimonial-card reveal ${visibleSections[`testimonial-${i}`] ? 'visible' : ''}`} key={t.name} data-reveal={`testimonial-${i}`}>
                <div className="stars">
                  {Array.from({ length: 5 }).map((_, idx) => (
                    <Star key={idx} size={16} fill="currentColor" />
                  ))}
                </div>
                <p>“{t.quote}”</p>
                <div className="testimonial-author">
                  <img src={t.avatar} alt={t.name} />
                  <div>
                    <h3>{t.name}</h3>
                    <span>{t.role}</span>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section className="section cta-section">
          <div className={`cta-banner reveal ${visibleSections.cta ? 'visible' : ''}`} data-reveal="cta">
            <h2>Commencez votre parcours dès aujourd’hui</h2>
            <p>Rejoignez une communauté d’apprenants motivés et accélérez votre évolution professionnelle.</p>
            <div className="hero-actions">
              <a href="#formations" className="btn btn-primary">Explorer les formations</a>
              <a href="#" className="btn btn-secondary">Créer un compte</a>
            </div>
          </div>
        </section>
      </main>

      <footer id="contact" className="footer">
        <div>
          <h3>CMRPI</h3>
          <p>Une institution au service de l’innovation, de la recherche et de la formation professionnelle.</p>
        </div>
        <div>
          <h4>Liens</h4>
          <a href="#hero">Accueil</a>
          <a href="#formations">Formations</a>
          <a href="#contact">Contact</a>
        </div>
        <div>
          <h4>Contact</h4>
          <span><MapPin size={15} /> 123 Avenue Hassan II, Rabat</span>
          <span><Phone size={15} /> +212 5 37 00 00 00</span>
          <span><Mail size={15} /> contact@cmrpi.ma</span>
        </div>
        <div>
          <h4>Réseaux sociaux</h4>
          <div className="social-links">
            <a href="#"><FaFacebook size={18} /></a>
            <a href="#"><FaLinkedin size={18} /></a>
            <a href="#"><FaYoutube size={18} /></a>
          </div>
        </div>
      </footer>
    </div>
  );
}
