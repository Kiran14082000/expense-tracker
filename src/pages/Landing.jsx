import { useNavigate } from "react-router-dom";

export default function Landing() {
  const navigate = useNavigate();
  return (
    <div style={{ textAlign: "center", padding: "80px 20px" }}>
      <h1>🧾 SplitTab</h1>
      <p>Scan bills. Split smart. No drama.</p>
      <button onClick={() => navigate("/profile")}>Get Started</button>
    </div>
  );
}