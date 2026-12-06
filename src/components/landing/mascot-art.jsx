import styles from "./landing.module.css";

const ink = "#24211e";
const paper = "#fffcf1";
const gray = "#b6b1a7";
const cloudOutline =
  "M53 147C33 147 22 137 22 121c0-15 12-26 28-26 3-17 17-28 35-27 8-20 27-32 49-29 22 2 38 17 43 37 16-1 28 11 31 25 17 2 30 13 30 27 0 17-15 26-34 26-52 0-101-7-151-7Z";

function Eyes({ x, y, happy }) {
  return (
    <g className={styles.mascotEyes} transform={`translate(${x} ${y})`}>
      {happy ? (
        <path d="M0 5q4-9 8 0m11 0q4-9 8 0" strokeWidth="4" />
      ) : (
        <path d="M4 0v6m19-6v6" strokeWidth="5.5" />
      )}
    </g>
  );
}

export function Glint({ className }) {
  return (
    <svg
      aria-hidden="true"
      className={className}
      viewBox="0 0 42 42"
      fill="none"
    >
      <path
        d="M21 3c1.9 13 5.2 16.2 18 18-12.8 1.8-16.1 5-18 18C19.1 26 15.8 22.8 3 21 15.8 19.2 19.1 16 21 3Z"
        fill="currentColor"
        stroke={ink}
        strokeWidth="2.6"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function BrandIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 44 44" fill="none">
      <rect
        x="1.5"
        y="1.5"
        width="41"
        height="41"
        rx="13"
        fill="#ffdb5c"
        stroke={ink}
        strokeWidth="2"
      />
      <path
        d="M12 29a6 6 0 0 1 0-12 8 8 0 0 1 14-3 6 6 0 0 1 6 5 5 5 0 0 1 0 10Z"
        fill={paper}
        stroke={ink}
        strokeWidth="2.2"
        strokeLinejoin="round"
      />
      <path
        d="M19 21v2m6-2v2"
        stroke={ink}
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  );
}

function Cloud() {
  return (
    <>
      <path d={cloudOutline} fill={gray} transform="translate(0 5)" />
      <path d={cloudOutline} fill={paper} />
      <path d="M50 95c13-4 22 1 24 11" fill="none" />
      <path d="M121 127q8 8 16 0" fill="none" strokeWidth="3.5" />
      <Eyes x={105} y={109} />
      <path
        className={styles.cloudSpark}
        d="M202 18c1.5 13 5.7 17 19 19-13.3 2.1-17.5 6.2-19 20-2-13.8-6.1-17.9-20-20 13.9-2 18-6 20-19Z"
        fill="#ffda57"
        strokeWidth="4"
      />
    </>
  );
}

function Bulb({ happy }) {
  return (
    <>
      <g className={styles.mascotAccent} fill="none">
        <path d="M130 24v-9m38 21 5-7m19 35 8-4M91 36l-5-8M66 63l-8-4" />
      </g>
      <path
        d="M105 153c-2-17-29-26-29-58a53 53 0 0 1 106 0c0 31-27 42-29 58Z"
        fill={paper}
      />
      <path
        d="m115 149-7-27m36 27 7-27m-43 0 7 5 7-5 7 5 7-5 8 5 7-5"
        fill="none"
        stroke={gray}
        strokeWidth="3"
      />
      <path
        d="M105 151h48v17c0 9-5 14-13 14h-22c-8 0-13-5-13-14Z"
        fill={gray}
      />
      <path d="M107 163h44" />
      <Eyes x={116} y={87} happy={happy} />
    </>
  );
}

function Rocket({ happy }) {
  return (
    <g transform="rotate(29 130 108)">
      <path
        d="M107 124c-17 5-27 21-26 45l23-15m49-30c17 5 27 21 26 45l-23-15"
        fill={gray}
      />
      <path
        className={styles.mascotAccent}
        d="M121 164c-8 8-8 22-1 32l5-8 5 14 6-14 5 8c7-10 7-24-1-32Z"
        fill="#ffcc57"
      />
      <path
        d="M106 148c-11-29-2-66 24-97 25 30 35 67 24 97-9 13-39 14-48 0Z"
        fill={paper}
      />
      <path
        d="M110 82a111 111 0 0 1 20-31 111 111 0 0 1 20 31c-13 6-27 6-40 0Z"
        fill={gray}
      />
      <path
        d="M107 143c14 6 32 6 46 0"
        fill="none"
        stroke={gray}
        strokeWidth="4"
      />
      <Eyes x={117} y={111} happy={happy} />
    </g>
  );
}

function Sprout({ happy }) {
  return (
    <>
      <g className={styles.mascotAccent}>
        <path d="M130 86c1-22-1-37-8-49" fill="none" />
        <path
          d="M125 54C105 56 90 46 88 30c19-5 35 5 37 24Zm3 6c1-20 13-33 32-34 2 16-10 31-32 34Z"
          fill="#a7b89a"
        />
      </g>
      <path
        d="M96 96c-7-4-10-7-10-12 0-9 17-16 43-16s44 7 44 16c0 5-4 9-10 12l-7 64c-2 16-12 23-27 23s-26-7-28-23Z"
        fill={paper}
      />
      <path
        d="M99 125c19-10 35 15 61 0l-4 35c-2 16-12 23-27 23s-26-7-28-23Z"
        fill={gray}
      />
      <path d="M98 84c15 7 48 7 63 0" fill="none" />
      <path d="M119 151h1m16-6h1m-5 19h1" stroke={paper} />
      <Eyes x={117} y={103} happy={happy} />
    </>
  );
}

function Screen({ happy }) {
  return (
    <g transform="rotate(-7 130 111)">
      <path
        d="M77 66c0-10 7-17 17-17h69c10 0 17 7 17 17v59l26 30c7 8 2 18-9 18H67c-11 0-16-10-9-18l19-30Z"
        fill={paper}
      />
      <path
        d="M91 70c0-4 3-7 7-7h61c4 0 7 3 7 7v39c0 4-3 7-7 7H98c-4 0-7-3-7-7Z"
        fill={ink}
      />
      <path d="M78 128h102" fill="none" />
      <path
        d="M93 140h5m16 0h5m16 0h5m16 0h5m-74 11h5m18 0h5m16 0h5m17 0h5m-47 12h37"
        stroke={gray}
        strokeWidth="4"
      />
      <g stroke={paper}>
        <Eyes x={116} y={87} happy={happy} />
      </g>
      <path
        className={styles.mascotAccent}
        d="M189 53l8-5m-8 17 11 1m-20-22 2-10"
        fill="none"
      />
    </g>
  );
}

const drawings = {
  cloud: Cloud,
  bulb: Bulb,
  rocket: Rocket,
  sprout: Sprout,
  screen: Screen,
};

export function MascotArt({ kind, happy = false }) {
  const Drawing = drawings[kind];

  return (
    <svg
      aria-hidden="true"
      className={styles.mascotArt}
      data-kind={kind}
      viewBox="0 0 260 220"
      fill="none"
    >
      <ellipse
        className={styles.mascotShadow}
        cx="130"
        cy={kind === "cloud" ? 190 : 199}
        rx={kind === "cloud" ? 62 : 43}
        ry="7"
        fill={ink}
      />
      <g
        className={styles.mascotFloat}
        stroke={ink}
        strokeWidth="5"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <Drawing happy={happy} />
      </g>
    </svg>
  );
}
