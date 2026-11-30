import { useState } from "react";
import { Outlet, useLocation } from "react-router-dom";
import {
    PanelLeftClose,
    PanelLeftOpen,
    ChevronRight,
} from "lucide-react";

import Navbar from "@/components/navigation/Navbar";
import Footer from "@/components/navigation/Footer";
import { useAuthStore } from "@/store/authStore";

export default function PortalLayout() {
    const [collapsed, setCollapsed] = useState(false);

    const location = useLocation();
    const { roles } = useAuthStore();

    const isAdmin = roles?.some(role =>
        ["Admin", "System Manager"].includes(role)
    );

    const links = isAdmin
        ? [
            { label: "Home", to: "/admin" },
            { label: "Enrollment", to: "/admin/enrollment-records" },
            { label: "Fee Plan", to: "/admin/fee-plan" },
            { label: "Fee Structure", to: "/admin/fee-structure" },
            { label: "Fees Record", to: "/admin/fee-payment" },
            { label: "Bank Details", to: "/admin/bank-account" },
            { label: "Profile", to: "/admin/profile" },
        ]
        : [
            { label: "Home", to: "/student" },
            { label: "SDF", to: "/student/enrollment" },
            { label: "Fee Structure", to: "/student/fee-structure" },
            { label: "Pay Fees", to: "/student/pay-fees" },
            { label: "Receipts", to: "/student/receipts" },
            { label: "Profile", to: "/student/profile" },
        ];

    const currentPage = links.find(
        link =>
            link.to === location.pathname ||
            (link.to !== "/admin" &&
             link.to !== "/student" &&
             location.pathname.startsWith(link.to + "/"))
    )?.label ?? "Home";

    return (
        <div className="flex h-screen w-full overflow-hidden bg-amber-100/10">

            <Navbar collapsed={collapsed} />

            <div className="flex min-w-0 flex-1 flex-col">

                {/* Topbar */}
                <header className="z-10 flex h-12 shrink-0 items-center justify-between border-b border-neutral-200 bg-white px-4 sm:px-6">

                    <div className="flex items-center gap-4">

                        <button
                            onClick={() => setCollapsed(prev => !prev)}
                            className="rounded-md p-2 text-neutral-500 transition hover:bg-neutral-100 hover:text-[#8e1b1b]"
                        >
                            {collapsed
                                ? <PanelLeftOpen size={20} />
                                : <PanelLeftClose size={20} />
                            }
                        </button>

                        <div className="flex items-center gap-2 text-sm">
                            <span className="text-neutral-400">
                                {isAdmin ? "Admin Workspace" : "Student Portal"}
                            </span>

                            <ChevronRight size={15} className="text-neutral-400" />

                            <span className="font-semibold text-neutral-800">
                                {currentPage}
                            </span>
                        </div>
                    </div>

                    <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#8e1b1b]/10 text-sm font-semibold text-[#8e1b1b]">
                        {isAdmin ? "A" : "S"}
                    </div>

                </header>

                {/* Main content */}
                <main className="min-h-0 flex-1 overflow-y-auto p-2 md:p-4">
                    <Outlet />
                </main>

                <Footer />

            </div>
        </div>
    );
}