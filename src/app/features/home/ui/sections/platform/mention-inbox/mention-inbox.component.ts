import { Component } from '@angular/core';
import { NgIcon, provideIcons } from '@ng-icons/core';
import {
  phosphorArrowsClockwiseBold,
  phosphorAtBold,
  phosphorChecksBold,
  phosphorUserPlusBold,
} from '@ng-icons/phosphor-icons/bold';

import { INBOX_NOTIFICATIONS, type InboxNotification } from './mention-inbox.constants';

/**
 * Component HomeMentionInbox
 *
 * @description
 * Picture of the inbox, 320 px wide: a mention, a status change and an assignment. The
 * notifications arrive one after the other once in view.
 */
@Component({
  selector: 'cw-home-mention-inbox',
  imports: [NgIcon],
  providers: [
    provideIcons({
      phosphorArrowsClockwiseBold,
      phosphorAtBold,
      phosphorChecksBold,
      phosphorUserPlusBold,
    }),
  ],
  host: {
    class: 'block w-80 rounded-lg border border-border bg-popover text-popover-foreground',
  },
  templateUrl: './mention-inbox.component.html',
})
export class HomeMentionInbox {
  // #region Properties
  /**
   * Property notifications
   *
   * @description
   * Notifications, the latest first.
   *
   * @type {readonly InboxNotification[]}
   * @readonly
   */
  protected readonly notifications: readonly InboxNotification[] = INBOX_NOTIFICATIONS;
  // #endregion
}
