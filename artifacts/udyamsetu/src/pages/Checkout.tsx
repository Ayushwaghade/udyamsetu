import React, { useState } from "react";
import { useLocation, Link } from "wouter";
import { useAuth } from "@/context/AuthContext";
import { useGetCart, useCreateOrder, getGetCartQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Loader2, ArrowLeft, CheckCircle2, ShoppingBag, MapPin, Truck } from "lucide-react";

export default function Checkout() {
  const { user, token } = useAuth();
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const [addressLine, setAddressLine] = useState("");
  const [city, setCity] = useState("");
  const [pincode, setPincode] = useState("");
  const [mobileNumber, setMobileNumber] = useState("");
  const [notes, setNotes] = useState("");
  const [isSuccess, setIsSuccess] = useState(false);

  const { data: cartItems, isLoading: isCartLoading } = useGetCart({
    query: { enabled: !!token },
    request: { headers: token ? { Authorization: `Bearer ${token}` } : undefined }
  });

  const createOrderMutation = useCreateOrder({
    request: { headers: token ? { Authorization: `Bearer ${token}` } : undefined }
  });

  if (!user) {
    setLocation("/");
    return null;
  }

  const total = cartItems?.reduce((sum, item) => sum + (item.product?.price || 0) * item.quantity, 0) || 0;

  const handlePlaceOrder = (e: React.FormEvent) => {
    e.preventDefault();

    if (!addressLine || !city || !pincode || !mobileNumber) {
      toast({
        title: "Missing fields",
        description: "Please complete your shipping address and mobile number.",
        variant: "destructive"
      });
      return;
    }

    const fullAddress = `${addressLine}, ${city} - ${pincode}`;

    createOrderMutation.mutate({
      data: {
        address: fullAddress,
        mobileNumber,
        notes: notes || undefined
      }
    }, {
      onSuccess: () => {
        setIsSuccess(true);
        queryClient.invalidateQueries({ queryKey: getGetCartQueryKey() });
        toast({
          title: "Order Placed!",
          description: "Your order has been placed successfully.",
        });
      },
      onError: (error) => {
        toast({
          variant: "destructive",
          title: "Order Failed",
          description: error.message || "Failed to place order. Please try again."
        });
      }
    });
  };

  if (isSuccess) {
    return (
      <div className="min-h-screen flex flex-col bg-gray-50">
        <Navbar />
        <main className="flex-1 container mx-auto px-4 py-20 flex flex-col items-center justify-center text-center max-w-2xl">
          <div className="w-24 h-24 bg-green-100 rounded-full flex items-center justify-center mb-6 shadow-sm">
            <CheckCircle2 className="w-12 h-12 text-green-600" />
          </div>
          <h1 className="text-4xl font-bold text-gray-900 mb-4">Order Successful!</h1>
          <p className="text-lg text-gray-600 mb-8">
            Thank you for supporting authentic village artisans. Your products will be delivered soon, and payment will be collected at the time of delivery.
          </p>
          <div className="flex gap-4 w-full sm:w-auto">
            <Link href="/products" className="flex-1 sm:flex-none">
              <Button variant="outline" className="w-full" size="lg">Continue Shopping</Button>
            </Link>
            <Link href="/orders" className="flex-1 sm:flex-none">
              <Button className="w-full" size="lg">View My Orders</Button>
            </Link>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-gray-50/50">
      <Navbar />
      
      <main className="flex-1 container mx-auto px-4 py-8 max-w-6xl">
        <div className="mb-6">
          <Link href="/products" className="text-gray-500 hover:text-primary transition-colors flex items-center gap-2 inline-flex w-fit text-sm font-medium">
            <ArrowLeft className="w-4 h-4" />
            Back to Shopping
          </Link>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* Left Column: Form */}
          <div className="lg:col-span-7 xl:col-span-8 bg-white rounded-2xl p-6 md:p-8 shadow-sm border border-gray-100">
            <h1 className="text-2xl font-bold text-gray-900 mb-8 flex items-center gap-2">
              <MapPin className="w-6 h-6 text-primary" />
              Delivery Details
            </h1>

            <form onSubmit={handlePlaceOrder} className="space-y-6">
              <div className="space-y-4">
                <h3 className="font-semibold text-lg text-gray-900 border-b pb-2">Shipping Address</h3>
                
                <div className="space-y-2">
                  <Label htmlFor="address">Street Address</Label>
                  <Input 
                    id="address" 
                    placeholder="House No, Building, Street Name" 
                    value={addressLine}
                    onChange={(e) => setAddressLine(e.target.value)}
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="mobile">Mobile Number (For Delivery OTP)</Label>
                  <Input 
                    id="mobile" 
                    type="tel"
                    placeholder="10-digit mobile number" 
                    value={mobileNumber}
                    onChange={(e) => setMobileNumber(e.target.value)}
                    required
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="city">City</Label>
                    <Input 
                      id="city" 
                      placeholder="e.g. Pune" 
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="pincode">PIN Code</Label>
                    <Input 
                      id="pincode" 
                      placeholder="e.g. 411001" 
                      value={pincode}
                      onChange={(e) => setPincode(e.target.value)}
                      required
                    />
                  </div>
                </div>
              </div>

              <div className="space-y-4 pt-4 border-t border-gray-100">
                <h3 className="font-semibold text-lg text-gray-900">Delivery Notes (Optional)</h3>
                <Textarea 
                  placeholder="Any special instructions for the delivery driver?" 
                  rows={3}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                />
              </div>

              <div className="bg-blue-50 border border-blue-100 rounded-xl p-5 flex items-start gap-4">
                <div className="bg-white p-2 rounded-full shrink-0 shadow-sm">
                  <Truck className="w-5 h-5 text-blue-600" />
                </div>
                <div>
                  <h4 className="font-semibold text-blue-900 mb-1">Cash on Delivery Available</h4>
                  <p className="text-blue-700/80 text-sm leading-relaxed">
                    Since this platform supports small local businesses, all payments are handled safely at your doorstep upon delivery. No upfront payment required!
                  </p>
                </div>
              </div>

              <Button 
                type="submit" 
                size="lg" 
                className="w-full text-base h-14 rounded-xl shadow-md"
                disabled={createOrderMutation.isPending || !cartItems?.length}
              >
                {createOrderMutation.isPending ? (
                  <>
                    <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                    Placing Order...
                  </>
                ) : (
                  <>
                    Place Order (₹{total.toFixed(2)})
                  </>
                )}
              </Button>
            </form>
          </div>

          {/* Right Column: Order Summary */}
          <div className="lg:col-span-5 xl:col-span-4 lg:sticky lg:top-24 space-y-6">
            <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
              <h2 className="text-xl font-bold text-gray-900 mb-6 flex items-center gap-2">
                <ShoppingBag className="w-5 h-5 text-primary" />
                Order Summary
              </h2>

              {isCartLoading ? (
                <div className="flex justify-center py-8">
                  <Loader2 className="w-8 h-8 animate-spin text-primary" />
                </div>
              ) : cartItems?.length === 0 ? (
                <div className="text-center py-8 text-gray-500">
                  Your cart is empty.
                </div>
              ) : (
                <div className="space-y-4 max-h-[400px] overflow-y-auto pr-2">
                  {cartItems?.map((item) => (
                    <div key={item.id} className="flex gap-4 py-2">
                      <div className="w-16 h-16 rounded-lg overflow-hidden bg-gray-50 shrink-0 border border-gray-100">
                        <img 
                          src={item.product?.imageUrl || `https://picsum.photos/seed/${item.product?.id}/100/100`} 
                          alt={item.product?.name}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div className="flex-1 flex flex-col justify-center">
                        <h4 className="font-medium text-gray-900 text-sm line-clamp-1">{item.product?.name}</h4>
                        <p className="text-xs text-gray-500 mt-0.5">{item.product?.shgName}</p>
                        <div className="flex items-center justify-between mt-1">
                          <span className="text-xs font-medium text-gray-600 bg-gray-100 px-1.5 py-0.5 rounded">Qty: {item.quantity}</span>
                          <span className="font-semibold text-gray-900 text-sm">₹{((item.product?.price || 0) * item.quantity).toFixed(2)}</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              <div className="border-t border-gray-100 mt-6 pt-4 space-y-3">
                <div className="flex justify-between text-sm text-gray-600">
                  <span>Subtotal</span>
                  <span>₹{total.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-sm text-gray-600">
                  <span>Delivery Fee</span>
                  <span className="text-green-600 font-medium">Free</span>
                </div>
                <div className="flex justify-between font-bold text-lg text-gray-900 pt-3 border-t border-gray-100">
                  <span>Total Amount</span>
                  <span>₹{total.toFixed(2)}</span>
                </div>
              </div>
            </div>
          </div>

        </div>
      </main>

      <Footer />
    </div>
  );
}
