/**
 * Core domain types for MTG Commander MCP Server
 * These types define the fundamental data structures for cards and decks
 */

/**
 * Supported deck formats
 */
export type DeckFormat = 'commander' | 'standard' | 'pauper' | 'modern' | 'legacy' | 'vintage'

/**
 * MTG Card representation
 */
export type Card = {
  /** Unique identifier for the card */
  id: string
  /** Card name */
  name: string
  /** Mana cost in MTG notation (e.g., "{2}{U}{U}") */
  manaCost: string
  /** Card type line (e.g., "Creature — Human Wizard") */
  type: string
  /** Card rules text */
  text: string
  /** Power value for creatures (optional) */
  power?: number
  /** Toughness value for creatures (optional) */
  toughness?: number
  /** Color identity array (e.g., ["U", "R"]) */
  colors: string[]
  /** Card rarity */
  rarity: string
  /** Set code the card belongs to */
  set: string
  /** Vector embedding for semantic search (optional) */
  vectorEmbedding?: number[]
}

/**
 * Card within a deck with quantity
 */
export type DeckCard = {
  /** The card reference */
  card: Card
  /** Number of copies in the deck */
  quantity: number
}

/**
 * Complete deck representation
 */
export type Deck = {
  /** Unique identifier for the deck */
  id: string
  /** User ID who owns the deck */
  userId: string
  /** Deck name */
  name: string
  /** Optional deck description */
  description?: string
  /** Format this deck is built for */
  format: DeckFormat
  /** Format-specific data (e.g., commander for Commander format) */
  formatSpecificData?: {
    /** Commander card for Commander format */
    commander?: Card
    /** Future formats can add their own specific data here */
    [key: string]: unknown
  }
  /** Cards in the deck */
  cards: DeckCard[]
  /** When the deck was created */
  createdAt: Date
  /** When the deck was last modified */
  updatedAt: Date
}

/**
 * Simplified deck representation for listing
 */
export type DeckSummary = {
  /** Unique identifier for the deck */
  id: string
  /** Deck name */
  name: string
  /** Optional deck description */
  description?: string
  /** Format this deck is built for */
  format: DeckFormat
  /** Format-specific summary data */
  formatSpecificSummary?: {
    /** Commander name for Commander format */
    commanderName?: string
    /** Other formats can add their summary data here */
    [key: string]: unknown
  }
  /** Total number of cards in the deck */
  cardCount: number
  /** When the deck was last modified */
  lastModified: Date
}