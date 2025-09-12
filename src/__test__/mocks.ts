import { vi } from 'vitest'

export const mocks = {
  mockKeyword: '',
  mockSetKeyword: vi.fn(),
  mockKeywordsHistory: [] as string[],
  mockAddKeywordToHistory: vi.fn(),
  mockDeleteKeywordFromHistory: vi.fn(),
  mockNavigate: vi.fn(),
}
