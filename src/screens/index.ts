import type { VNode } from "preact";
import { CoffeeScreen } from "./CoffeeScreen.tsx";
import { HotelScreen } from "./HotelScreen.tsx";
import type { ScreenProps } from "./parts.tsx";
import { ScoresScreen } from "./ScoresScreen.tsx";
import { SeatsScreen } from "./SeatsScreen.tsx";
import { SignupScreen } from "./SignupScreen.tsx";
import { ThermostatScreen } from "./ThermostatScreen.tsx";
import { TipScreen } from "./TipScreen.tsx";
import { VendingScreen } from "./VendingScreen.tsx";

// Method syntax lets a screen for one view type stand in for a screen of an unknown view.
interface AnyScreen {
  Screen(props: ScreenProps<unknown>): VNode;
}

const SCREENS: Record<string, AnyScreen> = {
  coffee: { Screen: CoffeeScreen },
  seats: { Screen: SeatsScreen },
  thermostat: { Screen: ThermostatScreen },
  tip: { Screen: TipScreen },
  vending: { Screen: VendingScreen },
  scores: { Screen: ScoresScreen },
  hotel: { Screen: HotelScreen },
  signup: { Screen: SignupScreen },
};

export function screenFor(appId: string): AnyScreen["Screen"] {
  const entry = SCREENS[appId];
  if (!entry) throw new Error(`No screen for ${appId}`);
  return entry.Screen;
}
