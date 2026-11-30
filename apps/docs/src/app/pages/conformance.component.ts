import { Component, computed, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, RouterLink } from '@angular/router';
import {
  BadgeComponent,
  IconComponent,
  SegmentedControlComponent,
  type BadgeVariant,
  type IconName,
} from '@okaapi-ui/angular';
import { PageComponent } from '../shared/page.component';
import { CRITERIA, REMARKS_AR, WCAG_COUNT, type Level } from '../shared/wcag';
import { WcagBarComponent } from '../shared/wcag-bar.component';

/** One line of a list: English, Arabic, and the criteria it stands on. */
interface Line {
  en: [title: string, text: string];
  ar: [title: string, text: string];
  ids?: string;
}

/** What the components support, in plain words. Each line names the criteria behind it. */
const SUPPORTED: Line[] = [
  {
    en: [
      'Keyboard',
      'Every control works without a mouse, and each page lists its keys.',
    ],
    ar: [
      'لوحة المفاتيح',
      'يعمل كل عنصر تحكم بدون فأرة، وتذكر كل صفحة مفاتيحه.',
    ],
    ids: '2.1.1, 2.1.2',
  },
  {
    en: [
      'Contrast',
      'Text at 7:1, edges and focus rings at 3:1, in light and dark.',
    ],
    ar: ['التباين', 'النص 7:1، والحواف وحلقات التركيز 3:1، في الفاتح والداكن.'],
    ids: '1.4.3, 1.4.11',
  },
  {
    en: [
      'Zoom and small screens',
      '200% text, WCAG text spacing and 320 pixels wide.',
    ],
    ar: [
      'التكبير والشاشات الصغيرة',
      'نص بحجم 200%، وتباعد النص في WCAG، وعرض 320 بكسل.',
    ],
    ids: '1.4.4, 1.4.10, 1.4.12',
  },
  {
    en: ['Focus', 'Always visible, and it goes back to where it came from.'],
    ar: ['التركيز', 'ظاهر دائمًا، ويعود إلى حيث كان.'],
    ids: '2.4.3, 2.4.7',
  },
  {
    en: ['Names, roles and states', 'Checked in Angular, React and Vue.'],
    ar: ['الأسماء والأدوار والحالات', 'تُفحص في Angular وReact وVue.'],
    ids: '4.1.2',
  },
  {
    en: ['Errors and messages', 'Tied to their field, and announced.'],
    ar: ['الأخطاء والرسائل', 'مرتبطة بحقولها، وتُعلَن.'],
    ids: '3.3.1, 4.1.3',
  },
  {
    en: [
      'Touch',
      'Targets of 24 pixels or more, buttons and fields 44. Actions happen on release.',
    ],
    ar: [
      'اللمس',
      'أهداف لا تقل عن 24 بكسل، والأزرار والحقول 44. والإجراء عند رفع الإصبع.',
    ],
    ids: '2.5.2, 2.5.8',
  },
  {
    en: [
      'Arabic and English',
      'Right to left, Arabic digits, and each language marked.',
    ],
    ar: [
      'العربية والإنجليزية',
      'من اليمين إلى اليسار، وأرقام عربية، وكل لغة معلَّمة.',
    ],
    ids: '3.1.2',
  },
];

/** What is not done yet. Keep it as honest as the list above: the accessibility statement says the same. */
const NOT_YET: Line[] = [
  {
    en: [
      'Real screen readers',
      'Not tested yet with NVDA, JAWS, VoiceOver or TalkBack.',
    ],
    ar: [
      'قارئات الشاشة الحقيقية',
      'لم تُختبر بعد مع NVDA أو JAWS أو VoiceOver أو TalkBack.',
    ],
  },
  {
    en: [
      'An outside audit',
      'This is our own review. Nobody else has checked it yet.',
    ],
    ar: ['مراجعة خارجية', 'هذه مراجعتنا نحن، ولم يفحصها أحد غيرنا بعد.'],
  },
  {
    en: [
      'React and Vue in Firefox and WebKit',
      'Their tests run in Chromium. Only the Angular key tests run in all three.',
    ],
    ar: [
      'React وVue في Firefox وWebKit',
      'تعمل اختباراتهما في Chromium. واختبارات المفاتيح في Angular وحدها تعمل في الثلاثة.',
    ],
  },
  {
    en: [
      'Script for plain HTML',
      'You get the markup and styles. The keys for tabs, menus and other widgets are yours to add.',
    ],
    ar: [
      'سكربت HTML',
      'تحصل على الوسوم والأنماط، أما مفاتيح التبويبات والقوائم وغيرها فتضيفها أنت.',
    ],
  },
  {
    en: [
      'Tooltips on touch screens',
      'They never show, so nothing needed may live only there.',
    ],
    ar: [
      'التلميحات على شاشات اللمس',
      'لا تظهر، فلا تضع فيها وحدها شيئًا ضروريًا.',
    ],
  },
  {
    en: [
      'Level AAA',
      'Only contrast goes beyond AA. We claim no other AAA criterion.',
    ],
    ar: ['المستوى AAA', 'التباين وحده يتجاوز AA، ولا ندّعي أي معيار AAA آخر.'],
  },
];

/** The criteria that stay with the app, in plain words. */
const APP_DOES: Record<string, [en: string, ar: string]> = {
  '2.4.1': ['A skip link', 'رابط تخطٍّ إلى المحتوى'],
  '2.4.2': ['A title on every page', 'عنوان لكل صفحة'],
  '2.4.4': ['Links that say where they go', 'روابط تقول إلى أين تذهب'],
  '2.4.5': [
    'More than one way to find a page',
    'أكثر من طريق للوصول إلى الصفحة',
  ],
  '3.1.1': ['The page language', 'لغة الصفحة'],
  '3.2.3': ['Navigation in the same place', 'التنقل في المكان نفسه'],
  '3.2.6': ['Help in the same place', 'المساعدة في المكان نفسه'],
  '3.3.3': ['Errors that say how to fix them', 'أخطاء تقول كيف تُصلَح'],
  '3.3.4': [
    'A check before legal or money steps',
    'تأكيد قبل الخطوات القانونية والمالية',
  ],
  '3.3.7': ['Not asking twice', 'عدم طلب المعلومة مرتين'],
};

/** How each result looks: never by colour alone. */
const RESULT: Record<
  Level,
  { en: string; ar: string; variant: BadgeVariant; icon: IconName }
> = {
  Supports: {
    en: 'Supported',
    ar: 'مدعوم',
    variant: 'success',
    icon: 'check',
  },
  'Your app': {
    en: 'Your app',
    ar: 'على تطبيقك',
    variant: 'info',
    icon: 'user',
  },
  'Not applicable': {
    en: 'Not applicable',
    ar: 'لا ينطبق',
    variant: 'neutral',
    icon: 'minus',
  },
};

type Filter = 'all' | Level;

/** The report, in one language at a time: `#arabic` in the address picks Arabic. */
@Component({
  selector: 'app-conformance',
  imports: [
    BadgeComponent,
    IconComponent,
    PageComponent,
    RouterLink,
    SegmentedControlComponent,
    WcagBarComponent,
  ],
  template: `
    <app-page
      title="Conformance report"
      lead="How Okaapi's components meet each WCAG 2.2 success criterion at levels A and AA. It covers the components; an app built with them still needs its own review."
    >
      <section
        class="doc-section"
        [attr.id]="ar() ? 'arabic' : null"
        [attr.lang]="ar() ? 'ar' : null"
        [attr.dir]="ar() ? 'rtl' : null"
      >
        <h2 class="ui-heading doc-h2" id="glance">
          {{ ar() ? 'نظرة سريعة' : 'At a glance' }}
        </h2>
        <p class="ui-body-lg doc-report__sum">{{ sum() }}</p>
        <app-wcag-bar [ar]="ar()" />

        <div class="doc-report__panels">
          <div class="doc-report__panel doc-report__panel--yes">
            <h3>
              <ui-icon name="circle-check" size="22px" />
              {{ ar() ? 'ما ندعمه' : 'What we support' }}
            </h3>
            <ul>
              @for (line of supported; track line.en[0]) {
                <li>
                  <ui-icon name="circle-check" size="20px" />
                  <div>
                    <strong>{{ words(line)[0] }}</strong>
                    <p>{{ words(line)[1] }}</p>
                    <p class="doc-report__ids" dir="ltr">WCAG {{ line.ids }}</p>
                  </div>
                </li>
              }
            </ul>
          </div>
          <div class="doc-report__panel doc-report__panel--no">
            <h3>
              <ui-icon name="circle-x" size="22px" />
              {{ ar() ? 'ما لا ندعمه بعد' : 'What we don’t, yet' }}
            </h3>
            <ul>
              @for (line of notYet; track line.en[0]) {
                <li>
                  <ui-icon name="circle-x" size="20px" />
                  <div>
                    <strong>{{ words(line)[0] }}</strong>
                    <p>{{ words(line)[1] }}</p>
                  </div>
                </li>
              }
            </ul>
          </div>
          <div class="doc-report__panel doc-report__panel--app">
            <h3>
              <ui-icon name="user" size="22px" />
              {{ ar() ? 'ما على تطبيقك' : 'What your app must do' }}
            </h3>
            <ul class="doc-report__chips">
              @for (does of appDoes(); track does) {
                <li>{{ does }}</li>
              }
            </ul>
          </div>
        </div>

        <p class="doc-muted">
          @if (ar()) {
            تقرير مبني على الفحوص الآلية ومراجعة الكود واختبار لوحة المفاتيح.
            راجعناه في
          } @else {
            A claim from automated checks, code review and keyboard testing.
            Reviewed on
          }
          <time datetime="2026-11-24">{{
            ar() ? '24 نوفمبر 2026' : '24 November 2026'
          }}</time>.
          @if (ar()) {
            <a [routerLink]="[]" lang="en" dir="ltr"
              >Read this report in English</a
            >
          } @else {
            <a [routerLink]="[]" fragment="arabic" lang="ar" dir="rtl"
              >اقرأ هذا التقرير بالعربية</a
            >
          }
        </p>
      </section>

      <section
        class="doc-section"
        [attr.lang]="ar() ? 'ar' : null"
        [attr.dir]="ar() ? 'rtl' : null"
      >
        <h2 class="ui-heading doc-h2" id="criteria">
          {{ ar() ? 'المعايير' : 'Criteria' }}
        </h2>
        <ul class="doc-list">
          @if (ar()) {
            <li>
              <strong>مدعوم</strong>: تلتزم به المكوّنات، بالفحوص المذكورة في
              <a routerLink="/accessibility" fragment="arabic"
                >بيان إمكانية الوصول</a
              >.
            </li>
            <li>
              <strong>على تطبيقك</strong>: يعتمد على الصفحة لا على المكوّنات،
              والملاحظة تذكر ما تقدّمه المكتبة.
            </li>
            <li>
              <strong>لا ينطبق</strong>: لا يوجد في المكتبة ما ينطبق عليه.
            </li>
          } @else {
            <li>
              <strong>Supported</strong>: the components meet it, with the
              checks in the
              <a routerLink="/accessibility">accessibility statement</a>.
            </li>
            <li>
              <strong>Your app</strong>: it depends on the page, not the
              components; the remark says what the kit gives.
            </li>
            <li>
              <strong>Not applicable</strong>: the kit has nothing it applies
              to.
            </li>
          }
        </ul>
        <ui-segmented-control
          [label]="ar() ? 'اعرض' : 'Show'"
          [options]="filters()"
          [(value)]="filter"
        />
        <p class="ui-visually-hidden" role="status">{{ shown() }}</p>
        <div
          class="doc-table-wrap"
          tabindex="0"
          role="region"
          [attr.aria-label]="ar() ? 'معايير WCAG 2.2' : 'WCAG 2.2 criteria'"
        >
          <table class="doc-table">
            <caption class="ui-visually-hidden">
              {{
                ar()
                  ? 'معايير WCAG 2.2 على المستويين A وAA'
                  : 'WCAG 2.2 levels A and AA'
              }}
            </caption>
            <thead>
              <tr>
                <th scope="col">{{ ar() ? 'المعيار' : 'Criterion' }}</th>
                <th scope="col">{{ ar() ? 'المستوى' : 'Level' }}</th>
                <th scope="col">{{ ar() ? 'النتيجة' : 'Result' }}</th>
                <th scope="col">{{ ar() ? 'ملاحظات' : 'Remarks' }}</th>
              </tr>
            </thead>
            <tbody>
              @for (c of rows(); track c.id) {
                <tr>
                  <th scope="row">
                    <a
                      [attr.lang]="ar() ? 'en' : null"
                      [attr.dir]="ar() ? 'ltr' : null"
                      [href]="
                        'https://www.w3.org/WAI/WCAG22/Understanding/' +
                        slug(c.name)
                      "
                      >{{ c.id }} {{ c.name }}</a
                    >
                  </th>
                  <td>{{ c.level }}</td>
                  <td>
                    <ui-badge [variant]="result[c.result].variant">
                      <ui-icon [name]="result[c.result].icon" size="16px" />
                      {{ result[c.result][ar() ? 'ar' : 'en'] }}
                    </ui-badge>
                  </td>
                  <td>{{ ar() ? remarksAr[c.id] : c.remarks }}</td>
                </tr>
              }
            </tbody>
          </table>
        </div>
      </section>
    </app-page>
  `,
})
export class ConformanceComponent {
  private readonly fragment = toSignal(inject(ActivatedRoute).fragment);
  protected readonly ar = computed(() => this.fragment() === 'arabic');

  protected readonly supported = SUPPORTED;
  protected readonly notYet = NOT_YET;
  protected readonly remarksAr = REMARKS_AR;
  protected readonly result = RESULT;

  protected readonly sum = computed(() => {
    const [all, yes, app, none] = [
      CRITERIA.length,
      WCAG_COUNT['Supports'],
      WCAG_COUNT['Your app'],
      WCAG_COUNT['Not applicable'],
    ];
    return this.ar()
      ? `من ${all} معيارًا في WCAG 2.2 على المستويين A وAA، تدعم المكوّنات ${yes}، ويعتمد ${app} على تطبيقك، ولا ينطبق ${none}.`
      : `Of the ${all} WCAG 2.2 criteria at levels A and AA, the components support ${yes}. ${app} depend on your app, and ${none} do not apply.`;
  });
  protected readonly appDoes = computed(() =>
    CRITERIA.filter((c) => c.result === 'Your app').map(
      (c) => APP_DOES[c.id]?.[this.ar() ? 1 : 0] ?? c.name,
    ),
  );

  protected readonly filter = signal<Filter | null>('all');
  protected readonly filters = computed(() => [
    {
      value: 'all' as Filter,
      label: `${this.ar() ? 'الكل' : 'All'} ${CRITERIA.length}`,
    },
    ...(Object.keys(RESULT) as Level[]).map((r) => ({
      value: r as Filter,
      label: `${RESULT[r][this.ar() ? 'ar' : 'en']} ${WCAG_COUNT[r]}`,
    })),
  ]);
  protected readonly rows = computed(() => {
    const only = this.filter();
    return CRITERIA.filter(
      (c) => only === 'all' || only === null || c.result === only,
    );
  });
  /** Said to screen readers when the filter changes. */
  protected readonly shown = computed(() =>
    this.ar()
      ? `المعروض ${this.rows().length} من ${CRITERIA.length}`
      : `${this.rows().length} of ${CRITERIA.length} criteria shown`,
  );

  protected words(line: Line): [title: string, text: string] {
    return this.ar() ? line.ar : line.en;
  }

  /** The Understanding page of a criterion, as W3C names it. */
  protected slug(name: string): string {
    return name
      .toLowerCase()
      .replace(/[()]/g, '')
      .replace(/,/g, '')
      .trim()
      .replace(/\s+/g, '-');
  }
}
