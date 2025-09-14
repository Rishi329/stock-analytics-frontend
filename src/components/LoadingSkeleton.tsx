'use client';

export default function LoadingSkeleton() {
  return (
    <div className="bg-gray-900 p-6 rounded-xl shadow-xl border border-gray-700">
      <div className="animate-pulse">
        <div className="h-4 bg-gray-700 rounded w-1/4 mx-auto mb-6"></div>
        <div className="space-y-3">
          <div className="h-3 bg-gray-700 rounded w-1/6"></div>
          <div className="h-64 bg-gray-800 rounded"></div>
          <div className="flex space-x-4">
            <div className="h-3 bg-gray-700 rounded w-16"></div>
            <div className="h-3 bg-gray-700 rounded w-16"></div>
            <div className="h-3 bg-gray-700 rounded w-16"></div>
          </div>
        </div>
      </div>
    </div>
  );
}