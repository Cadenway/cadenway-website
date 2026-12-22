import { Component } from '@angular/core';
import { NgIcon, provideIcons } from '@ng-icons/core';
import {
  phosphorCheckSquareBold,
  phosphorCodeBlockBold,
  phosphorListBulletsBold,
  phosphorTextHTwoBold,
} from '@ng-icons/phosphor-icons/bold';

import { EDITOR_BLOCKS, type EditorBlock } from './document-editor.constants';

/**
 * Component HomeDocumentEditor
 *
 * @description
 * Picture of a document being written, with the block menu a slash opens, 460 px wide and 356 px
 * wide on a phone. The entries of the menu arrive one after the other once in view.
 */
@Component({
  selector: 'cw-home-document-editor',
  imports: [NgIcon],
  providers: [
    provideIcons({
      phosphorCheckSquareBold,
      phosphorCodeBlockBold,
      phosphorListBulletsBold,
      phosphorTextHTwoBold,
    }),
  ],
  host: {
    class:
      'flex w-115 flex-col gap-3 rounded-xl border border-border bg-card p-5 text-foreground max-[760px]:w-89',
  },
  templateUrl: './document-editor.component.html',
})
export class HomeDocumentEditor {
  // #region Properties
  /**
   * Property blocks
   *
   * @description
   * Entries of the block menu, the current one first.
   *
   * @type {readonly EditorBlock[]}
   * @readonly
   */
  protected readonly blocks: readonly EditorBlock[] = EDITOR_BLOCKS;
  // #endregion
}
