import { useMemo } from "react";
import type React from "react";
import { ShapeSource, CircleLayer, SymbolLayer } from "@rnmapbox/maps";
import type { FeatureCollection, Point } from "geojson";
import type { Broadcast } from "@/types/broadcast.types";

const PRIMARY = "#4A90D9";
const WHITE = "#FFFFFF";
const TEXT_DARK = "#1A1A2E";

// OnPressEvent is not re-exported from the package root — derive it from ShapeSource's prop type.
type OnPressEvent = NonNullable<
  React.ComponentProps<typeof ShapeSource>["onPress"]
> extends (e: infer E) => void
  ? E
  : never;

// Exact matches for the predefined CATEGORIES in CreateBroadcastModal.
// All names verified against Maki's 215 icons:
// https://github.com/mapbox/maki/tree/main/icons
const CATEGORY_ICON: Record<string, string> = {
  Basketball: "basketball",
  Soccer: "soccer",
  Tennis: "tennis",
  Volleyball: "volleyball",
  Baseball: "baseball",
  Golf: "golf",
  Swimming: "swimming",
  Cycling: "bicycle",
  Hiking: "campsite",    // no "hiking" in Maki
  Running: "pitch",      // no "running" in Maki
  Gym: "fitness-centre",
  Climbing: "mountain",
  Skiing: "skiing",
  Beach: "beach",
  Coffee: "cafe",
  Food: "restaurant",
  Drinks: "bar",
  Picnic: "park",
  Gaming: "gaming",
  Music: "music",
  Movies: "cinema",
  Karaoke: "karaoke",
  Art: "art-gallery",
  Study: "star",         // no study icon in Maki
};

function getIconName(activity: string): string {
  return CATEGORY_ICON[activity] ?? "star";
}

interface BroadcastLayerProps {
  broadcasts: Broadcast[];
  onPress: (broadcast: Broadcast) => void;
}

export default function BroadcastLayer({
  broadcasts,
  onPress,
}: BroadcastLayerProps) {
  const geojson = useMemo<FeatureCollection<Point>>(
    () => ({
      type: "FeatureCollection",
      features: broadcasts.map((b) => ({
        type: "Feature",
        geometry: {
          type: "Point",
          coordinates: [b.location.longitude, b.location.latitude],
        },
        properties: {
          id: b.id,
          iconName: getIconName(b.activity),
          label: `${b.memberCount} ppl · ${b.activity}`,
        },
      })),
    }),
    [broadcasts],
  );

  const handlePress = (e: OnPressEvent) => {
    const feature = e.features[0];
    if (!feature?.properties) return;
    const broadcast = broadcasts.find((b) => b.id === feature.properties!.id);
    if (broadcast) onPress(broadcast);
  };

  return (
    <ShapeSource id="broadcasts-source" shape={geojson} onPress={handlePress}>
      {/* 1. Outer glow ring */}
      <CircleLayer
        id="broadcast-glow"
        existing={false}
        style={{
          circleColor: PRIMARY,
          circleRadius: 28,
          circleOpacity: 0.2,
          circlePitchAlignment: "map",
        }}
      />

      {/* 2. Main filled circle */}
      <CircleLayer
        id="broadcast-circle"
        existing={false}
        style={{
          circleColor: PRIMARY,
          circleRadius: 22,
          circleStrokeColor: WHITE,
          circleStrokeWidth: 2.5,
          circlePitchAlignment: "map",
        }}
      />

      {/* 3. Maki activity icon — SDF so icon-color tints it white.
           Maki icons are 15px natively; iconSize 2.0 → 30pt, fitting the 44pt circle. */}
      <SymbolLayer
        id="broadcast-icon"
        existing={false}
        style={{
          iconImage: ["get", "iconName"],
          iconSize: 2.0,
          iconColor: WHITE,
          iconAllowOverlap: true,
          iconIgnorePlacement: true,
          iconAnchor: "center",
        }}
      />

      {/* 4. Label below: "3 ppl · Basketball" */}
      <SymbolLayer
        id="broadcast-label"
        existing={false}
        style={{
          textField: ["get", "label"],
          textFont: ["DIN Pro Medium", "Arial Unicode MS Regular"],
          textSize: 11,
          textColor: TEXT_DARK,
          textHaloColor: WHITE,
          textHaloWidth: 2,
          textAllowOverlap: true,
          textIgnorePlacement: true,
          textAnchor: "top",
          textOffset: [0, 1.9],
          textMaxWidth: 10,
        }}
      />
    </ShapeSource>
  );
}
