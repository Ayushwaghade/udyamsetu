import React from "react";
import { Search, Smartphone, ShoppingCart, Truck, Globe } from "lucide-react";
import { motion } from "framer-motion";
import { Badge } from "@/components/ui/badge";

export default function QrShoppingSection() {
  const steps = [
    {
      icon: Search,
      title: "Scan QR Code",
      description: "Find our QR codes at bus stops, public markets, and partner stores."
    },
    {
      icon: Smartphone,
      title: "View Product Details",
      description: "Instantly see the artisan's story and product specifications."
    },
    {
      icon: ShoppingCart,
      title: "Add to Cart",
      description: "Purchase with one click using seamless UPI payments."
    },
    {
      icon: Truck,
      title: "Order Delivered",
      description: "Get it delivered Pan India directly from the village."
    }
  ];

  return (
    <section className="py-24 relative overflow-hidden bg-[#0f0c29]">
      {/* Dynamic Background */}
      <div className="absolute inset-0 bg-gradient-to-br from-[#0f0c29] via-[#302b63] to-[#24243e] z-0" />
      <div className="absolute inset-0 opacity-20 bg-[url('https://www.transparenttextures.com/patterns/stardust.png')] mix-blend-overlay z-0" />
      
      {/* Decorative blobs */}
      <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-primary/20 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-[400px] h-[400px] bg-accent/20 rounded-full blur-[100px] pointer-events-none" />

      <div className="container mx-auto px-4 md:px-6 relative z-10">
        <div className="flex flex-col lg:flex-row items-center gap-12 lg:gap-20">
          
          {/* Left side: Illustration */}
          <motion.div 
            className="w-full lg:w-1/2 flex justify-center"
            initial={{ opacity: 0, x: -50 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
          >
            <div className="relative w-full max-w-md aspect-[4/5] bg-white/5 backdrop-blur-xl border border-white/10 rounded-[40px] shadow-2xl p-8 flex flex-col items-center justify-center overflow-hidden group">
              {/* Animated scanning line */}
              <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-accent to-transparent opacity-70 shadow-[0_0_15px_rgba(249,115,22,0.8)] animate-[scan_3s_ease-in-out_infinite]" />
              
              <div className="relative z-10 bg-white p-6 rounded-3xl shadow-xl transform transition-transform duration-500 group-hover:scale-105">
                {/* QR Code SVG */}
                <svg width="160" height="160" viewBox="0 0 200 200" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <rect x="20" y="20" width="60" height="60" rx="8" stroke="#e11d48" strokeWidth="8"/>
                  <rect x="35" y="35" width="30" height="30" rx="4" fill="#e11d48"/>
                  <rect x="120" y="20" width="60" height="60" rx="8" stroke="#e11d48" strokeWidth="8"/>
                  <rect x="135" y="35" width="30" height="30" rx="4" fill="#e11d48"/>
                  <rect x="20" y="120" width="60" height="60" rx="8" stroke="#e11d48" strokeWidth="8"/>
                  <rect x="35" y="135" width="30" height="30" rx="4" fill="#e11d48"/>
                  <rect x="120" y="120" width="20" height="20" rx="4" fill="#e11d48"/>
                  <rect x="160" y="120" width="20" height="20" rx="4" fill="#f97316"/>
                  <rect x="120" y="160" width="20" height="20" rx="4" fill="#f97316"/>
                  <rect x="160" y="160" width="20" height="20" rx="4" fill="#e11d48"/>
                  <rect x="140" y="140" width="20" height="20" rx="4" fill="#111"/>
                </svg>
              </div>
              
              <div className="mt-8 text-center relative z-10">
                <h4 className="text-xl font-bold text-white mb-2">Scan & Shop</h4>
                <p className="text-gray-300 text-sm">Point your camera to discover the story behind the craft.</p>
              </div>
            </div>
          </motion.div>

          {/* Right side: Content */}
          <motion.div 
            className="w-full lg:w-1/2"
            initial={{ opacity: 0, x: 50 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
          >
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/10 border border-white/20 text-xs font-medium text-white mb-6 backdrop-blur-md">
              <Globe className="w-4 h-4 text-accent" />
              International Ordering Available
            </div>
            
            <h2 className="text-3xl md:text-5xl font-bold text-white mb-4 leading-tight">
              Scan & Shop <br/>
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-accent">Anywhere</span>
            </h2>
            
            <p className="text-lg text-gray-300 mb-8 border-l-4 border-accent pl-4 py-1">
              Inspired by South Korea's virtual stores, we're bringing village products to your daily commute.
            </p>

            <div className="space-y-6">
              {steps.map((step, idx) => {
                const Icon = step.icon;
                return (
                  <motion.div 
                    key={idx}
                    className="flex items-start gap-4 group"
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.4, delay: 0.2 + (idx * 0.1) }}
                  >
                    <div className="w-12 h-12 rounded-xl bg-white/10 border border-white/10 flex items-center justify-center shrink-0 group-hover:bg-primary group-hover:border-primary transition-colors duration-300">
                      <Icon className="w-6 h-6 text-white" />
                    </div>
                    <div>
                      <h4 className="text-lg font-semibold text-white mb-1 group-hover:text-primary-foreground transition-colors">{step.title}</h4>
                      <p className="text-gray-400 leading-relaxed text-sm md:text-base">{step.description}</p>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </motion.div>
          
        </div>
      </div>
      
      <style dangerouslySetInnerHTML={{__html: `
        @keyframes scan {
          0% { top: 10%; opacity: 0; }
          10% { opacity: 1; }
          90% { opacity: 1; }
          100% { top: 90%; opacity: 0; }
        }
      `}} />
    </section>
  );
}
