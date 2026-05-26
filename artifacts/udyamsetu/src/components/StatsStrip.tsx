import React, { useEffect, useState } from "react";
import { useGetMarketplaceSummary } from "@workspace/api-client-react";
import { Users, Store, MapPin, PackageOpen } from "lucide-react";
import { motion, useInView } from "framer-motion";

const Counter = ({ value, label, sublabel, icon: Icon }: { value: number, label: string, sublabel?: string, icon: React.ElementType }) => {
  const [count, setCount] = useState(0);
  const ref = React.useRef(null);
  const isInView = useInView(ref, { once: true, margin: "-50px" });

  useEffect(() => {
    if (!isInView) return;
    let start = 0;
    const end = value;
    const duration = 2000;
    const incrementTime = 20;
    const step = Math.ceil(end / (duration / incrementTime));

    const timer = setInterval(() => {
      start += step;
      if (start > end) {
        setCount(end);
        clearInterval(timer);
      } else {
        setCount(start);
      }
    }, incrementTime);

    return () => clearInterval(timer);
  }, [value, isInView]);

  return (
    <div ref={ref} className="flex flex-col items-center justify-center p-6 text-center">
      <div className="w-16 h-16 rounded-full bg-white/20 flex items-center justify-center mb-4 backdrop-blur-sm shadow-inner">
        <Icon className="w-8 h-8 text-white drop-shadow-md" />
      </div>
      <h3 className="text-4xl md:text-5xl font-bold text-white mb-1 tracking-tight drop-shadow-sm font-sans">
        {count.toLocaleString()}
        {value >= 100 ? "+" : ""}
      </h3>
      <p className="text-sm md:text-base font-medium text-white uppercase tracking-wider">{label}</p>
      {sublabel && (
        <p className="text-xs text-white/70 mt-1 italic">{sublabel}</p>
      )}
    </div>
  );
};

export default function StatsStrip() {
  const { data: summary } = useGetMarketplaceSummary();

  const totalShgGroups = summary?.totalShgGroups ?? 0;
  const womenEmpowered = totalShgGroups > 0 ? totalShgGroups * 12 : 180;

  const stats = [
    {
      value: summary?.totalProducts ?? 250,
      label: "Authentic Products",
      icon: PackageOpen
    },
    {
      value: totalShgGroups > 0 ? totalShgGroups : 15,
      label: "SHG Groups",
      sublabel: "Registered self-help groups",
      icon: Store
    },
    {
      value: womenEmpowered,
      label: "Women Empowered",
      sublabel: `~12 members per SHG group`,
      icon: Users
    },
    {
      value: 11,
      label: "Talukas Covered",
      sublabel: "Across Solapur district",
      icon: MapPin
    }
  ];

  return (
    <div className="relative py-12 md:py-16 overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-r from-[#e11d48] via-[#f43f5e] to-[#f97316] z-0" />
      <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-10 mix-blend-overlay z-0" />

      <div className="container mx-auto px-4 md:px-6 relative z-10">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8 md:gap-4 divide-x divide-white/20">
          {stats.map((stat, idx) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: idx * 0.1 }}
            >
              <Counter value={stat.value} label={stat.label} sublabel={stat.sublabel} icon={stat.icon} />
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
}
