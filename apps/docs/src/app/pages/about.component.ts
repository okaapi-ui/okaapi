import {
  Component,
  computed,
  ElementRef,
  inject,
  signal,
  viewChildren,
} from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import {
  DialogComponent,
  IconComponent,
  type Language,
  LanguageSwitcherComponent,
} from '@okaapi-ui/angular';
import { Analytics } from '../shared/analytics';
import { LogoComponent } from '../shared/logo.component';

/** About Okaapi, in a full-screen dialog opened from the footer. English and Arabic switch in place. */
@Component({
  selector: 'app-about',
  imports: [
    DialogComponent,
    IconComponent,
    LanguageSwitcherComponent,
    LogoComponent,
    NgTemplateOutlet,
  ],
  template: `
    <ui-dialog
      class="doc-about"
      size="lg"
      [title]="lang() === 'ar' ? 'عن أوكابي' : 'About Okaapi'"
      [closeLabel]="lang() === 'ar' ? 'إغلاق' : 'Close'"
      [attr.lang]="lang()"
      [attr.dir]="lang() === 'ar' ? 'rtl' : 'ltr'"
    >
      <div class="about">
        <div
          class="about-story"
          [attr.data-step]="view()"
          (pointerdown)="swipeStart($event)"
          (pointerup)="swipeEnd($event)"
        >
          <div class="about-tools">
            <ui-language-switcher
              [label]="lang() === 'ar' ? 'اللغة' : 'Language'"
              [languages]="languages"
              [(current)]="lang"
              (currentChange)="
                analytics.track('about_language', { item: $event })
              "
            />
          </div>
          <div class="about-progress">
            @for (name of chapters; track $index) {
              <button
                type="button"
                class="about-progress__step"
                [class.about-progress__step--done]="$index <= chapter()"
                [attr.aria-current]="chapter() === $index ? 'step' : null"
                [attr.aria-label]="
                  $index + 1 + '. ' + (lang() === 'ar' ? name.ar : name.en)
                "
                (click)="go($index)"
              ></button>
            }
          </div>
          <div class="about-stage" dir="ltr" [attr.data-peek]="peek()">
            <div class="about-stage__name">
              <app-logo />
              <b class="about-stage__tag" style="left: 58.8%" aria-hidden="true"
                >AA</b
              >
              <b
                class="about-stage__tag"
                style="left: 72%"
                lang="ar"
                aria-hidden="true"
                >ا</b
              >
              @for (pin of pins; track pin.n) {
                <button
                  type="button"
                  class="about-pin"
                  [style.left]="pin.x"
                  [style.top]="pin.y"
                  [attr.aria-label]="
                    pin.n +
                    '. ' +
                    (lang() === 'ar' ? chapters[pin.n].ar : chapters[pin.n].en)
                  "
                  (mouseenter)="peek.set(pin.n)"
                  (mouseleave)="peek.set(0)"
                  (focus)="peek.set(pin.n)"
                  (blur)="peek.set(0)"
                  (click)="show(pin.n)"
                >
                  {{ pin.n }}
                </button>
              }
            </div>
            <svg
              aria-hidden="true"
              class="about-stage__animal"
              viewBox="10 -2 218 200"
            >
              <path
                class="about-stage__sun"
                d="M128 6A93 93 0 0 1 221 99V192H128A93 93 0 0 1 35 99A93 93 0 0 1 128 6Z"
              />
              <ellipse
                cx="136"
                cy="191"
                rx="82"
                ry="3.5"
                fill="#43200f"
                opacity=".18"
              />
              <linearGradient
                id="about-ok-g"
                x1="0"
                y1="0"
                x2="0"
                y2="1"
                gradientUnits="objectBoundingBox"
              >
                <stop offset="0" stop-color="#93482f" />
                <stop offset="1" stop-color="#632d1d" />
              </linearGradient>
              <g transform="translate(17 0)">
                <clipPath id="about-ok-f1">
                  <path
                    d="M73 110C75 128 80 142 80 153L82 165L80 183L78 190H93L92 183L93 165L95 153C96 142 103 132 106 118Z"
                  />
                </clipPath>
                <g clip-path="url(#about-ok-f1)">
                  <rect width="240" height="200" fill="#56281a" />
                  <g fill="#dccdb4">
                    <path
                      d="M60 126C84 122 96 130 124 125V129.5C98 134.5 84 126.5 60 130.5Z"
                    />
                    <path
                      d="M60 135C84 131 96 139 124 134V139C98 144 84 136 60 140Z"
                    />
                    <path
                      d="M60 145C84 141 96 149 124 144V148C98 153 84 145 60 149Z"
                    />
                  </g>
                  <path d="M0 155Q120 150 240 155V200H0Z" fill="#dccdb4" />
                  <path
                    d="M0 153Q120 148 240 153V158Q120 153 0 158Z"
                    fill="#43200f"
                  />
                  <rect y="177" width="240" height="3.5" fill="#43200f" />
                  <rect y="183.5" width="240" height="12" fill="#43200f" />
                </g>
              </g>
              <g transform="translate(-20 0)">
                <clipPath id="about-ok-h1">
                  <path
                    d="M170 104C174 124 188 138 191 151L192 160L186 182L184 190H199L199 183L206 162C210 150 214 134 210 108Z"
                  />
                </clipPath>
                <g clip-path="url(#about-ok-h1)">
                  <rect width="240" height="200" fill="#56281a" />
                  <g fill="#dccdb4">
                    <path
                      d="M160 135C180 139 196 130 222 133V137.5C196 134.5 180 143.5 160 139.5Z"
                    />
                    <path
                      d="M160 144C180 148 196 139 222 142V146C196 143 180 152 160 148Z"
                    />
                  </g>
                  <path d="M0 155Q120 150 240 155V200H0Z" fill="#dccdb4" />
                  <path
                    d="M0 153Q120 148 240 153V158Q120 153 0 158Z"
                    fill="#43200f"
                  />
                  <rect y="177" width="240" height="3.5" fill="#43200f" />
                  <rect y="183.5" width="240" height="12" fill="#43200f" />
                </g>
              </g>
              <path
                d="M59 33C50 22 50 10 58 1C69 9 72 22 69 34Z"
                fill="#56281a"
              />
              <path
                d="M206 96C218 104 224 122 219 141"
                stroke="#56281a"
                stroke-width="4"
                fill="none"
                stroke-linecap="round"
              />
              <path
                d="M219 138C226 146 225 156 217 162C212 154 213 145 219 138Z"
                fill="#43200f"
              />
              <g transform="translate(0 0)">
                <clipPath id="about-ok-h2">
                  <path
                    d="M170 104C174 124 188 138 191 151L192 160L186 182L184 190H199L199 183L206 162C210 150 214 134 210 108Z"
                  />
                </clipPath>
                <g clip-path="url(#about-ok-h2)">
                  <rect width="240" height="200" fill="#6c321f" />
                  <g fill="#f6ecda">
                    <path
                      d="M160 135C180 139 196 130 222 133V137.5C196 134.5 180 143.5 160 139.5Z"
                    />
                    <path
                      d="M160 144C180 148 196 139 222 142V146C196 143 180 152 160 148Z"
                    />
                  </g>
                  <path d="M0 155Q120 150 240 155V200H0Z" fill="#f6ecda" />
                  <path
                    d="M0 153Q120 148 240 153V158Q120 153 0 158Z"
                    fill="#43200f"
                  />
                  <rect y="177" width="240" height="3.5" fill="#43200f" />
                  <rect y="183.5" width="240" height="12" fill="#43200f" />
                </g>
              </g>
              <clipPath id="about-ok-b">
                <path
                  d="M52 64C62 80 72 94 71 112C70 128 84 138 100 137C122 142 140 133 158 134C176 135 192 144 204 132C216 118 214 95 197 85C181 76 160 83 141 83C122 83 112 77 102 66C91 53 82 36 66 31Z"
                />
              </clipPath>
              <path
                d="M52 64C62 80 72 94 71 112C70 128 84 138 100 137C122 142 140 133 158 134C176 135 192 144 204 132C216 118 214 95 197 85C181 76 160 83 141 83C122 83 112 77 102 66C91 53 82 36 66 31Z"
                fill="url(#about-ok-g)"
              />
              <g clip-path="url(#about-ok-b)">
                <g fill="#f6ecda">
                  <path
                    d="M131 140C138 116 164 94 204 90C172 102 148 118 139 140Z"
                  />
                  <path
                    d="M146 142C152 120 178 102 222 101V108C186 110 164 124 156 142Z"
                  />
                  <path
                    d="M164 144C170 128 192 116 222 116V124C198 125 182 133 176 146Z"
                  />
                  <path
                    d="M184 148C188 138 202 131 222 131V137C208 139 200 143 197 150Z"
                  />
                </g>
              </g>
              <g transform="translate(0 0)">
                <clipPath id="about-ok-f2">
                  <path
                    d="M73 110C75 128 80 142 80 153L82 165L80 183L78 190H93L92 183L93 165L95 153C96 142 103 132 106 118Z"
                  />
                </clipPath>
                <g clip-path="url(#about-ok-f2)">
                  <rect width="240" height="200" fill="#6c321f" />
                  <g fill="#f6ecda">
                    <path
                      d="M60 126C84 122 96 130 124 125V129.5C98 134.5 84 126.5 60 130.5Z"
                    />
                    <path
                      d="M60 135C84 131 96 139 124 134V139C98 144 84 136 60 140Z"
                    />
                    <path
                      d="M60 145C84 141 96 149 124 144V148C98 153 84 145 60 149Z"
                    />
                  </g>
                  <path d="M0 155Q120 150 240 155V200H0Z" fill="#f6ecda" />
                  <path
                    d="M0 153Q120 148 240 153V158Q120 153 0 158Z"
                    fill="#43200f"
                  />
                  <rect y="177" width="240" height="3.5" fill="#43200f" />
                  <rect y="183.5" width="240" height="12" fill="#43200f" />
                </g>
              </g>
              <path
                d="M68 31C55 28 44 36 33 46C26 52 17 53 15 61C13 69 21 75 30 73C41 72 49 76 58 71C69 65 77 52 75 41C74 35 72 33 68 31Z"
                fill="#84402a"
              />
              <path
                d="M25 61C32 50 45 47 54 53C58 62 51 70 42 70C35 70 28 69 25 61Z"
                fill="#dccdb4"
              />
              <path
                d="M15 61C17 54 24 53 28 57C30 63 29 69 26 73C19 74 13 68 15 61Z"
                fill="#43200f"
              />
              <ellipse
                cx="20"
                cy="61"
                rx="2.4"
                ry="1.5"
                fill="#9a6a52"
                transform="rotate(-30 20 61)"
              />
              <path
                d="M27 69Q34 69 39 66"
                stroke="#43200f"
                stroke-width="1.3"
                fill="none"
                stroke-linecap="round"
              />
              <path
                d="M43 44C45 39 52 38 56 42C53 47 46 48 43 44Z"
                fill="#43200f"
              />
              <circle cx="51" cy="41.6" r="1.3" fill="#f6ecda" />
              <path
                d="M52 33L51 20"
                stroke="#84402a"
                stroke-width="5.5"
                stroke-linecap="round"
              />
              <circle cx="51" cy="19" r="3" fill="#43200f" />
              <path
                d="M63 36C64 17 82 5 108 5C106 27 91 43 70 44Z"
                fill="#84402a"
                stroke="#43200f"
                stroke-width="1.6"
                stroke-linejoin="round"
              />
              <path
                d="M70 35C73 21 85 12 101 10C98 25 88 35 74 38Z"
                fill="#f6ecda"
              />
              <path
                d="M76 31C79 23 86 17 94 15C92 23 86 29 78 32Z"
                fill="#56281a"
              />
            </svg>
            <svg
              aria-hidden="true"
              class="about-stage__mark"
              viewBox="-12 -12 144 144"
            >
              <path
                class="m1"
                fill-rule="evenodd"
                d="M60 10A50 50 0 0 1 110 60V110H60A50 50 0 0 1 10 60A50 50 0 0 1 60 10ZM71 32A39 39 0 0 1 110 71V110H71A39 39 0 0 1 32 71A39 39 0 0 1 71 32Z"
              />
              <path
                class="m2"
                fill-rule="evenodd"
                d="M77 44A33 33 0 0 1 110 77V110H77A33 33 0 0 1 44 77A33 33 0 0 1 77 44ZM86 62A24 24 0 0 1 110 86V110H86A24 24 0 0 1 62 86A24 24 0 0 1 86 62Z"
              />
              <path
                class="m3"
                d="M92 74A18 18 0 0 1 110 92V110H92A18 18 0 0 1 74 92A18 18 0 0 1 92 74Z"
              />
            </svg>
          </div>

          <div class="about-cols" aria-live="polite">
            @for (item of [who, okapi, aa, mark]; track $index) {
              <div
                #card
                class="about-card"
                tabindex="-1"
                [class.about-card--on]="
                  $index && (view() === $index || peek() === $index)
                "
                [class.about-card--current]="chapter() === $index"
                (mouseenter)="hover.set($index)"
                (mouseleave)="hover.set(0)"
                (focusin)="hover.set($index)"
                (focusout)="hover.set(0)"
              >
                @if ($index) {
                  <span class="about-card__n" aria-hidden="true">{{
                    $index
                  }}</span>
                }
                <ng-container *ngTemplateOutlet="item" />
              </div>
            }
          </div>
          <!-- Phones read it like stories: swipe, or use these two buttons. -->
          <div class="about-nav">
            <button
              type="button"
              class="ui-button ui-button--ghost ui-button--icon"
              [style.visibility]="chapter() ? null : 'hidden'"
              [attr.aria-label]="lang() === 'ar' ? 'السابق' : 'Previous'"
              (click)="go(chapter() - 1); chapter() || next.focus()"
            >
              <ui-icon name="arrow-left" />
            </button>
            <button
              #next
              type="button"
              class="ui-button ui-button--secondary about-nav__next"
              (click)="go(chapter() + 1)"
            >
              @if (chapters[chapter() + 1]; as after) {
                {{
                  lang() === 'ar' ? 'التالي: ' + after.ar : 'Next: ' + after.en
                }}
              } @else {
                {{ lang() === 'ar' ? 'من الأول' : 'Start over' }}
              }
              <ui-icon ui-button-end name="arrow-right" />
            </button>
          </div>
        </div>
      </div>

      <ng-template #who>
        @if (lang() === 'ar') {
          <section class="doc-section">
            <h3 class="ui-heading doc-h2">مين ورا Okaapi؟</h3>
            <p>
              أنا حاتم أحمد، Software Engineer و&nbsp;Frontend Architect من
              القاهرة. درست رياضيات وعلوم حاسب، واشتغلت مدرّس رياضيات، وبعدها
              الـ&nbsp;software خدني لأنظمة شغالة على production.
            </p>
            <p>
              بقالي سنين ببني أنظمة frontend ومكتبات components مشتركة، واشتغلت
              على أنظمة فيها أكتر من frontend، وعلى واجهات بالعربي والإنجليزي.
              Okaapi UI هي خلاصة التجربة دي: مكتبة open source لـ&nbsp;Angular
              و&nbsp;React و&nbsp;Vue و&nbsp;HTML، الـ&nbsp;Accessibility
              والعربي فيها من الأساس، مش إضافة في الآخر.
            </p>
            <h4 class="ui-heading">اللي بيفرق معايا وأنا ببني</h4>
            <ul class="doc-list">
              <li>
                <strong>Accessibility من الأساس</strong>: contrast محسوب،
                و&nbsp;structure واضح، واستخدام سهل، مش حاجة نفتكرها في الآخر.
              </li>
              <li>
                <strong>عربي أصلي من أول يوم</strong>: الـ&nbsp;RTL والعربي
                معمولين صح، مش مجرد ترجمة.
              </li>
              <li>
                <strong>وضوح وبساطة</strong>: components و&nbsp;docs تتفهم
                بسرعة، وتتصرف زي ما إنت متوقع، وتستخدمها بسهولة في مشاريع
                حقيقية.
              </li>
            </ul>
            <p>
              باقي شغلي على
              <a href="https://tomavic.github.io">موقعي</a> و&nbsp;<a
                href="https://github.com/tomavic"
                >GitHub</a
              >
              و&nbsp;<a href="https://www.linkedin.com/in/hatem-ahmad/"
                >LinkedIn</a
              >.
            </p>
          </section>
        } @else {
          <section class="doc-section">
            <h3 class="ui-heading doc-h2">Who is behind Okaapi?</h3>
            <p>
              I am Hatem Ahmad, a software engineer and frontend architect in
              Cairo. I studied mathematics and computer science, and taught
              mathematics before moving into software that runs in production.
            </p>
            <p>
              For years I have built frontend systems and shared component
              libraries, including multi-frontend architectures and interfaces
              in both Arabic and English. Okaapi UI puts that experience into an
              open-source library for Angular, React, Vue and plain HTML, with
              accessibility and Arabic in its foundation, not added at the end.
            </p>
            <h4 class="ui-heading">How I build</h4>
            <ul class="doc-list">
              <li>
                <strong>Accessibility from the start</strong>: measured
                contrast, clear structure and controls that are easy to use, not
                fixes saved for later.
              </li>
              <li>
                <strong>Real Arabic from day one</strong>: right-to-left layout
                and Arabic done properly, not a translation laid on top.
              </li>
              <li>
                <strong>Clear and practical</strong>: components and docs that
                are easy to follow, behave as you expect and fit into real
                projects.
              </li>
            </ul>
            <p>
              More of my work is on my
              <a href="https://tomavic.github.io">website</a>,
              <a href="https://github.com/tomavic">GitHub</a> and
              <a href="https://www.linkedin.com/in/hatem-ahmad/">LinkedIn</a>.
            </p>
          </section>
        }
      </ng-template>

      <ng-template #okapi>
        @if (lang() === 'ar') {
          <section class="doc-section">
            <h3 class="ui-heading doc-h2">ليه أوكابي؟</h3>
            <ul class="doc-list">
              <li>
                في البرية مش بيعيش غير في بلد واحد: الكونغو الديمقراطية، في
                غابات الشمال الشرقي.
              </li>
              <li>
                تشوفه تقول قريب الحمار الوحشي، بس أقرب قريب ليه عايش لحد
                النهارده هو الزرافة، علشان كده بيتسمى «زرافة الغابة».
              </li>
              <li>
                العلم ما وصفوش غير سنة 1901، فبقى من آخر الثدييات الكبيرة اللي
                اتسجلت.
              </li>
              <li>
                الخطوط اللي على رجليه بتخبّيه وسط نور الغابة المتقطع، وغالبًا كمان
                بتساعد الصغير يمشي ورا أمه.
              </li>
              <li>لسانه طويل لدرجة إنه بينضّف بيه عينيه وودانه.</li>
              <li>وللأسف مهدد بالانقراض.</li>
            </ul>
            <p>
              زي ما الأوكابي معروف بخطوطه، أنا عايز Okaapi تبقى معروفة بحاجة
              واضحة: الـ&nbsp;Accessibility والعربي.
            </p>
          </section>
        } @else {
          <section class="doc-section">
            <h3 class="ui-heading doc-h2">Why an okapi?</h3>
            <ul class="doc-list">
              <li>
                In the wild it lives in only one country: in the rainforests of
                the northeast Democratic Republic of the Congo.
              </li>
              <li>
                It looks like a cousin of the zebra, but its closest living
                relative is the giraffe, so it is called the forest giraffe.
              </li>
              <li>
                Science did not describe it until 1901, which makes it one of
                the last large mammals to be recorded.
              </li>
              <li>
                The stripes on its legs hide it in the broken light of the
                forest, and are thought to help a calf follow its mother.
              </li>
              <li>Its tongue is long enough to clean its own eyes and ears.</li>
              <li>Sadly, it is endangered.</li>
            </ul>
            <p>
              The okapi is known by its stripes. I want Okaapi to be known by
              something just as clear: accessibility and Arabic.
            </p>
          </section>
        }
      </ng-template>

      <ng-template #aa>
        @if (lang() === 'ar') {
          <section class="doc-section">
            <h3 class="ui-heading doc-h2">ليه اتنين a؟</h3>
            <p>الاسم فيه a زيادة عن اسم الحيوان، وكل a منهم وعد:</p>
            <ul class="doc-list">
              <li>
                <strong dir="ltr">AA</strong>: مستوى WCAG&nbsp;2.2 اللي كل
                component معمول علشان يحققه، في الـ&nbsp;light والـ&nbsp;dark،
                ومن الشمال لليمين ومن اليمين للشمال. والـ&nbsp;text أعلى من كده
                كمان: contrast مش أقل من <span dir="ltr">7:1</span>.
              </li>
              <li>
                <strong>ا (الألف)</strong>: أول حرف في العربي، ومعناها إن العربي
                والـ&nbsp;RTL جزء من كل component من الأساس، مش متضافين بعدين.
              </li>
            </ul>
          </section>
        } @else {
          <section class="doc-section">
            <h3 class="ui-heading doc-h2">Why two a's?</h3>
            <p>
              The name has one more a than the animal’s, and each a is a
              promise:
            </p>
            <ul class="doc-list">
              <li>
                <strong dir="ltr">AA</strong>: the WCAG 2.2 level every
                component is built to meet, in light and dark, left to right and
                right to left. Text goes further, with a contrast of at least
                7:1.
              </li>
              <li>
                <strong><span lang="ar">ا</span> (alif)</strong>: the first
                letter of the Arabic alphabet. Arabic and right-to-left support
                are part of every component from the start, not added later.
              </li>
            </ul>
          </section>
        }
      </ng-template>

      <ng-template #mark>
        @if (lang() === 'ar') {
          <section class="doc-section">
            <h3 class="ui-heading doc-h2">اللوجو</h3>
            <p>
              اللوجو حرف a واحد، شكله دايرة بركن حاد، ومتكرر بتلات مقاسات جوه
              بعض. والـ&nbsp;Accessibility والعربي كده برضه: مش ميزتين جنب بعض،
              واحدة عايشة جوه التانية.
            </p>
            <p>
              الفراغات اللي بين الطبقات بترسم خطوط الأوكابي. وفي الاسم نفسه
              الـ&nbsp;a شكلها زي اللي في الكتب المطبوعة، مش زي خط الإيد، علشان
              محدش يقرا Okaapi على إنها Okoopi.
            </p>
          </section>
        } @else {
          <section class="doc-section">
            <h3 class="ui-heading doc-h2">The logo</h3>
            <p>
              The logo is one a, drawn as a circle with a single sharp corner
              and repeated in three sizes, one inside the other. Accessibility
              and Arabic are the same: not two features side by side, but one
              living inside the other.
            </p>
            <p>
              The gaps between the layers make the okapi’s stripes. In the name
              itself, each a is the two-storey a of printed books, so nobody
              reads Okaapi as Okoopi.
            </p>
          </section>
        }
      </ng-template>
    </ui-dialog>
  `,
})
export class AboutComponent {
  protected readonly analytics = inject(Analytics);
  protected readonly lang = signal('en');
  protected readonly languages: Language[] = [
    { code: 'en', name: 'English' },
    { code: 'ar', name: 'عربي' },
  ];
  /** The card under the pointer or focus, and on phones the chapter being read. */
  protected readonly hover = signal(0);
  protected readonly chapter = signal(0);
  /** What the stage shows: 0 the logo, 1 the okapi, 2 the name, 3 the mark. */
  protected readonly view = computed(() => this.hover() || this.chapter());
  /** The part of the logo under a pin, 0 for none. */
  protected readonly peek = signal(0);
  protected readonly chapters = [
    { en: 'Who is behind Okaapi?', ar: 'مين ورا Okaapi؟' },
    { en: 'Why an okapi?', ar: 'ليه أوكابي؟' },
    { en: "Why two a's?", ar: 'ليه اتنين a؟' },
    { en: 'The logo', ar: 'اللوجو' },
  ];
  /** Numbered pins on the logo, one for each chapter after the first. */
  protected readonly pins = [
    { n: 1, x: '36%', y: '0%' },
    { n: 2, x: '66%', y: '100%' },
    { n: 3, x: '3%', y: '0%' },
  ];
  private readonly cards = viewChildren<ElementRef<HTMLElement>>('card');
  private touch?: PointerEvent;

  protected go(n: number): void {
    this.hover.set(0);
    this.chapter.set((n + this.chapters.length) % this.chapters.length);
    // Phones only: wider screens show every chapter at once.
    this.analytics.track('about_chapter', {
      item: this.chapters[this.chapter()].en,
    });
  }

  protected swipeStart(event: PointerEvent): void {
    this.touch = event.pointerType === 'mouse' ? undefined : event;
  }

  /** Forward is a swipe to the left, and to the right in Arabic. Swipes stop at both ends. */
  protected swipeEnd(event: PointerEvent): void {
    const from = this.touch;
    this.touch = undefined;
    if (!from || !this.narrow()) return;
    const x = event.clientX - from.clientX;
    if (
      Math.abs(x) < 50 ||
      Math.abs(x) < Math.abs(event.clientY - from.clientY)
    )
      return;
    const n = this.chapter() + (x < 0 === (this.lang() !== 'ar') ? 1 : -1);
    if (this.chapters[n]) this.go(n);
  }

  protected show(n: number): void {
    this.peek.set(0);
    // On phones the pin opens the chapter; elsewhere focusing the card lights it and moves the stage.
    if (this.narrow()) this.go(n);
    else this.cards()[n].nativeElement.focus();
  }

  private narrow(): boolean {
    return matchMedia('(width < 80rem)').matches;
  }
}
