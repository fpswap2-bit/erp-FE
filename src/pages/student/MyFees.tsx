import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
    CalendarDays,
    Clock3,
    IndianRupee,
    ReceiptText,
    RefreshCw,
    Wallet,
    AlertCircle,
    ArrowRight,
} from "lucide-react";

import { getMyFeeOverview } from "@/api/studentFee";
import type {
    MyFeeOverview,
    MyFeeItem,
    MyFeePlan,
} from "@/api/studentFee";

import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
    Card,
    CardContent,
} from "@/components/ui/card";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";

const currency = (value: number) =>
    new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: "INR",
        maximumFractionDigits: 0,
    }).format(value || 0);

const formatDate = (value?: string | null) => {
    if (!value) return "Not specified";

    return new Date(value).toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric",
    });
};

function PaymentStatus({ item }: { item: MyFeeItem }) {
    const status = item.payment?.status;

    if (status === "Verified") {
        return (
            <Badge className="border border-green-200 bg-green-50 text-green-700 hover:bg-green-50">
                Paid
            </Badge>
        );
    }

    if (status === "Pending Verification") {
        return (
            <Badge className="border border-amber-200 bg-amber-50 text-amber-700 hover:bg-amber-50">
                Verification Pending
            </Badge>
        );
    }

    if (status === "Rejected") {
        return (
            <Badge className="border border-red-200 bg-red-50 text-red-700 hover:bg-red-50">
                Payment Rejected
            </Badge>
        );
    }

    return (
        <Badge className="border border-neutral-200 bg-neutral-100 text-neutral-600 hover:bg-neutral-100">
            Unpaid
        </Badge>
    );
}

function FeeRow({
    label,
    value,
}: {
    label: string;
    value: number;
}) {
    return (
        <div className="flex items-center justify-between gap-4 border-b border-neutral-100 py-3 last:border-0">
            <span className="text-sm text-neutral-600">{label}</span>
            <span className="text-sm font-medium text-neutral-900">
                {currency(value)}
            </span>
        </div>
    );
}

export default function MyFees() {
    const navigate = useNavigate();

    const [overview, setOverview] = useState<MyFeeOverview | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [selected, setSelected] = useState<{
        plan: MyFeePlan;
        item: MyFeeItem;
    } | null>(null);

    const fetchOverview = useCallback(async () => {
        try {
            setLoading(true);
            setError("");

            const result = await getMyFeeOverview();
            setOverview(result);
        } catch (err: any) {
            setError(
                err?.response?.data?.exception ||
                err?.response?.data?.message ||
                "Unable to load your fee details. Please try again."
            );
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchOverview();
    }, [fetchOverview]);

    const handlePayment = () => {
        if (!selected) return;

        const params = new URLSearchParams({
            fee_plan: selected.plan.name,
            semester: String(selected.item.semester_no),
        });

        navigate(`/student/pay-fees?${params.toString()}`);
    };

    if (loading) {
        return (
            <div className="flex min-h-75 items-center justify-center">
                <RefreshCw className="h-6 w-6 animate-spin text-[#8e1b1b]" />
            </div>
        );
    }

    if (error) {
        return (
            <Card className="rounded-2xl border-neutral-200 shadow-sm">
                <CardContent className="flex flex-col items-center py-12 text-center">
                    <AlertCircle className="mb-3 h-9 w-9 text-red-700" />
                    <p className="font-medium text-neutral-900">{error}</p>
                    <Button
                        onClick={fetchOverview}
                        className="mt-5 bg-[#8e1b1b] hover:bg-[#741515]"
                    >
                        Try Again
                    </Button>
                </CardContent>
            </Card>
        );
    }

    if (!overview?.plans?.length) {
        return (
            <section>
                <PageHeading />

                <Card className="rounded-2xl border-neutral-200 shadow-sm">
                    <CardContent className="flex flex-col items-center py-14 text-center">
                        <Wallet className="mb-4 h-10 w-10 text-neutral-400" />
                        <h2 className="text-lg font-semibold text-neutral-900">
                            No Fee Plans Available
                        </h2>
                        <p className="mt-2 max-w-md text-sm text-neutral-500">
                            Your fee plan will appear here once it has been
                            generated by the institute.
                        </p>
                    </CardContent>
                </Card>
            </section>
        );
    }

    return (
        <section className="space-y-8">
            <PageHeading />

            {overview.plans.map((plan) => (
                <div key={plan.name} className="space-y-5">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                        <div>
                            <h2 className="text-xl font-semibold text-neutral-900">
                                {plan.academic_year}
                            </h2>
                            <p className="mt-1 text-sm text-neutral-500">
                                {plan.branch}
                            </p>
                        </div>

                        <div className="rounded-xl border border-neutral-200 bg-white px-4 py-2">
                            <p className="text-xs text-neutral-500">
                                Total Base Fee
                            </p>
                            <p className="mt-1 font-semibold text-neutral-900">
                                {currency(plan.total_amount)}
                            </p>
                        </div>
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                        {plan.items.map((item) => (
                            <Card
                                key={item.semester_no}
                                onClick={() => setSelected({ plan, item })}
                                className="group cursor-pointer rounded-2xl border border-neutral-200 bg-white shadow-sm transition-all hover:-translate-y-0.5 hover:border-[#8e1b1b]/40 hover:shadow-md"
                            >
                                <CardContent className="p-5">
                                    <div className="flex items-start justify-between gap-3">
                                        <div>
                                            <p className="text-xs font-semibold uppercase tracking-wider text-neutral-400">
                                                Semester {item.semester_no}
                                            </p>
                                            <h3 className="mt-1 text-lg font-semibold text-neutral-900">
                                                {item.period || `Semester ${item.semester_no}`}
                                            </h3>
                                        </div>

                                        <PaymentStatus item={item} />
                                    </div>

                                    <div className="mt-6">
                                        <p className="text-xs text-neutral-500">
                                            Current Payable Amount
                                        </p>
                                        <p className="mt-1 text-2xl font-bold tracking-tight text-[#8e1b1b]">
                                            {currency(item.amount)}
                                        </p>
                                    </div>

                                    <div className="mt-5 flex items-center justify-between border-t border-neutral-100 pt-4">
                                        <div className="flex items-center gap-2 text-sm text-neutral-500">
                                            <CalendarDays className="h-4 w-4" />
                                            {formatDate(item.due_date)}
                                        </div>

                                        <span className="flex items-center gap-1 text-sm font-medium text-[#8e1b1b]">
                                            Details
                                            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                                        </span>
                                    </div>
                                </CardContent>
                            </Card>
                        ))}
                    </div>
                </div> 
            ))}

            <Dialog
                open={!!selected}
                onOpenChange={(open) => !open && setSelected(null)}
            >
                <DialogContent className="max-h-[85vh] w-[calc(100%-2rem)] max-w-lg overflow-y-auto rounded-2xl sm:max-w-none md:w-[66vw]">
                    {selected && (
                        <>
                            <DialogHeader>
                                <div className="flex flex-wrap items-center justify-between gap-3 pr-6">
                                    <div>
                                        <DialogTitle className="text-xl font-semibold text-neutral-900">
                                            Semester {selected.item.semester_no} Fee Details
                                        </DialogTitle>
                                        <DialogDescription className="mt-1">
                                            {selected.plan.academic_year} · {selected.plan.branch}
                                        </DialogDescription>
                                    </div>
                                    <PaymentStatus item={selected.item} />
                                </div>
                            </DialogHeader>

                            <div className="mt-3 space-y-6">
                                <div>
                                    <h3 className="mb-2 text-sm font-semibold text-neutral-900">
                                        Fee Particulars
                                    </h3>

                                    <div className="rounded-xl border border-neutral-200 px-4">
                                        <FeeRow
                                            label="Tuition Fees"
                                            value={selected.item.tuition_fees}
                                        />
                                        <FeeRow
                                            label="Development Fees"
                                            value={selected.item.development_fees}
                                        />
                                        <FeeRow
                                            label="Library Fees"
                                            value={selected.item.library_fees}
                                        />
                                        <FeeRow
                                            label="Fixed Late Fees"
                                            value={selected.item.late_fees}
                                        />
                                        <FeeRow
                                            label="Accumulated Late Fine"
                                            value={selected.item.late_fine}
                                        />
                                    </div>
                                </div>

                                <div className="rounded-xl border border-[#8e1b1b]/15 bg-[#8e1b1b]/5 p-4">
                                    <div className="flex items-center justify-between gap-3">
                                        <span className="text-sm font-medium text-neutral-700">
                                            Total Payable
                                        </span>
                                        <span className="text-2xl font-bold text-[#8e1b1b]">
                                            {currency(selected.item.amount)}
                                        </span>
                                    </div>
                                </div>

                                <div className="grid gap-4 rounded-xl bg-neutral-50 p-4 sm:grid-cols-2">
                                    <div>
                                        <p className="text-xs text-neutral-500">
                                            Due Date
                                        </p>
                                        <p className="mt-1 flex items-center gap-2 text-sm font-medium text-neutral-900">
                                            <CalendarDays className="h-4 w-4 text-neutral-400" />
                                            {formatDate(selected.item.due_date)}
                                        </p>
                                    </div>

                                    <div>
                                        <p className="text-xs text-neutral-500">
                                            Fine Per Day
                                        </p>
                                        <p className="mt-1 flex items-center gap-2 text-sm font-medium text-neutral-900">
                                            <IndianRupee className="h-4 w-4 text-neutral-400" />
                                            {currency(selected.item.fine_per_day)}
                                        </p>
                                    </div>

                                    <div>
                                        <p className="text-xs text-neutral-500">
                                            Late Days
                                        </p>
                                        <p className="mt-1 flex items-center gap-2 text-sm font-medium text-neutral-900">
                                            <Clock3 className="h-4 w-4 text-neutral-400" />
                                            {selected.item.late_days}
                                        </p>
                                    </div>

                                    <div>
                                        <p className="text-xs text-neutral-500">
                                            Base Amount
                                        </p>
                                        <p className="mt-1 text-sm font-medium text-neutral-900">
                                            {currency(selected.item.base_amount)}
                                        </p>
                                    </div>
                                </div>

                                {selected.item.payment && (
                                    <div className="rounded-xl border border-neutral-200 p-4">
                                        <div className="mb-3 flex items-center gap-2">
                                            <ReceiptText className="h-4 w-4 text-neutral-500" />
                                            <h3 className="text-sm font-semibold text-neutral-900">
                                                Latest Payment
                                            </h3>
                                        </div>

                                        <div className="space-y-2 text-sm">
                                            <div className="flex justify-between gap-3">
                                                <span className="text-neutral-500">
                                                    Transaction ID
                                                </span>
                                                <span className="break-all text-right font-medium text-neutral-900">
                                                    {selected.item.payment.transaction_id || "—"}
                                                </span>
                                            </div>

                                            <div className="flex justify-between gap-3">
                                                <span className="text-neutral-500">
                                                    Submitted Amount
                                                </span>
                                                <span className="font-medium text-neutral-900">
                                                    {currency(selected.item.payment.amount)}
                                                </span>
                                            </div>

                                            {selected.item.payment.remarks && (
                                                <div className="border-t border-neutral-100 pt-2">
                                                    <p className="text-neutral-500">
                                                        Remarks
                                                    </p>
                                                    <p className="mt-1 text-neutral-800">
                                                        {selected.item.payment.remarks}
                                                    </p>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                )}

                                <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
                                    <Button
                                        variant="outline"
                                        onClick={() => setSelected(null)}
                                    >
                                        Close
                                    </Button>

                                    {selected.item.payment?.status !== "Verified" &&
                                        selected.item.payment?.status !== "Pending Verification" && (
                                            <Button
                                                onClick={handlePayment}
                                                className="bg-[#8e1b1b] hover:bg-[#741515]"
                                            >
                                                Pay Fees
                                                <ArrowRight className="ml-2 h-4 w-4" />
                                            </Button>
                                        )}
                                </div>
                            </div>
                        </>
                    )}
                </DialogContent>
            </Dialog>
        </section>
    );
}

function PageHeading() {
    return (
        <div className="mb-8 max-w-2xl">
            <p className="mb-3 text-xs font-bold uppercase tracking-[0.2em] text-[#8e1b1b]">
                Student Services
            </p>

            <h1 className="text-3xl font-bold tracking-tight text-neutral-900 sm:text-4xl">
                My Fees
            </h1>

            <p className="mt-3 text-base text-neutral-500">
                View your semester-wise fee details, payment status and outstanding dues.
            </p>
        </div>
    );
}
