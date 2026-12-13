import WorkspaceLink from '../../../components/WorkspaceLink';
import BigFooter from '../../BigFooter.jsx';

export default function Footer() {
  return (
    <>
      <section className="landing-invitation">
        <p className="public-container">“Clubs are legacies of vision and unity, where each generation ignites new ideas, reshapes the past, and lays the foundation for those yet to come.”</p>
        <div className="invitation-banner">
          <div className="public-container">
            <p>Join a Club, Ignite Your <strong>Future!</strong></p>
            <WorkspaceLink className="btn" />
          </div>
        </div>
      </section>
      <BigFooter />
    </>
  );
}
