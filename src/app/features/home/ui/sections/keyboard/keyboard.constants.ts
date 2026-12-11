/**
 * Constant KEY_NAMES
 *
 * @description
 * Translated names of the keys written in full on a key cap (Shift, Esc, Enter), so the French page
 * shows the French keyboard words.
 *
 * @type {Readonly<Record<'shift' | 'escape' | 'enter', string>>}
 */
export const KEY_NAMES: Readonly<Record<'shift' | 'escape' | 'enter', string>> = {
  shift: $localize`:@@home.keyboard.key.shift:Shift`,
  escape: $localize`:@@home.keyboard.key.escape:Esc`,
  enter: $localize`:@@home.keyboard.key.enter:Enter`,
};

/**
 * Interface KeyboardShortcut
 *
 * @description
 * A shortcut of the list: what it does and the keys pressed together.
 */
export interface KeyboardShortcut {
  // #region Properties
  /**
   * Property id
   *
   * @description
   * Stable English id of the shortcut.
   *
   * @type {string}
   * @readonly
   */
  readonly id: string;

  /**
   * Property label
   *
   * @description
   * Translated action.
   *
   * @type {string}
   * @readonly
   */
  readonly label: string;

  /**
   * Property keys
   *
   * @description
   * Key caps, in the order they are shown.
   *
   * @type {readonly string[]}
   * @readonly
   */
  readonly keys: readonly string[];
  // #endregion
}

/**
 * Interface PaletteRow
 *
 * @description
 * A result of the static command palette.
 */
export interface PaletteRow {
  // #region Properties
  /**
   * Property id
   *
   * @description
   * Stable English id of the row.
   *
   * @type {string}
   * @readonly
   */
  readonly id: string;

  /**
   * Property icon
   *
   * @description
   * Phosphor icon name, registered by the keyboard section.
   *
   * @type {string}
   * @readonly
   */
  readonly icon: string;

  /**
   * Property label
   *
   * @description
   * Translated result text.
   *
   * @type {string}
   * @readonly
   */
  readonly label: string;

  /**
   * Property meta
   *
   * @description
   * Translated context written at the end of the row (the space of a list), or an empty string.
   *
   * @type {string}
   * @readonly
   */
  readonly meta: string;

  /**
   * Property key
   *
   * @description
   * Key cap of the command's own shortcut, or an empty string when it has none.
   *
   * @type {string}
   * @readonly
   */
  readonly key: string;

  /**
   * Property active
   *
   * @description
   * Whether the row is the highlighted result.
   *
   * @type {boolean}
   * @readonly
   */
  readonly active: boolean;
  // #endregion
}

/**
 * Interface PaletteGroup
 *
 * @description
 * A group of results of the static command palette.
 */
export interface PaletteGroup {
  // #region Properties
  /**
   * Property id
   *
   * @description
   * Stable English id of the group.
   *
   * @type {string}
   * @readonly
   */
  readonly id: string;

  /**
   * Property label
   *
   * @description
   * Translated group heading.
   *
   * @type {string}
   * @readonly
   */
  readonly label: string;

  /**
   * Property rows
   *
   * @description
   * Results of the group, in display order.
   *
   * @type {readonly PaletteRow[]}
   * @readonly
   */
  readonly rows: readonly PaletteRow[];
  // #endregion
}

/**
 * Constant KEYBOARD_SHORTCUTS
 *
 * @description
 * The shortcuts listed beside the palette (mockup `Vitrine.dc.html`, `SHORTCUTS`).
 *
 * @type {readonly KeyboardShortcut[]}
 */
export const KEYBOARD_SHORTCUTS: readonly KeyboardShortcut[] = [
  {
    id: 'palette',
    label: $localize`:@@home.keyboard.shortcut.palette:Command palette and search`,
    keys: ['Ctrl', 'K'],
  },
  {
    id: 'create-task',
    label: $localize`:@@home.keyboard.shortcut.create-task:Create a task`,
    keys: ['N'],
  },
  {
    id: 'insert-block',
    label: $localize`:@@home.keyboard.shortcut.insert-block:Insert a block in a document`,
    keys: ['/'],
  },
  {
    id: 'row-menu',
    label: $localize`:@@home.keyboard.shortcut.row-menu:Context menu of a row`,
    keys: [KEY_NAMES.shift, 'F10'],
  },
  {
    id: 'sheet',
    label: $localize`:@@home.keyboard.shortcut.sheet:Move through the Sheet`,
    keys: ['↑', '↓'],
  },
  {
    id: 'all-shortcuts',
    label: $localize`:@@home.keyboard.shortcut.all:Show all shortcuts`,
    keys: ['?'],
  },
];

/**
 * Constant PALETTE_GROUPS
 *
 * @description
 * The results the static palette shows for the query “spr” (mockup `PALETTE`).
 *
 * @type {readonly PaletteGroup[]}
 */
export const PALETTE_GROUPS: readonly PaletteGroup[] = [
  {
    id: 'lists',
    label: $localize`:@@home.keyboard.palette.lists:Lists`,
    rows: [
      {
        id: 'sprint-14',
        icon: 'phosphorListBulletsBold',
        label: 'Sprint 14',
        meta: $localize`:@@home.keyboard.palette.space:Product`,
        key: '',
        active: true,
      },
      {
        id: 'sprint-15',
        icon: 'phosphorListBulletsBold',
        label: 'Sprint 15',
        meta: $localize`:@@home.keyboard.palette.space:Product`,
        key: '',
        active: false,
      },
    ],
  },
  {
    id: 'commands',
    label: $localize`:@@home.keyboard.palette.commands:Commands`,
    rows: [
      {
        id: 'create-task',
        icon: 'phosphorPlusBold',
        label: $localize`:@@home.keyboard.palette.create-task:Create a task in Sprint 14`,
        meta: '',
        key: 'N',
        active: false,
      },
      {
        id: 'open-gantt',
        icon: 'phosphorChartBarHorizontalBold',
        label: $localize`:@@home.keyboard.palette.open-gantt:Open Sprint 14 in Gantt`,
        meta: '',
        key: '',
        active: false,
      },
      {
        id: 'workload',
        icon: 'phosphorUsersThreeBold',
        label: $localize`:@@home.keyboard.palette.workload:See the sprint workload`,
        meta: '',
        key: '',
        active: false,
      },
    ],
  },
];
