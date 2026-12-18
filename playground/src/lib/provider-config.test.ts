import { models } from '../../../src/aimodels/index.js';
import { describe, expect, it } from 'vitest';
import {
	getModelIdForProvider,
	getProviderConfig,
	getProviderModel,
	getProviderModels
} from './provider-config.js';

describe('chat provider configuration', () => {
	const openRouter = getProviderConfig('openrouter');
	it('only offers catalog models exposed by OpenRouter', () => {
		const providerModels = getProviderModels(openRouter);

		expect(providerModels.length).toBeGreaterThan(0);
		expect(providerModels.every((model) => model.canChat())).toBe(true);
		expect(
			providerModels.every((model) =>
				model.providers.some((provider) => provider.id === 'openrouter')
			)
		).toBe(true);
	});

	it('falls back when a saved catalog model is no longer exposed', () => {
		const providerModelIds = new Set(getProviderModels(openRouter).map((model) => model.id));
		const unavailableModel = Array.from(models).find(
			(model) => model.canChat() && !providerModelIds.has(model.id)
		);
		expect(unavailableModel).toBeDefined();

		const selected = getProviderModel(openRouter, {
			OPENROUTER_MODEL: unavailableModel?.id ?? ''
		});

		expect(providerModelIds.has(selected)).toBe(true);
	});

	it('offers Gemini 4 Neon and resolves its native and OpenRouter IDs', () => {
		const google = getProviderConfig('google');
		for (const provider of [google, openRouter]) {
			expect(getProviderModels(provider).some((model) => model.id === 'gemini-4-neon')).toBe(true);
		}
		expect(getModelIdForProvider(google, 'gemini-4-neon')).toBe('gemini-4-neon');
		expect(getModelIdForProvider(openRouter, 'gemini-4-neon')).toBe('google/gemini-4-neon');
		expect(getModelIdForProvider(openRouter, 'private/custom')).toBe('private/custom');
	});
});
