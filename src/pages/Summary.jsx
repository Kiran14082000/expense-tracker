import { useNavigate } from "react-router-dom";
import { useApp } from "../context/AppContext";

export default function Summary() {
  const { bills, activeClub } = useApp();
  const navigate = useNavigate();

  if (!activeClub) {
    return (
      <div style={{ padding: 40 }}>
        <p>No club found.</p>
        <button onClick={() => navigate("/club")}>Create a Club</button>
      </div>
    );
  }

  if (!bills.length) {
    return (
      <div style={{ padding: 40 }}>
        <p>No bills scanned yet.</p>
        <button onClick={() => navigate("/scan")}>Scan a Bill</button>
      </div>
    );
  }

  // Calculate totals per member
  const totals = {};
  activeClub.members.forEach((m) => {
    totals[m.id] = 0;
  });

  bills.forEach((bill) => {
    bill.items.forEach((item, i) => {
      const a = bill.assignments[i];
      if (!a) return;

      if (a.type === "shared") {
        const share = item.price / activeClub.members.length;
        activeClub.members.forEach((m) => {
          totals[m.id] += share;
        });
      } else if (a.type === "mine" && a.owner) {
        totals[a.owner] += item.price;
      }
    });
  });

  return (
    <div style={{ padding: 40 }}>
      <h2>💰 Who Owes What</h2>

      {/* Totals at the top */}
      <div style={{ display: "flex", gap: 16, flexWrap: "wrap", marginBottom: 32 }}>
        {activeClub.members.map((m) => (
          <div
            key={m.id}
            style={{
              padding: "16px 24px",
              borderRadius: 12,
              background: m.color + "22",
              border: `2px solid ${m.color}`,
              minWidth: 140,
            }}
          >
            <div style={{ fontSize: 18, fontWeight: 700 }}>{m.name}</div>
            <div style={{ fontSize: 28, fontWeight: 900, color: m.color }}>
              ${(totals[m.id] || 0).toFixed(2)}
            </div>
          </div>
        ))}
      </div>

      {/* Bill breakdown */}
      <h3>Bill Breakdown</h3>
      {bills.map((bill, billIndex) => (
        <div key={billIndex} style={{ marginBottom: 24 }}>
          <p><strong>Date:</strong> {bill.date}</p>
          <table border="1" cellPadding="8" style={{ borderCollapse: "collapse", width: "100%" }}>
            <thead>
              <tr>
                <th>Item</th>
                <th>Price</th>
                <th>Assigned To</th>
              </tr>
            </thead>
            <tbody>
              {bill.items.map((item, i) => {
                const a = bill.assignments[i];
                let ownerLabel = "—";
                if (a && a.type === "shared") {
                  ownerLabel = "Everyone (split)";
                } else if (a && a.type === "mine" && a.owner) {
                  const found = bill.members.find((m) => m.id === a.owner);
                  ownerLabel = found ? found.name : "—";
                }
                return (
                  <tr key={i}>
                    <td>{item.name}</td>
                    <td>${Number(item.price).toFixed(2)}</td>
                    <td>{ownerLabel}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      ))}

      <button onClick={() => navigate("/scan")} style={{ marginTop: 16 }}>
        + Scan Another Bill
      </button>
    </div>
  );
}