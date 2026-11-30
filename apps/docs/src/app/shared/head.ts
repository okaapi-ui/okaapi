import { inject } from '@angular/core';
import { Meta, Title } from '@angular/platform-browser';

/** Sets what search engines and link previews show for a page. Call it in an injection context. */
export function pageHead(): (title: string, description: string) => void {
  const titles = inject(Title);
  const meta = inject(Meta);
  return (title, description) => {
    titles.setTitle(title);
    meta.updateTag({ property: 'og:title', content: title });
    meta.updateTag({ name: 'description', content: description });
    meta.updateTag({ property: 'og:description', content: description });
  };
}
