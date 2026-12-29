import React from 'react';
import { Link } from 'react-router-dom';
import { Accessibility as AccessIcon } from 'lucide-react';
import LegalPage from './LegalPage';

const SECTIONS = [
  { id: 'commitment', title: 'Our commitment', body: [
    'ProxiTrade is for everyone in Kenya who wants to buy or sell second-hand goods, including people with disabilities and people using older phones or slow connections. We aim to make the service easy to use and to meet the Web Content Accessibility Guidelines (WCAG) 2.1 at level AA.',
  ] },
  { id: 'features', title: 'What we have done', body: [
    { list: [
      'Light and dark themes, which you can switch at any time from the header. The choice is remembered on your device.',
      'Pages that work on phones, tablets and computers, with text that is readable without zooming.',
      'Forms with visible labels and clear error messages that say what is wrong and how to fix it.',
      'Success and error messages that use words as well as colour.',
      'Most buttons and links can be reached and used with a keyboard, and show a focus outline.',
      'Animations that switch off automatically if your device is set to reduce motion.',
      'Descriptive names for many icon-only buttons, so screen readers can announce them.',
    ] },
  ] },
  { id: 'tips', title: 'Make ProxiTrade easier to use', body: [
    { list: [
      'Use your browser zoom (Ctrl and +, or pinch on a phone) to make text larger. Pages reflow to fit.',
      'Turn on "Reduce motion" in your device settings to stop animations.',
      'Switch to the light or dark theme, whichever is easier on your eyes.',
      'Use Tab and Shift+Tab to move between links and buttons, and Enter or Space to press them.',
    ] },
  ] },
  { id: 'limits', title: 'Known limitations', body: [
    'We are still improving. These are areas we know need work:',
    { list: [
      'Photos uploaded by sellers may not have a written description. We ask sellers to describe their items in the listing text.',
      'The "Continue with Google" button is provided by Google, so we cannot change how it behaves with assistive technology. You can always sign in with your email and password instead.',
      'Some menus, such as the profile menu, are not yet fully usable with a keyboard alone.',
      'Some older pages are still being checked against the guidelines.',
    ] },
  ] },
  { id: 'feedback', title: 'Tell us about a problem', body: [
    'If you find something hard to use, or you need information in a different format, please tell us. Say which page it was, what device and browser you use, and what went wrong. We take every report seriously and will try to fix the problem or offer another way to help.',
  ], },
];

const Accessibility = () => (
  <LegalPage icon={AccessIcon} eyebrow="Accessibility" title="ProxiTrade for everyone"
    intro="How we are working to make ProxiTrade usable by as many people as possible, and how to reach us if something gets in your way."
    updated="21 December 2026" sections={SECTIONS}
    footer={(
      <div className="rounded-2xl border border-emerald-500/25 bg-emerald-500/5 p-5 flex flex-wrap items-center justify-between gap-4">
        <p className="text-sm text-slate-300">Found something hard to use?</p>
        <Link to="/contact?topic=Accessibility feedback" className="bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-sm font-semibold px-5 py-2.5 rounded-lg transition-colors">Send accessibility feedback</Link>
      </div>
    )} />
);

export default Accessibility;
