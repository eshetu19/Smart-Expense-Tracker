
import Sidebar from "./Sidebar";
import Header from "./Header";

function MainLayout({ children, title, description }) {
  return (
    <div className="min-h-screen bg-background">

      {/* Desktop Sidebar */}
      <Sidebar />

      {/* Main application area */}
      <div className="min-h-screen md:ml-60">

        {/* Shared Header */}
        <Header
          title={title}
          description={description}
        />

        {/* Page content */}
        <main className="px-4 py-6 md:px-8 md:py-8">
          {children}
        </main>

      </div>
    </div>
  );
}

export default MainLayout;
