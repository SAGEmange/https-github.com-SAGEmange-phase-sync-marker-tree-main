
import type { AppState, Span } from '../types';
import type { FunctionCall } from '@google/genai';

export class ToolSimulator {
  private state: AppState;

  constructor(initialState: AppState) {
    this.state = { ...initialState };
  }

  async execute(call: FunctionCall): Promise<{ result: any; newState: Partial<AppState> }> {
    const args = call.args;
    let result: any;
    let newState: Partial<AppState> = {};

    switch (call.name) {
      case 'index_document':
        result = this.index_document(args['document_text'] || this.state.documentText);
        newState = { 
            indexId: result.index_id, 
            indexedData: { [result.index_id]: result.paragraphs },
            documentIndexed: true,
        };
        // we dont need to return the paragraphs in the result to the model
        delete result.paragraphs;
        break;

      case 'search_focus':
        result = this.search_focus(args['index_id'], args['by'], args['query'], args['window']);
        // FIX: Use `spans` which is now a valid property of AppState
        newState = { spans: { ...this.state.spans, ...result.newSpans } };
        // Don't return the full span content to the model, just the IDs and previews
        result = { candidates: result.candidates };
        break;

      case 'set_focus':
        result = this.set_focus(args['index_id'], args['span_id'], args['label']);
        newState = { currentFocus: result.focusDetails };
        result = { focus_id: result.focus_id, confirmation: `Focus set to ${result.focusDetails.label}` };
        break;
      
      case 'pin_focus':
        result = this.pin_focus(args['focus_id'], args['name']);
        newState = { pinnedThreads: [...this.state.pinnedThreads, result.pinnedThread] };
        result = { thread_id: result.thread_id, confirmation: `Focus pinned as thread: ${result.name}` };
        break;

      case 'slice_focus':
        result = this.slice_focus(args['focus_id'], args['purpose']);
        newState = { slices: [...this.state.slices, result.slice] };
        result = { slice_id: result.slice.sliceId, confirmation: `Slice created for purpose: ${args['purpose']}`};
        break;

      case 'tag_span':
        result = this.tag_span(args['target'], args['id'], args['tags'], args['owner'], args['due']);
        break;
        
      case 'summarize_span':
        result = this.summarize_span(args['id'], args['length']);
        break;

      case 'expand_span':
        result = this.expand_span(args['id'], args['phase'], args['constraints']);
        break;
      
      case 'resume_focus':
        result = this.resume_focus(args['ref']);
        if (result.focusToResume) {
          newState = { currentFocus: result.focusToResume };
        }
        break;

      case 'export_artifact':
        result = this.export_artifact(args['id'], args['format']);
        break;
        
      default:
        result = { error: `Function ${call.name} not found.` };
    }

    this.state = { ...this.state, ...newState };

    return { result, newState };
  }

  private index_document(document_text: string) {
    const index_id = `IDX_${Date.now()}`;
    const paragraphs = document_text.split(/\n\s*\n/).filter(p => p.trim() !== '');
    return { index_id, paragraphs, status: `Document indexed with ${paragraphs.length} paragraphs.` };
  }

  private search_focus(index_id: string, by: string, query: string, window: number = 3) {
    // FIX: Use `indexedData` which is now a valid property of AppState
    const paragraphs = this.state.indexedData[index_id];
    if (!paragraphs) {
      return { candidates: [], newSpans: {} };
    }

    let matching_indices: number[] = [];

    if (by === 'paragraph') {
        const match = query.match(/(\d+)(?:-(\d+))?/);
        if (match) {
            const start = parseInt(match[1], 10) -1;
            const end = match[2] ? parseInt(match[2], 10) -1 : start;
            for (let i = start; i <= end; i++) {
                if (i < paragraphs.length) matching_indices.push(i);
            }
        }
    } else if (by === 'semantic' || by === 'heading') {
        paragraphs.forEach((p, i) => {
            if (p.toLowerCase().includes(query.toLowerCase())) {
                matching_indices.push(i);
            }
        });
    }

    if (matching_indices.length === 0) {
      return { candidates: [], newSpans: {} };
    }

    const start_para = Math.max(0, matching_indices[0] - window);
    const end_para = Math.min(paragraphs.length - 1, matching_indices[matching_indices.length-1] + window);
    
    const content = paragraphs.slice(start_para, end_para + 1).join('\n\n');
    // FIX: Renamed span_id to spanId and corrected property names to match Span type
    const spanId = `S_${Date.now()}`;

    const newSpan: Span = {
      spanId,
      startPara: start_para + 1,
      endPara: end_para + 1,
      content,
      preview: `${content.substring(0, 100)}...`,
    };

    const newSpans = { [spanId]: newSpan };
    
    return {
      // FIX: Corrected property access to use camelCase for newSpan object
      candidates: [{ span_id: spanId, start_para: newSpan.startPara, end_para: newSpan.endPara, preview: newSpan.preview }],
      newSpans
    };
  }

  private set_focus(index_id: string, span_id: string, label: string) {
    // FIX: Use `spans` which is now a valid property of AppState
    const span = this.state.spans[span_id];
    if (!span) return { error: 'Span not found' };

    const focus_id = `F_${Date.now()}`;
    const focusDetails = {
      focusId: focus_id,
      spanId: span_id,
      label: label || `Focus on Span ${span_id}`,
      content: span.content,
    };

    return { focus_id, focusDetails };
  }

  private pin_focus(focus_id: string, name: string) {
    const thread_id = `TH_${Date.now()}`;
    const pinnedThread = { threadId: thread_id, name, focusId: focus_id };
    return { thread_id, name, pinnedThread };
  }

  private slice_focus(focus_id: string, purpose: string) {
    const currentFocus = this.state.currentFocus;
    if (!currentFocus || currentFocus.focusId !== focus_id) {
      return { error: 'Active focus does not match focus_id' };
    }
    const sliceId = `SL_${Date.now()}`;
    const slice = {
      sliceId,
      focusId: focus_id,
      purpose,
      // FIX: `content` is now a valid property on Focus type
      content: currentFocus.content, // Clones the content
    };
    return { slice };
  }

  private tag_span(target: string, id: string, tags?: string[], owner?: string, due?: string) {
    // In a real app, this would update metadata. Here, we just acknowledge.
    return { status: `Tags applied to ${target} ${id}`, tags, owner, due };
  }

  private summarize_span(id: string, length: string) {
    return { summary: `[This is a '${length}' summary for item ${id}]` };
  }

  private expand_span(id: string, phase: string, constraints?: object) {
    return { expansion: `[This is an expansion for item ${id} in phase '${phase}' with constraints: ${JSON.stringify(constraints)}]` };
  }

  private resume_focus(ref: string) {
    const thread = this.state.pinnedThreads.find(t => t.threadId === ref || t.name === ref);
    if (!thread) {
      return { status: `Could not find thread or focus with reference: ${ref}` };
    }
    // In a more complex state, we would need to find the original focus object.
    // For this simulation, we'll just indicate success.
    return { status: `Resuming focus from thread '${thread.name}'. This feature is simplified in the demo.`};
  }

  private export_artifact(id: string, format: string) {
    const item = this.state.slices.find(s => s.sliceId === id) || this.state.currentFocus;
    if (!item) return { error: `Could not find item with ID ${id} to export.` };
    
    // FIX: `content` is now a valid property on Focus and Slice types
    let content = item.content;
    if (format === 'markdown') {
      return { artifact: `\`\`\`markdown\n${content}\n\`\`\`` };
    } else {
      return { artifact: `\`\`\`json\n${JSON.stringify({ id, content }, null, 2)}\n\`\`\`` };
    }
  }
}
