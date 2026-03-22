const { describe, it } = require('node:test');
const assert = require('node:assert');
const { generateLetterData, formatLetterText } = require('../src/services/letterService');

describe('formatLetterText', () => {
  it('should add greeting when recipientName is provided', () => {
    const lines = formatLetterText('Hello world', 'Alice', '');
    assert.strictEqual(lines[0], 'Dear Alice,');
  });

  it('should add signature when senderName is provided', () => {
    const lines = formatLetterText('Hello world', '', 'Bob');
    assert.strictEqual(lines[lines.length - 1], 'Bob');
    assert.strictEqual(lines[lines.length - 2], 'With love,');
  });

  it('should wrap long lines', () => {
    const longText = 'This is a very long sentence that should definitely be wrapped across multiple lines in the letter output';
    const lines = formatLetterText(longText, '', '');
    assert.ok(lines.length > 1);
    for (const line of lines) {
      assert.ok(line.length <= 50);
    }
  });

  it('should handle text with no recipient or sender', () => {
    const lines = formatLetterText('Simple message', '', '');
    assert.strictEqual(lines[0], 'Simple message');
    assert.strictEqual(lines.length, 1);
  });
});

describe('generateLetterData', () => {
  it('should return character data for the letter', () => {
    const result = generateLetterData({
      text: 'Hi',
      style: 'casual',
      recipientName: '',
      senderName: '',
    });

    assert.ok(result.characters.length > 0);
    assert.ok(result.width > 0);
    assert.ok(result.height > 0);
    assert.ok(result.backgroundColor);
  });

  it('should use casual style by default for unknown styles', () => {
    const result = generateLetterData({
      text: 'Test',
      style: 'unknown',
      recipientName: '',
      senderName: '',
    });

    assert.strictEqual(result.style.fontSize, 22);
  });

  it('should apply formal style correctly', () => {
    const result = generateLetterData({
      text: 'Test',
      style: 'formal',
      recipientName: '',
      senderName: '',
    });

    assert.strictEqual(result.style.fontSize, 20);
    assert.strictEqual(result.style.slant, 12);
  });
});
