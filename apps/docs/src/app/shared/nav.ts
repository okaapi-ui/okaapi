/**
 * The side bar, in reading order: groups by what a component is for, the basics first in each.
 * The home page counts its components from here.
 */
export const NAV = [
  {
    title: 'Start',
    links: [
      { path: '/getting-started', label: 'Getting started' },
      { path: '/ai', label: 'Build with AI' },
      { path: '/accessibility', label: 'Accessibility' },
      { path: '/accessibility/conformance', label: 'Conformance report' },
    ],
  },
  {
    title: 'Foundations',
    links: [
      { path: '/foundations/colour', label: 'Colour' },
      { path: '/foundations/typography', label: 'Typography' },
      { path: '/foundations/space', label: 'Space' },
      { path: '/foundations/shadow', label: 'Shadow' },
      { path: '/foundations/icons', label: 'Icons' },
      { path: '/foundations/z-index', label: 'Z-index' },
      { path: '/foundations/motion', label: 'Motion' },
      { path: '/foundations/focus', label: 'Focus' },
      { path: '/foundations/layout', label: 'Layout' },
      { path: '/foundations/direction', label: 'Right to left' },
      { path: '/foundations/theme', label: 'Theme builder' },
    ],
  },
  {
    title: 'Actions',
    links: [
      { path: '/components/button', label: 'Button' },
      { path: '/components/button-group', label: 'Button group' },
      { path: '/components/toggle', label: 'Toggle' },
      { path: '/components/toolbar', label: 'Toolbar' },
      { path: '/components/menu', label: 'Menu' },
      { path: '/components/context-menu', label: 'Context menu' },
      { path: '/components/command-palette', label: 'Command palette' },
    ],
  },
  {
    title: 'Fields',
    links: [
      { path: '/components/text-field', label: 'Text field' },
      { path: '/components/textarea', label: 'Textarea' },
      { path: '/components/number-field', label: 'Number field' },
      { path: '/components/phone-field', label: 'Phone field' },
      { path: '/components/pin-input', label: 'PIN input' },
      { path: '/components/search-field', label: 'Search field' },
      { path: '/components/chip-input', label: 'Chip input' },
      { path: '/components/input-group', label: 'Input group' },
      { path: '/components/file-field', label: 'File field' },
      { path: '/components/fieldset', label: 'Fieldset' },
    ],
  },
  {
    title: 'Choices',
    links: [
      { path: '/components/checkbox', label: 'Checkbox' },
      { path: '/components/radio-group', label: 'Radio group' },
      { path: '/components/switch', label: 'Switch' },
      { path: '/components/segmented-control', label: 'Segmented control' },
      { path: '/components/select', label: 'Select' },
      { path: '/components/combobox', label: 'Combobox' },
      { path: '/components/slider', label: 'Slider' },
      { path: '/components/rating', label: 'Rating' },
      { path: '/components/calendar', label: 'Calendar' },
      { path: '/components/date-picker', label: 'Date picker' },
    ],
  },
  {
    title: 'Overlays',
    links: [
      { path: '/components/dialog', label: 'Dialog' },
      { path: '/components/alert-dialog', label: 'Alert dialog' },
      { path: '/components/drawer', label: 'Drawer' },
      { path: '/components/bottom-sheet', label: 'Bottom sheet' },
      { path: '/components/popover', label: 'Popover' },
      { path: '/components/tooltip', label: 'Tooltip' },
    ],
  },
  {
    title: 'Navigation',
    links: [
      { path: '/components/nav', label: 'Navigation' },
      { path: '/components/breadcrumbs', label: 'Breadcrumbs' },
      { path: '/components/tabs', label: 'Tabs' },
      { path: '/components/pagination', label: 'Pagination' },
      { path: '/components/stepper', label: 'Stepper' },
      { path: '/components/language-switcher', label: 'Language switcher' },
    ],
  },
  {
    title: 'Layout',
    links: [
      { path: '/components/app-shell', label: 'App shell' },
      { path: '/components/card', label: 'Card' },
      { path: '/components/accordion', label: 'Accordion' },
      { path: '/components/divider', label: 'Divider' },
    ],
  },
  {
    title: 'Labels',
    links: [
      { path: '/components/badge', label: 'Badge' },
      { path: '/components/tag', label: 'Tag' },
      { path: '/components/status-dot', label: 'Status dot' },
      { path: '/components/avatar', label: 'Avatar' },
      { path: '/components/avatar-group', label: 'Avatar group' },
      { path: '/components/kbd', label: 'Keyboard key' },
    ],
  },
  {
    title: 'Feedback',
    links: [
      { path: '/components/alert', label: 'Alert' },
      { path: '/components/toast', label: 'Toast' },
      { path: '/components/progress', label: 'Progress' },
      { path: '/components/spinner', label: 'Spinner' },
      { path: '/components/skeleton', label: 'Skeleton' },
      { path: '/components/empty-state', label: 'Empty state' },
    ],
  },
  {
    title: 'Data',
    links: [
      { path: '/components/data-table', label: 'Data table' },
      { path: '/components/tree', label: 'Tree' },
      { path: '/components/property-list', label: 'Property list' },
      { path: '/components/timeline', label: 'Timeline' },
      { path: '/components/stat', label: 'Stat' },
      { path: '/components/meter', label: 'Meter' },
    ],
  },
  {
    title: 'Charts',
    links: [
      { path: '/components/line-chart', label: 'Line chart' },
      { path: '/components/bar-chart', label: 'Bar chart' },
      { path: '/components/area-chart', label: 'Area chart' },
      { path: '/components/pie-chart', label: 'Pie chart' },
      { path: '/components/combo-chart', label: 'Combo chart' },
      { path: '/components/scatter-chart', label: 'Scatter chart' },
      { path: '/components/heatmap-chart', label: 'Heatmap' },
      { path: '/components/gauge-chart', label: 'Gauge chart' },
      { path: '/components/radar-chart', label: 'Radar chart' },
      { path: '/components/funnel-chart', label: 'Funnel chart' },
      { path: '/components/treemap-chart', label: 'Treemap' },
      { path: '/components/waterfall-chart', label: 'Waterfall chart' },
      { path: '/components/histogram-chart', label: 'Histogram' },
      { path: '/components/box-chart', label: 'Box plot' },
      { path: '/components/candlestick-chart', label: 'Candlestick chart' },
    ],
  },
];

/** The component groups: the ones that are not Start or Foundations. */
export const COMPONENT_GROUPS = NAV.filter(
  (g) => !['Start', 'Foundations'].includes(g.title),
);

/** Every component page, in side-bar order. */
export const COMPONENTS = COMPONENT_GROUPS.flatMap((g) => g.links);
