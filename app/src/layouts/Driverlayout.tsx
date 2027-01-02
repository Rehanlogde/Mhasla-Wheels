import { readDriverToken } from "@/lib/adminFetch";
// src/layouts/AdminLayout.tsx
import { useEffect } from "react";
import { Outlet, useNavigate, useLocation, Link } from "react-router-dom";
import { Button } from "@/components/ui/button";

const navItems = [
    { label: "Customers booking", path: "/driver/bookings" },
    {label : "Payments", path : "/driver/payments"},
    {label : 'Scanner',  path : '/driver/scanner'}
];

export default function Driverlayout() {
    const navigate = useNavigate();
    const location = useLocation();

    // 🔐 Protect admin routes
    useEffect(() => {
        const token = readDriverToken();
        if (!token) {
            navigate("/driver/login");
        }
    }, [navigate]);

    const handleLogout = () => {
        localStorage.removeItem("DRIVER_TOKEN");
        localStorage.removeItem("Driver_token");
        window.location.href = "/driver/login";
    };

    return (
        <div className="glass-page min-h-screen bg-[#0A0A0A] text-white">
            {/* Admin Navbar */}
            <div className="glass-panel glass-header sticky top-0 bg-[#111] border-b border-gray-700 shadow-lg p-4 flex flex-col md:flex-row items-center justify-between gap-3 z-50">
                <div className="flex min-w-0 flex-col lg:flex-row items-center gap-4">
                    <h1 className="break-words text-2xl font-bold text-red-500">Captain Panel</h1>
                    <nav className="flex flex-wrap justify-center gap-2">
                        {navItems.map((item) => {
                            const isActive = location.pathname === item.path;
                            return (
                                <Link
                                    key={item.path}
                                    to={item.path}
                                    className={`px-3 py-1 rounded-md font-medium transition ${isActive
                                            ? "bg-red-600 text-white hover:bg-red-700"
                                            : "bg-gray-800 text-gray-300 hover:bg-gray-700"
                                        }`}
                                >
                                    {item.label}
                                </Link>
                            );
                        })}
                    </nav>
                </div>
                <Button variant="outline" onClick={handleLogout}>
                    Logout
                </Button>
            </div>

            {/* Page Content */}
            <div className="glass-dashboard-content">
                <Outlet />
            </div>
        </div>
    );
}
