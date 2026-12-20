import { useSyncExternalStore } from 'react';
import { ambientAudio } from '../../lib/ambientAudio';

export function SoundToggle({ className }: { className?: string }) {
  const playing = useSyncExternalStore(ambientAudio.subscribe, ambientAudio.isPlaying, () => false);
  return (
    <button
      type="button"
      className={className}
      aria-pressed={playing}
      onClick={ambientAudio.toggle}
      aria-label={playing ? 'Mute optional ambient lagoon sound' : 'Enable optional ambient lagoon sound'}
      title={playing ? 'Mute Living lagoon' : 'Listen to Living lagoon · Synthesised water, wind and rain'}
    >
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
        <path d="M3 9h4l5-4v14l-5-4H3z" />
        <path d={playing ? 'M16 8q4 4 0 8 M19 5q7 7 0 14' : 'm16 9 6 6m0-6-6 6'} />
      </svg>
    </button>
  );
}
