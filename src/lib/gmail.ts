// Client-side Gmail REST API helper using in-memory OAuth access token

const GMAIL_API_BASE = 'https://gmail.googleapis.com/gmail/v1/users/me';

export class GmailAuthExpiredError extends Error {
  constructor(message = 'Your Gmail session expired. Please reconnect your Google account.') {
    super(message);
    this.name = 'GmailAuthExpiredError';
  }
}

export interface GmailHeader {
  name: string;
  value: string;
}

export interface GmailMessageSummary {
  id: string;
  threadId: string;
  snippet: string;
  subject: string;
  from: string;
  to: string;
  date: string;
  unread: boolean;
  bodyText: string;
}

function encodeBase64Url(input: string): string {
  const bytes = new TextEncoder().encode(input);
  let binary = '';
  for (let i = 0; i < bytes.length; i += 1) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function decodeBase64Url(input: string): string {
  try {
    const normalized = input.replace(/-/g, '+').replace(/_/g, '/');
    const padded = normalized + '='.repeat((4 - (normalized.length % 4)) % 4);
    const binary = atob(padded);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i += 1) {
      bytes[i] = binary.charCodeAt(i);
    }
    return new TextDecoder().decode(bytes);
  } catch {
    return '';
  }
}

function sanitizeHeaderValue(value: string): string {
  return value.replace(/[\r\n]+/g, ' ').trim();
}

function encodeMimeHeader(value: string): string {
  const cleaned = sanitizeHeaderValue(value);
  if (/^[\x20-\x7E]*$/.test(cleaned)) {
    return cleaned;
  }
  const bytes = new TextEncoder().encode(cleaned);
  let binary = '';
  for (let i = 0; i < bytes.length; i += 1) {
    binary += String.fromCharCode(bytes[i]);
  }
  return `=?UTF-8?B?${btoa(binary)}?=`;
}

async function gmailFetch<T>(
  accessToken: string,
  path: string,
  options: RequestInit = {}
): Promise<T> {
  const response = await fetch(`${GMAIL_API_BASE}${path}`, {
    ...options,
    headers: {
      Authorization: `Bearer ${accessToken}`,
      ...(options.body ? { 'Content-Type': 'application/json' } : {}),
      ...options.headers,
    },
  });

  if (response.status === 401) {
    throw new GmailAuthExpiredError();
  }

  if (!response.ok) {
    let detail = `Gmail API error (${response.status})`;
    try {
      const errJson = (await response.json()) as { error?: { message?: string } };
      if (errJson?.error?.message) {
        detail = errJson.error.message;
      }
    } catch {
      // Keep fallback message
    }
    throw new Error(detail);
  }

  if (response.status === 204) {
    return undefined as T;
  }
  return (await response.json()) as T;
}

export async function sendGmailMessage(
  accessToken: string,
  params: {
    to: string;
    subject: string;
    bodyText: string;
    replyTo?: string;
  }
): Promise<{ id: string; threadId?: string }> {
  const headers = [
    `To: ${sanitizeHeaderValue(params.to)}`,
    `Subject: ${encodeMimeHeader(params.subject)}`,
    'MIME-Version: 1.0',
    'Content-Type: text/plain; charset="UTF-8"',
  ];
  if (params.replyTo) {
    headers.push(`Reply-To: ${sanitizeHeaderValue(params.replyTo)}`);
  }

  const rawMessage = `${headers.join('\r\n')}\r\n\r\n${params.bodyText}`;
  const raw = encodeBase64Url(rawMessage);

  return gmailFetch<{ id: string; threadId?: string }>(accessToken, '/messages/send', {
    method: 'POST',
    body: JSON.stringify({ raw }),
  });
}

function getHeader(headers: GmailHeader[] | undefined, name: string): string {
  if (!headers) return '';
  const match = headers.find((h) => h.name.toLowerCase() === name.toLowerCase());
  return match?.value ?? '';
}

interface RawGmailPart {
  mimeType?: string;
  body?: { data?: string };
  parts?: RawGmailPart[];
}

interface RawGmailMessage {
  id: string;
  threadId: string;
  snippet?: string;
  labelIds?: string[];
  payload?: {
    mimeType?: string;
    headers?: GmailHeader[];
    body?: { data?: string };
    parts?: RawGmailPart[];
  };
}

function extractPlainText(part: RawGmailPart | undefined): string {
  if (!part) return '';
  if (part.mimeType === 'text/plain' && part.body?.data) {
    return decodeBase64Url(part.body.data);
  }
  if (part.parts) {
    for (const child of part.parts) {
      const text = extractPlainText(child);
      if (text) return text;
    }
  }
  if (part.body?.data) {
    return decodeBase64Url(part.body.data);
  }
  return '';
}

export async function listGmailMessages(
  accessToken: string,
  options: { query?: string; maxResults?: number } = {}
): Promise<GmailMessageSummary[]> {
  const maxResults = options.maxResults ?? 15;
  const searchParams = new URLSearchParams({ maxResults: String(maxResults) });
  if (options.query?.trim()) {
    searchParams.set('q', options.query.trim());
  }

  const listResult = await gmailFetch<{ messages?: { id: string; threadId: string }[] }>(
    accessToken,
    `/messages?${searchParams.toString()}`
  );

  const ids = listResult.messages ?? [];
  if (ids.length === 0) return [];

  const details = await Promise.all(
    ids.map((item) =>
      gmailFetch<RawGmailMessage>(accessToken, `/messages/${encodeURIComponent(item.id)}?format=full`)
    )
  );

  return details.map((msg) => {
    const headers = msg.payload?.headers;
    const rawBody = extractPlainText(msg.payload);
    return {
      id: msg.id,
      threadId: msg.threadId,
      snippet: msg.snippet ?? '',
      subject: getHeader(headers, 'Subject') || '(No subject)',
      from: getHeader(headers, 'From') || 'Unknown sender',
      to: getHeader(headers, 'To'),
      date: getHeader(headers, 'Date'),
      unread: Array.isArray(msg.labelIds) && msg.labelIds.includes('UNREAD'),
      bodyText: rawBody || msg.snippet || '',
    };
  });
}

export async function trashGmailMessage(accessToken: string, messageId: string): Promise<void> {
  await gmailFetch(accessToken, `/messages/${encodeURIComponent(messageId)}/trash`, {
    method: 'POST',
  });
}

export async function getGmailProfile(
  accessToken: string
): Promise<{ emailAddress: string; messagesTotal?: number }> {
  return gmailFetch<{ emailAddress: string; messagesTotal?: number }>(accessToken, '/profile');
}
