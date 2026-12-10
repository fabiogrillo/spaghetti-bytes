import { describe, it, expect } from 'vitest';
import { tagFamily, postFamily, normalizeTag } from './topics';

describe('topics', () => {
  it('normalises spelling variants to the same family', () => {
    expect(normalizeTag('Machine Learning')).toBe('machinelearning');
    expect(tagFamily('MachineLearning')).toBe(tagFamily('Machine Learning'));
    expect(tagFamily('Docker').id).toBe('data');
  });

  it('gives unknown tags a stable family', () => {
    expect(tagFamily('Quantum Basket Weaving')).toBe(tagFamily('quantum-basket-weaving'));
  });

  it('picks the majority family for a post, ties to the first tag', () => {
    expect(postFamily(['LLM', 'Ollama', 'Docker']).id).toBe('ai');
    expect(postFamily(['MachineLearning', 'Docker']).id).toBe('ai');
    expect(postFamily(['Learning', 'Software Engineering', 'Docker']).id).toBe('craft');
    expect(postFamily([]).id).toBe('craft');
  });
});
