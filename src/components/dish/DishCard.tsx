import { Link } from 'react-router-dom';
import { Star, ArrowRight } from 'lucide-react';
import type { Dish } from '../../types';

export function DishCard({ dish }: { dish: Dish }) {
  return (
    <article className="group bg-[#111111] border border-[#2A2A2A] rounded-2xl overflow-hidden hover:border-[#C9A050]/40 transition-all duration-300 flex flex-col h-full">
      {/* Image */}
      <div className="relative h-52 sm:h-56 overflow-hidden bg-[#1A1A1A] flex-shrink-0">
        {dish.image_url ? (
          <img
            src={dish.image_url}
            alt={dish.name}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            loading="lazy"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <span className="text-5xl opacity-20">🍽</span>
          </div>
        )}

        {/* Bottom gradient */}
        <div className="absolute inset-0 bg-gradient-to-t from-[#111111]/60 via-transparent to-transparent pointer-events-none" />

        {dish.is_featured && (
          <div className="absolute top-3 left-3 flex items-center gap-1 bg-[#C9A050] text-[#0A0A0A] text-[11px] font-semibold px-2.5 py-1 rounded-full">
            <Star className="w-3 h-3" fill="currentColor" />
            Featured
          </div>
        )}

        {!dish.is_available && (
          <div className="absolute inset-0 bg-black/60 flex items-center justify-center">
            <span className="text-[#9A9A9A] text-sm font-medium border border-[#3A3A3A] px-4 py-1.5 rounded-full">
              Unavailable
            </span>
          </div>
        )}

        {/* Price badge */}
        <div className="absolute bottom-3 right-3 bg-[#0A0A0A]/90 backdrop-blur-sm border border-[#C9A050]/30 text-[#C9A050] font-semibold text-sm px-3 py-1 rounded-lg">
          ${dish.price.toFixed(2)}
        </div>
      </div>

      {/* Content */}
      <div className="p-5 sm:p-6 flex flex-col flex-1 gap-2.5">
        {dish.category && (
          <span className="text-[#C9A050] text-[11px] tracking-[0.15em] uppercase font-medium leading-none">
            {dish.category.name}
          </span>
        )}

        <h3 className="font-display text-[#F5F5F5] text-lg sm:text-xl leading-snug group-hover:text-[#C9A050] transition-colors">
          {dish.name}
        </h3>

        <p className="text-[#6B6B6B] text-sm leading-relaxed line-clamp-2 flex-1">
          {dish.description}
        </p>

        <Link
          to={`/menu/${dish.id}`}
          className="inline-flex items-center gap-2 text-sm font-medium text-[#C9A050] hover:gap-3 transition-all duration-200 pt-1 mt-auto"
        >
          View Details
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    </article>
  );
}
