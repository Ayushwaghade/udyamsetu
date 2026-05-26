import React from "react";
import { Link } from "wouter";
import { useListFeaturedProducts } from "@workspace/api-client-react";
import { ArrowRight, Sparkles } from "lucide-react";
import ProductCard from "./ProductCard";
import { Button } from "@/components/ui/button";

export default function FeaturedProducts() {
  const { data: products, isLoading } = useListFeaturedProducts();

  return (
    <section className="py-20 bg-gray-50/50">
      <div className="container mx-auto px-4 md:px-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-4">
          <div className="max-w-2xl">
            <div className="flex items-center gap-2 text-primary font-semibold tracking-wider uppercase text-sm mb-2">
              <Sparkles className="w-4 h-4" />
              <span>Our New Products</span>
            </div>
            <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">
              Handpicked from Villages
            </h2>
            <p className="text-muted-foreground text-lg">
              Discover our latest collection of authentic, handcrafted products directly sourced from women artisans across India.
            </p>
          </div>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {[...Array(8)].map((_, i) => (
              <div key={i} className="bg-white rounded-2xl border border-gray-100 overflow-hidden shadow-sm h-[400px]">
                <div className="w-full h-[250px] bg-gray-100 animate-pulse" />
                <div className="p-4 space-y-3">
                  <div className="h-5 bg-gray-100 rounded animate-pulse w-3/4" />
                  <div className="h-4 bg-gray-100 rounded animate-pulse w-1/2" />
                  <div className="h-8 bg-gray-100 rounded animate-pulse w-1/3 mt-4" />
                </div>
              </div>
            ))}
          </div>
        ) : products && products.length > 0 ? (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6 mb-12">
              {products.slice(0, 8).map((product, index) => (
                <ProductCard key={product.id} product={product} index={index} />
              ))}
            </div>
            
            <div className="text-center">
              <Link href="/products">
                <Button size="lg" className="rounded-full px-8 h-12 shadow-md hover:shadow-lg transition-all group">
                  View All Products
                  <ArrowRight className="ml-2 w-5 h-5 transition-transform group-hover:translate-x-1" />
                </Button>
              </Link>
            </div>
          </>
        ) : (
          <div className="text-center py-20 bg-white rounded-2xl border border-dashed border-gray-200">
            <h3 className="text-xl font-medium text-gray-900 mb-2">No products found</h3>
            <p className="text-gray-500">Check back later for new arrivals.</p>
          </div>
        )}
      </div>
    </section>
  );
}
