import { ChevronDown, ChevronUp } from "lucide-react";
import type { FeePlanItem } from "@/api/feePlan";
import { FEE_FIELDS, baseOf, currency, type FeeField } from "@/lib/feePlanUtils";

type Props = {
    item: FeePlanItem;
    isExpanded: boolean;
    onToggle: () => void;
    onChange: (field: FeeField | "override_reason", value: string) => void;
};

export default function SemesterCard({ item, isExpanded, onToggle, onChange }: Props) {
    const baseAmount = baseOf(item);
    const payable = baseAmount + (Number(item.late_fine) || 0);
    const isOverridden = Number(item.amount) !== Number(item.default_amount);

    return (
        <div className="overflow-hidden rounded-xl border border-neutral-200">
            <button
                type="button"
                onClick={onToggle}
                className="flex w-full items-center justify-between gap-3 p-4 text-left transition hover:bg-neutral-50"
            >
                <div>
                    <div className="flex flex-wrap items-center gap-2">
                        <span className="font-semibold">Semester {item.semester_no}</span>

                        <span
                            className={`rounded-full px-2.5 py-1 text-xs ${
                                isOverridden
                                    ? "bg-amber-50 text-amber-700"
                                    : "bg-neutral-100 text-neutral-600"
                            }`}
                        >
                            {isOverridden ? "Overridden" : "Default"}
                        </span>
                    </div>

                    <p className="mt-1 text-xs text-neutral-500">{item.period}</p>
                </div>

                <div className="flex items-center gap-3">
                    <span className="text-sm font-semibold">{currency(payable)}</span>
                    {isExpanded ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
                </div>
            </button>

            {isExpanded && (
                <div className="space-y-4 border-t border-neutral-100 bg-neutral-50/60 p-4">
                    <div className="grid grid-cols-2 gap-3">
                        <div className="rounded-lg border border-neutral-200 bg-white p-3">
                            <p className="text-xs text-neutral-500">Due Date</p>
                            <p className="mt-1 font-medium">{item.due_date || "Not configured"}</p>
                        </div>

                        <div className="rounded-lg border border-neutral-200 bg-white p-3">
                            <p className="text-xs text-neutral-500">Fine Per Day</p>
                            <p className="mt-1 font-medium">{currency(item.fine_per_day)}</p>
                        </div>
                    </div>

                    <div className="space-y-3 rounded-lg border border-neutral-200 bg-white p-4">
                        <h4 className="text-xs font-semibold uppercase tracking-wide text-neutral-500">
                            Fee Management
                        </h4>

                        <div className="grid grid-cols-2 gap-3 text-sm md:grid-cols-4">
                            {FEE_FIELDS.map(({ key, label }) => (
                                <div key={key}>
                                    <label className="mb-1 block text-xs text-neutral-500">
                                        {label} (₹)
                                    </label>
                                    <input
                                        type="number"
                                        min="0"
                                        step="0.01"
                                        value={item[key] ?? 0}
                                        onChange={e => onChange(key, e.target.value)}
                                        className="w-full rounded-lg border border-neutral-200 px-3 py-2 outline-none focus:border-[#8e1b1b]"
                                    />
                                </div>
                            ))}
                        </div>

                        <div className="grid grid-cols-2 gap-3 text-sm">
                            <div>
                                <p className="mb-1 text-xs text-neutral-500">Default Base Amount</p>
                                <p className="font-medium">{currency(item.default_amount)}</p>
                            </div>

                            <div>
                                <p className="mb-1 text-xs text-neutral-500">
                                    Base Amount (calculated)
                                </p>
                                <p className="rounded-lg border border-neutral-100 bg-neutral-50 px-3 py-2 font-medium">
                                    {currency(baseAmount)}
                                </p>
                            </div>
                        </div>

                        {baseAmount !== Number(item.default_amount) && (
                            <div>
                                <label className="mb-1 block text-xs text-neutral-500">
                                    Override Reason *
                                </label>
                                <textarea
                                    value={item.override_reason || ""}
                                    onChange={e => onChange("override_reason", e.target.value)}
                                    rows={2}
                                    placeholder="Explain why this amount is different..."
                                    className="w-full rounded-lg border border-neutral-200 px-3 py-2 text-sm outline-none focus:border-[#8e1b1b]"
                                />
                            </div>
                        )}

                        <div className="space-y-2 border-t border-neutral-100 pt-3 text-sm">
                            <div className="flex justify-between">
                                <span className="text-neutral-500">
                                    Accumulated Late Fine ({item.late_days} days)
                                </span>
                                <span className="font-medium">{currency(item.late_fine)}</span>
                            </div>

                            <div className="flex justify-between border-t pt-2">
                                <span className="font-semibold">Total Payable</span>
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
}