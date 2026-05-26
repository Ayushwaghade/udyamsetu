import React, { useState, useRef } from "react";
import { useParams, Link } from "wouter";
import { 
  useGetProduct, 
  useAddToCart,
  useGetShgGroup,
  getGetCartQueryKey
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/context/AuthContext";
import { useToast } from "@/hooks/use-toast";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { QRCodeSVG } from "qrcode.react";
import { 
  Star, 
  ShoppingCart, 
  MapPin, 
  ShieldCheck,
  ChevronLeft,
  Truck,
  Minus,
  Plus,
  QrCode,
  Download,
  Share2
} from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

export default function ProductDetail() {
  const { id } = useParams();
  const productId = parseInt(id || "0", 10);
  const { toast } = useToast();
  const { token } = useAuth();
  const queryClient = useQueryClient();
  
  const [quantity, setQuantity] = useState(1);
  const [showQR, setShowQR] = useState(false);

  const productUrl = typeof window !== 'undefined'
    ? `${window.location.origin}/products/${productId}`
    : `/products/${productId}`;

  const handleDownloadQR = () => {
    const svg = document.getElementById('product-qr-svg');
    if (!svg) return;
    const svgData = new XMLSerializer().serializeToString(svg);
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    const img = new Image();
    const svgBlob = new Blob([svgData], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(svgBlob);
    img.onload = () => {
      canvas.width = 400;
      canvas.height = 400;
      ctx!.fillStyle = '#ffffff';
      ctx!.fillRect(0, 0, 400, 400);
      ctx!.drawImage(img, 0, 0, 400, 400);
      URL.revokeObjectURL(url);
      const pngUrl = canvas.toDataURL('image/png');
      const link = document.createElement('a');
      link.download = `${product?.name ?? 'product'}-qr.png`;
      link.href = pngUrl;
      link.click();
    };
    img.src = url;
  };

  // Fetch product details
  const { data: product, isLoading: productLoading, error: productError } = useGetProduct(productId, {
    query: {
      enabled: productId > 0
    }
  });

  // Add to Cart Mutation
  const addToCartMutation = useAddToCart({
    request: {
      headers: token ? { Authorization: `Bearer ${token}` } : undefined,
    }
  });

  const handleAddToCart = () => {
    if (!product) return;
    
    addToCartMutation.mutate({
      data: {
        productId: product.id,
        quantity
      }
    }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getGetCartQueryKey() });
        toast({
          title: "Added to cart",
          description: `${quantity}x ${product.name} has been added to your cart.`,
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
    });
  };

  if (productError) {
    return (
      <div className="min-h-screen flex flex-col bg-gray-50">
        <Navbar />
        <main className="flex-1 container mx-auto px-4 py-20 text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">Product Not Found</h1>
          <p className="text-gray-600 mb-6">The product you're looking for doesn't exist or has been removed.</p>
          <Link href="/products">
            <Button>Browse All Products</Button>
          </Link>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <>
    <div className="min-h-screen flex flex-col bg-white">
      <Navbar />
      
      <main className="flex-1 container mx-auto px-4 py-8 max-w-7xl">
        {/* Breadcrumb */}
        <div className="mb-6 flex items-center text-sm text-gray-500">
          <Link href="/products" className="hover:text-primary transition-colors flex items-center">
            <ChevronLeft className="w-4 h-4 mr-1" />
            Back to Products
          </Link>
          <span className="mx-2">/</span>
          {productLoading ? <Skeleton className="h-4 w-24" /> : <span className="capitalize">{product?.category}</span>}
          <span className="mx-2">/</span>
          {productLoading ? <Skeleton className="h-4 w-32" /> : <span className="text-gray-900 font-medium truncate max-w-[200px]">{product?.name}</span>}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-12 lg:gap-16">
          {/* Left Column: Image */}
          <div className="space-y-4">
            {productLoading ? (
              <Skeleton className="w-full aspect-square rounded-2xl" />
            ) : (
              <div className="relative aspect-square rounded-2xl overflow-hidden bg-gray-50 border border-gray-100 shadow-sm group">
                <img 
                  src={product?.imageUrl || `https://picsum.photos/seed/${product?.id}/800/800`} 
                  alt={product?.name}
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
                {!product?.inStock && (
                  <div className="absolute inset-0 bg-white/60 flex items-center justify-center backdrop-blur-sm">
                    <Badge variant="destructive" className="px-4 py-2 text-lg uppercase tracking-wider">Out of Stock</Badge>
                  </div>
                )}
                {product?.category && (
                  <div className="absolute top-4 left-4">
                    <Badge className="bg-white/90 text-foreground shadow-sm font-medium border-none backdrop-blur-md">
                      {product.category}
                    </Badge>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Right Column: Details */}
          <div className="flex flex-col">
            {productLoading ? (
              <div className="space-y-4">
                <Skeleton className="h-10 w-3/4" />
                <Skeleton className="h-6 w-1/4" />
                <Skeleton className="h-12 w-1/3 mt-6" />
                <Skeleton className="h-32 w-full mt-6" />
              </div>
            ) : (
              <>
                <h1 className="text-3xl md:text-4xl font-bold text-gray-900 leading-tight mb-3">
                  {product?.name}
                </h1>
                
                <div className="flex items-center gap-4 mb-6">
                  {product?.rating && (
                    <div className="flex items-center gap-1.5 bg-yellow-50 text-yellow-700 px-2.5 py-1 rounded-md text-sm font-medium">
                      <Star className="w-4 h-4 fill-current" />
                      {product.rating.toFixed(1)} Rating
                    </div>
                  )}
                  <span className="text-green-600 text-sm font-medium flex items-center gap-1">
                    <ShieldCheck className="w-4 h-4" />
                    Verified SHG Product
                  </span>
                </div>

                <div className="flex items-end gap-3 mb-8">
                  <span className="text-4xl font-bold text-gray-900">₹{product?.price}</span>
                  {product?.originalPrice && product.originalPrice > product.price && (
                    <span className="text-xl text-gray-500 line-through mb-1">
                      ₹{product.originalPrice}
                    </span>
                  )}
                  {product?.originalPrice && product.originalPrice > product.price && (
                    <Badge className="bg-green-100 text-green-700 hover:bg-green-100 border-none mb-1.5 ml-2">
                      {Math.round((1 - product.price / product.originalPrice) * 100)}% OFF
                    </Badge>
                  )}
                </div>

                <div className="bg-primary/5 rounded-xl p-5 mb-8 border border-primary/10">
                  <div className="flex items-start gap-4">
                    <div className="w-12 h-12 bg-white rounded-full flex items-center justify-center shrink-0 shadow-sm">
                      <MapPin className="w-6 h-6 text-primary" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-gray-900 text-lg mb-1">Made by {product?.shgName}</h3>
                      <p className="text-gray-600 flex items-center gap-1.5 text-sm">
                        {product?.village}, {product?.district}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="prose prose-sm md:prose-base text-gray-600 mb-8 max-w-none">
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">Description</h3>
                  <p className="whitespace-pre-line leading-relaxed">{product?.description}</p>
                </div>

                <div className="mt-auto pt-8 border-t border-gray-100 space-y-6">
                  {/* Quantity and Add to Cart */}
                  <div className="flex flex-col sm:flex-row gap-4">
                    <div className="flex items-center border border-gray-200 rounded-lg bg-white h-12">
                      <Button 
                        variant="ghost" 
                        size="icon"
                        className="h-full px-4 rounded-none rounded-l-lg hover:bg-gray-50 text-gray-500"
                        onClick={() => setQuantity(Math.max(1, quantity - 1))}
                        disabled={!product?.inStock}
                      >
                        <Minus className="w-4 h-4" />
                      </Button>
                      <div className="w-12 text-center font-medium text-gray-900">
                        {quantity}
                      </div>
                      <Button 
                        variant="ghost" 
                        size="icon"
                        className="h-full px-4 rounded-none rounded-r-lg hover:bg-gray-50 text-gray-500"
                        onClick={() => setQuantity(quantity + 1)}
                        disabled={!product?.inStock}
                      >
                        <Plus className="w-4 h-4" />
                      </Button>
                    </div>
                    
                    <Button 
                      size="lg" 
                      className="flex-1 h-12 text-base font-semibold shadow-md hover:shadow-lg transition-all duration-300"
                      onClick={handleAddToCart}
                      disabled={addToCartMutation.isPending || !product?.inStock}
                    >
                      <ShoppingCart className="w-5 h-5 mr-2" />
                      {addToCartMutation.isPending ? "Adding..." : "Add to Cart"}
                    </Button>
                  </div>

                  {/* Get QR Button */}
                  <Button
                    variant="outline"
                    className="w-full h-11 text-sm font-medium border-dashed border-2 border-primary/30 hover:border-primary hover:bg-primary/5 text-primary/80 hover:text-primary transition-all"
                    onClick={() => setShowQR(true)}
                  >
                    <QrCode className="w-4 h-4 mr-2" />
                    Get QR Code for this Product
                  </Button>

                  <div className="flex items-center gap-6 text-sm text-gray-500 bg-gray-50 p-4 rounded-lg">
                    <div className="flex items-center gap-2">
                      <Truck className="w-5 h-5 text-gray-400" />
                      <span>Delivery in 5-7 days</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <ShieldCheck className="w-5 h-5 text-gray-400" />
                      <span>Authentic Rural Product</span>
                    </div>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      </main>

      <Footer />
    </div>

    {/* QR Code Dialog */}
    <Dialog open={showQR} onOpenChange={setShowQR}>
      <DialogContent className="sm:max-w-sm">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <QrCode className="w-5 h-5 text-primary" />
            Product QR Code
          </DialogTitle>
          <DialogDescription className="text-sm">
            Scan to open <span className="font-semibold text-gray-700">{product?.name}</span> on any device.
          </DialogDescription>
        </DialogHeader>

        <div className="flex flex-col items-center gap-6 py-4">
          {/* QR Code */}
          <div className="p-4 bg-white rounded-2xl border-2 border-gray-100 shadow-inner">
            <QRCodeSVG
              id="product-qr-svg"
              value={productUrl}
              size={220}
              bgColor="#ffffff"
              fgColor="#1a1a2e"
              level="H"
              includeMargin={false}
            />
          </div>

          {/* URL preview */}
          <p className="text-xs text-gray-400 text-center break-all bg-gray-50 px-3 py-2 rounded-lg w-full">
            {productUrl}
          </p>

          {/* Action Buttons */}
          <div className="flex gap-3 w-full">
            <Button
              className="flex-1"
              onClick={handleDownloadQR}
            >
              <Download className="w-4 h-4 mr-2" />
              Download PNG
            </Button>
            <Button
              variant="outline"
              className="flex-1"
              onClick={() => {
                navigator.clipboard.writeText(productUrl);
                toast({ title: "Link Copied!", description: "Product URL copied to clipboard." });
              }}
            >
              <Share2 className="w-4 h-4 mr-2" />
              Copy Link
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  </>
  );
}
