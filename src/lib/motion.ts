/**
 * Motion tokens for custom pieces, so everything moves at the same pace as the
 * Animate UI components. Values come straight from @animate-ui/react.
 *
 * Pass a transition through `useTempoTransition` inside a component so the
 * provider's tempo applies. Reduced motion is handled by the provider
 * (MotionConfig reducedMotion="user"): transforms are skipped, fades stay.
 */
import { blur, scale, shift, spring, toCssTiming, transition } from "@animate-ui/react/utils/motion";

export {
  ease,
  spring,
  transition,
  toCssTiming,
  useMotionTokens,
  useShouldReduceMotion,
  useTempoTransition,
} from "@animate-ui/react/utils/motion";

/** A small label fading and sliding in (150ms) and out (130ms, the closest exit token). */
export const label = {
  /** How far the label slides, in px. */
  shift: shift.handoff,
  in: transition.swap,
  out: transition.tooltipOut,
} as const;

/** Swap one thing for another in place (200ms ease-out). */
export const crossfade = transition.fade;

/** Small, quick spring for nudges and presses. */
export const smallSpring = spring.pop;

/** Icon and text swap pieces (copy to check, label to label). */
export const swap = {
  transition: transition.swap,
  blur: blur.icon,
  scale: scale.icon,
} as const;

/** Disclosure timing (accordion panels and their chevrons). */
export const disclosure = transition.disclosure;

/** CSS timing for the disclosure chevron, from the same token. */
export const disclosureCss = toCssTiming(transition.disclosure);

/** CSS timing for a hover nudge, e.g. a card corner arrow. */
export const nudgeCss = toCssTiming(spring.pop);
