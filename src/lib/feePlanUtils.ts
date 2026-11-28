export const currency = (value: number) =>
    new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: "INR",
        maximumFractionDigits: 0,
    }).format(value || 0);

export type FeeField =
    | "tuition_fees"
    | "development_fees"
    | "library_fees"
    | "late_fees";

export const FEE_FIELDS: { key: FeeField; label: string }[] = [
    { key: "tuition_fees", label: "Tuition Fees" },
    { key: "development_fees", label: "Development Fees" },
    { key: "library_fees", label: "Library Fees" },
    { key: "late_fees", label: "Fixed Late Fees" },
];

// Base amount = sum of the four editable fee components.
export const baseOf = (item: Partial<Record<FeeField, number | string>>) =>
    FEE_FIELDS.reduce((sum, f) => sum + (Number(item[f.key]) || 0), 0);