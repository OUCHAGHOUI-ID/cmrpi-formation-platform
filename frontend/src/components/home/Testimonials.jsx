import React, { useEffect, useState } from 'react';
import { Quote, Star } from 'lucide-react';
import './HomeExtras.css';
import { getTemoignagesPublies } from '../../services/temoignage.service';

const fallbackAvatar = 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=160&q=80';

function buildImageUrl(imagePath) {
  if (!imagePath) return null;
  if (/^https?:\/\//i.test(imagePath) || imagePath.startsWith('data:')) {
    return imagePath;
  }
  const apiBase = (import.meta.env.VITE_API_URL || '/api').replace(/\/api$/, '');
  return `${apiBase}${imagePath}`;
}

export default function Testimonials() {
  const [testimonials, setTestimonials] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let mounted = true;

    const fetchTestimonials = async () => {
      setIsLoading(true);
      setError('');

      try {
        const response = await getTemoignagesPublies();
        const data = Array.isArray(response?.data) ? response.data : [];

        if (mounted) {
          setTestimonials(data);
        }
      } catch (err) {
        if (mounted) {
          setError('Impossible de charger les témoignages.');
        }
      } finally {
        if (mounted) {
          setIsLoading(false);
        }
      }
    };

    fetchTestimonials();

    return () => {
      mounted = false;
    };
  }, []);

  return (
    <section className="home-testimonials" aria-labelledby="testimonials-title">
      <div className="home-section-heading">
        <span className="home-kicker">Ils nous font confiance</span>
        <h2 id="testimonials-title">Des expériences qui parlent d’elles-mêmes</h2>
        <p>Des parcours pensés pour produire des résultats concrets et durables.</p>
      </div>

      {isLoading ? (
        <div className="testimonials-grid">
          <div className="testimonial-card" aria-live="polite">Chargement des témoignages...</div>
          <div className="testimonial-card" aria-hidden="true" />
          <div className="testimonial-card" aria-hidden="true" />
        </div>
      ) : error ? (
        <div className="testimonial-card" style={{ maxWidth: 520, margin: '0 auto' }}>{error}</div>
      ) : testimonials.length === 0 ? (
        <div className="testimonial-card" style={{ maxWidth: 520, margin: '0 auto' }}>
          Aucun témoignage publié pour le moment.
        </div>
      ) : (
        <div className="testimonials-grid">
          {testimonials.map((testimonial) => {
            const imageUrl = buildImageUrl(testimonial.author_image || testimonial.profile_image);
            const authorName = testimonial.author_name || [testimonial.first_name, testimonial.last_name].filter(Boolean).join(' ') || 'Apprenant';
            return (
              <article className="testimonial-card" key={testimonial.temoignage_id}>
                <Quote className="testimonial-quote" size={28} aria-hidden="true" />
                <p>“{testimonial.message}”</p>
                <div className="testimonial-person">
                  <img src={imageUrl || fallbackAvatar} alt={authorName} />
                  <div>
                    <strong>{authorName}</strong>
                    <span>Membre de notre communauté</span>
                    <div className="testimonial-stars" aria-label={`${testimonial.rating} étoiles`}>
                      {[1, 2, 3, 4, 5].map((star) => (
                        <Star
                          key={star}
                          size={14}
                          fill="currentColor"
                          style={{ opacity: star <= Number(testimonial.rating) ? 1 : 0.35 }}
                        />
                      ))}
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
