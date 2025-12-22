"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Users, Plus, Trash2, UserPlus, Crown, Shield, User } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/contexts/AuthContext";
import { Badge } from "@/components/ui/badge";

interface Team {
  _id: string;
  name: string;
  ownerId: {
    _id: string;
    firstName: string;
    lastName: string;
    email: string;
  };
  members: Array<{
    userId: {
      _id: string;
      firstName: string;
      lastName: string;
      email: string;
    };
    role: string;
    joinedAt: string;
  }>;
  settings: {
    allowMemberExpenseCreation: boolean;
    allowMemberIncomeCreation: boolean;
    requireApprovalForExpenses: boolean;
    requireApprovalForIncome: boolean;
  };
  createdAt: string;
}

export default function TeamsPage() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [teams, setTeams] = useState<Team[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [teamName, setTeamName] = useState("");

  useEffect(() => {
    fetchTeams();
  }, []);

  const fetchTeams = async () => {
    try {
      setLoading(true);
      const response = await fetch("/api/teams");
      if (response.ok) {
        const data = await response.json();
        setTeams(data.teams || []);
      }
    } catch (error) {
      console.error("Failed to fetch teams:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const response = await fetch("/api/teams", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: teamName }),
      });

      if (response.ok) {
        toast({
          title: "Team Created",
          description: "Your team has been created successfully.",
        });
        setDialogOpen(false);
        setTeamName("");
        fetchTeams();
      } else {
        const error = await response.json();
        toast({
          title: "Error",
          description: error.error || "Failed to create team",
          variant: "destructive",
        });
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to create team",
        variant: "destructive",
      });
    }
  };

  const getRoleIcon = (role: string) => {
    switch (role) {
      case "owner":
        return <Crown className="h-4 w-4 text-yellow-500" />;
      case "admin":
        return <Shield className="h-4 w-4 text-blue-500" />;
      default:
        return <User className="h-4 w-4 text-gray-500" />;
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold mb-2">Teams</h1>
          <p className="text-muted-foreground">
            Create and manage teams for collaborative financial management
          </p>
        </div>
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              Create Team
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Create New Team</DialogTitle>
              <DialogDescription>
                Create a team to collaborate with others on financial management.
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleCreate} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="teamName">Team Name *</Label>
                <Input
                  id="teamName"
                  value={teamName}
                  onChange={(e) => setTeamName(e.target.value)}
                  placeholder="My Team"
                  required
                />
              </div>
              <div className="flex justify-end gap-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    setDialogOpen(false);
                    setTeamName("");
                  }}
                >
                  Cancel
                </Button>
                <Button type="submit">Create Team</Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Teams List */}
      <Card>
        <CardHeader>
          <CardTitle>Your Teams</CardTitle>
          <CardDescription>Teams you own or are a member of</CardDescription>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="text-center py-8">Loading...</div>
          ) : teams.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <Users className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <p>No teams yet</p>
              <p className="text-sm mt-2">Create your first team to get started</p>
            </div>
          ) : (
            <div className="space-y-4">
              {teams.map((team) => (
                <Card key={team._id}>
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <CardTitle>{team.name}</CardTitle>
                      <Badge variant="outline">
                        {team.ownerId._id === user?.id ? "Owner" : "Member"}
                      </Badge>
                    </div>
                    <CardDescription>
                      Created {new Date(team.createdAt).toLocaleDateString()}
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      <div>
                        <h4 className="font-semibold mb-2">Owner</h4>
                        <p className="text-sm text-muted-foreground">
                          {team.ownerId.firstName} {team.ownerId.lastName} ({team.ownerId.email})
                        </p>
                      </div>
                      <div>
                        <h4 className="font-semibold mb-2">Members ({team.members.length})</h4>
                        <div className="space-y-2">
                          {team.members.map((member, idx) => (
                            <div
                              key={idx}
                              className="flex items-center justify-between p-2 bg-muted rounded-md"
                            >
                              <div className="flex items-center gap-2">
                                {getRoleIcon(member.role)}
                                <span className="text-sm">
                                  {member.userId.firstName} {member.userId.lastName}
                                </span>
                                <Badge variant="secondary" className="text-xs">
                                  {member.role}
                                </Badge>
                              </div>
                              <span className="text-xs text-muted-foreground">
                                Joined {new Date(member.joinedAt).toLocaleDateString()}
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>
                      <div>
                        <h4 className="font-semibold mb-2">Settings</h4>
                        <div className="grid grid-cols-2 gap-2 text-sm">
                          <div>
                            <span className="text-muted-foreground">Member Expenses: </span>
                            <span>{team.settings.allowMemberExpenseCreation ? "Allowed" : "Restricted"}</span>
                          </div>
                          <div>
                            <span className="text-muted-foreground">Member Income: </span>
                            <span>{team.settings.allowMemberIncomeCreation ? "Allowed" : "Restricted"}</span>
                          </div>
                          <div>
                            <span className="text-muted-foreground">Expense Approval: </span>
                            <span>{team.settings.requireApprovalForExpenses ? "Required" : "Not Required"}</span>
                          </div>
                          <div>
                            <span className="text-muted-foreground">Income Approval: </span>
                            <span>{team.settings.requireApprovalForIncome ? "Required" : "Not Required"}</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}



