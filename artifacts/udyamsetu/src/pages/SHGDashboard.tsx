import React, { useState } from "react";
import { useLocation } from "wouter";
import { useAuth } from "@/context/AuthContext";
import { useCreateProduct, useListCategories } from "@workspace/api-client-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { Loader2, UploadCloud, Store, ShieldAlert, MapPin, Phone, MessageSquare, CheckCircle, XCircle, Clock, PackageCheck } from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useListShgOrders, useUpdateShgOrderStatus, useDeliverShgOrder, getListShgOrdersQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { format } from "date-fns";

export default function SHGDashboard() {
  const { user, token } = useAuth();
  const [, setLocation] = useLocation();
  const { toast } = useToast();

  const isShgMember = user?.role === "shg_member" || user?.role === "admin";

  const [name, setName] = useState("");
  const [category, setCategory] = useState("");
  const [price, setPrice] = useState("");
  const [description, setDescription] = useState("");
  const [file, setFile] = useState<File | null>(null);
  
  const [isUploading, setIsUploading] = useState(false);

  const createProductMutation = useCreateProduct({
    request: { headers: token ? { Authorization: `Bearer ${token}` } : undefined },
  });

  const { data: categories } = useListCategories();
  
  const queryClient = useQueryClient();
  const { data: shgOrders, isLoading: isLoadingOrders } = useListShgOrders({
    query: {
      enabled: isShgMember && !!token,
      queryKey: getListShgOrdersQueryKey()
    },
    request: { headers: token ? { Authorization: `Bearer ${token}` } : undefined }
  });

  const updateStatusMutation = useUpdateShgOrderStatus({
    request: { headers: token ? { Authorization: `Bearer ${token}` } : undefined },
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListShgOrdersQueryKey() });
        toast({ title: "Status Updated", description: "The order status has been updated." });
      }
    }
  });

  const deliverOrderMutation = useDeliverShgOrder({
    request: { headers: token ? { Authorization: `Bearer ${token}` } : undefined },
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListShgOrdersQueryKey() });
        toast({ title: "Order Delivered", description: "The order has been marked as delivered." });
      },
      onError: () => {
        toast({ title: "Delivery Failed", description: "Invalid OTP or error occurred.", variant: "destructive" });
      }
    }
  });

  const [otpInputs, setOtpInputs] = useState<Record<number, string>>({});

  if (!isShgMember) {
    return (
      <div className="min-h-screen flex flex-col bg-gray-50">
        <Navbar />
        <main className="flex-1 container mx-auto px-4 py-20 flex flex-col items-center justify-center">
          <ShieldAlert className="w-16 h-16 text-red-500 mb-4" />
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Access Denied</h1>
          <p className="text-gray-600 mb-6 text-center max-w-md">
            You do not have permission to view this page. Only authenticated SHG Members can access the dashboard.
          </p>
          <Button onClick={() => setLocation("/")}>Return Home</Button>
        </main>
        <Footer />
      </div>
    );
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!name || !category || !price || !description || !file) {
      toast({
        title: "Missing Fields",
        description: "Please fill out all required fields and upload an image.",
        variant: "destructive",
      });
      return;
    }

    try {
      setIsUploading(true);
      
      // 1. Upload Image
      const formData = new FormData();
      formData.append("file", file);

      const uploadRes = await fetch("/api/upload", {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${token}`
        },
        body: formData,
      });

      if (!uploadRes.ok) {
        throw new Error("Failed to upload image");
      }

      const uploadData = await uploadRes.json();
      const imageUrl = uploadData.url;

      // 2. Create Product
      await createProductMutation.mutateAsync({
        data: {
          name,
          category,
          price: parseFloat(price),
          description,
          imageUrl,
        }
      });

      toast({
        title: "Success",
        description: "Product uploaded successfully! It is now live on the marketplace.",
      });

      // Reset form
      setName("");
      setCategory("");
      setPrice("");
      setDescription("");
      setFile(null);
      
    } catch (err: any) {
      toast({
        title: "Upload Failed",
        description: err.message || "An error occurred while uploading the product.",
        variant: "destructive",
      });
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-gray-50/50">
      <Navbar />
      <main className="flex-1 container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto">
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-gray-900 mb-2">SHG Dashboard</h1>
            <p className="text-gray-600">Manage your products and orders.</p>
          </div>

          <Tabs defaultValue="orders" className="w-full">
            <TabsList className="mb-6 grid w-full grid-cols-2 max-w-[400px]">
              <TabsTrigger value="orders">Incoming Orders</TabsTrigger>
              <TabsTrigger value="upload">Upload Product</TabsTrigger>
            </TabsList>

            <TabsContent value="orders">
              {isLoadingOrders ? (
                <div className="flex justify-center p-12"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>
              ) : (
                <Tabs defaultValue="pending" className="w-full">
                  <TabsList className="mb-6 w-full grid grid-cols-2 max-w-xs">
                    <TabsTrigger value="pending" className="flex gap-2 items-center">
                      <Clock className="w-3.5 h-3.5" />
                      Pending
                      {shgOrders && shgOrders.filter(o => o.status === 'pending').length > 0 && (
                        <span className="bg-orange-500 text-white text-[10px] font-bold rounded-full w-4 h-4 flex items-center justify-center leading-none">
                          {shgOrders.filter(o => o.status === 'pending').length}
                        </span>
                      )}
                    </TabsTrigger>
                    <TabsTrigger value="completed" className="flex gap-2 items-center">
                      <PackageCheck className="w-3.5 h-3.5" />
                      Completed
                    </TabsTrigger>
                  </TabsList>

                  {(['pending', 'completed'] as const).map(tab => {
                    const filteredOrders = (shgOrders ?? []).filter(o =>
                      tab === 'pending' ? o.status === 'pending' : ['accepted', 'rejected', 'delivered'].includes(o.status)
                    );

                    return (
                      <TabsContent key={tab} value={tab}>
                        <div className="space-y-5">
                          {filteredOrders.length === 0 ? (
                            <div className="text-center py-16 bg-white rounded-2xl border border-gray-100">
                              <div className="mx-auto w-12 h-12 rounded-full bg-gray-100 flex items-center justify-center mb-3">
                                {tab === 'pending' ? <Clock className="w-6 h-6 text-gray-400" /> : <PackageCheck className="w-6 h-6 text-gray-400" />}
                              </div>
                              <p className="text-gray-500 font-medium">
                                {tab === 'pending' ? 'No pending orders.' : 'No completed orders yet.'}
                              </p>
                            </div>
                          ) : (
                            filteredOrders.map(order => (
                              <div key={order.id} className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
                                {/* Order Header */}
                                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-6 py-4 bg-gray-50/80 border-b border-gray-100">
                                  <div>
                                    <h3 className="font-bold text-base text-gray-900">Order #US-{order.id.toString().padStart(6, '0')}</h3>
                                    <p className="text-sm text-gray-500 mt-0.5">{format(new Date(order.createdAt), "MMM d, yyyy 'at' h:mm a")}</p>
                                  </div>
                                  <div className="flex items-center gap-3">
                                    <p className="font-bold text-xl text-primary">₹{order.total.toLocaleString('en-IN')}</p>
                                    <span className={`px-3 py-1 rounded-full text-xs font-semibold uppercase tracking-wide ${
                                      order.status === 'pending' ? 'bg-orange-100 text-orange-700' :
                                      order.status === 'accepted' ? 'bg-blue-100 text-blue-700' :
                                      order.status === 'rejected' ? 'bg-red-100 text-red-700' :
                                      'bg-green-100 text-green-700'
                                    }`}>
                                      {order.status === 'delivered' ? '✓ Delivered' : order.status}
                                    </span>
                                  </div>
                                </div>

                                <div className="p-6 space-y-5">
                                  {/* Customer Details */}
                                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                    <div className="flex items-start gap-3 p-3 rounded-xl bg-gray-50 border border-gray-100">
                                      <Phone className="w-4 h-4 text-primary mt-0.5 shrink-0" />
                                      <div>
                                        <p className="text-[11px] font-semibold text-gray-400 uppercase tracking-wider mb-0.5">Mobile</p>
                                        <p className="text-sm font-semibold text-gray-900">{order.mobileNumber}</p>
                                      </div>
                                    </div>
                                    <div className="flex items-start gap-3 p-3 rounded-xl bg-gray-50 border border-gray-100">
                                      <MapPin className="w-4 h-4 text-primary mt-0.5 shrink-0" />
                                      <div>
                                        <p className="text-[11px] font-semibold text-gray-400 uppercase tracking-wider mb-0.5">Delivery Address</p>
                                        <p className="text-sm font-medium text-gray-900 leading-snug">{order.address}</p>
                                      </div>
                                    </div>
                                    {order.notes && (
                                      <div className="sm:col-span-2 flex items-start gap-3 p-3 rounded-xl bg-amber-50 border border-amber-100">
                                        <MessageSquare className="w-4 h-4 text-amber-500 mt-0.5 shrink-0" />
                                        <div>
                                          <p className="text-[11px] font-semibold text-amber-600 uppercase tracking-wider mb-0.5">Delivery Note</p>
                                          <p className="text-sm text-gray-700">{order.notes}</p>
                                        </div>
                                      </div>
                                    )}
                                  </div>

                                  {/* Order Items */}
                                  <div>
                                    <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">Items Ordered</p>
                                    <div className="space-y-3">
                                      {order.items.map(item => (
                                        <div key={item.id} className="flex items-center gap-4">
                                          <img
                                            src={item.product.imageUrl || ''}
                                            alt={item.product.name}
                                            className="w-12 h-12 rounded-lg object-cover border border-gray-200 shrink-0"
                                          />
                                          <div className="flex-1 min-w-0">
                                            <p className="font-medium text-sm text-gray-900 truncate">{item.product.name}</p>
                                            <p className="text-xs text-gray-500">{item.product.category}</p>
                                          </div>
                                          <div className="text-right shrink-0">
                                            <p className="text-sm font-semibold text-gray-900">₹{(item.quantity * item.product.price).toLocaleString('en-IN')}</p>
                                            <p className="text-xs text-gray-500">Qty: {item.quantity} × ₹{item.product.price}</p>
                                          </div>
                                        </div>
                                      ))}
                                    </div>
                                  </div>

                                  {/* Actions */}
                                  {order.status === 'pending' && (
                                    <div className="flex justify-end gap-3 pt-2 border-t border-gray-100">
                                      <Button
                                        variant="outline"
                                        className="text-red-600 border-red-200 hover:bg-red-50"
                                        onClick={() => updateStatusMutation.mutate({ id: order.id, data: { status: 'rejected' } })}
                                        disabled={updateStatusMutation.isPending}
                                      >
                                        <XCircle className="w-4 h-4 mr-1.5" /> Reject
                                      </Button>
                                      <Button
                                        className="bg-green-600 hover:bg-green-700 text-white"
                                        onClick={() => updateStatusMutation.mutate({ id: order.id, data: { status: 'accepted' } })}
                                        disabled={updateStatusMutation.isPending}
                                      >
                                        <CheckCircle className="w-4 h-4 mr-1.5" /> Accept Order
                                      </Button>
                                    </div>
                                  )}

                                  {order.status === 'accepted' && (
                                    <div className="pt-2 border-t border-gray-100">
                                      <p className="text-xs text-gray-500 mb-2">Ask the customer for their 6-digit OTP to complete delivery:</p>
                                      <div className="flex gap-2 items-center">
                                        <Input
                                          placeholder="Enter OTP from customer"
                                          className="max-w-[220px] font-mono tracking-widest text-center text-lg"
                                          maxLength={6}
                                          value={otpInputs[order.id] || ""}
                                          onChange={(e) => setOtpInputs({ ...otpInputs, [order.id]: e.target.value })}
                                        />
                                        <Button
                                          onClick={() => deliverOrderMutation.mutate({ id: order.id, data: { otp: otpInputs[order.id] || "" } })}
                                          disabled={!otpInputs[order.id] || otpInputs[order.id].length !== 6 || deliverOrderMutation.isPending}
                                        >
                                          <PackageCheck className="w-4 h-4 mr-1.5" /> Mark Delivered
                                        </Button>
                                      </div>
                                    </div>
                                  )}
                                </div>
                              </div>
                            ))
                          )}
                        </div>
                      </TabsContent>
                    );
                  })}
                </Tabs>
              )}
            </TabsContent>

            <TabsContent value="upload">
              <form onSubmit={handleSubmit} className="bg-white p-6 md:p-8 rounded-2xl shadow-sm border border-gray-100 space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <Label htmlFor="name">Product Name *</Label>
                    <Input 
                      id="name" 
                      placeholder="e.g. Handmade Bamboo Basket" 
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="category">Category *</Label>
                    <Select value={category} onValueChange={setCategory}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select a category" />
                      </SelectTrigger>
                      <SelectContent>
                        {categories?.map((cat) => (
                          <SelectItem key={cat.id} value={cat.name}>
                            {cat.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="price">Price (₹) *</Label>
                    <Input 
                      id="price" 
                      type="number" 
                      min="0"
                      step="0.01"
                      placeholder="e.g. 450" 
                      value={price}
                      onChange={(e) => setPrice(e.target.value)}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="image">Product Image *</Label>
                    <Input 
                      id="image" 
                      type="file" 
                      accept="image/*"
                      onChange={(e) => setFile(e.target.files?.[0] || null)}
                      className="cursor-pointer file:cursor-pointer file:bg-primary file:text-white file:border-0 file:rounded-md file:px-4 file:py-1 hover:file:bg-primary/90"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="description">Description *</Label>
                  <Textarea 
                    id="description" 
                    placeholder="Describe your product in detail..." 
                    rows={4}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                  />
                </div>

                <Button 
                  type="submit" 
                  className="w-full md:w-auto" 
                  size="lg"
                  disabled={isUploading || createProductMutation.isPending}
                >
                  {isUploading || createProductMutation.isPending ? (
                    <>
                      <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                      Publishing...
                    </>
                  ) : (
                    <>
                      <Store className="w-5 h-5 mr-2" />
                      Publish Product
                    </>
                  )}
                </Button>
              </form>
            </TabsContent>
          </Tabs>
        </div>
      </main>

      <Footer />
    </div>
  );
}
