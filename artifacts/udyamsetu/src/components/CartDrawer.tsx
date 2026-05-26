import React from "react";
import { Link } from "wouter";
import { useAuth } from "@/context/AuthContext";
import { useGetCart, useRemoveFromCart, getGetCartQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger, SheetFooter, SheetClose } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { ShoppingCart, Trash2, ArrowRight, Frown, Loader2 } from "lucide-react";
import { ScrollArea } from "@/components/ui/scroll-area";

export default function CartDrawer({ children }: { children: React.ReactNode }) {
  const { token, user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: cartItems, isLoading } = useGetCart({
    query: {
      enabled: !!token,
    },
    request: {
      headers: token ? { Authorization: `Bearer ${token}` } : undefined,
    }
  });

  const removeFromCartMutation = useRemoveFromCart({
    request: {
      headers: token ? { Authorization: `Bearer ${token}` } : undefined,
    }
  });

  const handleRemove = (cartId: number) => {
    removeFromCartMutation.mutate({ id: cartId }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getGetCartQueryKey() });
        toast({
          title: "Item removed",
          description: "The item has been removed from your cart.",
        });
      },
      onError: () => {
        toast({
          variant: "destructive",
          title: "Error",
          description: "Failed to remove item from cart.",
        });
      }
    });
  };

  const total = cartItems?.reduce((sum, item) => {
    return sum + (item.product?.price || 0) * item.quantity;
  }, 0) || 0;

  const itemCount = cartItems?.reduce((sum, item) => sum + item.quantity, 0) || 0;

  return (
    <Sheet>
      <SheetTrigger asChild>
        <div className="relative cursor-pointer">
          {children}
          {itemCount > 0 && (
            <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-destructive text-[10px] font-bold text-white z-10 pointer-events-none">
              {itemCount}
            </span>
          )}
        </div>
      </SheetTrigger>
      <SheetContent className="w-full sm:max-w-md flex flex-col p-0">
        <SheetHeader className="p-6 border-b border-gray-100">
          <SheetTitle className="flex items-center gap-2">
            <ShoppingCart className="w-5 h-5" />
            Your Cart ({itemCount})
          </SheetTitle>
        </SheetHeader>

        {!token ? (
          <div className="flex-1 flex flex-col items-center justify-center p-6 text-center">
            <ShoppingCart className="w-16 h-16 text-gray-200 mb-4" />
            <h3 className="font-semibold text-lg text-gray-900">Sign in to view cart</h3>
            <p className="text-sm text-gray-500 mt-2 mb-6">
              You need an account to add items to your cart and checkout.
            </p>
            <SheetClose asChild>
              <Button variant="outline" className="w-full">Continue Shopping</Button>
            </SheetClose>
          </div>
        ) : isLoading ? (
          <div className="flex-1 flex items-center justify-center">
            <Loader2 className="w-8 h-8 animate-spin text-primary" />
          </div>
        ) : cartItems?.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center p-6 text-center">
            <div className="w-16 h-16 bg-gray-50 rounded-full flex items-center justify-center mb-4">
              <Frown className="w-8 h-8 text-gray-400" />
            </div>
            <h3 className="font-semibold text-lg text-gray-900">Your cart is empty</h3>
            <p className="text-sm text-gray-500 mt-2 mb-6">
              Looks like you haven't added any authentic village products yet.
            </p>
            <SheetClose asChild>
              <Button className="w-full rounded-full">Explore Products</Button>
            </SheetClose>
          </div>
        ) : (
          <>
            <ScrollArea className="flex-1 p-6">
              <div className="space-y-6">
                {cartItems?.map((item) => (
                  <div key={item.id} className="flex gap-4">
                    <div className="w-20 h-20 rounded-md overflow-hidden bg-gray-50 shrink-0 border border-gray-100">
                      <img 
                        src={item.product?.imageUrl || `https://picsum.photos/seed/${item.product?.id}/100/100`} 
                        alt={item.product?.name}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="flex-1 flex flex-col">
                      <div className="flex justify-between items-start gap-2">
                        <h4 className="font-medium text-gray-900 line-clamp-2 text-sm leading-tight">
                          {item.product?.name}
                        </h4>
                        <Button 
                          variant="ghost" 
                          size="icon" 
                          className="w-6 h-6 text-gray-400 hover:text-red-500 -mt-1 -mr-2"
                          onClick={() => handleRemove(item.id)}
                          disabled={removeFromCartMutation.isPending}
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                      <p className="text-xs text-gray-500 mt-1">{item.product?.shgName}</p>
                      
                      <div className="mt-auto flex items-center justify-between">
                        <span className="text-xs text-gray-600 bg-gray-100 px-2 py-0.5 rounded">
                          Qty: {item.quantity}
                        </span>
                        <span className="font-semibold text-gray-900 text-sm">
                          ₹{item.product?.price}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </ScrollArea>
            
            <div className="border-t border-gray-100 p-6 bg-gray-50/50 space-y-4">
              <div className="flex items-center justify-between font-semibold text-lg text-gray-900">
                <span>Total</span>
                <span>₹{total.toFixed(2)}</span>
              </div>
              <p className="text-xs text-gray-500 text-center">
                Shipping and taxes calculated at checkout.
              </p>
              <SheetClose asChild>
                <Link href="/checkout">
                  <Button className="w-full rounded-full h-12 text-base shadow-md group">
                    Proceed to Checkout
                    <ArrowRight className="w-5 h-5 ml-2 group-hover:translate-x-1 transition-transform" />
                  </Button>
                </Link>
              </SheetClose>
            </div>
          </>
        )}
      </SheetContent>
    </Sheet>
  );
}
