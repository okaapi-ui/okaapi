import { DecimalPipe, DOCUMENT, isPlatformBrowser } from '@angular/common';
import {
  Component,
  computed,
  DestroyRef,
  effect,
  inject,
  PLATFORM_ID,
  signal,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import {
  SelectComponent,
  TabComponent,
  TabsComponent,
} from '@okaapi-ui/angular';
import { contrast } from '@okaapi-ui/css/contrast';
import {
  buildTheme,
  DEFAULTS,
  measure,
  normalizeHex,
  type Settings,
  MINIMUMS,
  type Shadow,
  type Speed,
  type Ease,
  themeCss,
  toHsl,
} from '@okaapi-ui/css/theme';
import { Analytics } from '../shared/analytics';
import { CodeBlockComponent } from '../shared/code-block.component';
import { PageComponent } from '../shared/page.component';

const PRESETS = [
  { name: 'Okaapi blue', hex: '#0059ff' },
  { name: 'Teal', hex: '#0f766e' },
  { name: 'Violet', hex: '#7c3aed' },
  { name: 'Forest', hex: '#15803d' },
  { name: 'Amber', hex: '#d97706' },
];

/** Machado, Oliveira and Fernandes (2009), full severity, in linear RGB as feColorMatrix works. */
const VISION: { id: string; label: string; note: string; matrix?: string }[] = [
  { id: 'normal', label: 'Normal', note: 'As most people see it.' },
  {
    id: 'protan',
    label: 'Protanopia',
    note: 'No red cones: reds look dark and close to greens.',
    matrix:
      '0.152286 1.052583 -0.204868 0 0  0.114503 0.786281 0.099216 0 0  -0.003882 -0.048116 1.051998 0 0  0 0 0 1 0',
  },
  {
    id: 'deutan',
    label: 'Deuteranopia',
    note: 'No green cones, the most common kind: reds and greens look alike.',
    matrix:
      '0.367322 0.860646 -0.227968 0 0  0.280085 0.672501 0.047413 0 0  -0.011820 0.042940 0.968881 0 0  0 0 0 1 0',
  },
  {
    id: 'tritan',
    label: 'Tritanopia',
    note: 'No blue cones: blues and greens look alike.',
    matrix:
      '1.255528 -0.076749 -0.178779 0 0  -0.078411 0.930809 0.147602 0 0  0.004733 0.691367 0.303900 0 0  0 0 0 1 0',
  },
  {
    id: 'achroma',
    label: 'No colour',
    note: 'Only light and dark. What is left is contrast, dashes and words.',
  },
];

@Component({
  selector: 'app-theme-builder',
  imports: [
    PageComponent,
    CodeBlockComponent,
    DecimalPipe,
    RouterLink,
    SelectComponent,
    TabComponent,
    TabsComponent,
  ],
  template: `
    <app-page
      title="Theme builder"
      lead="Your colour and your corners first, then shadow, motion and a stronger focus ring. Every theme this page makes keeps text at 7:1 in light and dark."
    >
      <section class="doc-section doc-rules" aria-labelledby="rules">
        <div class="doc-rules__head">
          <h2
            class="ui-heading doc-h2"
            id="rules"
            [attr.lang]="rulesLang() === 'ar' ? 'ar' : null"
          >
            {{ rulesLang() === 'ar' ? 'القواعد' : 'The rules' }}
          </h2>
          <div
            class="ui-segmented"
            role="radiogroup"
            aria-label="Language of the rules"
          >
            <label class="ui-segmented__option">
              <input
                type="radio"
                name="rules-lang"
                [checked]="rulesLang() === 'en'"
                (change)="rulesLang.set('en')"
              />English
            </label>
            <label class="ui-segmented__option" lang="ar">
              <input
                type="radio"
                name="rules-lang"
                [checked]="rulesLang() === 'ar'"
                (change)="rulesLang.set('ar')"
              />العربية
            </label>
          </div>
        </div>
        @if (rulesLang() === 'en') {
          <ol class="doc-rules__list">
            <li>
              <strong>No colour is set by hand.</strong> You give a brand
              colour; the builder works out the rest. With your own colour, the
              greys turn neutral, so they never clash with it.
              <span class="doc-rules__why"
                >Why: A hand-picked colour skips the measuring, and that is
                where unreadable text comes from. Even Okaapi's own blue (5.4:1)
                and red (4.1:1) failed, so product UI uses darker shades of
                both.</span
              >
            </li>
            <li>
              <strong>Every colour is measured.</strong> 7:1 for text, 3:1 for
              edges, at rest, on hover and when pressed, in light and dark.
              <span class="doc-rules__why"
                >Why: A contrast ratio compares text with what is behind it: 1:1
                is invisible, 21:1 is black on white. 7:1 is WCAG's highest
                level, so text still reads with low vision, on an old screen or
                on a phone in the sun. A test fails the build if one pair falls
                short.</span
              >
            </li>
            <li>
              <strong>Each colour has one meaning.</strong> Red is for errors
              and deleting, green for done, warning for "needs a look".
              <span class="doc-rules__why"
                >Why: People learn a colour once. If danger were purple in one
                app, the habit would break in every app built on Okaapi.</span
              >
            </li>
            <li>
              <strong>Controls are 44px; the focus ring can only grow.</strong>
              The ring is at least 3px wide with a 2px gap.
              <span class="doc-rules__why"
                >Why: 44px is a target a finger hits the first time, and every
                layout is tested at that size. A thinner ring is hard to find
                for people who use the keyboard, so it can grow but never
                shrink.</span
              >
            </li>
            <li>
              <strong>Type and spacing stay Okaapi's.</strong>
              <span class="doc-rules__why"
                >Why: Every component is tested with these fonts, sizes and
                gaps, in Arabic and English, with text at 200% and at 320px
                wide. Change them and that testing no longer holds.</span
              >
            </li>
            <li>
              <strong>The rest is yours: corners, shadow and motion.</strong>
              <span class="doc-rules__why"
                >Why: They change the look, not whether people can read, touch
                or find their place. People who ask their system for less motion
                get none, whatever is set here.</span
              >
            </li>
            <li>
              <strong>We support what this page makes.</strong>
              <span class="doc-rules__why"
                >Why: Any <code>--ui-*</code> variable can be overridden, it is
                CSS. Only this page's output is measured, so only it carries the
                guarantee.</span
              >
            </li>
          </ol>
        } @else {
          <div lang="ar" dir="rtl">
            <ol class="doc-rules__list">
              <li>
                <strong>لا يُكتب لون باليد.</strong> تعطي لون شركتك، ويحسب الـ
                builder الباقي. ومع لونك يصير الرمادي محايدًا، فلا يتعارض معه
                أبدًا.
                <span class="doc-rules__why"
                  >السبب: اللون المختار باليد يتخطى القياس، ومن هنا يأتي النص
                  الذي لا يُقرأ. حتى أزرق أوكابي (5.4:1) وأحمرها (4.1:1) لم
                  يجتازا، فتستخدم الواجهة درجة أغمق من كليهما.</span
                >
              </li>
              <li>
                <strong>كل لون مقيس.</strong> 7:1 للنص و3:1 للحدود، ساكنًا وتحت
                المؤشر وعند الضغط، في الوضعين الفاتح والداكن.
                <span class="doc-rules__why"
                  >السبب: نسبة التباين تقارن النص بما خلفه: 1:1 لا يُرى، و21:1
                  أسود على أبيض. و7:1 هو أعلى مستوى في WCAG، فيبقى النص مقروءًا
                  مع ضعف البصر وعلى شاشة قديمة أو هاتف في الشمس. واختبار يُفشل
                  البناء إن نزل زوج واحد.</span
                >
              </li>
              <li>
                <strong>لكل لون معنى واحد.</strong> الأحمر للأخطاء والحذف،
                والأخضر لما تمّ، والتحذير لما يحتاج نظرة.
                <span class="doc-rules__why"
                  >السبب: يتعلم الناس اللون مرة واحدة. ولو صار الخطر بنفسجيًا في
                  تطبيق واحد، لضاعت العادة في كل تطبيق مبني على أوكابي.</span
                >
              </li>
              <li>
                <strong>الأزرار 44px، وحلقة التركيز تكبر فقط.</strong> عرض
                الحلقة 3px على الأقل، وبينها وبين العنصر 2px.
                <span class="doc-rules__why"
                  >السبب: 44px هدف يصيبه الإصبع من أول مرة، وكل تخطيط مختبر بهذا
                  الحجم. والحلقة الأرفع يصعب على مستخدم لوحة المفاتيح أن يجدها،
                  فهي تكبر ولا تصغر.</span
                >
              </li>
              <li>
                <strong>الخطوط والمسافات تبقى كما هي.</strong>
                <span class="doc-rules__why"
                  >السبب: كل مكوّن مختبر بهذه الخطوط والأحجام والمسافات، بالعربية
                  والإنجليزية، مع تكبير النص إلى 200% وعلى عرض 320px، وتغييرها
                  يُسقط هذا الاختبار.</span
                >
              </li>
              <li>
                <strong>والباقي لك: الزوايا والظل والحركة.</strong>
                <span class="doc-rules__why"
                  >السبب: تغيّر الشكل، لا قدرة أحد على القراءة أو اللمس أو معرفة
                  مكانه. ومن يطلب من نظامه حركة أقل لا يرى حركة، مهما كان
                  الإعداد هنا.</span
                >
              </li>
              <li>
                <strong>نضمن ما تُخرجه هذه الصفحة.</strong>
                <span class="doc-rules__why"
                  >السبب: يمكن تغيير أي متغير <code dir="ltr">--ui-*</code> لأنه
                  CSS، لكن ما تُخرجه هذه الصفحة وحده مقيس، فهو وحده يحمل
                  الضمان.</span
                >
              </li>
            </ol>
          </div>
        }
      </section>

      <svg class="doc-vision-filters" aria-hidden="true" focusable="false">
        @for (v of vision; track v.id) {
          @if (v.matrix) {
            <filter [attr.id]="'vision-' + v.id">
              <feColorMatrix type="matrix" [attr.values]="v.matrix" />
            </filter>
          }
        }
      </svg>

      <section class="doc-section doc-builder-area" aria-labelledby="build">
        <h2 class="ui-heading doc-h2" id="build">Build your theme</h2>
        <div class="doc-builder">
          <form
            class="doc-builder__panel"
            aria-label="Theme settings"
            (submit)="$event.preventDefault()"
          >
            <ui-tabs label="Theme settings">
              <ui-tab label="Colour">
                <div class="doc-builder__tab">
                  <div class="flex flex-wrap items-end gap-3">
                    <div class="ui-field">
                      <label class="ui-field__label" for="brand-picker"
                        >Pick</label
                      >
                      <input
                        id="brand-picker"
                        type="color"
                        class="doc-colour"
                        [value]="s().brand"
                        (input)="pick($any($event.target).value)"
                      />
                    </div>
                    <div class="ui-field doc-builder__hex">
                      <label class="ui-field__label" for="brand-hex"
                        >Or type a hex</label
                      >
                      <input
                        id="brand-hex"
                        class="ui-input"
                        spellcheck="false"
                        autocomplete="off"
                        [value]="typed()"
                        [attr.aria-invalid]="hexValid() ? null : true"
                        [attr.aria-describedby]="
                          hexValid() ? null : 'brand-hex-error'
                        "
                        (input)="type($any($event.target).value)"
                      />
                      @if (!hexValid()) {
                        <p class="ui-field__error" id="brand-hex-error">
                          Write six hex digits, such as #0059ff.
                        </p>
                      }
                    </div>
                  </div>
                  <div
                    class="flex flex-wrap gap-2"
                    role="group"
                    aria-label="Examples"
                  >
                    @for (preset of presets; track preset.hex) {
                      <button
                        type="button"
                        class="ui-button ui-button--secondary ui-button--sm"
                        [attr.aria-pressed]="s().brand === preset.hex"
                        (click)="pick(preset.hex)"
                      >
                        <span
                          class="doc-swatch"
                          aria-hidden="true"
                          [style.background]="preset.hex"
                        ></span>
                        {{ preset.name }}
                      </button>
                    }
                  </div>

                  <div class="doc-result" aria-live="polite">
                    @for (r of result(); track r.mode) {
                      <div class="doc-result__row">
                        <span
                          class="doc-result__swatch"
                          [style.background]="s().brand"
                          aria-hidden="true"
                        ></span>
                        <span aria-hidden="true">→</span>
                        <span
                          class="doc-result__swatch"
                          [style.background]="r.used"
                          [style.color]="r.on"
                          aria-hidden="true"
                          >Aa</span
                        >
                        <p>
                          <strong>{{ r.label }}:</strong> {{ r.text }}
                        </p>
                      </div>
                    }
                  </div>
                </div>
              </ui-tab>
              <ui-tab label="Shape">
                <div class="doc-builder__tab">
                  <div class="ui-field">
                    <label class="ui-field__label" for="radius"
                      >Corner radius, {{ s().radius }}rem</label
                    >
                    <input
                      id="radius"
                      type="range"
                      class="doc-builder__range"
                      min="0"
                      max="1.5"
                      step="0.125"
                      [value]="s().radius"
                      [attr.aria-valuetext]="s().radius + ' rem'"
                      (input)="set('radius', +$any($event.target).value)"
                    />
                    <p class="ui-field__hint">
                      Every corner follows in proportion. Round things stay
                      round.
                    </p>
                  </div>
                  @for (c of shapeChoices; track c.key) {
                    <div class="ui-field">
                      <p class="ui-field__label" [id]="'choice-' + c.key">
                        {{ c.label }}
                      </p>
                      <div
                        class="ui-segmented"
                        role="radiogroup"
                        [attr.aria-labelledby]="'choice-' + c.key"
                      >
                        @for (o of c.options; track o.id) {
                          <label class="ui-segmented__option">
                            <input
                              type="radio"
                              [name]="'choice-' + c.key"
                              [checked]="s()[c.key] === o.id"
                              (change)="choose(c.key, o.id)"
                            />{{ o.label }}
                          </label>
                        }
                      </div>
                    </div>
                  }
                </div>
              </ui-tab>
              <ui-tab label="Motion">
                <div class="doc-builder__tab">
                  @for (c of motionChoices; track c.key) {
                    <div class="ui-field">
                      <p class="ui-field__label" [id]="'choice-' + c.key">
                        {{ c.label }}
                      </p>
                      <div
                        class="ui-segmented"
                        role="radiogroup"
                        [attr.aria-labelledby]="'choice-' + c.key"
                      >
                        @for (o of c.options; track o.id) {
                          <label class="ui-segmented__option">
                            <input
                              type="radio"
                              [name]="'choice-' + c.key"
                              [checked]="s()[c.key] === o.id"
                              (change)="choose(c.key, o.id)"
                            />{{ o.label }}
                          </label>
                        }
                      </div>
                    </div>
                  }
                </div>
              </ui-tab>
              <ui-tab label="Focus">
                <div class="doc-builder__tab">
                  @for (n of focusSizes; track n.key) {
                    <div
                      class="ui-field"
                      [class.ui-field--invalid]="s()[n.key] < min[n.key]"
                    >
                      <label class="ui-field__label" [for]="'focus-' + n.key">{{
                        n.label
                      }}</label>
                      <input
                        type="number"
                        class="ui-input doc-builder__number"
                        [id]="'focus-' + n.key"
                        [min]="min[n.key]"
                        max="8"
                        step="1"
                        [value]="s()[n.key]"
                        [attr.aria-describedby]="'focus-note-' + n.key"
                        (input)="set(n.key, +$any($event.target).value)"
                      />
                      @if (s()[n.key] < min[n.key]) {
                        <p class="ui-field__error" [id]="'focus-note-' + n.key">
                          Rule 4: at least {{ min[n.key] }}px. The theme keeps
                          {{ min[n.key] }}px.
                        </p>
                      } @else {
                        <p class="ui-field__hint" [id]="'focus-note-' + n.key">
                          {{ n.why }}
                        </p>
                      }
                    </div>
                  }
                </div>
              </ui-tab>
            </ui-tabs>
            <div class="doc-builder__actions">
              <button
                type="button"
                class="ui-button ui-button--primary"
                (click)="downloadCss()"
              >
                Download theme.css
              </button>
              <button
                type="button"
                class="ui-button ui-button--secondary"
                (click)="reset()"
              >
                Reset
              </button>
            </div>
          </form>

          <div class="doc-builder__preview">
            <div class="doc-builder__toolbar">
              <div
                class="ui-segmented"
                role="radiogroup"
                aria-label="Preview theme"
              >
                @for (m of modes; track m.id) {
                  <label class="ui-segmented__option">
                    <input
                      type="radio"
                      name="preview-mode"
                      [checked]="previewMode() === m.id"
                      (change)="previewMode.set(m.id)"
                    />{{ m.label }}
                  </label>
                }
              </div>
              <ui-select
                label="See it as people with"
                class="doc-builder__vision"
                [options]="visionOptions"
                [(value)]="sight"
              />
            </div>
            <p class="ui-field__hint" id="vision-note">{{ sightNote() }}</p>

            <div
              class="doc-theme-preview__pane"
              [attr.data-theme]="previewMode()"
              [style.filter]="filter()"
              role="group"
              aria-label="Preview"
            >
              <div class="ui-card doc-sample">
                <p class="ui-heading ui-head-sm">Delivery details</p>
                <p class="doc-sample__muted">
                  We text you when the order leaves.
                  <a href="#build">Delivery times</a>
                </p>
                <div class="ui-field">
                  <label class="ui-field__label" for="sample-phone"
                    >Phone</label
                  >
                  <input
                    class="ui-input doc-sample__focus"
                    id="sample-phone"
                    value="01001234567"
                    aria-describedby="sample-phone-hint"
                  />
                  <p class="ui-field__hint" id="sample-phone-hint">
                    Shown with its focus ring.
                  </p>
                </div>
                <label class="ui-switch">
                  Text me updates
                  <input
                    type="checkbox"
                    role="switch"
                    class="ui-switch__input"
                    checked
                  />
                </label>
                <div class="flex flex-wrap gap-2">
                  <button type="button" class="ui-button ui-button--primary">
                    Place order
                  </button>
                  <button type="button" class="ui-button ui-button--outline">
                    Add a note
                  </button>
                  <button type="button" class="ui-button ui-button--secondary">
                    Cancel
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section class="doc-section" aria-labelledby="checks">
        <h2 class="ui-heading doc-h2" id="checks">Contrast</h2>
        <p>
          <strong
            >Text is easy to read everywhere in your theme: {{ passing() }} of
            {{ results().length }} checks pass, in light and dark.</strong
          >
          It is the same list the kit's test runs on every push, so a theme that
          passes here passes there.
        </p>
        <details class="doc-details">
          <summary>Show every check, with its contrast ratio</summary>
          <div
            class="ui-table-wrap"
            tabindex="0"
            role="region"
            aria-label="Contrast of each pair"
          >
            <table class="ui-table">
              <thead>
                <tr>
                  <th scope="col">Pair</th>
                  <th scope="col">Needs</th>
                  <th scope="col">Light</th>
                  <th scope="col">Dark</th>
                </tr>
              </thead>
              <tbody>
                @for (c of results(); track c.name) {
                  <tr>
                    <th scope="row">{{ c.name }}</th>
                    <td>{{ c.min }}:1</td>
                    <td>
                      {{ c.light | number: '1.1-1' }}:1
                      <span
                        class="ui-badge"
                        [class.ui-badge--success]="c.light >= c.min"
                        [class.ui-badge--danger]="c.light < c.min"
                        >{{ c.light >= c.min ? 'Pass' : 'Fail' }}</span
                      >
                    </td>
                    <td>
                      {{ c.dark | number: '1.1-1' }}:1
                      <span
                        class="ui-badge"
                        [class.ui-badge--success]="c.dark >= c.min"
                        [class.ui-badge--danger]="c.dark < c.min"
                        >{{ c.dark >= c.min ? 'Pass' : 'Fail' }}</span
                      >
                    </td>
                  </tr>
                }
              </tbody>
            </table>
          </div>
        </details>
      </section>

      <section class="doc-section" aria-labelledby="theme-css">
        <h2 class="ui-heading doc-h2" id="theme-css">theme.css</h2>
        <p>
          Load it after the kit's stylesheet. It holds only what you changed, so
          a new Okaapi release still reaches the rest.
        </p>
        @if (css()) {
          <app-code-block caption="CSS" [text]="css()" />
        } @else {
          <p>Nothing changed yet. The kit as it ships needs no theme file.</p>
        }
      </section>
    </app-page>
  `,
})
export class ThemeBuilderComponent {
  private readonly analytics = inject(Analytics);
  private readonly document = inject(DOCUMENT);
  protected readonly presets = PRESETS;
  protected readonly vision = VISION;
  protected readonly modes = [
    { id: 'light', label: 'Light' },
    { id: 'dark', label: 'Dark' },
  ] as const;
  protected readonly shapeChoices: {
    key: 'shadow';
    label: string;
    options: { id: Shadow; label: string }[];
  }[] = [
    {
      key: 'shadow',
      label: 'Shadow',
      options: [
        { id: 'none', label: 'None' },
        { id: 'soft', label: 'Soft' },
        { id: 'okaapi', label: 'Okaapi' },
        { id: 'strong', label: 'Strong' },
      ],
    },
  ];
  protected readonly min = MINIMUMS;
  protected readonly focusSizes = [
    {
      key: 'focusWidth',
      label: 'Focus ring width, px',
      why: 'A ring people can find from across the screen.',
    },
    {
      key: 'focusOffset',
      label: 'Gap between ring and control, px',
      why: 'Keeps the ring and the control both clear.',
    },
  ] as const;
  protected readonly motionChoices: {
    key: 'speed' | 'ease';
    label: string;
    options: { id: Speed | Ease; label: string }[];
  }[] = [
    {
      key: 'speed',
      label: 'Motion speed',
      options: [
        { id: 'slower', label: 'Slower' },
        { id: 'okaapi', label: 'Okaapi' },
        { id: 'faster', label: 'Faster' },
      ],
    },
    {
      key: 'ease',
      label: 'Motion easing',
      options: [
        { id: 'okaapi', label: 'Okaapi' },
        { id: 'even', label: 'Even' },
        { id: 'linear', label: 'Linear' },
      ],
    },
  ];

  protected readonly s = signal<Settings>({ ...DEFAULTS });
  protected readonly typed = signal(DEFAULTS.brand);
  protected readonly hexValid = computed(() => !!normalizeHex(this.typed()));
  protected readonly theme = computed(() => buildTheme(this.s()));
  protected readonly results = computed(() => measure(this.theme()));
  protected readonly passing = computed(
    () =>
      this.results().filter((r) => r.light >= r.min && r.dark >= r.min).length,
  );
  protected readonly css = computed(() => themeCss(this.theme()));
  protected readonly sight = signal<string | null>('normal');
  protected readonly visionOptions = VISION.map((v) => ({
    value: v.id,
    label: v.label,
  }));
  protected readonly rulesLang = signal<'en' | 'ar'>('en');
  protected readonly previewMode = signal<'light' | 'dark'>('light');
  protected readonly sightNote = computed(
    () => VISION.find((v) => v.id === this.sight())?.note ?? '',
  );
  protected readonly filter = computed(() => {
    const id = this.sight();
    if (!id || id === 'normal') return null;
    if (id === 'achroma') return 'grayscale(1)';
    return `url(#vision-${id})`;
  });

  /** For each mode: the colour buttons and links use, and one sentence on why. */
  protected readonly result = computed(() => {
    const t = this.theme();
    const brand = this.s().brand;
    return this.modes.map(({ id, label }) => {
      const used = t[id].colours['primary'];
      const on = t[id].colours['on-primary'];
      const text = id === 'light' ? 'white text' : 'dark text';
      return {
        mode: id,
        label: `${label} mode`,
        used,
        on,
        text:
          used === brand || contrast(on, brand) >= 7
            ? `your colour as it is. The ${text} on it is easy to read.`
            : `${id === 'light' ? 'darkened' : 'lightened'} a little, so the ${text} on it is easy to read.`,
      };
    });
  });

  constructor() {
    // The page wears the theme: the same CSS the download holds, on :root, gone on leaving.
    if (isPlatformBrowser(inject(PLATFORM_ID))) {
      const style = this.document.createElement('style');
      style.id = 'okaapi-theme-preview';
      this.document.head.append(style);
      effect(() => (style.textContent = this.css()));
      inject(DestroyRef).onDestroy(() => style.remove());
    }
  }

  protected set<K extends keyof Settings>(key: K, value: Settings[K]): void {
    this.s.update((s) => ({ ...s, [key]: value }));
  }

  protected choose(
    key: 'shadow' | 'speed' | 'ease',
    value: Shadow | Speed | Ease,
  ): void {
    this.s.update((s) => ({ ...s, [key]: value }));
  }

  protected pick(hex: string): void {
    this.typed.set(hex);
    this.s.update((s) => ({ ...s, brand: hex }));
  }

  protected type(text: string): void {
    this.typed.set(text);
    const hex = normalizeHex(text);
    if (hex) this.pick(hex);
    this.typed.set(text);
  }

  protected reset(): void {
    this.s.set({ ...DEFAULTS });
    this.typed.set(DEFAULTS.brand);
  }

  protected downloadCss(): void {
    const text = this.css() || '/* Okaapi as it ships: no theme needed. */\n';
    const url = URL.createObjectURL(
      new Blob([text], { type: 'text/css;charset=utf-8' }),
    );
    const link = this.document.createElement('a');
    link.href = url;
    link.download = 'okaapi-theme.css';
    link.click();
    // The preset's name only: a client's own colour stays here.
    this.analytics.track('theme_download', {
      preset: PRESETS.find((p) => p.hex === this.s().brand)?.name ?? 'custom',
    });
    window.setTimeout(() => URL.revokeObjectURL(url), 0);
  }
}
