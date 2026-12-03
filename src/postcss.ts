import type { PluginCreator } from "postcss";
import { namingTokens } from "use-naming/postcss";

import { bemConvention, type BemOptions } from "./convention";

/**
 * The PostCSS plugin that writes the naming tokens `:--part()`,
 * `:--modifier()` and `:--state()` in a stylesheet's selectors as BEM
 * classes. It takes the options `bemConvention` takes, so the stylesheet is
 * written as the build tool and the runtime write their classes. Run it on
 * compiled CSS, where the class a token is written from stands before it.
 *
 * @throws When an option holds a value it does not take, and a PostCSS error
 *   at the rule when a token cannot be written.
 *
 * @example
 * postcss([bemNamingTokens({ namespace: 'djui', casing: { block: 'pascal' } })]);
 * // .DjuiTabs:--part(tabList):--modifier(solid) -> .DjuiTabs__tab-list--solid
 */
const bemNamingTokens: PluginCreator<BemOptions> = (options) =>
  namingTokens({ convention: bemConvention(options) });
bemNamingTokens.postcss = true;

export { bemNamingTokens };
