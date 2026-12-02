import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../services/api";

function LeagueStandings() {
  const [standings, setStandings] = useState([]);
  const [leagueName, setLeagueName] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [userTeamIds, setUserTeamIds] = useState(new Set());

  // Current league ID
  const leagueId = "d21b7260-5ee0-4b8b-9b21-05f28f9534d4";

  useEffect(() => {
    const fetchStandings = async () => {
      try {
        setLoading(true);
        setError("");

        // Fetch standings, league teams and the user's teams
        const [
          standingsResponse,
          teamsResponse,
          myTeamsResponse,
        ] = await Promise.all([
          api.get(`/league/${leagueId}/standings`),
          api.get(`/league/${leagueId}/teams`),
          api.get("/team/my-teams"),
        ]);

        const leagueStandings = standingsResponse.data.standings;
        const leagueTeams = teamsResponse.data.teams;
        const myTeams = myTeamsResponse.data.data.teams;

        // Match team IDs to their actual names
        const teamMap = new Map(
          leagueTeams.map((team) => [team.id, team.name])
        );

        // Identify the logged-in user's teams
        const currentUserTeamIds = new Set(
          myTeams.map((team) => team.id)
        );

        // Combine the standings data with the team names
        const formattedStandings = leagueStandings.map(
          (team, index) => ({
            position: index + 1,
            teamId: team.teamId,
            team: teamMap.get(team.teamId) || "Unknown team",
            played: team.played,
            wins: team.won,
            draws: team.drawn,
            losses: team.lost,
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
  }, []);

  return (
    <section className="league-standings">
      <div className="section-heading">
        <div>
          <h2>League Standings</h2>
          <p>Current {leagueName || "league"} table</p>
        </div>

        <Link to="/standings" className="view-all-btn">
          Full table
        </Link>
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
                  <td className="standings-team-name">
                    {team.team}
                  </td>
                  <td>{team.played}</td>
                  <td>{team.wins}</td>
                  <td>{team.draws}</td>
                  <td>{team.losses}</td>
                  <td className="standings-points">
                    {team.points}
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

export default LeagueStandings;