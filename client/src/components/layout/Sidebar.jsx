
import { NavLink } from "react-router-dom";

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
  LogOut
} from "lucide-react";

import logo from "../../assets/images/logooperch.jpg";


const navigationItems = [
  {
    label: "Dashboard",
    path: "/dashboard",
    icon: LayoutDashboard,
  },
  {
    label: "Transactions",
    path: "/transactions",
    icon: Receipt,
  },
  {
    label: "Analytics",
    path: "/analytics",
    icon: ChartPie,
  },
  {
    label: "Budgets",
    path: "/budgets",
    icon: Wallet,
  },
  {
    label: "Savings Goals",
    path: "/goals",
    icon: Goal,
  },
  {
    label: "Recurring",
    path: "/recurring",
    icon: Calendar,
  },
  {
    label: "Accounts",
    path: "/accounts",
    icon: Wallet,
  },
  {
    label: "Categories & Tags",
    path: "/category",
    icon: Tags,
  },
  {
    label: "Reports",
    path: "/reports",
    icon: FileText,
  },
];

function Sidebar() {
  return (
    <aside
      className="
        fixed left-0 top-0 z-40
        hidden h-screen w-60 shrink-0
        flex-col
        border-r border-border-default
        bg-surface
        px-5 py-6
        md:flex
      "
      aria-label="Main application sidebar"
    >
      
      <div className="mb-10">
        <NavLink
          to="/dashboard"
          className="flex items-center gap-3 rounded-md focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-navy-900"
          aria-label="Perch Finance Tracker - Dashboard"
        >
          <img
            src={logo}
            alt=""
            className="h-10 w-10 shrink-0 rounded-md object-contain"
          />

          <div className="min-w-0">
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
        className="min-h-0 flex-1 overflow-y-auto"
      >
        <ul className="space-y-1">
          {navigationItems.map((item) => {
            const Icon = item.icon;

            return (
              <li key={item.path}>
                <NavLink
                  to={item.path}
                  end
                  className={({ isActive }) =>
                    `
                      flex items-center gap-3
                      rounded-md px-3 py-2.5
                      text-sm font-medium
                      transition-colors duration-150
                      focus-visible:outline-2
                      focus-visible:outline-offset-2
                      focus-visible:outline-navy-900
                      ${
                        isActive
                          ? "bg-navy-900 text-white"
                          : "text-text-secondary hover:bg-surface-secondary hover:text-navy-900"
                      }
                    `
                  }
                >
                  <Icon
                    size={18}
                    strokeWidth={1.8}
                    className="shrink-0"
                    aria-hidden="true"
                  />

                  <span>{item.label}</span>
                </NavLink>
              </li>
            );
          })}
        </ul>
      </nav>

  
      <div className="mt-5 border-t border-border-default pt-5">
        <NavLink
          to="/settings"
          end
          className={({ isActive }) =>
            `
              flex items-center gap-3
              rounded-md px-3 py-2.5
              text-sm font-medium
              transition-colors duration-150
              focus-visible:outline-2
              focus-visible:outline-offset-2
              focus-visible:outline-navy-900
              ${
                isActive
                  ? "bg-navy-900 text-white"
                  : "text-text-secondary hover:bg-surface-secondary hover:text-navy-900"
              }
            `
          }
        >
          <Settings
            size={18}
            strokeWidth={1.8}
            aria-hidden="true"
          />

          <span>Settings</span>
        </NavLink>

        

<NavLink
          to="/logout"
          end
          className={({ isActive }) =>
            `
              flex items-center gap-3
              rounded-md px-3 py-2.5
              text-sm font-medium
              transition-colors duration-150
              focus-visible:outline-2
              focus-visible:outline-offset-2
              focus-visible:outline-navy-900
              ${
                isActive
                  ? "bg-navy-900 text-white"
                  : "text-text-secondary hover:bg-surface-secondary hover:text-navy-900"
              }
            `
          }
        >
          <LogOut
            size={18}
            strokeWidth={1.8}
            aria-hidden="true"
          />

          <span>Logout</span>
        </NavLink>


       
      </div>
    </aside>
  );
}

export default Sidebar;
