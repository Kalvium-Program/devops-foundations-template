'use strict';

// Training preview only: this does not ring a bell, schedule a job or touch hardware.
const hourText = process.env.RING_HOUR;
const hour = Number(hourText);
if (!/^(?:[01]?[0-9]|2[0-3])$/.test(hourText ?? '') || !Number.isInteger(hour)) {
  console.error('RING_HOUR must be a whole hour from 0 to 23 (24-hour clock).');
  process.exitCode = 1;
} else {
  const selectedTime = `${String(hour).padStart(2, '0')}:00`;
  console.log(`Bell preview · PID ${process.pid} · RING_HOUR=${hour}`);
  console.log(`Next ring: ${selectedTime}`);
  console.log('Preview only. No bell rings. Press Ctrl+C to stop.');
  // Keep the process alive for the stop/restart exercise. No periodic work is done.
  process.stdin.resume();
}
