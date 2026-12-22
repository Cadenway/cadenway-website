/**
 * Interface EditorBlock
 *
 * @description
 * An entry of the block menu of the drawn editor.
 */
export interface EditorBlock {
  // #region Properties
  /**
   * Property icon
   *
   * @description
   * Name of the registered icon for the block.
   *
   * @type {string}
   * @readonly
   */
  readonly icon: string;

  /**
   * Property name
   *
   * @description
   * Name of the block.
   *
   * @type {string}
   * @readonly
   */
  readonly name: string;

  /**
   * Property shortcut
   *
   * @description
   * Characters that insert the block when typed.
   *
   * @type {string}
   * @readonly
   */
  readonly shortcut: string;
  // #endregion
}

/**
 * Constant EDITOR_BLOCKS
 *
 * @description
 * Entries of the block menu, the current one first.
 *
 * @type {readonly EditorBlock[]}
 */
export const EDITOR_BLOCKS: readonly EditorBlock[] = [
  {
    icon: 'phosphorTextHTwoBold',
    name: $localize`:@@home.platform.documents.heading:Heading 2`,
    shortcut: '##',
  },
  {
    icon: 'phosphorListBulletsBold',
    name: $localize`:@@home.platform.documents.bullets:Bulleted list`,
    shortcut: '-',
  },
  {
    icon: 'phosphorCheckSquareBold',
    name: $localize`:@@home.platform.documents.tasks:Task list`,
    shortcut: '[]',
  },
  {
    icon: 'phosphorCodeBlockBold',
    name: $localize`:@@home.platform.documents.code:Code block`,
    shortcut: '```',
  },
];
