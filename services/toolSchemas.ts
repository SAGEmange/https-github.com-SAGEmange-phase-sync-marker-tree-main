
import { Type } from '@google/genai';

export const toolSchemas = [
  {
    name: "index_document",
    description: "Chunk and index a long document/output and return index_id. This must be called before any other focus operations if the document is not indexed.",
    parameters: {
      type: Type.OBJECT,
      properties: {
        document_text: { type: Type.STRING, description: "Full text. If not provided, will use the document loaded in the app." },
        metadata: { type: Type.OBJECT, properties: {
          source_id: { type: Type.STRING },
          title: { type: Type.STRING },
          time_label: { type: Type.STRING }
        }}
      },
      required: []
    }
  },
  {
    name: "search_focus",
    description: "Retrieve candidate spans to focus on.",
    parameters: {
      type: Type.OBJECT,
      properties: {
        index_id: { type: Type.STRING, description: "The ID of the document index to search within." },
        by: { type: Type.STRING, enum: ["paragraph", "heading", "tag", "semantic"] },
        query: { type: Type.STRING, description: "e.g., 'risk mitigation', 'para: 233-248', 'h2: Architecture'"},
        window: { type: Type.INTEGER, description: "How many surrounding paragraphs to include", default: 3 }
      },
      required: ["index_id", "by", "query"]
    }
  },
  {
    name: "set_focus",
    description: "Set the current focus span for the session.",
    parameters: {
      type: Type.OBJECT,
      properties: {
        index_id: { type: Type.STRING },
        span_id: { type: Type.STRING },
        label: { type: Type.STRING, description: "Optional readable name for the focus" }
      },
      required: ["index_id", "span_id"]
    }
  },
  {
    name: "pin_focus",
    description: "Pin current focus as a named thread.",
    parameters: {
      type: Type.OBJECT,
      properties: {
        focus_id: { type: Type.STRING, description: "The ID of the current focus to pin." },
        name: { type: Type.STRING, description: "A memorable name for the pinned thread." }
      },
      required: ["focus_id", "name"]
    }
  },
  {
    name: "slice_focus",
    description: "Fork the focused span into a new workstream.",
    parameters: {
      type: Type.OBJECT,
      properties: {
        focus_id: { type: Type.STRING },
        purpose: { type: Type.STRING, enum: ["analyze","synthesize","decide","rewrite","spec","testcases"] }
      },
      required: ["focus_id","purpose"]
    }
  },
  {
    name: "tag_span",
    description: "Apply tags/owners/dates to a span or focus.",
    parameters: {
      type: Type.OBJECT,
      properties: {
        target: { type: Type.STRING, enum: ["span","focus","thread"] },
        id: { type: Type.STRING },
        tags: { type: Type.ARRAY, items: { type: Type.STRING } },
        owner: { type: Type.STRING },
        due: { type: Type.STRING, description: "ISO date" }
      },
      required: ["target","id"]
    }
  },
  {
    name: "summarize_span",
    description: "Summarize a span or focus to target length.",
    parameters: {
      type: Type.OBJECT,
      properties: {
        id: { type:Type.STRING, description: "The ID of the span, focus, or slice to summarize." },
        length: { type:Type.STRING, enum:["bullet","short","medium","brief-spec"] }
      },
      required: ["id","length"]
    }
  },
  {
    name: "expand_span",
    description: "Expand a span according to phase and constraints.",
    parameters: {
      type: Type.OBJECT,
      properties: {
        id: { type:Type.STRING, description: "The ID of the span, focus, or slice to expand." },
        phase: { type:Type.STRING, enum:["A","B","C"] },
        constraints: { type:Type.OBJECT }
      },
      required: ["id","phase"]
    }
  },
  {
    name: "resume_focus",
    description: "Resume a prior focus/thread.",
    parameters: {
      type: Type.OBJECT,
      properties: {
        ref: { type:Type.STRING, description:"focus_id or thread name" }
      },
      required: ["ref"]
    }
  },
  {
    name: "export_artifact",
    description: "Export the current focus or slice as Markdown or JSON.",
    parameters: {
      type: Type.OBJECT,
      properties: {
        id: { type:Type.STRING, description: "The ID of the focus or slice to export." },
        format: { type:Type.STRING, enum:["markdown","json"] }
      },
      required: ["id","format"]
    }
  }
];
