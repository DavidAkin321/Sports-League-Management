import { useEffect, useState } from "react";
import api from "../services/api";
import "./LeagueTopScorers.css";

function LeagueTopScorers() {
  const [leagues, setLeagues] = useState([]);
  const [selectedLeagueId, setSelectedLeagueId] = useState("");
  const [topScorers, setTopScorers] = useState([]);
  const [leagueName, setLeagueName] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Fetch all available leagues
  useEffect(() => {
    const fetchLeagues = async () => {
      try {
        const response = await api.get("/league");

        const availableLeagues = response.data.leagues;

        setLeagues(availableLeagues);

        if (availableLeagues.length > 0) {
          setSelectedLeagueId(availableLeagues[0].id);
        } else {
          setLoading(false);
        }
      } catch (error) {
        console.error("Error fetching leagues:", error);
        setError("Unable to load leagues.");
        setLoading(false);
      }
    };

    fetchLeagues();
  }, []);

  // Fetch top scorers whenever the selected league changes
  useEffect(() => {
    if (!selectedLeagueId) return;

    const fetchTopScorers = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await api.get(
          `/league/${selectedLeagueId}/top-scorers`
        );

        setTopScorers(response.data.data.topScorers);
        setLeagueName(response.data.data.league.name);

      } catch (error) {
        console.error("Error fetching top scorers:", error);
        setError("Unable to load top scorers.");
      } finally {
        setLoading(false);
      }
    };

    fetchTopScorers();
  }, [selectedLeagueId]);

  return (
    <section className="league-standings top-scorers-section">

      <div className="section-heading">
        <div>
          <h2>Top Goalscorers</h2>
          <p>Leading players in {leagueName || "the selected league"}</p>
        </div>
      </div>

      <div className="league-selector">
        <label htmlFor="scorers-league-select">
          Select league:
        </label>

        <select
          id="scorers-league-select"
          value={selectedLeagueId}
          onChange={(event) =>
            setSelectedLeagueId(event.target.value)
          }
        >
          {leagues.map((league) => (
            <option key={league.id} value={league.id}>
              {league.name} ({league.season})
            </option>
          ))}
        </select>
      </div>

      <div className="standings-table-wrapper">

        {loading ? (
          <p>Loading top scorers...</p>
        ) : error ? (
          <p>{error}</p>
        ) : topScorers.length === 0 ? (
          <p>No goalscorers yet. Be the first to score!</p>
        ) : (
          <table className="standings-table">
            <thead>
              <tr>
                <th>Rank</th>
                <th>Player</th>
                <th>Goals</th>
              </tr>
            </thead>

            <tbody>
              {topScorers.map((player, index) => (
                
<tr key={player.playerId}>
  <td className="scorer-rank">
    {index === 0
      ? "🥇"
      : index === 1
      ? "🥈"
      : index === 2
      ? "🥉"
      : index + 1}
  </td>

  <td className="standings-team-name">
    {player.name}
  </td>

  <td className="standings-points">
    {player.goals}
  </td>
</tr>

              ))}
            </tbody>
          </table>
        )}

      </div>
    </section>
  );
}

export default LeagueTopScorers;
