import Tsone from '../../../assets/Tsone.jpeg';
import Tstwo from '../../../assets/Tstwo.jpeg';

export default function ThirdSection() {
  return (
    <section className="landing-clubs">
      <h2 className="public-container">Explore Our Diverse Clubs</h2>
      <div className="clubs-band">
        <div className="public-container">
          <div className="clubs-row">
            <img src={Tsone} alt="Students taking part in an ENSET club activity" loading="lazy" />
            <div className="clubs-copy clubs-highlight">
              <h3>Unlock Your Potential : Engage, lead, and Thrive with ENSET Student Clubs</h3>
              <p>Engaging in students clubs at ENSET enriches your academic journey by fostering leadership, teamwork, and critical thinking skills. These extracurricular activities provide a platform to explore passions, build lasting friendships, and contribute positively to the community, ultimately enhancing personal and professional development.</p>
            </div>
          </div>
          <div className="clubs-row clubs-row-reverse">
            <div className="clubs-copy">
              <h3>Explore ENSET’s Diverse Club Categories</h3>
              <p>Engaging in ENSET's student clubs enhances your academic journey by fostering leadership, teamwork, and critical thinking. Explore diverse categories:
<br />-&gt;Academic Societies: Subject-focused groups like Accounting Society, Art History Club.
<br />-&gt;Cultural Organizations: Celebrate diverse backgrounds, e.g., Black Student Union, Asian Pacific Student Association.
<br />-&gt;Recreational Clubs: Hobby-based groups such as Board Games Society, Baking Society.
<br />-&gt;Sports Teams: Physical activity groups like Chess classes, Intramural Sports teams.
<br />-&gt;Civic Engagement: Community service clubs, e.g., Habitat for Humanity, Colleges Against Cancer.
<br />-&gt;Honor Societies: Academic excellence groups like Phi Beta Kappa.
Joining these clubs provides platforms to explore passions, build lasting friendships, and contribute positively to the community, ultimately enhancing personal and professional development.</p>
            </div>
            <img src={Tstwo} alt="ENSET students participating in a club gathering" loading="lazy" />
          </div>
        </div>
      </div>
    </section>
  );
}
