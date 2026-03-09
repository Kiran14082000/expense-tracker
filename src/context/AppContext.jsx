import { createContext, useContext, useState } from "react";

const AppContext = createContext();

export function AppProvider({ children }) {
  const [user, setUser] = useState(null);         // logged-in user
  const [clubs, setClubs] = useState([]);          // list of clubs
  const [activeClub, setActiveClub] = useState(null);
  const [bills, setBills] = useState([]);          // all scanned bills

  const createClub = (name, members) => {
    const club = {
      id: crypto.randomUUID(),
      name,
      members, // array of { id, name, color }
    };
    setClubs(prev => [...prev, club]);
    setActiveClub(club);
    return club;
  };

  const addBill = (bill) => {
    setBills(prev => [...prev, bill]);
  };

  return (
    <AppContext.Provider value={{
      user, setUser,
      clubs, activeClub, setActiveClub, createClub,
      bills, addBill,
    }}>
      {children}
    </AppContext.Provider>
  );
}

export const useApp = () => useContext(AppContext);