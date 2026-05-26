import React from "react";
import { Link } from "wouter";
import { useListShgGroups } from "@workspace/api-client-react";
import { ArrowRight, MapPin, Users, PackageOpen } from "lucide-react";
import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";

export default function ShgSection() {
  const { data: groups, isLoading } = useListShgGroups();

  return (
    <section className="py-24 bg-white relative overflow-hidden">
      {/* Decorative elements */}
      <div className="absolute top-0 left-0 w-full h-[300px] bg-gradient-to-b from-gray-50 to-transparent pointer-events-none" />
      <div className="absolute -right-20 top-20 w-64 h-64 bg-primary/5 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute -left-20 bottom-20 w-80 h-80 bg-accent/5 rounded-full blur-3xl pointer-events-none" />

      <div className="container mx-auto px-4 md:px-6 relative z-10">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <span className="text-primary font-semibold tracking-wider uppercase text-sm mb-2 block">
            Meet the Artisans
          </span>
          <h2 className="text-3xl md:text-5xl font-bold text-foreground mb-6">
            Self Help Groups
          </h2>
          <p className="text-lg text-muted-foreground">
            Behind every product is a community of women working together to build a better future. Discover the groups powering our marketplace.
          </p>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="bg-white rounded-3xl border border-gray-100 p-6 shadow-sm">
                <div className="flex items-center gap-4 mb-6">
                  <div className="w-16 h-16 rounded-2xl bg-gray-100 animate-pulse shrink-0" />
                  <div className="space-y-2 flex-grow">
                    <div className="h-5 bg-gray-100 rounded animate-pulse w-3/4" />
                    <div className="h-4 bg-gray-100 rounded animate-pulse w-1/2" />
                  </div>
                </div>
                <div className="h-16 bg-gray-50 rounded-xl animate-pulse mb-6" />
                <div className="h-10 bg-gray-100 rounded-lg animate-pulse" />
              </div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 mb-12">
            {groups?.slice(0, 3).map((group, idx) => (
              <motion.div 
                key={group.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: idx * 0.1 }}
                className="group bg-white rounded-3xl border border-gray-100 p-6 md:p-8 shadow-sm hover:shadow-xl transition-all duration-300 relative overflow-hidden"
              >
                <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-primary/5 to-accent/5 rounded-bl-[100px] -z-10 transition-transform group-hover:scale-110" />
                
                <div className="flex items-center gap-5 mb-6">
                  <div className="w-16 h-16 rounded-2xl bg-primary/10 text-primary flex items-center justify-center shrink-0 border border-primary/20 overflow-hidden">
                    {group.imageUrl ? (
                      <img src={group.imageUrl} alt={group.name} className="w-full h-full object-cover" />
                    ) : (
                      <span className="text-2xl font-bold">{group.name.charAt(0)}</span>
                    )}
                  </div>
                  <div>
                    <h3 className="font-bold text-xl text-foreground mb-1 group-hover:text-primary transition-colors line-clamp-1">{group.name}</h3>
                    <div className="flex items-center text-sm text-muted-foreground">
                      <MapPin className="w-3.5 h-3.5 mr-1 text-accent" />
                      <span className="truncate">{group.village}, {group.district}</span>
                    </div>
                  </div>
                </div>

                {group.description && (
                  <p className="text-sm text-gray-600 mb-6 line-clamp-2">
                    {group.description}
                  </p>
                )}

                <div className="grid grid-cols-2 gap-3 mb-6 bg-gray-50/50 p-4 rounded-2xl border border-gray-50">
                  <div className="flex flex-col items-center justify-center p-2 bg-white rounded-xl shadow-sm">
                    <Users className="w-5 h-5 text-primary mb-1" />
                    <span className="text-lg font-bold text-foreground">{group.memberCount}</span>
                    <span className="text-xs text-muted-foreground font-medium uppercase tracking-wider">Members</span>
                  </div>
                  <div className="flex flex-col items-center justify-center p-2 bg-white rounded-xl shadow-sm">
                    <PackageOpen className="w-5 h-5 text-accent mb-1" />
                    <span className="text-lg font-bold text-foreground">{group.productsCount}</span>
                    <span className="text-xs text-muted-foreground font-medium uppercase tracking-wider">Products</span>
                  </div>
                </div>

                <Link href={`/products?shgId=${group.id}`}>
                  <Button variant="outline" className="w-full group-hover:bg-primary group-hover:text-white group-hover:border-primary transition-colors">
                    View Group Products
                  </Button>
                </Link>
              </motion.div>
            ))}
          </div>
        )}

        <div className="text-center mt-12">
          <Link href="/shg">
            <Button size="lg" variant="secondary" className="rounded-full px-8 h-12 font-medium border border-gray-200 hover:border-primary hover:text-primary hover:bg-white transition-all group">
              View All SHG Groups
              <ArrowRight className="ml-2 w-5 h-5 transition-transform group-hover:translate-x-1" />
            </Button>
          </Link>
        </div>
      </div>
    </section>
  );
}
