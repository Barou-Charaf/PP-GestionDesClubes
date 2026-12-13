import FeatursSection from './Components/FeatursSection.jsx';
import Footer from './Components/Footer.jsx';
import Header from './Components/Header.jsx';
import HeroSection from './Components/HeroSection.jsx';
import Qouts from './Components/Qouts.jsx';
import ThirdSection from './Components/ThirdSection.jsx';

export default function Landing() {
  return (
    <div className="landing-page">
      <div className="landing-intro">
        <div className="public-header-wrap"><Header /></div>
        <HeroSection />
      </div>
      <main>
        <FeatursSection />
        <ThirdSection />
        <Qouts />
      </main>
      <Footer />
    </div>
  );
}
