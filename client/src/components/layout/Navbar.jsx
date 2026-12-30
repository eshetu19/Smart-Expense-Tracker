
import { useEffect, useState } from "react";
import { NavLink, useLocation, useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  Receipt,
  Plus,
  ChartPie,
  MoreHorizontal,
  Wallet,
  Goal,
  CalendarDays,
  Tags,
  Bell,
  Settings,
  X,
  LogOut,
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";

const primaryLinks = [
  {
    label: "Dashboard",
    path: "/dashboard",
    icon: LayoutDashboard,
    end: true,
  },
  {
    label: "Transactions",
    path: "/transactions",
    icon: Receipt,
  },
];

const moreLinks = [
  { label: "Budgets", path: "/budgets", icon: Wallet },
  { label: "Savings Goals", path: "/savings-goals", icon: Goal },
  { label: "Recurring", path: "/recurring-transactions", icon: CalendarDays },
  { label: "Accounts", path: "/accounts", icon: Wallet },
  { label: "Categories", path: "/categories", icon: Tags },
  { label: "Notifications", path: "/notifications", icon: Bell },
  { label: "Tags", path: "/tags", icon: Tags },
  { label: "Settings", path: "/settings", icon: Settings },
];

function Navbar() {
  const [isMoreOpen, setIsMoreOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const { logout } = useAuth();

  const isMoreActive = moreLinks.some(
    (link) =>
      location.pathname === link.path ||
      location.pathname.startsWith(`${link.path}/`)
  );

  useEffect(() => {
    setIsMoreOpen(false);
  }, [location.pathname]);

  function handleAddTransaction() {
    setIsMoreOpen(false);

    navigate("/transactions", {
      state: { openCreateTransaction: true },
    });
  }

  async function handleLogout() {
    setIsMoreOpen(false);

    try {
      await logout();
    } finally {
      navigate("/login", { replace: true });
    }
  }

  return (
    <nav
      aria-label="Mobile navigation"
      className="
        fixed
        inset-x-0
        bottom-0
        z-40
        border-t
        border-border-default
        bg-surface
        pb-[env(safe-area-inset-bottom)]
        md:hidden
      "
    >
      {isMoreOpen && (
        <>
          <button
            type="button"
            aria-label="Close more menu"
            onClick={() => setIsMoreOpen(false)}
            className="fixed inset-0 z-40 bg-navy-950/20"
          />

          <div
            id="mobile-more-menu"
            className="
              absolute
              inset-x-3
              bottom-full
              z-50
              mb-3
              rounded-lg
              border
              border-border-default
              bg-surface
              p-3
              shadow-lg
            "
          >
            <div className="mb-2 flex items-center justify-between px-2">
              <h2 className="text-sm font-semibold text-text-primary">
                More
              </h2>

              <button
                type="button"
                onClick={() => setIsMoreOpen(false)}
                aria-label="Close more menu"
                className="
                  flex
                  size-9
                  items-center
                  justify-center
                  rounded-default
                  text-text-secondary
                  hover:bg-canvas
                "
              >
                <X size={18} aria-hidden="true" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2">
              {moreLinks.map(({ label, path, icon: Icon }) => (
                <NavLink
                  key={path}
                  to={path}
                  onClick={() => setIsMoreOpen(false)}
                  className={({ isActive }) => `
                    flex
                    min-h-12
                    items-center
                    gap-2
                    rounded-default
                    px-3
                    text-sm
                    font-medium
                    transition-colors
                    ${
                      isActive
                        ? "bg-navy-50 text-navy-900"
                        : "text-text-secondary hover:bg-canvas hover:text-text-primary"
                    }
                  `}
                >
                  <Icon size={18} aria-hidden="true" />
                  <span>{label}</span>
                </NavLink>
              ))}

              <button
                type="button"
                onClick={handleLogout}
                className="
                  flex
                  min-h-12
                  items-center
                  gap-2
                  rounded-default
                  px-3
                  text-sm
                  font-medium
                  text-expense-dark
                  transition-colors
                  hover:bg-expense-subtle
                "
              >
                <LogOut size={18} aria-hidden="true" />
                <span>Logout</span>
              </button>
            </div>
          </div>
        </>
      )}

      <div className="grid min-h-16 grid-cols-5 items-center">
        {primaryLinks.map(({ label, path, icon: Icon, end }) => (
          <NavLink
            key={path}
            to={path}
            end={end}
            className={({ isActive }) => `
              flex
              min-w-0
              min-h-12
              flex-col
              items-center
              justify-center
              gap-1
              rounded-default
              whitespace-nowrap
              text-[9px]
              font-medium
              tracking-tight
              transition-colors
              ${
                isActive
                  ? "text-navy-900"
                  : "text-text-tertiary hover:text-text-primary"
              }
            `}
          >
            {({ isActive }) => (
              <>
                <Icon
                  size={21}
                  strokeWidth={isActive ? 2.4 : 1.8}
                  aria-hidden="true"
                />
                <span>{label}</span>
              </>
            )}
          </NavLink>
        ))}

        <button
          type="button"
          onClick={handleAddTransaction}
          aria-label="Add transaction"
          className="
            flex
            min-w-0
            min-h-12
            flex-col
            items-center
            justify-center
            gap-1
            whitespace-nowrap
            text-[9px]
            font-medium
            tracking-tight
            text-navy-900
          "
        >
          <span
            className="
              flex
              size-10
              items-center
              justify-center
              rounded-full
              bg-navy-900
              text-white
              shadow-sm
            "
          >
            <Plus size={23} strokeWidth={2.2} aria-hidden="true" />
          </span>
          <span>Add</span>
        </button>

        <NavLink
          to="/reports"
          className={({ isActive }) => `
            flex
            min-w-0
            min-h-12
            flex-col
            items-center
            justify-center
            gap-1
            rounded-default
            whitespace-nowrap
            text-[9px]
            font-medium
            tracking-tight
            transition-colors
            ${
              isActive
                ? "text-navy-900"
                : "text-text-tertiary hover:text-text-primary"
            }
          `}
        >
          {({ isActive }) => (
            <>
              <ChartPie
                size={21}
                strokeWidth={isActive ? 2.4 : 1.8}
                aria-hidden="true"
              />
              <span>Analytics</span>
            </>
          )}
        </NavLink>

        <button
          type="button"
          onClick={() => setIsMoreOpen((previous) => !previous)}
          aria-label="More navigation options"
          aria-expanded={isMoreOpen}
          aria-controls="mobile-more-menu"
          className={`
            flex
            min-w-0
            min-h-12
            flex-col
            items-center
            justify-center
            gap-1
            rounded-default
            whitespace-nowrap
            text-[9px]
            font-medium
            tracking-tight
            transition-colors
            ${
              isMoreOpen || isMoreActive
                ? "text-navy-900"
                : "text-text-tertiary hover:text-text-primary"
            }
          `}
        >
          {isMoreOpen ? (
            <X size={21} aria-hidden="true" />
          ) : (
            <MoreHorizontal size={21} aria-hidden="true" />
          )}
          <span>More</span>
        </button>
      </div>
    </nav>
  );
}

export default Navbar;
