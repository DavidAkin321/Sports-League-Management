import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../services/api";

function LeagueStandings({ fullTable = false }) {
  const [leagues, setLeagues] = useState([]);
  const [selectedLeagueId, setSelectedLeagueId] = useState("");
  const [standings, setStandings] = useState([]);
  const [leagueName, setLeagueName] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [userTeamIds, setUserTeamIds] = useState(new Set());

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

  // Fetch standings whenever the selected league changes
  useEffect(() => {
    if (!selectedLeagueId) return;

    const fetchStandings = async () => {
      try {
        setLoading(true);
        setError("");

        const [
          standingsResponse,
          teamsResponse,
          myTeamsResponse,
        ] = await Promise.all([
          api.get(`/league/${selectedLeagueId}/standings`),
          api.get(`/league/${selectedLeagueId}/teams`),
          api.get("/team/my-teams"),
        ]);

        const leagueStandings = standingsResponse.data.standings;
        const leagueTeams = teamsResponse.data.teams;
        const myTeams = myTeamsResponse.data.data.teams;

        const teamMap = new Map(
          leagueTeams.map((team) => [team.id, team.name])
        );

        const currentUserTeamIds = new Set(
          myTeams.map((team) => team.id)
        );

        const formattedStandings = leagueStandings.map(
          (team, index) => ({
            position: index + 1,
            teamId: team.teamId,
            team: teamMap.get(team.teamId) || "Unknown team",
            played: team.played,
            wins: team.won,
            draws: team.drawn,
            losses: team.lost,
            goalsFor: team.goalsFor,
            goalsAgainst: team.goalsAgainst,
            goalDifference: team.goalDifference,
            points: team.points,
          })
        );

        setStandings(formattedStandings);
        setLeagueName(teamsResponse.data.league.name);
        setUserTeamIds(currentUserTeamIds);

      } catch (error) {
        console.error("Error fetching league standings:", error);
        setError("Unable to load league standings.");
      } finally {
        setLoading(false);
      }
    };

    fetchStandings();
  }, [selectedLeagueId]);

  return (
    <section
      className={`league-standings ${fullTable ? "full-standings" : ""}`}
    >
      <div className="section-heading">
        <div>
          <h2>{fullTable ? "League Table" : "League Standings"}</h2>
          <p>Current {leagueName || "league"} table</p>
        </div>

        {!fullTable && (
          <Link to="/standings" className="view-all-btn">
            Full table
          </Link>
        )}
      </div>

      <div className="league-selector">
        <label htmlFor="league-select">Select league:</label>

        <select
          id="league-select"
          value={selectedLeagueId}
          onChange={(event) => setSelectedLeagueId(event.target.value)}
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
          <p>Loading league standings...</p>
        ) : error ? (
          <p>{error}</p>
        ) : standings.length === 0 ? (
          <p>No standings available yet.</p>
        ) : (
          <table className="standings-table">
            <thead>
              <tr>
                <th>Pos</th>
                <th>Team</th>
                <th>P</th>
                <th>W</th>
                <th>D</th>
                <th>L</th>

                {fullTable && (
                  <>
                    <th>GF</th>
                    <th>GA</th>
                    <th>GD</th>
                  </>
                )}

                <th>Pts</th>
              </tr>
            </thead>

            <tbody>
              {standings.map((team) => (
                <tr
                  key={team.teamId}
                  className={
                    userTeamIds.has(team.teamId)
                      ? "current-team"
                      : ""
                  }
                >
                  <td>{team.position}</td>
                  <td className="standings-team-name">{team.team}</td>
                  <td>{team.played}</td>
                  <td>{team.wins}</td>
                  <td>{team.draws}</td>
                  <td>{team.losses}</td>

                  {fullTable && (
                    <>
                      <td>{team.goalsFor}</td>
                      <td>{team.goalsAgainst}</td>
                      <td>{team.goalDifference}</td>
                    </>
                  )}

                  <td className="standings-points">{team.points}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </section>
  );
}

export default LeagueStandings;
