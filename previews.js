// What each demo looks like on the bench. Part ids are referenced by the frames,
// and the timings follow the delays in the generated sketches.

export const LED_COLORS = {
  red: '#d9483f',
  green: '#57a86b',
  amber: '#d8a63a',
};

export const PREVIEWS = {
  '01': {
    parts: [
      { id: 'a', kind: 'led', color: 'red', pin: 'D4' },
      { id: 'b', kind: 'led', color: 'green', pin: 'D3' },
      { id: 'c', kind: 'led', color: 'amber', pin: 'D2' },
    ],
    frames: [
      { dur: 220, on: ['a'] },
      { dur: 220, on: ['b'] },
      { dur: 220, on: ['c'] },
    ],
  },

  '02': {
    parts: [{ id: 'bz', kind: 'buzzer', pin: 'D13' }],
    frames: [
      { dur: 1000, on: ['bz'] },
      { dur: 1000, on: [] },
    ],
  },

  '03': {
    parts: [
      { id: 'ir', kind: 'ir', pin: 'D12' },
      { id: 'led', kind: 'led', color: 'amber', pin: 'D13', arrow: true },
    ],
    frames: [
      { dur: 1900, on: [], blocked: false },
      { dur: 1900, on: ['ir', 'led'], blocked: true },
    ],
  },

  '04': {
    parts: [
      { id: 'rain', kind: 'rain', pin: 'D10' },
      { id: 'led', kind: 'led', color: 'red', pin: 'D13', arrow: true },
    ],
    frames: [
      { dur: 1800, on: [] },
      { dur: 2000, on: ['rain', 'led'] },
    ],
  },

  '05': {
    parts: [
      { id: 'touch', kind: 'touch', pin: 'D11' },
      { id: 'led', kind: 'led', color: 'green', pin: 'D13', arrow: true },
    ],
    frames: [
      { dur: 1300, on: [] },
      { dur: 1500, on: ['touch', 'led'] },
    ],
  },

  '06': {
    parts: [
      { id: 'dht', kind: 'dht', pin: 'A3' },
      { id: 'led', kind: 'led', color: 'red', pin: 'D13', arrow: true },
    ],
    frames: [
      { dur: 1400, on: ['dht'], readout: '27 °C' },
      { dur: 160, on: ['dht', 'led'], readout: '31 °C' },
      { dur: 160, on: ['dht'], readout: '31 °C' },
      { dur: 160, on: ['dht', 'led'], readout: '31 °C' },
      { dur: 160, on: ['dht'], readout: '31 °C' },
      { dur: 160, on: ['dht', 'led'], readout: '31 °C' },
      { dur: 160, on: ['dht'], readout: '31 °C' },
      { dur: 160, on: ['dht', 'led'], readout: '31 °C' },
      { dur: 160, on: ['dht'], readout: '31 °C' },
      { dur: 160, on: ['dht', 'led'], readout: '31 °C' },
      { dur: 900, on: ['dht'], readout: '31 °C' },
    ],
  },

  '07': {
    parts: [
      { id: 'sonic', kind: 'sonic', pin: 'D6 D7' },
      { id: 'led', kind: 'led', color: 'amber', pin: 'D13', arrow: true },
    ],
    frames: [
      { dur: 2200, on: ['sonic'], distance: 80 },
      { dur: 2200, on: ['sonic', 'led'], distance: 20 },
    ],
  },

  '08': {
    parts: [{ id: 'servo', kind: 'servo', pin: 'D9' }],
    frames: [
      { dur: 700, on: ['servo'], angle: 90 },
      { dur: 900, on: ['servo'], angle: 0 },
      { dur: 900, on: ['servo'], angle: 90 },
    ],
  },

  '09': {
    parts: [{ id: 'lcd', kind: 'lcd' }],
    frames: [
      { dur: 2200, lines: ['MINI SMART HOME', 'BY CNC'] },
      { dur: 2200, lines: ['MONSTERCHIP', 'INDONESIA'] },
    ],
  },

  '10': {
    parts: [
      { id: 'dht', kind: 'dht', pin: 'A3' },
      { id: 'lcd', kind: 'lcd' },
      { id: 'd4', kind: 'led', color: 'green', pin: 'D4' },
      { id: 'd3', kind: 'led', color: 'amber', pin: 'D3' },
      { id: 'd2', kind: 'led', color: 'red', pin: 'D2' },
    ],
    frames: [
      { dur: 2000, on: ['dht', 'd4'], lines: ['SUHU INI : 27', '--SUHU DINGIN--'] },
      { dur: 2000, on: ['dht', 'd3'], lines: ['SUHU INI : 29', '--SUHU NORMAL--'] },
      { dur: 2000, on: ['dht', 'd2'], lines: ['SUHU INI : 31', '---SUHU PANAS---'] },
    ],
  },

  '11': {
    parts: [
      { id: 'lcd', kind: 'lcd' },
      { id: 'servo', kind: 'servo', pin: 'D9' },
      { id: 'bz', kind: 'buzzer', pin: 'D13' },
    ],
    frames: [
      { dur: 2400, on: ['lcd'], angle: 0, lines: ['STATUS JEMURAN:', 'JEMURAN TERBUKA'] },
      { dur: 2400, on: ['lcd', 'bz'], angle: 90, lines: ['STATUS JEMURAN:', 'JEMURAN TERTUTUP'] },
    ],
  },

  '12': {
    parts: [
      { id: 'rain', kind: 'rain', pin: 'D10' },
      { id: 'lcd', kind: 'lcd' },
      { id: 'd2', kind: 'led', color: 'red', pin: 'D2' },
      { id: 'd3', kind: 'led', color: 'amber', pin: 'D3' },
      { id: 'd4', kind: 'led', color: 'green', pin: 'D4' },
      { id: 'd13', kind: 'led', color: 'green', pin: 'D13' },
      { id: 'servo', kind: 'servo', pin: 'D9' },
    ],
    frames: [
      { dur: 1800, on: ['d4'], angle: 0, lines: ['---CUACA CERAH---', 'JEMURAN DI BUKA-'] },
      { dur: 200, on: ['rain', 'd2', 'd13'], angle: 90, lines: ['--TURUN HUJAN--', 'JEMURAN DI TUTUP'] },
      { dur: 200, on: ['rain', 'd2'], angle: 90, lines: ['--TURUN HUJAN--', 'JEMURAN DI TUTUP'] },
      { dur: 200, on: ['rain', 'd2', 'd13'], angle: 90, lines: ['--TURUN HUJAN--', 'JEMURAN DI TUTUP'] },
      { dur: 200, on: ['rain', 'd2'], angle: 90, lines: ['--TURUN HUJAN--', 'JEMURAN DI TUTUP'] },
      { dur: 200, on: ['rain', 'd2', 'd13'], angle: 90, lines: ['--TURUN HUJAN--', 'JEMURAN DI TUTUP'] },
      { dur: 1600, on: ['rain', 'd2'], angle: 90, lines: ['--TURUN HUJAN--', 'JEMURAN DI TUTUP'] },
      { dur: 1800, on: ['d4'], angle: 0, lines: ['---CUACA CERAH---', 'JEMURAN DI BUKA-'] },
    ],
  },

  '13': {
    parts: [
      { id: 'rain', kind: 'rain', pin: 'D10' },
      { id: 'light', kind: 'light', pin: 'D12' },
      { id: 'lcd', kind: 'lcd' },
      { id: 'd2', kind: 'led', color: 'red', pin: 'D2' },
      { id: 'd3', kind: 'led', color: 'amber', pin: 'D3' },
      { id: 'd4', kind: 'led', color: 'green', pin: 'D4' },
      { id: 'd13', kind: 'led', color: 'green', pin: 'D13' },
      { id: 'servo', kind: 'servo', pin: 'D9' },
    ],
    frames: [
      { dur: 1400, on: ['light', 'd4'], angle: 0, lines: ['---CUACA CERAH---', 'JEMURAN DI BUKA-'] },
      { dur: 1100, on: ['d3'], angle: 0, lines: ['-CUACA MENDUNG--', '--JEMURAN STADY--'] },
      { dur: 200, on: ['rain', 'd2', 'd13'], angle: 90, lines: ['--TURUN HUJAN--', 'JEMURAN DI TUTUP'] },
      { dur: 200, on: ['rain', 'd2'], angle: 90, lines: ['--TURUN HUJAN--', 'JEMURAN DI TUTUP'] },
      { dur: 200, on: ['rain', 'd2', 'd13'], angle: 90, lines: ['--TURUN HUJAN--', 'JEMURAN DI TUTUP'] },
      { dur: 200, on: ['rain', 'd2'], angle: 90, lines: ['--TURUN HUJAN--', 'JEMURAN DI TUTUP'] },
      { dur: 200, on: ['rain', 'd2', 'd13'], angle: 90, lines: ['--TURUN HUJAN--', 'JEMURAN DI TUTUP'] },
      { dur: 1100, on: ['rain', 'd2'], angle: 90, lines: ['--TURUN HUJAN--', 'JEMURAN DI TUTUP'] },
      { dur: 1700, on: ['light', 'd3'], angle: 90, lines: ['HUJAN CERAH', '--JEMURAN STADY--'] },
      { dur: 1600, on: ['light', 'd4'], angle: 0, lines: ['---CUACA CERAH---', 'JEMURAN DI BUKA-'] },
    ],
  },

  '14': {
    parts: [
      { id: 'touch', kind: 'touch', pin: 'D11' },
      { id: 'lcd', kind: 'lcd' },
      { id: 'servo', kind: 'servo', pin: 'D9' },
    ],
    frames: [
      { dur: 2000, on: ['lcd'], angle: 0, lines: ['STATUS JEMURAN:', 'JEMURAN TERBUKA'] },
      { dur: 700, on: ['touch'], angle: 0, lines: ['STATUS JEMURAN:', 'JEMURAN TERBUKA'] },
      { dur: 2000, on: ['lcd'], angle: 90, lines: ['STATUS JEMURAN:', 'JEMURAN TERTUTUP'] },
      { dur: 700, on: ['touch'], angle: 90, lines: ['STATUS JEMURAN:', 'JEMURAN TERTUTUP'] },
    ],
  },

  '15': {
    parts: [
      { id: 'sonic', kind: 'sonic', pin: 'D6 D7' },
      { id: 'lcd', kind: 'lcd' },
      { id: 'd2', kind: 'led', color: 'green', pin: 'D2' },
      { id: 'd3', kind: 'led', color: 'amber', pin: 'D3' },
      { id: 'd4', kind: 'led', color: 'red', pin: 'D4' },
      { id: 'bz', kind: 'buzzer', pin: 'D13' },
    ],
    frames: [
      { dur: 2600, on: ['sonic', 'd2'], distance: 72, lines: ['JARAK PARKIR:', 'JAUH------------'] },
      { dur: 2600, on: ['sonic', 'd3'], distance: 18, lines: ['JARAK PARKIR:', 'SEDANG------'] },
      { dur: 2600, on: ['sonic', 'd4', 'bz'], distance: 3, lines: ['JARAK PARKIR:', 'DEKAT------'] },
    ],
  },
};
