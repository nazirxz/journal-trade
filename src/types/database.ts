export type Theme = "light" | "dark" | "system";
export type HoldingStatus = "open" | "closed";
export type Mood = 1 | 2 | 3 | 4 | 5;

export interface Profile {
  id: string;
  display_name: string | null;
  avatar_url: string | null;
  theme: Theme;
  timezone: string;
  created_at: string;
  updated_at: string;
}

export interface TradingSession {
  id: string;
  user_id: string;
  label: string;
  slug: string;
  start_time: string;
  end_time: string;
  color: string;
  sort_order: number;
  created_at: string;
}

export interface Sector {
  id: string;
  user_id: string;
  name: string;
  code: string | null;
  color: string;
  description: string | null;
  sort_order: number;
  created_at: string;
}

export interface Holding {
  id: string;
  user_id: string;
  sector_id: string | null;
  ticker: string;
  name: string | null;
  avg_price: number;
  quantity: number;
  status: HoldingStatus;
  opened_at: string;
  closed_at: string | null;
  close_price: number | null;
  note: string | null;
  created_at: string;
  updated_at: string;
}

export interface HoldingWithSector extends Holding {
  sector: Pick<Sector, "id" | "name" | "color"> | null;
}

export interface Tag {
  id: string;
  user_id: string;
  name: string;
  slug: string;
  color: string;
  created_at: string;
}

export interface JournalEntry {
  id: string;
  user_id: string;
  session_id: string | null;
  trading_date: string;
  title: string;
  excerpt: string | null;
  body: Record<string, unknown>;
  body_text: string | null;
  mood: Mood | null;
  reading_time: number | null;
  is_draft: boolean;
  published_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface JournalEntryCard
  extends Omit<JournalEntry, "body" | "body_text"> {
  trading_session: Pick<
    TradingSession,
    "id" | "label" | "color" | "slug"
  > | null;
  tags: Pick<Tag, "id" | "name" | "slug" | "color">[];
}

export interface JournalEntryWithRelations extends JournalEntry {
  trading_session: Pick<TradingSession, "id" | "label" | "color"> | null;
  tags: Tag[];
  holdings: HoldingWithSector[];
}
