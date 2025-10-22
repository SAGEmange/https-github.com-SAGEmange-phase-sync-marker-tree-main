import React from 'react';
import type { Message, ToolCall, ToolResultItem } from '../types';
import { UserIcon, ModelIcon, ToolIcon } from './Icons';

const renderContent = (content: string) => {
    const codeBlockRegex = /```(\w+)?\n([\s\S]*?)```/g;
    const parts = [];
    let lastIndex = 0;
    let match;

    while ((match = codeBlockRegex.exec(content)) !== null) {
        if (match.index > lastIndex) {
            parts.push(<span key={lastIndex}>{content.substring(lastIndex, match.index)}</span>);
        }
        const language = match[1] || 'bash';
        const code = match[2];
        parts.push(
            <div key={match.index} className="bg-gray-900 rounded-md my-2">
                <div className="text-xs text-gray-400 px-4 py-1 border-b border-gray-700">{language}</div>
                <pre className="p-4 text-sm text-gray-200 overflow-x-auto"><code>{code}</code></pre>
            </div>
        );
        lastIndex = match.index + match[0].length;
    }

    if (lastIndex < content.length) {
        parts.push(<span key={lastIndex}>{content.substring(lastIndex)}</span>);
    }
    
    return parts;
};


const ToolCallDisplay: React.FC<{ call: ToolCall }> = ({ call }) => {
    return (
        <div className="bg-gray-700/50 rounded-lg p-3 my-2 font-mono text-xs">
            <p className="font-semibold text-indigo-300">{call.name}</p>
            <pre className="text-gray-300 mt-1 whitespace-pre-wrap">{JSON.stringify(call.args, null, 2)}</pre>
        </div>
    );
};

const ToolResultDisplay: React.FC<{ result: ToolResultItem }> = ({ result }) => {
    return (
        <div className={`border rounded-lg p-3 my-2 font-mono text-xs ${result.ok ? 'bg-green-900/30 border-green-700/50' : 'bg-red-900/30 border-red-700/50'}`}>
            <p className={`font-semibold ${result.ok ? 'text-green-300' : 'text-red-300'}`}>Result for {result.name}</p>
            <pre className="text-gray-300 mt-1 whitespace-pre-wrap">{JSON.stringify(result.ok ? result.data : { error: result.error }, null, 2)}</pre>
        </div>
    );
};


const LoadingDots: React.FC = () => (
    <div className="flex items-center space-x-1">
        <div className="w-2 h-2 bg-gray-400 rounded-full animate-pulse [animation-delay:-0.3s]"></div>
        <div className="w-2 h-2 bg-gray-400 rounded-full animate-pulse [animation-delay:-0.15s]"></div>
        <div className="w-2 h-2 bg-gray-400 rounded-full animate-pulse"></div>
    </div>
);


export const ChatMessage: React.FC<{ message: Message; isLoading?: boolean }> = ({ message, isLoading = false }) => {
  const { sender, content, toolCalls, toolResults } = message;

  const getSenderInfo = () => {
    switch (sender) {
      case 'user':
        return { name: 'You', icon: <UserIcon />, a: 'bg-gray-700', t: 'text-gray-200' };
      case 'model':
        return { name: 'Model', icon: <ModelIcon />, a: 'bg-indigo-600/20', t: 'text-gray-200' };
      case 'tool':
        return { name: 'Tool', icon: <ToolIcon />, a: 'bg-green-600/10', t: 'text-gray-400' };
      default:
        return { name: 'System', icon: <ModelIcon />, a: 'bg-gray-800', t: 'text-gray-400' };
    }
  };

  const { name, icon, a: areaClass, t: textClass } = getSenderInfo();

  return (
    <div className={`flex items-start space-x-4 p-4 rounded-lg ${areaClass}`}>
      <div className="w-8 h-8 flex-shrink-0 rounded-full flex items-center justify-center bg-gray-700">
        {icon}
      </div>
      <div className="flex-1">
        <p className="font-semibold">{name}</p>
        <div className={`mt-1 text-sm ${textClass}`}>
            {isLoading && !content ? <LoadingDots /> : renderContent(content)}
            {toolCalls && toolCalls.map((call, i) => <ToolCallDisplay key={i} call={call} />)}
            {toolResults && toolResults.map((result, i) => <ToolResultDisplay key={i} result={result} />)}
        </div>
      </div>
    </div>
  );
};

export type { Message };
