import React from 'react';

interface CategoryBarProps {
  categories: string[];
  selectedCategory: string;
  setSelectedCategory: (val: string) => void;
}

export const CategoryBar: React.FC<CategoryBarProps> = ({
  categories,
  selectedCategory,
  setSelectedCategory
}) => {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <span className="text-xs text-slate-500 font-bold uppercase tracking-wider mr-2">Filters:</span>
      {categories.map((category) => (
        <button
          key={category}
          onClick={() => setSelectedCategory(category)}
          className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition-all cursor-pointer ${
            selectedCategory === category
              ? 'bg-indigo-600 border-indigo-600 text-white'
              : 'bg-slate-800/40 border-white/[0.06] text-slate-400 hover:border-slate-700 hover:text-slate-200'
          }`}
        >
          {category}
        </button>
      ))}
    </div>
  );
};
