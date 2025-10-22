
import React from 'react';
import type { Focus, PinnedThread, Slice } from '../types';
import { FocusIcon, PinIcon, SliceIcon, CommandIcon, ResumeIcon } from './Icons';

interface SidebarProps {
  currentFocus: Focus | null;
  pinnedThreads: PinnedThread[];
  slices: Slice[];
  onResumeThread: (ref: string) => void;
}

const SidebarSection: React.FC<{ title: string; icon: React.ReactNode; children: React.ReactNode }> = ({ title, icon, children }) => (
  <div className="border-t border-gray-700 pt-4">
    <h3 className="flex items-center px-4 text-xs font-semibold text-gray-400 uppercase tracking-wider">
      {icon}
      <span className="ml-2">{title}</span>
    </h3>
    <div className="mt-2 space-y-1">{children}</div>
  </div>
);

export const Sidebar: React.FC<SidebarProps> = ({ currentFocus, pinnedThreads, slices, onResumeThread }) => {
  const commands = [
    "/focus", "/pin", "/slice", "/tag", 
    "/resume", "/summarize", "/expand", "/export"
  ];

  return (
    <aside className="w-80 bg-gray-900 border-r border-gray-800 flex flex-col p-4 space-y-6">
      <div className="flex items-center space-x-3">
        <div className="w-8 h-8 bg-indigo-500 rounded-lg flex items-center justify-center font-bold text-white">F</div>
        <h1 className="text-xl font-bold text-white">Focus Automation</h1>
      </div>

      <div className="flex-1 overflow-y-auto space-y-6 pr-2 -mr-2">
        {currentFocus && (
          <SidebarSection title="Current Focus" icon={<FocusIcon />}>
            <div className="bg-indigo-900/50 p-3 rounded-lg text-sm">
              <p className="font-bold text-indigo-300">{currentFocus.label}</p>
              {/* FIX: Use nullish coalescing operator for optional content property */}
              <p className="text-gray-400 mt-1 line-clamp-3 font-mono text-xs">{currentFocus.content ?? ''}</p>
            </div>
          </SidebarSection>
        )}

        {pinnedThreads.length > 0 && (
          <SidebarSection title="Pinned Threads" icon={<PinIcon />}>
            {pinnedThreads.map(thread => (
              <div key={thread.threadId} className="group flex items-center justify-between p-2 rounded-md hover:bg-gray-800 transition-colors">
                  <span className="text-sm text-gray-300">{thread.name}</span>
                   <button onClick={() => onResumeThread(thread.threadId)} className="opacity-0 group-hover:opacity-100 text-gray-400 hover:text-white transition-opacity">
                      <ResumeIcon />
                   </button>
              </div>
            ))}
          </SidebarSection>
        )}
        
        {slices.length > 0 && (
          <SidebarSection title="Slices" icon={<SliceIcon />}>
             {slices.map(slice => (
              <div key={slice.sliceId} className="p-2 rounded-md text-sm text-gray-300">
                <span className="font-semibold text-gray-200">{slice.purpose}: </span>
                <span className="font-mono text-xs text-gray-400">{slice.sliceId}</span>
              </div>
            ))}
          </SidebarSection>
        )}

        <SidebarSection title="Commands" icon={<CommandIcon />}>
          <div className="grid grid-cols-2 gap-2 px-2 py-1">
            {commands.map(cmd => (
              <code key={cmd} className="text-xs text-indigo-400 bg-gray-800 p-1 rounded-md text-center">{cmd}</code>
            ))}
          </div>
        </SidebarSection>
      </div>

      <div className="text-xs text-gray-500 text-center">
        Phase: [A] Analysis → [B] Synthesis → [C] Decision
      </div>
    </aside>
  );
};
