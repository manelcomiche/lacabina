import type { ComponentProps } from "react";
import type { Panel } from "@/components/ui";

/**
 * What one phase of a screen puts around its content: the Panel's eyebrow, title, lede, class and
 * foot. A screen with phases renders a single Panel and changes its frame, so the panel stays the
 * same element from one phase to the next: Panel then moves the focus to the new heading and back
 * to the top (it compares titles across renders), the foot's buttons keep the focus when they stay,
 * and the fade-in does not replay. A frame is built by a plain function, not a component, for the
 * same reason: its buttons must be the same elements in every phase.
 */
export type PanelFrame = Omit<ComponentProps<typeof Panel>, "children">;
