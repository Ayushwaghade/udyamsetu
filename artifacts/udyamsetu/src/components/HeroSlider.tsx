import React from "react";
import useEmblaCarousel from "embla-carousel-react";
import Autoplay from "embla-carousel-autoplay";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { ChevronLeft, ChevronRight } from "lucide-react";

const slides = [
  {
    id: 1,
    image: "/hero1.jpg",
    badge: "Digital India",
    title: "Empowering Rural Women Through Digital Commerce",
    subtitle: "Discover authentic, handmade products directly from SHG women artisans of Solapur.",
    cta: "Shop Collections",
    link: "/products",
    align: "left"
  },
  {
    id: 2,
    image: "/hero2.jpg",
    badge: "Self Help Groups",
    title: "Women Working Together, Building Futures",
    subtitle: "Every purchase supports a family and preserves traditional craftsmanship from village SHGs.",
    priceTag: "from ₹299",
    cta: "View SHG Groups",
    link: "/shg",
    align: "left"
  },
  {
    id: 3,
    image: "/hero3.jpg",
    badge: "Handmade with Love",
    title: "Authentic Crafts Straight From Skilled Hands",
    subtitle: "Traditional weaving, pottery, embroidery — made by women artisans preserving India's heritage.",
    cta: "Explore Products",
    link: "/products",
    align: "right"
  },
  {
    id: 4,
    image: "/hero4.jpg",
    badge: "QR Shopping",
    title: "Scan & Shop — Bringing Villages to Your Phone",
    subtitle: "Find UdyamSetu QR codes at public spaces in Solapur. Scan, browse, buy — in seconds.",
    cta: "Learn More",
    link: "/about",
    align: "center"
  }
];

export default function HeroSlider() {
  const [emblaRef, emblaApi] = useEmblaCarousel(
    { loop: true, duration: 40 },
    [Autoplay({ delay: 5000, stopOnInteraction: true })]
  );

  const scrollPrev = () => emblaApi && emblaApi.scrollPrev();
  const scrollNext = () => emblaApi && emblaApi.scrollNext();

  return (
    <div className="relative w-full h-[80vh] md:h-[600px] lg:h-[700px] overflow-hidden bg-gray-900 group">
      <div className="h-full" ref={emblaRef}>
        <div className="flex h-full">
          {slides.map((slide) => (
            <div key={slide.id} className="relative flex-[0_0_100%] h-full">
              <div className="absolute inset-0">
                <img
                  src={slide.image}
                  alt={slide.title}
                  className="w-full h-full object-cover"
                  loading={slide.id === 1 ? "eager" : "lazy"}
                />
                <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/55 to-black/20" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
              </div>

              <div className="absolute inset-0 flex items-center pt-16">
                <div className="container mx-auto px-4 md:px-6">
                  <div className={`max-w-3xl ${
                    slide.align === 'center' ? 'mx-auto text-center' :
                    slide.align === 'right' ? 'ml-auto text-right' : 'text-left'
                  }`}>
                    <span className="inline-block py-1 px-3 rounded-full bg-primary/20 border border-primary/50 text-white text-xs md:text-sm font-semibold tracking-wider uppercase mb-4 md:mb-6 backdrop-blur-sm">
                      {slide.badge}
                    </span>

                    <h1 className="text-3xl md:text-5xl lg:text-7xl font-bold text-white mb-4 md:mb-6 leading-[1.1]">
                      {slide.title}
                    </h1>

                    <p className="text-lg md:text-xl text-gray-200 mb-8 md:mb-10 font-light max-w-2xl">
                      {slide.subtitle}
                    </p>

                    <div className={`flex items-center gap-4 ${
                      slide.align === 'center' ? 'justify-center' :
                      slide.align === 'right' ? 'justify-end' : 'justify-start'
                    }`}>
                      <Link href={slide.link}>
                        <Button size="lg" className="h-12 md:h-14 px-8 text-base md:text-lg rounded-full hover:scale-105 transition-all duration-300">
                          {slide.cta}
                        </Button>
                      </Link>

                      {slide.priceTag && (
                        <div className="flex flex-col items-start bg-white/10 backdrop-blur-md border border-white/20 rounded-full px-6 py-2">
                          <span className="text-xs text-gray-300 uppercase tracking-wider">Starting</span>
                          <span className="text-lg font-bold text-white">{slide.priceTag}</span>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="absolute inset-y-0 left-4 flex items-center opacity-0 group-hover:opacity-100 transition-opacity duration-300">
        <Button variant="outline" size="icon"
          className="w-12 h-12 rounded-full bg-black/20 border-white/20 text-white hover:bg-white hover:text-black backdrop-blur-sm"
          onClick={scrollPrev}>
          <ChevronLeft className="w-6 h-6" />
        </Button>
      </div>

      <div className="absolute inset-y-0 right-4 flex items-center opacity-0 group-hover:opacity-100 transition-opacity duration-300">
        <Button variant="outline" size="icon"
          className="w-12 h-12 rounded-full bg-black/20 border-white/20 text-white hover:bg-white hover:text-black backdrop-blur-sm"
          onClick={scrollNext}>
          <ChevronRight className="w-6 h-6" />
        </Button>
      </div>

      <div className="absolute bottom-0 left-0 w-full h-2 bg-gradient-to-r from-primary via-accent to-primary" />
    </div>
  );
}
