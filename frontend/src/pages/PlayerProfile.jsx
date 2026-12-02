import { User, Mail, Shield, CalendarDays, Users } from "lucide-react";
import { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import api from "../services/api";

function PlayerProfile() {
  const { user } = useAuth();

  const [teams, setTeams] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchTeams = async () => {
      try {
        const response = await api.get("/team/my-teams");
        setTeams(response.data.data.teams);
      } catch (error) {
        console.error("Error fetching profile teams:", error);
        setError("Unable to load your team information.");
      } finally {
        setLoading(false);
      }
    };

    fetchTeams();
  }, []);

  // Format the user's role for display
  const formattedRole = user?.role
    ? user.role.charAt(0) + user.role.slice(1).toLowerCase()
    : "Member";

  // Format the account creation date if available
  const joinedDate = user?.createdAt
    ? new Date(user.createdAt).toLocaleDateString("en-IE", {
        month: "long",
        year: "numeric",
      })
    : "Not available";

  return (
    <div className="player-profile">
      <div className="profile-heading">
        <h1>My Profile</h1>
        <p>View your personal and team information.</p>
      </div>

      <div className="profile-card">
        <div className="profile-avatar">
          <User size={40} />
        </div>

        <h2>{user?.name || "User"}</h2>

        <p className="profile-position">{formattedRole}</p>

        <span className="profile-team">
          {loading
            ? "Loading teams..."
            : teams.length > 0
              ? teams.map((team) => team.name).join(", ")
              : "No teams assigned"}
        </span>
      </div>

      <div className="profile-details">
        <h2>Personal Information</h2>

        <div className="profile-detail">
          <Mail size={19} />
          <div>
            <span>Email address</span>
            <p>{user?.email || "Not available"}</p>
          </div>
        </div>

        <div className="profile-detail">
          <Shield size={19} />
          <div>
            <span>Account role</span>
            <p>{formattedRole}</p>
          </div>
        </div>


        <div className="profile-detail">
          <CalendarDays size={19} />
          <div>
            <span>Joined</span>
            <p>{joinedDate}</p>
          </div>
        </div>

        {error && <p>{error}</p>}
      </div>
    </div>
  );
}

export default PlayerProfile;