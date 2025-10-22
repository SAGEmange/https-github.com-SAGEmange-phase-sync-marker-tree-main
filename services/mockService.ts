import type { AppState, ToolResult } from '../types';
import { ToolSimulator } from './toolSimulator';
import { HELP_MESSAGE } from '../constants';
import { FunctionCall } from '@google/genai';

const getToolCallFromInput = (input: string, state: AppState): FunctionCall | null => {
    const parts = input.trim().split(/\s+/);
    const command = parts[0];

    switch (command) {
        case '/index_document':
            return { name: 'index_document', args: { document_text: state.documentText } };
        case '/focus': {
            const by = parts[1].startsWith('para:') ? 'paragraph' : 'semantic';
            const query = parts.slice(1).join(' ').replace('para: ', '');
            return { name: 'search_focus', args: { index_id: state.indexId, by, query } };
        }
        case '/pin': {
            const name = input.match(/"(.*?)"/)?.[1] || 'New Pinned Thread';
            return { name: 'pin_focus', args: { focus_id: state.currentFocus?.focusId, name } };
        }
        case '/slice':
            return { name: 'slice_focus', args: { focus_id: state.currentFocus?.focusId, purpose: parts[1] } };
        default:
            return null;
    }
};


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

  await new Promise(res => setTimeout(res, 300));

  const toolSimulator = new ToolSimulator(appState);
  
  const toolCall = getToolCallFromInput(input, appState);

  if (toolCall) {
    if ((toolCall.name === 'search_focus' || toolCall.name === 'set_focus') && !appState.indexId) {
        return { finalResponse: "Please index the document first using `/index_document`." };
    }
    if ((toolCall.name === 'pin_focus' || toolCall.name === 'slice_focus') && !appState.currentFocus) {
        return { finalResponse: "Please set a focus first using `/focus`." };
    }

    const { result, newState } = await toolSimulator.execute(toolCall);
    const toolResult: ToolResult = {
        calls: [toolCall],
        results: [{ name: toolCall.name, ok: !result.error, data: result, error: result.error }]
    };
    
    // Create a simple text response based on the tool call
    let finalResponse = `Tool '${toolCall.name}' executed.`;
    if (result.confirmation) {
        finalResponse = result.confirmation;
    } else if (result.status) {
        finalResponse = result.status;
    } else if (result.error) {
        finalResponse = `Error executing tool: ${result.error}`;
    }

    return {
      finalResponse,
      toolResults: [toolResult],
      updatedState: newState,
    };
  }

  return {
    finalResponse: "I'm a mock service. I can only understand commands like `/help`, `/index_document`, or `/focus`. Your message was: " + input,
    toolResults: [],
    updatedState: {},
  };
};
