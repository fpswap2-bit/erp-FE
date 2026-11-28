import api from "./axios";

const METHOD = "/api/method/surabhierp.api.student_fee.";

export interface MyFeePayment {
    name: string;
    status: "Pending Verification" | "Verified" | "Rejected";
    amount: number;
    base_amount: number;
    late_fee: number;
    transaction_id: string | null;
    creation: string;
    remarks: string | null;
}

export interface MyFeeItem {
    semester_no: number;
    period: string | null;

    // Fee amounts
    default_amount: number;
    base_amount: number;
    amount: number;

    // Late fee details
    late_fine: number;
    late_days: number;
    due_date: string;
    fine_per_day: number;

    // Fee components
    tuition_fees: number;
    development_fees: number;
    library_fees: number;
    late_fees: number;

    overridden: number;

    // Latest payment attempt
    payment: MyFeePayment | null;
}

export interface MyFeeStructure {
    name: string;
    branch: string;
    academic_year: string;
}

export interface MyFeePlan {
    name: string;
    academic_year: string;
    branch: string;
    fee_structure: string | null;
    total_amount: number;
    structure: MyFeeStructure | null;
    items: MyFeeItem[];
}

export interface MyFeeOverview {
    student: {
        name: string;
        student_name: string | null;
        enrollment_number: string | null;
    } | null;

    plans: MyFeePlan[];
}

export const getMyFeeOverview = async (): Promise<MyFeeOverview> => {
    const { data } = await api.get(
        METHOD + "get_my_fee_overview"
    );

    return data.message as MyFeeOverview;
};