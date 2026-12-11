import {
  afterNextRender,
  Component,
  computed,
  type ElementRef,
  inject,
  output,
  type OutputEmitterRef,
  type Signal,
  signal,
  viewChild,
  type WritableSignal,
} from '@angular/core';
import {
  CwAccordion,
  CwAccordionContent,
  CwAccordionItem,
  CwAccordionTrigger,
} from '@cadenway/ui/components/accordion';
import { CwButton } from '@cadenway/ui/components/button';
import {
  CwEmpty,
  CwEmptyContent,
  CwEmptyDescription,
  CwEmptyHeader,
  CwEmptyMedia,
  CwEmptyTitle,
} from '@cadenway/ui/components/empty';
import { CwInput } from '@cadenway/ui/components/input';
import { NgIcon, provideIcons } from '@ng-icons/core';
import {
  phosphorArrowRightBold,
  phosphorEnvelopeSimpleBold,
  phosphorMagnifyingGlassBold,
  phosphorMoonBold,
} from '@ng-icons/phosphor-icons/bold';

import { SiteTheme, themeOriginOf } from '@core/theme';
import { WebappLinks } from '@core/webapp';
import {
  HELP_FAQ,
  type HelpFaqEntry,
  type HelpFaqLink,
} from '../../../constants/help-faq/help-faq.constants';
import { searchHelp } from '../../../utils/help-search/help-search.utils';

/**
 * Component HelpFaq
 *
 * @description
 * The frequently asked questions of the help page (`Legal.dc.html`): a search over the questions,
 * their answers and keywords (accents and case aside, every word must match), the number of
 * questions it keeps, and the questions as an accordion where each one opens on its own. An answer
 * may link to a screen of the web application, switch the theme, or ask for the contact form
 * (`contact`). Without a match, an empty state offers to clear the search.
 */
@Component({
  selector: 'cw-help-faq',
  imports: [
    CwAccordion,
    CwAccordionContent,
    CwAccordionItem,
    CwAccordionTrigger,
    CwButton,
    CwEmpty,
    CwEmptyContent,
    CwEmptyDescription,
    CwEmptyHeader,
    CwEmptyMedia,
    CwEmptyTitle,
    CwInput,
    NgIcon,
  ],
  providers: [
    provideIcons({
      phosphorArrowRightBold,
      phosphorEnvelopeSimpleBold,
      phosphorMagnifyingGlassBold,
      phosphorMoonBold,
    }),
  ],
  templateUrl: './help-faq.component.html',
})
export class HelpFaq {
  // #region Properties
  /**
   * Property contact
   *
   * @description
   * Emits when the visitor asks to write to support from an answer.
   *
   * @type {OutputEmitterRef<void>}
   * @readonly
   */
  public readonly contact: OutputEmitterRef<void> = output();

  /**
   * Property query
   *
   * @description
   * What the visitor typed in the search field.
   *
   * @type {WritableSignal<string>}
   * @readonly
   */
  protected readonly query: WritableSignal<string> = signal('');

  /**
   * Property open
   *
   * @description
   * Ids of the open questions.
   *
   * @type {WritableSignal<string[]>}
   * @readonly
   */
  protected readonly open: WritableSignal<string[]> = signal([]);

  /**
   * Property total
   *
   * @description
   * Number of questions on the page.
   *
   * @type {number}
   * @readonly
   */
  protected readonly total: number = HELP_FAQ.length;

  /**
   * Property hits
   *
   * @description
   * The questions the search keeps, in page order.
   *
   * @type {Signal<readonly HelpFaqEntry[]>}
   * @readonly
   */
  protected readonly hits: Signal<readonly HelpFaqEntry[]> = computed(() =>
    searchHelp(HELP_FAQ, this.query()),
  );

  /**
   * Property searching
   *
   * @description
   * Whether the query holds at least one word.
   *
   * @type {Signal<boolean>}
   * @readonly
   */
  protected readonly searching: Signal<boolean> = computed(() => this.query().trim() !== '');

  /**
   * Property search
   *
   * @description
   * The search field, focused again when the search is cleared.
   *
   * @type {Signal<ElementRef<HTMLInputElement> | undefined>}
   * @readonly
   */
  private readonly search: Signal<ElementRef<HTMLInputElement> | undefined> =
    viewChild<ElementRef<HTMLInputElement>>('search');

  /**
   * Property links
   *
   * @description
   * Addresses of the web application in the page language.
   *
   * @type {WebappLinks}
   * @readonly
   */
  private readonly links: WebappLinks = inject(WebappLinks);

  /**
   * Property theme
   *
   * @description
   * The site theme the theme answer switches.
   *
   * @type {SiteTheme}
   * @readonly
   */
  private readonly theme: SiteTheme = inject(SiteTheme);
  // #endregion

  // #region Constructor
  /**
   * Constructor
   *
   * @description
   * Takes over a query typed in the prerendered search field before the list hydrated.
   *
   * @constructor
   */
  public constructor() {
    afterNextRender(() => {
      this.query.set(this.search()?.nativeElement.value ?? '');
    });
  }
  // #endregion

  // #region Methods
  /**
   * Method href
   *
   * @description
   * Address of the web application screen an answer links to.
   *
   * @param {HelpFaqLink} link - The screen.
   * @returns {string} Its absolute address in the page language.
   */
  protected href(link: HelpFaqLink): string {
    switch (link) {
      case 'sign-in':
        return this.links.signInAddress();
      case 'password-reset':
        return this.links.passwordResetAddress();
      case 'email-code':
        return this.links.emailCodeAddress();
      case 'organizations':
        return this.links.organizationsAddress();
    }
  }

  /**
   * Method act
   *
   * @description
   * Runs the action of an answer: switch the theme, the reveal growing from the pressed button, or
   * ask for the contact form.
   *
   * @param {HelpFaqEntry} entry - The question whose action was chosen.
   * @param {MouseEvent} event - The press of the action button.
   */
  protected act(entry: HelpFaqEntry, event: MouseEvent): void {
    if (entry.action?.kind === 'theme') this.theme.toggle(themeOriginOf(event.currentTarget));
    else this.contact.emit();
  }

  /**
   * Method type
   *
   * @description
   * Follows the search field.
   *
   * @param {Event} event - The input event of the field.
   */
  protected type(event: Event): void {
    this.query.set((event.target as HTMLInputElement).value);
  }

  /**
   * Method escape
   *
   * @description
   * Clears a non-empty search on Escape, as the mockup does.
   *
   * @param {Event} event - The keydown event of the field.
   */
  protected escape(event: Event): void {
    if (this.query() === '') return;
    event.preventDefault();
    this.clear();
  }

  /**
   * Method clear
   *
   * @description
   * Empties the search and puts the focus back in its field.
   */
  protected clear(): void {
    this.query.set('');
    const field: HTMLInputElement | undefined = this.search()?.nativeElement;
    if (field === undefined) return;
    field.value = '';
    field.focus();
  }

  /**
   * Method openChange
   *
   * @description
   * Keeps the open questions the accordion reports.
   *
   * @param {string | string[] | null} value - The open question ids.
   */
  protected openChange(value: string | string[] | null): void {
    this.open.set(Array.isArray(value) ? value : value === null ? [] : [value]);
  }
  // #endregion
}
