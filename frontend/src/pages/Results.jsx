import { CalendarDays } from "lucide-react";
import { useEffect, useState } from "react";
import api from "../services/api";

function Results() {
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchResults = async () => {
      try {
        setLoading(true);
        setError("");

        // Fetch completed matches and the user's teams
        const [resultsResponse, teamsResponse] = await Promise.all([
          api.get("/team/my-results"),
          api.get("/team/my-teams"),
        ]);

        const matches = resultsResponse.data.data.results;
        const teams = teamsResponse.data.data.teams;

        // Identify which teams belong to the logged-in user
        const userTeamIds = new Set(teams.map((team) => team.id));

        // Format the matches for the results page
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
              year: "numeric",
            }),
            competition: match.league.name,
            outcome,
          };
        });

        setResults(formattedResults);
      } catch (error) {
        console.error("Error fetching results:", error);
        setError("Unable to load match results. Please try again.");
      } finally {
        setLoading(false);
      }
    };

    fetchResults();
  }, []);

  return (
    <div className="results-page">
      <div className="page-heading">
        <h1>Match Results</h1>
        <p>View your team's completed matches and results.</p>
      </div>

      <div className="results-page-list">
        {loading ? (
          <p>Loading match results...</p>
        ) : error ? (
          <p>{error}</p>
        ) : results.length === 0 ? (
          <p>No completed matches available yet.</p>
        ) : (
          results.map((result) => (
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

              <div className="result-card-footer">
                <span>{result.competition}</span>

                <span className={`result-status ${result.outcome.toLowerCase()}`}>
                  {result.outcome}
                </span>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

export default Results;