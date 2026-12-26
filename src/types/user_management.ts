export type UserCategory =
    | "Student"
    | "Faculty"
    | "Staff"
    | "Management";

export type UserStatus = "Enabled" | "Disabled";

export interface User {
    name: string;
    email: string;

    first_name: string;
    middle_name?: string;
    last_name: string;
    full_name: string;

    username: string;

    category: UserCategory | null;
    roles: string[];

    institution: string;

    normalized_name: string;
    email_username: string;
    email_domain: string;
    allocation_date: string;

    enabled: number;
    user_type: string;
    creation: string;
}

export interface UserListItem {
    name: string;
    email: string;
    first_name: string;
    last_name: string;
    full_name: string;
    username: string;
    category: UserCategory | null;
    institution: string;
    enabled: number;
    creation: string;
}

export interface UserListResponse {
    users: UserListItem[];
    total: number;
    start: number;
    page_length: number;
}

export interface CreateUserPayload {
    first_name: string;
    last_name: string;
    category: UserCategory;
    institution: string;
    additional_roles?: string[];
    password?: string;
}

export interface UpdateUserPayload {
    user_email: string;
    first_name?: string;
    last_name?: string;
    institution?: string;
    category?: UserCategory;
    additional_roles?: string[];
}

export interface UserResponse {
    success: boolean;
    message?: string;
    user: User;
}

export interface ToggleUserStatusResponse {
    success: boolean;
    message: string;
    enabled: number;
}

// =====================================================
// API ENDPOINT
// =====================================================

const BASE_URL = "/api/method/surabhierp.api.user_management";

// =====================================================
// CREATE USER
// =====================================================

export const createUser = async (
    payload: CreateUserPayload
): Promise<UserResponse> => {
    const response = await api.post(
        `${BASE_URL}.create_user`,
        payload
    );

    return response.data.message;
};

// =====================================================
// GET USERS
// =====================================================

export interface GetUsersParams {
    search?: string;
    category?: UserCategory;
    institution?: string;
    status?: UserStatus;
    start?: number;
    page_length?: number;
}