"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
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
  ClipboardCheck,
  CheckCircle,
  XCircle,
  Clock,
  Search,
  User,
  DollarSign,
  Calendar,
  FileText,
  AlertTriangle,
  Trash2,
  Ban,
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/contexts/AuthContext";
import { Badge } from "@/components/ui/badge";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

interface Approval {
  _id: string;
  type: "expense" | "income" | "budget" | "user" | "subscription" | "other";
  status: "pending" | "approved" | "rejected";
  title: string;
  description: string;
  amount?: number;
  requestedBy: {
    _id: string;
    name: string;
    email: string;
  };
  createdAt: string;
  reviewedAt?: string;
  reviewedBy?: {
    _id: string;
    name: string;
  };
  rejectionReason?: string;
  expiresAt?: string | null;
  isExpired?: boolean;
  hoursRemaining?: number | null;
  metadata?: Record<string, any>;
}

interface AdminUser {
  _id: string;
  firstName: string;
  lastName: string;
  name: string;
  email: string;
  role: string;
}

const ApprovalsPage = () => {
  const { user } = useAuth();
  const router = useRouter();
  const { toast } = useToast();
  const [approvals, setApprovals] = useState<Approval[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [typeFilter, setTypeFilter] = useState<string>("all");
  const [admins, setAdmins] = useState<AdminUser[]>([]);
  const [selectedAdminId, setSelectedAdminId] = useState<string>("all");
  const [approveDialogOpen, setApproveDialogOpen] = useState(false);
  const [rejectDialogOpen, setRejectDialogOpen] = useState(false);
  const [revokeDialogOpen, setRevokeDialogOpen] = useState(false);
  const [selectedApproval, setSelectedApproval] = useState<Approval | null>(null);
  const [selectedUserId, setSelectedUserId] = useState<string | null>(null);
  const [selectedUserName, setSelectedUserName] = useState<string>("");
  const [activeSubscriptions, setActiveSubscriptions] = useState<any[]>([]);
  const [loadingSubscriptions, setLoadingSubscriptions] = useState(false);
  const [rejectionReason, setRejectionReason] = useState<string>("");
  const isSuperAdmin = user?.role === "superadmin";

  // Debounce search input
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search);
    }, 500);

    return () => clearTimeout(timer);
  }, [search]);

  useEffect(() => {
    if (user?.role !== "superadmin") {
      router.push("/admin");
      return;
    }
    if (isSuperAdmin) {
      fetchAdmins();
    }
    fetchApprovals();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user, router, isSuperAdmin]);

  useEffect(() => {
    // Refetch approvals when filters or admin selection changes
    if (user?.role === "superadmin") {
      fetchApprovals();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [statusFilter, typeFilter, debouncedSearch, selectedAdminId]);

  const fetchAdmins = async () => {
    try {
      const response = await fetch("/api/admin/users?role=admin&limit=100", {
        credentials: "include",
      });
      if (response.ok) {
        const data = await response.json();
        // Filter to get only admin and superadmin users
        const adminUsers = data.users.filter(
          (u: AdminUser) => u.role === "admin" || u.role === "superadmin"
        );
        setAdmins(adminUsers);
      }
    } catch (error) {
      console.error("Failed to fetch admins:", error);
    }
  };

  const fetchApprovals = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      if (debouncedSearch) params.append("search", debouncedSearch);
      if (statusFilter !== "all") params.append("status", statusFilter);
      if (typeFilter !== "all") params.append("type", typeFilter);
      // Add userId filter if viewing specific admin
      if (selectedAdminId !== "all" && isSuperAdmin) {
        params.append("userId", selectedAdminId);
      }

      const response = await fetch(`/api/admin/approvals?${params}`, {
        credentials: "include",
      });
      
      if (response.ok) {
        const data = await response.json();
        setApprovals(data.approvals || []);
      } else {
        const error = await response.json();
        toast({
          title: "Error",
          description: error.error || "Failed to load approvals",
          variant: "destructive",
        });
        setApprovals([]);
      }
    } catch (error) {
      console.error("Failed to fetch approvals:", error);
      toast({
        title: "Error",
        description: "Failed to load approvals",
        variant: "destructive",
      });
      setApprovals([]);
    } finally {
      setLoading(false);
    }
  };

  const fetchActiveSubscriptions = async () => {
    try {
      setLoadingSubscriptions(true);
      const response = await fetch("/api/admin/subscriptions/active", {
        credentials: "include",
      });
      
      if (response.ok) {
        const data = await response.json();
        setActiveSubscriptions(data.subscriptions || []);
      } else {
        console.error("Failed to fetch active subscriptions");
        setActiveSubscriptions([]);
      }
    } catch (error) {
      console.error("Failed to fetch active subscriptions:", error);
      setActiveSubscriptions([]);
    } finally {
      setLoadingSubscriptions(false);
    }
  };

  const handleApproveClick = (approval: Approval) => {
    setSelectedApproval(approval);
    setApproveDialogOpen(true);
  };

  const handleApprove = async () => {
    if (!selectedApproval) return;

    try {
      const response = await fetch(`/api/admin/approvals/${selectedApproval._id}/approve`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
      });

      if (response.ok) {
        toast({
          title: "Success",
          description: "Approval request approved successfully",
        });
        setApproveDialogOpen(false);
        setSelectedApproval(null);
        fetchApprovals();
      } else {
        const error = await response.json();
        toast({
          title: "Error",
          description: error.error || "Failed to approve request",
          variant: "destructive",
        });
      }
    } catch (error) {
      console.error("Failed to approve:", error);
      toast({
        title: "Error",
        description: "Failed to approve request",
        variant: "destructive",
      });
    }
  };

  const handleRejectClick = (approval: Approval) => {
    setSelectedApproval(approval);
    setRejectDialogOpen(true);
  };

  const handleReject = async () => {
    if (!selectedApproval) return;

    try {
      const response = await fetch(`/api/admin/approvals/${selectedApproval._id}/reject`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ rejectionReason: rejectionReason.trim() || "No reason provided" }),
      });

      if (response.ok) {
        toast({
          title: "Success",
          description: "Approval request rejected",
        });
        setRejectDialogOpen(false);
        setSelectedApproval(null);
        setRejectionReason("");
        fetchApprovals();
      } else {
        const error = await response.json();
        toast({
          title: "Error",
          description: error.error || "Failed to reject request",
          variant: "destructive",
        });
      }
    } catch (error) {
      console.error("Failed to reject:", error);
      toast({
        title: "Error",
        description: "Failed to reject request",
        variant: "destructive",
      });
    }
  };

  const handleRevokeSubscriptionClick = (userId: string, userName: string) => {
    setSelectedUserId(userId);
    setSelectedUserName(userName);
    setRevokeDialogOpen(true);
  };

  const handleRevokeSubscription = async () => {
    if (!selectedUserId) return;

    try {
      const response = await fetch(`/api/admin/subscriptions/${selectedUserId}/revoke`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
      });

      if (response.ok) {
        toast({
          title: "Success",
          description: `Subscription revoked successfully for ${selectedUserName}`,
        });
        setRevokeDialogOpen(false);
        setSelectedUserId(null);
        setSelectedUserName("");
        fetchApprovals();
        fetchActiveSubscriptions(); // Refresh active subscriptions list
      } else {
        const error = await response.json();
        toast({
          title: "Error",
          description: error.error || "Failed to revoke subscription",
          variant: "destructive",
        });
      }
    } catch (error) {
      console.error("Failed to revoke subscription:", error);
      toast({
        title: "Error",
        description: "Failed to revoke subscription",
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
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "pending":
        return (
          <Badge variant="outline" className="bg-yellow-50 text-yellow-700 border-yellow-300">
            <Clock className="h-3 w-3 mr-1" />
            Pending
          </Badge>
        );
      case "approved":
        return (
          <Badge variant="outline" className="bg-green-50 text-green-700 border-green-300">
            <CheckCircle className="h-3 w-3 mr-1" />
            Approved
          </Badge>
        );
      case "rejected":
        return (
          <Badge variant="outline" className="bg-red-50 text-red-700 border-red-300">
            <XCircle className="h-3 w-3 mr-1" />
            Rejected
          </Badge>
        );
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  const getTypeBadge = (type: string) => {
    const typeLabels: Record<string, string> = {
      expense: "Expense",
      income: "Income",
      budget: "Budget",
      subscription: "Subscription",
      user: "User",
      other: "Other",
    };
    return <Badge variant="secondary">{typeLabels[type] || type}</Badge>;
  };

  if (loading && approvals.length === 0) {
    return (
      <div className="min-h-screen bg-muted/30 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
          <p className="mt-4 text-muted-foreground">Loading approvals...</p>
        </div>
      </div>
    );
  }

  const selectedAdmin = admins.find((admin) => admin._id === selectedAdminId);
  const displayName = selectedAdminId === "all" 
    ? "the platform" 
    : `${selectedAdmin?.firstName} ${selectedAdmin?.lastName}`;

  return (
    <div className="min-h-screen bg-muted/30">
      <main className="container py-8 max-w-full px-4 sm:px-6 lg:px-8">
        <div className="mb-8">
          <div className="flex items-center gap-4 mb-2 flex-wrap">
            <h1 className="text-3xl font-bold">Approvals</h1>
            {isSuperAdmin && (
              <Select value={selectedAdminId} onValueChange={setSelectedAdminId}>
                <SelectTrigger className="w-[250px]">
                  <SelectValue placeholder="Select an admin" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Admins (Platform View)</SelectItem>
                  {admins.map((admin) => (
                    <SelectItem key={admin._id} value={admin._id}>
                      {admin.firstName} {admin.lastName} ({admin.email})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          </div>
          <p className="text-muted-foreground">
            {selectedAdminId === "all" || !isSuperAdmin
              ? "Review and manage approval requests across the platform"
              : `Viewing approval requests for ${displayName}.`}
          </p>
        </div>

        {/* Filters */}
        <Card className="mb-6">
          <CardContent className="pt-6">
            <div className="flex flex-col md:flex-row gap-4">
              <div className="flex-1">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="Search by title, description, or requester..."
                    value={search}
                    onChange={(e) => {
                      setSearch(e.target.value);
                    }}
                    className="pl-10"
                  />
                </div>
              </div>
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-[150px]">
                  <SelectValue placeholder="Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Status</SelectItem>
                  <SelectItem value="pending">Pending</SelectItem>
                  <SelectItem value="approved">Approved</SelectItem>
                  <SelectItem value="rejected">Rejected</SelectItem>
                </SelectContent>
              </Select>
              <Select value={typeFilter} onValueChange={setTypeFilter}>
                <SelectTrigger className="w-[150px]">
                  <SelectValue placeholder="Type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Types</SelectItem>
                  <SelectItem value="expense">Expense</SelectItem>
                  <SelectItem value="income">Income</SelectItem>
                  <SelectItem value="budget">Budget</SelectItem>
                  <SelectItem value="subscription">Subscription</SelectItem>
                  <SelectItem value="user">User</SelectItem>
                  <SelectItem value="other">Other</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        {/* Active Subscriptions Section - Superadmin Only */}
        {isSuperAdmin && (
          <Card className="mb-6">
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>Active Subscriptions ({activeSubscriptions.length})</CardTitle>
                  <CardDescription>
                    Manage and revoke subscriptions for any admin at any time
                  </CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              {loadingSubscriptions ? (
                <div className="text-center py-8">Loading subscriptions...</div>
              ) : activeSubscriptions.length > 0 ? (
                <div className="w-full">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>User</TableHead>
                        <TableHead>Email</TableHead>
                        <TableHead>Plan</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>Started</TableHead>
                        <TableHead>Expires</TableHead>
                        <TableHead className="text-right">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {activeSubscriptions.map((sub) => (
                        <TableRow key={sub._id}>
                          <TableCell className="font-medium">
                            {sub.firstName} {sub.lastName}
                          </TableCell>
                          <TableCell>{sub.email}</TableCell>
                          <TableCell>
                            <Badge variant="secondary" className="capitalize">
                              {sub.subscriptionPlan}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            <Badge
                              variant={
                                sub.subscriptionStatus === "active"
                                  ? "default"
                                  : sub.subscriptionStatus === "trial"
                                  ? "outline"
                                  : "secondary"
                              }
                              className="capitalize"
                            >
                              {sub.subscriptionStatus}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            {sub.subscriptionStartedAt
                              ? formatDate(sub.subscriptionStartedAt)
                              : "-"}
                          </TableCell>
                          <TableCell>
                            {sub.subscriptionExpiresAt
                              ? formatDate(sub.subscriptionExpiresAt)
                              : "-"}
                          </TableCell>
                          <TableCell className="text-right">
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() =>
                                handleRevokeSubscriptionClick(
                                  sub._id,
                                  `${sub.firstName} ${sub.lastName}`
                                )
                              }
                              className="text-orange-600 hover:text-orange-700 hover:bg-orange-50"
                            >
                              <Ban className="h-4 w-4 mr-1" />
                              Revoke
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              ) : (
                <div className="text-center py-8 text-muted-foreground">
                  No active subscriptions found
                </div>
              )}
            </CardContent>
          </Card>
        )}

        {/* Approvals Table */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>Approval Requests ({approvals.length})</CardTitle>
                <CardDescription>Review and manage pending approval requests</CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent className="p-6">
            {approvals.length > 0 ? (
              <div className="w-full">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="w-[100px]">Type</TableHead>
                      <TableHead className="min-w-[150px]">Title</TableHead>
                      <TableHead className="min-w-[250px]">Description</TableHead>
                      <TableHead className="w-[120px]">Amount</TableHead>
                      <TableHead className="min-w-[200px]">Requested By</TableHead>
                      <TableHead className="w-[150px]">Status</TableHead>
                      <TableHead className="min-w-[180px]">Created At</TableHead>
                      <TableHead className="w-[180px] text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {approvals.map((approval) => {
                      // Extract admin info from metadata if available
                      const requestedByName = approval.metadata?.requestedByName || approval.requestedBy.name;
                      const targetUserName = approval.metadata?.userName || "";
                      const targetUserEmail = approval.metadata?.userEmail || "";
                      const targetUserRole = approval.metadata?.userRole || "";
                      
                      return (
                        <TableRow key={approval._id}>
                          <TableCell>{getTypeBadge(approval.type)}</TableCell>
                          <TableCell>
                            <div className="font-medium">{approval.title}</div>
                          </TableCell>
                          <TableCell>
                            <div className="text-sm text-muted-foreground">
                              {approval.description}
                            </div>
                            {approval.type === "subscription" && approval.metadata && (
                              <div className="text-xs text-muted-foreground mt-2 space-y-1">
                                {approval.metadata.isPlanChange && (
                                  <div className="mb-2 p-2 bg-blue-500/10 border border-blue-500/30 rounded">
                                    <div className="font-semibold text-blue-400 mb-1">
                                      {approval.metadata.isUpgrade ? '⬆️ Upgrade' : '⬇️ Downgrade'}
                                    </div>
                                    <div>
                                      <span className="font-semibold">From:</span> {approval.metadata.currentPlanId === 'starter' ? 'Starter' : 'Growth'} 
                                      {approval.metadata.currentPlanPriceUsd ? (
                                        <> (${approval.metadata.currentPlanPriceUsd.toFixed(2)} / PKR {approval.metadata.currentPlanPricePkr?.toLocaleString() || approval.metadata.currentPlanPrice}/month)</>
                                      ) : (
                                        <> (PKR {approval.metadata.currentPlanPrice}/month)</>
                                      )}
                                    </div>
                                    <div>
                                      <span className="font-semibold">To:</span> {approval.metadata.planName || approval.metadata.planId}
                                      {approval.metadata.newPlanPriceUsd ? (
                                        <> (${approval.metadata.newPlanPriceUsd.toFixed(2)} / PKR {approval.metadata.newPlanPricePkr?.toLocaleString() || approval.metadata.newPlanPrice}/month)</>
                                      ) : (
                                        <> (PKR {approval.metadata.newPlanPrice}/month)</>
                                      )}
                                    </div>
                                    <div className="mt-1 space-y-1">
                                      <div>
                                        <span className="font-semibold">New Plan Price:</span> 
                                        {approval.metadata.newPlanPriceUsd ? (
                                          <> ${approval.metadata.newPlanPriceUsd.toFixed(2)} (PKR {approval.metadata.newPlanPricePkr?.toLocaleString() || approval.metadata.newPlanPrice})</>
                                        ) : (
                                          <> PKR {approval.metadata.newPlanPrice}</>
                                        )}
                                      </div>
                                      {approval.metadata.switchingFee && (
                                        <div>
                                          <span className="font-semibold">Switching Fee:</span> PKR {approval.metadata.switchingFee}
                                        </div>
                                      )}
                                      <div className="pt-1 border-t border-blue-500/20">
                                        <span className="font-semibold text-blue-400">
                                          Total Amount to Pay:
                                        </span> 
                                        <span className="font-bold text-blue-400">
                                          {approval.metadata.totalAmountUsd ? (
                                            <> ${approval.metadata.totalAmountUsd.toFixed(2)} (PKR {approval.metadata.totalAmountPkr?.toLocaleString() || approval.metadata.totalAmount || (approval.metadata.newPlanPricePkr || approval.metadata.newPlanPrice) + (approval.metadata.switchingFee || 0)})</>
                                          ) : (
                                            <> PKR {approval.metadata.totalAmount || (approval.metadata.newPlanPrice + (approval.metadata.switchingFee || 0))}</>
                                          )}
                                        </span>
                                      </div>
                                    </div>
                                  </div>
                                )}
                                {!approval.metadata.isPlanChange && approval.metadata.newPlanPriceUsd && (
                                  <div>
                                    <span className="font-semibold">Plan Price:</span> ${approval.metadata.newPlanPriceUsd.toFixed(2)} (PKR {approval.metadata.newPlanPricePkr?.toLocaleString() || approval.metadata.newPlanPrice})
                                  </div>
                                )}
                                {!approval.metadata.isPlanChange && (
                                  <div>
                                    <span className="font-semibold">Plan:</span> {approval.metadata.planName || approval.metadata.planId}
                                  </div>
                                )}
                                {approval.metadata.amount && (
                                  <div>
                                    <span className="font-semibold">Amount:</span> PKR {approval.metadata.amount}
                                  </div>
                                )}
                                {approval.metadata.notes && (
                                  <div>
                                    <span className="font-semibold">Notes:</span> {approval.metadata.notes}
                                  </div>
                                )}
                                {approval.metadata.receiptUrl && (
                                  <div>
                                    <a
                                      href={approval.metadata.receiptUrl}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className="text-blue-400 hover:underline"
                                    >
                                      📄 View Receipt
                                    </a>
                                  </div>
                                )}
                              </div>
                            )}
                            {approval.metadata?.action && (
                              <div className="text-xs text-muted-foreground mt-2 space-y-1">
                                <div>
                                  <span className="font-semibold">Requested by Admin:</span> {requestedByName}
                                </div>
                                {targetUserName && (
                                  <div>
                                    <span className="font-semibold">Target User:</span> {targetUserName} ({targetUserRole})
                                  </div>
                                )}
                              </div>
                            )}
                          </TableCell>
                          <TableCell>
                            {approval.amount ? (
                              <div className="font-medium">
                                <DollarSign className="h-3 w-3 inline mr-1" />
                                {formatCurrency(approval.amount)}
                              </div>
                            ) : (
                              <span className="text-muted-foreground">-</span>
                            )}
                          </TableCell>
                          <TableCell>
                            <div>
                              <p className="font-medium">{requestedByName}</p>
                              <p className="text-sm text-muted-foreground">{approval.requestedBy.email}</p>
                              {approval.metadata?.isSelfDeactivation && (
                                <Badge variant="secondary" className="mt-1 text-xs">
                                  Self Deactivation
                                </Badge>
                              )}
                            </div>
                          </TableCell>
                          <TableCell>
                            <div className="space-y-1">
                              {getStatusBadge(approval.status)}
                              {approval.status === "pending" && approval.expiresAt && (
                                <div className="text-xs">
                                  {approval.isExpired ? (
                                    <Badge variant="destructive" className="mt-1">
                                      <AlertTriangle className="h-3 w-3 mr-1" />
                                      Expired
                                    </Badge>
                                  ) : approval.hoursRemaining !== null && approval.hoursRemaining !== undefined ? (
                                    <Badge 
                                      variant={approval.hoursRemaining <= 6 ? "destructive" : approval.hoursRemaining <= 12 ? "outline" : "secondary"}
                                      className="mt-1"
                                    >
                                      <Clock className="h-3 w-3 mr-1" />
                                      {approval.hoursRemaining}h remaining
                                    </Badge>
                                  ) : null}
                                </div>
                              )}
                            </div>
                          </TableCell>
                          <TableCell>
                            <div className="text-sm">
                              <Calendar className="h-3 w-3 inline mr-1" />
                              {formatDate(approval.createdAt)}
                              {approval.expiresAt && (
                                <div className="text-xs text-muted-foreground mt-1">
                                  Expires: {formatDate(approval.expiresAt)}
                                </div>
                              )}
                            </div>
                          </TableCell>
                          <TableCell className="text-right">
                            {approval.status === "pending" && (
                              <div className="flex flex-col items-end gap-2">
                                {approval.isExpired && (
                                  <Badge variant="destructive" className="text-xs">
                                    Expired - Action Required
                                  </Badge>
                                )}
                                <div className="flex justify-end gap-2">
                                  <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={() => handleApproveClick(approval)}
                                    className="text-green-600 hover:text-green-700 hover:bg-green-50"
                                    disabled={approval.isExpired}
                                  >
                                    <CheckCircle className="h-4 w-4 mr-1" />
                                    Approve
                                  </Button>
                                  <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={() => handleRejectClick(approval)}
                                    className="text-red-600 hover:text-red-700 hover:bg-red-50"
                                  >
                                    <XCircle className="h-4 w-4 mr-1" />
                                    Reject
                                  </Button>
                                </div>
                              </div>
                            )}
                            {approval.status !== "pending" && (
                              <div className="flex flex-col items-end gap-2">
                                <div className="text-sm text-muted-foreground">
                                  {approval.reviewedBy && (
                                    <div>
                                      Reviewed by: {approval.reviewedBy.name}
                                      {approval.reviewedAt && (
                                        <div className="text-xs mt-1">
                                          {formatDate(approval.reviewedAt)}
                                        </div>
                                      )}
                                    </div>
                                  )}
                                </div>
                                {/* Show revoke subscription button for superadmins on approved subscription requests */}
                                {isSuperAdmin && approval.type === "subscription" && approval.status === "approved" && approval.metadata?.userId && (
                                  <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={() => handleRevokeSubscriptionClick(
                                      approval.metadata.userId,
                                      approval.metadata.userName || approval.requestedBy.name
                                    )}
                                    className="text-orange-600 hover:text-orange-700 hover:bg-orange-50"
                                  >
                                    <Ban className="h-4 w-4 mr-1" />
                                    Revoke Subscription
                                  </Button>
                                )}
                                {/* Show rejected status with reason */}
                                {approval.status === "rejected" && (
                                  <div className="text-xs text-red-400 mt-2 p-2 bg-red-500/10 border border-red-500/30 rounded max-w-xs">
                                    <strong>Rejection Reason:</strong>
                                    <div className="mt-1">
                                      {approval.rejectionReason || approval.metadata?.rejectionReason || "No reason provided"}
                                    </div>
                                  </div>
                                )}
                              </div>
                            )}
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </div>
            ) : (
              <div className="text-center py-12">
                <ClipboardCheck className="h-12 w-12 mx-auto mb-4 text-muted-foreground opacity-50" />
                <p className="text-muted-foreground">No approval requests found</p>
                <p className="text-sm text-muted-foreground mt-2">
                  Approval requests will appear here when users submit items for review.
                </p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Approve Confirmation Dialog */}
        <AlertDialog open={approveDialogOpen} onOpenChange={setApproveDialogOpen}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Approve Request</AlertDialogTitle>
              <AlertDialogDescription>
                {selectedApproval && (
                  <>
                    Are you sure you want to approve this request?
                    <br />
                    <br />
                    <strong>Title:</strong> {selectedApproval.title}
                    <br />
                    <strong>Requested By:</strong> {selectedApproval.metadata?.requestedByName || selectedApproval.requestedBy.name}
                    <br />
                    {selectedApproval.metadata?.userName && (
                      <>
                        <strong>Target User:</strong> {selectedApproval.metadata.userName} ({selectedApproval.metadata.userRole})
                        <br />
                      </>
                    )}
                    <br />
                    This action will {selectedApproval.metadata?.action === "delete" ? "permanently delete" : selectedApproval.metadata?.action === "deactivate" ? "deactivate" : "process"} the request.
                  </>
                )}
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancel</AlertDialogCancel>
              <AlertDialogAction
                onClick={handleApprove}
                className="bg-green-600 hover:bg-green-700"
              >
                Approve
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>

        {/* Reject Confirmation Dialog */}
        <AlertDialog open={rejectDialogOpen} onOpenChange={(open) => {
          setRejectDialogOpen(open);
          if (!open) {
            setRejectionReason("");
          }
        }}>
          <AlertDialogContent className="max-w-md">
            <AlertDialogHeader>
              <AlertDialogTitle>Reject Request</AlertDialogTitle>
              <AlertDialogDescription>
                {selectedApproval && (
                  <>
                    Are you sure you want to reject this request?
                    <br />
                    <br />
                    <strong>Title:</strong> {selectedApproval.title}
                    <br />
                    <strong>Requested By:</strong> {selectedApproval.metadata?.requestedByName || selectedApproval.requestedBy.name}
                    <br />
                    {selectedApproval.metadata?.userName && (
                      <>
                        <strong>Target User:</strong> {selectedApproval.metadata.userName} ({selectedApproval.metadata.userRole})
                        <br />
                      </>
                    )}
                  </>
                )}
              </AlertDialogDescription>
            </AlertDialogHeader>
            <div className="space-y-4 py-4">
              <div>
                <label className="text-sm font-medium text-foreground mb-2 block">
                  Rejection Reason (Optional)
                </label>
                <Textarea
                  value={rejectionReason}
                  onChange={(e) => setRejectionReason(e.target.value)}
                  placeholder="Enter reason for rejection..."
                  rows={3}
                  className="w-full"
                />
                <p className="text-xs text-muted-foreground mt-1">
                  This reason will be stored with the rejection record.
                </p>
              </div>
            </div>
            <AlertDialogFooter>
              <AlertDialogCancel onClick={() => setRejectionReason("")}>Cancel</AlertDialogCancel>
              <AlertDialogAction
                onClick={handleReject}
                className="bg-red-600 hover:bg-red-700"
              >
                <XCircle className="h-4 w-4 mr-2" />
                Reject Request
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>

        {/* Revoke Subscription Confirmation Dialog */}
        <AlertDialog open={revokeDialogOpen} onOpenChange={setRevokeDialogOpen}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Revoke Subscription</AlertDialogTitle>
              <AlertDialogDescription>
                Are you sure you want to revoke the subscription for <strong>{selectedUserName}</strong>?
              </AlertDialogDescription>
            </AlertDialogHeader>
            <div className="space-y-4 py-4">
              <div>
                <p className="text-sm font-medium mb-2">This action will:</p>
                <ul className="list-disc list-inside space-y-1 text-sm text-muted-foreground ml-2">
                  <li>Remove their active subscription plan</li>
                  <li>Set subscription status to inactive</li>
                  <li>Remove subscription expiration date</li>
                  <li>Immediately revoke access to premium features</li>
                </ul>
              </div>
              <p className="text-sm text-muted-foreground">
                This action cannot be undone. The user will need to subscribe again to regain access.
              </p>
            </div>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancel</AlertDialogCancel>
              <AlertDialogAction
                onClick={handleRevokeSubscription}
                className="bg-orange-600 hover:bg-orange-700"
              >
                <Ban className="h-4 w-4 mr-2" />
                Revoke Subscription
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </main>
    </div>
  );
};

export default ApprovalsPage;

