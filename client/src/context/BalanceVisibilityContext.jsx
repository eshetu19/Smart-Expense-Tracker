
import {
  createContext,
  useContext,
  useMemo,
  useState,
} from "react";

const BalanceVisibilityContext = createContext(null);

export function BalanceVisibilityProvider({ children }) {
  const [showBalances, setShowBalances] = useState(true);

  const toggleBalances = () => {
    setShowBalances((current) => !current);
  };

  const value = useMemo(
    () => ({
      showBalances,
      toggleBalances,
    }),
    [showBalances]
  );

  return (
    <BalanceVisibilityContext.Provider value={value}>
      {children}
    </BalanceVisibilityContext.Provider>
  );
}

export function useBalanceVisibility() {
  const context = useContext(BalanceVisibilityContext);

  if (!context) {
    throw new Error(
      "useBalanceVisibility must be used within BalanceVisibilityProvider"
    );
  }

  return context;
}
