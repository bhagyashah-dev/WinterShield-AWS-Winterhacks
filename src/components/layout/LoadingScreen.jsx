
import './LoadingScreen.css';

export function LoadingScreen() {
  return (
    <div className="winter-loading">
      <div className="winter-loading-glow" />

      <div className="winter-loading-content">
        <img
          src="/wintershield-logo.svg"
          alt="WinterShield logo"
          className="winter-loading-logo"
        />

        <h1 className="winter-loading-title">
          Winter<span>Shield</span>
        </h1>

        <p className="winter-loading-tagline">
          Stay Aware. Stay Safe. Stay Warm.
        </p>

        <div className="winter-loading-indicator">
          <div className="winter-loading-track">
            <div className="winter-loading-progress" />
          </div>
          <p>Preparing your environment...</p>
        </div>
      </div>

      <div className="winter-loading-footer">
        ENVIRONMENTAL INTELLIGENCE & COMMUNITY SAFETY
      </div>
    </div>
  );
}
