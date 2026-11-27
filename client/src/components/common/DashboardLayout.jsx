import Navbar from './Navbar.jsx';
import Sidebar from './Sidebar.jsx';

// Shared shell for Teacher and Parent dashboards (DRY).
export default function DashboardLayout({ navItems, navRight, children }) {
  return (
    <div className="min-h-screen">
      <Navbar right={navRight} />
      <div className="flex">
        <Sidebar items={navItems} />
        <main className="mx-auto w-full max-w-5xl space-y-6 p-4">{children}</main>
      </div>
    </div>
  );
}
