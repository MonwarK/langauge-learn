import Svg, { Path } from "react-native-svg";

import { colors } from "@/constants/colors";

// Sharp-cornered speaker from the lesson screen designs (Lucide's Volume2 is
// rounder). Drawn slightly right of center in its box, as in the design.
export function SpeakerIcon({ size = 24 }: { size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M4 9h4.5L13 4.5v15L8.5 15H4Z"
        stroke={colors.primary}
        strokeWidth={1.5}
        strokeLinejoin="round"
      />
      <Path
        d="M16.75 7.5a7.5 7.5 0 0 1 0 9M19.5 4.5a11 11 0 0 1 0 15"
        stroke={colors.primary}
        strokeWidth={1.5}
        strokeLinecap="round"
      />
    </Svg>
  );
}
