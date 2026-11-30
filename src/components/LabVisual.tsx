import React, { useState } from 'react';
import type { LabVisualType } from '../types/portfolio';
import { SafeImage } from './SafeImage';

interface LabVisualProps {
  visualType: LabVisualType;
  imageUrl?: string;
  title: string;
  interactive?: boolean;
  className?: string;
}

export const LabVisual: React.FC<LabVisualProps> = ({
  visualType,
  imageUrl,
  title,
  interactive = false,
  className = '',
}) => {
  const [pointer, setPointer] = useState({ x: 0, y: 0 });
  const [rotation, setRotation] = useState({ x: -18, y: 32 });

  if (visualType === 'image' && imageUrl) {
    return (
      <SafeImage
        src={imageUrl}
        alt={title}
        containerClassName={`w-full h-full ${className}`}
        fallbackTitle={title}
      />
    );
  }

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!interactive) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    setPointer({ x: nx * 28, y: ny * 28 });
    setRotation({ x: -18 + ny * 50, y: 32 + nx * 60 });
  };

  const resetPointer = () => {
    setPointer({ x: 0, y: 0 });
    setRotation({ x: -18, y: 32 });
  };

  return (
    <div
      onMouseMove={handleMouseMove}
      onMouseLeave={resetPointer}
      className={`relative w-full h-full bg-[#11110F] overflow-hidden flex items-center justify-center select-none ${className}`}
    >
      {/* Subtle ambient copper gradient */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'radial-gradient(circle at 65% 35%, rgba(184, 92, 56, 0.22), transparent 62%)',
        }}
      />

      {visualType === 'magnetic' && (
        <svg viewBox="0 0 320 200" className="w-full h-full p-4" aria-hidden="true">
          <g
            style={{
              transform: `translate3d(${pointer.x * 0.45}px, ${pointer.y * 0.45}px, 0)`,
              transition: 'transform 160ms cubic-bezier(0.16, 1, 0.3, 1)',
            }}
          >
            <circle cx="160" cy="100" r="78" fill="none" stroke="rgba(244,241,234,0.14)" strokeWidth="1" />
            <circle cx="160" cy="100" r="54" fill="none" stroke="rgba(184,92,56,0.45)" strokeWidth="1.2" />
          </g>
          <g
            style={{
              transform: `translate3d(${pointer.x}px, ${pointer.y}px, 0)`,
              transition: 'transform 120ms cubic-bezier(0.16, 1, 0.3, 1)',
            }}
          >
            <circle cx="160" cy="100" r="24" fill="#181815" stroke="#B85C38" strokeWidth="1.5" />
            <circle cx="160" cy="100" r="4" fill="#B85C38" />
          </g>
        </svg>
      )}

      {visualType === 'ai-wave' && (
        <svg viewBox="0 0 320 200" className="w-full h-full" aria-hidden="true">
          {[0, 1, 2, 3, 4].map((idx) => {
            const offset = (idx - 2) * 10 + pointer.y * 0.4;
            return (
              <path
                key={idx}
                d={`M 0 ${100 + offset} Q 80 ${55 + offset + pointer.x * 0.5} 160 ${100 + offset} T 320 ${100 + offset}`}
                fill="none"
                stroke={idx === 2 ? '#B85C38' : 'rgba(244,241,234,0.18)'}
                strokeWidth={idx === 2 ? '1.8' : '1'}
              />
            );
          })}
          <circle cx="160" cy={100 + pointer.y * 0.4} r="4.5" fill="#F4F1EA" />
        </svg>
      )}

      {visualType === 'cube-3d' && (
        <div
          className="w-28 h-28 flex items-center justify-center"
          style={{ perspective: '420px' }}
          aria-hidden="true"
        >
          <div
            className="w-20 h-20 relative"
            style={{
              transformStyle: 'preserve-3d',
              transform: `rotateX(${rotation.x}deg) rotateY(${rotation.y}deg)`,
              transition: 'transform 160ms cubic-bezier(0.16, 1, 0.3, 1)',
            }}
          >
            {[
              'translateZ(40px)',
              'rotateY(180deg) translateZ(40px)',
              'rotateY(90deg) translateZ(40px)',
              'rotateY(-90deg) translateZ(40px)',
              'rotateX(90deg) translateZ(40px)',
              'rotateX(-90deg) translateZ(40px)',
            ].map((transform, i) => (
              <div
                key={i}
                className="absolute inset-0 border border-[#B85C38]/60 bg-[#F4F1EA]/[0.03]"
                style={{ transform }}
              />
            ))}
          </div>
        </div>
      )}

      {visualType === 'auth-shield' && (
        <svg viewBox="0 0 320 200" className="w-full h-full p-5" aria-hidden="true">
          <rect
            x="70"
            y="45"
            width="180"
            height="110"
            rx="12"
            fill="#181815"
            stroke="rgba(244,241,234,0.16)"
            strokeWidth="1"
          />
          <line x1="92" y1="76" x2="228" y2="76" stroke="rgba(244,241,234,0.12)" strokeWidth="1" />
          <rect x="92" y="92" width="84" height="10" rx="5" fill="rgba(244,241,234,0.22)" />
          <rect x="92" y="112" width="128" height="10" rx="5" fill="rgba(184,92,56,0.55)" />
          <circle cx="212" cy="60" r="6" fill="#B85C38" />
        </svg>
      )}
    </div>
  );
};
