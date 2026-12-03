// One plant or tree in the forest, drawn at (x, groundY) and grown by `scale`.
// Flat shapes only (DESIGN.md: no gradients, glows or shadows). Growth animates via a CSS transition.

export function Plant({ x, groundY, type, scale, colour = '#5FD3A8' }) {
  return (
    <g transform={`translate(${x} ${groundY})`}>
      <g
        style={{ transform: `scale(${scale})`, transformBox: 'fill-box', transformOrigin: 'bottom center', transition: 'transform 600ms ease-out' }}
      >
        {type === 'tree' ? <Tree colour={colour} /> : <Sprout colour={colour} />}
      </g>
    </g>
  )
}

function Sprout({ colour }) {
  return (
    <g>
      <path d="M0 0 V-14" stroke={colour} strokeWidth="1.8" strokeLinecap="round" fill="none" />
      <path d="M0 -8 C-7 -9 -9 -14 -8 -17 C-3 -16 0 -12 0 -8 Z" fill={colour} />
      <path d="M0 -11 C7 -12 9 -17 8 -20 C3 -19 0 -15 0 -11 Z" fill={colour} />
    </g>
  )
}

function Tree({ colour }) {
  return (
    <g>
      <path d="M-1.5 0 V-14 H1.5 V0 Z" fill="#8C9AAE" />
      <circle cx="0" cy="-24" r="12" fill={colour} />
      <circle cx="-7" cy="-17" r="7" fill={colour} />
      <circle cx="7" cy="-17" r="7" fill={colour} />
    </g>
  )
}

// Empty forest: faint dotted outlines of the trees and plants to come.
const GHOST = { fill: 'none', stroke: '#B5C0CE', strokeWidth: 1.5, strokeDasharray: '3 2.5', vectorEffect: 'non-scaling-stroke' }

export function GhostPlant({ x, groundY, type, scale }) {
  return (
    <g transform={`translate(${x} ${groundY}) scale(${scale})`} opacity="0.75" aria-hidden="true">
      {type === 'tree' ? (
        <g>
          <path d="M0 0 V-14" {...GHOST} />
          <path d="M0 -36 a12 12 0 0 1 11 16 a7 7 0 0 1 -4 10 h-14 a7 7 0 0 1 -4 -10 a12 12 0 0 1 11 -16 Z" {...GHOST} />
        </g>
      ) : (
        <g>
          <path d="M0 0 V-14" {...GHOST} />
          <path d="M0 -8 C-7 -9 -9 -14 -8 -17 C-3 -16 0 -12 0 -8 Z" {...GHOST} />
          <path d="M0 -11 C7 -12 9 -17 8 -20 C3 -19 0 -15 0 -11 Z" {...GHOST} />
        </g>
      )}
    </g>
  )
}

// Where the ghosts stand, as fractions of the width, with a size.
export const GHOSTS = [
  { x: 0.12, type: 'tree', s: 0.9 },
  { x: 0.3, type: 'plant', s: 1 },
  { x: 0.5, type: 'tree', s: 1.2 },
  { x: 0.7, type: 'plant', s: 1.1 },
  { x: 0.88, type: 'tree', s: 1 },
]
