import React, { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { ArrayBars } from '@linearbits/runtime';
import './style.css';

const source = 'https://github.com/LinearBits/linear-runtime';
const original = [7, 3, 9, 4, 11, 6, 2, 10, 5, 8];

function insertionSort(input) {
  const a = [...input];
  const steps = [];
  const record = (prefix, current, message) => steps.push({ values: [...a], prefix, current, message });
  record(
    1,
    1,
    a.length > 1
      ? `Start with one sorted value. Insert ${a[1]} into the sorted section.`
      : 'Every value is in order.',
  );
  for (let i = 1; i < a.length; i++) {
    let j = i;
    while (j > 0 && a[j - 1] > a[j]) {
      record(i + 1, j, `${a[j]} is smaller than ${a[j - 1]}. Swap these neighbors.`);
      [a[j], a[j - 1]] = [a[j - 1], a[j]];
      j--;
    }
    record(i + 1, i + 1, i + 1 === a.length ? 'Every value is in order.' :
      `The first ${i + 1} values are sorted. Insert ${a[i + 1]} next.`);
  }
  return steps;
}

const frames = insertionSort(original);

function SortDemo() {
  const [position, setPosition] = useState(0);
  const [playing, setPlaying] = useState(false);
  const last = frames.length - 1;
  const { values, prefix, current, message } = frames[position];
  const barStates = values.map((_, index) =>
    index === current ? 'pivot' : index < prefix ? 'sorted' : 'idle');
  const stateLabels = { pivot: 'inserting', sorted: 'sorted', idle: 'unsorted' };
  const chartLabel = values.map((value, index) => `${value} (${stateLabels[barStates[index]]})`).join(', ');
  useEffect(() => {
    if (!playing) return;
    if (position === last) { setPlaying(false); return; }
    const id = setTimeout(() => setPosition(position + 1), 850);
    return () => clearTimeout(id);
  }, [playing, position, last]);
  const seek = value => { setPlaying(false); setPosition(value); };
  const toggle = () => {
    if (position === last) {
      setPosition(0);
      setPlaying(true);
      return;
    }
    setPlaying((wasPlaying) => !wasPlaying);
  };
  return <>
    <header>
      <strong>
        <svg aria-hidden="true" width="18" height="18" viewBox="0 0 32 32" fill="currentColor">
          <path d="M4 28 19 4h9L13 28z" />
        </svg>
        LinearBits <span>/ Runtime</span>
      </strong>
      <a href={source}>
        Source
        <svg aria-hidden="true" width="14" height="14" viewBox="0 0 24 24" fill="none"
          stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M5 19 19 5M5 5h14v14" />
        </svg>
      </a>
    </header>
    <main>
      <div className="kicker">Algorithm player</div>
      <h1>Insertion sort</h1>
      <p>Move each value left until it fits in the sorted section.</p>
      <section aria-label="Insertion sort player">
        <div className="legend"><span>Sorted</span><span>Inserting</span><span>Unsorted</span></div>
        <div role="img" aria-label={`Array values from left to right. ${chartLabel}`}>
          <ArrayBars values={values} max={12} height={252} tone={index => barStates[index]} />
        </div>
        {/* Played steps follow each other too quickly to read out; steps taken by hand are announced. */}
        <div className="message" role="status" aria-live={playing ? 'off' : 'polite'}>{message}</div>
        <div className="controls">
          <button className="play" onClick={toggle}>{playing ? 'Pause' : position === last ? 'Replay' : 'Play'}</button>
          {/* aria-disabled keeps keyboard focus on the button at the first and last step. */}
          <button onClick={() => position && seek(position - 1)} aria-disabled={!position} aria-label="Previous step">←</button>
          <button onClick={() => position < last && seek(position + 1)} aria-disabled={position === last} aria-label="Next step">→</button>
          <input aria-label="Step" aria-valuetext={`Step ${position + 1} of ${frames.length}`}
            type="range" min="0" max={last} value={position} onChange={e => seek(Number(e.target.value))} />
          <output>{position + 1} / {frames.length}</output>
        </div>
      </section>
      <footer><a href={source + '/tree/main/examples/sort'}>View the example</a><a href="./licenses.txt">Licenses</a></footer>
    </main>
  </>;
}

createRoot(document.getElementById('root')).render(<SortDemo />);
