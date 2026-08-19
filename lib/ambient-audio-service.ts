import { createAudioPlayer, setAudioModeAsync, type AudioPlayer } from "expo-audio";

let player: AudioPlayer | null = null;

/** Starts the bundled calm focus soundscape; a single player avoids overlapping audio across focus cycles. */
export async function startAmbientFocusAudio() {
  await setAudioModeAsync({ playsInSilentMode: true }).catch(() => undefined);
  if (!player) {
    player = createAudioPlayer(require("@/assets/audio/sound_evening.wav"));
    player.loop = true;
  }
  player.seekTo(0);
  player.play();
}

/** Pauses and releases focus ambience as soon as a rest period or screen exit begins. */
export function stopAmbientFocusAudio() {
  if (!player) return;
  player.pause();
  player.remove();
  player = null;
}
