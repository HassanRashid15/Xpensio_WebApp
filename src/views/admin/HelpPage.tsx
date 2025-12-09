"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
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
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  HelpCircle,
  Plus,
  Edit,
  Trash2,
  ArrowLeft,
  Save,
  X,
  Eye,
  EyeOff,
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/contexts/AuthContext";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";

interface HelpArticle {
  _id: string;
  title: string;
  content: string;
  category: string;
  order: number;
  isActive: boolean;
  createdBy?: {
    name: string;
    email: string;
  };
  updatedBy?: {
    name: string;
    email: string;
  };
  createdAt: string;
  updatedAt: string;
}

const HelpPage = () => {
  const { user } = useAuth();
  const router = useRouter();
  const { toast } = useToast();
  const [helpArticles, setHelpArticles] = useState<HelpArticle[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingArticle, setEditingArticle] = useState<HelpArticle | null>(null);
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [createDialogOpen, setCreateDialogOpen] = useState(false);
  const [editForm, setEditForm] = useState({
    title: "",
    content: "",
    category: "General",
    order: 0,
    isActive: true,
  });
  const [categoryFilter, setCategoryFilter] = useState<string>("all");

  useEffect(() => {
    if (user?.role !== "admin") {
      router.push("/dashboard");
      return;
    }
    fetchHelpArticles();
  }, [user, router, categoryFilter]);

  const fetchHelpArticles = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      if (categoryFilter !== "all") {
        params.append("category", categoryFilter);
      }

      const response = await fetch(`/api/admin/help?${params}`);
      if (response.ok) {
        const data = await response.json();
        setHelpArticles(data.helpArticles);
      } else {
        toast({
          title: "Error",
          description: "Failed to load help articles",
          variant: "destructive",
        });
      }
    } catch (error) {
      console.error("Failed to fetch help articles:", error);
      toast({
        title: "Error",
        description: "Failed to load help articles",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = () => {
    setEditForm({
      title: "",
      content: "",
      category: "General",
      order: 0,
      isActive: true,
    });
    setEditingArticle(null);
    setCreateDialogOpen(true);
  };

  const handleEdit = (article: HelpArticle) => {
    setEditingArticle(article);
    setEditForm({
      title: article.title,
      content: article.content,
      category: article.category,
      order: article.order,
      isActive: article.isActive,
    });
    setEditDialogOpen(true);
  };

  const handleSave = async () => {
    if (!editForm.title.trim() || !editForm.content.trim()) {
      toast({
        title: "Validation Error",
        description: "Title and content are required",
        variant: "destructive",
      });
      return;
    }

    try {
      if (editingArticle) {
        // Update existing
        const response = await fetch(`/api/admin/help/${editingArticle._id}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(editForm),
        });

        if (response.ok) {
          toast({
            title: "Success",
            description: "Help article updated successfully",
          });
          setEditDialogOpen(false);
          fetchHelpArticles();
        } else {
          const error = await response.json();
          toast({
            title: "Error",
            description: error.error || "Failed to update help article",
            variant: "destructive",
          });
        }
      } else {
        // Create new
        const response = await fetch("/api/admin/help", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(editForm),
        });

        if (response.ok) {
          toast({
            title: "Success",
            description: "Help article created successfully",
          });
          setCreateDialogOpen(false);
          fetchHelpArticles();
        } else {
          const error = await response.json();
          toast({
            title: "Error",
            description: error.error || "Failed to create help article",
            variant: "destructive",
          });
        }
      }
    } catch (error) {
      console.error("Failed to save help article:", error);
      toast({
        title: "Error",
        description: "Failed to save help article",
        variant: "destructive",
      });
    }
  };

  const handleDelete = async (id: string, title: string) => {
    if (!confirm(`Are you sure you want to delete "${title}"? This action cannot be undone.`))
      return;

    try {
      const response = await fetch(`/api/admin/help/${id}`, {
        method: "DELETE",
      });

      if (response.ok) {
        toast({
          title: "Success",
          description: "Help article deleted successfully",
        });
        fetchHelpArticles();
      } else {
        const error = await response.json();
        toast({
          title: "Error",
          description: error.error || "Failed to delete help article",
          variant: "destructive",
        });
      }
    } catch (error) {
      console.error("Failed to delete help article:", error);
      toast({
        title: "Error",
        description: "Failed to delete help article",
        variant: "destructive",
      });
    }
  };

  const toggleActive = async (article: HelpArticle) => {
    try {
      const response = await fetch(`/api/admin/help/${article._id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isActive: !article.isActive }),
      });

      if (response.ok) {
        toast({
          title: "Success",
          description: `Help article ${!article.isActive ? "activated" : "deactivated"}`,
        });
        fetchHelpArticles();
      } else {
        const error = await response.json();
        toast({
          title: "Error",
          description: error.error || "Failed to update help article",
          variant: "destructive",
        });
      }
    } catch (error) {
      console.error("Failed to toggle active status:", error);
      toast({
        title: "Error",
        description: "Failed to update help article",
        variant: "destructive",
      });
    }
  };

  const categories = Array.from(
    new Set(helpArticles.map((article) => article.category))
  );

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-muted/30 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
          <p className="mt-4 text-muted-foreground">Loading help articles...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-muted/30">
      <div className="container py-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h1 className="text-3xl font-bold mb-2 flex items-center gap-2">
                <HelpCircle className="h-8 w-8" />
                Help Content Management
              </h1>
              <p className="text-muted-foreground">
                Manage help articles and documentation for users
              </p>
            </div>
            <div className="flex items-center gap-3">
              <Link href="/admin">
                <Button variant="outline" size="sm">
                  <ArrowLeft className="h-4 w-4 mr-2" />
                  Back to Dashboard
                </Button>
              </Link>
              <Button onClick={handleCreate}>
                <Plus className="h-4 w-4 mr-2" />
                New Article
              </Button>
            </div>
          </div>

          {/* Filters */}
          <div className="flex items-center gap-4">
            <div className="w-64">
              <Label htmlFor="category">Filter by Category</Label>
              <Select value={categoryFilter} onValueChange={setCategoryFilter}>
                <SelectTrigger id="category">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Categories</SelectItem>
                  {categories.map((category) => (
                    <SelectItem key={category} value={category}>
                      {category}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </div>

        {/* Help Articles Table */}
        <Card>
          <CardHeader>
            <CardTitle>Help Articles</CardTitle>
            <CardDescription>
              {helpArticles.length} article{helpArticles.length !== 1 ? "s" : ""} found
            </CardDescription>
          </CardHeader>
          <CardContent>
            {helpArticles.length === 0 ? (
              <div className="text-center py-12">
                <HelpCircle className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <p className="text-muted-foreground mb-4">No help articles found</p>
                <Button onClick={handleCreate}>
                  <Plus className="h-4 w-4 mr-2" />
                  Create First Article
                </Button>
              </div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Title</TableHead>
                    <TableHead>Category</TableHead>
                    <TableHead>Order</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Created</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {helpArticles.map((article) => (
                    <TableRow key={article._id}>
                      <TableCell className="font-medium">{article.title}</TableCell>
                      <TableCell>
                        <Badge variant="secondary">{article.category}</Badge>
                      </TableCell>
                      <TableCell>{article.order}</TableCell>
                      <TableCell>
                        <Badge
                          variant={article.isActive ? "default" : "secondary"}
                        >
                          {article.isActive ? "Active" : "Inactive"}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-sm text-muted-foreground">
                        {formatDate(article.createdAt)}
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex items-center justify-end gap-2">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => toggleActive(article)}
                            title={article.isActive ? "Deactivate" : "Activate"}
                          >
                            {article.isActive ? (
                              <EyeOff className="h-4 w-4" />
                            ) : (
                              <Eye className="h-4 w-4" />
                            )}
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleEdit(article)}
                          >
                            <Edit className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleDelete(article._id, article.title)}
                          >
                            <Trash2 className="h-4 w-4 text-destructive" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>

        {/* Create/Edit Dialog */}
        <Dialog
          open={editDialogOpen || createDialogOpen}
          onOpenChange={(open) => {
            if (!open) {
              setEditDialogOpen(false);
              setCreateDialogOpen(false);
              setEditingArticle(null);
            }
          }}
        >
          <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>
                {editingArticle ? "Edit Help Article" : "Create Help Article"}
              </DialogTitle>
              <DialogDescription>
                {editingArticle
                  ? "Update the help article information"
                  : "Create a new help article for users"}
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <Label htmlFor="title">Title *</Label>
                <Input
                  id="title"
                  value={editForm.title}
                  onChange={(e) =>
                    setEditForm({ ...editForm, title: e.target.value })
                  }
                  placeholder="Enter article title"
                />
              </div>

              <div>
                <Label htmlFor="category">Category</Label>
                <Input
                  id="category"
                  value={editForm.category}
                  onChange={(e) =>
                    setEditForm({ ...editForm, category: e.target.value })
                  }
                  placeholder="e.g., General, Getting Started, Troubleshooting"
                />
              </div>

              <div>
                <Label htmlFor="content">Content *</Label>
                <Textarea
                  id="content"
                  value={editForm.content}
                  onChange={(e) =>
                    setEditForm({ ...editForm, content: e.target.value })
                  }
                  placeholder="Enter article content (supports markdown)"
                  rows={10}
                  className="font-mono text-sm"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="order">Display Order</Label>
                  <Input
                    id="order"
                    type="number"
                    value={editForm.order}
                    onChange={(e) =>
                      setEditForm({
                        ...editForm,
                        order: parseInt(e.target.value) || 0,
                      })
                    }
                  />
                </div>

                <div className="flex items-center space-x-2 pt-8">
                  <input
                    type="checkbox"
                    id="isActive"
                    checked={editForm.isActive}
                    onChange={(e) =>
                      setEditForm({ ...editForm, isActive: e.target.checked })
                    }
                    className="h-4 w-4"
                  />
                  <Label htmlFor="isActive">Active</Label>
                </div>
              </div>

              <div className="flex items-center gap-3 pt-4 border-t">
                <Button onClick={handleSave} className="flex-1">
                  <Save className="h-4 w-4 mr-2" />
                  {editingArticle ? "Update Article" : "Create Article"}
                </Button>
                <Button
                  variant="outline"
                  onClick={() => {
                    setEditDialogOpen(false);
                    setCreateDialogOpen(false);
                    setEditingArticle(null);
                  }}
                  className="flex-1"
                >
                  <X className="h-4 w-4 mr-2" />
                  Cancel
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
};

export default HelpPage;



