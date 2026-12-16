'use client';

import React from 'react';
import styled from 'styled-components';

interface HamburgerIconProps {
  isOpen: boolean;
  toggle: () => void;
}

const HamburgerIcon: React.FC<HamburgerIconProps> = ({ isOpen, toggle }) => {
  return (
    <StyledButton
      onClick={toggle}
      aria-label={isOpen ? 'Close menu' : 'Open menu'}
      $isOpen={isOpen}
    >
      <span></span>
      <span></span>
      <span></span>
    </StyledButton>
  );
};

const StyledButton = styled.button<{ $isOpen: boolean }>`
  display: flex;
  flex-direction: column;
  justify-content: space-around;
  /* 44px tap target around the 24px icon; negative margin keeps the bars aligned to the edge. */
  width: 44px;
  height: 44px;
  margin-right: -10px;
  background: transparent;
  border: none;
  cursor: pointer;
  padding: 10px;
  touch-action: manipulation;
  z-index: 10;
  outline: none;

  &:focus {
    outline: none;
  }

  span {
    width: 100%;
    height: 2px;
    background: #4b5563;
    border-radius: 10px;
    transition: all 0.25s cubic-bezier(0.33, 1, 0.68, 1);
    position: relative;
    transform-origin: 1px;

    &:first-child {
      transform: ${({ $isOpen }) => ($isOpen ? 'rotate(45deg) translateY(0px)' : 'rotate(0)')};
    }

    &:nth-child(2) {
      opacity: ${({ $isOpen }) => ($isOpen ? '0' : '1')};
      transform: ${({ $isOpen }) => ($isOpen ? 'translateX(20px)' : 'translateX(0)')};
    }

    &:nth-child(3) {
      transform: ${({ $isOpen }) => ($isOpen ? 'rotate(-45deg) translateY(0px)' : 'rotate(0)')};
    }
  }
`;

export default HamburgerIcon;
