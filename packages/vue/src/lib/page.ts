import { injectConfigProviderContext } from 'reka-ui';
import {
  computed,
  getCurrentInstance,
  onMounted,
  ref,
  shallowRef,
  type ComputedRef,
} from 'vue';

export type Direction = 'ltr' | 'rtl';

interface Page {
  dir?: Direction;
  locale?: string;
}

/** A lang Intl cannot read would throw in every date and number, so it counts as not set. */
function validLocale(lang: string): string | undefined {
  try {
    return Intl.getCanonicalLocales(lang)[0];
  } catch {
    return undefined;
  }
}

function read(): Page {
  const { dir, lang } = document.documentElement;
  return {
    dir: dir === 'rtl' || dir === 'ltr' ? dir : undefined,
    locale: lang ? validLocale(lang) : undefined,
  };
}

const page = shallowRef<Page>({});
let watching = false;

/** One observer for the whole page, kept for its life: `<html>` never goes away. */
function watchPage(): void {
  if (watching || typeof document === 'undefined') return;
  watching = true;
  page.value = read();
  new MutationObserver(() => (page.value = read())).observe(
    document.documentElement,
    { attributeFilter: ['dir', 'lang'] },
  );
}

/**
 * The reading direction and locale, from `dir` and `lang` on `<html>`, live: change them and
 * every component follows. A Reka `ConfigProvider` above the component wins, for a part of the
 * page in another language, or for server rendering in a right-to-left language.
 */
export function usePage(): {
  dir: ComputedRef<Direction>;
  locale: ComputedRef<string>;
} {
  const config = injectConfigProviderContext(null as never) as ReturnType<
    typeof injectConfigProviderContext
  > | null;
  watchPage();
  // The server cannot see <html>: hydrate with what it rendered, then follow the page.
  const hydrating = !!getCurrentInstance()?.vnode.el;
  const ready = ref(!hydrating);
  onMounted(() => (ready.value = true));
  const own = computed<Page>(() => (ready.value ? page.value : {}));
  return {
    dir: computed(() => config?.dir?.value ?? own.value.dir ?? 'ltr'),
    locale: computed(() => config?.locale?.value ?? own.value.locale ?? 'en'),
  };
}
