// STK500 over Web Serial, enough of it to write flash on an Uno running Optiboot.
// Protocol reference: Arduino STK500 communication protocol, avrdude stk500.c.

const STK = Object.freeze({
  OK: 0x10,
  INSYNC: 0x14,
  CRC_EOP: 0x20,
  GET_SYNC: 0x30,
  ENTER_PROGMODE: 0x50,
  LEAVE_PROGMODE: 0x51,
  LOAD_ADDRESS: 0x55,
  PROG_PAGE: 0x64,
  READ_SIGNATURE: 0x75,
  FLASH: 0x46,
});

const PAGE_SIZE = 128;
const SIGNATURE_328P = [0x1e, 0x95, 0x0f];

export class FlashError extends Error {}

const DEFAULT_MESSAGES = {
  stopped: 'The board stopped answering. Check the cable and the port.',
  rejected: (a, b) => `The board rejected a command (${a} ${b}).`,
  noAnswer: 'The board did not answer. Press reset once, or close any other program using the port.',
  noSignature: 'Could not read the chip signature.',
  wrongChip: (sig) => `The chip reported signature ${sig}, not ATmega328P (1e 95 0f). Nothing was written.`,
  oldBootloader: 'No answer at 115200, trying 57600 for an older bootloader.',
  signatureOk: 'Signature ok: ATmega328P.',
  bytes: (total, pages) => `${total} bytes, ${pages} pages.`,
  complete: 'Flash complete. The board restarts on its own.',
  disconnected: 'The board disconnected during the flash.',
  portOpen: (baud) => `Port open at ${baud} baud.`,
  emptyFile: 'The firmware file is empty.',
  notHex: (line) => `Not an Intel HEX file: ${line}`,
  badHex: 'The firmware file is not valid hex.',
  corrupt: 'The firmware file is corrupt (checksum mismatch).',
};


const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

export function parseIntelHex(text, m = DEFAULT_MESSAGES) {
  let upper = 0;
  let max = 0;
  const pieces = [];

  for (const rawLine of text.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line) continue;
    if (!line.startsWith(':')) throw new FlashError(m.notHex(line.slice(0, 20)));

    const bytes = [];
    for (let i = 1; i + 1 < line.length; i += 2) bytes.push(parseInt(line.slice(i, i + 2), 16));
    if (bytes.some(Number.isNaN)) throw new FlashError(m.badHex);

    const sum = bytes.reduce((a, b) => (a + b) & 0xff, 0);
    if (sum !== 0) throw new FlashError(m.corrupt);

    const len = bytes[0];
    const offset = (bytes[1] << 8) | bytes[2];
    const type = bytes[3];
    const data = bytes.slice(4, 4 + len);

    if (type === 0x00) {
      const base = upper + offset;
      pieces.push({ at: base, data });
      max = Math.max(max, base + data.length);
    } else if (type === 0x01) {
      break;
    } else if (type === 0x04) {
      upper = ((data[0] << 8) | data[1]) * 0x10000;
    } else if (type === 0x02) {
      upper = ((data[0] << 8) | data[1]) * 16;
    }
  }

  if (!pieces.length) throw new FlashError(m.emptyFile);

  const firmware = new Uint8Array(max).fill(0xff);
  for (const piece of pieces) firmware.set(piece.data, piece.at);
  return firmware;
}

/**
 * Flashes one Arduino Uno. Call connect() once, then flash() per demo.
 * The port is kept open between flashes so a second demo does not need another permission prompt.
 */
export class UnoFlasher {
  constructor(port, { onProgress = () => {}, onLog = () => {}, messages = {} } = {}) {
    this.m = { ...DEFAULT_MESSAGES, ...messages };
    this.port = port;
    this.onProgress = onProgress;
    this.onLog = onLog;
    this.buffer = [];
    this.reader = null;
    this.writer = null;
    this.pump = null;
    this.stopped = true;
    this.open = false;
    this.buffer = [];
  }

  async connect(baudRate = 115200) {
    if (!this.open) {
      await this.port.open({ baudRate, bufferSize: 4096 });
      this.reader = this.port.readable.getReader();
      this.writer = this.port.writable.getWriter();
      this.open = true;
      this.stopped = false;
      // One reader for the session. A second concurrent reader.read() on the same
      // stream throws, so nothing else reads it.
      this.pump = (async () => {
        try {
          while (!this.stopped) {
            const { value, done } = await this.reader.read();
            if (done) break;
            if (value) for (const byte of value) this.buffer.push(byte);
          }
        } catch {
          // cancelled on disconnect
        }
      })();
    }
    this.onLog(this.m.portOpen(baudRate));
  }

  async disconnect() {
    this.stopped = true;
    try { await this.reader?.cancel(); } catch {}
    try { await this.pump; } catch {}
    try { this.reader?.releaseLock(); } catch {}
    try { this.writer?.releaseLock(); } catch {}
    try { if (this.port.readable || this.port.writable) await this.port.close(); } catch {}
    this.reader = null;
    this.writer = null;
    this.pump = null;
    this.open = false;
  }

  async #read(count, timeoutMs = 2000) {
    const deadline = performance.now() + timeoutMs;
    while (this.buffer.length < count) {
      if (performance.now() > deadline) throw new FlashError(this.m.stopped);
      await sleep(4);
    }
    return this.buffer.splice(0, count);
  }

  async #write(bytes) {
    await this.writer.write(new Uint8Array(bytes));
  }

  #dropInput() {
    this.buffer.length = 0;
  }

  // Reads until the sequence shows up, dropping anything in between. The link has
  // no framing, so a late answer from an earlier command lands in the same stream;
  // matching on the marker is how the conversation gets back in step.
  async #scan(sequence, timeoutMs = 2000) {
    const deadline = performance.now() + timeoutMs;
    let at = 0;
    while (performance.now() < deadline) {
      if (!this.buffer.length) {
        await sleep(4);
        continue;
      }
      const byte = this.buffer.shift();
      if (byte === sequence[at]) {
        at += 1;
        if (at === sequence.length) return;
      } else {
        at = byte === sequence[0] ? 1 : 0;
      }
    }
    throw new FlashError(this.m.stopped);
  }

  async #expectOk() {
    await this.#scan([STK.INSYNC]);
    const [status] = await this.#read(1);
    if (status !== STK.OK) {
      throw new FlashError(this.m.rejected(STK.INSYNC.toString(16), status.toString(16)));
    }
  }

  async #reset() {
    // Optiboot listens for about a second after reset, so the sync has to land inside that window.
    await this.port.setSignals({ dataTerminalReady: false, requestToSend: false });
    await sleep(250);
    await this.port.setSignals({ dataTerminalReady: true, requestToSend: true });
    await sleep(50);
    this.#dropInput();
  }

  async #sync() {
    this.#dropInput();
    for (let attempt = 0; attempt < 40; attempt++) {
      try {
        await this.#write([STK.GET_SYNC, STK.CRC_EOP]);
        await this.#scan([STK.INSYNC, STK.OK], 250);
        return;
      } catch {
        // No answer yet: the board may still be starting the bootloader.
      }
      await sleep(50);
    }
    throw new FlashError(this.m.noAnswer);
  }

  async #signature() {
    this.#dropInput();
    await this.#write([STK.READ_SIGNATURE, STK.CRC_EOP]);
    await this.#scan([STK.INSYNC], 2500);
    const tail = await this.#read(4, 2500);
    // Optiboot answers INSYNC, signature, OK; the STK500 document has INSYNC, OK,
    // signature. Both are in the field, so take the three bytes next to the marker.
    if (tail[3] === STK.OK) return tail.slice(0, 3);
    if (tail[0] === STK.OK) return tail.slice(1);
    throw new FlashError(this.m.noSignature);
  }

  async flash(firmware) {
    if (!this.open) await this.connect();

    let signature = null;
    for (const baudRate of [115200, 57600]) {
      let synced = false;
      try {
        if (baudRate !== 115200) {
          this.onLog(this.m.oldBootloader);
          await this.disconnect();
          await this.connect(baudRate);
        }
        await this.#reset();
        await this.#sync();
        synced = true;
        signature = await this.#signature();
        break;
      } catch (error) {
        // The baud rate is only a guess, so try the other one when nothing answered
        // at all. An answer that came back wrong will not improve at another speed.
        if (synced || baudRate === 57600) throw error;
      }
    }

    if (!signature.every((v, i) => v === SIGNATURE_328P[i])) {
      const hex = signature.map((v) => v.toString(16).padStart(2, '0')).join(' ');
      throw new FlashError(this.m.wrongChip(hex));
    }
    this.onLog(this.m.signatureOk);

    await this.#write([STK.ENTER_PROGMODE, STK.CRC_EOP]);
    await this.#expectOk();

    const total = firmware.length;
    const pages = Math.ceil(total / PAGE_SIZE);
    this.onLog(this.m.bytes(total, pages));

    for (let page = 0; page < pages; page++) {
      const start = page * PAGE_SIZE;
      const chunk = new Uint8Array(PAGE_SIZE).fill(0xff);
      chunk.set(firmware.subarray(start, Math.min(start + PAGE_SIZE, total)));

      const wordAddress = start >> 1;
      await this.#write([STK.LOAD_ADDRESS, wordAddress & 0xff, (wordAddress >> 8) & 0xff, STK.CRC_EOP]);
      await this.#expectOk();

      await this.#write([STK.PROG_PAGE, PAGE_SIZE >> 8, PAGE_SIZE & 0xff, STK.FLASH, ...chunk, STK.CRC_EOP]);
      await this.#expectOk();

      this.onProgress(Math.min(start + PAGE_SIZE, total), total);
    }

    await this.#write([STK.LEAVE_PROGMODE, STK.CRC_EOP]);
    await this.#expectOk();
    this.onLog(this.m.complete);
  }
}
