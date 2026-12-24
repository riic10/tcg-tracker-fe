import { Link } from 'react-router';
import GitHubLink from '../components/GitHubLink';
import './Home.css';

function Home() {
  return (
    <div className="home">
      <div className="home-text">
        <h1>Welcome to TCG Tracker</h1>
        <p>Start exploring price history of TCG cards!</p>
        <p>
          The TCG Tracker web app visualizes the price history for daily-updated trading card
          prices from multiple TCGs.
        </p>
        <p>
          Data is retrieved from a custom AWS-powered backend that saves card prices from a public
          feed every day.
        </p>
      </div>
      <Link to="/games" className="button">
        View Price History!
      </Link>

      <div className="home-links">
        <GitHubLink href="https://github.com/riic10/tcg-tracker-fe" label="Web App Repo" />
        <GitHubLink href="https://github.com/riic10/tcg-tracker-be" label="AWS Backend Repo" />
      </div>

      <div className="home-credits">
        <p>Created by Eric Ko</p>
        <p>
          Prices from <a href="https://tcgcsv.com">TCGCSV</a>
        </p>
      </div>
    </div>
  );
}

export default Home;
