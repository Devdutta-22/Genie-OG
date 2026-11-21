import React from 'react';
import { Coffee, Printer, Package, BookOpen, Zap } from 'lucide-react';

export function TaskIcon({ type, className = 'w-5 h-5 text-blue-600 stroke-[1.8]' }) {
  switch (type) {
    case 'coffee':
      return <Coffee className={className} />;
    case 'print':
      return <Printer className={className} />;
    case 'parcel':
      return <Package className={className} />;
    case 'notes':
      return <BookOpen className={className} />;
    default:
      return <Zap className={className} />;
  }
}