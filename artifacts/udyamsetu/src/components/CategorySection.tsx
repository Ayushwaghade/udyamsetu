import React from "react";
import { Link } from "wouter";
import { useListCategories } from "@workspace/api-client-react";
import { 
  ShoppingBag, 
  Coffee, 
  Shirt, 
  Leaf, 
  Home as HomeIcon,
  ChevronRight,
  ArrowRight
} from "lucide-react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";

const iconMap: Record<string, React.ElementType> = {
  handicrafts: ShoppingBag,
  food: Coffee,
  clothing: Shirt,
  organic: Leaf,
  home: HomeIcon,
};

const defaultCategories = [
  { id: 1, name: "Handicrafts", slug: "handicrafts", productCount: 450, iconName: "handicrafts", description: "Traditional crafts" },
  { id: 2, name: "Food Products", slug: "food", productCount: 320, iconName: "food", description: "Organic spices & snacks" },
  { id: 3, name: "Clothing", slug: "clothing", productCount: 280, iconName: "clothing", description: "Handwoven textiles" },
  { id: 4, name: "Organic Products", slug: "organic", productCount: 150, iconName: "organic", description: "Natural farming yields" },
  { id: 5, name: "Home Decor", slug: "home", productCount: 210, iconName: "home", description: "Village artisan decor" },
];

export default function CategorySection() {
  const { data: categories = defaultCategories, isLoading } = useListCategories();

  const container = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: { staggerChildren: 0.1 }
    }
  };

  const item = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0, transition: { type: "spring" as const, stiffness: 300, damping: 24 } }
  };

  return (
    <section className="py-20 bg-white">
      <div className="container mx-auto px-4 md:px-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-4">
          <div>
            <span className="text-primary font-semibold tracking-wider uppercase text-sm mb-2 block">
              Discover by Category
            </span>
            <h2 className="text-3xl md:text-4xl font-bold text-foreground">
              Shop Authentic Crafts
            </h2>
          </div>
          <Link href="/products">
            <Button variant="ghost" className="text-primary hover:text-primary hover:bg-primary/10 group">
              Browse All Categories
              <ArrowRight className="ml-2 w-4 h-4 transition-transform group-hover:translate-x-1" />
            </Button>
          </Link>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4 md:gap-6">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="h-48 rounded-2xl bg-gray-100 animate-pulse" />
            ))}
          </div>
        ) : (
          <motion.div 
            className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4 md:gap-6"
            variants={container}
            initial="hidden"
            whileInView="show"
            viewport={{ once: true, margin: "-100px" }}
          >
            {categories.slice(0, 5).map((category) => {
              const Icon = iconMap[category.iconName] || ShoppingBag;
              return (
                <motion.div key={category.id} variants={item}>
                  <Link href={`/products?category=${category.slug}`}>
                    <div className="group relative bg-gray-50 hover:bg-gradient-to-br hover:from-primary/5 hover:to-accent/5 border border-gray-100 hover:border-primary/20 rounded-2xl p-6 h-full transition-all duration-300 hover:-translate-y-2 hover:shadow-lg flex flex-col items-center text-center cursor-pointer overflow-hidden">
                      {/* Background decorative blob */}
                      <div className="absolute top-0 right-0 -mt-4 -mr-4 w-24 h-24 bg-gradient-to-br from-primary/10 to-accent/10 rounded-full blur-xl opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                      
                      <div className="w-16 h-16 rounded-full bg-white shadow-sm flex items-center justify-center mb-4 text-primary group-hover:text-white group-hover:bg-gradient-to-br group-hover:from-primary group-hover:to-accent transition-all duration-300 relative z-10">
                        <Icon className="w-8 h-8" strokeWidth={1.5} />
                      </div>
                      
                      <h3 className="font-semibold text-lg text-foreground mb-1 group-hover:text-primary transition-colors relative z-10">
                        {category.name}
                      </h3>
                      
                      <p className="text-sm text-muted-foreground mb-4 relative z-10 line-clamp-2">
                        {category.description}
                      </p>
                      
                      <div className="mt-auto flex items-center text-xs font-medium text-primary/80 group-hover:text-primary relative z-10">
                        <span>{category.productCount} Products</span>
                        <ChevronRight className="w-3 h-3 ml-1 opacity-0 -translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-300" />
                      </div>
                    </div>
                  </Link>
                </motion.div>
              );
            })}
          </motion.div>
        )}
      </div>
    </section>
  );
}
