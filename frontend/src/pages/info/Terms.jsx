import React from 'react';
import { FileText } from 'lucide-react';
import LegalPage from './LegalPage';

const SECTIONS = [
  { id: 'accept', title: 'Agreeing to these terms', body: [
    'These terms are an agreement between you and ProxiTrade Ltd ("ProxiTrade", "we", "us"). By creating an account or using ProxiTrade you agree to them, together with our Privacy policy. If you do not agree, please do not use the service.',
  ] },
  { id: 'what', title: 'What ProxiTrade is', body: [
    'ProxiTrade is an online marketplace that helps people in Kenya find each other to buy and sell second-hand goods. We provide the place to list, search and chat.',
    'We are not the buyer or the seller in any trade. Each sale is a deal directly between the two users. We do not own, inspect, store or deliver the items, and we do not hold or process payments.',
  ] },
  { id: 'account', title: 'Your account', body: [
    { list: [
      'You must be at least 18 years old and able to make a binding agreement.',
      'Give accurate details and keep them up to date.',
      'Keep your password secret. You are responsible for what happens on your account.',
      'One person, one account. Do not create accounts to get around a suspension.',
      'Casual and Pro accounts are both free. We may change the features of each in future and will tell you if we do.',
    ] },
  ] },
  { id: 'listing', title: 'Listings and what you can sell', body: [
    'When you list an item you promise that:',
    { list: [
      'you own it, or have the right to sell it;',
      'the description, condition, age and photos are accurate and are of the actual item;',
      'the price you show is the price you will honestly accept.',
    ] },
    'You must not sell stolen goods, counterfeit products, weapons or ammunition, illegal drugs, protected animals or animal products, or anything else that is illegal in Kenya. See our Seller guidelines for more.',
    'Please mark items as sold when they are sold, and keep your listings up to date.',
  ] },
  { id: 'conduct', title: 'How to behave', body: [
    'Treat other users with respect. You must not:',
    { list: [
      'scam, mislead or pressure other users;',
      'harass, threaten or discriminate against anyone;',
      'post fake reviews, or review a seller you have not dealt with;',
      'send spam, or use the service to advertise unrelated things;',
      'attack, copy or scrape the service, or try to get into other people\'s accounts.',
    ] },
  ] },
  { id: 'trades', title: 'Trading with other users', body: [
    'You are responsible for your own trades. Check the item carefully before you pay, meet in a safe public place and agree the price in the chat. Our Buyer protection page explains how to do this.',
    'Because we are not part of the sale, we cannot guarantee any item, price or person, and we cannot refund payments. If something goes wrong, tell us using our Dispute resolution page and we will look into it.',
  ] },
  { id: 'content', title: 'Your content', body: [
    'You keep ownership of the photos, descriptions, messages and reviews you post. You give ProxiTrade permission to store, display and share them on the service, so that your listings and profile work.',
    'You are responsible for what you post and must have the right to post it.',
  ] },
  { id: 'enforce', title: 'If rules are broken', body: [
    'We can remove listings, reviews or messages and warn, limit or suspend accounts that break these terms or put other people at risk. For serious cases we may report to the authorities. You can stop using ProxiTrade and ask us to delete your account at any time.',
  ] },
  { id: 'service', title: 'The service and our responsibility', body: [
    'We work hard to keep ProxiTrade running, but we provide it "as is". It may sometimes be unavailable or contain mistakes. You can see how things are running on our Status page.',
    'To the extent the law allows, ProxiTrade is not responsible for the actions of users, for items that are not as described, or for losses from trades between users. Nothing in these terms limits any rights you have under Kenyan consumer law that cannot be limited.',
  ] },
  { id: 'changes', title: 'Changes to these terms', body: [
    'We may update these terms from time to time. We will change the date at the top and, for important changes, tell you in the app. If you keep using ProxiTrade after a change, you accept the new terms.',
  ] },
  { id: 'law', title: 'Governing law', body: [
    'These terms are governed by the laws of Kenya, and the courts of Kenya can decide any dispute about them.',
  ] },
  { id: 'contact', title: 'Contact us', body: [
    'Questions about these terms? Use the Contact us page.',
  ] },
];

const Terms = () => (
  <LegalPage icon={FileText} eyebrow="Terms of service" title="The rules of the marketplace"
    intro="Please read these terms before you use ProxiTrade. They explain what you can expect from us and what we expect from you."
    updated="21 December 2026" sections={SECTIONS} />
);

export default Terms;
