import { Component, input, type InputSignal } from '@angular/core';
import { CwAvatar } from '@cadenway/ui/components/avatar';
import { CwBadge } from '@cadenway/ui/components/badge';
import { CwStatusIcon } from '@cadenway/ui/components/status-icon';

import type { HomeTemplateColumn } from '../templates.constants';

/**
 * Component HomeTemplateBoard
 *
 * @description
 * Two columns of a board created from a template, drawn at their real size, 412 pixels wide in all:
 * each status with its number of tasks, then its cards with their key, title, tag and assignee.
 * Inside an element that carries `group/drawing` and `cwInView`, the cards rise one after the other
 * the first time they come into view. It holds no behavior.
 */
@Component({
  selector: 'cw-home-template-board',
  imports: [CwAvatar, CwBadge, CwStatusIcon],
  host: { class: 'flex items-start gap-3 text-foreground' },
  templateUrl: './template-board.component.html',
})
export class HomeTemplateBoard {
  // #region Properties
  /**
   * Property columns
   *
   * @description
   * Columns to draw, two cards each.
   *
   * @type {InputSignal<readonly HomeTemplateColumn[]>}
   * @readonly
   */
  public readonly columns: InputSignal<readonly HomeTemplateColumn[]> =
    input.required<readonly HomeTemplateColumn[]>();
  // #endregion
}
