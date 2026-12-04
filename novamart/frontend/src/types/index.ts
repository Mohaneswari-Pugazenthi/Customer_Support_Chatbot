// Types mirror backend/schemas.py and backend/models.py exactly so the
// frontend contract matches the FastAPI models once each route is finished.

export type UserRole = "customer" | "admin";

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  created_at: string;
}

export interface AuthResponse {
  access_token: string;
  token_type: string;
  user: User;
}

export interface LoginPayload {
  email: string;
  password: string;
}

export interface SignupPayload {
  name: string;
  email: string;
  password: string;
}

// ---------- Chat ----------

export interface ChatSource {
  title: string;
  content: string;
}

export interface ChatRequest {
  message: string;
  // Lets the server group messages into one conversation (admin Live Chats).
  conversation_id?: string;
}

export interface ChatResponse {
  success: boolean;
  question: string;
  answer: string;
  sources: ChatSource[];
}

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  sources?: ChatSource[];
  createdAt: string;
  pending?: boolean;
  error?: boolean;
}

export interface Conversation {
  id: string;
  title: string;
  updatedAt: string;
  messages: ChatMessage[];
}

// Row returned by GET /admin/conversations.
export interface AdminConversation extends Conversation {
  user_id: string;
  user_name?: string | null;
}

// ---------- Tickets ----------

export type TicketStatus = "open" | "in_progress" | "resolved" | "closed";

export interface Ticket {
  id: string;
  user_id: string;
  subject: string;
  description: string;
  status: TicketStatus;
  created_at: string;
  updated_at: string;
}

export interface TicketCreatePayload {
  subject: string;
  description: string;
}

// ---------- Feedback ----------

export interface FeedbackPayload {
  message_id: string;
  rating: "like" | "dislike";
  // Snippet of the rated answer so admins can see what was rated.
  answer?: string;
}

// Row returned by GET /admin/feedback.
export interface FeedbackRecord {
  user_id: string;
  user_name?: string | null;
  user_email?: string | null;
  message_id: string;
  rating: "like" | "dislike";
  answer?: string | null;
  created_at: string;
}

// ---------- Knowledge Base ----------

export interface KnowledgeArticle {
  id: string;
  title: string;
  content: string;
  category?: string;
  updated_at?: string;
}

// ---------- Analytics ----------

export interface ChatEvent {
  user_id: string;
  response_time_ms: number;
  resolved: boolean;
  timestamp: string;
}

export interface AnalyticsSummary {
  total_conversations: number;
  total_users: number;
  avg_response_time_ms: number;
  resolution_rate: number;
  conversations_over_time: { date: string; count: number }[];
  tickets_by_status: { status: TicketStatus; count: number }[];
}

// ---------- API error shape ----------

export interface ApiErrorShape {
  detail?: string | { msg: string }[];
}
