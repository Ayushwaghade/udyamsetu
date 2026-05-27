import React from "react";
import { Quote } from "lucide-react";
import { motion } from "framer-motion";

const testimonials = [
  {
    id: 1,
    name: "Saraswati Devi",
    village: "Kolhapur, Maharashtra",
    quote: "UdyamSetu changed my life. Before, I had to travel 50km to sell my Madhubani paintings. Now, I receive orders from all over India directly on my phone. My monthly income has tripled.",
    image: "https://picsum.photos/seed/artisan1/150/150",
    role: "Master Artisan"
  },
  {
    id: 2,
    name: "Laxmi Women's Group",
    village: "Kolhapur, Maharashtra",
    quote: "As a group of 15 women making organic spices, we struggled with middlemen taking most of our profits. This platform gave us our identity back. We now set our own prices and sell directly.",
    image: "https://picsum.photos/seed/artisan2/150/150",
    role: "SHG Leader"
  },
  {
    id: 3,
    name: "Meena Patel",
    village: "Kolhapur, Maharashtra",
    quote: "The QR code feature is magic! Tourists visiting our village scan the code and buy our Kutch embroidery. They even reorder online when they go back to their cities. I can now send my daughter to college.",
    image: "https://picsum.photos/seed/artisan3/150/150",
    role: "Textile Weaver"
  }
];

export default function TestimonialsSection() {
  return (
    <section className="py-24 bg-rose-50/50 relative overflow-hidden">
      {/* Decorative patterns */}
      <div className="absolute inset-0 opacity-[0.03] bg-[url('data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSI0MCIgaGVpZ2h0PSI0MCI+CjxwYXRoIGQ9Ik0yMCAwbDIwIDIwbC0yMCAyMEwwIDIwbDIwLTIweiIgZmlsbD0iI2UxMWQ0OCIvPgo8L3N2Zz4=')] pattern-grid-lg" />
      
      <div className="container mx-auto px-4 md:px-6 relative z-10">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <span className="text-primary font-semibold tracking-wider uppercase text-sm mb-2 block">
            Real Impact
          </span>
          <h2 className="text-3xl md:text-5xl font-bold text-foreground mb-6">
            Stories of Empowerment
          </h2>
          <p className="text-lg text-muted-foreground">
            When you buy from UdyamSetu, you're not just purchasing a product. You're supporting a dream, a family, and a community.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {testimonials.map((testimonial, idx) => (
            <motion.div
              key={testimonial.id}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: idx * 0.2 }}
              className="bg-white rounded-3xl p-8 shadow-sm border border-rose-100 relative"
            >
              <Quote className="absolute top-8 right-8 w-12 h-12 text-primary/10 rotate-180" />
              
              <div className="mb-6 relative z-10">
                <div className="flex gap-1 mb-4">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <svg key={star} className="w-5 h-5 text-yellow-400 fill-current" viewBox="0 0 20 20">
                      <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                    </svg>
                  ))}
                </div>
                <p className="text-gray-700 italic text-lg leading-relaxed">
                  "{testimonial.quote}"
                </p>
              </div>
              
              <div className="flex items-center gap-4 mt-auto pt-6 border-t border-gray-100">
                <img 
                  src={testimonial.image} 
                  alt={testimonial.name} 
                  className="w-14 h-14 rounded-full object-cover border-2 border-primary/20"
                />
                <div>
                  <h4 className="font-bold text-foreground">{testimonial.name}</h4>
                  <p className="text-sm text-muted-foreground">{testimonial.role} • {testimonial.village}</p>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
