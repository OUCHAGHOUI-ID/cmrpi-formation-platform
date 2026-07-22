import React from 'react';
import { Quote, Star } from 'lucide-react';
import './HomeExtras.css';

const testimonials = [
  {
    name: 'Amina El Youssfi',
    role: 'Consultante en data',
    quote: 'Le parcours est clair, concret et m’a permis de progresser rapidement dans mon métier.',
    image: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=160&q=80',
  },
  {
    name: 'Youssef Benali',
    role: 'Product Manager',
    quote: 'Une plateforme professionnelle avec des formateurs disponibles et des contenus pertinents.',
    image: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=160&q=80',
  },
  {
    name: 'Salma Idrissi',
    role: 'Designer UX',
    quote: 'Les formations m’ont donné les bons outils pour gagner en confiance et en efficacité.',
    image: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=160&q=80',
  },
];

export default function Testimonials() {
  return (
    <section className="home-testimonials" aria-labelledby="testimonials-title">
      <div className="home-section-heading">
        <span className="home-kicker">Ils nous font confiance</span>
        <h2 id="testimonials-title">Des expériences qui parlent d’elles-mêmes</h2>
        <p>Des parcours pensés pour produire des résultats concrets et durables.</p>
      </div>
      <div className="testimonials-grid">
        {testimonials.map((testimonial) => (
          <article className="testimonial-card" key={testimonial.name}>
            <Quote className="testimonial-quote" size={28} aria-hidden="true" />
            <p>“{testimonial.quote}”</p>
            <div className="testimonial-person">
              <img src={testimonial.image} alt={testimonial.name} />
              <div>
                <strong>{testimonial.name}</strong>
                <span>{testimonial.role}</span>
                <div className="testimonial-stars" aria-label="5 étoiles">
                  {[1, 2, 3, 4, 5].map((star) => <Star key={star} size={14} fill="currentColor" />)}
                </div>
              </div>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
