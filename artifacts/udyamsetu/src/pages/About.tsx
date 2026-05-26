import React from "react";
import { Link } from "wouter";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Heart, Globe, ShieldCheck, Target, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function About() {
  return (
    <div className="flex flex-col min-h-screen bg-white">
      <Navbar />
      
      {/* Hero Section */}
      <section className="relative py-24 lg:py-32 overflow-hidden bg-primary/5">
        <div className="absolute top-0 right-0 w-1/2 h-full bg-primary/10 rounded-l-[100px] -z-10" />
        <div className="container mx-auto px-4 md:px-6 relative z-10">
          <div className="flex flex-col lg:flex-row items-center gap-12 lg:gap-20">
            <div className="w-full lg:w-1/2">
              <span className="inline-block py-1 px-3 rounded-full bg-primary/10 text-primary text-sm font-semibold tracking-wider uppercase mb-6">
                Our Mission
              </span>
              <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-foreground mb-6 leading-tight">
                Bridging the Gap Between <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-accent">Villages & the World</span>
              </h1>
              <p className="text-lg text-muted-foreground mb-8 leading-relaxed">
                UdyamSetu is a digital marketplace dedicated to empowering rural Indian women. By connecting Self Help Groups (SHGs) directly with buyers, we eliminate middlemen and ensure artisans receive fair compensation for their craft.
              </p>
              <div className="flex flex-wrap gap-4">
                <Link href="/products">
                  <Button size="lg" className="rounded-full px-8 h-12 shadow-md">
                    Support an Artisan
                  </Button>
                </Link>
              </div>
            </div>
            <div className="w-full lg:w-1/2">
              <div className="relative">
                <img 
                  src="https://picsum.photos/seed/about1/800/600" 
                  alt="Rural artisans working" 
                  className="rounded-[2rem] shadow-2xl object-cover aspect-video"
                />
                {/* Decorative floating card */}
                <div className="absolute -bottom-6 -left-6 bg-white p-6 rounded-2xl shadow-xl max-w-[200px] animate-bounce" style={{ animationDuration: '4s' }}>
                  <div className="flex items-center gap-3 mb-2">
                    <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center text-green-600">
                      <Target className="w-5 h-5" />
                    </div>
                    <div className="font-bold text-2xl text-foreground">15k+</div>
                  </div>
                  <p className="text-sm font-medium text-muted-foreground">Women Empowered</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Core Values */}
      <section className="py-24 bg-white">
        <div className="container mx-auto px-4 md:px-6">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">Why UdyamSetu Exists</h2>
            <p className="text-lg text-muted-foreground">
              We built this platform to solve real problems faced by rural artisans, combining traditional crafts with modern technology.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              {
                icon: Heart,
                title: "Financial Independence",
                desc: "By removing middlemen, artisans keep 100% of their profits, enabling them to support their families and educate their children."
              },
              {
                icon: ShieldCheck,
                title: "Preserving Heritage",
                desc: "We provide a sustainable market for traditional crafts, ensuring ancient techniques aren't lost to mass manufacturing."
              },
              {
                icon: Globe,
                title: "Digital Inclusion",
                desc: "We train rural women to use digital tools, manage online orders, and participate in India's growing digital economy."
              }
            ].map((value, idx) => {
              const Icon = value.icon;
              return (
                <div key={idx} className="bg-gray-50 p-8 rounded-3xl border border-gray-100 hover:shadow-lg transition-shadow">
                  <div className="w-14 h-14 bg-white rounded-2xl flex items-center justify-center text-primary shadow-sm mb-6">
                    <Icon className="w-7 h-7" />
                  </div>
                  <h3 className="text-xl font-bold text-foreground mb-3">{value.title}</h3>
                  <p className="text-muted-foreground leading-relaxed">{value.desc}</p>
                </div>
              )
            })}
          </div>
        </div>
      </section>

      {/* Origin Story / Government Initiative */}
      <section className="py-24 bg-[#0f0c29] text-white">
        <div className="container mx-auto px-4 md:px-6">
          <div className="flex flex-col lg:flex-row items-center gap-12 lg:gap-20">
            <div className="w-full lg:w-1/2 order-2 lg:order-1">
              <div className="grid grid-cols-2 gap-4">
                <img src="https://picsum.photos/seed/about2/400/500" alt="Crafting" className="rounded-2xl w-full h-[300px] object-cover" />
                <img src="https://picsum.photos/seed/about3/400/500" alt="Meeting" className="rounded-2xl w-full h-[300px] object-cover mt-8" />
              </div>
            </div>
            <div className="w-full lg:w-1/2 order-1 lg:order-2">
              <h2 className="text-3xl md:text-4xl font-bold mb-6">A Digital India Initiative</h2>
              <div className="space-y-6 text-gray-300 text-lg leading-relaxed">
                <p>
                  UdyamSetu (meaning "Enterprise Bridge") was born from a simple observation: India's villages produce incredible, high-quality goods, but lack access to urban markets.
                </p>
                <p>
                  While urban consumers search for organic foods and authentic handicrafts, village artisans are forced to sell these same goods to wholesalers at a fraction of their market value.
                </p>
                <p>
                  We built UdyamSetu to bridge this gap. By organizing women into Self Help Groups (SHGs) and providing them with a digital storefront, logistics support, and digital payment integration, we've created a sustainable ecosystem for rural enterprise.
                </p>
              </div>
              <div className="mt-10">
                <Link href="/shg">
                  <Button variant="outline" className="rounded-full px-8 h-12 text-white border-white/20 hover:bg-white hover:text-black">
                    Meet Our SHG Partners
                    <ArrowRight className="ml-2 w-4 h-4" />
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
