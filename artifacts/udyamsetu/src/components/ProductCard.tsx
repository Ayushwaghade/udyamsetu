import React from "react";
import { Link } from "wouter";
import { Star, ShoppingCart, Info, ScanLine } from "lucide-react";
import { useAddToCart, getGetCartQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/context/AuthContext";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import type { Product } from "@workspace/api-client-react";
import { motion } from "framer-motion";

interface ProductCardProps {
  product: Product;
  index?: number;
}

export default function ProductCard({ product, index = 0 }: ProductCardProps) {
  const { toast } = useToast();
  const { token } = useAuth();
  const queryClient = useQueryClient();
  
  const addToCartMutation = useAddToCart({
    request: {
      headers: token ? { Authorization: `Bearer ${token}` } : undefined,
    },
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getGetCartQueryKey() });
        toast({
          title: "Added to cart",
          description: `${product.name} has been added to your cart.`,
        });
      },
      onError: () => {
        if (!token) {
          toast({
            variant: "destructive",
            title: "Authentication Required",
            description: "Please login to add items to your cart.",
          });
        } else {
          toast({
            variant: "destructive",
            title: "Error",
            description: "Failed to add item to cart.",
          });
        }
      }
    }
  });

  const handleAddToCart = () => {
    addToCartMutation.mutate({
      data: {
        productId: product.id,
        quantity: 1
      }
    });
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-50px" }}
      transition={{ duration: 0.5, delay: index * 0.1 }}
      className="group bg-white rounded-2xl border border-gray-100 shadow-sm hover:shadow-xl transition-all duration-300 overflow-hidden flex flex-col h-full"
      data-testid={`card-product-${product.id}`}
    >
      <div className="relative aspect-square overflow-hidden bg-gray-50">
        <img 
          src={product.imageUrl || `https://picsum.photos/seed/${product.id}/400/400`} 
          alt={product.name}
          className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
          loading="lazy"
        />
        
        {/* Category Badge */}
        <div className="absolute top-3 left-3 z-10">
          <Badge className="bg-white/90 text-foreground hover:bg-white backdrop-blur-sm border-none shadow-sm font-medium">
            {product.category}
          </Badge>
        </div>

        {/* QR Code thumbnail */}
        {product.qrCodeUrl && (
          <div className="absolute top-3 right-3 z-10 w-10 h-10 bg-white rounded-lg p-1 shadow-md opacity-0 group-hover:opacity-100 transition-opacity duration-300 transform translate-y-2 group-hover:translate-y-0">
            <img src={product.qrCodeUrl} alt="QR Code" className="w-full h-full object-contain" />
          </div>
        )}

        {/* Hover overlay actions */}
        <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center gap-3 backdrop-blur-[2px]">
          <Button 
            size="icon" 
            variant="secondary" 
            className="w-10 h-10 rounded-full bg-white text-foreground hover:bg-primary hover:text-white transform translate-y-4 group-hover:translate-y-0 transition-all duration-300 delay-75 shadow-lg"
            onClick={handleAddToCart}
            disabled={addToCartMutation.isPending || !product.inStock}
          >
            <ShoppingCart className="w-4 h-4" />
          </Button>
          <Link href={`/products/${product.id}`}>
            <Button 
              size="icon" 
              variant="secondary" 
              className="w-10 h-10 rounded-full bg-white text-foreground hover:bg-accent hover:text-white transform translate-y-4 group-hover:translate-y-0 transition-all duration-300 delay-100 shadow-lg"
            >
              <Info className="w-4 h-4" />
            </Button>
          </Link>
        </div>
        
        {!product.inStock && (
          <div className="absolute inset-0 bg-white/60 flex items-center justify-center backdrop-blur-sm z-20">
            <Badge variant="destructive" className="px-3 py-1 text-sm uppercase tracking-wider">Out of Stock</Badge>
          </div>
        )}
      </div>

      <div className="p-5 flex flex-col flex-grow">
        <div className="flex justify-between items-start mb-2 gap-2">
          <Link href={`/products/${product.id}`} className="hover:text-primary transition-colors">
            <h3 className="font-bold text-foreground leading-tight line-clamp-2">{product.name}</h3>
          </Link>
          {product.rating && (
            <div className="flex items-center gap-1 text-yellow-500 shrink-0 bg-yellow-50 px-1.5 py-0.5 rounded text-xs font-medium">
              <Star className="w-3 h-3 fill-current" />
              <span>{product.rating.toFixed(1)}</span>
            </div>
          )}
        </div>

        <div className="flex items-center gap-2 mb-4 mt-1">
          <Badge variant="outline" className="text-xs font-normal text-muted-foreground border-gray-200">
            By {product.shgName}
          </Badge>
          {product.village && (
            <span className="text-xs text-muted-foreground truncate">
              • {product.village}
            </span>
          )}
        </div>

        <div className="mt-auto pt-4 border-t border-gray-50 flex items-end justify-between">
          <div className="flex flex-col">
            <span className="text-xs text-muted-foreground mb-0.5">Price</span>
            <div className="flex items-center gap-2">
              <span className="text-lg font-bold text-foreground">₹{product.price}</span>
              {product.originalPrice && product.originalPrice > product.price && (
                <span className="text-sm text-muted-foreground line-through decoration-destructive/50">
                  ₹{product.originalPrice}
                </span>
              )}
            </div>
          </div>
          
          <Button 
            size="sm" 
            className="rounded-full px-4 font-medium shadow-sm hover:shadow-md transition-all"
            onClick={handleAddToCart}
            disabled={addToCartMutation.isPending || !product.inStock}
          >
            {addToCartMutation.isPending ? "Adding..." : "Add to Cart"}
          </Button>
        </div>
      </div>
    </motion.div>
  );
}
