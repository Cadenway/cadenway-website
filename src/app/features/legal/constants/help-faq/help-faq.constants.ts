/**
 * Type HelpFaqLink
 *
 * @description
 * Screen of the web application an answer links to, built by `WebappLinks` in the page language.
 *
 * @type {'sign-in' | 'password-reset' | 'email-code' | 'organizations'}
 */
export type HelpFaqLink = 'sign-in' | 'password-reset' | 'email-code' | 'organizations';

/**
 * Type HelpFaqAction
 *
 * @description
 * Action an answer offers on the page itself: switch the theme, or go to the contact form.
 *
 * @type {'theme' | 'contact'}
 */
export type HelpFaqAction = 'theme' | 'contact';

/**
 * Interface HelpFaqEntry
 *
 * @description
 * A question of the help page, after the `FAQ` list of the `Legal.dc.html` artboard.
 */
export interface HelpFaqEntry {
  // #region Properties
  /**
   * Property id
   *
   * @description
   * Stable identifier, used in element ids.
   *
   * @type {string}
   * @readonly
   */
  readonly id: string;

  /**
   * Property question
   *
   * @description
   * The question, in the language of the build.
   *
   * @type {string}
   * @readonly
   */
  readonly question: string;

  /**
   * Property answer
   *
   * @description
   * Paragraphs of the answer, in the language of the build.
   *
   * @type {readonly string[]}
   * @readonly
   */
  readonly answer: readonly string[];

  /**
   * Property keywords
   *
   * @description
   * Extra words the search matches besides the question and the answer, in the language of the
   * build.
   *
   * @type {string}
   * @readonly
   */
  readonly keywords: string;

  /**
   * Property link
   *
   * @description
   * Screen of the web application the answer opens, with the label of its link.
   *
   * @type {{ readonly to: HelpFaqLink; readonly label: string } | undefined}
   * @readonly
   */
  readonly link?: { readonly to: HelpFaqLink; readonly label: string };

  /**
   * Property action
   *
   * @description
   * Action the answer offers on the page, with the label of its button.
   *
   * @type {{ readonly kind: HelpFaqAction; readonly label: string } | undefined}
   * @readonly
   */
  readonly action?: { readonly kind: HelpFaqAction; readonly label: string };
  // #endregion
}

/**
 * Constant HELP_FAQ
 *
 * @description
 * The questions of the help page in the mockup's order. The facts follow the identity contract
 * (`openapi/public/auth.yaml` of cadenway-api-contracts): a reset link works once, for 30 minutes,
 * from any browser, and the reset ends the lockout; the inactivity that closes a session is set by
 * the organization's sign-in policy. The sender address of the sign-in emails depends on the
 * environment (`MAIL_FROM` of the notification service), so it stays a placeholder.
 *
 * @type {readonly HelpFaqEntry[]}
 */
export const HELP_FAQ: readonly HelpFaqEntry[] = [
  {
    id: 'sso',
    question: $localize`:@@legal.help.faq.sso.question:How do I sign in with my company's SSO?`,
    answer: [
      $localize`:@@legal.help.faq.sso.answer-1:On the sign-in page, choose “Continue with company SSO”, then enter your work address. Cadenway sends you to your organization's identity provider (SAML 2.0 or OpenID Connect), then brings you back once you are identified.`,
      $localize`:@@legal.help.faq.sso.answer-2:Single sign-on works for the domains your organization has verified. If yours is not one of them, your organization's administrator must first prove ownership of the domain and set up SSO.`,
    ],
    keywords: $localize`:@@legal.help.faq.sso.keywords:saml oidc openid identity domain company enterprise single sign-on`,
    link: { to: 'sign-in', label: $localize`:@@legal.help.faq.sso.link:Go to sign-in` },
  },
  {
    id: 'mfa',
    question: $localize`:@@legal.help.faq.mfa.question:How does two-step verification work?`,
    answer: [
      $localize`:@@legal.help.faq.mfa.answer-1:After the password, Cadenway asks for a second proof: the 6-digit code of your authenticator app (it changes every 30 seconds), your security key or the device's biometrics, or one of your backup codes.`,
      $localize`:@@legal.help.faq.mfa.answer-2:Lost access to your phone? Use a backup code: each one works only once. Tick “Trust this device” to not be asked again for 30 days on this browser.`,
    ],
    keywords: $localize`:@@legal.help.faq.mfa.keywords:mfa 2fa totp authenticator security key yubikey webauthn passkey biometrics backup code lost phone`,
  },
  {
    id: 'password',
    question: $localize`:@@legal.help.faq.password.question:I forgot my password: what do I do?`,
    answer: [
      $localize`:@@legal.help.faq.password.answer-1:Choose “Forgot password?” above the password field and enter the address of your account. The link you receive stays valid for 30 minutes and works only once, from any browser.`,
      $localize`:@@legal.help.faq.password.answer-2:After several failed attempts, the account is locked for 15 minutes; resetting the password unlocks it at once. If you sign in with Google or GitHub, you need no password.`,
    ],
    keywords: $localize`:@@legal.help.faq.password.keywords:reset locked blocked link forgotten`,
    link: {
      to: 'password-reset',
      label: $localize`:@@legal.help.faq.password.link:Reset my password`,
    },
  },
  {
    id: 'code',
    question: $localize`:@@legal.help.faq.code.question:How do I get a sign-in code by email?`,
    answer: [
      $localize`:@@legal.help.faq.code.answer-1:On the sign-in page, choose “Get a sign-in code by email”. The 6-digit code expires after 10 minutes; you can ask for a new one after 30 seconds.`,
      $localize`:@@legal.help.faq.code.answer-2:Nothing arrived? Look in your junk mail, then ask your administrator to allow the sender [SENDER ADDRESS].`,
    ],
    keywords: $localize`:@@legal.help.faq.code.keywords:otp passwordless mail email spam junk`,
    link: {
      to: 'email-code',
      label: $localize`:@@legal.help.faq.code.link:Get a sign-in code`,
    },
  },
  {
    id: 'join',
    question: $localize`:@@legal.help.faq.join.question:How do I join an organization?`,
    answer: [
      $localize`:@@legal.help.faq.join.answer-1:You join an organization by invitation: ask one of its administrators for one. Then open the link in the email you received, or accept the pending invitation on the “Choose an organization” screen, after you sign in.`,
      $localize`:@@legal.help.faq.join.answer-2:An invitation has an expiry date. From that same screen, you can also create your own organization.`,
    ],
    keywords: $localize`:@@legal.help.faq.join.keywords:invitation invite team workspace create`,
    link: {
      to: 'organizations',
      label: $localize`:@@legal.help.faq.join.link:See my organizations`,
    },
  },
  {
    id: 'theme',
    question: $localize`:@@legal.help.faq.theme.question:How do I switch to the dark theme?`,
    answer: [
      $localize`:@@legal.help.faq.theme.answer-1:Use the moon or sun button at the top right of the page. Your choice is remembered in this browser and applies at once to every page of the site, in your other tabs too.`,
    ],
    keywords: $localize`:@@legal.help.faq.theme.keywords:theme dark light mode appearance color night`,
    action: { kind: 'theme', label: $localize`:@@legal.help.faq.theme.action:Switch the theme` },
  },
  {
    id: 'sessions',
    question: $localize`:@@legal.help.faq.sessions.question:How do I see and close my open sessions?`,
    answer: [
      $localize`:@@legal.help.faq.sessions.answer-1:A session closes after the inactivity your organization's sign-in policy sets (12 hours without an organization). Ticking “Stay signed in” keeps it across browser restarts, for 30 days at most. In your profile, under Security, the list of active sessions shows each signed-in device: close them one by one, or all but this one.`,
      $localize`:@@legal.help.faq.sessions.answer-2:When you change your password, Cadenway also offers to close your other sessions.`,
    ],
    keywords: $localize`:@@legal.help.faq.sessions.keywords:session device sign out log out stay signed in expired`,
  },
  {
    id: 'support',
    question: $localize`:@@legal.help.faq.support.question:How do I contact support?`,
    answer: [
      $localize`:@@legal.help.faq.support.answer-1:Write with the form below: your message goes to the Cadenway support team, which answers at the address you give.`,
      $localize`:@@legal.help.faq.support.answer-2:For a question specific to an organization (invitation, role, billing), contact its owners or administrators instead.`,
    ],
    keywords: $localize`:@@legal.help.faq.support.keywords:support assistance contact help problem message`,
    action: {
      kind: 'contact',
      label: $localize`:@@legal.help.faq.support.action:Write to support`,
    },
  },
];
