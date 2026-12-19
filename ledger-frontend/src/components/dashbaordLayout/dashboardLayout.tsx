import { NavLink, Outlet } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/context/AuthContext";


const links = [
  { name: "Payments", path: "/payments" },
  { name: "Transactions", path: "/transactions" },
  { name: "Settings", path: "/settings" },
];

const DashboardLayout = () => {
  const { logout } = useAuth();

  return (
    <div className="flex min-h-screen bg-slate-50">
      <aside className="w-64 border-r bg-[#12213D] p-5">
      
        <nav className="flex flex-col gap-2">
          {links.map((link) => (
            <NavLink
              key={link.path}
              to={link.path}
              className={({ isActive }) =>
                `rounded-lg px-4 py-3 text-sm ${
                  isActive
                    ? "bg-[#263C64] text-white"
                    : "text-gray-600 hover:bg-gray-100"
                }`
              }
            >
              {link.name}
            </NavLink>
          ))}
        </nav>

        <Button
          variant="outline"
          className="mt-8 w-full"
          onClick={logout}
        >
          Logout
        </Button>
      </aside>

      <main className="flex-1 p-8">
        <Outlet />
      </main>
    </div>
  );
};

export default DashboardLayout;