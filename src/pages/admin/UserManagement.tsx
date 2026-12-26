import { useCallback, useEffect, useState } from "react";
import {
    Search,
    Plus,
    Users,
    GraduationCap,
    BriefcaseBusiness,
    Building2,
    Pencil,
    Eye,
    ChevronLeft,
    ChevronRight,
    RefreshCw,
    UserCheck,
    UserX,
} from "lucide-react";

import {
    createUser,
    getUsers,
    getUser,
    updateUser,
    toggleUserStatus,
} from "@/api/userManagement";

import type {
    User,
    UserListItem,
    UserCategory,
    UserStatus,
} from "@/types/user_management";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
    Card,
    CardContent,
} from "@/components/ui/card";

const PAGE_SIZE = 10;

const CATEGORIES: UserCategory[] = [
    "Student",
    "Faculty",
    "Staff",
    "Management",
];

const inputClass =
    "h-10 rounded-lg border-neutral-200 focus-visible:ring-[#8e1b1b]";

const selectClass =
    "h-10 w-full rounded-lg border border-neutral-200 bg-white px-3 text-sm outline-none focus:border-[#8e1b1b]";

function StatusBadge({ enabled }: { enabled: number }) {
    return (
        <Badge
            className={
                enabled
                    ? "border border-green-200 bg-green-50 text-green-700 hover:bg-green-50"
                    : "border border-red-200 bg-red-50 text-red-700 hover:bg-red-50"
            }
        >
            {enabled ? "Active" : "Disabled"}
        </Badge>
    );
}

function CategoryBadge({ category }: { category: UserCategory | null }) {
    return (
        <Badge className="border border-[#8e1b1b]/15 bg-[#8e1b1b]/5 text-[#8e1b1b] hover:bg-[#8e1b1b]/5">
            {category || "Unassigned"}
        </Badge>
    );
}

export default function UserManagement() {
    const [users, setUsers] = useState<UserListItem[]>([]);
    const [total, setTotal] = useState(0);
    const [start, setStart] = useState(0);

    const [search, setSearch] = useState("");
    const [category, setCategory] = useState("");
    const [institution, setInstitution] = useState("");
    const [status, setStatus] = useState("");

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");

    const [showForm, setShowForm] = useState(false);
    const [selectedUser, setSelectedUser] = useState<User | null>(null);

    const [form, setForm] = useState({
        first_name: "",
        last_name: "",
        category: "Student" as UserCategory,
        institution: "",
        additional_roles: "",
        password: "",
    });

    const [detailsLoading, setDetailsLoading] = useState(false);

    // -------------------------------------------------
    // FETCH USERS
    // -------------------------------------------------

    const fetchUsers = useCallback(async () => {
        setLoading(true);
        setError("");

        try {
            const result = await getUsers({
                search: search || undefined,
                category: (category || undefined) as UserCategory | undefined,
                institution: institution || undefined,
                status: (status || undefined) as UserStatus | undefined,
                start,
                page_length: PAGE_SIZE,
            });

            setUsers(result.users);
            setTotal(result.total);
        } catch (err: any) {
            setError(
                err?.response?.data?.message ||
                err?.message ||
                "Unable to load users."
            );
        } finally {
            setLoading(false);
        }
    }, [search, category, institution, status, start]);

    useEffect(() => {
        const timer = setTimeout(fetchUsers, 300);
        return () => clearTimeout(timer);
    }, [fetchUsers]);

    // -------------------------------------------------
    // FORM HELPERS
    // -------------------------------------------------

    const resetForm = () => {
        setForm({
            first_name: "",
            last_name: "",
            category: "Student",
            institution: "",
            additional_roles: "",
            password: "",
        });

        setSelectedUser(null);
    };

    const closeForm = () => {
        setShowForm(false);
        resetForm();
    };

    const openCreateForm = () => {
        resetForm();
        setShowForm(true);
    };

    const openEditForm = async (email: string) => {
        setDetailsLoading(true);
        setError("");

        try {
            const result = await getUser(email);
            const user = result.user;

            setSelectedUser(user);

            setForm({
                first_name: user.first_name || "",
                last_name: user.last_name || "",
                category: user.category || "Student",
                institution: user.institution || "",
                additional_roles: user.roles
                    .filter((role) => !CATEGORIES.includes(role as UserCategory))
                    .filter((role) => role !== "All")
                    .join(", "),
                password: "",
            });

            setShowForm(true);
        } catch (err: any) {
            setError(
                err?.response?.data?.message ||
                "Unable to load user details."
            );
        } finally {
            setDetailsLoading(false);
        }
    };

    // -------------------------------------------------
    // CREATE / UPDATE
    // -------------------------------------------------

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        setSaving(true);
        setError("");

        const additional_roles = form.additional_roles
            .split(",")
            .map((role) => role.trim())
            .filter(Boolean);

        try {
            if (selectedUser) {
                await updateUser({
                    user_email: selectedUser.email,
                    first_name: form.first_name,
                    last_name: form.last_name,
                    category: form.category,
                    institution: form.institution,
                    additional_roles,
                });
            } else {
                await createUser({
                    first_name: form.first_name,
                    last_name: form.last_name,
                    category: form.category,
                    institution: form.institution,
                    additional_roles,
                    password: form.password || undefined,
                });
            }

            closeForm();
            await fetchUsers();
        } catch (err: any) {
            setError(
                err?.response?.data?.message ||
                err?.message ||
                "Unable to save user."
            );
        } finally {
            setSaving(false);
        }
    };

    // -------------------------------------------------
    // ENABLE / DISABLE
    // -------------------------------------------------

    const handleToggleStatus = async (user: UserListItem) => {
        const action = user.enabled ? "disable" : "enable";

        if (!window.confirm(`Are you sure you want to ${action} this account?`)) {
            return;
        }

        try {
            await toggleUserStatus(user.email, !user.enabled);
            await fetchUsers();
        } catch (err: any) {
            setError(
                err?.response?.data?.message ||
                "Unable to update account status."
            );
        }
    };

    // -------------------------------------------------
    // PAGINATION
    // -------------------------------------------------

    const totalPages = Math.ceil(total / PAGE_SIZE);
    const currentPage = Math.floor(start / PAGE_SIZE) + 1;

    const changeFilter = (
        setter: (value: string) => void,
        value: string
    ) => {
        setter(value);
        setStart(0);
    };

    // -------------------------------------------------
    // RENDER
    // -------------------------------------------------

    return (
        <div className="space-y-6 text-neutral-800">

            {/* HEADER */}
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                <div>
                    <p className="mb-2 text-xs font-semibold uppercase tracking-[0.2em] text-[#1a237e]">
                        Administration
                    </p>

                    <h1 className="font-serif text-3xl font-bold tracking-tight sm:text-4xl">
                        User Management
                    </h1>

                    <p className="mt-2 text-sm text-neutral-500">
                        Manage institutional accounts, roles and access.
                    </p>
                </div>

                <Button
                    onClick={openCreateForm}
                    className="h-10 rounded-lg bg-[#8e1b1b] px-5 hover:bg-[#741515]"
                >
                    <Plus className="mr-2 h-4 w-4" />
                    Create User
                </Button>
            </div>

            {/* SUMMARY */}
            <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
                {[
                    {
                        label: "Total Users",
                        value: total,
                        icon: Users,
                    },
                    {
                        label: "Showing",
                        value: users.length,
                        icon: UserCheck,
                    },
                    {
                        label: "Active",
                        value: users.filter((u) => u.enabled).length,
                        icon: GraduationCap,
                    },
                    {
                        label: "Disabled",
                        value: users.filter((u) => !u.enabled).length,
                        icon: UserX,
                    },
                ].map((item) => (
                    <Card
                        key={item.label}
                        className="rounded-xl border-neutral-200 shadow-sm"
                    >
                        <CardContent className="flex items-center justify-between p-5">
                            <div>
                                <p className="text-sm text-neutral-500">
                                    {item.label}
                                </p>
                                <p className="mt-1 text-2xl font-semibold">
                                    {item.value}
                                </p>
                            </div>

                            <div className="rounded-xl bg-[#8e1b1b]/5 p-3 text-[#8e1b1b]">
                                <item.icon className="h-5 w-5" />
                            </div>
                        </CardContent>
                    </Card>
                ))}
            </div>

            {/* FILTERS */}
            <Card className="rounded-xl border-neutral-200 shadow-sm">
                <CardContent className="p-4">
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">

                        <div className="relative">
                            <Search className="absolute left-3 top-3 h-4 w-4 text-neutral-400" />
                            <Input
                                placeholder="Search name or email..."
                                value={search}
                                onChange={(e) =>
                                    changeFilter(setSearch, e.target.value)
                                }
                                className={`${inputClass} pl-9`}
                            />
                        </div>

                        <select
                            value={category}
                            onChange={(e) =>
                                changeFilter(setCategory, e.target.value)
                            }
                            className={selectClass}
                        >
                            <option value="">All Categories</option>
                            {CATEGORIES.map((item) => (
                                <option key={item} value={item}>
                                    {item}
                                </option>
                            ))}
                        </select>

                        <Input
                            placeholder="Filter by institution..."
                            value={institution}
                            onChange={(e) =>
                                changeFilter(setInstitution, e.target.value)
                            }
                            className={inputClass}
                        />

                        <select
                            value={status}
                            onChange={(e) =>
                                changeFilter(setStatus, e.target.value)
                            }
                            className={selectClass}
                        >
                            <option value="">All Statuses</option>
                            <option value="Enabled">Active</option>
                            <option value="Disabled">Disabled</option>
                        </select>
                    </div>
                </CardContent>
            </Card>

            {/* ERROR */}
            {error && (
                <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                    {error}
                </div>
            )}

            {/* USER TABLE */}
            <Card className="overflow-hidden rounded-xl border-neutral-200 shadow-sm">
                <div className="flex items-center justify-between border-b border-neutral-100 px-5 py-4">
                    <div>
                        <h2 className="font-semibold">Institutional Users</h2>
                        <p className="mt-1 text-xs text-neutral-500">
                            {total} accounts found
                        </p>
                    </div>

                    <Button
                        variant="outline"
                        size="icon"
                        onClick={fetchUsers}
                        disabled={loading}
                        className="h-9 w-9"
                    >
                        <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
                    </Button>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full min-w-[900px] text-left text-sm">
                        <thead className="bg-[#faf9f8] text-xs uppercase tracking-wider text-neutral-500">
                            <tr>
                                <th className="px-5 py-4 font-medium">User</th>
                                <th className="px-5 py-4 font-medium">Category</th>
                                <th className="px-5 py-4 font-medium">Institution</th>
                                <th className="px-5 py-4 font-medium">Username</th>
                                <th className="px-5 py-4 font-medium">Status</th>
                                <th className="px-5 py-4 font-medium">Created</th>
                                <th className="px-5 py-4 text-right font-medium">Actions</th>
                            </tr>
                        </thead>

                        <tbody className="divide-y divide-[#eeeae7]">
                            {loading ? (
                                <tr>
                                    <td
                                        colSpan={7}
                                        className="py-12 text-center text-neutral-500"
                                    >
                                        Loading users...
                                    </td>
                                </tr>
                            ) : users.length === 0 ? (
                                <tr>
                                    <td
                                        colSpan={7}
                                        className="py-12 text-center"
                                    >
                                        <Users className="mx-auto mb-3 h-8 w-8 text-neutral-300" />
                                        <p className="font-medium text-neutral-600">
                                            No users found
                                        </p>
                                        <p className="mt-1 text-xs text-neutral-400">
                                            Try changing your search or filters.
                                        </p>
                                    </td>
                                </tr>
                            ) : (
                                users.map((user) => (
                                    <tr
                                        key={user.name}
                                        className="transition-colors hover:bg-[#faf9f8]"
                                    >
                                        <td className="px-5 py-4">
                                            <p className="font-medium text-neutral-800">
                                                {user.full_name}
                                            </p>
                                            <p className="mt-1 text-xs text-neutral-500">
                                                {user.email}
                                            </p>
                                        </td>

                                        <td className="px-5 py-4">
                                            <CategoryBadge category={user.category} />
                                        </td>

                                        <td className="px-5 py-4 text-neutral-600">
                                            {user.institution || "—"}
                                        </td>

                                        <td className="px-5 py-4 text-neutral-600">
                                            {user.username || "—"}
                                        </td>

                                        <td className="px-5 py-4">
                                            <StatusBadge enabled={user.enabled} />
                                        </td>

                                        <td className="px-5 py-4 text-neutral-500">
                                            {user.creation
                                                ? new Date(user.creation).toLocaleDateString()
                                                : "—"}
                                        </td>

                                        <td className="px-5 py-4">
                                            <div className="flex justify-end gap-2">
                                                <Button
                                                    variant="outline"
                                                    size="icon"
                                                    title="Edit user"
                                                    disabled={detailsLoading}
                                                    onClick={() => openEditForm(user.email)}
                                                    className="h-8 w-8"
                                                >
                                                    <Pencil className="h-3.5 w-3.5" />
                                                </Button>

                                                <Button
                                                    variant="outline"
                                                    size="icon"
                                                    title={user.enabled ? "Disable user" : "Enable user"}
                                                    onClick={() => handleToggleStatus(user)}
                                                    className="h-8 w-8"
                                                >
                                                    {user.enabled
                                                        ? <UserX className="h-3.5 w-3.5 text-red-600" />
                                                        : <UserCheck className="h-3.5 w-3.5 text-green-600" />
                                                    }
                                                </Button>
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>

                {/* PAGINATION */}
                <div className="flex items-center justify-between border-t border-neutral-100 px-5 py-4">
                    <p className="text-xs text-neutral-500">
                        Showing {total === 0 ? 0 : start + 1}–{Math.min(start + PAGE_SIZE, total)} of {total}
                    </p>

                    <div className="flex items-center gap-2">
                        <Button
                            variant="outline"
                            size="sm"
                            disabled={start === 0 || loading}
                            onClick={() => setStart((prev) => Math.max(0, prev - PAGE_SIZE))}
                        >
                            <ChevronLeft className="mr-1 h-4 w-4" />
                            Previous
                        </Button>

                        <span className="px-2 text-xs text-neutral-500">
                            {currentPage} / {Math.max(totalPages, 1)}
                        </span>

                        <Button
                            variant="outline"
                            size="sm"
                            disabled={start + PAGE_SIZE >= total || loading}
                            onClick={() => setStart((prev) => prev + PAGE_SIZE)}
                        >
                            Next
                            <ChevronRight className="ml-1 h-4 w-4" />
                        </Button>
                    </div>
                </div>
            </Card>

            {/* CREATE / EDIT DIALOG */}
            {showForm && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
                    <div className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl border border-neutral-200 bg-white shadow-xl">

                        <div className="border-b border-neutral-100 px-6 py-5">
                            <p className="text-xs font-semibold uppercase tracking-widest text-[#1a237e]">
                                User Administration
                            </p>

                            <h2 className="mt-1 font-serif text-2xl font-bold">
                                {selectedUser ? "Edit User" : "Create User"}
                            </h2>

                            <p className="mt-1 text-sm text-neutral-500">
                                {selectedUser
                                    ? "Update institutional account information."
                                    : "Create a new institutional account."}
                            </p>
                        </div>

                        <form onSubmit={handleSubmit} className="space-y-5 p-6">

                            {/* PERSONAL INFORMATION */}
                            <div>
                                <h3 className="mb-3 text-sm font-semibold">
                                    Personal Information
                                </h3>

                                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                    <div>
                                        <label className="mb-1.5 block text-xs font-medium text-neutral-600">
                                            First Name *
                                        </label>
                                        <Input
                                            required
                                            value={form.first_name}
                                            onChange={(e) =>
                                                setForm({ ...form, first_name: e.target.value })
                                            }
                                            className={inputClass}
                                            placeholder="First name"
                                        />
                                    </div>

                                    <div>
                                        <label className="mb-1.5 block text-xs font-medium text-neutral-600">
                                            Last Name *
                                        </label>
                                        <Input
                                            required
                                            value={form.last_name}
                                            onChange={(e) =>
                                                setForm({ ...form, last_name: e.target.value })
                                            }
                                            className={inputClass}
                                            placeholder="Last name"
                                        />
                                    </div>
                                </div>
                            </div>

                            {/* INSTITUTIONAL INFORMATION */}
                            <div>
                                <h3 className="mb-3 text-sm font-semibold">
                                    Institutional Information
                                </h3>

                                <div className="space-y-4">
                                    <div>
                                        <label className="mb-1.5 block text-xs font-medium text-neutral-600">
                                            User Category *
                                        </label>

                                        <select
                                            required
                                            value={form.category}
                                            onChange={(e) =>
                                                setForm({
                                                    ...form,
                                                    category: e.target.value as UserCategory,
                                                })
                                            }
                                            className={selectClass}
                                        >
                                            {CATEGORIES.map((item) => (
                                                <option key={item} value={item}>
                                                    {item}
                                                </option>
                                            ))}
                                        </select>
                                    </div>

                                    <div>
                                        <label className="mb-1.5 block text-xs font-medium text-neutral-600">
                                            Institution *
                                        </label>

                                        <Input
                                            required
                                            value={form.institution}
                                            onChange={(e) =>
                                                setForm({ ...form, institution: e.target.value })
                                            }
                                            className={inputClass}
                                            placeholder="Enter institution name"
                                        />
                                    </div>
                                </div>
                            </div>

                            {/* ACCOUNT INFORMATION */}
                            <div>
                                <h3 className="mb-3 text-sm font-semibold">
                                    Account Information
                                </h3>

                                {selectedUser ? (
                                    <div className="rounded-lg border border-neutral-200 bg-[#faf9f8] p-4">
                                        <p className="text-xs text-neutral-500">
                                            Institutional Email
                                        </p>
                                        <p className="mt-1 break-all text-sm font-medium">
                                            {selectedUser.email}
                                        </p>
                                        <p className="mt-2 text-xs text-neutral-500">
                                            Email address cannot be changed.
                                        </p>
                                    </div>
                                ) : (
                                    <div className="rounded-lg border border-[#8e1b1b]/15 bg-[#8e1b1b]/5 p-4">
                                        <p className="text-xs font-medium text-[#8e1b1b]">
                                            Institutional email will be generated automatically.
                                        </p>
                                        <p className="mt-1 text-xs text-neutral-600">
                                            Based on the user's name and selected category.
                                        </p>
                                    </div>
                                )}

                                <div className="mt-4">
                                    <label className="mb-1.5 block text-xs font-medium text-neutral-600">
                                        Additional Roles
                                    </label>

                                    <Input
                                        value={form.additional_roles}
                                        onChange={(e) =>
                                            setForm({
                                                ...form,
                                                additional_roles: e.target.value,
                                            })
                                        }
                                        className={inputClass}
                                        placeholder="Accounts User, Desk User"
                                    />

                                    <p className="mt-1 text-xs text-neutral-400">
                                        Separate multiple role names with commas.
                                    </p>
                                </div>

                                {!selectedUser && (
                                    <div className="mt-4">
                                        <label className="mb-1.5 block text-xs font-medium text-neutral-600">
                                            Initial Password
                                        </label>

                                        <Input
                                            type="password"
                                            value={form.password}
                                            onChange={(e) =>
                                                setForm({
                                                    ...form,
                                                    password: e.target.value,
                                                })
                                            }
                                            className={inputClass}
                                            placeholder="Optional"
                                        />

                                        <p className="mt-1 text-xs text-neutral-400">
                                            Leave empty if you don't want to set a password here.
                                        </p>
                                    </div>
                                )}
                            </div>

                            {/* ACTIONS */}
                            <div className="flex justify-end gap-3 border-t border-neutral-100 pt-5">
                                <Button
                                    type="button"
                                    variant="outline"
                                    onClick={closeForm}
                                    disabled={saving}
                                >
                                    Cancel
                                </Button>

                                <Button
                                    type="submit"
                                    disabled={saving}
                                    className="bg-[#8e1b1b] px-6 hover:bg-[#741515]"
                                >
                                    {saving
                                        ? "Saving..."
                                        : selectedUser
                                            ? "Save Changes"
                                            : "Create User"
                                    }
                                </Button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

        </div>
    );
}
