import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useApp } from "../context/AppContext";

const COLORS = ["#FF6B6B","#FFD93D","#6BCB77","#4D96FF","#B388FF","#FF80AB"];

export default function Club() {
  const { user, createClub } = useApp();
  const [clubName, setClubName] = useState("");
  const [memberName, setMemberName] = useState("");
  const [members, setMembers] = useState([]);
  const navigate = useNavigate();

  // Auto-add the logged-in user as first member
  const allMembers = [
    { id: user?.id, name: user?.name, color: COLORS[0] },
    ...members,
  ];

  const addMember = () => {
    if (!memberName.trim()) return;
    setMembers(prev => [
      ...prev,
      { id: crypto.randomUUID(), name: memberName, color: COLORS[prev.length + 1] }
    ]);
    setMemberName("");
  };

  const handleCreate = () => {
    if (!clubName.trim() || allMembers.length < 2) return;
    createClub(clubName, allMembers);
    navigate("/scan");
  };

  return (
    <div style={{ padding: 40 }}>
      <h2>Create Your Club</h2>
      <input value={clubName} onChange={e => setClubName(e.target.value)} placeholder="Club name e.g. Flat 4B" />

      <h3>Members</h3>
      {allMembers.map(m => <div key={m.id}>👤 {m.name}</div>)}

      <input value={memberName} onChange={e => setMemberName(e.target.value)} placeholder="Add roommate name" />
      <button onClick={addMember}>+ Add</button>

      <br /><br />
      <button onClick={handleCreate}>Create Club & Start Scanning →</button>
    </div>
  );
}