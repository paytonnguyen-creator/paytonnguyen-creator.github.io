# UX design system

## Idea

The product argues that a career suggestion should show its evidence. The interface therefore has one signature device, the **evidence line**, and stays quiet everywhere else.

| Line | Meaning | Text that always comes with it |
| --- | --- | --- |
| Solid with a filled end | Demonstrated in work, a project, a club or research | You have shown it |
| Dashed with an open end | Covered by a major or a class | You have studied it |
| Dotted with an open end | A gap or a goal | Still ahead |

Meaning is carried by pattern, shape and words. Color only supports it.

## Color

Tokens live in `src/app/globals.css`. Contrast was calculated with the WCAG relative luminance formula.

| Text | Value | On paper `#f7f5f0` | On surface `#ffffff` | On sunken `#efece4` |
| --- | --- | --- | --- | --- |
| ink | `#1f2023` | 14.95 | 16.29 | 13.80 |
| ink-2 | `#45464c` | 8.63 | 9.40 | 7.96 |
| mute | `#62636a` | 5.49 | 5.98 | 5.06 |
| accent | `#3d45b5` | 7.09 | 7.73 | 6.55 |
| accent-deep | `#2c338f` | 9.75 | 10.62 | 9.00 |
| caution | `#7d5200` | 6.26 | 6.82 | 5.78 |
| danger | `#a1302a` | 6.49 | 7.07 | 5.99 |

White on accent is 7.73. Caution on its wash is 6.08 and danger on its wash is 6.16. Field borders use `line-strong` at 3.25 on paper and 3.54 on surface, above the 3 to 1 needed for controls. The lighter `line` token is decorative and never marks a control alone.

## Type

Instrument Sans, self hosted, in one family. Headings are weight 600 with slightly tight spacing. Body text is 16 pixels with a line height of 1.55. Small text is not used below 12 pixels.

## Space and shape

- Spacing follows steps of 4 pixels.
- Controls have an 8 pixel radius and cards 14 pixels.
- Lists use a rule between items. Cards are kept for things a person can act on.
- Shadow marks floating layers and the live example, not ordinary content.

## Motion

| Use | Duration |
| --- | --- |
| Hover and press | 150 ms |
| New content arriving | 260 ms |
| Overlay | 160 ms |

With reduced motion requested, all of these are effectively off. Motion never carries information.

## Components

| Component | Location | Notes |
| --- | --- | --- |
| Button | `components/ui/button.tsx` | Primary once per view, then outline and quiet |
| Dialog and confirm | `components/ui/dialog.tsx` | Radix, focus is trapped and returned |
| Choice card, chip, segmented, slider | `components/ui/controls.tsx` | Native inputs or `aria-pressed` |
| Evidence line and legend | `components/evidence.tsx` | The signature device |
| Empty, loading, error, notice | `components/states.tsx` | Each says what happened and what to do next |

Components follow the shadcn/ui approach of owned source built on Radix and class-variance-authority. The button, dialog, slider and tabs were written for this project and then compared with the official registry versions. Both use the same Radix primitives. The project versions were kept because they use these tokens and larger touch targets. `components.json` is set up for adding official components later.

## Voice

- Speak to the student as a capable adult.
- Name the action on the button. The confirmation uses the same verb.
- Describe evidence, never predict success.
- Avoid praise that the profile has not earned.

## Accessibility

The aim is WCAG 2.2 AA. Automated checks with axe run on twelve pages at two screen sizes, plus the main dialogs and the editor. Automated checks cannot prove conformance. A review with screen reader users is still to be done.

| Need | How it is met |
| --- | --- |
| The map without a pointer | Nodes can be focused and opened with Enter |
| The map without sight | A list view holds the same connections and is the default on phones |
| Step changes | Focus moves to the new heading |
| Touch | Main controls are at least 36 pixels tall |
| Charts | Direct labels and a table for each |

## Anti-patterns

Decorative gradients, match percentages on cards, avatars for invented people, badges for progress and counters that suggest popularity.
