import React from "react";

interface CardProps {
  children: React.ReactNode;
  className?: string;
}

export function Card({ children, className = "" }: CardProps) {
  return (
    <div
      className={`border border-white/10 bg-white/[0.02] p-6 backdrop-blur-sm ${className}`}
    >
      {children}
    </div>
  );
}
