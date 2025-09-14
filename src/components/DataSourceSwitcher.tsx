'use client';

import { useState, useEffect } from 'react';
import { ChevronDownIcon, DatabaseIcon } from 'lucide-react';
import { dataSourceService, DataSource, DataSourceInfo } from '@/services/dataSourceService';

interface DataSourceSwitcherProps {
  onSourceChange?: (source: DataSource) => void;
}

export default function DataSourceSwitcher({ onSourceChange }: DataSourceSwitcherProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [dataSources, setDataSources] = useState<DataSourceInfo[]>([]);
  const [currentSource, setCurrentSource] = useState<DataSource>('yahoo');

  useEffect(() => {
    setDataSources(dataSourceService.getDataSources());
    setCurrentSource(dataSourceService.getCurrentDataSource());
  }, []);

  const handleSourceChange = (source: DataSource) => {
    dataSourceService.setDataSource(source);
    setCurrentSource(source);
    setDataSources(dataSourceService.getDataSources());
    setIsOpen(false);
    onSourceChange?.(source);
  };

  const currentSourceInfo = dataSources.find(source => source.isActive);

  return (
    <div className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center space-x-2 px-4 py-2 bg-gray-700 hover:bg-gray-600 rounded-lg transition-colors text-white text-sm font-medium"
      >
        <DatabaseIcon className="w-4 h-4" />
        <span>{currentSourceInfo?.name || 'Data Source'}</span>
        <ChevronDownIcon className={`w-4 h-4 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
      </button>

      {isOpen && (
        <>
          <div 
            className="fixed inset-0 z-10"
            onClick={() => setIsOpen(false)}
          />
          <div className="absolute right-0 mt-2 w-80 bg-gray-800 rounded-lg shadow-lg border border-gray-700 z-20">
            <div className="p-3 border-b border-gray-700">
              <h3 className="text-sm font-semibold text-white">Select Data Source</h3>
              <p className="text-xs text-gray-400">Choose your preferred stock data provider</p>
            </div>
            <div className="max-h-64 overflow-y-auto">
              {dataSources.map((source) => (
                <button
                  key={source.id}
                  onClick={() => handleSourceChange(source.id)}
                  className={`w-full px-4 py-3 text-left hover:bg-gray-700 transition-colors border-b border-gray-700 last:border-b-0 ${
                    source.isActive ? 'bg-gray-700' : ''
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <div className="flex items-center space-x-2">
                        <span className="text-sm font-medium text-white">{source.name}</span>
                        {source.isActive && (
                          <span className="px-2 py-1 bg-green-600 text-white text-xs rounded-full">
                            Active
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-gray-400 mt-1">{source.description}</p>
                      <div className="flex items-center space-x-2 mt-2">
                        <span className="text-xs bg-blue-600 text-white px-2 py-1 rounded">
                          {source.rateLimit}
                        </span>
                        <div className="flex flex-wrap gap-1">
                          {source.features.slice(0, 2).map((feature, index) => (
                            <span key={index} className="text-xs bg-gray-600 text-gray-300 px-2 py-1 rounded">
                              {feature}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                </button>
              ))}
            </div>
            <div className="p-3 border-t border-gray-700">
              <p className="text-xs text-gray-500">
                Data sources have different rate limits and features. Switch between them based on your needs.
              </p>
            </div>
          </div>
        </>
      )}
    </div>
  );
}