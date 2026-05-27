import React from "react";
import { Link, useLocation } from "wouter";
import { useAuth } from "@/context/AuthContext";
import { useListShgRequests, useApproveShgRequest, useRejectShgRequest, getListShgRequestsQueryKey, useListUsers, useListShgGroups, useUpdateUser, useDeleteUser, useUpdateShg, useDeleteShg, getListUsersQueryKey, getListShgGroupsQueryKey, useGetMarketplaceSummary, useListProducts } from "@workspace/api-client-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { useQueryClient } from "@tanstack/react-query";
import { Check, X, ShieldAlert, Users, MapPin, Loader2, MoreHorizontal, Edit, Trash2, BarChart3, ShoppingBag, Package } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import emailjs from "@emailjs/browser";

emailjs.init(import.meta.env.VITE_EMAILJS_PUBLIC_KEY || "");

export default function AdminDashboard() {
  const { user, token } = useAuth();
  const [, setLocation] = useLocation();
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const isUserAdmin = user?.role === "admin";

  const { data: requests, isLoading } = useListShgRequests({
    query: {
      enabled: isUserAdmin && !!token,
    },
    request: {
      headers: token ? { Authorization: `Bearer ${token}` } : undefined,
    }
  });

  const { data: users, isLoading: usersLoading } = useListUsers({
    query: {
      enabled: isUserAdmin && !!token,
    },
    request: {
      headers: token ? { Authorization: `Bearer ${token}` } : undefined,
    }
  });
  const { data: shgs, isLoading: shgsLoading } = useListShgGroups();

  const { data: summary } = useGetMarketplaceSummary({
    query: {
      enabled: isUserAdmin && !!token,
    }
  });

  const { data: products, isLoading: productsLoading } = useListProducts(undefined, {
    query: {
      enabled: isUserAdmin && !!token,
    }
  });

  const [orders, setOrders] = React.useState<any[]>([]);
  const [ordersLoading, setOrdersLoading] = React.useState(true);

  React.useEffect(() => {
    if (isUserAdmin && token) {
      fetch("/api/admin/orders", {
        headers: { Authorization: `Bearer ${token}` }
      })
        .then(res => res.json())
        .then(data => {
          setOrders(data);
          setOrdersLoading(false);
        })
        .catch(err => {
          console.error(err);
          setOrdersLoading(false);
        });
    }
  }, [isUserAdmin, token]);

  const handleDeleteProduct = async (id: number) => {
    if (!window.confirm("Are you sure you want to delete this product?")) return;
    try {
      const res = await fetch(`/api/admin/products/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        toast({ title: "Product Deleted" });
        queryClient.invalidateQueries({ queryKey: ["/api/products"] });
      } else {
        toast({ title: "Failed to delete product", variant: "destructive" });
      }
    } catch (err: any) {
      toast({ title: "Error deleting product", description: err.message, variant: "destructive" });
    }
  };

  const mutationOptions = { request: { headers: token ? { Authorization: `Bearer ${token}` } : undefined } };
  const updateUserMutation = useUpdateUser(mutationOptions);
  const deleteUserMutation = useDeleteUser(mutationOptions);
  const updateShgMutation = useUpdateShg(mutationOptions);
  const deleteShgMutation = useDeleteShg(mutationOptions);

  const [editingUser, setEditingUser] = React.useState<any>(null);
  const [editingShg, setEditingShg] = React.useState<any>(null);

  const approveMutation = useApproveShgRequest({
    request: { headers: token ? { Authorization: `Bearer ${token}` } : undefined },
    mutation: {
      onSuccess: () => {
        toast({ title: "Approved", description: "SHG has been approved and member accounts created." });
        queryClient.invalidateQueries({ queryKey: getListShgRequestsQueryKey() });
      },
      onError: (err: any) => {
        toast({ variant: "destructive", title: "Error", description: err.response?.data?.error || "Failed to approve" });
      }
    }
  });

  const rejectMutation = useRejectShgRequest({
    request: { headers: token ? { Authorization: `Bearer ${token}` } : undefined },
    mutation: {
      onSuccess: () => {
        toast({ title: "Rejected", description: "SHG request has been rejected." });
        queryClient.invalidateQueries({ queryKey: getListShgRequestsQueryKey() });
      }
    }
  });

  const sendStatusEmail = async (req: any, status: string, message: string) => {
    if (!import.meta.env.VITE_EMAILJS_SERVICE_ID || !import.meta.env.VITE_EMAILJS_TEMPLATE_ID) {
      console.warn("EmailJS not fully configured, skipping email notification.");
      return;
    }
    const toEmail = req.contactEmail || req.members?.[0]?.email;
    if (!toEmail) return;

    try {
      await emailjs.send(
        import.meta.env.VITE_EMAILJS_SERVICE_ID,
        import.meta.env.VITE_EMAILJS_TEMPLATE_ID,
        {
          to_email: toEmail,
          shg_name: req.name,
          status: status,
          time: new Date().toLocaleString(),
          message: message,
        }
      );
    } catch (err) {
      console.error("Failed to send email", err);
    }
  };

  const handleApprove = (req: any) => {
    approveMutation.mutate({ id: req.id }, {
      onSuccess: () => {
        const password = `${req.name.replace(/\s+/g, '')}@123`;
        sendStatusEmail(
          req, 
          "Approved", 
          `Congratulations! Your SHG has been approved. Member accounts have been created. Your temporary password is: ${password}. Please login to your dashboard.`
        );
      }
    });
  };

  const handleReject = (req: any) => {
    rejectMutation.mutate({ id: req.id }, {
      onSuccess: () => {
        sendStatusEmail(
          req, 
          "Rejected", 
          "Unfortunately, your SHG registration request has been rejected. Please contact the district coordinator for more information."
        );
      }
    });
  };

  // Live calculations for Overview stats
  const totalProductsCount = products?.length ?? 0;
  const activeShgCount = shgs?.length ?? 0;
  const totalOrdersCount = orders?.length ?? 0;
  
  // Calculate total women empowered by summing memberCount across all groups
  const totalWomenEmpowered = shgs?.reduce((acc, shg) => acc + (shg.memberCount || 0), 0) ?? 0;
  
  // Calculate unique states covered
  const uniqueStates = new Set(shgs?.map(shg => shg.state || "Maharashtra").filter(Boolean));
  const statesCount = uniqueStates.size || 1;

  // Calculate average SHG size
  const avgShgSize = shgs && shgs.length > 0 
    ? Math.round(shgs.reduce((sum, g) => sum + (g.memberCount ?? 0), 0) / shgs.length) 
    : 0;

  const pendingRequestsCount = requests?.length ?? 0;

  if (!user || !isUserAdmin) {
    return (
      <div className="flex flex-col min-h-screen bg-gray-50">
        <Navbar />
        <main className="flex-grow flex items-center justify-center p-6">
          <div className="bg-white rounded-3xl border border-red-100 p-12 text-center max-w-lg shadow-sm">
            <ShieldAlert className="w-16 h-16 text-red-500 mx-auto mb-4" />
            <h2 className="text-3xl font-bold text-gray-900 mb-4">Access Denied</h2>
            <p className="text-gray-600 mb-8">
              You do not have permission to view this page. This area is restricted to administrators only.
            </p>
            <Button onClick={() => setLocation("/")}>Return Home</Button>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="flex flex-col min-h-screen bg-gray-50/50">
      <Navbar />
      
      <div className="bg-primary py-12 text-white">
        <div className="container mx-auto px-4">
          <h1 className="text-3xl font-bold mb-2">Admin Dashboard</h1>
          <p className="text-primary-foreground/80">Manage SHG registrations and platform settings.</p>
        </div>
      </div>

      <main className="flex-grow container mx-auto px-4 py-12">
        <Tabs defaultValue="overview" className="w-full">
          <TabsList className="mb-8 border-b w-full justify-start rounded-none bg-transparent h-auto p-0 space-x-6 overflow-x-auto">
            <TabsTrigger value="overview" className="data-[state=active]:bg-transparent data-[state=active]:border-b-2 data-[state=active]:border-primary data-[state=active]:shadow-none rounded-none px-2 py-3 text-base font-medium">
              Overview
            </TabsTrigger>
            <TabsTrigger value="requests" className="data-[state=active]:bg-transparent data-[state=active]:border-b-2 data-[state=active]:border-primary data-[state=active]:shadow-none rounded-none px-2 py-3 text-base font-medium">
              Pending Requests
              {requests && requests.length > 0 && (
                <Badge variant="secondary" className="ml-2 bg-orange-100 text-orange-700">{requests.length}</Badge>
              )}
            </TabsTrigger>
            <TabsTrigger value="shgs" className="data-[state=active]:bg-transparent data-[state=active]:border-b-2 data-[state=active]:border-primary data-[state=active]:shadow-none rounded-none px-2 py-3 text-base font-medium">
              SHG Management
            </TabsTrigger>
            <TabsTrigger value="products" className="data-[state=active]:bg-transparent data-[state=active]:border-b-2 data-[state=active]:border-primary data-[state=active]:shadow-none rounded-none px-2 py-3 text-base font-medium">
              Products Management
            </TabsTrigger>
            <TabsTrigger value="orders" className="data-[state=active]:bg-transparent data-[state=active]:border-b-2 data-[state=active]:border-primary data-[state=active]:shadow-none rounded-none px-2 py-3 text-base font-medium">
              Orders Management
            </TabsTrigger>
            <TabsTrigger value="users" className="data-[state=active]:bg-transparent data-[state=active]:border-b-2 data-[state=active]:border-primary data-[state=active]:shadow-none rounded-none px-2 py-3 text-base font-medium">
              User Management
            </TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="mt-0">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
              <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-rose-50 flex items-center justify-center text-primary">
                  <ShoppingBag className="w-6 h-6" />
                </div>
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Total Products Live</p>
                  <h3 className="text-2xl font-bold text-foreground">{totalProductsCount}</h3>
                </div>
              </div>

              <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-orange-50 flex items-center justify-center text-orange-600">
                  <Users className="w-6 h-6" />
                </div>
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Active SHG Groups</p>
                  <h3 className="text-2xl font-bold text-foreground">{activeShgCount}</h3>
                </div>
              </div>

              <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-blue-50 flex items-center justify-center text-blue-600">
                  <Package className="w-6 h-6" />
                </div>
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Total Orders</p>
                  <h3 className="text-2xl font-bold text-foreground">{totalOrdersCount}</h3>
                </div>
              </div>

              <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-emerald-50 flex items-center justify-center text-emerald-600">
                  <span className="text-xl font-bold">👩‍🌾</span>
                </div>
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Users Empowered</p>
                  <h3 className="text-2xl font-bold text-foreground">{totalWomenEmpowered}</h3>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-8">
              <div className="lg:col-span-2 bg-white rounded-2xl p-6 border border-gray-100 shadow-sm">
                <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
                  <BarChart3 className="w-5 h-5 text-primary" />
                  Platform Summary & States Active
                </h3>
                <p className="text-sm text-muted-foreground mb-6">
                  UdyamSetu connects rural women artisans directly with consumers across India. Here is the operational coverage:
                </p>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                  <div className="p-4 rounded-xl bg-gray-50 border border-gray-100 text-center">
                    <p className="text-xs text-muted-foreground font-medium uppercase mb-1">States Covered</p>
                    <h4 className="text-3xl font-extrabold text-foreground">{statesCount}</h4>
                  </div>
                  <div className="p-4 rounded-xl bg-gray-50 border border-gray-100 text-center">
                    <p className="text-xs text-muted-foreground font-medium uppercase mb-1">Avg. SHG Size</p>
                    <h4 className="text-3xl font-extrabold text-foreground">{avgShgSize} Members</h4>
                  </div>
                  <div className="p-4 rounded-xl bg-gray-50 border border-gray-100 text-center col-span-2 sm:col-span-1">
                    <p className="text-xs text-muted-foreground font-medium uppercase mb-1">Pending Requests</p>
                    <h4 className="text-3xl font-extrabold text-orange-600">{pendingRequestsCount}</h4>
                  </div>
                </div>
              </div>

              <div className="bg-gradient-to-br from-primary to-rose-600 text-white rounded-2xl p-6 shadow-md flex flex-col justify-between">
                <div>
                  <h3 className="text-xl font-bold mb-2">Empowerment in Action</h3>
                  <p className="text-sm text-primary-foreground/90 leading-relaxed mb-6">
                    Every approved Self-Help Group (SHG) brings 10-15 rural women into the formal digital economy, helping them earn sustainable livelihoods.
                  </p>
                </div>
                <div className="border-t border-white/20 pt-4 flex justify-between items-center text-xs">
                  <span>Current Local Time</span>
                  <span className="font-mono bg-white/10 px-2 py-1 rounded">{new Date().toLocaleDateString()}</span>
                </div>
              </div>
            </div>
          </TabsContent>

          <TabsContent value="products" className="mt-0">
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Product Image & Name</TableHead>
                    <TableHead>Category</TableHead>
                    <TableHead>SHG Provider</TableHead>
                    <TableHead>Price</TableHead>
                    <TableHead>Stock Status</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {productsLoading ? (
                    <TableRow>
                      <TableCell colSpan={6} className="h-24 text-center">
                        <Loader2 className="w-6 h-6 animate-spin mx-auto text-primary" />
                      </TableCell>
                    </TableRow>
                  ) : products?.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={6} className="h-24 text-center text-muted-foreground">
                        No products found on the platform.
                      </TableCell>
                    </TableRow>
                  ) : (
                    products?.map((prod) => (
                      <TableRow key={prod.id}>
                        <TableCell className="font-medium flex items-center gap-3">
                          <img 
                            src={prod.imageUrl} 
                            alt={prod.name} 
                            className="w-10 h-10 rounded-lg object-cover border border-gray-100" 
                          />
                          <div>
                            <p className="font-semibold text-sm text-foreground">{prod.name}</p>
                            <p className="text-xs text-muted-foreground">{prod.village}, {prod.district}</p>
                          </div>
                        </TableCell>
                        <TableCell>{prod.category}</TableCell>
                        <TableCell>
                          <Badge variant="outline" className="font-medium text-xs">
                            {prod.shgName || `SHG #${prod.shgId}`}
                          </Badge>
                        </TableCell>
                        <TableCell className="font-semibold">₹{prod.price}</TableCell>
                        <TableCell>
                          <Badge variant={prod.inStock ? "default" : "secondary"}>
                            {prod.inStock ? "In Stock" : "Out of Stock"}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right">
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" className="h-8 w-8 p-0">
                                <span className="sr-only">Open menu</span>
                                <MoreHorizontal className="h-4 w-4" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuItem asChild>
                                <Link href={`/products/${prod.id}`} className="flex items-center w-full cursor-pointer">
                                  <ShoppingBag className="w-4 h-4 mr-2" /> View Product Page
                                </Link>
                              </DropdownMenuItem>
                              <DropdownMenuItem 
                                className="text-red-600 cursor-pointer" 
                                onClick={() => handleDeleteProduct(prod.id)}
                              >
                                <Trash2 className="w-4 h-4 mr-2" /> Delete Product
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </div>
          </TabsContent>

          <TabsContent value="orders" className="mt-0">
            <div className="space-y-6">
              {ordersLoading ? (
                <div className="flex justify-center p-12">
                  <Loader2 className="w-8 h-8 animate-spin text-primary" />
                </div>
              ) : orders?.length === 0 ? (
                <div className="bg-white rounded-3xl border border-dashed border-gray-200 py-24 flex flex-col items-center justify-center text-center px-4">
                  <div className="w-16 h-16 bg-gray-50 rounded-full flex items-center justify-center mb-4 text-gray-400">
                    <Package className="w-8 h-8" />
                  </div>
                  <h3 className="text-xl font-bold text-gray-900 mb-2">No Orders Yet</h3>
                  <p className="text-gray-500 max-w-md">
                    No orders have been placed on the marketplace yet.
                  </p>
                </div>
              ) : (
                <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Order Info</TableHead>
                        <TableHead>Customer</TableHead>
                        <TableHead>SHG Provider</TableHead>
                        <TableHead>Items Ordered</TableHead>
                        <TableHead>Total Amount</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead className="text-right">Delivery OTP</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {orders.map((ord) => (
                        <TableRow key={ord.id}>
                          <TableCell>
                            <p className="font-semibold text-sm text-foreground">#US-{ord.id.toString().padStart(6, '0')}</p>
                            <p className="text-xs text-muted-foreground">{new Date(ord.createdAt).toLocaleDateString()}</p>
                          </TableCell>
                          <TableCell>
                            <p className="font-medium text-sm text-foreground">{ord.customerName}</p>
                            <p className="text-xs text-muted-foreground">{ord.mobileNumber}</p>
                          </TableCell>
                          <TableCell>
                            <p className="font-medium text-sm text-foreground">{ord.shgName}</p>
                            <p className="text-xs text-muted-foreground">SHG #{ord.shgId}</p>
                          </TableCell>
                          <TableCell>
                            <div className="max-w-[240px] truncate space-y-1">
                              {ord.items?.map((item: any, i: number) => (
                                <p key={i} className="text-xs text-gray-600 truncate">
                                  {item.product?.name} (x{item.quantity})
                                </p>
                              ))}
                            </div>
                          </TableCell>
                          <TableCell className="font-bold text-foreground">₹{ord.total}</TableCell>
                          <TableCell>
                            <Badge variant={
                              ord.status === 'delivered' ? 'default' :
                              ord.status === 'accepted' ? 'outline' :
                              ord.status === 'rejected' ? 'destructive' :
                              'secondary'
                            } className="capitalize">
                              {ord.status}
                            </Badge>
                          </TableCell>
                          <TableCell className="text-right font-mono font-bold text-orange-600 text-sm">
                            {ord.otp ? ord.otp : <span className="text-xs font-normal text-muted-foreground">—</span>}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              )}
            </div>
          </TabsContent>

          <TabsContent value="requests" className="mt-0">
            {isLoading ? (
              <div className="flex justify-center p-12">
                <Loader2 className="w-8 h-8 animate-spin text-primary" />
              </div>
            ) : requests && requests.length > 0 ? (
              <div className="space-y-6">
                {requests.map((req) => (
                  <div key={req.id} className="bg-white rounded-2xl border border-gray-100 p-6 shadow-sm">
                    <div className="flex flex-col md:flex-row justify-between gap-6">
                      
                      {/* Info */}
                      <div className="flex-grow">
                        <div className="flex items-center gap-3 mb-2">
                          <h3 className="text-xl font-bold text-foreground">{req.name}</h3>
                          <span className="bg-orange-100 text-orange-700 text-xs px-2 py-1 rounded-full font-medium">Pending</span>
                        </div>
                        
                        <div className="flex flex-wrap gap-4 text-sm text-muted-foreground mb-4">
                          <div className="flex items-center gap-1">
                            <MapPin className="w-4 h-4" />
                            {req.village}, {req.district}, {req.state}
                          </div>
                          <div className="flex items-center gap-1">
                            <Users className="w-4 h-4" />
                            {req.members.length} Members
                          </div>
                        </div>
                        
                        <p className="text-gray-600 text-sm mb-4 line-clamp-2">
                          {req.description}
                        </p>

                        <div className="bg-gray-50 rounded-xl p-4 border border-gray-100">
                          <h4 className="font-semibold text-sm mb-3">Proposed Members</h4>
                          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                            {req.members.map((m: any, i: number) => (
                              <div key={i} className="text-xs">
                                <p className="font-medium">{m.fullName} ({m.gender})</p>
                                <p className="text-muted-foreground">{m.email}</p>
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>
                      
                      {/* Actions */}
                      <div className="shrink-0 flex md:flex-col gap-3 justify-start md:justify-center border-t md:border-t-0 md:border-l border-gray-100 pt-4 md:pt-0 md:pl-6">
                        <Button 
                          className="w-full bg-green-600 hover:bg-green-700 text-white" 
                          onClick={() => handleApprove(req)}
                          disabled={approveMutation.isPending || rejectMutation.isPending}
                        >
                          {approveMutation.isPending && approveMutation.variables?.id === req.id ? (
                            <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                          ) : (
                            <Check className="w-4 h-4 mr-2" />
                          )}
                          Approve
                        </Button>
                        <Button 
                          variant="outline" 
                          className="w-full text-red-600 border-red-200 hover:bg-red-50 hover:text-red-700"
                          onClick={() => handleReject(req)}
                          disabled={approveMutation.isPending || rejectMutation.isPending}
                        >
                          {rejectMutation.isPending && rejectMutation.variables?.id === req.id ? (
                            <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                          ) : (
                            <X className="w-4 h-4 mr-2" />
                          )}
                          Reject
                        </Button>
                      </div>

                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="bg-white rounded-3xl border border-dashed border-gray-200 py-24 flex flex-col items-center justify-center text-center px-4">
                <div className="w-16 h-16 bg-gray-50 rounded-full flex items-center justify-center mb-4 text-gray-400">
                  <Check className="w-8 h-8" />
                </div>
                <h3 className="text-xl font-bold text-gray-900 mb-2">All Caught Up!</h3>
                <p className="text-gray-500 max-w-md">
                  There are no pending SHG registration requests at this time.
                </p>
              </div>
            )}
          </TabsContent>

          <TabsContent value="shgs" className="mt-0">
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>SHG Name</TableHead>
                    <TableHead>Location</TableHead>
                    <TableHead>Members</TableHead>
                    <TableHead>Products</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {shgsLoading ? (
                    <TableRow>
                      <TableCell colSpan={4} className="h-24 text-center"><Loader2 className="w-6 h-6 animate-spin mx-auto text-primary" /></TableCell>
                    </TableRow>
                  ) : shgs?.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={4} className="h-24 text-center text-muted-foreground">No SHGs found.</TableCell>
                    </TableRow>
                  ) : (
                    shgs?.map((shg) => (
                      <TableRow key={shg.id}>
                        <TableCell className="font-medium">{shg.name}</TableCell>
                        <TableCell>{shg.village}, {shg.district}</TableCell>
                        <TableCell>{shg.memberCount}</TableCell>
                        <TableCell>{shg.productsCount}</TableCell>
                        <TableCell className="text-right">
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" className="h-8 w-8 p-0">
                                <span className="sr-only">Open menu</span>
                                <MoreHorizontal className="h-4 w-4" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuItem onClick={() => setEditingShg(shg)}>
                                <Edit className="w-4 h-4 mr-2" /> Edit Details
                              </DropdownMenuItem>
                              <DropdownMenuItem className="text-red-600" onClick={() => {
                                if (window.confirm("Are you sure you want to delete this SHG? This will also delete all associated products and members.")) {
                                  deleteShgMutation.mutate({ id: shg.id }, {
                                    onSuccess: () => {
                                      toast({ title: "SHG Deleted" });
                                      queryClient.invalidateQueries({ queryKey: getListShgGroupsQueryKey() });
                                    }
                                  });
                                }
                              }}>
                                <Trash2 className="w-4 h-4 mr-2" /> Delete
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </div>
          </TabsContent>

          <TabsContent value="users" className="mt-0">
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Name</TableHead>
                    <TableHead>Email</TableHead>
                    <TableHead>Role</TableHead>
                    <TableHead>Mobile</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {usersLoading ? (
                    <TableRow>
                      <TableCell colSpan={4} className="h-24 text-center"><Loader2 className="w-6 h-6 animate-spin mx-auto text-primary" /></TableCell>
                    </TableRow>
                  ) : users?.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={4} className="h-24 text-center text-muted-foreground">No users found.</TableCell>
                    </TableRow>
                  ) : (
                    users?.map((u) => (
                      <TableRow key={u.id}>
                        <TableCell className="font-medium">{u.fullName}</TableCell>
                        <TableCell>{u.email}</TableCell>
                        <TableCell>
                          <Badge variant={u.role === 'admin' ? 'destructive' : u.role === 'shg_member' ? 'default' : 'secondary'}>
                            {u.role.replace('_', ' ').toUpperCase()}
                          </Badge>
                        </TableCell>
                        <TableCell>{u.mobile}</TableCell>
                        <TableCell className="text-right">
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" className="h-8 w-8 p-0">
                                <span className="sr-only">Open menu</span>
                                <MoreHorizontal className="h-4 w-4" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuItem onClick={() => setEditingUser(u)}>
                                <Edit className="w-4 h-4 mr-2" /> Edit User
                              </DropdownMenuItem>
                              <DropdownMenuItem className="text-red-600" onClick={() => {
                                if (u.email === 'admin@gmail.com') {
                                  toast({ title: "Cannot delete master admin", variant: "destructive" });
                                  return;
                                }
                                if (window.confirm("Are you sure you want to delete this user?")) {
                                  deleteUserMutation.mutate({ id: u.id }, {
                                    onSuccess: () => {
                                      toast({ title: "User Deleted" });
                                      queryClient.invalidateQueries({ queryKey: getListUsersQueryKey() });
                                    }
                                  });
                                }
                              }}>
                                <Trash2 className="w-4 h-4 mr-2" /> Delete
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </div>
          </TabsContent>

        </Tabs>

        {/* Edit User Dialog */}
        <Dialog open={!!editingUser} onOpenChange={(open) => !open && setEditingUser(null)}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Edit User</DialogTitle>
            </DialogHeader>
            {editingUser && (
              <div className="grid gap-4 py-4">
                <div className="grid gap-2">
                  <Label>Full Name</Label>
                  <Input 
                    value={editingUser.fullName} 
                    onChange={(e) => setEditingUser({...editingUser, fullName: e.target.value})}
                  />
                </div>
                <div className="grid gap-2">
                  <Label>Mobile</Label>
                  <Input 
                    value={editingUser.mobile} 
                    onChange={(e) => setEditingUser({...editingUser, mobile: e.target.value})}
                  />
                </div>
                <div className="grid gap-2">
                  <Label>Role</Label>
                  <Select 
                    value={editingUser.role} 
                    onValueChange={(val) => setEditingUser({...editingUser, role: val})}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select role" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="customer">Customer</SelectItem>
                      <SelectItem value="shg_member">SHG Member</SelectItem>
                      <SelectItem value="admin">Admin</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            )}
            <DialogFooter>
              <Button variant="outline" onClick={() => setEditingUser(null)}>Cancel</Button>
              <Button onClick={() => {
                updateUserMutation.mutate({ 
                  id: editingUser.id, 
                  data: { fullName: editingUser.fullName, mobile: editingUser.mobile, role: editingUser.role }
                }, {
                  onSuccess: () => {
                    toast({ title: "User updated" });
                    setEditingUser(null);
                    queryClient.invalidateQueries({ queryKey: getListUsersQueryKey() });
                  }
                });
              }}>Save Changes</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Edit SHG Dialog */}
        <Dialog open={!!editingShg} onOpenChange={(open) => !open && setEditingShg(null)}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Edit SHG Details</DialogTitle>
            </DialogHeader>
            {editingShg && (
              <div className="grid gap-4 py-4">
                <div className="grid gap-2">
                  <Label>SHG Name</Label>
                  <Input 
                    value={editingShg.name} 
                    onChange={(e) => setEditingShg({...editingShg, name: e.target.value})}
                  />
                </div>
                <div className="grid gap-2">
                  <Label>Village</Label>
                  <Input 
                    value={editingShg.village} 
                    onChange={(e) => setEditingShg({...editingShg, village: e.target.value})}
                  />
                </div>
                <div className="grid gap-2">
                  <Label>District</Label>
                  <Input 
                    value={editingShg.district} 
                    onChange={(e) => setEditingShg({...editingShg, district: e.target.value})}
                  />
                </div>
              </div>
            )}
            <DialogFooter>
              <Button variant="outline" onClick={() => setEditingShg(null)}>Cancel</Button>
              <Button onClick={() => {
                updateShgMutation.mutate({ 
                  id: editingShg.id, 
                  data: { name: editingShg.name, village: editingShg.village, district: editingShg.district }
                }, {
                  onSuccess: () => {
                    toast({ title: "SHG updated" });
                    setEditingShg(null);
                    queryClient.invalidateQueries({ queryKey: getListShgGroupsQueryKey() });
                  }
                });
              }}>Save Changes</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </main>

      <Footer />
    </div>
  );
}
