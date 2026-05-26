import React, { useState } from "react";
import { Link } from "wouter";
import { useListShgGroups } from "@workspace/api-client-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { MapPin, Users, PackageOpen, Search, Store } from "lucide-react";
import { motion } from "framer-motion";

export default function ShgGroups() {
  const { data: groups, isLoading } = useListShgGroups();
  const [searchTerm, setSearchTerm] = useState("");

  const filteredGroups = groups?.filter(group => 
    group.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    group.village.toLowerCase().includes(searchTerm.toLowerCase()) ||
    group.district.toLowerCase().includes(searchTerm.toLowerCase())
  ) || [];

  return (
    <div className="flex flex-col min-h-screen bg-white">
      <Navbar />
      
      {/* Header */}
      <div className="bg-primary/5 py-16 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-accent/10 rounded-full blur-3xl pointer-events-none" />
        <div className="container mx-auto px-4 md:px-6 relative z-10 text-center max-w-3xl">
          <Store className="w-12 h-12 mx-auto text-primary mb-4" />
          <h1 className="text-3xl md:text-5xl font-bold text-foreground mb-4">
            Our Self Help Groups
          </h1>
          <p className="text-muted-foreground text-lg mb-8">
            Discover the amazing communities of rural women artisans powering UdyamSetu. Support them directly by exploring their unique crafts.
          </p>
          
          <div className="relative max-w-xl mx-auto shadow-sm">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground w-5 h-5" />
            <Input 
              placeholder="Search by group name, village, or district..." 
              className="pl-12 h-14 rounded-full border-gray-200 text-base"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>
      </div>

      <main className="flex-grow container mx-auto px-4 md:px-6 py-12">
        <div className="mb-6 flex items-center justify-between">
          <p className="text-muted-foreground">
            Showing <span className="font-medium text-foreground">{filteredGroups.length}</span> groups
          </p>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="bg-white rounded-3xl border border-gray-100 p-6 shadow-sm h-64 animate-pulse">
                <div className="flex gap-4 mb-4">
                  <div className="w-16 h-16 bg-gray-100 rounded-2xl" />
                  <div className="flex-1 space-y-2 py-2">
                    <div className="h-5 bg-gray-100 rounded w-3/4" />
                    <div className="h-4 bg-gray-100 rounded w-1/2" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : filteredGroups.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6 lg:gap-8">
            {filteredGroups.map((group, idx) => (
              <motion.div 
                key={group.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: Math.min(idx * 0.1, 0.5) }}
                className="group flex flex-col bg-white rounded-3xl border border-gray-100 p-6 md:p-8 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 relative overflow-hidden"
              >
                <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-br from-primary/5 to-accent/5 rounded-bl-full -z-10" />
                
                <div className="flex items-start gap-5 mb-6">
                  <div className="w-16 h-16 rounded-2xl bg-gray-50 flex items-center justify-center shrink-0 border border-gray-100 overflow-hidden shadow-sm">
                    {group.imageUrl ? (
                      <img src={group.imageUrl} alt={group.name} className="w-full h-full object-cover" />
                    ) : (
                      <span className="text-2xl font-bold text-gray-400">{group.name.charAt(0)}</span>
                    )}
                  </div>
                  <div>
                    <h3 className="font-bold text-xl text-foreground mb-1.5 group-hover:text-primary transition-colors leading-tight">
                      {group.name}
                    </h3>
                    <div className="flex items-center text-sm text-muted-foreground mb-1">
                      <MapPin className="w-3.5 h-3.5 mr-1.5 shrink-0 text-accent" />
                      <span className="line-clamp-1">{group.village}, {group.taluka}</span>
                    </div>
                    <div className="text-sm text-muted-foreground pl-5">
                      {group.district}, {group.state}
                    </div>
                  </div>
                </div>

                <p className="text-sm text-gray-600 mb-6 line-clamp-3 flex-grow">
                  {group.description || `A community of skilled women artisans from ${group.village} creating authentic handcrafted products to support their families.`}
                </p>

                <div className="grid grid-cols-2 gap-3 mb-6 bg-gray-50 p-4 rounded-2xl border border-gray-100/50">
                  <div className="flex flex-col items-center justify-center text-center">
                    <div className="flex items-center gap-1.5 text-primary mb-1">
                      <Users className="w-4 h-4" />
                      <span className="text-lg font-bold text-foreground">{group.memberCount}</span>
                    </div>
                    <span className="text-xs text-muted-foreground font-medium uppercase tracking-wider">Members</span>
                  </div>
                  <div className="flex flex-col items-center justify-center text-center border-l border-gray-200">
                    <div className="flex items-center gap-1.5 text-accent mb-1">
                      <PackageOpen className="w-4 h-4" />
                      <span className="text-lg font-bold text-foreground">{group.productsCount}</span>
                    </div>
                    <span className="text-xs text-muted-foreground font-medium uppercase tracking-wider">Products</span>
                  </div>
                </div>

                <div className="mt-auto">
                  <Link href={`/products?shgId=${group.id}`}>
                    <Button className="w-full rounded-xl" variant="outline">
                      Browse Collection
                    </Button>
                  </Link>
                </div>
              </motion.div>
            ))}
          </div>
        ) : (
          <div className="text-center py-24 bg-gray-50 rounded-3xl border border-dashed border-gray-200">
            <h3 className="text-xl font-medium text-gray-900 mb-2">No groups found</h3>
            <p className="text-gray-500">Try adjusting your search criteria.</p>
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
