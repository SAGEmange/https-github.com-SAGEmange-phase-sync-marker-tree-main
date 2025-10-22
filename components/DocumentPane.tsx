
import React from 'react';

interface DocumentPaneProps {
  documentText: string;
  isIndexed: boolean;
  onUpdate: (text: string) => void;
  onIndex: () => void;
}

export const DocumentPane: React.FC<DocumentPaneProps> = ({ documentText, isIndexed, onUpdate, onIndex }) => {
  return (
    <div className="w-1/3 flex flex-col bg-gray-800/50 border-r border-gray-700">
      <div className="p-4 border-b border-gray-700 flex justify-between items-center">
        <h2 className="text-lg font-semibold">Document</h2>
        <button
          onClick={onIndex}
          disabled={isIndexed || !documentText}
          className={`px-3 py-1.5 text-sm font-semibold rounded-md transition-colors ${
            isIndexed
              ? 'bg-green-600 text-white cursor-not-allowed'
              : 'bg-indigo-600 hover:bg-indigo-500 text-white disabled:bg-gray-600'
          }`}
        >
          {isIndexed ? 'Indexed' : 'Index Document'}
        </button>
      </div>
      <div className="flex-1 p-4 overflow-y-auto">
        <textarea
          value={documentText}
          onChange={(e) => onUpdate(e.target.value)}
          className="w-full h-full bg-transparent text-gray-300 font-mono text-sm resize-none focus:outline-none"
          placeholder="Paste your document here..."
        />
      </div>
    </div>
  );
};
