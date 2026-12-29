import React from 'react';
import { Lock } from 'lucide-react';
import LegalPage from './LegalPage';

const SECTIONS = [
  { id: 'who', title: 'Who we are', body: [
    'ProxiTrade Ltd ("ProxiTrade", "we", "us") runs a marketplace where people in Kenya buy and sell second-hand goods near each other. This policy explains what personal information we collect, why, and the choices you have.',
    'By using ProxiTrade you agree to this policy. If you do not agree, please do not use the service.',
  ] },
  { id: 'collect', title: 'What we collect', body: [
    'Information you give us:',
    { list: [
      'Account details: username, email address, password (stored only in encrypted form), phone number, county and account type.',
      'Optional profile photo.',
      'Listings: item names, descriptions, prices, condition, age and the photos you upload.',
      'Messages you send to other users through the chat, and reviews you write about suppliers.',
      'Items you watch and your price alert settings.',
      'Anything you send us through the Contact page.',
    ] },
    'If you sign in with Google, Google shares your name, email address and profile picture with us. We never see your Google password.',
    'Information collected automatically: your browser keeps a small amount of data on your device to keep you signed in and remember your theme (see our Cookie settings page). Our servers also keep ordinary technical logs, such as errors, to keep the service running.',
  ] },
  { id: 'use', title: 'How we use it', body: [
    { list: [
      'To create and run your account and sign you in.',
      'To show your listings and supplier profile to other users, and to let buyers and sellers message each other.',
      'To send you price drop alerts and notifications you have asked for.',
      'To show marketplace numbers, trending items and supplier rankings.',
      'To keep ProxiTrade safe: preventing scams, enforcing our Terms of service and investigating reports.',
      'To answer your questions and improve the service.',
    ] },
    'We do not sell your personal information.',
  ] },
  { id: 'visible', title: 'What other people can see', body: [
    'Your username, profile photo, county, account type, listings, reviews and how quickly you reply are visible on your public supplier profile.',
    'If you add a phone number, it can be shown on your supplier profile and in the supplier directory so that buyers can reach you. Your email address and password are never shown to other users.',
    'Messages are visible only to you and the person you are talking to.',
  ] },
  { id: 'share', title: 'Who we share it with', body: [
    'We share information only when needed to run the service, with:',
    { list: [
      'Service providers that host our servers and database, and store the images you upload.',
      'Google, if you choose to sign in with Google.',
      'The authorities, where the law requires it or to protect people from harm.',
    ] },
    'These providers may only use your information to provide their service to us.',
  ] },
  { id: 'keep', title: 'How long we keep it', body: [
    'We keep your information while your account is open. When you ask us to delete your account we remove your personal details and listings, except where we must keep something for legal reasons or to deal with an unresolved report.',
  ] },
  { id: 'security', title: 'How we protect it', body: [
    'Passwords are encrypted and we sign you in with secure tokens that expire. You are signed out automatically after 45 minutes of inactivity. No online service is perfectly secure, so please use a strong, unique password and never share it.',
  ] },
  { id: 'rights', title: 'Your rights', body: [
    'Under the Kenya Data Protection Act, 2019, you have the right to:',
    { list: [
      'know what personal information we hold about you and get a copy;',
      'correct information that is wrong (you can edit most of it yourself in Update Profile);',
      'ask us to delete your information;',
      'object to, or ask us to limit, how we use it.',
    ] },
    'To use any of these rights, contact us. If you are unhappy with how we handle your information, you can also complain to the Office of the Data Protection Commissioner of Kenya.',
  ] },
  { id: 'children', title: 'Children', body: [
    'ProxiTrade is for people aged 18 and over. We do not knowingly collect information from children. If you think a child has given us their information, please contact us and we will delete it.',
  ] },
  { id: 'changes', title: 'Changes to this policy', body: [
    'If we change this policy we will update the date at the top of this page. For significant changes we will also tell you in the app.',
  ] },
  { id: 'contact', title: 'Contact us', body: [
    'For any question about your privacy, use the Contact us page and choose the topic "Privacy question".',
  ] },
];

const Privacy = () => (
  <LegalPage icon={Lock} eyebrow="Privacy policy" title="Your privacy matters"
    intro="A plain-language explanation of what information ProxiTrade collects, how we use it and the choices you have."
    updated="21 December 2026" sections={SECTIONS} />
);

export default Privacy;
