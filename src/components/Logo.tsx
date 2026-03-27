import React from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { cn } from "../utils/cn";
import { Scale } from "lucide-react";

interface LogoProps {
  className?: string;
  showText?: boolean;
}

export const Logo = ({ className, showText = true }: LogoProps) => {
  return (
    <Link
      to="/"
      className={cn(
        "font-normal flex space-x-2 items-center text-sm text-white py-1 relative z-20 group",
        className
      )}
    >
      <Scale className="w-8 h-8 text-[#d4af37] group-hover:scale-110 transition-transform flex-shrink-0" />
      {showText && (
        <motion.span
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="font-bold text-xl tracking-tight font-serif text-white"
        >
          MarocLegal
        </motion.span>
      )}
    </Link>
  );
};

export const LogoIcon = ({ className }: { className?: string }) => {
  return <Logo className={className} showText={false} />;
};
