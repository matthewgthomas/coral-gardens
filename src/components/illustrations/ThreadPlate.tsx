import { useState } from 'react';
import { plates } from './plates';
import './ThreadPlate.css';

export type Thread = { id: string; term: string; label: string };

interface Props {
  scene: string;
  name: string;
  choices: Thread[];
  selected: string | null;
  onChoose: (id: string) => void;
  inspect?: boolean;
}

export function ThreadPlate({ scene, name, choices, selected, onChoose, inspect }: Props) {
  const [close, setClose] = useState(false);
  const [touched, setTouched] = useState(false);
  const plate = plates[scene];
  return <figure className="thread-plate" data-scene={scene}>
    <div className="thread-study">
      <div className="thread-image" data-detail={close}>
        <img src={plate.src} alt={plate.alt} />
      </div>
      <svg className="thread-lines" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
        {choices.map(({ id }, i) => {
          const y = (i + .5) * 100 / choices.length;
          return <path key={id} d={`M0 50 C42 50 42 ${y} 100 ${y}`} pathLength={1}
            data-current={id === selected} data-draw={touched && id === selected} />;
        })}
      </svg>
      <div className="thread-choices" role="group" aria-label={name}>
        {choices.map(({ id, term, label }) =>
          <button key={id} aria-pressed={id === selected}
            onClick={() => { setTouched(true); onChoose(id); }}>
            <i>{term}</i><span>{label}</span>
          </button>)}
      </div>
    </div>
    <figcaption>
      {inspect && <button className="atlas-study__action" aria-pressed={close} onClick={() => setClose(!close)}>
        {close ? 'See the whole storehouse' : 'Inspect the stored yams'}
      </button>}
      Interpretive illustration made with AI
    </figcaption>
  </figure>;
}
