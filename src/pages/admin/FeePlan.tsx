import { useCallback, useEffect, useState } from "react";
import { Search, RefreshCw, ChevronLeft, ChevronRight } from "lucide-react";
import { getFeePlans, type FeePlan } from "../../api/feePlan";
import FeePlanDialog from "@/components/fee-plan/FeePlanDialog";
import { currency } from "@/lib/feePlanUtils";

const PAGE_SIZE = 20;

export default function FeePlan() {
    const [plans, setPlans] = useState<FeePlan[]>([]);
    const [total, setTotal] = useState(0);
    const [search, setSearch] = useState("");
    const [academicYear, setAcademicYear] = useState("");
    const [branch, setBranch] = useState("");
    const [page, setPage] = useState(0);

    const [selectedName, setSelectedName] = useState<string | null>(null);

    const [loading, setLoading] = useState(false);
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
                    <span className="text-sm text-neutral-500">{total} records</span>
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
                                        onClick={() => setSelectedName(plan.name)}
                                        onKeyDown={e => {
                                            if (e.key === "Enter" || e.key === " ") {
                                                e.preventDefault();
                                                setSelectedName(plan.name);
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

            {selectedName && (
                <FeePlanDialog
                    key={selectedName}
                    planName={selectedName}
                    onClose={() => setSelectedName(null)}
                    onSaved={loadPlans}
                />
            )}
        </div>
    );
}