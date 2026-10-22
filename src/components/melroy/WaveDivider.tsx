type Tone = "blush" | "mint" | "ivory";

type Props = {
  /** Colour of the section ABOVE the wave. */
  from: Tone;
  /** Colour of the section BELOW the wave. */
  to: Tone;
  /** Mirror the curve so consecutive dividers don't look repeated. */
  flip?: boolean;
};

const CURVE =
  "M0,64 C180,12 330,112 600,66 C860,22 1010,104 1190,58 C1300,30 1380,40 1440,52";

export default function WaveDivider({ from, to, flip = false }: Props) {
  return (
    <div
      className={`wave wave--from-${from} wave--to-${to}${flip ? " wave--flip" : ""}`}
      aria-hidden="true"
    >
      <svg viewBox="0 0 1440 120" preserveAspectRatio="none" focusable="false">
        <path className="wave__fill" d={`${CURVE} L1440,120 L0,120 Z`} />
        <path className="wave__line" d={CURVE} />
      </svg>
    </div>
  );
}
