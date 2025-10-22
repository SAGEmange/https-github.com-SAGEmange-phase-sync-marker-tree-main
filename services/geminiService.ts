import { GoogleGenAI, Content, FunctionDeclaration, GenerateContentResponse, Part } from '@google/genai';
import { toolSchemas } from './toolSchemas';
import { ToolSimulator } from './toolSimulator';
import type { AppState, Message, ToolResult, ToolCall } from '../types';
import { SYSTEM_PROMPT, HELP_MESSAGE } from '../constants';

function stateToHistory(chatHistory: Message[]): Content[] {
  const history: Content[] = [];
  for (const msg of chatHistory) {
    if (msg.sender === 'user') {
      history.push({ role: 'user', parts: [{ text: msg.content }] });
    } else if (msg.sender === 'model') {
      const parts: Part[] = [];
      if (msg.content) {
        parts.push({ text: msg.content });
      }
      if (msg.toolCalls?.length) {
        msg.toolCalls.forEach(fc => parts.push({ functionCall: fc }));
      }
      if (parts.length > 0) {
        history.push({ role: 'model', parts });
      }
    } else if (msg.sender === 'tool') {
        const parts: Part[] = msg.toolResults.map(toolResult => ({
            functionResponse: {
                name: toolResult.name,
                response: toolResult.ok ? toolResult.data : { error: toolResult.error }
            }
        }));
        if (parts.length > 0) {
          history.push({ role: 'tool', parts });
        }
    }
  }
  return history;
}

export const runChat = async (
  input: string,
  appState: AppState
): Promise<{
  finalResponse: string;
  toolResults?: ToolResult[];
  updatedState?: Partial<AppState>;
}> => {

  if (input.trim().toLowerCase() === '/help') {
    return { finalResponse: HELP_MESSAGE };
  }
  
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  const toolSimulator = new ToolSimulator(appState);
  const toolResultsLog: ToolResult[] = [];
  let updatedState: Partial<AppState> = {};

  const history = stateToHistory(appState.chatHistory);
  history.push({ role: 'user', parts: [{ text: input }] });

  let response: GenerateContentResponse;
  
  while (true) {
    const result = await ai.models.generateContent({
      model: 'gemini-2.5-pro',
      contents: history,
      config: {
        systemInstruction: SYSTEM_PROMPT,
        tools: [{ functionDeclarations: toolSchemas as FunctionDeclaration[] }],
      }
    });
    response = result;

    if (!response.functionCalls || response.functionCalls.length === 0) {
        break;
    }
    
    const functionCalls: ToolCall[] = response.functionCalls; 
    history.push({ role: 'model', parts: functionCalls.map(fc => ({ functionCall: fc })) });

    const toolRun: ToolResult = { calls: functionCalls, results: [] };
    const toolResponseParts: Part[] = [];

    for (const call of functionCalls) {
      const { result: toolExecutionResult, newState } = await toolSimulator.execute(call);
      updatedState = { ...updatedState, ...newState };
      toolRun.results.push({
        name: call.name,
        ok: !toolExecutionResult.error,
        data: toolExecutionResult,
        error: toolExecutionResult.error,
      });
      toolResponseParts.push({
          functionResponse: {
              name: call.name,
              response: toolExecutionResult,
          }
      });
    }

    toolResultsLog.push(toolRun);
    history.push({ role: 'tool', parts: toolResponseParts });
  }

  return {
    finalResponse: response.text,
    toolResults: toolResultsLog,
    updatedState,
  };
};
