import React from 'react';

export const BrandMark: React.FC<{ className?: string }> = ({ className = '' }) => (
  <span className={`inline-flex items-baseline font-editorial font-bold tracking-tight select-none ${className}`}>
    <span>A</span>
    <span className="text-[#B85C38]">.</span>
  </span>
);
