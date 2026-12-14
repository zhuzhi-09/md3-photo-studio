import React from 'react';
import { Crop, Frame, LayoutGrid, PenTool, Scissors, SlidersHorizontal } from 'lucide-react';
import { WorkspaceTab } from '../types/editor';

export const NAV_ITEMS: Array<{
  id: WorkspaceTab;
  label: string;
  shortLabel: string;
  icon: React.ReactNode;
}> = [
  { id: 'crop', label: '裁切旋转', shortLabel: '裁切', icon: <Crop size={20} /> },
  { id: 'adjust', label: '调色滤镜', shortLabel: '调色', icon: <SlidersHorizontal size={20} /> },
  { id: 'annotate', label: '标注打码', shortLabel: '标注', icon: <PenTool size={20} /> },
  { id: 'frame', label: '画框尺寸', shortLabel: '画框', icon: <Frame size={20} /> },
  { id: 'slicer', label: '宫格切图', shortLabel: '切图', icon: <Scissors size={20} /> },
  { id: 'collage', label: '全能拼图', shortLabel: '拼图', icon: <LayoutGrid size={20} /> },
];

export const NavigationRail: React.FC<{
  activeTab: WorkspaceTab;
  onChange: (tab: WorkspaceTab) => void;
}> = ({ activeTab, onChange }) => (
  <nav className="nav-rail" aria-label="主工具栏">
    {NAV_ITEMS.map((item) => {
      const isActive = item.id === activeTab;
      return (
        <button
          key={item.id}
          type="button"
          className={`nav-rail-item ${isActive ? 'active' : ''}`}
          onClick={() => onChange(item.id)}
        >
          <div className="nav-pill">{item.icon}</div>
          <span className="nav-label">{item.label}</span>
        </button>
      );
    })}
  </nav>
);

export const BottomNavigationBar: React.FC<{
  activeTab: WorkspaceTab;
  onChange: (tab: WorkspaceTab) => void;
}> = ({ activeTab, onChange }) => (
  <nav className="bottom-nav" aria-label="底部导航">
    {NAV_ITEMS.map((item) => {
      const isActive = item.id === activeTab;
      return (
        <button
          key={item.id}
          type="button"
          className={`bottom-nav-item ${isActive ? 'active' : ''}`}
          onClick={() => onChange(item.id)}
        >
          <div className="nav-pill">{item.icon}</div>
          <span className="nav-label">{item.shortLabel}</span>
        </button>
      );
    })}
  </nav>
);
