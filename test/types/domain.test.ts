import { describe, it, expect } from 'vitest'
import type { Card, Deck, DeckFormat, DeckSummary } from '../../src/types/domain.js'

describe('Domain Types', () => {
  describe('DeckFormat', () => {
    it('should include all supported formats', () => {
      const formats: DeckFormat[] = ['commander', 'standard', 'pauper', 'modern', 'legacy', 'vintage']
      
      // Type check - this will fail at compile time if types don't match
      const testFormat: DeckFormat = 'commander'
      expect(formats).toContain(testFormat)
    })
  })

  describe('Card', () => {
    it('should have all required properties', () => {
      const card: Card = {
        id: 'test-card-id',
        name: 'Lightning Bolt',
        manaCost: '{R}',
        type: 'Instant',
        text: 'Lightning Bolt deals 3 damage to any target.',
        colors: ['R'],
        rarity: 'common',
        set: 'LEA'
      }

      expect(card.id).toBe('test-card-id')
      expect(card.name).toBe('Lightning Bolt')
      expect(card.colors).toEqual(['R'])
    })

    it('should support optional properties', () => {
      const creature: Card = {
        id: 'creature-id',
        name: 'Grizzly Bears',
        manaCost: '{1}{G}',
        type: 'Creature — Bear',
        text: '',
        power: 2,
        toughness: 2,
        colors: ['G'],
        rarity: 'common',
        set: 'LEA',
        vectorEmbedding: [0.1, 0.2, 0.3]
      }

      expect(creature.power).toBe(2)
      expect(creature.toughness).toBe(2)
      expect(creature.vectorEmbedding).toEqual([0.1, 0.2, 0.3])
    })
  })

  describe('Deck', () => {
    it('should have all required properties', () => {
      const now = new Date()
      const deck: Deck = {
        id: 'deck-id',
        userId: 'user-id',
        name: 'My Commander Deck',
        format: 'commander',
        cards: [],
        createdAt: now,
        updatedAt: now
      }

      expect(deck.id).toBe('deck-id')
      expect(deck.format).toBe('commander')
      expect(deck.cards).toEqual([])
    })

    it('should support format-specific data', () => {
      const commanderCard: Card = {
        id: 'commander-id',
        name: 'Atraxa, Praetors\' Voice',
        manaCost: '{G}{W}{U}{B}',
        type: 'Legendary Creature — Phyrexian Angel Horror',
        text: 'Flying, vigilance, deathtouch, lifelink',
        power: 4,
        toughness: 4,
        colors: ['G', 'W', 'U', 'B'],
        rarity: 'mythic',
        set: 'C16'
      }

      const deck: Deck = {
        id: 'deck-id',
        userId: 'user-id',
        name: 'Atraxa Superfriends',
        format: 'commander',
        formatSpecificData: {
          commander: commanderCard
        },
        cards: [],
        createdAt: new Date(),
        updatedAt: new Date()
      }

      expect(deck.formatSpecificData?.commander).toEqual(commanderCard)
    })
  })

  describe('DeckSummary', () => {
    it('should provide essential deck information', () => {
      const summary: DeckSummary = {
        id: 'deck-id',
        name: 'My Deck',
        format: 'commander',
        cardCount: 100,
        lastModified: new Date()
      }

      expect(summary.cardCount).toBe(100)
      expect(summary.format).toBe('commander')
    })

    it('should support format-specific summary data', () => {
      const summary: DeckSummary = {
        id: 'deck-id',
        name: 'Atraxa Deck',
        format: 'commander',
        formatSpecificSummary: {
          commanderName: 'Atraxa, Praetors\' Voice'
        },
        cardCount: 100,
        lastModified: new Date()
      }

      expect(summary.formatSpecificSummary?.commanderName).toBe('Atraxa, Praetors\' Voice')
    })
  })
})