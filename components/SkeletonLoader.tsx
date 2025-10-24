import React from 'react';

interface SkeletonLoaderProps {
  type?: 'card' | 'text' | 'circle' | 'rect';
  count?: number;
}

const SkeletonLoader: React.FC<SkeletonLoaderProps> = ({ type = 'card', count = 1 }) => {
  const renderSkeleton = () => {
    switch (type) {
      case 'card':
        return (
          <div className="bg-white dark:bg-slate-800 rounded-lg shadow-md p-4 animate-pulse">
            <div className="flex items-start gap-4">
              <div className="w-20 h-20 bg-slate-300 dark:bg-slate-700 rounded-lg"></div>
              <div className="flex-1 space-y-3">
                <div className="h-4 bg-slate-300 dark:bg-slate-700 rounded w-3/4"></div>
                <div className="h-3 bg-slate-300 dark:bg-slate-700 rounded w-1/2"></div>
                <div className="h-3 bg-slate-300 dark:bg-slate-700 rounded w-full"></div>
              </div>
            </div>
          </div>
        );
      case 'text':
        return <div className="h-4 bg-slate-300 dark:bg-slate-700 rounded animate-pulse"></div>;
      case 'circle':
        return <div className="w-12 h-12 bg-slate-300 dark:bg-slate-700 rounded-full animate-pulse"></div>;
      case 'rect':
        return <div className="w-full h-32 bg-slate-300 dark:bg-slate-700 rounded animate-pulse"></div>;
      default:
        return null;
    }
  };

  return (
    <>
      {Array.from({ length: count }).map((_, index) => (
        <div key={index}>{renderSkeleton()}</div>
      ))}
    </>
  );
};

export default SkeletonLoader;