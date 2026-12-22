import {
  afterNextRender,
  Component,
  computed,
  inject,
  type Signal,
  signal,
  type WritableSignal,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { CwButton } from '@cadenway/ui/components/button';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { phosphorDownloadSimpleBold } from '@ng-icons/phosphor-icons/bold';

import { BrowserEnvironment } from '@core/browser';
import type { DesktopSystem } from '../../../utils/desktop-release/desktop-release.utils';
import { visitorSystem } from '../../../utils/visitor-system/visitor-system.utils';

/**
 * Interface CallNavigator
 *
 * @description
 * The parts of the browser's `navigator` this component reads; `userAgentData` exists in Chromium
 * browsers only.
 */
interface CallNavigator {
  // #region Properties
  /**
   * Property userAgent
   *
   * @description
   * User agent string.
   *
   * @type {string}
   * @readonly
   */
  readonly userAgent: string;

  /**
   * Property maxTouchPoints
   *
   * @description
   * Number of touch points, which tells an iPad from a Mac.
   *
   * @type {number}
   * @readonly
   */
  readonly maxTouchPoints: number;

  /**
   * Property userAgentData
   *
   * @description
   * Client hints of the browser.
   *
   * @type {{ readonly platform: string }}
   * @readonly
   */
  readonly userAgentData?: { readonly platform: string };
  // #endregion
}

/**
 * Constant SYSTEM_NAMES
 *
 * @description
 * Names of the systems the application runs on, the same in every language.
 *
 * @type {Readonly<Record<DesktopSystem, string>>}
 */
const SYSTEM_NAMES: Readonly<Record<DesktopSystem, string>> = {
  macos: 'macOS',
  windows: 'Windows',
  linux: 'Linux',
};

/**
 * Component HomeDesktopCall
 *
 * @description
 * The main call to action of the home page: a button that leads to the Download section
 * (`#download`), named after the visitor's system once the browser has told it. The prerendered
 * page, a phone and an unknown system read "Download the app". The button has a minimum width, so
 * the name arriving after the first paint moves nothing around it.
 *
 * It needs a block that hydrates.
 */
@Component({
  selector: 'cw-home-desktop-call',
  imports: [CwButton, NgIcon, RouterLink],
  providers: [provideIcons({ phosphorDownloadSimpleBold })],
  host: { class: 'flex w-full min-[760px]:w-auto' },
  templateUrl: './desktop-call.component.html',
})
export class HomeDesktopCall {
  // #region Properties
  /**
   * Property browser
   *
   * @description
   * The browser, behind which the user agent is read.
   *
   * @type {BrowserEnvironment}
   * @readonly
   */
  private readonly browser: BrowserEnvironment = inject(BrowserEnvironment);

  /**
   * Property system
   *
   * @description
   * System of the visitor, `null` until it is known or when the application does not run on it.
   *
   * @type {WritableSignal<DesktopSystem | null>}
   * @readonly
   */
  private readonly system: WritableSignal<DesktopSystem | null> = signal(null);

  /**
   * Property label
   *
   * @description
   * Label of the button.
   *
   * @type {Signal<string>}
   * @readonly
   */
  protected readonly label: Signal<string> = computed(() => {
    const system: DesktopSystem | null = this.system();
    return system === null
      ? $localize`:@@home.desktop-call.any:Download the app`
      : $localize`:@@home.desktop-call.system:Download for ${SYSTEM_NAMES[system]}:SYSTEM:`;
  });
  // #endregion

  // #region Constructor
  /**
   * Constructor
   *
   * @description
   * Reads the visitor's system after the first browser render.
   *
   * @constructor
   */
  public constructor() {
    afterNextRender(() => {
      const navigator: CallNavigator | undefined = this.browser.window?.navigator;
      if (navigator === undefined) return;
      this.system.set(
        visitorSystem({
          userAgent: navigator.userAgent,
          platform: navigator.userAgentData?.platform,
          touchPoints: navigator.maxTouchPoints,
        }).system,
      );
    });
  }
  // #endregion
}
