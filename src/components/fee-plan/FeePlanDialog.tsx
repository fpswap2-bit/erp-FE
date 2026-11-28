import { useEffect, useState } from "react";
import { Save } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import {
    getFeePlan,
    updateFeePlan,
    type FeePlanDetails,
    type FeePlanItem,
} from "@/api/feePlan";
import SemesterCard from "@/components/fee-plan/SemesterCard ";
import { baseOf, currency, type FeeField } from "@/lib/feePlanUtils";

type Props = {
    planName: string;
    onClose: () => void;
    onSaved: () => void;
};

export default function FeePlanDialog({ planName, onClose, onSaved }: Props) {
    const [selected, setSelected] = useState<FeePlanDetails | null>(null);
    const [items, setItems] = useState<FeePlanItem[]>([]);
    const [expandedSemester, setExpandedSemester] = useState<string | null>(null);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");

    useEffect(() => {
        let cancelled = false;

        (async () => {
            setLoading(true);
            setError("");
            try {
                const result = await getFeePlan(planName);
                if (cancelled) return;
                setSelected(result);
                setItems(result.items.map(item => ({ ...item })));
            } catch (err: any) {
                if (!cancelled) {
                    setError(err.response?.data?.message || "Unable to load fee plan.");
                }
            } finally {
                if (!cancelled) setLoading(false);
            }
        })();

        return () => {
            cancelled = true;
        };
    }, [planName]);

    const updateItem = (
        index: number,
        field: FeeField | "override_reason",
        value: string
    ) => {
        setItems(current =>
            current.map((item, i) => {
                if (i !== index) return item;

                if (field === "override_reason") {
                    return { ...item, override_reason: value };
                }

                const next = { ...item, [field]: value === "" ? 0 : Number(value) };
                // Keep `amount` in sync so totals and override checks keep working.
                return { ...next, amount: baseOf(next) };
            })
        );
    };

    const totalAmount = items.reduce((sum, item) => sum + (Number(item.amount) || 0), 0);
    const totalPayable = items.reduce(
        (sum, item) => sum + (Number(item.amount) || 0) + (Number(item.late_fine) || 0),
        0
    );

    const savePlan = async () => {
        if (!selected) return;

        const missingReason = items.find(
            i => Number(i.amount) !== Number(i.default_amount) && !i.override_reason?.trim()
        );
        if (missingReason) {
            setError(`Override reason is required for Semester ${missingReason.semester_no}.`);
            return;
        }

        setSaving(true);
        setError("");

        try {
            await updateFeePlan(
                selected.name,
                items.map(
                    ({
                        name,
                        tuition_fees,
                        development_fees,
                        library_fees,
                        late_fees,
                        override_reason,
                    }) => ({
                        name,
                        tuition_fees,
                        development_fees,
                        library_fees,
                        late_fees,
                        override_reason,
                    })
                )
            );

            const refreshed = await getFeePlan(selected.name);
            setSelected(refreshed);
            setItems(refreshed.items.map(item => ({ ...item })));
            onSaved();
        } catch (err: any) {
            setError(err.response?.data?.message || "Unable to save fee plan.");
        } finally {
            setSaving(false);
        }
    };

    return (
        <Dialog open onOpenChange={open => !open && onClose()}>
            <DialogContent className="flex max-h-[90vh] w-[92vw] max-w-none flex-col gap-0 overflow-hidden p-0 sm:max-w-none md:w-[66vw]">
                <DialogHeader className="border-b px-6 py-5 text-left">
                    <DialogTitle className="text-xl font-semibold">Manage Fee Plan</DialogTitle>
                    <DialogDescription>{planName}</DialogDescription>
                </DialogHeader>

                <div className="flex-1 space-y-6 overflow-y-auto p-6">
                    {error && (
                        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                            {error}
                        </div>
                    )}

                    {loading && (
                        <p className="py-10 text-center text-sm text-neutral-500">
                            Loading fee plan...
                        </p>
                    )}

                    {selected && (
                        <>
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

                                {items.map((item, index) => (
                                    <SemesterCard
                                        key={item.name}
                                        item={item}
                                        isExpanded={expandedSemester === item.name}
                                        onToggle={() =>
                                            setExpandedSemester(
                                                expandedSemester === item.name ? null : item.name
                                            )
                                        }
                                        onChange={(field, value) => updateItem(index, field, value)}
                                    />
                                ))}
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
                        </>
                    )}
                </div>

                <div className="flex justify-end gap-3 border-t px-6 py-4">
                    <button
                        onClick={onClose}
                        className="rounded-lg border px-4 py-2 text-sm hover:bg-neutral-50"
                    >
                        Close
                    </button>

                    <Button onClick={savePlan} disabled={saving || !selected}>
                        <Save size={15} />
                        {saving ? "Saving..." : "Save Changes"}
                    </Button>
                </div>
            </DialogContent>
        </Dialog>
    );
}