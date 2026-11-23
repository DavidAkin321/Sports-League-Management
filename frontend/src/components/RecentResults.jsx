
import { Trophy, CalendarDays } from "lucide-react";
import { useEffect, useState } from "react";
import api from "../services/api";

function RecentResults() {
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchResults = async () => {
      try {
        setLoading(true);
        setError("");

        // Fetch the user's finished matches and teams
        const [resultsResponse, teamsResponse] = await Promise.all([
          api.get("/team/my-results"),
          api.get("/team/my-teams"),
        ]);

        const matches = resultsResponse.data.data.results;
        const teams = teamsResponse.data.data.teams;

        // Store the user's team IDs for outcome calculations
        const userTeamIds = new Set(teams.map((team) => team.id));

        // Format the match data for display
        const formattedResults = matches.map((match) => {
          const isHomeTeam = userTeamIds.has(match.homeTeamId);

          let outcome = "Draw";

          if (match.homeScore !== match.awayScore) {
            const userTeamWon = isHomeTeam
              ? match.homeScore > match.awayScore
              : match.awayScore > match.homeScore;

            outcome = userTeamWon ? "Win" : "Loss";
          }

          return {
            id: match.id,
            homeTeam: match.homeTeam.name,
            awayTeam: match.awayTeam.name,
            homeScore: match.homeScore,
            awayScore: match.awayScore,
            date: new Date(match.matchDate).toLocaleDateString("en-IE", {
              day: "numeric",
              month: "long",
            }),
            outcome,
          };
        });

        setResults(formattedResults);
      } catch (error) {
        console.error("Error fetching recent results:", error);
        setError("Unable to load recent results.");
      } finally {
        setLoading(false);
      }
    };

    fetchResults();
  }, []);

  return (
    <section className="recent-results">
      <div className="section-heading">
        <div>
          <h2>Recent Results</h2>
          <p>How your team has performed recently</p>
        </div>
      </div>

      <div className="results-list">
        {loading ? (
          <p>Loading recent results...</p>
        ) : error ? (
          <p>{error}</p>
        ) : results.length === 0 ? (
          <p>No completed matches to display yet.</p>
        ) : (
          results.slice(0, 3).map((result) => (
            <div className="result-card" key={result.id}>
              <div className="result-date">
                <CalendarDays size={15} />
                <span>{result.date}</span>
              </div>

              <div className="result-match">
                <span>{result.homeTeam}</span>

                <strong>
                  {result.homeScore} - {result.awayScore}
                </strong>

                <span>{result.awayTeam}</span>
              </div>

              <span className={`result-status ${result.outcome.toLowerCase()}`}>
                {result.outcome}
              </span>
            </div>
          ))
        )}
      </div>
    </section>
  );
}

export default RecentResults;

