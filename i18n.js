// Two languages, English native. Every visible string comes from here, except
// the pins and the Indonesian LCD text, which are hardware and stay as they are.

const EN = {
  'app.title': 'Demo flasher',
  'app.subtitle': '{n} demos with firmware',
  'lang.group': 'Language',

  'connect': 'Connect board',
  'disconnect': 'Disconnect',
  'port.none': 'No port',
  'port.open': 'Port open (vendor {v})',
  'port.unplugged': 'Board unplugged',
  'port.noSerial': 'This browser has no Web Serial. Use Chrome or Edge.',
  'port.error': 'Could not open the port: {m}',

  'demos': 'Demos',
  'preview': 'Preview',
  'replay': 'Play again',
  'connections': 'Connections for this demo',
  'flash': 'Flash to board',
  'hint.connect': 'Connect the board first.',
  'hint.overwrite': 'Writes over whatever is on the board now.',
  'hint.noFirmware': 'This demo has no firmware yet.',

  'empty.lead': 'Pick a demo on the left to see it run.',
  'empty.hint': 'Connect the board once, then flash any demo from here.',

  'status.ready': 'Ready',
  'status.missing': 'No firmware',
  'status.busy': 'Flashing',
  'status.done': 'Flash complete',
  'status.fail': 'Flash failed',
  'status.resetting': 'Resetting the board…',
  'status.writing': 'Writing {p}% ({d} of {t} bytes)',

  'log.flashing': 'Flashing {slug}.',
  'log.done': 'Done. The board is running the new demo.',
  'log.missing': 'Firmware missing for demo {id}. Run the build script.',

  'lcd.label': '1602 LCD',
  'mock.label': 'Preview of demo {id}: {title}. {what}',

  'flash.noPort': 'No board connected.',
  'flash.portOpen': 'Port open at {baud} baud.',
  'flash.stopped': 'The board stopped answering. Check the cable and the port.',
  'flash.rejected': 'The board rejected a command ({a} {b}).',
  'flash.noAnswer': 'The board did not answer. Press reset once, or close any other program using the port.',
  'flash.noSignature': 'Could not read the chip signature.',
  'flash.wrongChip': 'The chip reported signature {sig}, not ATmega328P (1e 95 0f). Nothing was written.',
  'flash.oldBootloader': 'No answer at 115200, trying 57600 for an older bootloader.',
  'flash.signatureOk': 'Signature ok: ATmega328P.',
  'flash.bytes': '{total} bytes, {pages} pages.',
  'flash.complete': 'Flash complete. The board restarts on its own.',
  'flash.disconnected': 'The board disconnected during the flash.',
  'flash.emptyFile': 'The firmware file is empty.',
  'flash.notHex': 'Not an Intel HEX file: {line}',
  'flash.badHex': 'The firmware file is not valid hex.',
  'flash.corrupt': 'The firmware file is corrupt (checksum mismatch).',
};

const ID = {
  'app.title': 'Flasher demo',
  'app.subtitle': '{n} demo dengan firmware',
  'lang.group': 'Bahasa',

  'connect': 'Hubungkan board',
  'disconnect': 'Putuskan',
  'port.none': 'Tidak ada port',
  'port.open': 'Port terbuka (vendor {v})',
  'port.unplugged': 'Board terlepas',
  'port.noSerial': 'Browser ini tidak punya Web Serial. Gunakan Chrome atau Edge.',
  'port.error': 'Tidak bisa membuka port: {m}',

  'demos': 'Daftar demo',
  'preview': 'Pratinjau',
  'replay': 'Putar ulang',
  'connections': 'Koneksi untuk demo ini',
  'flash': 'Flash ke board',
  'hint.connect': 'Hubungkan board dulu.',
  'hint.overwrite': 'Menimpa program yang sedang ada di board.',
  'hint.noFirmware': 'Demo ini belum punya firmware.',

  'empty.lead': 'Pilih demo di kiri untuk melihatnya berjalan.',
  'empty.hint': 'Hubungkan board sekali, lalu flash demo mana pun dari sini.',

  'status.ready': 'Siap',
  'status.missing': 'Tanpa firmware',
  'status.busy': 'Sedang flash',
  'status.done': 'Flash selesai',
  'status.fail': 'Flash gagal',
  'status.resetting': 'Mereset board…',
  'status.writing': 'Menulis {p}% ({d} dari {t} byte)',

  'log.flashing': 'Mem-flash {slug}.',
  'log.done': 'Selesai. Board menjalankan demo baru.',
  'log.missing': 'Firmware demo {id} tidak ada. Jalankan skrip build.',

  'lcd.label': 'LCD 1602',
  'mock.label': 'Pratinjau demo {id}: {title}. {what}',

  'flash.noPort': 'Belum ada board terhubung.',
  'flash.portOpen': 'Port terbuka pada {baud} baud.',
  'flash.stopped': 'Board berhenti menjawab. Periksa kabel dan port.',
  'flash.rejected': 'Board menolak perintah ({a} {b}).',
  'flash.noAnswer': 'Board tidak menjawab. Tekan reset sekali, atau tutup program lain yang memakai port.',
  'flash.noSignature': 'Tidak bisa membaca signature chip.',
  'flash.wrongChip': 'Chip melaporkan signature {sig}, bukan ATmega328P (1e 95 0f). Tidak ada yang ditulis.',
  'flash.oldBootloader': 'Tidak ada jawaban di 115200, mencoba 57600 untuk bootloader lama.',
  'flash.signatureOk': 'Signature cocok: ATmega328P.',
  'flash.bytes': '{total} byte, {pages} halaman.',
  'flash.complete': 'Flash selesai. Board restart sendiri.',
  'flash.disconnected': 'Board terlepas saat proses flash.',
  'flash.emptyFile': 'File firmware kosong.',
  'flash.notHex': 'Bukan file Intel HEX: {line}',
  'flash.badHex': 'File firmware bukan hex yang valid.',
  'flash.corrupt': 'File firmware rusak (checksum tidak cocok).',
};

// Demo titles and descriptions. Keys match demos.js ids.
const DEMO_ID = {
  '01': {
    title: 'Tiga LED berurutan',
    what: 'Menyalakan D4, lalu D3, lalu D2, masing-masing sepuluh kali, lalu mengulang.',
  },
  '02': {
    title: 'Buzzer nyala dan mati',
    what: 'Membunyikan buzzer satu detik, diam satu detik, lalu mengulang.',
  },
  '03': {
    title: 'Sensor rintangan IR',
    what: 'Saat sensor IR melihat objek, LED menyala.',
  },
  '04': {
    title: 'Peringatan hujan',
    what: 'Menyalakan LED saat sensor hujan membaca rendah, yang umumnya terjadi ketika basah. Cek langsung di meja.',
  },
  '05': {
    title: 'Sentuh untuk menyalakan',
    what: 'Menyalakan LED selama pad sentuh ditekan.',
  },
  '06': {
    title: 'Peringatan suhu panas',
    what: 'Membaca DHT11 dan mengedipkan LED lima kali saat suhu melewati 29 °C. Nilainya juga dikirim ke serial.',
  },
  '07': {
    title: 'Saklar jarak',
    what: 'Mengukur jarak dengan HC-SR04. Di atas 50 cm LED mati, lebih dekat dari itu LED menyala.',
  },
  '08': {
    title: 'Gerakan servo',
    what: 'Menggerakkan servo ke 90°, lalu bolak-balik antara 0° dan 90° tiap detik.',
    mismatch: 'Mem-flash demo ini menjalankan kode jarak dari demo 07, bukan gerakan servo.',
  },
  '09': {
    title: 'Pesan LCD bergantian',
    what: 'Bergantian menampilkan dua pesan di LCD 16x2 pada alamat 0x27.',
  },
  '10': {
    title: 'Zona suhu',
    what: 'Membaca DHT11, menampilkan suhu, menyebut zonanya, dan menyalakan satu dari tiga LED.',
    note: 'Di bawah 29 °C menampilkan DINGIN, tepat 29 menampilkan NORMAL, di atas 30 menampilkan PANAS. Nilai di antaranya tidak menyalakan LED.',
  },
  '11': {
    title: 'Jemuran, uji tampilan',
    what: 'Hanya uji tampilan. Menampilkan CUACA CERAH dengan servo terbuka, atau MENDUNG dengan servo tertutup. Tidak membaca sensor.',
    mismatch: 'Mem-flash demo ini menjalankan kode suhu dari demo 10, bukan uji tampilan.',
  },
  '12': {
    title: 'Jemuran, sensor hujan',
    what: 'Hanya membaca sensor hujan di D10. Basah menutup penutup, kering membukanya lagi.',
  },
  '13': {
    title: 'Jemuran, hujan dan cahaya',
    what: 'Dua sensor yang sama seperti demo 12. Hujan saat gelap menutup penutup, tetapi dua keadaan di antaranya membiarkan posisinya dan mengatakannya: JEMURAN STADY.',
    note: 'STADY berarti penutup bertahan di posisi terakhir. Saat HUJAN CERAH dan MENDUNG penutup tidak bergerak, jadi setelah hujan menutupnya, cuaca terang tidak membukanya lagi.',
  },
  '14': {
    title: 'Jemuran, tombol sentuh',
    what: 'Menyentuh pad membuat jemuran berganti antara terbuka dan tertutup.',
  },
  '15': {
    title: 'Jarak parkir',
    what: 'Menyebut jarak di LCD: JAUH di atas 30 cm, SEDANG antara 5 dan 30, DEKAT di bawah 5. Buzzer makin cepat saat makin dekat.',
  },
};

// Part names as they appear in the connection table. Repeated across demos, so
// they are keyed by the English name rather than per demo.
const PARTS_ID = {
  'IR sensor': 'Sensor IR',
  'Rain sensor': 'Sensor hujan',
  'Light sensor': 'Sensor cahaya',
  'Touch pad': 'Pad sentuh',
  'DHT11': 'DHT11',
  'HC-SR04': 'HC-SR04',
  'Servo': 'Servo',
  'LED': 'LED',
  '3 LEDs': '3 LED',
  'Buzzer': 'Buzzer',
  'Status LED': 'LED status',
  'LCD, I2C': 'LCD, I2C',
};

const TABLES = { en: EN, id: ID };

export const LANGS = [
  { code: 'en', short: 'EN' },
  { code: 'id', short: 'ID' },
];

let current = 'en';

export function getLang() {
  return current;
}

export function setLang(code) {
  if (!TABLES[code]) return;
  current = code;
  try {
    localStorage.setItem('demo-flasher-lang', code);
  } catch {
    // storage can be blocked; the choice then lasts for this page only
  }
  document.documentElement.lang = code === 'id' ? 'id' : 'en';
}

export function initLang() {
  let saved = null;
  try {
    saved = localStorage.getItem('demo-flasher-lang');
  } catch {
    saved = null;
  }
  // English is the default, and the fallback when nothing is stored.
  setLang(saved === 'id' ? 'id' : 'en');
}

export function t(key, vars) {
  const table = TABLES[current] ?? EN;
  const text = table[key] ?? EN[key] ?? key;
  if (!vars) return text;
  return text.replace(/\{(\w+)\}/g, (match, name) => (name in vars ? String(vars[name]) : match));
}

export function demoText(demo, field) {
  if (current === 'id') {
    const translated = DEMO_ID[demo.id]?.[field];
    if (translated) return translated;
  }
  return demo[field];
}

export function partName(name) {
  if (current === 'id') return PARTS_ID[name] ?? name;
  return name;
}

// The flasher raises its own errors, so it gets the same strings it would throw.
export function flashMessages() {
  return {
    noPort: t('flash.noPort'),
    portOpen: (baud) => t('flash.portOpen', { baud }),
    stopped: t('flash.stopped'),
    rejected: (a, b) => t('flash.rejected', { a, b }),
    noAnswer: t('flash.noAnswer'),
    noSignature: t('flash.noSignature'),
    wrongChip: (sig) => t('flash.wrongChip', { sig }),
    oldBootloader: t('flash.oldBootloader'),
    signatureOk: t('flash.signatureOk'),
    bytes: (total, pages) => t('flash.bytes', { total, pages }),
    complete: t('flash.complete'),
    disconnected: t('flash.disconnected'),
    emptyFile: t('flash.emptyFile'),
    notHex: (line) => t('flash.notHex', { line }),
    badHex: t('flash.badHex'),
    corrupt: t('flash.corrupt'),
  };
}
