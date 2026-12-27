import api from '../../api';
import { detectedLanguage, forget } from '../detectedLanguages';

vi.mock('../../api', () => {
  return {
    default: {
      translations: { detections: vi.fn() },
    },
  };
});

describe('detectedLanguage', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    forget();
    api.translations.detections.mockReset();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('asks about the cards drawn at once in one request', async () => {
    api.translations.detections.mockResolvedValue({
      data: [{ id: 10, language: 'de' }, { id: 12, language: 'ja' }],
    });
    const asked = [detectedLanguage(10), detectedLanguage(11), detectedLanguage(12)];
    vi.runAllTimers();
    expect(await Promise.all(asked)).toEqual(['de', '', 'ja']);
    expect(api.translations.detections).toHaveBeenCalledTimes(1);
    expect(api.translations.detections).toHaveBeenCalledWith(['10', '11', '12']);
  });

  it('asks once for each, and at most 50 in a request', async () => {
    api.translations.detections.mockResolvedValue({ data: [] });
    const ids = Array.from({ length: 60 }, (_, i) => { return i + 1; });
    ids.forEach(detectedLanguage);
    detectedLanguage(1);
    vi.runAllTimers();
    await Promise.all(ids.map(detectedLanguage));
    expect(api.translations.detections).toHaveBeenCalledTimes(2);
    expect(api.translations.detections.mock.calls[0][0]).toHaveLength(50);
    expect(api.translations.detections.mock.calls[1][0]).toHaveLength(10);
  });

  it('knows nothing where the server does not answer', async () => {
    api.translations.detections.mockRejectedValue(new Error('down'));
    const asked = detectedLanguage(10);
    vi.runAllTimers();
    expect(await asked).toBe('');
  });
});
