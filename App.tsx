import React, { useState, useRef, useEffect } from 'react';
import { Sidebar } from './components/Sidebar';
import { ChatMessage, Message } from './components/ChatMessage';
import { ChatInput } from './components/ChatInput';
import { DocumentPane } from './components/DocumentPane';
import { runChat } from './services/geminiService';
import type { AppState } from './types';
import { initialAppState } from './constants';

const App: React.FC = () => {
  const [appState, setAppState] = useState<AppState>(initialAppState);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const chatEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  useEffect(scrollToBottom, [appState.chatHistory]);

  const handleSendMessage = async (input: string) => {
    if (!input.trim() || isLoading) return;

    const userMessage: Message = { sender: 'user', content: input, ts: Date.now() };
    setAppState(prev => ({ ...prev, chatHistory: [...prev.chatHistory, userMessage] }));
    setIsLoading(true);

    try {
      const { finalResponse, toolResults = [], updatedState } = await runChat(input, appState);

      const newMessages: Message[] = [];
      for (const toolResult of toolResults) {
        if (toolResult.calls?.length) {
          newMessages.push({ sender: 'model', content: '', toolCalls: toolResult.calls, ts: Date.now() });
        }
        if (toolResult.results?.length) {
          newMessages.push({ sender: 'tool', content: '', toolResults: toolResult.results, ts: Date.now() });
        }
      }

      if (finalResponse?.trim()) {
        newMessages.push({ sender: 'model', content: finalResponse, ts: Date.now() });
      }

      setAppState(prev => ({
        ...prev,
        ...updatedState,
        chatHistory: [...prev.chatHistory, ...newMessages],
      }));
    } catch (error) {
      console.error('Error during chat:', error);
      const msg = error instanceof Error ? error.message : String(error);
      setAppState(prev => ({
        ...prev,
        chatHistory: [...prev.chatHistory, { sender: 'model', content: `Error: ${msg}`, ts: Date.now() }],
      }));
    } finally {
      setIsLoading(false);
    }
  };

  const handleDocumentUpdate = (text: string) => {
    setAppState(prev => ({
      ...prev,
      documentText: text,
      documentIndexed: false,
      indexId: null,
    }));
  };

  const handleIndexDocument = async () => {
    if (isLoading || !appState.documentText?.trim()) return;
    await handleSendMessage(`/index_document`);
  };

  return (
    <div className="flex h-screen bg-gray-900 text-gray-100 overflow-hidden">
      <Sidebar
        currentFocus={appState.currentFocus}
        pinnedThreads={appState.pinnedThreads}
        slices={appState.slices}
        onResumeThread={(ref) => handleSendMessage(`/resume ${ref}`)}
      />
      <main className="flex-1 flex flex-col">
        <div className="flex-1 flex overflow-hidden">
          <DocumentPane
            documentText={appState.documentText}
            isIndexed={appState.documentIndexed}
            onUpdate={handleDocumentUpdate}
            onIndex={handleIndexDocument}
          />
          <div className="flex-1 flex flex-col bg-gray-800 border-l border-gray-700">
            <div className="flex-1 p-6 space-y-4 overflow-y-auto">
              {appState.chatHistory.map((msg, i) => (
                <ChatMessage key={msg.ts ?? i} message={msg} />
              ))}
              {isLoading && <ChatMessage message={{ sender: 'model', content: 'Thinking...' }} isLoading={true} />}
              <div ref={chatEndRef} />
            </div>
            <ChatInput onSendMessage={handleSendMessage} isLoading={isLoading} />
          </div>
        </div>
      </main>
    </div>
  );
};

export default App;
