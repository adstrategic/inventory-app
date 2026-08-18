"use client";

import {
  FEATURE_TUTORIALS,
  type FeatureTutorial,
  type FeatureTutorialKey,
} from "@/lib/tutorials/feature-tutorials";
import { TutorialVideoButton } from "./tutorial-video-button";

interface FeatureTutorialButtonsProps {
  feature: FeatureTutorialKey;
}

export function FeatureTutorialButtons({
  feature,
}: FeatureTutorialButtonsProps) {
  const tutorials: FeatureTutorial[] = FEATURE_TUTORIALS[feature];

  return (
    <div className="flex flex-wrap items-center gap-2">
      {tutorials.map((tutorial) => (
        <TutorialVideoButton
          key={tutorial.videoUrl}
          videoUrl={tutorial.videoUrl}
          title={tutorial.title}
          label={tutorial.label}
        />
      ))}
    </div>
  );
}
