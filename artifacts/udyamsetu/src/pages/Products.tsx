import React, { useState } from "react";
import { useLocation } from "wouter";
import { useListProducts, useListCategories, useListShgGroups } from "@workspace/api-client-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import ProductCard from "@/components/ProductCard";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Search, Filter, SlidersHorizontal, X } from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";

export default function Products() {
  const [location] = useLocation();
  const searchParams = new URLSearchParams(window.location.search);
  const categoryParam = searchParams.get("category");
  const shgIdParam = searchParams.get("shgId");

  const [searchTerm, setSearchTerm] = useState("");
  const [activeCategory, setActiveCategory] = useState<string>(categoryParam || "all");
  const [activeShgId, setActiveShgId] = useState<number | undefined>(shgIdParam ? Number(shgIdParam) : undefined);

  // Data fetching
  const { data: categories } = useListCategories();
  const { data: shgGroups } = useListShgGroups();

  const { data: products, isLoading } = useListProducts({
    category: activeCategory !== "all" ? activeCategory : undefined,
    search: searchTerm || undefined,
    shgId: activeShgId,
  });

  const clearFilters = () => {
    setActiveCategory("all");
    setActiveShgId(undefined);
    setSearchTerm("");
  };

  const SidebarContent = () => (
    <div className="space-y-8">
      <div>
        <h3 className="font-semibold mb-4 text-foreground">Categories</h3>
        <div className="space-y-2">
          <button
            onClick={() => setActiveCategory("all")}
            className={`block w-full text-left px-3 py-2 rounded-md text-sm transition-colors ${activeCategory === "all"
              ? "bg-primary text-primary-foreground font-medium"
              : "text-muted-foreground hover:bg-gray-100 hover:text-foreground"
              }`}
          >
            All Categories
          </button>
          {categories?.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setActiveCategory(cat.name)}
              className={`block w-full text-left px-3 py-2 rounded-md text-sm transition-colors flex justify-between items-center ${activeCategory === cat.name
                ? "bg-primary text-primary-foreground font-medium"
                : "text-muted-foreground hover:bg-gray-100 hover:text-foreground"
                }`}
            >
              <span>{cat.name}</span>
              <span className={`text-xs ${activeCategory === cat.name ? "opacity-80" : "bg-gray-100 px-2 py-0.5 rounded-full"}`}>
                {cat.productCount}
              </span>
            </button>
          ))}
        </div>
      </div>

      <div>
        <h3 className="font-semibold mb-4 text-foreground">Filter by SHG</h3>
        <Select
          value={activeShgId?.toString() || "all"}
          onValueChange={(val) => setActiveShgId(val === "all" ? undefined : Number(val))}
        >
          <SelectTrigger>
            <SelectValue placeholder="All SHG Groups" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All SHG Groups</SelectItem>
            {shgGroups?.map((shg) => (
              <SelectItem key={shg.id} value={shg.id.toString()}>
                {shg.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {(activeCategory !== "all" || activeShgId || searchTerm) && (
        <Button variant="outline" className="w-full" onClick={clearFilters}>
          <X className="w-4 h-4 mr-2" />
          Clear All Filters
        </Button>
      )}
    </div>
  );

  return (
    <div className="flex flex-col min-h-screen bg-gray-50/50">
      <Navbar />

      {/* Page Header */}
      <div className="bg-primary/5 border-b border-primary/10 py-12 relative overflow-hidden">
        <div className="absolute right-0 top-0 w-64 h-64 bg-primary/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/3 pointer-events-none" />
        <div className="container mx-auto px-4 md:px-6 relative z-10">
          <div className="max-w-2xl">
            <h1 className="text-3xl md:text-4xl font-bold text-foreground mb-4">
              Explore Village Products
            </h1>
            <p className="text-muted-foreground text-lg">
              Authentic handcrafted goods, organic foods, and traditional textiles directly from rural artisans.
            </p>
          </div>
        </div>
      </div>

      <main className="flex-grow container mx-auto px-4 md:px-6 py-8">
        <div className="flex flex-col lg:flex-row gap-8">
          {/* Desktop Sidebar Sidebar */}
          <aside className="hidden lg:block w-64 shrink-0">
            <div className="sticky top-24">
              <SidebarContent />
            </div>
          </aside>

          {/* Main Content */}
          <div className="flex-1">
            {/* Search and Mobile Filter Toolbar */}
            <div className="flex flex-col sm:flex-row gap-4 mb-8">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground w-5 h-5" />
                <Input
                  placeholder="Search products, categories..."
                  className="pl-10 h-12 bg-white rounded-full border-gray-200"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>

              <Sheet>
                <SheetTrigger asChild>
                  <Button variant="outline" className="lg:hidden h-12 px-6 rounded-full bg-white">
                    <SlidersHorizontal className="w-4 h-4 mr-2" />
                    Filters
                    {(activeCategory !== "all" || activeShgId) && (
                      <span className="ml-2 w-2 h-2 rounded-full bg-primary" />
                    )}
                  </Button>
                </SheetTrigger>
                <SheetContent side="right">
                  <SheetHeader className="mb-6 text-left">
                    <SheetTitle>Filter Products</SheetTitle>
                    <SheetDescription>
                      Narrow down products by category or SHG group.
                    </SheetDescription>
                  </SheetHeader>
                  <SidebarContent />
                </SheetContent>
              </Sheet>

              <div className="hidden sm:flex items-center gap-2 bg-white border border-gray-200 rounded-full px-4 h-12">
                <span className="text-sm text-muted-foreground whitespace-nowrap">Sort by:</span>
                <Select defaultValue="newest">
                  <SelectTrigger className="h-8 border-none shadow-none focus:ring-0 px-2 min-w-[120px]">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="newest">Newest Arrivals</SelectItem>
                    <SelectItem value="price-low">Price: Low to High</SelectItem>
                    <SelectItem value="price-high">Price: High to Low</SelectItem>
                    <SelectItem value="rating">Top Rated</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Results Info */}
            <div className="mb-6 flex items-center justify-between">
              <p className="text-sm text-muted-foreground">
                Showing <span className="font-medium text-foreground">{products?.length || 0}</span> products
                {activeCategory !== "all" && <span> in <span className="font-medium text-foreground capitalize">{activeCategory}</span></span>}
              </p>
            </div>

            {/* Product Grid */}
            {isLoading ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-6">
                {[...Array(8)].map((_, i) => (
                  <div key={i} className="bg-white rounded-2xl border border-gray-100 h-[400px] animate-pulse">
                    <div className="h-3/5 bg-gray-100 rounded-t-2xl" />
                    <div className="p-4 space-y-3">
                      <div className="h-5 bg-gray-200 rounded w-3/4" />
                      <div className="h-4 bg-gray-100 rounded w-1/2" />
                    </div>
                  </div>
                ))}
              </div>
            ) : products && products.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-6">
                {products.map((product, index) => (
                  <ProductCard key={product.id} product={product} index={index} />
                ))}
              </div>
            ) : (
              <div className="bg-white rounded-3xl border border-dashed border-gray-200 py-24 flex flex-col items-center justify-center text-center px-4">
                <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mb-4 text-gray-400">
                  <Search className="w-8 h-8" />
                </div>
                <h3 className="text-xl font-bold text-gray-900 mb-2">No products found</h3>
                <p className="text-gray-500 max-w-md mb-6">
                  We couldn't find any products matching your current filters. Try adjusting your search or clearing filters.
                </p>
                <Button onClick={clearFilters}>
                  Clear All Filters
                </Button>
              </div>
            )}
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
