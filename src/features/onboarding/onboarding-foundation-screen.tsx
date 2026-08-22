import { ScreenHeader } from '@/components/shared/screen-header';

import { OnboardingLayout } from './components/onboarding-layout';

const onboardingCopy = {
  journey: {
    step: '1 of 4',
    title: 'What do you want to make progress on?',
    description:
      'Create a Journey for something you want to build, learn, or achieve. You can rename it anytime.',
  },
  motivation: {
    step: '2 of 4',
    title: 'Why does this Journey matter?',
    description: 'One sentence is enough.',
  },
  target: {
    step: '3 of 4',
    title: 'How far do you want to take it?',
    description: 'Choose a focused-time target. You can change it anytime.',
  },
  nextStep: {
    step: '4 of 4',
    title: 'What will you focus on first?',
    description: 'Choose one concrete action you can make progress on in 25 minutes.',
  },
} as const;

export function OnboardingFoundationScreen({ screen }: { screen: keyof typeof onboardingCopy }) {
  const copy = onboardingCopy[screen];

  return (
    <OnboardingLayout>
      <div className="w-full max-w-reading">
        <ScreenHeader eyebrow={copy.step} title={copy.title} description={copy.description} />
      </div>
    </OnboardingLayout>
  );
}
