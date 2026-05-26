import React from "react";
import Navbar from "@/components/Navbar";
import HeroSlider from "@/components/HeroSlider";
import StatsStrip from "@/components/StatsStrip";
import CategorySection from "@/components/CategorySection";
import QrShoppingSection from "@/components/QrShoppingSection";
import ShgSection from "@/components/ShgSection";
import TestimonialsSection from "@/components/TestimonialsSection";
import Footer from "@/components/Footer";

export default function Home() {
  return (
    <div className="flex flex-col min-h-screen">
      <Navbar />
      <main className="flex-grow">
        <HeroSlider />
        <StatsStrip />
        <CategorySection />
        <QrShoppingSection />
        <ShgSection />
        <TestimonialsSection />
      </main>
      <Footer />
    </div>
  );
}
