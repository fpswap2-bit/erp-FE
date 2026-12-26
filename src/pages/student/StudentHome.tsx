import {
    ClipboardList,
    Layers,
    CreditCard,
    Receipt,
    UserRound,
} from "lucide-react";

import ServiceCard from "../../components/common/ServiceCard";

const services = [
    {
        title: "Registration",
        description:
            "Complete your student registration form and required details.",
        icon: ClipboardList,
        to: "/student/enrollment",
    },
    {
        title: "My Fees",
        description:
            "View semester-wise fee details, due dates and payment status.",
        icon: Layers,
        to: "/student/fees",
    },
    {
        title: "Pay Fees",
        description:
            "Continue or submit a fee payment.",
        icon: CreditCard,
        to: "/student/pay-fees",
    },
    {
        title: "Receipts",
        description:
            "Access verified fee receipts and download payment records.",
        icon: Receipt,
        to: "/student/receipts",
    },
    {
        title: "Profile",
        description:
            "View your personal, contact and academic information.",
        icon: UserRound,
        to: "/student/profile",
    },
];

export default function StudentHome() {
    return (
        <section>
            <div className="max-w-2xl">
                <p className="mb-3 text-xs font-bold uppercase tracking-[0.2em] text-[#1a237e]">
                    Student Services
                </p>
            </div>

            <div className="rounded-[40px] border-neutral-600 bg-lime-500/10 p-6 sm:p-10">
                <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                    {services.map((service) => (
                        <ServiceCard key={service.title} {...service} />
                    ))}
                </div>
            </div>
        </section>
    );
}
