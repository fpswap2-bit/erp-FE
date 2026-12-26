import { useEffect, useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import {Home,FileText,Wallet,CreditCard,Receipt,User,Users,Landmark,Menu,X,LogOut,} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuthStore } from "@/store/authStore";
import { ADMIN_ROLES, getPortalPath } from "@/routes/portal";
import logo from "@/assets/logo.svg";
import logo2 from "@/assets/logo2.png"

interface NavbarProps {
    collapsed: boolean;
}

const STUDENT_LINKS = [
    { label: "Home", to: "/student", icon: Home, end: true },
    { label: "SDF", to: "/student/enrollment", icon: FileText },
    { label: "Fee Structure", to: "/student/fee-structure", icon: Wallet },
    { label: "Pay Fees", to: "/student/pay-fees", icon: CreditCard },
    { label: "Receipts", to: "/student/receipts", icon: Receipt },
    { label: "Profile", to: "/student/profile", icon: User },
];

const ADMIN_LINKS = [
    { label: "Home", to: "/admin", icon: Home, end: true },
    { label: "Enrollment", to: "/admin/enrollment-records", icon: FileText },
    { label: "User Management", to: "/admin/users", icon: Users },
    { label: "Fee Plan", to: "/admin/fee-plan", icon: Wallet },
    { label: "Fee Structure", to: "/admin/fee-structure", icon: CreditCard },
    { label: "Fees Record", to: "/admin/fee-payment", icon: Receipt },
    { label: "Bank Details", to: "/admin/bank-account", icon: Landmark },
    { label: "Profile", to: "/admin/profile", icon: User },
];

export default function Navbar({ collapsed }: NavbarProps) {
    const { isAuthenticated, roles, logout } = useAuthStore();
    const navigate = useNavigate();

    const [mobileOpen, setMobileOpen] = useState(false);

    const isAdmin = (roles ?? []).some((r: string) =>
        (ADMIN_ROLES as string[]).includes(r)
    );

    const links = isAdmin ? ADMIN_LINKS : STUDENT_LINKS;

    useEffect(() => {
        setMobileOpen(false);
    }, [location.pathname]);

    const handleLogout = async () => {
        setMobileOpen(false);
        await logout?.();
        navigate("/login", { replace: true });
    };

    const linkClass = ({ isActive }: { isActive: boolean }) =>
        `group flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors
        ${
            isActive
                ? "bg-[#8e1b1b]/10 text-[#8e1b1b]"
                : "text-neutral-600 hover:bg-neutral-100 hover:text-[#8e1b1b]"
        }`;

    if (!isAuthenticated) return null;

    return (
        <>
            {/* Mobile overlay */}
            {mobileOpen && (
                <div
                    className="fixed inset-0 z-40 bg-black/30 lg:hidden"
                    onClick={() => setMobileOpen(false)}
                />
            )}

            {/* Mobile toggle */}
            <button
                onClick={() => setMobileOpen(true)}
                className="fixed left-4 top-2 z-30 rounded-md bg-white p-2 text-neutral-600 shadow lg:hidden"
                aria-label="Open navigation"
            >
                <Menu size={20} />
            </button>

            {/* Sidebar */}
            <aside
                className={`
                    fixed inset-y-0 left-0 z-50 flex flex-col
                    border-r border-neutral-200 bg-white
                    transition-all duration-300 ease-in-out
                    lg:relative lg:z-20 lg:translate-x-0
                    ${collapsed ? "lg:w-19" : "lg:w-64"}
                    ${mobileOpen ? "translate-x-0 w-64" : "-translate-x-full w-64"}
                `}
            >
                {/* Brand */}
                <div className="flex h-12 shrink-0 items-center justify-between border-b border-neutral-100 px-4">
                    {!collapsed && (
                        <Link to={getPortalPath(roles)}>
                            <img
                                src={logo}
                                alt="Surabhi Group of Institutions"
                                className="h-6 "
                            />
                        </Link>
                    )}

                    {collapsed && (
                        <Link to={getPortalPath(roles)} className="hidden lg:block mx-auto">
                            <img
                                src = {logo2}
                                alt="Surabhi Group"
                                className="h-6"
                            />
                        </Link>
                    )}

                    <button
                        onClick={() => setMobileOpen(false)}
                        className="rounded-md p-2 text-neutral-500 hover:bg-neutral-100 lg:hidden"
                    >
                        <X size={19} />
                    </button>
                </div>

                {/* Navigation */}
                <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-5">
                    <p
                        className={`mb-3 px-3 text-[11px] font-semibold uppercase tracking-wider text-neutral-400 ${
                            collapsed ? "lg:hidden" : ""
                        }`}
                    >
                        {isAdmin ? "Administration" : "Student Portal"}
                    </p>

                    {links.map(({ label, to, icon: Icon, end }) => (
                        <NavLink
                            key={to}
                            to={to}
                            end={end}
                            title={collapsed ? label : undefined}
                            onClick={() => setMobileOpen(false)}
                            className={linkClass}
                        >
                            <Icon size={19} className="shrink-0" />

                            <span className={collapsed ? "lg:hidden" : ""}>
                                {label}
                            </span>
                        </NavLink>
                    ))}
                </nav>

                {/* Logout */}
                <div className="shrink-0 border-t border-neutral-100 p-1.5">
                    <Button
                        onClick={handleLogout}
                        variant="default"
                        title={collapsed ? "Logout" : undefined}
                        className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-neutral-600 transition"
                    >
                        <LogOut size={19} className="shrink-0" />
                        <span className={collapsed ? "lg:hidden" : ""}>
                            Logout
                        </span>
                    </Button>
                </div>
            </aside>
        </>
    );
}
