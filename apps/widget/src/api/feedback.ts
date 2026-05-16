export interface FeedbackPayload {
  rating: number;
  fit: 'yes' | 'partial' | 'no';
  tags: string[];
  comment: string;
  timestamp: string;
  widgetId: string;
  itemId?: string;
}

export async function submitFeedback(
  payload: FeedbackPayload,
  hubUrl: string
): Promise<{ ok: boolean; error?: string }> {
  try {
    const res = await fetch(`${hubUrl}/api/feedback`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });

    if (!res.ok) {
      return { ok: false, error: `Server error: ${res.status}` };
    }

    return { ok: true };
  } catch (err) {
    console.error('[feedback] fetch failed:', err);
    return { ok: false, error: 'Network or CORS error' };
  }
}