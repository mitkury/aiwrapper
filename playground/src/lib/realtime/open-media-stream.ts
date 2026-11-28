// getUserMedia cannot abort a permission prompt. The request owns every track,
// including tracks delivered after the user has disconnected.
export async function openMediaStream(constraints: MediaStreamConstraints, signal: AbortSignal): Promise<MediaStream> {
	signal.throwIfAborted();
	const stream = await navigator.mediaDevices.getUserMedia(constraints);
	const stop = () => stream.getTracks().forEach((track) => track.stop());
	if (signal.aborted) {
		stop();
		signal.throwIfAborted();
	}
	signal.addEventListener('abort', stop, { once: true });
	return stream;
}
