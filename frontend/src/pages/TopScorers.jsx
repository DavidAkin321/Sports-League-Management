import LeagueTopScorers from "../components/LeagueTopScorers";

function TopScorers() {
  return (
    <div className="standings-page">
      <div className="page-heading">
        <h1>Top Scorers</h1>
        <p>Discover the leading goalscorers across your leagues.</p>
      </div>

      <LeagueTopScorers />
    </div>
  );
}

export default TopScorers;
