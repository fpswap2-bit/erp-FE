import { useCallback, useEffect, useState } from "react";
import {
Search,
RefreshCw,
Save,
ChevronLeft,
ChevronRight,
ChevronDown,
ChevronUp,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
Dialog,
DialogContent,
DialogDescription,
DialogHeader,
DialogTitle,
} from "@/components/ui/dialog";
import {
getFeePlans,
getFeePlan,
updateFeePlan,
type FeePlan,
type FeePlanDetails,
type FeePlanItem,
} from "../../api/feePlan";

const PAGE_SIZE = 20;

const currency = (value: number) =>
new Intl.NumberFormat("en-IN", {
style: "currency",
currency: "INR",
maximumFractionDigits: 0,
}).format(value || 0);

export default function FeePlan() {
const [plans, setPlans] = useState<FeePlan[]>([]);
const [total, setTotal] = useState(0);
const [search, setSearch] = useState("");
const [academicYear, setAcademicYear] = useState("");
const [branch, setBranch] = useState("");
const [page, setPage] = useState(0);

const [selected, setSelected] = useState<FeePlanDetails | null>(null);
const [items, setItems] = useState<FeePlanItem[]>([]);
const [expandedSemester, setExpandedSemester] = useState<string | null>(null);

const [loading, setLoading] = useState(false);
const [saving, setSaving] = useState(false);
const [error, setError] = useState("");

const loadPlans = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
        const result = await getFeePlans({
            search: search.trim() || undefined,
            academic_year: academicYear || undefined,
            branch: branch.trim() || undefined,
            start: page * PAGE_SIZE,
            page_length: PAGE_SIZE,
        });

        setPlans(result.records);
        setTotal(result.total);
    } catch (err: any) {
        setError(err.response?.data?.message || "Unable to load fee plans.");
    } finally {
        setLoading(false);
    }
}, [search, academicYear, branch, page]);

useEffect(() => {
    loadPlans();
}, [loadPlans]);

const openPlan = async (name: string) => {
    setError("");
    setExpandedSemester(null);

    try {
        const result = await getFeePlan(name);
        setSelected(result);
        setItems(result.items.map(item => ({ ...item })));
    } catch (err: any) {
        setError(err.response?.data?.message || "Unable to load fee plan.");
    }
};

const updateItem = (
    index: number,
    field: "amount" | "override_reason",
    value: string
) => {
    setItems(current =>
        current.map((item, i) =>
            i === index
                ? {
                    ...item,
                    [field]: field === "amount" ? Number(value) : value,
                }
                : item
        )
    );
};

const totalAmount = items.reduce(
    (sum, item) => sum + (Number(item.amount) || 0),
    0
);

const totalPayable = items.reduce(
    (sum, item) =>
        sum + (Number(item.amount) || 0) + (Number(item.late_fine) || 0),
    0
);

const savePlan = async () => {
    if (!selected) return;

    setSaving(true);
    setError("");

    try {
        await updateFeePlan(
            selected.name,
            items.map(({ name, amount, override_reason }) => ({
                name,
                amount,
                override_reason,
            }))
        );

        const refreshed = await getFeePlan(selected.name);
        setSelected(refreshed);
        setItems(refreshed.items.map(item => ({ ...item })));
        await loadPlans();
    } catch (err: any) {
        setError(err.response?.data?.message || "Unable to save fee plan.");
    } finally {
        setSaving(false);
    }
};

const resetFilters = () => {
    setSearch("");
    setAcademicYear("");
    setBranch("");
    setPage(0);
};

return (
    <div className="space-y-6 text-neutral-800">
        <div>
            <h1 className="font-serif text-3xl font-bold tracking-tight text-gray-900">
                Fee Plans
            </h1>
            <p className="mt-1 text-sm text-neutral-500">
                Review student fee plans and manage semester fee overrides.
            </p>
        </div>

        {error && (
            <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                {error}
            </div>
        )}

        {/* Filters */}
        <div className="rounded-xl border border-neutral-200 bg-white p-4">
            <div className="grid gap-3 md:grid-cols-4">
                <div className="relative md:col-span-2">
                    <Search className="absolute left-3 top-3 h-4 w-4 text-neutral-400" />
                    <input
                        value={search}
                        onChange={e => {
                            setSearch(e.target.value);
                            setPage(0);
                        }}
                        placeholder="Search student or enrollment number"
                        className="w-full rounded-lg border border-neutral-200 py-2.5 pl-9 pr-3 text-sm outline-none focus:border-[#8e1b1b]"
                    />
                </div>

                <input
                    value={academicYear}
                    onChange={e => {
                        setAcademicYear(e.target.value);
                        setPage(0);
                    }}
                    placeholder="Academic Year"
                    className="rounded-lg border border-neutral-200 px-3 py-2.5 text-sm outline-none focus:border-[#8e1b1b]"
                />

                <input
                    value={branch}
                    onChange={e => {
                        setBranch(e.target.value);
                        setPage(0);
                    }}
                    placeholder="Branch"
                    className="rounded-lg border border-neutral-200 px-3 py-2.5 text-sm outline-none focus:border-[#8e1b1b]"
                />

                <button
                    onClick={resetFilters}
                    className="flex items-center justify-center gap-2 rounded-lg border border-neutral-200 px-3 py-2 text-sm text-neutral-600 hover:bg-neutral-50"
                >
                    <RefreshCw size={15} />
                    Reset filters
                </button>
            </div>
        </div>

        {/* Student Fee Plan List */}
        <div className="overflow-hidden rounded-xl border border-neutral-200 bg-white">
            <div className="flex items-center justify-between border-b border-neutral-100 px-5 py-4">
                <h2 className="font-semibold">Student Fee Plans</h2>
                <span className="text-sm text-neutral-500">
                    {total} records
                </span>
            </div>

            <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                    <thead className="bg-neutral-50 text-xs uppercase text-neutral-500">
                        <tr>
                            <th className="px-5 py-3">Student</th>
                            <th className="px-5 py-3">Enrollment No.</th>
                            <th className="px-5 py-3">Academic Year</th>
                            <th className="px-5 py-3">Branch</th>
                            <th className="px-5 py-3 text-right">Total</th>
                        </tr>
                    </thead>

                    <tbody className="divide-y divide-neutral-100">
                        {loading ? (
                            <tr>
                                <td colSpan={5} className="px-5 py-10 text-center text-neutral-500">
                                    Loading fee plans...
                                </td>
                            </tr>
                        ) : plans.length === 0 ? (
                            <tr>
                                <td colSpan={5} className="px-5 py-10 text-center text-neutral-500">
                                    No fee plans found.
                                </td>
                            </tr>
                        ) : (
                            plans.map(plan => (
                                <tr
                                    key={plan.name}
                                    onClick={() => openPlan(plan.name)}
                                    onKeyDown={e => {
                                        if (e.key === "Enter" || e.key === " ") {
                                            e.preventDefault();
                                            openPlan(plan.name);
                                        }
                                    }}
                                    tabIndex={0}
                                    role="button"
                                    className="cursor-pointer transition-colors hover:bg-red-50/50 focus-visible:bg-red-50/50 focus-visible:outline-none"
                                >
                                    <td className="px-5 py-4 font-medium">
                                        {plan.student_name || plan.student}
                                    </td>
                                    <td className="px-5 py-4 text-neutral-600">
                                        {plan.enrollment_number || "—"}
                                    </td>
                                    <td className="px-5 py-4">{plan.academic_year}</td>
                                    <td className="px-5 py-4">{plan.branch}</td>
                                    <td className="px-5 py-4 text-right font-medium">
                                        {currency(plan.total_amount)}
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>

            <div className="flex items-center justify-between border-t border-neutral-100 px-5 py-3">
                <span className="text-xs text-neutral-500">
                    Showing {total ? page * PAGE_SIZE + 1 : 0}–
                    {Math.min((page + 1) * PAGE_SIZE, total)} of {total}
                </span>

                <div className="flex gap-2">
                    <button
                        disabled={page === 0 || loading}
                        onClick={() => setPage(p => p - 1)}
                        className="rounded-lg border p-2 disabled:opacity-30"
                    >
                        <ChevronLeft size={16} />
                    </button>

                    <button
                        disabled={(page + 1) * PAGE_SIZE >= total || loading}
                        onClick={() => setPage(p => p + 1)}
                        className="rounded-lg border p-2 disabled:opacity-30"
                    >
                        <ChevronRight size={16} />
                    </button>
                </div>
            </div>
        </div>

        {/* Fee Plan Dialog */}
        <Dialog
            open={!!selected}
            onOpenChange={open => {
                if (!open) {
                    setSelected(null);
                    setExpandedSemester(null);
                }
            }}
        >
            <DialogContent className="flex max-h-[90vh] w-[92vw] max-w-none flex-col gap-0 overflow-hidden p-0 sm:max-w-none md:w-[66vw]">
                {selected && (
                    <>
                        <DialogHeader className="border-b px-6 py-5 text-left">
                            <DialogTitle className="text-xl font-semibold">
                                Manage Fee Plan
                            </DialogTitle>
                            <DialogDescription>
                                {selected.name}
                            </DialogDescription>
                        </DialogHeader>

                        <div className="flex-1 space-y-6 overflow-y-auto p-6">
                            {/* Student Details */}
                            <div className="grid grid-cols-2 gap-4 rounded-xl border border-neutral-200 p-4 text-sm md:grid-cols-3">
                                <div>
                                    <p className="text-xs text-neutral-500">Student</p>
                                    <p className="mt-1 font-medium">{selected.student}</p>
                                </div>

                                <div>
                                    <p className="text-xs text-neutral-500">Academic Year</p>
                                    <p className="mt-1 font-medium">{selected.academic_year}</p>
                                </div>

                                <div>
                                    <p className="text-xs text-neutral-500">Branch</p>
                                    <p className="mt-1 font-medium">{selected.branch}</p>
                                </div>

                                <div className="col-span-2 md:col-span-3">
                                    <p className="text-xs text-neutral-500">Fee Structure</p>
                                    <p className="mt-1 font-medium">{selected.fee_structure}</p>
                                </div>
                            </div>

                            {/* Semester List */}
                            <div className="space-y-3">
                                <div>
                                    <h3 className="font-semibold">Semester Breakdown</h3>
                                    <p className="mt-1 text-xs text-neutral-500">
                                        Expand a semester to view its fee components and manage overrides.
                                    </p>
                                </div>

                                {items.map((item, index) => {
                                    const isExpanded = expandedSemester === item.name;
                                    const payable =
                                        (Number(item.amount) || 0) +
                                        (Number(item.late_fine) || 0);

                                    return (
                                        <div
                                            key={item.name}
                                            className="overflow-hidden rounded-xl border border-neutral-200"
                                        >
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    setExpandedSemester(isExpanded ? null : item.name)
                                                }
                                                className="flex w-full items-center justify-between gap-3 p-4 text-left transition hover:bg-neutral-50"
                                            >
                                                <div>
                                                    <div className="flex flex-wrap items-center gap-2">
                                                        <span className="font-semibold">
                                                            Semester {item.semester_no}
                                                        </span>

                                                        <span className={`rounded-full px-2.5 py-1 text-xs ${
                                                            item.overridden
                                                                ? "bg-amber-50 text-amber-700"
                                                                : "bg-neutral-100 text-neutral-600"
                                                        }`}>
                                                            {item.overridden ? "Overridden" : "Default"}
                                                        </span>
                                                    </div>

                                                    <p className="mt-1 text-xs text-neutral-500">
                                                        {item.period}
                                                    </p>
                                                </div>

                                                <div className="flex items-center gap-3">
                                                    <span className="text-sm font-semibold">
                                                        {currency(payable)}
                                                    </span>
                                                    {isExpanded ? (
                                                        <ChevronUp size={18} />
                                                    ) : (
                                                        <ChevronDown size={18} />
                                                    )}
                                                </div>
                                            </button>

                                            {isExpanded && (
                                                <div className="space-y-4 border-t border-neutral-100 bg-neutral-50/60 p-4">
                                                    <div>
                                                        <h4 className="mb-3 text-xs font-semibold uppercase tracking-wide text-neutral-500">
                                                            Fee Components
                                                        </h4>

                                                        <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
                                                            {[
                                                                ["Tuition Fees", item.tuition_fees],
                                                                ["Development Fees", item.development_fees],
                                                                ["Library Fees", item.library_fees],
                                                                ["Fixed Late Fees", item.late_fees],
                                                            ].map(([label, value]) => (
                                                                <div
                                                                    key={String(label)}
                                                                    className="rounded-lg border border-neutral-200 bg-white p-3"
                                                                >
                                                                    <p className="text-xs text-neutral-500">
                                                                        {label}
                                                                    </p>
                                                                    <p className="mt-1 font-medium">
                                                                        {currency(Number(value) || 0)}
                                                                    </p>
                                                                </div>
                                                            ))}
                                                        </div>
                                                    </div>

                                                    <div className="grid grid-cols-2 gap-3">
                                                        <div className="rounded-lg border border-neutral-200 bg-white p-3">
                                                            <p className="text-xs text-neutral-500">Due Date</p>
                                                            <p className="mt-1 font-medium">
                                                                {item.due_date || "Not configured"}
                                                            </p>
                                                        </div>

                                                        <div className="rounded-lg border border-neutral-200 bg-white p-3">
                                                            <p className="text-xs text-neutral-500">Fine Per Day</p>
                                                            <p className="mt-1 font-medium">
                                                                {currency(item.fine_per_day)}
                                                            </p>
                                                        </div>
                                                    </div>

                                                    <div className="space-y-3 rounded-lg border border-neutral-200 bg-white p-4">
                                                        <h4 className="text-xs font-semibold uppercase tracking-wide text-neutral-500">
                                                            Fee Management
                                                        </h4>

                                                        <div className="grid grid-cols-2 gap-3 text-sm">
                                                            <div>
                                                                <p className="mb-1 text-xs text-neutral-500">
                                                                    Default Base Amount
                                                                </p>
                                                                <p className="font-medium">
                                                                    {currency(item.default_amount)}
                                                                </p>
                                                            </div>

                                                            <div>
                                                                <label className="mb-1 block text-xs text-neutral-500">
                                                                    Current Base Amount (₹)
                                                                </label>
                                                                <input
                                                                    type="number"
                                                                    min="0"
                                                                    step="0.01"
                                                                    value={item.amount}
                                                                    onChange={e =>
                                                                        updateItem(index, "amount", e.target.value)
                                                                    }
                                                                    className="w-full rounded-lg border border-neutral-200 px-3 py-2 outline-none focus:border-[#8e1b1b]"
                                                                />
                                                            </div>
                                                        </div>

                                                        {Number(item.amount) !== Number(item.default_amount) && (
                                                            <div>
                                                                <label className="mb-1 block text-xs text-red-600">
                                                                    (Mandatory) Override Reason
                                                                </label>
                                                                <textarea
                                                                    value={item.override_reason || ""}
                                                                    onChange={e =>
                                                                        updateItem(index, "override_reason", e.target.value)
                                                                    }
                                                                    rows={2}
                                                                    placeholder="Explain why this amount is different..."
                                                                    className="w-full rounded-lg border border-neutral-200 bg-amber-100 px-3 py-2 text-sm outline-none focus:border-[#8e1b1b]"
                                                                />
                                                            </div>
                                                        )}

                                                        <div className="space-y-2 border-t border-neutral-100 pt-3 text-sm">
                                                            <div className="flex justify-between">
                                                                <span className="text-neutral-500">
                                                                    Accumulated Late Fine ({item.late_days} days)
                                                                </span>
                                                                <span className="font-medium">
                                                                    {currency(item.late_fine)}
                                                                </span>
                                                            </div>

                                                            <div className="flex justify-between border-t pt-2">
                                                                <span className="font-semibold">
                                                                    Total Payable
                                                                </span>
                                                                <span className="text-lg font-semibold text-[#8e1b1b]">
                                                                    {currency(payable)}
                                                                </span>
                                                            </div>
                                                        </div>
                                                    </div>
                                                </div>
                                            )}
                                        </div>
                                    );
                                })}
                            </div>

                            {/* Fee Plan Summary */}
                            <div className="space-y-2 rounded-xl bg-neutral-50 p-4">
                                <div className="flex items-center justify-between text-sm">
                                    <span className="text-neutral-600">Total Base Fee</span>
                                    <span className="font-medium">{currency(totalAmount)}</span>
                                </div>

                                <div className="flex items-center justify-between text-sm">
                                    <span className="text-neutral-600">Total Late Fine</span>
                                    <span className="font-medium">
                                        {currency(totalPayable - totalAmount)}
                                    </span>
                                </div>

                                <div className="flex items-center justify-between border-t border-neutral-200 pt-3">
                                    <span className="font-semibold">Total Payable</span>
                                    <span className="text-xl font-semibold text-[#8e1b1b]">
                                        {currency(totalPayable)}
                                    </span>
                                </div>
                            </div>
                        </div>

                        <div className="flex justify-end gap-3 border-t px-6 py-4">
                            <button
                                onClick={() => setSelected(null)}
                                className="rounded-lg border px-4 py-2 text-sm hover:bg-neutral-50"
                            >
                                Close
                            </button>

                            <Button
                                onClick={savePlan}
                                disabled={saving}
                            >
                                <Save size={15} />
                                {saving ? "Saving..." : "Save Changes"}
                            </Button>
                        </div>
                    </>
                )}
            </DialogContent>
        </Dialog>
    </div>
);
}