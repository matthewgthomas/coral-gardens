import sheet from '../../assets/field-sketches.webp';

const studies = {
  basket: [0, 0], house: [627, 0],
  leaves: [0, 418], tuber: [627, 418],
  garden: [0, 836], shore: [627, 836],
};

export type Sketch = keyof typeof studies;

// Six pen drawings share one sheet. Keep the illustrations independent of
// any text or references so they can also be used in the reading margins.
export function FieldSketch({ name }: { name: Sketch }) {
  const [x, y] = studies[name];
  return (
    <svg className="field-sketch" viewBox={`${x} ${y} 627 418`} aria-hidden="true" overflow="hidden">
      <image href={sheet} width="1254" height="1254" />
    </svg>
  );
}
