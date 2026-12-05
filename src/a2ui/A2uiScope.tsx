'use client';

import './tokens.css';

import type { ReactNode } from 'react';

import { SkinProvider } from '@/styles/skin';

import { a2uiSkin } from './skin';

export interface A2uiScopeProps {
  children?: ReactNode;
}

const A2uiScope = ({ children }: A2uiScopeProps) => (
  <SkinProvider skin={a2uiSkin}>{children}</SkinProvider>
);

export default A2uiScope;
