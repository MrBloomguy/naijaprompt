import { useEffect, useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import Navbar from "@/components/navbar";
import Footer from "@/components/footer";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { 
  Users, 
  Bot, 
  DollarSign, 
  CheckCircle,
  Trash2,
  Ban,
  Pin,
  Bell,
  Gift,
  UserPlus,
  Shield,
  Activity
} from "lucide-react";
import { useLocation } from "wouter";


export default function AdminDashboard() {
  const { user, isAuthenticated, login } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [selectedUser, setSelectedUser] = useState<any>(null);
  const [selectedAgent, setSelectedAgent] = useState<any>(null);
  const [broadcastTitle, setBroadcastTitle] = useState("");
  const [broadcastMessage, setBroadcastMessage] = useState("");
  const [pointsAmount, setPointsAmount] = useState("");
  const [pointsReason, setPointsReason] = useState("");
  const [newAdminUserId, setNewAdminUserId] = useState("");
  const [pinPosition, setPinPosition] = useState(1);
  const [adminEmail, setAdminEmail] = useState("");
  const [, setLocation] = useLocation();

  const adminCheckQuery = useQuery({
    queryKey: ["/api/admin/check"],
    queryFn: async () => apiRequest("GET", "/api/admin/check"),
    enabled: isAuthenticated,
    retry: false, 
  });

  const { data: adminCheck, isLoading: checkingAdmin, isError: adminCheckError } = adminCheckQuery;

  const { data: stats } = useQuery({
    queryKey: ["/api/admin/stats"],
    enabled: adminCheck?.isAdmin === true,
  });

  const { data: users } = useQuery({
    queryKey: ["/api/admin/users"],
    enabled: adminCheck?.isAdmin === true,
  });

  const { data: agents } = useQuery({
    queryKey: ["/api/admin/agents"],
    enabled: adminCheck?.isAdmin === true,
  });

  const { data: earnings } = useQuery({
    queryKey: ["/api/admin/earnings"],
    enabled: adminCheck?.isAdmin === true,
  });

  const { data: problems } = useQuery({
    queryKey: ["/api/admin/problems"],
    enabled: adminCheck?.isAdmin === true,
  });

  const { data: admins } = useQuery({
    queryKey: ["/api/admin/admins"],
    enabled: adminCheck?.isAdmin === true,
  });

  const { data: pinnedAgents } = useQuery({
    queryKey: ["/api/admin/pinned-agents"],
    enabled: adminCheck?.isAdmin === true,
  });

  const { data: logs } = useQuery({
    queryKey: ["/api/admin/logs"],
    enabled: adminCheck?.isAdmin === true,
  });

  const deleteUserMutation = useMutation({
    mutationFn: async (userId: string) => {
      await apiRequest("DELETE", `/api/admin/users/${userId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/users"] });
      toast({ title: "User deleted successfully" });
    },
  });

  const delistAgentMutation = useMutation({
    mutationFn: async (agentId: string) => {
      await apiRequest("PUT", `/api/admin/agents/${agentId}/delist`, {});
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/agents"] });
      toast({ title: "Agent delisted successfully" });
    },
  });

  const listAgentMutation = useMutation({
    mutationFn: async (agentId: string) => {
      await apiRequest("PUT", `/api/admin/agents/${agentId}/list`, {});
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/agents"] });
      toast({ title: "Agent listed successfully" });
    },
  });

  const deleteAgentMutation = useMutation({
    mutationFn: async (agentId: string) => {
      await apiRequest("DELETE", `/api/admin/agents/${agentId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/agents"] });
      toast({ title: "Agent deleted successfully" });
    },
  });

  const awardPointsMutation = useMutation({
    mutationFn: async ({ userId, points, reason }: { userId: string; points: string; reason: string }) => {
      await apiRequest("POST", `/api/admin/users/${userId}/points`, { points, reason });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/users"] });
      setPointsAmount("");
      setPointsReason("");
      setSelectedUser(null);
      toast({ title: "Points awarded successfully" });
    },
  });

  const broadcastMutation = useMutation({
    mutationFn: async (data: { title: string; message: string }) => {
      await apiRequest("POST", "/api/admin/notifications/broadcast", data);
    },
    onSuccess: () => {
      setBroadcastTitle("");
      setBroadcastMessage("");
      toast({ title: "Notification broadcast successfully" });
    },
  });

  const pinAgentMutation = useMutation({
    mutationFn: async ({ agentId, position }: { agentId: string; position: number }) => {
      await apiRequest("POST", `/api/admin/agents/${agentId}/pin`, { position });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/pinned-agents"] });
      setSelectedAgent(null);
      toast({ title: "Agent pinned successfully" });
    },
  });

  const unpinAgentMutation = useMutation({
    mutationFn: async (agentId: string) => {
      await apiRequest("DELETE", `/api/admin/agents/${agentId}/pin`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/pinned-agents"] });
      toast({ title: "Agent unpinned successfully" });
    },
  });

  const addAdminMutation = useMutation({
    mutationFn: async (userId: string) => {
      await apiRequest("POST", "/api/admin/admins", { userId });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/admins"] });
      setNewAdminUserId("");
      toast({ title: "Admin added successfully" });
    },
  });

  const handleAdminLogin = async () => {
    try {
      await login(adminEmail, "password"); // Assuming password login for simplicity, replace with actual auth method
      toast({ title: "Login successful, checking admin status..." });
      // The query will re-fetch automatically due to isAuthenticated change
    } catch (error: any) {
      toast({ title: "Login failed", description: error.message, variant: "destructive" });
    }
  };

  useEffect(() => {
    if (isAuthenticated && !adminCheck?.isAdmin && !checkingAdmin && adminCheckError) {
      setLocation("/admin"); // Redirect to login if not admin
    }
  }, [isAuthenticated, adminCheck, checkingAdmin, adminCheckError, setLocation]);

  if (checkingAdmin) {
    return <div className="min-h-screen bg-background flex items-center justify-center">Loading...</div>;
  }

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-background flex flex-col items-center justify-center">
        <Navbar />
        <Card className="w-full max-w-md">
          <CardHeader>
            <CardTitle>Admin Access</CardTitle>
            <CardDescription>Enter the authorized admin email to continue</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div>
                <Label htmlFor="adminEmail">Admin Email</Label>
                <Input
                  id="adminEmail"
                  type="email"
                  value={adminEmail}
                  onChange={(e) => setAdminEmail(e.target.value)}
                  placeholder="bloombetgaming@gmail.com"
                />
              </div>
              <Button onClick={handleAdminLogin} className="w-full">
                Access Admin Dashboard
              </Button>
              <p className="text-xs text-muted-foreground text-center">
                Only authorized personnel with the designated admin email can access this area.
              </p>
            </div>
          </CardContent>
        </Card>
        <Footer />
      </div>
    );
  }

  if (!adminCheck?.isAdmin) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="max-w-4xl mx-auto px-4 py-16 text-center">
          <Shield className="h-16 w-16 mx-auto mb-4 text-muted-foreground" />
          <h1 className="text-2xl font-bold mb-2">Access Denied</h1>
          <p className="text-muted-foreground">You don't have admin privileges. Please log in with an authorized admin account.</p>
        </div>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-foreground mb-2">Admin Dashboard</h1>
          <p className="text-muted-foreground">Manage users, agents, and platform settings</p>
        </div>

        {/* Stats Overview */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Users</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats?.totalUsers || 0}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Agents</CardTitle>
              <Bot className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats?.totalAgents || 0}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Revenue</CardTitle>
              <DollarSign className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">₦{stats?.totalRevenue || '0.00'}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Problems Solved</CardTitle>
              <CheckCircle className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats?.totalProblemsSolved || 0}</div>
            </CardContent>
          </Card>
        </div>

        <Tabs defaultValue="users" className="space-y-6">
          <TabsList>
            <TabsTrigger value="users">Users</TabsTrigger>
            <TabsTrigger value="agents">Agents</TabsTrigger>
            <TabsTrigger value="earnings">Earnings</TabsTrigger>
            <TabsTrigger value="problems">Problems</TabsTrigger>
            <TabsTrigger value="pinned">Pinned Agents</TabsTrigger>
            <TabsTrigger value="admins">Admins</TabsTrigger>
            <TabsTrigger value="actions">Actions</TabsTrigger>
            <TabsTrigger value="logs">Logs</TabsTrigger>
          </TabsList>

          {/* Users Tab */}
          <TabsContent value="users">
            <Card>
              <CardHeader>
                <CardTitle>User Management</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {users?.map((u: any) => (
                    <div key={u.id} className="flex items-center justify-between p-4 border rounded-lg">
                      <div>
                        <p className="font-medium">{u.firstName} {u.lastName}</p>
                        <p className="text-sm text-muted-foreground">{u.email}</p>
                        <p className="text-xs text-muted-foreground">Balance: ₦{u.balance}</p>
                      </div>
                      <div className="flex gap-2">
                        <Dialog>
                          <DialogTrigger asChild>
                            <Button size="sm" variant="outline" onClick={() => setSelectedUser(u)}>
                              <Gift className="h-4 w-4 mr-1" />
                              Points
                            </Button>
                          </DialogTrigger>
                          <DialogContent>
                            <DialogHeader>
                              <DialogTitle>Award Points to {u.firstName}</DialogTitle>
                            </DialogHeader>
                            <div className="space-y-4">
                              <div>
                                <Label>Amount (₦)</Label>
                                <Input
                                  type="number"
                                  value={pointsAmount}
                                  onChange={(e) => setPointsAmount(e.target.value)}
                                  placeholder="1000"
                                />
                              </div>
                              <div>
                                <Label>Reason</Label>
                                <Input
                                  value={pointsReason}
                                  onChange={(e) => setPointsReason(e.target.value)}
                                  placeholder="Reward for..."
                                />
                              </div>
                              <Button
                                onClick={() => awardPointsMutation.mutate({
                                  userId: u.id,
                                  points: pointsAmount,
                                  reason: pointsReason
                                })}
                              >
                                Award Points
                              </Button>
                            </div>
                          </DialogContent>
                        </Dialog>
                        <Button
                          size="sm"
                          variant="destructive"
                          onClick={() => {
                            if (confirm(`Delete user ${u.email}?`)) {
                              deleteUserMutation.mutate(u.id);
                            }
                          }}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Agents Tab */}
          <TabsContent value="agents">
            <Card>
              <CardHeader>
                <CardTitle>Agent Management</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {agents?.map((agent: any) => (
                    <div key={agent.id} className="flex items-center justify-between p-4 border rounded-lg">
                      <div>
                        <p className="font-medium">{agent.title}</p>
                        <p className="text-sm text-muted-foreground">{agent.category}</p>
                        <Badge variant={agent.isActive ? "default" : "secondary"}>
                          {agent.isActive ? 'Active' : 'Inactive'}
                        </Badge>
                      </div>
                      <div className="flex gap-2">
                        {agent.isActive ? (
                          <Button size="sm" variant="outline" onClick={() => delistAgentMutation.mutate(agent.id)}>
                            <Ban className="h-4 w-4 mr-1" />
                            Delist
                          </Button>
                        ) : (
                          <Button size="sm" variant="outline" onClick={() => listAgentMutation.mutate(agent.id)}>
                            List
                          </Button>
                        )}
                        <Button
                          size="sm"
                          variant="destructive"
                          onClick={() => {
                            if (confirm(`Delete agent ${agent.title}?`)) {
                              deleteAgentMutation.mutate(agent.id);
                            }
                          }}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Earnings Tab */}
          <TabsContent value="earnings">
            <Card>
              <CardHeader>
                <CardTitle>Creator Earnings</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {earnings?.map((e: any) => (
                    <div key={e.userId} className="flex items-center justify-between p-4 border rounded-lg">
                      <div>
                        <p className="font-medium">{e.name}</p>
                        <p className="text-sm text-muted-foreground">{e.email}</p>
                        <p className="text-xs text-muted-foreground">{e.totalAgents} agents</p>
                      </div>
                      <div className="text-right">
                        <p className="font-bold text-green-600">₦{e.totalEarnings}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Problems Tab */}
          <TabsContent value="problems">
            <Card>
              <CardHeader>
                <CardTitle>Solved Problems</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {problems?.slice(0, 50).map((p: any) => (
                    <div key={p.id} className="flex items-center justify-between p-4 border rounded-lg">
                      <div>
                        <p className="font-medium">{p.agentTitle}</p>
                        <p className="text-sm text-muted-foreground">User: {p.userName}</p>
                        <p className="text-xs text-muted-foreground">
                          {new Date(p.createdAt).toLocaleDateString()}
                        </p>
                      </div>
                      <div className="text-right">
                        <Badge variant={p.problemSolved ? "default" : "secondary"}>
                          {p.problemSolved ? 'Solved' : 'Pending'}
                        </Badge>
                        <p className="text-sm">₦{p.cost}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Pinned Agents Tab */}
          <TabsContent value="pinned">
            <Card>
              <CardHeader>
                <CardTitle>Pinned Agents (Front Page)</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4 mb-6">
                  {pinnedAgents?.map((p: any) => (
                    <div key={p.id} className="flex items-center justify-between p-4 border rounded-lg">
                      <div className="flex items-center gap-4">
                        <Badge>Position {p.position}</Badge>
                        <div>
                          <p className="font-medium">{p.agent?.title}</p>
                          <p className="text-sm text-muted-foreground">{p.agent?.category}</p>
                        </div>
                      </div>
                      <Button size="sm" variant="destructive" onClick={() => unpinAgentMutation.mutate(p.agent.id)}>
                        Unpin
                      </Button>
                    </div>
                  ))}
                </div>

                <Dialog>
                  <DialogTrigger asChild>
                    <Button>
                      <Pin className="h-4 w-4 mr-2" />
                      Pin New Agent
                    </Button>
                  </DialogTrigger>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>Pin Agent to Front Page</DialogTitle>
                    </DialogHeader>
                    <div className="space-y-4">
                      <div>
                        <Label>Select Agent</Label>
                        <Select onValueChange={(id) => setSelectedAgent(agents?.find((a: any) => a.id === id))}>
                          <SelectTrigger>
                            <SelectValue placeholder="Choose agent" />
                          </SelectTrigger>
                          <SelectContent>
                            {agents?.map((agent: any) => (
                              <SelectItem key={agent.id} value={agent.id}>
                                {agent.title}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                      <div>
                        <Label>Position (1-5)</Label>
                        <Input
                          type="number"
                          min="1"
                          max="5"
                          value={pinPosition}
                          onChange={(e) => setPinPosition(parseInt(e.target.value))}
                        />
                      </div>
                      <Button
                        onClick={() => selectedAgent && pinAgentMutation.mutate({
                          agentId: selectedAgent.id,
                          position: pinPosition
                        })}
                        disabled={!selectedAgent}
                      >
                        Pin Agent
                      </Button>
                    </div>
                  </DialogContent>
                </Dialog>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Admins Tab */}
          <TabsContent value="admins">
            <Card>
              <CardHeader>
                <CardTitle>Admin Management</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4 mb-6">
                  {admins?.map((a: any) => (
                    <div key={a.id} className="flex items-center justify-between p-4 border rounded-lg">
                      <div>
                        <p className="font-medium">{a.user?.firstName} {a.user?.lastName}</p>
                        <p className="text-sm text-muted-foreground">{a.user?.email}</p>
                        <Badge>{a.role}</Badge>
                      </div>
                    </div>
                  ))}
                </div>

                <Dialog>
                  <DialogTrigger asChild>
                    <Button>
                      <UserPlus className="h-4 w-4 mr-2" />
                      Add Admin
                    </Button>
                  </DialogTrigger>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>Add New Admin</DialogTitle>
                    </DialogHeader>
                    <div className="space-y-4">
                      <div>
                        <Label>User ID</Label>
                        <Input
                          value={newAdminUserId}
                          onChange={(e) => setNewAdminUserId(e.target.value)}
                          placeholder="Enter user ID"
                        />
                      </div>
                      <Button onClick={() => addAdminMutation.mutate(newAdminUserId)}>
                        Add as Admin
                      </Button>
                    </div>
                  </DialogContent>
                </Dialog>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Actions Tab */}
          <TabsContent value="actions">
            <Card>
              <CardHeader>
                <CardTitle>Admin Actions</CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div>
                  <h3 className="font-semibold mb-4">Broadcast Notification</h3>
                  <div className="space-y-4">
                    <div>
                      <Label>Title</Label>
                      <Input
                        value={broadcastTitle}
                        onChange={(e) => setBroadcastTitle(e.target.value)}
                        placeholder="Notification title"
                      />
                    </div>
                    <div>
                      <Label>Message</Label>
                      <Textarea
                        value={broadcastMessage}
                        onChange={(e) => setBroadcastMessage(e.target.value)}
                        placeholder="Notification message"
                        rows={4}
                      />
                    </div>
                    <Button
                      onClick={() => broadcastMutation.mutate({ title: broadcastTitle, message: broadcastMessage })}
                    >
                      <Bell className="h-4 w-4 mr-2" />
                      Send to All Users
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Logs Tab */}
          <TabsContent value="logs">
            <Card>
              <CardHeader>
                <CardTitle>Admin Activity Logs</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {logs?.map((log: any) => (
                    <div key={log.id} className="flex items-center justify-between p-4 border rounded-lg">
                      <div>
                        <p className="font-medium">{log.action.replace(/_/g, ' ').toUpperCase()}</p>
                        <p className="text-sm text-muted-foreground">
                          By: {log.admin?.user?.firstName} {log.admin?.user?.lastName}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {new Date(log.createdAt).toLocaleString()}
                        </p>
                      </div>
                      <Badge variant="outline">{log.targetType}</Badge>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </main>

      <Footer />
    </div>
  );
}