import { Link } from 'react-router-dom';
import WorkspaceLink from '../../../components/WorkspaceLink';
import hero from '../../../assets/collages/hero.webp';

export default function HeroSection() {
  return (
    <section className="public-container landing-hero">
      <div className="hero-copy">
        <h1>Education is the kindling of a flame, not the filling of a vessel</h1>
        <p>At ENSET, learning is a journey of discovery, where minds meet to spark change.</p>
        <div className="hero-actions">
          <WorkspaceLink className="btn" guestLabel="Shape Your Future" />
          <Link to="/events" className="link">Find Your Path →</Link>
        </div>
      </div>
      <img src={hero} width="960" height="690" className="hero-collage" fetchPriority="high" alt="ENSET campus and student clubs: Mechatronics, Rotaract, Geeks and GEMU" />
    </section>
  );
}
