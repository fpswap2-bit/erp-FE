import api from "./axios";

import type {
    // User,
    // UserListItem,
    UserListResponse,
    // UserCategory,
    // UserStatus,
    CreateUserPayload,
    UpdateUserPayload,
    UserResponse,
    ToggleUserStatusResponse,
    GetUsersParams,
} from "@/types/user_management";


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

export const getUsers = async (
    params: GetUsersParams = {}
): Promise<UserListResponse> => {
    const response = await api.get(
        `${BASE_URL}.get_users`,
        {
            params: {
                start: 0,
                page_length: 20,
                ...params,
            },
        }
    );

    return response.data.message;
};

// =====================================================
// GET SINGLE USER
// =====================================================

export const getUser = async (
    userEmail: string
): Promise<UserResponse> => {
    const response = await api.get(
        `${BASE_URL}.get_user`,
        {
            params: {
                user_email: userEmail,
            },
        }
    );

    return response.data.message;
};

// =====================================================
// UPDATE USER
// =====================================================

export const updateUser = async (
    payload: UpdateUserPayload
): Promise<UserResponse> => {
    const response = await api.post(
        `${BASE_URL}.update_user`,
        payload
    );

    return response.data.message;
};

// =====================================================
// ENABLE / DISABLE USER
// =====================================================

export const toggleUserStatus = async (
    userEmail: string,
    enabled: boolean
): Promise<ToggleUserStatusResponse> => {
    const response = await api.post(
        `${BASE_URL}.toggle_user_status`,
        {
            user_email: userEmail,
            enabled: enabled ? 1 : 0,
        }
    );

    return response.data.message;
};