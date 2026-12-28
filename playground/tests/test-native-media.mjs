import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { createServer } from 'node:http';
import { once } from 'node:events';
import { createInterface } from 'node:readline';
import { fileURLToPath } from 'node:url';
import { WebSocketServer } from 'ws';

// Real Rust processes and transports, with local protocol fixtures only.
const binary = name => fileURLToPath(new URL(`../../target/debug/examples/${name}${process.platform === 'win32' ? '.exe' : ''}`, import.meta.url));
const pcm = Buffer.from([0, 0, 1, 0, 255, 127, 0, 128]);
let spoken;
let livePosts = 0;
const http = createServer(async (request, response) => {
  const chunks = [];
  for await (const chunk of request) chunks.push(chunk);
  const body = Buffer.concat(chunks);
  if (request.url === '/v1/live/sessions') {
    livePosts++;
    assert.equal(request.headers.authorization, 'Bearer fixture');
    const {session, transport} = JSON.parse(body);
    assert.equal(session.model, 'gpt-live-1.2');
    assert.equal(session.audio.format, undefined);
    assert.deepEqual(session.client.data_channel, {
      allowed_client_events: [], allowed_server_events: []
    });
    assert.deepEqual(session.delegation.responses.tools.map(t => t.name), ['get_time', 'add']);
    assert.equal(transport.type, 'webrtc');
    assert.match(transport.sdp, /H264/);
    response.writeHead(201);
    response.end(JSON.stringify({session:{id:'live_123'}, transport:{type:'webrtc', sdp:'answer'}}));
  } else if (request.url === '/v1/chat/completions' || request.url === '/v1/api/chat') {
    assert.equal(request.headers.authorization, undefined, 'Local language endpoints may be keyless');
    const messages = JSON.parse(body).messages;
    const prompt = messages.find(m => m.role === 'system')?.content ?? '';
    const cue = prompt.includes('[laughs]') ? '[laughs] ' : prompt.includes('[amused]') ? '[amused] ' : '';
    const speak = messages.some(message => message.role === 'tool') && messages.at(-1).role === 'user';
    const call = { function: { name: 'keep_silent', arguments: {} } };
    if (request.url === '/v1/api/chat') {
      response.setHeader('Content-Type', 'application/x-ndjson');
      const reply = speak ? { content: cue + 'Hello.' } : { content: '', tool_calls: [call] };
      response.end(JSON.stringify({ message: { role: 'assistant', ...reply }, done: true }) + '\n');
    } else {
      response.setHeader('Content-Type', 'text/event-stream');
      const delta = speak ? { content: cue + 'Hello.' } : {
        tool_calls: [{ index: 0, id: 'quiet', function: { name: 'keep_silent', arguments: '{}' } }]
      };
      const choice = { delta, finish_reason: speak ? 'stop' : 'tool_calls' };
      response.end('data: ' + JSON.stringify({ choices: [choice] }) + '\n\ndata: [DONE]\n\n');
    }
  } else if (request.url === '/v1/audio/transcriptions') {
    assert(body.includes(Buffer.from('RIFF')));
    response.setHeader('Content-Type', 'application/json');
    response.end(JSON.stringify({ text: 'Recorded speech.' }));
  } else {
    const input = JSON.parse(body);
    spoken = input;
    if (input.input === 'fail') {
      response.writeHead(429);
      response.end('fixture rate limit');
    } else if (request.url.startsWith('/v1/text-to-speech/voice/stream/with-timestamps?')) {
      response.end(JSON.stringify({ audio_base64: pcm.toString('base64') }) + '\n');
    } else {
      assert(request.url.startsWith('/v1/speak?') || request.url.startsWith('/v1/audio/speech') || request.url.startsWith('/v1/text-to-speech/voice/stream'));
      response.write(pcm.subarray(0, 3));
      response.end(pcm.subarray(3));
    }
  }
});
http.listen(0, '127.0.0.1');
await once(http, 'listening');
const base = `http://127.0.0.1:${http.address().port}/v1`;
async function speech(body) {
  const child = spawn(binary('speech'), [], { env: { ...process.env, OPENAI_API_KEY: 'fixture', ELEVENLABS_API_KEY: 'fixture', OPENAI_BASE_URL: base, ELEVENLABS_BASE_URL: base }, stdio: ['pipe', 'pipe', 'pipe'] });
  const timeout = setTimeout(() => child.kill(), 10_000);
  let output = '';
  child.stdout.on('data', data => { output += data; });
  child.stderr.resume();
  child.stdin.end(JSON.stringify(body));
  try { await once(child, 'close'); return output.trim().split('\n').map(JSON.parse); }
  finally { clearTimeout(timeout); child.kill(); }
}
async function localCascade(provider, tts, ttsModel = 'fixture', expectedCue = '', instructions = 'Test voice.') {
  spoken = undefined;
  const child = spawn(binary('cascade'), [], {
    env: { ...process.env, OPENAI_API_KEY: 'fixture', OPENAI_BASE_URL: base, ELEVENLABS_API_KEY: 'fixture', ELEVENLABS_BASE_URL: base, DEEPGRAM_API_KEY: 'fixture', DEEPGRAM_BASE_URL: base, OPENAI_COMPATIBLE_API_KEY: '', OPENAI_COMPATIBLE_BASE_URL: base, OLLAMA_API_KEY: '', OLLAMA_BASE_URL: '', OLLAMA_URL: base },
    stdio: ['pipe', 'pipe', 'pipe']
  });
  child.stderr.resume();
  const closed = once(child, 'close');
  const timeout = setTimeout(() => child.kill(), 10_000);
  const send = value => child.stdin.write(JSON.stringify(value) + '\n');
  send({ offline: false, provider, model: 'fixture', sttModel: '', tts, ttsModel, instructions, voice: 'voice' });
  let completed = false;
  let inspectedRequest = false;
  const samples = [];
  try {
    for await (const line of createInterface({ input: child.stdout })) {
      const packet = JSON.parse(line);
      assert.notEqual(packet.type, 'error', packet.message);
      if (packet.event?.state?.kind === 'connected') send({ type: 'text', text: 'Please wait.' });
      if (packet.event?.state?.kind === 'provider-request') {
        const { request } = packet.event.state;
        assert.equal(request.provider, provider);
        const prompt = request.body.messages.find(m => m.role === 'system')?.content ?? '';
        if (expectedCue) {
          assert.ok(prompt.startsWith(instructions + '\n\n'));
          assert.equal(prompt.split(expectedCue).length, 2);
        } else {
          assert.equal(prompt, instructions);
        }
        inspectedRequest = true;
      }
      if (packet.event?.type === 'transcript' && !packet.event.input) {
        assert(!packet.event.text.includes('['));
      }
      if (packet.event?.state?.kind === 'history' && expectedCue) {
        assert(!JSON.stringify(packet.event.state.conversation.messages).includes(expectedCue));
      }
      if (packet.type === 'tool-result') {
        assert.equal(packet.result.name, 'keep_silent');
        assert.equal(packet.status, 'success');
        completed = true;
        send({ type: 'text', text: 'Please speak.' });
      }
      if (packet.event?.type === 'audio') samples.push(...packet.event.frame.samples);
      if (completed && samples.length && packet.event?.state?.kind === 'synthesis-complete') {
        send({ type: 'close' });
      }
    }
    assert.equal((await closed)[0], 0);
    assert.deepEqual(samples, [0, 1, 32767, -32768], tts + ' should synthesize through its configured endpoint');
    if (expectedCue === '[amused]') {
      assert.equal(spoken.input, 'Hello.');
      assert.match(spoken.instructions, /amusement/);
    } else {
      assert.equal(spoken.text ?? spoken.input, expectedCue ? '[laughs] Hello.' : 'Hello.');
      assert.equal(spoken.instructions, undefined);
    }
    assert.ok(inspectedRequest, "The playground host should emit the provider request");
    assert(completed, `${provider} did not reach the configured keyless endpoint`);
  } finally { clearTimeout(timeout); child.kill(); }
}
async function live(provider, model = 'fixture') {
  const duplex = model === 'gemini-live-duplex-1';
  const server = new WebSocketServer({ host: '127.0.0.1', port: 0 });
  await once(server, 'listening');
  let setup = false, input = false, result = false, video = false, cancelled = false;
  server.on('connection', socket => socket.on('message', bytes => {
    const value = JSON.parse(bytes);
    const send = value => socket.send(JSON.stringify(value));
    if (duplex) {
      switch (value.event_type) {
        case 'interaction.create':
          assert.equal(value.model, model);
          assert(!value.system_instruction.includes('keep_silent'));
          assert.deepEqual(value.tools.map(tool => tool.name), ['get_time', 'add']);
          setup = true;
          send({ event_type: 'interaction.created', interaction_id: 'session' });
          break;
        case 'input.video.append':
          assert.deepEqual(value, { event_type: 'input.video.append', mime_type: 'image/jpeg', data: '/9j/' });
          video = true;
          break;
        case 'input.audio.append':
          assert.deepEqual(Buffer.from(value.data, 'base64'), pcm);
          input = true;
          send({ event_type: 'function_call', call_id: 'sum', name: 'add', arguments: { a: 2, b: 3 } });
          break;
        case 'function_result':
          if (value.call_id === 'sum') {
            assert.equal(value.result, 5);
            assert.equal(value.is_error, false);
            send({ event_type: 'function_call', call_id: 'invalid', name: 'add', arguments: {} });
            break;
          }
          assert.equal(value.call_id, 'invalid');
          assert.equal(value.is_error, true);
          result = true;
          send({ event_type: 'output.audio.append', data: pcm.toString('base64') });
          break;
        case 'interaction.cancel':
          cancelled = true;
          break;
        default: assert.fail('Unexpected Duplex command');
      }
    } else if (value.setup || value.type === 'session.update') {
      setup = true;
      send(provider === 'google' ? { setupComplete: {} } : { type: 'session.updated', session: {} });
    } else if (value.realtimeInput?.video) {
      assert.deepEqual(value, { realtimeInput: { video: { mimeType: 'image/jpeg', data: '/9j/' } } });
      video = true;
    } else if (value.realtimeInput?.audio || value.type === 'input_audio_buffer.append') {
      input = true;
      const audio = value.realtimeInput?.audio;
      if (audio) assert.equal(audio.mimeType, 'audio/pcm;rate=16000');
      assert.equal(Buffer.from(audio?.data || value.audio, 'base64').length, pcm.length);
      if (provider === 'google') {
        send({ toolCall: { functionCalls: [{ id: 'sum', name: 'add', args: { a: 2, b: 3 } }] } });
      } else {
        send({ type: 'response.created', response: { id: 'r1' } });
        send({ type: 'response.done', response: { status: 'completed', output: [{ type: 'function_call', call_id: 'sum', name: 'add', arguments: '{"a":2,"b":3}' }] } });
      }
    } else if (value.toolResponse || value.item?.type === 'function_call_output') {
      result = true;
      if (provider === 'google') {
        assert.equal(value.toolResponse.functionResponses[0].response.result, 5);
        send({ serverContent: { modelTurn: { parts: [{ inlineData: { mimeType: 'audio/pcm;rate=24000', data: pcm.toString('base64') } }] }, turnComplete: true } });
      } else {
        assert.equal(JSON.parse(value.item.output), 5);
      }
    } else if (result && value.type === 'response.create') {
      send({ type: 'response.created', response: { id: 'r2' } });
      send({ type: 'response.output_audio.delta', item_id: 'voice', content_index: 0, delta: pcm.toString('base64') });
      send({ type: 'response.done', response: { status: 'completed', output: [] } });
    }
  }));
  const child = spawn(binary('cascade'), [], { env: { ...process.env, OPENAI_API_KEY: 'fixture', GOOGLE_API_KEY: 'fixture', AIWRAPPER_LIVE_ENDPOINT: `ws://127.0.0.1:${server.address().port}` }, stdio: ['pipe', 'pipe', 'pipe'] });
  child.stderr.resume();
  const timeout = setTimeout(() => child.kill(), 10_000);
  const closed = once(child, 'close');
  const send = value => child.stdin.write(JSON.stringify(value) + '\n');
  send({ live: true, offline: false, microphone: true, provider, model, voice: 'voice' });
  let heard = false, tool = false, forwarded = false;
  try {
    for await (const line of createInterface({ input: child.stdout })) {
      const packet = JSON.parse(line);
      assert.notEqual(packet.type, 'error', packet.message);
      if (packet.type === 'tool-result') tool = true;
      const event = packet.event;
      if (event?.state?.kind === 'connected') {
        assert.equal(event.state.inputSampleRate, provider === 'google' ? 16000 : 24000);
        assert.equal(event.state.continuousAudio, duplex);
        assert.equal(event.state.textInput, !duplex);
        assert.equal(event.state.frameReceipts, provider === 'google');
        if (provider === 'google') send({ type: 'image', data: '/9j/', mime: 'image/jpeg', id: 7, capturedAtMs: 231 });
        send({ type: 'audio', samples: [0, 1, 32767, -32768] });
      }
      if (event?.state?.kind === 'frame-forwarded') {
        assert.deepEqual(event.state, { kind: 'frame-forwarded', id: 7, capturedAtMs: 231, encodedBytes: 4 });
        forwarded = true;
      }
      if (event?.type === 'audio') {
        assert.deepEqual(event.frame.samples, [0, 1, 32767, -32768]);
        heard = true;
        send({ type: 'close' });
      }
    }
    await closed;
    assert.equal(forwarded, provider === 'google');
    assert.equal(video, forwarded);
    if (duplex) assert(cancelled);
    assert(setup && input && result && tool && heard, `${provider} live host did not complete`);
  } finally {
    clearTimeout(timeout); child.kill();
    for (const socket of server.clients) socket.terminate();
    await new Promise(resolve => server.close(resolve));
  }
}
async function gptLiveVideo(scenario) {
  let attempts = 0;
  const postsBefore = livePosts;
  const server = new WebSocketServer({
    server: http,
    verifyClient({ req }, done) {
      assert.equal(req.url, '/v1/live/sessions/live_123/attach');
      attempts++;
      if (scenario === 'unauthorized') return done(false, 401, 'secret fixture');
      if (scenario === 'unavailable' || (scenario === 'retry' && attempts === 1)) return done(false, 503);
      done(true);
    }
  });
  let finalized = false;
  let failure;
  server.on('connection', (socket, request) => {
    assert.equal(request.url, '/v1/live/sessions/live_123/attach');
    assert.equal(request.headers.authorization, 'Bearer fixture');
    socket.on('message', bytes => {
      assert.equal(JSON.parse(bytes).type, 'session.close');
      if (scenario === 'early-close') return socket.close();
      socket.send(JSON.stringify({ type: 'session.closed', usage: { seconds: 5 } }));
    });
    socket.send(JSON.stringify({ type: 'session.output_audio.delta', delta: pcm.toString('base64') }));
    socket.send(JSON.stringify({ type: 'session.output_transcript.delta', delta: 'Hello.' }));
  });
  const child = spawn(binary('cascade'), [], { env: { ...process.env, OPENAI_API_KEY: 'fixture',
    AIWRAPPER_LIVE_ENDPOINT: base.replace('http:', 'ws:') + '/live/sessions' } });
  const timeout = setTimeout(() => child.kill(), 10000);
  const closed = once(child, 'close');
  const sdp = 'v=0\r\nm=audio 9 UDP/TLS/RTP/SAVPF 111\r\nm=video 9 UDP/TLS/RTP/SAVPF 96\r\na=rtpmap:96 H264/90000\r\n';
  child.stdin.write(JSON.stringify({ live: true, offline: false, microphone: true, provider: 'openai',
    model: 'gpt-live-1.2', sdp }) + '\n');
  let connected = false;
  try {
    for await (const line of createInterface({input: child.stdout})) {
      const packet = JSON.parse(line);
      if (packet.type === 'error') failure = packet;
      if (packet.type === 'finalized') finalized = true;
      const e = packet.event;
      assert.notEqual(e?.type, 'audio', 'Reflected WebRTC audio must not play twice');
      if (e?.state?.kind === 'connected') {
        assert.equal(e.state.sdp, 'answer');
        assert.equal(e.state.finalizeOnClose, true);
        assert.equal(e.state.inputSampleRate, null);
        assert.equal(e.state.frameReceipts, false);
        connected = true;
      }
      if (e?.type === 'transcript' && e.text === 'Hello.') child.stdin.end('{"type":"close"}\n');
    }
    assert.equal((await closed)[0], scenario === 'retry' ? 0 : 1);
    assert.equal(livePosts - postsBefore, 1);
    assert.equal(attempts, {retry: 2, unavailable: 4, unauthorized: 1, 'early-close': 1}[scenario]);
    assert.equal(connected, scenario === 'retry' || scenario === 'early-close');
    assert.equal(finalized, scenario === 'retry');
    if (scenario === 'unauthorized') {
      assert.equal(failure.status, 401);
      assert.doesNotMatch(JSON.stringify(failure), /fixture|live_123/);
    } else if (scenario === 'unavailable') {
      assert.equal(failure.status, 503);
    } else if (scenario === 'early-close') {
      assert.match(failure.message, /session\.closed/);
    } else assert.equal(failure, undefined);
  } finally {
    clearTimeout(timeout);
    child.kill();
    for (const socket of server.clients) socket.terminate();
    server.close();
  }
}
try {
  assert.equal((await speech({ operation: 'transcribe', audio: pcm.toString('base64'), sampleRate: 24000 })).at(-1).text, 'Recorded speech.');
  for (const provider of ['openai', 'elevenlabs']) {
    const events = await speech({ operation: 'speak', provider, text: 'Hello', model: 'fixture', voice: 'voice' });
    assert.equal(events.at(-1).done, true);
    assert.deepEqual(Buffer.concat(events.filter(e => e.audio).map(e => Buffer.from(e.audio, 'base64'))), pcm);
  }
  assert.match((await speech({ operation: 'speak', provider: 'openai', text: 'fail', model: 'fixture', voice: 'voice' })).at(-1).error, /429.*fixture rate limit/);
  await localCascade('openai-compatible', 'openai');
  await localCascade('ollama', 'elevenlabs');
  await localCascade('openai-compatible', 'elevenlabs', 'eleven_v4_turbo', '[laughs]');
  await localCascade('openai-compatible', 'elevenlabs', 'eleven_v3', '[laughs]');
  await localCascade('openai-compatible', 'elevenlabs', 'eleven_flash_v2_5');
  await localCascade('openai-compatible', 'elevenlabs', 'eleven_v4_turbo_custom');
  await localCascade('openai-compatible', 'deepgram', 'aura-2-thalia-en');
  await localCascade('openai-compatible', 'openai', 'gpt-4o-mini-tts', '[amused]');
  await localCascade('openai-compatible', 'openai', 'gpt-4o-mini-tts', '', '');
  await localCascade('openai-compatible', 'openai', 'eleven_v3');
  await live('google', 'gemini-live-1');
  await live('google', 'gemini-live-duplex-1');
  await live('openai');
  await gptLiveVideo('retry');
  await gptLiveVideo('unauthorized');
  await gptLiveVideo('unavailable');
  await gptLiveVideo('early-close');
  console.log('Native media: transcription, speech, keyless Cascade endpoints, Ollama URL alias, live protocols, tools, PCM and errors passed.');
} finally { http.closeAllConnections(); http.close(); }
