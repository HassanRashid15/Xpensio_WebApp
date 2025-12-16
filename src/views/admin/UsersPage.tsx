"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Users,
  Search,
  Edit,
  Trash2,
  Unlock,
  Shield,
  Mail,
  Calendar,
  DollarSign,
  ArrowLeft,
  Wallet,
  UserPlus,
  Eye,
  EyeOff,
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/contexts/AuthContext";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";

interface User {
  _id: string;
  firstName: string;
  lastName: string;
  name?: string; // Computed full name for backward compatibility
  email: string;
  role: "admin" | "user" | "HR" | "superadmin";
  isVerified: boolean;
  isActive?: boolean;
  createdAt: string;
  updatedAt?: string;
  lastLogin?: string;
  lockUntil?: Date;
  stats: {
    expenseCount: number;
    incomeCount: number;
    totalExpenses: number;
    totalIncome: number;
    netBalance: number;
  };
}

const UsersPage = () => {
  const { user } = useAuth();
  const router = useRouter();
  const { toast } = useToast();
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState<string>("all");
  const [verifiedFilter, setVerifiedFilter] = useState<string>("all");
  const [activeFilter, setActiveFilter] = useState<string>("all");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [editForm, setEditForm] = useState({
    firstName: "",
    lastName: "",
    email: "",
    role: "admin" as "admin" | "HR" | "superadmin",
    isVerified: false,
  });
  const [addDialogOpen, setAddDialogOpen] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [addForm, setAddForm] = useState({
    firstName: "",
    lastName: "",
    email: "",
    password: "",
    role: "admin" as "admin" | "HR" | "superadmin",
  });

  useEffect(() => {
    // All authenticated users can access user management
    fetchUsers();
  }, [user, router, page, search, roleFilter, verifiedFilter, activeFilter]);

  const fetchUsers = async (overrideParams?: {
    page?: number;
    search?: string;
    roleFilter?: string;
    verifiedFilter?: string;
    activeFilter?: string;
  }) => {
    try {
      setLoading(true);
      const currentPage = overrideParams?.page ?? page;
      const currentSearch = overrideParams?.search ?? search;
      const currentRoleFilter = overrideParams?.roleFilter ?? roleFilter;
      const currentVerifiedFilter = overrideParams?.verifiedFilter ?? verifiedFilter;
      const currentActiveFilter = overrideParams?.activeFilter ?? activeFilter;

      const params = new URLSearchParams({
        page: currentPage.toString(),
        limit: "20",
      });
      if (currentSearch) params.append("search", currentSearch);
      if (currentRoleFilter !== "all") params.append("role", currentRoleFilter);
      if (currentVerifiedFilter !== "all")
        params.append("isVerified", currentVerifiedFilter === "verified" ? "true" : "false");
      if (currentActiveFilter !== "all")
        params.append("isActive", currentActiveFilter === "active" ? "true" : "false");

      const response = await fetch(`/api/admin/users?${params}`);
      if (response.ok) {
        const data = await response.json();
        setUsers(data.users);
        setTotalPages(data.pagination.totalPages);
      }
    } catch (error) {
      console.error("Failed to fetch users:", error);
      toast({
        title: "Error",
        description: "Failed to load users",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (user: User) => {
    setEditingUser(user);
    // Map user role to editable role (preserve superadmin, map user to admin)
    const editRole = user.role === "user" 
      ? "admin" 
      : (user.role === "superadmin" 
        ? "superadmin" 
        : (user.role === "HR" 
          ? "HR" 
          : "admin"));
    setEditForm({
      firstName: user.firstName,
      lastName: user.lastName,
      email: user.email,
      role: editRole as "admin" | "HR" | "superadmin",
      isVerified: user.isVerified,
    });
    setEditDialogOpen(true);
  };

  const handleUpdate = async () => {
    if (!editingUser) return;

    try {
      const response = await fetch(`/api/admin/users/${editingUser._id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(editForm),
      });

      if (response.ok) {
        toast({
          title: "Success",
          description: "User updated successfully",
        });
        setEditDialogOpen(false);
        fetchUsers();
      } else {
        const error = await response.json();
        toast({
          title: "Error",
          description: error.error || "Failed to update user",
          variant: "destructive",
        });
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to update user",
        variant: "destructive",
      });
    }
  };

  const handleDelete = async (userId: string, userName: string) => {
    if (!confirm(`Are you sure you want to delete ${userName}? This action cannot be undone.`))
      return;

    try {
      const response = await fetch(`/api/admin/users/${userId}`, {
        method: "DELETE",
      });

      if (response.ok) {
        const data = await response.json();
        if (data.requiresApproval) {
          toast({
            title: "Approval Request Created",
            description: data.message || "Superadmin will review this request within 24 hours.",
          });
        } else {
          toast({
            title: "Success",
            description: "User deleted successfully",
          });
        }
        fetchUsers();
      } else {
        const error = await response.json();
        toast({
          title: "Error",
          description: error.error || "Failed to delete user",
          variant: "destructive",
        });
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to delete user",
        variant: "destructive",
      });
    }
  };

  const handleUnlock = async (userId: string) => {
    try {
      const response = await fetch(`/api/admin/users/${userId}/unlock`, {
        method: "POST",
      });

      if (response.ok) {
        toast({
          title: "Success",
          description: "Account unlocked successfully",
        });
        fetchUsers();
      } else {
        toast({
          title: "Error",
          description: "Failed to unlock account",
          variant: "destructive",
        });
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to unlock account",
        variant: "destructive",
      });
    }
  };

  const handleAddUser = async () => {
    // Validate form
    if (!addForm.firstName.trim() || !addForm.lastName.trim() || !addForm.email.trim() || !addForm.password.trim()) {
      toast({
        title: "Error",
        description: "All fields are required",
        variant: "destructive",
      });
      return;
    }

    if (addForm.password.length < 6) {
      toast({
        title: "Error",
        description: "Password must be at least 6 characters",
        variant: "destructive",
      });
      return;
    }

    try {
      const response = await fetch("/api/admin/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(addForm),
      });

      if (response.ok) {
        toast({
          title: "Success",
          description: "User created successfully and verified",
        });
        setAddDialogOpen(false);
        setShowPassword(false);
        setAddForm({
          firstName: "",
          lastName: "",
          email: "",
          password: "",
          role: "admin",
        });
        // Reset filters to show all users including the newly created one
        setSearch("");
        setRoleFilter("all");
        setVerifiedFilter("all");
        setActiveFilter("all");
        setPage(1);
        // Explicitly fetch users with reset filters to ensure the new user appears
        fetchUsers({
          page: 1,
          search: "",
          roleFilter: "all",
          verifiedFilter: "all",
          activeFilter: "all",
        });
      } else {
        const error = await response.json();
        toast({
          title: "Error",
          description: error.error || "Failed to create user",
          variant: "destructive",
        });
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to create user",
        variant: "destructive",
      });
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
    }).format(amount);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  if (loading && users.length === 0) {
    return (
      <div className="min-h-screen bg-muted/30 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
          <p className="mt-4 text-muted-foreground">Loading users...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-muted/30">
      {/* <header className="border-b border-border bg-background">
        <div className="container flex h-16 items-center justify-between">
          <div className="flex items-center space-x-2">
            <Wallet className="h-6 w-6 text-primary" />
            <span className="text-xl font-bold">Xpensio Admin</span>
          </div>
          <Link href="/admin">
            <Button variant="ghost" size="sm">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Dashboard
            </Button>
          </Link>
        </div>
      </header> */}

      <main className="w-full py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2">User Management</h1>
          <p className="text-muted-foreground">Manage all users in the system</p>
        </div>

        {/* Filters */}
        <Card className="mb-6 w-full">
          <CardContent className="pt-6">
            <div className="flex flex-col md:flex-row gap-4">
              <div className="flex-1">
                {/* <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="Search by name or email..."
                    value={search}
                    onChange={(e) => {
                      setSearch(e.target.value);
                      setPage(1);
                    }}
                    className="pl-10"
                  />
                </div> */}
              </div>
              <Select value={roleFilter} onValueChange={setRoleFilter}>
                <SelectTrigger className="w-[150px]">
                  <SelectValue placeholder="Role" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Roles</SelectItem>
                  {user?.role === "superadmin" && (
                    <SelectItem value="superadmin">Super Admin</SelectItem>
                  )}
                  <SelectItem value="admin">Admin</SelectItem>
                  <SelectItem value="HR">HR</SelectItem>
                  <SelectItem value="user">User</SelectItem>
                </SelectContent>
              </Select>
              <Select value={verifiedFilter} onValueChange={setVerifiedFilter}>
                <SelectTrigger className="w-[150px]">
                  <SelectValue placeholder="Verification" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Verification</SelectItem>
                  <SelectItem value="verified">Verified</SelectItem>
                  <SelectItem value="unverified">Unverified</SelectItem>
                </SelectContent>
              </Select>
              <Select value={activeFilter} onValueChange={setActiveFilter}>
                <SelectTrigger className="w-[150px]">
                  <SelectValue placeholder="Account Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Accounts</SelectItem>
                  <SelectItem value="active">Active</SelectItem>
                  <SelectItem value="inactive">Deactivated</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        {/* Users Table */}
        <Card className="w-full">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>Users ({users.length})</CardTitle>
                <CardDescription>Manage user accounts and permissions</CardDescription>
              </div>
              <Button onClick={() => setAddDialogOpen(true)}>
                <UserPlus className="h-4 w-4 mr-2" />
                Add User
              </Button>
            </div>
          </CardHeader>
          <CardContent className="w-full p-0">
            {users.length > 0 ? (
              <>
                <div className="w-full overflow-x-auto px-6 pt-6">
                  <div className="relative w-full overflow-auto">
                    <table className="w-full caption-bottom text-sm" style={{ minWidth: '100%', width: '100%' }}>
                    <TableHeader>
                      <TableRow>
                        <TableHead className="min-w-[200px]">User</TableHead>
                        <TableHead className="min-w-[120px]">Role</TableHead>
                        <TableHead className="min-w-[140px]">Status</TableHead>
                        <TableHead className="min-w-[180px]">Financial Stats</TableHead>
                        <TableHead className="min-w-[150px]">Last Login</TableHead>
                        <TableHead className="min-w-[130px]">Created At</TableHead>
                        <TableHead className="min-w-[130px]">Updated At</TableHead>
                        <TableHead className="min-w-[120px]">Transactions</TableHead>
                        <TableHead className="min-w-[130px]">Joined</TableHead>
                        <TableHead className="min-w-[140px] text-right">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {users.map((userItem) => (
                        <TableRow key={userItem._id}>
                          <TableCell>
                            <div>
                              <p className="font-medium">{userItem.firstName} {userItem.lastName}</p>
                              <p className="text-sm text-muted-foreground">{userItem.email}</p>
                            </div>
                          </TableCell>
                          <TableCell>
                            <Badge
                              variant={
                                userItem.role === "superadmin" 
                                  ? "default" 
                                  : userItem.role === "admin" || userItem.role === "HR" 
                                    ? "default" 
                                    : "secondary"
                              }
                              className={
                                userItem.role === "superadmin"
                                  ? "bg-purple-600 hover:bg-purple-700 text-white"
                                  : ""
                              }
                            >
                              {userItem.role === "superadmin" ? "Super Admin" : userItem.role}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            <div className="space-y-1">
                              <Badge variant={userItem.isVerified ? "default" : "outline"}>
                                {userItem.isVerified ? "Verified" : "Unverified"}
                              </Badge>
                              {userItem.isActive === false && (
                                <Badge variant="destructive" className="block mt-1">
                                  Deactivated
                                </Badge>
                              )}
                              {userItem.isActive !== false && userItem.lockUntil && new Date(userItem.lockUntil) > new Date() && (
                                <Badge variant="destructive" className="block mt-1">
                                  Locked
                                </Badge>
                              )}
                            </div>
                          </TableCell>
                          <TableCell>
                            <div className="text-sm">
                              <p>
                                <DollarSign className="h-3 w-3 inline mr-1" />
                                Balance:{" "}
                                <span
                                  className={
                                    userItem.stats.netBalance >= 0
                                      ? "text-green-600"
                                      : "text-red-600"
                                  }
                                >
                                  {formatCurrency(userItem.stats.netBalance)}
                                </span>
                              </p>
                              <p className="text-muted-foreground">
                                {userItem.stats.expenseCount + userItem.stats.incomeCount}{" "}
                                transactions
                              </p>
                            </div>
                          </TableCell>
                          <TableCell>
                            <div className="text-sm">
                              <p>{userItem.lastLogin ? formatDate(userItem.lastLogin) : "Never"}</p>
                              {userItem.lastLogin && (
                                <p className="text-muted-foreground">
                                  Last: {formatDate(userItem.lastLogin)}
                                </p>
                              )}
                            </div>
                          </TableCell>
                          <TableCell>
                            <div className="text-sm">
                              <p>{formatDate(userItem.createdAt)}</p>
                            </div>
                          </TableCell>
                          <TableCell>
                            <div className="text-sm">
                              <p>{userItem.updatedAt ? formatDate(userItem.updatedAt) : formatDate(userItem.createdAt)}</p>
                            </div>
                          </TableCell>
                          <TableCell>
                            <div className="text-sm">
                              <p>{userItem.stats.expenseCount + userItem.stats.incomeCount}</p>
                            </div>
                          </TableCell>
                          <TableCell>
                            <div className="text-sm">
                              <p>{formatDate(userItem.createdAt)}</p>
                            </div>
                          </TableCell>
                          <TableCell className="text-right">
                            <div className="flex justify-end gap-2">
                              <Button
                                variant="ghost"
                                size="icon"
                                onClick={() => {
                                  // Preview user details - you can customize this action
                                  toast({
                                    title: "User Preview",
                                    description: `${userItem.firstName} ${userItem.lastName} (${userItem.email})`,
                                  });
                                }}
                                title="Preview user"
                              >
                                <Eye className="h-4 w-4" />
                              </Button>
                              <Button
                                variant="ghost"
                                size="icon"
                                onClick={() => handleEdit(userItem)}
                                title="Edit user"
                              >
                                <Edit className="h-4 w-4" />
                              </Button>
                              {userItem.lockUntil &&
                                new Date(userItem.lockUntil) > new Date() && (
                                  <Button
                                    variant="ghost"
                                    size="icon"
                                    onClick={() => handleUnlock(userItem._id)}
                                    title="Unlock account"
                                  >
                                    <Unlock className="h-4 w-4" />
                                  </Button>
                                )}
                              {userItem._id.toString() !== user?.id && (
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  onClick={() => handleDelete(userItem._id, `${userItem.firstName} ${userItem.lastName}`)}
                                  title="Delete user"
                                >
                                  <Trash2 className="h-4 w-4 text-destructive" />
                                </Button>
                              )}
                            </div>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                    </table>
                  </div>
                </div>

                {/* Pagination */}
                {totalPages > 1 && (
                  <div className="flex items-center justify-between mt-4 px-6 pb-6">
                    <p className="text-sm text-muted-foreground">
                      Page {page} of {totalPages}
                    </p>
                    <div className="flex gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setPage((p) => Math.max(1, p - 1))}
                        disabled={page === 1}
                      >
                        Previous
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                        disabled={page === totalPages}
                      >
                        Next
                      </Button>
                    </div>
                  </div>
                )}
              </>
            ) : (
              <div className="text-center py-12 px-6">
                <Users className="h-12 w-12 mx-auto mb-4 text-muted-foreground opacity-50" />
                <p className="text-muted-foreground">No users found</p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Edit User Dialog */}
        <Dialog open={editDialogOpen} onOpenChange={setEditDialogOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Edit User</DialogTitle>
              <DialogDescription>Update user information and permissions</DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <Label htmlFor="firstName">First Name</Label>
                <Input
                  id="firstName"
                  value={editForm.firstName}
                  onChange={(e) => setEditForm({ ...editForm, firstName: e.target.value })}
                />
              </div>
              <div>
                <Label htmlFor="lastName">Last Name</Label>
                <Input
                  id="lastName"
                  value={editForm.lastName}
                  onChange={(e) => setEditForm({ ...editForm, lastName: e.target.value })}
                />
              </div>
              <div>
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  value={editForm.email}
                  onChange={(e) => setEditForm({ ...editForm, email: e.target.value })}
                />
              </div>
              <div>
                <Label htmlFor="role">Role</Label>
                <Select
                  value={editForm.role}
                  onValueChange={(value: "admin" | "HR" | "superadmin") =>
                    setEditForm({ ...editForm, role: value })
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {user?.role === "superadmin" && (
                      <SelectItem value="superadmin">Super Admin</SelectItem>
                    )}
                    <SelectItem value="admin">Admin</SelectItem>
                    <SelectItem value="HR">HR</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  id="verified"
                  checked={editForm.isVerified}
                  onChange={(e) =>
                    setEditForm({ ...editForm, isVerified: e.target.checked })
                  }
                  className="rounded"
                />
                <Label htmlFor="verified">Email Verified</Label>
              </div>
              <div className="flex justify-end gap-2">
                <Button variant="outline" onClick={() => setEditDialogOpen(false)}>
                  Cancel
                </Button>
                <Button onClick={handleUpdate}>Save Changes</Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>

        {/* Add User Dialog */}
        <Dialog open={addDialogOpen} onOpenChange={setAddDialogOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Add New User</DialogTitle>
              <DialogDescription>Create a new user account. The account will be automatically verified.</DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <Label htmlFor="addFirstName">First Name</Label>
                <Input
                  id="addFirstName"
                  value={addForm.firstName}
                  onChange={(e) => setAddForm({ ...addForm, firstName: e.target.value })}
                  placeholder="Enter first name"
                />
              </div>
              <div>
                <Label htmlFor="addLastName">Last Name</Label>
                <Input
                  id="addLastName"
                  value={addForm.lastName}
                  onChange={(e) => setAddForm({ ...addForm, lastName: e.target.value })}
                  placeholder="Enter last name"
                />
              </div>
              <div>
                <Label htmlFor="addEmail">Email</Label>
                <Input
                  id="addEmail"
                  type="email"
                  value={addForm.email}
                  onChange={(e) => setAddForm({ ...addForm, email: e.target.value })}
                  placeholder="Enter email address"
                />
              </div>
              <div>
                <Label htmlFor="addPassword">Password</Label>
                <div className="relative">
                  <Input
                    id="addPassword"
                    type={showPassword ? "text" : "password"}
                    value={addForm.password}
                    onChange={(e) => setAddForm({ ...addForm, password: e.target.value })}
                    placeholder="Enter password (min 6 characters)"
                    className="pr-10"
                  />
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent"
                    onClick={() => setShowPassword(!showPassword)}
                    title={showPassword ? "Hide password" : "Show password"}
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4 text-muted-foreground" />
                    ) : (
                      <Eye className="h-4 w-4 text-muted-foreground" />
                    )}
                  </Button>
                </div>
              </div>
              <div>
                <Label htmlFor="addRole">Role</Label>
                <Select
                  value={addForm.role}
                  onValueChange={(value: "admin" | "HR" | "superadmin") =>
                    setAddForm({ ...addForm, role: value })
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {user?.role === "superadmin" && (
                      <SelectItem value="superadmin">Super Admin</SelectItem>
                    )}
                    <SelectItem value="admin">Admin</SelectItem>
                    <SelectItem value="HR">HR</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="flex justify-end gap-2">
                <Button variant="outline" onClick={() => {
                  setAddDialogOpen(false);
                  setShowPassword(false);
                  setAddForm({
                    firstName: "",
                    lastName: "",
                    email: "",
                    password: "",
                    role: "admin",
                  });
                }}>
                  Cancel
                </Button>
                <Button onClick={handleAddUser}>Add User</Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </main>
    </div>
  );
};

export default UsersPage;

