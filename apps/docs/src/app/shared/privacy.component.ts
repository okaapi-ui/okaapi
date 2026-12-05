import { Component, ElementRef, inject, viewChild } from '@angular/core';
import { Analytics } from './analytics';

/** What the popup says: the reader's choice, what is collected and why. */
@Component({
  selector: 'app-privacy',
  host: { class: 'doc-privacy' },
  template: `
    <p>
      For visitors in Europe, these docs use Google Analytics only if you accept
      it.
    </p>

    <h3 class="ui-heading">Your choice</h3>
    <p #status role="status" tabindex="-1">
      @switch (analytics.consent()) {
        @case ('accepted') {
          You accepted analytics.
        }
        @case ('rejected') {
          You rejected analytics.
        }
        @default {
          You have not chosen yet, so nothing is collected.
        }
      }
    </p>
    <div class="doc-consent__actions">
      @if (analytics.consent() !== 'accepted') {
        <button
          type="button"
          class="ui-button ui-button--secondary ui-button--md"
          (click)="choose('accepted')"
        >
          Accept analytics
        </button>
      }
      @if (analytics.consent() !== 'rejected') {
        <button
          type="button"
          class="ui-button ui-button--secondary ui-button--md"
          (click)="choose('rejected')"
        >
          Reject analytics
        </button>
      }
    </div>

    <h3 class="ui-heading">If you accept</h3>
    <p>Google Analytics records:</p>
    <ul class="doc-list">
      <li>the pages you open, and how long you stay;</li>
      <li>
        the framework you pick, the code you copy, the examples you try, the
        links you follow and the files you download;
      </li>
      <li>
        whether you open the About window, and the language and chapters you
        read there;
      </li>
      <li>
        what you search for here. A search with an email address or a long
        number in it is not sent;
      </li>
      <li>your answer to “Was this page helpful?”;</li>
      <li>
        your browser, device type, language, approximate location, and the site
        you came from.
      </li>
    </ul>
    <p>
      We use it to decide which pages and components to improve. Advertising
      features are off. Google processes the data for us, and we keep it for 14
      months. Google sets cookies whose names start with <code>_ga</code>; they
      last up to two years.
    </p>

    <h3 class="ui-heading">If you reject, or do not choose</h3>
    <p>
      The Google Analytics script is not loaded. If you accepted before,
      rejecting stops it and removes its cookies from this browser. The site
      reads your browser’s time zone to tell whether you are in Europe, and asks
      first when the time zone is hidden.
    </p>

    <h3 class="ui-heading">Kept in your browser</h3>
    <p>
      The site saves your framework, your theme and your analytics choice in
      this browser’s local storage. They are not sent anywhere, except the
      framework when analytics is on. GitHub Pages hosts the site and handles
      its requests under
      <a
        href="https://docs.github.com/site-policy/privacy-policies/github-general-privacy-statement"
        >GitHub’s privacy statement</a
      >.
    </p>

    <h3 class="ui-heading">Questions</h3>
    <p>
      <a href="https://github.com/okaapi-ui/okaapi/issues"
        >Open an issue on GitHub</a
      >. Issues are public.
    </p>

    <div lang="ar" dir="rtl">
      <h3 class="ui-heading">الخصوصية بالعربية</h3>
      <p>
        لزوار أوروبا، لا يستخدم هذا الموقع Google Analytics إلا إذا وافقت.
        ويمكنك تغيير اختيارك في أي وقت من أعلى هذه النافذة.
      </p>

      <h4 class="ui-heading">إذا وافقت</h4>
      <p>يسجّل Google Analytics:</p>
      <ul class="doc-list">
        <li>الصفحات التي تفتحها ومدة بقائك فيها؛</li>
        <li>
          إطار العمل الذي تختاره، والكود الذي تنسخه، والأمثلة التي تجرّبها،
          والروابط التي تتبعها، والملفات التي تنزّلها؛
        </li>
        <li>هل تفتح نافذة «عن أوكابي»، واللغة والأقسام التي تقرؤها فيها؛</li>
        <li>ما تبحث عنه هنا. ولا يُرسَل بحث فيه بريد إلكتروني أو رقم طويل؛</li>
        <li>إجابتك عن سؤال «Was this page helpful?»؛</li>
        <li>
          المتصفح ونوع الجهاز واللغة والموقع التقريبي، والموقع الذي جئت منه.
        </li>
      </ul>
      <p>
        نستخدم ذلك لنقرر أي الصفحات والمكوّنات نحسّنها. وخصائص الإعلانات متوقفة.
        تعالج Google هذه البيانات نيابة عنا، ونحتفظ بها 14 شهرًا. وتحفظ Google
        ملفات تعريف ارتباط تبدأ أسماؤها بـ <code dir="ltr">_ga</code> وتبقى حتى
        عامين.
      </p>

      <h4 class="ui-heading">إذا رفضت أو لم تختر</h4>
      <p>
        لا يُحمَّل Google Analytics. وإن كنت وافقت من قبل، فالرفض يوقفه ويحذف
        ملفاته من هذا المتصفح. ويعرف الموقع إن كنت في أوروبا من المنطقة الزمنية
        لمتصفحك، ويسألك أولًا إذا كانت مخفية.
      </p>

      <h4 class="ui-heading">ما يُحفظ في متصفحك</h4>
      <p>
        يحفظ الموقع في متصفحك إطار العمل والمظهر واختيارك بشأن التحليلات. ولا
        يُرسَل منها شيء، إلا إطار العمل حين تعمل التحليلات. وتستضيف GitHub Pages
        الموقع وتعالج طلباته وفق
        <a
          href="https://docs.github.com/site-policy/privacy-policies/github-general-privacy-statement"
          >بيان خصوصية GitHub</a
        >.
      </p>

      <h4 class="ui-heading">أسئلة</h4>
      <p>
        <a href="https://github.com/okaapi-ui/okaapi/issues"
          >افتح مشكلة على GitHub</a
        >. والمشكلات هناك علنية.
      </p>
    </div>
  `,
})
export class PrivacyComponent {
  protected readonly analytics = inject(Analytics);
  private readonly status =
    viewChild.required<ElementRef<HTMLElement>>('status');

  protected choose(choice: 'accepted' | 'rejected'): void {
    this.analytics.choose(choice);
    // The button is gone: the keyboard goes on from the answer.
    this.status().nativeElement.focus();
  }
}
