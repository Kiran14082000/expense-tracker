import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useApp } from "../context/AppContext";

export default function Profile() {
  const { setUser } = useApp();
  const [name, setName] = useState("");
  const navigate = useNavigate();

  const handleSubmit = () => {
    if (!name.trim()) return;
    setUser({ id: crypto.randomUUID(), name });
    navigate("/club");
  };

  return (
    <div style={{ padding: 40 }}>
      <h2>Create Your Profile</h2>
      <input
        value={name}
        onChange={e => setName(e.target.value)}
        placeholder="Your name"
      />
      <button onClick={handleSubmit}>Continue →</button>
    </div>
  );
}