
import Sidebar from "./Sidebar";
import Header from "./Header";
import Navbar from "./Navbar";
import { useNotifications } from "../../context/NotificationContext";

function MainLayout({ children, title, description }) {
  const { unreadCount } = useNotifications();

  return (
    <div className="min-h-screen bg-canvas">
      <Sidebar />

      <div className="min-h-screen md:ml-20 lg:ml-60">
        <Header
          title={title}
          description={description}
          unreadCount={unreadCount}
        />

        <main className="px-4 pt-6 pb-24 md:px-8 md:py-8">
          {children}
        </main>
      </div>

      <Navbar />
    </div>
  );
}

export default MainLayout;
