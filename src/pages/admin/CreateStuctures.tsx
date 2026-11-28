import { useEffect, useState } from "react";
import {
    ArrowLeft,
    Save,
    CheckCircle2,
    CalendarDays,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import {
    createFeeStructure,
    getFeeStructureOptions,
    type FeeStructureOptions,
    type SemesterFeeItem,
} from "@/api/feeStructure";

const initialForm = {
    branch: "",
    academic_year: "",
    study_year: "1",
};

type SemesterForm = {
    semester: number;
    tuition_fees: string;
    development_fees: string;
    library_fees: string;
    late_fees: string;
    due_date: string;
    fine_per_day: string;
};

const createSemesters = (): SemesterForm[] =>
    Array.from({ length: 8 }, (_, index) => ({
        semester: index + 1,
        tuition_fees: "0",
        development_fees: "0",
        library_fees: "0",
        late_fees: "0",
        due_date: "",
        fine_per_day: "0",
    }));

const currency = (value: number) =>
    new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: "INR",
        maximumFractionDigits: 0,
    }).format(Number(value) || 0);

const amount = (semester: SemesterForm) =>
    Number(semester.tuition_fees) +
    Number(semester.development_fees) +
    Number(semester.library_fees) +
    Number(semester.late_fees);

const inputClass =
    "w-full rounded-lg border border-neutral-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-[#8e1b1b] focus:ring-1 focus:ring-[#8e1b1b]/20";

export default function CreateFeeStructure() {
    const navigate = useNavigate();

    const [options, setOptions] = useState<FeeStructureOptions>({
        branches: [],
        academic_years: [],
    });

    const [form, setForm] = useState(initialForm);
    const [semesters, setSemesters] = useState<SemesterForm[]>(createSemesters);

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    useEffect(() => {
        getFeeStructureOptions()
            .then(setOptions)
            .catch(err => {
                setError(
                    err.response?.data?.message ||
                    "Unable to load Branch and Academic Year options."
                );
            })
            .finally(() => setLoading(false));
    }, []);

    const updateField = (field: keyof typeof initialForm, value: string) => {
        setForm(current => ({ ...current, [field]: value }));
        setError("");
        setSuccess("");
    };

    const updateSemester = (
        index: number,
        field: keyof Omit<SemesterForm, "semester">,
        value: string
    ) => {
        setSemesters(current =>
            current.map((item, i) =>
                i === index ? { ...item, [field]: value } : item
            )
        );

        setError("");
        setSuccess("");
    };


    const annualTotal = semesters.reduce(
        (sum, item) => sum + amount(item),0);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError("");
        setSuccess("");

        if (!form.branch || !form.academic_year || !form.study_year) {
            setError("Please complete all structure details.");
            return;
        }

        const invalidSemester = semesters.some(item =>
            [
                item.tuition_fees,
                item.development_fees,
                item.library_fees,
                item.late_fees,
                item.fine_per_day,
            ].some(value => value.trim() === "" || !Number.isFinite(Number(value)) || Number(value) < 0)
        );

        if (invalidSemester) {
            setError("Please enter valid, non-negative fee amounts.");
            return;
        }

        const semesterFees: SemesterFeeItem[] = semesters.map(item => ({
            semester: item.semester,
            tuition_fees: Number(item.tuition_fees),
            development_fees: Number(item.development_fees),
            library_fees: Number(item.library_fees),
            late_fees: Number(item.late_fees),
            due_date: item.due_date || null,
            fine_per_day: Number(item.fine_per_day),
        }));

        setSaving(true);

        try {
            const result = await createFeeStructure({
                ...form,
                semester_fees: semesterFees,
            });

            setSuccess(`Fee Structure created successfully: ${result.name}`);
            setForm(initialForm);
            setSemesters(createSemesters());
        } catch (err: any) {
            setError(
                err.response?.data?.message ||
                "Unable to create Fee Structure."
            );
        } finally {
            setSaving(false);
        }
    };

    return (
        <div className="mx-auto max-w-6xl space-y-6 text-neutral-800">

            {/* Header */}
            <div>
                <button
                    type="button"
                    onClick={() => navigate("/admin/fee-structure")}
                    className="mb-3 flex items-center gap-2 text-sm text-neutral-500 hover:text-[#8e1b1b]"
                >
                    <ArrowLeft size={16} />
                    Back
                </button>

                <h1 className="text-2xl font-semibold">
                    Create Fee Structure
                </h1>

                <p className="mt-1 text-sm text-neutral-500">
                    Configure semester-wise fees for a branch and academic year.
                </p>
            </div>

            {/* Feedback */}
            {error && (
                <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                    {error}
                </div>
            )}

            {success && (
                <div className="flex items-start gap-2 rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-800">
                    <CheckCircle2 size={18} className="mt-0.5 shrink-0" />
                    {success}
                </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-6">

                {/* Structure Details */}
                <section className="overflow-hidden rounded-xl border border-neutral-200 bg-white">

                    <div className="border-b border-neutral-100 px-6 py-5">
                        <h2 className="font-semibold">
                            Structure Details
                        </h2>
                        <p className="mt-1 text-xs text-neutral-500">
                            Select the academic context for this fee structure.
                        </p>
                    </div>

                    <div className="grid gap-5 p-6 sm:grid-cols-3">

                        <div>
                            <label className="mb-2 block text-sm font-medium">
                                Branch <span className="text-red-600">*</span>
                            </label>

                            <select
                                required
                                disabled={loading}
                                value={form.branch}
                                onChange={e => updateField("branch", e.target.value)}
                                className={inputClass}
                            >
                                <option value="">Select Branch</option>
                                {options.branches.map(branch => (
                                    <option key={branch} value={branch}>
                                        {branch}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div>
                            <label className="mb-2 block text-sm font-medium">
                                Academic Year <span className="text-red-600">*</span>
                            </label>

                            <select
                                required
                                disabled={loading}
                                value={form.academic_year}
                                onChange={e => updateField("academic_year", e.target.value)}
                                className={inputClass}
                            >
                                <option value="">Select Academic Year</option>
                                {options.academic_years.map(year => (
                                    <option key={year} value={year}>
                                        {year}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div>
                            <label className="mb-2 block text-sm font-medium">
                                Study Year <span className="text-red-600">*</span>
                            </label>

                            <select
                                required
                                value={form.study_year}
                                onChange={e => updateField("study_year", e.target.value)}
                                className={inputClass}
                            >
                                {[1, 2, 3, 4].map(year => (
                                    <option key={year} value={String(year)}>
                                        Year {year}
                                    </option>
                                ))}
                            </select>
                        </div>

                    </div>
                </section>

                {/* Semester Fees */}
                <section className="overflow-hidden rounded-xl border border-neutral-200 bg-white">

                    <div className="border-b border-neutral-100 px-6 py-5">
                        <h2 className="font-semibold">
                            Semester Fee Configuration
                        </h2>
                        <p className="mt-1 text-xs text-neutral-500">
                            Configure fee components, payment deadlines and late fines for each semester.
                        </p>
                    </div>

                    <div className="space-y-5 p-6">

                        {semesters.map((item, index) => (
                            <div
                                key={item.semester}
                                className="overflow-hidden rounded-xl border border-neutral-200"
                            >

                                {/* Semester Header */}
                                <div className="flex items-center justify-between bg-neutral-50 px-5 py-3">
                                    <div>
                                        <h3 className="font-semibold">
                                            Semester {item.semester}
                                        </h3>
                                        <p className="text-xs text-neutral-500">
                                            {item.semester % 2 !== 0
                                                ? "Odd Semester"
                                                : "Even Semester"}
                                        </p>
                                    </div>

                                    <div className="text-right">
                                        <p className="text-xs text-neutral-500">
                                            Semester Total
                                        </p>
                                        <p className="font-semibold text-[#8e1b1b]">
                                            {currency(amount(item))}
                                        </p>
                                    </div>
                                </div>

                                {/* Fee Components */}
                                <div className="grid gap-4 p-5 sm:grid-cols-2 lg:grid-cols-4">

                                    {([
                                        ["tuition_fees", "Tuition Fees"],
                                        ["development_fees", "Development Fees"],
                                        ["library_fees", "Library Fees"],
                                        ["late_fees", "Fixed Late Fees"],
                                    ] as const).map(([field, label]) => (
                                        <div key={field}>
                                            <label className="mb-2 block text-sm font-medium">
                                                {label} (₹)
                                            </label>

                                            <input
                                                type="number"
                                                min="0"
                                                step="0.01"
                                                value={item[field]}
                                                onChange={e =>
                                                    updateSemester(index, field, e.target.value)
                                                }
                                                className={inputClass}
                                            />
                                        </div>
                                    ))}

                                </div>

                                {/* Due Date and Fine */}
                                <div className="grid gap-4 border-t border-neutral-100 bg-neutral-50/50 p-5 sm:grid-cols-2">

                                    <div>
                                        <label className="mb-2 flex items-center gap-2 text-sm font-medium">
                                            <CalendarDays size={15} className="text-neutral-400" />
                                            Payment Due Date
                                        </label>

                                        <input
                                            type="date"
                                            value={item.due_date}
                                            onChange={e =>
                                                updateSemester(index, "due_date", e.target.value)
                                            }
                                            className={inputClass}
                                        />

                                        <p className="mt-1 text-xs text-neutral-400">
                                            Optional
                                        </p>
                                    </div>

                                    <div>
                                        <label className="mb-2 block text-sm font-medium">
                                            Fine Per Day (₹)
                                        </label>

                                        <input
                                            type="number"
                                            min="0"
                                            step="0.01"
                                            value={item.fine_per_day}
                                            onChange={e =>
                                                updateSemester(index, "fine_per_day", e.target.value)
                                            }
                                            className={inputClass}
                                        />

                                        <p className="mt-1 text-xs text-neutral-400">
                                            Daily fine after the due date.
                                        </p>
                                    </div>

                                </div>

                            </div>
                        ))}

                    </div>
                </section>

                {/* Summary */}
                <section className="overflow-hidden rounded-xl border border-neutral-200 bg-white">

                    <div className="px-6 py-5">
                        <h2 className="font-semibold">
                            Fee Summary
                        </h2>
                        <p className="mt-1 text-xs text-neutral-500">
                            Automatically calculated from the eight semester configurations.
                        </p>
                    </div>

                    <div className="grid gap-4 border-t border-neutral-100 bg-neutral-50 p-6 sm:grid-cols-3">

                        <div>
                            <p className="text-xs text-neutral-500">
                                Annual Total
                            </p>
                            <p className="mt-1 text-xl font-bold text-[#8e1b1b]">
                                {currency(annualTotal)}
                            </p>
                        </div>

                    </div>

                    <div className="flex flex-col-reverse gap-3 border-t border-neutral-100 px-6 py-4 sm:flex-row sm:items-center sm:justify-between">

                        <p className="text-xs text-neutral-500">
                            Review all eight semesters before creating.
                        </p>

                        <button
                            type="submit"
                            disabled={saving || loading}
                            className="flex items-center justify-center gap-2 rounded-lg bg-[#8e1b1b] px-5 py-2.5 text-sm font-medium text-white hover:bg-[#741616] disabled:cursor-not-allowed disabled:opacity-60"
                        >
                            <Save size={16} />
                            {saving ? "Creating..." : "Create Fee Structure"}
                        </button>

                    </div>

                </section>

            </form>
        </div>
    );
}