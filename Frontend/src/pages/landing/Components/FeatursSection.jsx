import { Link } from 'react-router-dom';
import clubs from '../../../assets/collages/clubs.webp';
import events from '../../../assets/collages/events.webp';
import announcements from '../../../assets/collages/announcements.webp';

const features = [
  { title: 'Explore clubs', description: 'Browse through a diverse range of clubs and find where you belong.', image: clubs, alt: 'ENSET students and the Geeks club' },
  { title: 'Upcoming Events', description: 'Stay updated with the latest events and participate actively.', image: events, alt: 'A collage of ENSET student events', to: '/events', link: 'View Events' },
  { title: 'Upcoming Announcements', description: 'Stay updated with the latest Announcements and participate actively.', image: announcements, alt: 'ENSET student clubs and their logos', to: '/announcements', link: 'View Announcements' },
];

export default function FeatursSection() {
  return (
    <section className="public-container landing-features">
      <div className="section-heading">
        <h2>Where Passion Meets Purpose</h2>
        <p>“We do not find ourselves in isolation, but in the communities we build”</p>
      </div>
      <div className="feature-grid">
        {features.map(feature => (
          <article className="feature-card" key={feature.title}>
            <img src={feature.image} alt={feature.alt} loading="lazy" className="feature-collage" />
            <h3>{feature.title}</h3>
            <p>{feature.description}</p>
            {feature.to && <Link className="link" to={feature.to}>{feature.link} →</Link>}
          </article>
        ))}
      </div>
    </section>
  );
}
