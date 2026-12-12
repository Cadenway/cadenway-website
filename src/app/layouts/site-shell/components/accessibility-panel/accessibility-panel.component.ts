import {
  Component,
  computed,
  inject,
  LOCALE_ID,
  model,
  type ModelSignal,
  type Signal,
} from '@angular/core';
import { CwButton } from '@cadenway/ui/components/button';
import { CwCard } from '@cadenway/ui/components/card';
import {
  CwSheet,
  CwSheetBody,
  CwSheetClose,
  CwSheetDescription,
  CwSheetFooter,
  CwSheetHeader,
  CwSheetTitle,
} from '@cadenway/ui/components/sheet';
import { CwSwitch } from '@cadenway/ui/components/switch';
import { CwToggleGroup, CwToggleGroupItem } from '@cadenway/ui/components/toggle-group';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { phosphorArrowCounterClockwiseBold } from '@ng-icons/phosphor-icons/bold';

import {
  ACCESSIBILITY_TEXT_SIZES,
  type AccessibilitySwitch,
  type AccessibilityTextSize,
  SiteAccessibility,
} from '@core/accessibility';

/**
 * Interface AccessibilitySwitchRow
 *
 * @description
 * A setting the panel turns on or off, with its label and hint.
 */
interface AccessibilitySwitchRow {
  // #region Properties
  /**
   * Property name
   *
   * @description
   * The setting.
   *
   * @type {AccessibilitySwitch}
   * @readonly
   */
  readonly name: AccessibilitySwitch;

  /**
   * Property label
   *
   * @description
   * Name of the switch, translated.
   *
   * @type {string}
   * @readonly
   */
  readonly label: string;

  /**
   * Property hint
   *
   * @description
   * What the setting changes, translated; it ends the switch's accessible name, since the label
   * holds both.
   *
   * @type {string}
   * @readonly
   */
  readonly hint: string;
  // #endregion
}

/**
 * Interface AccessibilitySwitchGroup
 *
 * @description
 * A titled group of switches: reading, display or motion.
 */
interface AccessibilitySwitchGroup {
  // #region Properties
  /**
   * Property id
   *
   * @description
   * Stable key of the group, which names its heading's id.
   *
   * @type {'reading' | 'display' | 'motion'}
   * @readonly
   */
  readonly id: 'reading' | 'display' | 'motion';

  /**
   * Property title
   *
   * @description
   * Heading of the group, translated.
   *
   * @type {string}
   * @readonly
   */
  readonly title: string;

  /**
   * Property rows
   *
   * @description
   * The group's switches, in display order.
   *
   * @type {readonly AccessibilitySwitchRow[]}
   * @readonly
   */
  readonly rows: readonly AccessibilitySwitchRow[];
  // #endregion
}

/**
 * Interface TextSizeOption
 *
 * @description
 * A text size the panel offers, with its label in the page's number format.
 */
interface TextSizeOption {
  // #region Properties
  /**
   * Property value
   *
   * @description
   * The size in percent, as the toggle group's string value.
   *
   * @type {string}
   * @readonly
   */
  readonly value: string;

  /**
   * Property label
   *
   * @description
   * The size as a percentage of the page's locale (`115%`, `115 %`).
   *
   * @type {string}
   * @readonly
   */
  readonly label: string;

  /**
   * Property sample
   *
   * @description
   * Font size of the option's "Aa" sample, in pixels: 15, 17 or 20 as in the mockup.
   *
   * @type {number}
   * @readonly
   */
  readonly sample: number;
  // #endregion
}

/**
 * Component AccessibilityPanel
 *
 * @description
 * The accessibility settings of the site in a side sheet (`cw-sheet`, right edge, 400 px; the whole
 * width on a phone), opened by the header's Accessibility settings button, laid out as the
 * mockup's accessibility drawer (`Vitrine.dc.html`). Its code is loaded the first time the visitor
 * opens it, never with the page. Every change applies at once and is kept by `SiteAccessibility`:
 * the text size in a single-choice toggle group of tiles, each an "Aa" sample at its size over the percentage,
 * then the switches under the Reading, Display and Motion headings, each group a bordered list
 * (`cw-card`) on the canvas. Each switch is named by its label, which holds the setting's name and
 * hint (the switch brick takes no description). The footer holds Reset, enabled while any setting
 * differs from the design, and Done, which closes the sheet. The sheet is a modal dialog named by its title: focus moves
 * into it, stays inside, Escape or the close button closes it, and the focus returns to the
 * button that opened it. `open` is a two-way model the header binds.
 */
@Component({
  selector: 'cw-accessibility-panel',
  imports: [
    CwButton,
    CwCard,
    CwSheet,
    CwSheetBody,
    CwSheetClose,
    CwSheetDescription,
    CwSheetFooter,
    CwSheetHeader,
    CwSheetTitle,
    CwSwitch,
    CwToggleGroup,
    CwToggleGroupItem,
    NgIcon,
  ],
  providers: [provideIcons({ phosphorArrowCounterClockwiseBold })],
  templateUrl: './accessibility-panel.component.html',
})
export class AccessibilityPanel {
  // #region Properties
  /**
   * Property open
   *
   * @description
   * Two-way open state of the sheet.
   *
   * @type {ModelSignal<boolean>}
   * @readonly
   */
  public readonly open: ModelSignal<boolean> = model(false);

  /**
   * Property accessibility
   *
   * @description
   * The settings shown and changed by the panel.
   *
   * @type {SiteAccessibility}
   * @readonly
   */
  protected readonly accessibility: SiteAccessibility = inject(SiteAccessibility);

  /**
   * Property textSizes
   *
   * @description
   * The text sizes offered, labeled in the page's number format, each with the size of its "Aa"
   * sample.
   *
   * @type {readonly TextSizeOption[]}
   * @readonly
   */
  protected readonly textSizes: readonly TextSizeOption[] = (() => {
    const percent: Intl.NumberFormat = new Intl.NumberFormat(inject(LOCALE_ID), {
      style: 'percent',
    });
    const samples: Readonly<Record<AccessibilityTextSize, number>> = { 100: 15, 115: 17, 130: 20 };
    return ACCESSIBILITY_TEXT_SIZES.map((size: AccessibilityTextSize) => ({
      value: String(size),
      label: percent.format(size / 100),
      sample: samples[size],
    }));
  })();

  /**
   * Property groups
   *
   * @description
   * The settings turned on or off, grouped as in the mockup's accessibility drawer
   * (`Vitrine.dc.html`): reading, display, then motion. The motion hint says the site already
   * follows the device while the system asks for reduced motion
   * (`SiteAccessibility.systemMotionReduced`), and changes with it.
   *
   * @type {Signal<readonly AccessibilitySwitchGroup[]>}
   * @readonly
   */
  protected readonly groups: Signal<readonly AccessibilitySwitchGroup[]> = computed(() => [
    {
      id: 'reading',
      title: $localize`:@@site.accessibility.group.reading:Reading`,
      rows: [
        {
          name: 'readableFont',
          label: $localize`:@@site.accessibility.font:Readable font`,
          hint: $localize`:@@site.accessibility.font-hint:A wider typeface with more distinct letters, taken from the fonts of your device.`,
        },
        {
          name: 'textSpacing',
          label: $localize`:@@site.accessibility.spacing:Increase text spacing`,
          hint: $localize`:@@site.accessibility.spacing-hint:More space between lines, paragraphs, letters and words.`,
        },
      ],
    },
    {
      id: 'display',
      title: $localize`:@@site.accessibility.group.display:Display`,
      rows: [
        {
          name: 'contrast',
          label: $localize`:@@site.accessibility.contrast:Increase contrast`,
          hint: $localize`:@@site.accessibility.contrast-hint:Secondary text in the main text color and stronger borders.`,
        },
        {
          name: 'underlineLinks',
          label: $localize`:@@site.accessibility.underline:Underline links`,
          hint: $localize`:@@site.accessibility.underline-hint:Marks every text link with an underline.`,
        },
        {
          name: 'strongFocus',
          label: $localize`:@@site.accessibility.focus:Stronger focus indicator`,
          hint: $localize`:@@site.accessibility.focus-hint:A thick outline around the element the keyboard is on.`,
        },
      ],
    },
    {
      id: 'motion',
      title: $localize`:@@site.accessibility.group.motion:Motion`,
      rows: [
        {
          name: 'reducedMotion',
          label: $localize`:@@site.accessibility.motion:Reduce motion`,
          hint: this.accessibility.systemMotionReduced()
            ? $localize`:@@site.accessibility.motion-hint-system:Your device already asks for reduced motion, and the site follows it.`
            : $localize`:@@site.accessibility.motion-hint:Stops animations, transitions and smooth scrolling.`,
        },
      ],
    },
  ]);

  /**
   * Property closeLabel
   *
   * @description
   * Accessible name of the sheet's close button.
   *
   * @type {string}
   * @readonly
   */
  protected readonly closeLabel: string = $localize`:@@site.accessibility.close:Close`;
  // #endregion

  // #region Constructor
  /**
   * Constructor
   *
   * @description
   * Tells the settings that the panel's code has loaded (`SiteAccessibility.panelOpening`).
   *
   * @constructor
   */
  public constructor() {
    this.accessibility.panelOpening.markCodeReady();
  }
  // #endregion

  // #region Methods
  /**
   * Method chooseTextSize
   *
   * @description
   * Applies the text size picked in the toggle group. A single-choice group answers null when its
   * selected item is pressed again; the size then stays as it is.
   *
   * @param {string | readonly string[] | null} value - The toggle group's value.
   */
  protected chooseTextSize(value: string | readonly string[] | null): void {
    const size: AccessibilityTextSize | undefined = ACCESSIBILITY_TEXT_SIZES.find(
      (entry: AccessibilityTextSize) => String(entry) === value,
    );
    if (size !== undefined) this.accessibility.setTextSize(size);
  }

  /**
   * Method changeSwitch
   *
   * @description
   * Applies a switch the visitor toggled.
   *
   * @param {AccessibilitySwitch} name - The setting.
   * @param {boolean} on - Whether it is now on.
   */
  protected changeSwitch(name: AccessibilitySwitch, on: boolean): void {
    this.accessibility.setSwitch(name, on);
  }
  // #endregion
}
