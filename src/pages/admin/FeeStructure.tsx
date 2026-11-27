import { useCallback, useEffect, useState } from "react";
import {
    Search,
    RefreshCw,
    ChevronLeft,
    ChevronRight,
    ChevronDown,
    ChevronUp,
    Plus,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import {
    getFeeStructureOptions,
    getFeeStructures,
    type FeeStructure,
    type FeeStructureOptions,
} from "@/api/feeStructure";

const PAGE_SIZE = 20;

interface SemesterFee {
    name?: string;
    semester: number | string;
    tuition_fees: number;
    development_fees: number;
    library_fees: number;
    late_fees: number;
    due_date: string | null;
    fine_per_day: number;
}

type FeeStructureRecord = FeeStructure & {
    semester_fees?: SemesterFee[];
};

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

export default function FeeStructures() {
    const [records, setRecords] = useState<FeeStructureRecord[]>([]);
    const [total, setTotal] = useState(0);

    const [options, setOptions] = useState<FeeStructureOptions>({
        branches: [],
        academic_years: [],
    });

    const [search, setSearch] = useState("");
    const [academicYear, setAcademicYear] = useState("");
    const [branch, setBranch] = useState("");
    const [studyYear, setStudyYear] = useState("");
    const [page, setPage] = useState(0);

    const [expanded, setExpanded] = useState<string | null>(null);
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
                study_year: studyYear || undefined,
                start: page * PAGE_SIZE,
                page_length: PAGE_SIZE,
            });

            setRecords(result.records);
            setTotal(result.total);
            setExpanded(null);
        } catch (err: any) {
            setError(
                err.response?.data?.message ||
                "Unable to load fee structures."
            );
        } finally {
            setLoading(false);
        }
    }, [search, academicYear, branch, studyYear, page]);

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
        setStudyYear("");
        setPage(0);
        setExpanded(null);
    };

    const toggleExpanded = (name: string) => {
        setExpanded(current => current === name ? null : name);
    };

    return (
        <div className="space-y-6 text-neutral-800">

            {/* Header */}
            <div className="flex items-start justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-semibold">
                        Fee Structures
                    </h1>
                    <p className="mt-1 text-sm text-neutral-500">
                        View and review semester fee structures
                        configured for each branch and academic year.
                    </p>
                </div>

                <Button
                    onClick={() => navigate("/admin/fee-structure/new")}
                >
                    <Plus size={16} className="mr-2" />
                    Create Fee Structure
                </Button>
            </div>

            {/* Error */}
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
                            <option key={year} value={year}>
                                {year}
                            </option>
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
                            <option key={item} value={item}>
                                {item}
                            </option>
                        ))}
                    </select>

                    <select
                        value={studyYear}
                        onChange={e => {
                            setStudyYear(e.target.value);
                            setPage(0);
                        }}
                        className="rounded-lg border border-neutral-200 px-3 py-2.5 text-sm outline-none focus:border-[#8e1b1b]"
                    >
                        <option value="">All Study Years</option>
                        {[1, 2, 3, 4].map(year => (
                            <option key={year} value={String(year)}>
                                Year {year}
                            </option>
                        ))}
                    </select>

                    <button
                        onClick={resetFilters}
                        className="flex items-center justify-center gap-2 rounded-lg border border-neutral-200 px-3 py-2 text-sm text-neutral-600 hover:bg-neutral-50"
                    >
                        <RefreshCw size={15} />
                        Reset filters
                    </button>

                </div>
            </div>

            {/* Records */}
            <div className="overflow-hidden rounded-xl border border-neutral-200 bg-white">

                <div className="flex items-center justify-between border-b border-neutral-100 px-5 py-4">
                    <div>
                        <h2 className="font-semibold">
                            Configured Fee Structures
                        </h2>
                        <p className="mt-1 text-xs text-neutral-500">
                            Branch-wise semester fee configuration
                        </p>
                    </div>

                    <span className="text-sm text-neutral-500">
                        {total} records
                    </span>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm">

                        <thead className="bg-neutral-50 text-xs uppercase text-neutral-500">
                            <tr>
                                <th className="w-10 px-4 py-3"></th>
                                <th className="px-5 py-3">Branch</th>
                                <th className="px-5 py-3">Academic Year</th>
                                <th className="px-5 py-3">Study Year</th>
                                <th className="px-5 py-3 text-right">
                                    Odd Semester
                                </th>
                                <th className="px-5 py-3 text-right">
                                    Even Semester
                                </th>
                                <th className="px-5 py-3 text-right">
                                    Annual Total
                                </th>
                            </tr>
                        </thead>

                        <tbody className="divide-y divide-neutral-100">

                            {loading ? (
                                <tr>
                                    <td
                                        colSpan={7}
                                        className="px-5 py-10 text-center text-neutral-500"
                                    >
                                        Loading fee structures...
                                    </td>
                                </tr>
                            ) : records.length === 0 ? (
                                <tr>
                                    <td
                                        colSpan={7}
                                        className="px-5 py-10 text-center text-neutral-500"
                                    >
                                        No fee structures found.
                                    </td>
                                </tr>
                            ) : (
                                records.map(record => {
                                    const isExpanded = expanded === record.name;
                                    const semesters = record.semester_fees || [];

                                    return (
                                        <>
                                            <tr
                                                key={record.name}
                                                onClick={() => toggleExpanded(record.name)}
                                                className={`cursor-pointer transition-colors ${
                                                    isExpanded
                                                        ? "bg-red-50/40"
                                                        : "hover:bg-neutral-50"
                                                }`}
                                            >
                                                <td className="px-4 py-4 text-neutral-400">
                                                    {isExpanded
                                                        ? <ChevronUp size={17} />
                                                        : <ChevronDown size={17} />
                                                    }
                                                </td>

                                                <td className="px-5 py-4 font-medium">
                                                    {record.branch}
                                                </td>

                                                <td className="px-5 py-4 text-neutral-600">
                                                    {record.academic_year}
                                                </td>

                                                <td className="px-5 py-4">
                                                    <span className="rounded-full bg-neutral-100 px-2.5 py-1 text-xs font-medium text-neutral-700">
                                                        Year {record.study_year}
                                                    </span>
                                                </td>

                                                <td className="px-5 py-4 text-right tabular-nums">
                                                    {currency(record.odd_semester_fee)}
                                                </td>

                                                <td className="px-5 py-4 text-right tabular-nums">
                                                    {currency(record.even_semester_fee)}
                                                </td>

                                                <td className="px-5 py-4 text-right font-semibold tabular-nums">
                                                    {currency(
                                                        Number(record.odd_semester_fee) +
                                                        Number(record.even_semester_fee)
                                                    )}
                                                </td>
                                            </tr>

                                            {isExpanded && (
                                                <tr key={`${record.name}-details`}>
                                                    <td colSpan={7} className="bg-neutral-50/70 px-6 py-5">

                                                        <div className="mb-4 flex items-center justify-between">
                                                            <div>
                                                                <h3 className="font-semibold text-neutral-800">
                                                                    Semester-wise Fee Breakdown
                                                                </h3>
                                                                <p className="mt-1 text-xs text-neutral-500">
                                                                    Detailed fee components and payment deadlines
                                                                </p>
                                                            </div>

                                                            <span className="rounded-full bg-white px-3 py-1 text-xs text-neutral-500 ring-1 ring-neutral-200">
                                                                {semesters.length} semesters configured
                                                            </span>
                                                        </div>

                                                        {semesters.length === 0 ? (
                                                            <div className="rounded-lg border border-dashed border-neutral-300 bg-white px-4 py-8 text-center text-sm text-neutral-500">
                                                                Semester fee details are not available.
                                                            </div>
                                                        ) : (
                                                            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                                                                {semesters
                                                                    .slice()
                                                                    .sort((a, b) => Number(a.semester) - Number(b.semester))
                                                                    .map(item => {
                                                                        const totalAmount =
                                                                            Number(item.tuition_fees) +
                                                                            Number(item.development_fees) +
                                                                            Number(item.library_fees) +
                                                                            Number(item.late_fees);

                                                                        return (
                                                                            <div
                                                                                key={item.name || item.semester}
                                                                                className="overflow-hidden rounded-xl border border-neutral-200 bg-white"
                                                                            >
                                                                                <div className="flex items-center justify-between border-b border-neutral-100 px-4 py-3">
                                                                                    <h4 className="font-semibold text-neutral-800">
                                                                                        Semester {item.semester}
                                                                                    </h4>
                                                                                    <span className="text-sm font-semibold text-[#8e1b1b]">
                                                                                        {currency(totalAmount)}
                                                                                    </span>
                                                                                </div>

                                                                                <div className="space-y-3 p-4">

                                                                                    {[
                                                                                        ["Tuition Fees", item.tuition_fees],
                                                                                        ["Development Fees", item.development_fees],
                                                                                        ["Library Fees", item.library_fees],
                                                                                        ["Fixed Late Fees", item.late_fees],
                                                                                    ].map(([label, amount]) => (
                                                                                        <div
                                                                                            key={String(label)}
                                                                                            className="flex items-center justify-between text-sm"
                                                                                        >
                                                                                            <span className="text-neutral-500">
                                                                                                {label}
                                                                                            </span>
                                                                                            <span className="font-medium tabular-nums text-neutral-800">
                                                                                                {currency(Number(amount))}
                                                                                            </span>
                                                                                        </div>
                                                                                    ))}

                                                                                    <div className="border-t border-dashed border-neutral-200 pt-3">
                                                                                        <div className="flex items-center justify-between text-xs">
                                                                                            <span className="text-neutral-500">
                                                                                                Due Date
                                                                                            </span>
                                                                                            <span className="font-medium text-neutral-700">
                                                                                                {formatDate(item.due_date)}
                                                                                            </span>
                                                                                        </div>

                                                                                        <div className="mt-2 flex items-center justify-between text-xs">
                                                                                            <span className="text-neutral-500">
                                                                                                Fine Per Day
                                                                                            </span>
                                                                                            <span className="font-medium text-neutral-700">
                                                                                                {currency(item.fine_per_day)}
                                                                                            </span>
                                                                                        </div>
                                                                                    </div>

                                                                                </div>
                                                                            </div>
                                                                        );
                                                                    })}
                                                            </div>
                                                        )}

                                                    </td>
                                                </tr>
                                            )}
                                        </>
                                    );
                                })
                            )}

                        </tbody>
                    </table>
                </div>

                {/* Pagination */}
                <div className="flex items-center justify-between border-t border-neutral-100 px-5 py-3">

                    <span className="text-xs text-neutral-500">
                        Showing {total ? page * PAGE_SIZE + 1 : 0}
                        –
                        {Math.min((page + 1) * PAGE_SIZE, total)}
                        {" "}of {total}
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
                            disabled={
                                (page + 1) * PAGE_SIZE >= total ||
                                loading
                            }
                            onClick={() => setPage(p => p + 1)}
                            className="rounded-lg border p-2 disabled:opacity-30"
                        >
                            <ChevronRight size={16} />
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}