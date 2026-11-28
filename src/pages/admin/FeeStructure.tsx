import { useCallback, useEffect, useState } from "react";
import { Search, RefreshCw, ChevronLeft, ChevronRight, Plus } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import {
    Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription,
} from "@/components/ui/dialog";
import {
    getFeeStructureOptions,
    getFeeStructures,
    type FeeStructure,
    type FeeStructureOptions,
} from "@/api/feeStructure";

const PAGE_SIZE = 20;

const currency = (value: number) =>
    new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: "INR",
        maximumFractionDigits: 0,
    }).format(Number(value) || 0);

const formatDate = (value?: string | null) =>
    value
        ? new Date(`${value}T00:00:00`).toLocaleDateString("en-IN", {
            day: "2-digit",
            month: "short",
            year: "numeric",
        })
        : "Not specified";

const getSemesterTotal = (item: FeeStructure["semester_fees"][number]) =>
    Number(item.tuition_fees) +
    Number(item.development_fees) +
    Number(item.library_fees) +
    Number(item.late_fees);

const getAnnualTotal = (semesters: FeeStructure["semester_fees"]) =>
    semesters.reduce((total, item) => total + getSemesterTotal(item), 0);

export default function FeeStructures() {
    const [records, setRecords] = useState<FeeStructure[]>([]);
    const [total, setTotal] = useState(0);
    const [options, setOptions] = useState<FeeStructureOptions>({
        branches: [],
        academic_years: [],
    });

    const [search, setSearch] = useState("");
    const [academicYear, setAcademicYear] = useState("");
    const [branch, setBranch] = useState("");
    const [page, setPage] = useState(0);
    const [selected, setSelected] = useState<FeeStructure | null>(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const navigate = useNavigate();

    const loadStructures = useCallback(async () => {
        setLoading(true);
        setError("");

        try {
            const result = await getFeeStructures({
                search: search.trim() || undefined,
                academic_year: academicYear || undefined,
                branch: branch || undefined,
                start: page * PAGE_SIZE,
                page_length: PAGE_SIZE,
            });

            setRecords(result.records);
            setTotal(result.total);
        } catch (err: any) {
            setError(err.response?.data?.message || "Unable to load fee structures.");
        } finally {
            setLoading(false);
        }
    }, [search, academicYear, branch, page]);

    useEffect(() => {
        getFeeStructureOptions()
            .then(setOptions)
            .catch(() => setError("Unable to load filter options."));
    }, []);

    useEffect(() => {
        loadStructures();
    }, [loadStructures]);

    const resetFilters = () => {
        setSearch("");
        setAcademicYear("");
        setBranch("");
        setPage(0);
    };

    return (
        <div className="space-y-6 text-neutral-800">

            {/* Header */}
            <div className="flex items-start justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-semibold">Fee Structures</h1>
                    <p className="mt-1 text-sm text-neutral-500">
                        View semester fee configurations for each branch and academic year.
                    </p>
                </div>

                <Button onClick={() => navigate("/admin/fee-structure/new")}>
                    <Plus size={16} className="mr-2" />
                    Create Fee Structure
                </Button>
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
                            placeholder="Search fee structure..."
                            className="w-full rounded-lg border border-neutral-200 py-2.5 pl-9 pr-3 text-sm outline-none focus:border-[#8e1b1b]"
                        />
                    </div>

                    <select
                        value={academicYear}
                        onChange={e => {
                            setAcademicYear(e.target.value);
                            setPage(0);
                        }}
                        className="rounded-lg border border-neutral-200 px-3 py-2.5 text-sm outline-none focus:border-[#8e1b1b]"
                    >
                        <option value="">All Academic Years</option>
                        {options.academic_years.map(year => (
                            <option key={year} value={year}>{year}</option>
                        ))}
                    </select>

                    <select
                        value={branch}
                        onChange={e => {
                            setBranch(e.target.value);
                            setPage(0);
                        }}
                        className="rounded-lg border border-neutral-200 px-3 py-2.5 text-sm outline-none focus:border-[#8e1b1b]"
                    >
                        <option value="">All Branches</option>
                        {options.branches.map(item => (
                            <option key={item} value={item}>{item}</option>
                        ))}
                    </select>

                    <Button variant="outline" onClick={resetFilters}>
                        <RefreshCw size={15} className="mr-2" />
                        Reset filters
                    </Button>
                </div>
            </div>

            {/* Fee Structure List */}
            <div className="overflow-hidden rounded-xl border border-neutral-200 bg-white">
                <div className="flex items-center justify-between border-b border-neutral-100 px-5 py-4">
                    <div>
                        <h2 className="font-semibold">Configured Fee Structures</h2>
                        <p className="mt-1 text-xs text-neutral-500">
                            Branch-wise semester fee configuration. Click a row to view details.
                        </p>
                    </div>
                    <span className="text-sm text-neutral-500">{total} records</span>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm">
                        <thead className="bg-neutral-50 text-xs uppercase text-neutral-500">
                            <tr>
                                <th className="px-5 py-3">Branch</th>
                                <th className="px-5 py-3">Academic Year</th>
                                <th className="px-5 py-3 text-right">Annual Fee Total</th>
                            </tr>
                        </thead>

                        <tbody className="divide-y divide-neutral-100">
                            {loading ? (
                                <tr>
                                    <td colSpan={3} className="px-5 py-10 text-center text-neutral-500">
                                        Loading fee structures...
                                    </td>
                                </tr>
                            ) : records.length === 0 ? (
                                <tr>
                                    <td colSpan={3} className="px-5 py-10 text-center text-neutral-500">
                                        No fee structures found.
                                    </td>
                                </tr>
                            ) : records.map(record => (
                                <tr
                                    key={record.name}
                                    role="button"
                                    tabIndex={0}
                                    onClick={() => setSelected(record)}
                                    onKeyDown={e => {
                                        if (e.key === "Enter" || e.key === " ") {
                                            e.preventDefault();
                                            setSelected(record);
                                        }
                                    }}
                                    className="cursor-pointer transition-colors hover:bg-neutral-50 focus:bg-neutral-50 focus:outline-none"
                                >
                                    <td className="px-5 py-4 font-medium">{record.branch}</td>
                                    <td className="px-5 py-4 text-neutral-600">
                                        {record.academic_year}
                                    </td>
                                    <td className="px-5 py-4 text-right font-semibold tabular-nums text-[#8e1b1b]">
                                        {currency(getAnnualTotal(record.semester_fees || []))}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                {/* Pagination */}
                <div className="flex items-center justify-between border-t border-neutral-100 px-5 py-3">
                    <span className="text-xs text-neutral-500">
                        Showing {total ? page * PAGE_SIZE + 1 : 0}
                        –{Math.min((page + 1) * PAGE_SIZE, total)} of {total}
                    </span>

                    <div className="flex gap-2">
                        <Button
                            variant="outline"
                            size="icon"
                            disabled={page === 0 || loading}
                            onClick={() => setPage(p => p - 1)}
                        >
                            <ChevronLeft size={16} />
                        </Button>
                        <Button
                            variant="outline"
                            size="icon"
                            disabled={(page + 1) * PAGE_SIZE >= total || loading}
                            onClick={() => setPage(p => p + 1)}
                        >
                            <ChevronRight size={16} />
                        </Button>
                    </div>
                </div>
            </div>

            {/* Semester Details Dialog */}
            <Dialog open={!!selected} onOpenChange={open => !open && setSelected(null)}>
                <DialogContent className="max-h-[85vh] w-[92vw] max-w-none overflow-y-auto sm:max-w-none md:w-[66vw]">
                    <DialogHeader>
                        <DialogTitle className="text-xl">
                            Fee Structure Details
                        </DialogTitle>
                        <DialogDescription>
                            {selected?.branch} · {selected?.academic_year}
                        </DialogDescription>
                    </DialogHeader>

                    {selected && (
                        <div className="space-y-5">
                            <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg bg-red-50/70 p-4">
                                <div>
                                    <p className="text-sm text-neutral-500">Annual Fee Total</p>
                                    <p className="text-2xl font-semibold text-[#8e1b1b]">
                                        {currency(getAnnualTotal(selected.semester_fees || []))}
                                    </p>
                                </div>
                                <span className="rounded-full bg-white px-3 py-1.5 text-xs font-medium text-neutral-600 ring-1 ring-neutral-200">
                                    {selected.semester_fees?.length || 0} Semesters Configured
                                </span>
                            </div>

                            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                                {(selected.semester_fees || [])
                                    .slice()
                                    .sort((a, b) => Number(a.semester) - Number(b.semester))
                                    .map(item => (
                                        <div
                                            key={item.name || item.semester}
                                            className="overflow-hidden rounded-xl border border-neutral-200 bg-white"
                                        >
                                            <div className="flex items-center justify-between border-b border-neutral-100 px-4 py-3">
                                                <h3 className="font-semibold">
                                                    Semester {item.semester}
                                                </h3>
                                                <span className="font-semibold text-[#8e1b1b]">
                                                    {currency(getSemesterTotal(item))}
                                                </span>
                                            </div>

                                            <div className="space-y-3 p-4">
                                                {[
                                                    ["Tuition Fees", item.tuition_fees],
                                                    ["Development Fees", item.development_fees],
                                                    ["Library Fees", item.library_fees],
                                                    ["Fixed Late Fees", item.late_fees],
                                                ].map(([label, amount]) => (
                                                    <div key={String(label)} className="flex justify-between gap-3 text-sm">
                                                        <span className="text-neutral-500">{label}</span>
                                                        <span className="font-medium tabular-nums">
                                                            {currency(Number(amount))}
                                                        </span>
                                                    </div>
                                                ))}

                                                <div className="space-y-2 border-t border-dashed border-neutral-200 pt-3">
                                                    <div className="flex justify-between text-xs">
                                                        <span className="text-neutral-500">Due Date</span>
                                                        <span className="font-medium">
                                                            {formatDate(item.due_date)}
                                                        </span>
                                                    </div>
                                                    <div className="flex justify-between text-xs">
                                                        <span className="text-neutral-500">Fine Per Day</span>
                                                        <span className="font-medium">
                                                            {currency(item.fine_per_day)}
                                                        </span>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                            </div>
                        </div>
                    )}
                </DialogContent>
            </Dialog>
        </div>
    );
}