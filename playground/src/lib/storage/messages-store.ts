import { del, get, set } from 'idb-keyval';
import type { ChatMessage } from '$lib/chat';

const STORAGE_KEY = 'messages';

export async function ensurePersistentStorage(): Promise<void> {
	if (typeof navigator === 'undefined' || !navigator.storage?.persist) {
		return;
	}

	try {
		const alreadyPersisted = await navigator.storage.persisted?.();
		if (!alreadyPersisted) {
			await navigator.storage.persist();
		}
	} catch (error) {
		console.warn('Unable to ensure persistent storage', error);
	}
}

export async function saveStoredMessages(messages: ChatMessage[]): Promise<void> {
	try {
		await set(STORAGE_KEY, messages);
	} catch (error) {
		console.error('Failed to persist messages in IndexedDB', error);
	}
}

export async function loadStoredMessages(): Promise<ChatMessage[] | null> {
	try {
		const messages = await get<ChatMessage[] | undefined>(STORAGE_KEY);
		return messages ?? null;
	} catch (error) {
		console.error('Failed to load messages from IndexedDB', error);
		return null;
	}
}

export async function clearStoredMessages(): Promise<void> {
	try {
		await del(STORAGE_KEY);
	} catch (error) {
		console.error('Failed to clear stored messages from IndexedDB', error);
	}
}
