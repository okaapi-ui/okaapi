import { Component } from '@angular/core';

/** The Okaapi banner, drawn inline so it follows the docs theme. Decorative: the link around it carries the name. */
@Component({
  selector: 'app-logo',
  template: `
    <svg
      class="doc-logo"
      viewBox="0 0 462 136"
      preserveAspectRatio="xMinYMid slice"
      aria-hidden="true"
    >
      <g transform="translate(0 14) scale(.85) translate(-10 -10)">
        <path
          class="m1"
          d="M60.0 10H60.0A50.0 50.0 0 0 1 110 60.0V110H60.0A50.0 50.0 0 0 1 10 60.0V60.0A50.0 50.0 0 0 1 60.0 10ZM71.0 32H71.0A39.0 39.0 0 0 1 110 71.0V110H71.0A39.0 39.0 0 0 1 32 71.0V71.0A39.0 39.0 0 0 1 71.0 32Z"
          fill="var(--doc-logo-blue)"
          fill-rule="evenodd"
        />
        <path
          class="m2"
          d="M77.0 44H77.0A33.0 33.0 0 0 1 110 77.0V110H77.0A33.0 33.0 0 0 1 44 77.0V77.0A33.0 33.0 0 0 1 77.0 44ZM86.0 62H86.0A24.0 24.0 0 0 1 110 86.0V110H86.0A24.0 24.0 0 0 1 62 86.0V86.0A24.0 24.0 0 0 1 86.0 62Z"
          fill="currentColor"
          fill-rule="evenodd"
        />
        <path
          class="m3"
          d="M92.0 74H92.0A18.0 18.0 0 0 1 110 92.0V110H92.0A18.0 18.0 0 0 1 74 92.0V92.0A18.0 18.0 0 0 1 92.0 74Z"
          fill="var(--doc-logo-red)"
        />
      </g>
      <g class="word" transform="translate(107 0)">
        <circle
          cx="33"
          cy="70"
          r="22.0"
          fill="none"
          stroke="currentColor"
          stroke-width="14"
        />
        <rect
          x="71.4"
          y="14"
          width="14"
          height="85"
          rx="0"
          fill="currentColor"
        />
        <path
          d="M85.4 68L109.4 41H128.3L103.4 68L131.3 99H112.4L85.4 69Z"
          fill="currentColor"
        />
        <path
          class="a1"
          d="M181.94 71.5H154.19A10.25 10.25 0 0 0 154.19 92.0H181.94M146.94 57C149.94 49.5 158.94 48.0 161.94 48.0C176.94 48.0 181.94 54.0 181.94 64V99"
          fill="none"
          stroke="var(--doc-logo-blue)"
          stroke-width="14"
          stroke-linecap="butt"
          stroke-linejoin="round"
        />
        <path
          class="a2"
          d="M243.34 71.5H215.59A10.25 10.25 0 0 0 215.59 92.0H243.34M208.34 57C211.34 49.5 220.34 48.0 223.34 48.0C238.34 48.0 243.34 54.0 243.34 64V99"
          fill="none"
          stroke="var(--doc-logo-red)"
          stroke-width="14"
          stroke-linecap="butt"
          stroke-linejoin="round"
        />
        <g class="pi">
          <rect
            x="259.74"
            y="41"
            width="14"
            height="85"
            rx="0"
            fill="currentColor"
          />
          <circle
            cx="295.04"
            cy="70"
            r="22.0"
            fill="none"
            stroke="currentColor"
            stroke-width="14"
          />
          <rect
            x="335.12"
            y="41"
            width="14"
            height="58"
            rx="0"
            fill="currentColor"
          />
          <circle cx="342.12" cy="22" r="8.68" fill="var(--doc-logo-red)" />
        </g>
      </g>
    </svg>
  `,
})
export class LogoComponent {}
