import React, { useEffect } from "react";
import { Link, useLocation } from "wouter";
import { useListOrders, getListOrdersQueryKey } from "@workspace/api-client-react";
import { useAuth } from "@/context/AuthContext";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Package, Clock, CheckCircle2, ChevronRight, ShoppingBag } from "lucide-react";
import { format } from "date-fns";

export default function Orders() {
  const { user, token } = useAuth();
  const [, setLocation] = useLocation();

  // Redirect to home if not logged in
  useEffect(() => {
    // Only redirect after checking if we definitely don't have a token in localStorage
    if (token === null) {
      // In a real app we might want to open the login modal instead
      // but redirecting to home is safer for now
      setLocation("/");
    }
  }, [token, setLocation]);

  const { data: orders, isLoading } = useListOrders({
    query: {
      enabled: !!token,
      queryKey: getListOrdersQueryKey(),
    },
    request: {
      headers: token ? { Authorization: `Bearer ${token}` } : undefined,
    },
  });

  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case 'delivered': return 'bg-green-100 text-green-800 border-green-200';
      case 'accepted': return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'pending': return 'bg-orange-100 text-orange-800 border-orange-200';
      case 'rejected': return 'bg-red-100 text-red-800 border-red-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status.toLowerCase()) {
      case 'delivered': return <CheckCircle2 className="w-4 h-4 mr-1.5" />;
      case 'accepted': return <Package className="w-4 h-4 mr-1.5" />;
      case 'pending': return <Clock className="w-4 h-4 mr-1.5" />;
      case 'rejected': return <Package className="w-4 h-4 mr-1.5" />;
      default: return <Clock className="w-4 h-4 mr-1.5" />;
    }
  };

  if (!user || !token) {
    return (
      <div className="flex flex-col min-h-screen bg-gray-50">
        <Navbar />
        <main className="flex-grow flex items-center justify-center py-20">
          <div className="text-center max-w-md mx-auto bg-white p-8 rounded-2xl shadow-sm border border-gray-100">
            <div className="w-16 h-16 bg-primary/10 text-primary rounded-full flex items-center justify-center mx-auto mb-4">
              <Package className="w-8 h-8" />
            </div>
            <h2 className="text-2xl font-bold mb-2">Please Login</h2>
            <p className="text-muted-foreground mb-6">You need to be logged in to view your orders.</p>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="flex flex-col min-h-screen bg-gray-50/50">
      <Navbar />
      
      <main className="flex-grow container mx-auto px-4 md:px-6 py-12 max-w-5xl">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-foreground mb-2">My Orders</h1>
          <p className="text-muted-foreground">Track and manage your past purchases.</p>
        </div>

        {isLoading ? (
          <div className="space-y-4">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="bg-white rounded-2xl border border-gray-100 p-6 shadow-sm animate-pulse">
                <div className="flex justify-between mb-4">
                  <div className="h-5 bg-gray-100 rounded w-1/4" />
                  <div className="h-6 bg-gray-100 rounded-full w-24" />
                </div>
                <div className="h-px bg-gray-50 w-full mb-4" />
                <div className="flex gap-4">
                  <div className="w-20 h-20 bg-gray-100 rounded-xl" />
                  <div className="flex-1 space-y-2 py-2">
                    <div className="h-4 bg-gray-100 rounded w-1/3" />
                    <div className="h-4 bg-gray-100 rounded w-1/4" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : orders && orders.length > 0 ? (
          <div className="space-y-6">
            {orders.map((order) => (
              <div key={order.id} className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden hover:shadow-md transition-shadow">
                {/* Order Header */}
                <div className="bg-gray-50/80 px-6 py-4 border-b border-gray-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="flex flex-wrap gap-x-8 gap-y-2 text-sm">
                    <div>
                      <span className="text-muted-foreground block mb-0.5">Order Placed</span>
                      <span className="font-medium text-foreground">
                        {format(new Date(order.createdAt), "MMM d, yyyy")}
                      </span>
                    </div>
                    <div>
                      <span className="text-muted-foreground block mb-0.5">Total</span>
                      <span className="font-medium text-foreground">₹{order.total}</span>
                    </div>
                    <div>
                      <span className="text-muted-foreground block mb-0.5">Order #</span>
                      <span className="font-medium text-foreground">US-{order.id.toString().padStart(6, '0')}</span>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-4">
                    {order.status === 'accepted' && order.otp && (
                      <div className="bg-white border-2 border-primary/20 px-4 py-1.5 rounded-lg text-center shadow-sm">
                        <span className="text-[10px] text-muted-foreground uppercase font-bold tracking-wider block mb-0.5">Delivery OTP</span>
                        <span className="font-mono text-lg font-bold tracking-widest text-primary">{order.otp}</span>
                      </div>
                    )}
                    <Badge variant="outline" className={`px-3 py-1 text-sm font-medium flex items-center h-fit ${getStatusColor(order.status)}`}>
                      {getStatusIcon(order.status)}
                      {order.status.charAt(0).toUpperCase() + order.status.slice(1)}
                    </Badge>
                  </div>
                </div>

                {/* Order Items */}
                <div className="p-6">
                  <div className="space-y-6">
                    {order.items.map((item) => (
                      <div key={item.id} className="flex gap-4 sm:gap-6">
                        <Link href={`/products/${item.productId}`} className="shrink-0 block">
                          <div className="w-20 h-20 sm:w-24 sm:h-24 bg-gray-100 rounded-xl overflow-hidden border border-gray-100">
                            <img 
                              src={item.product.imageUrl || `https://picsum.photos/seed/${item.product.id}/200`} 
                              alt={item.product.name}
                              className="w-full h-full object-cover"
                            />
                          </div>
                        </Link>
                        
                        <div className="flex-1 min-w-0 flex flex-col sm:flex-row sm:justify-between gap-2">
                          <div>
                            <Link href={`/products/${item.productId}`}>
                              <h4 className="font-bold text-foreground hover:text-primary transition-colors line-clamp-2 mb-1">
                                {item.product.name}
                              </h4>
                            </Link>
                            <p className="text-sm text-muted-foreground mb-2">
                              By {item.product.shgName}
                            </p>
                            <div className="text-sm">
                              <span className="text-muted-foreground mr-2">Qty: {item.quantity}</span>
                              <span className="font-medium">₹{item.product.price} each</span>
                            </div>
                          </div>
                          
                          <div className="sm:text-right mt-2 sm:mt-0 flex sm:flex-col items-center sm:items-end justify-between sm:justify-start">
                            <span className="font-bold text-foreground sm:mb-4">₹{item.product.price * item.quantity}</span>
                            <Button variant="outline" size="sm" className="rounded-full">
                              Buy Again
                            </Button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
                
                {/* Order Footer */}
                <div className="bg-gray-50/50 px-6 py-3 border-t border-gray-100 flex justify-end">
                  <Button variant="ghost" size="sm" className="text-primary hover:text-primary hover:bg-primary/5">
                    View Order Details <ChevronRight className="w-4 h-4 ml-1" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="bg-white rounded-3xl border border-dashed border-gray-200 py-24 flex flex-col items-center justify-center text-center px-4">
            <div className="w-20 h-20 bg-gray-50 rounded-full flex items-center justify-center mb-6 text-gray-300">
              <ShoppingBag className="w-10 h-10" />
            </div>
            <h3 className="text-2xl font-bold text-gray-900 mb-2">No orders yet</h3>
            <p className="text-gray-500 max-w-md mb-8">
              Looks like you haven't made any purchases yet. Explore our marketplace to find authentic products from village artisans.
            </p>
            <Link href="/products">
              <Button size="lg" className="rounded-full px-8 shadow-sm">
                Start Shopping
              </Button>
            </Link>
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
