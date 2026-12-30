
import { useNavigate, NavLink } from "react-router-dom";
import {
  LayoutDashboard,
  Receipt,
  ChartPie,
  Wallet,
  Goal,
  Calendar,
  Tags,
  FileText,
  Settings,
  LogOut,
  Bell,
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import logo from "../../assets/images/logooperch.jpg";

const navigationItems = [
  { label: "Dashboard", path: "/dashboard", icon: LayoutDashboard },
  { label: "Transactions", path: "/transactions", icon: Receipt },
  { label: "Notifications", path: "/notifications", icon: Bell },
  { label: "Analytics", path: "/reports", icon: ChartPie },
  { label: "Budgets", path: "/budgets", icon: Wallet },
  { label: "Savings Goals", path: "/savings-goals", icon: Goal },
  { label: "Recurring", path: "/recurring-transactions", icon: Calendar },
  { label: "Accounts", path: "/accounts", icon: Wallet },
  { label: "Categories", path: "/categories", icon: Tags },
  { label: "Tags", path: "/tags", icon: Tags },
];

function Sidebar() {
  const navigate = useNavigate();
  const { logout } = useAuth();

  const handleLogout = async () => {
    try {
      await logout();
    } finally {
      navigate("/login", { replace: true });
    }
  };

  const linkClasses = ({ isActive }) =>
    `
      flex
      min-h-10
      items-center
      justify-center
      gap-3
      rounded-md
      px-2
      py-2
      text-sm
      font-medium
      transition-colors
      duration-150
      focus-visible:outline-2
      focus-visible:outline-offset-2
      focus-visible:outline-navy-900
      lg:min-h-11
      lg:justify-start
      lg:px-3
      ${
        isActive
          ? "bg-navy-900 text-white"
          : "text-text-secondary hover:bg-surface-secondary hover:text-navy-900"
      }
    `;

  return (
    <aside
      className="
        fixed
        left-0
        top-0
        z-40
        hidden
        h-screen
        w-20
        shrink-0
        flex-col
        border-r
        border-border-default
        bg-surface
        px-3
        py-4
        md:flex
        lg:w-60
        lg:px-5
        lg:py-6
      "
      aria-label="Main application sidebar"
    >
      <div className="mb-5 lg:mb-10">
        <NavLink
          to="/dashboard"
          className="
            flex
            items-center
            justify-center
            gap-3
            rounded-md
            focus-visible:outline-2
            focus-visible:outline-offset-4
            focus-visible:outline-navy-900
            lg:justify-start
          "
          aria-label="Perch Finance Tracker - Dashboard"
          title="Perch Finance Tracker"
        >
          <img
            src={logo}
            alt=""
            className="h-9 w-9 shrink-0 rounded-md object-contain lg:h-10 lg:w-10"
          />

          <div className="hidden min-w-0 lg:block">
            <h1 className="text-lg font-bold leading-tight text-navy-900">
              Perch
            </h1>
            <p className="text-xs font-medium text-text-secondary">
              Finance Tracker
            </p>
          </div>
        </NavLink>
      </div>

      <nav
  aria-label="Main navigation"
  className="sidebar-nav-scroll min-h-0 flex-1 overflow-y-auto"
>
        <ul className="space-y-1">
          {navigationItems.map((item) => {
            const Icon = item.icon;

            return (
              <li key={item.path}>
                <NavLink
                  to={item.path}
                  end
                  aria-label={item.label}
                  title={item.label}
                  className={linkClasses}
                >
                  <Icon
                    size={19}
                    strokeWidth={1.8}
                    className="shrink-0"
                    aria-hidden="true"
                  />

                  <span className="hidden lg:block">
                    {item.label}
                  </span>
                </NavLink>
              </li>
            );
          })}
        </ul>
      </nav>

      <div className="mt-3 border-t border-border-default pt-3 lg:mt-5 lg:pt-5">
        <NavLink
          to="/settings"
          end
          aria-label="Settings"
          title="Settings"
          className={linkClasses}
        >
          <Settings
            size={19}
            strokeWidth={1.8}
            className="shrink-0"
            aria-hidden="true"
          />

          <span className="hidden lg:block">Settings</span>
        </NavLink>

        <button
          type="button"
          onClick={handleLogout}
          aria-label="Logout"
          title="Logout"
          className="
            flex
            min-h-10
            w-full
            items-center
            justify-center
            gap-3
            rounded-md
            px-2
            py-2
            text-sm
            font-medium
            text-text-secondary
            transition-colors
            duration-150
            hover:bg-expense-subtle
            hover:text-expense-dark
            focus-visible:outline-2
            focus-visible:outline-offset-2
            focus-visible:outline-navy-900
            lg:min-h-11
            lg:justify-start
            lg:px-3
          "
        >
          <LogOut
            size={19}
            strokeWidth={1.8}
            className="shrink-0"
            aria-hidden="true"
          />

          <span className="hidden lg:block">Logout</span>
        </button>
      </div>
    </aside>
  );
}

export default Sidebar;
