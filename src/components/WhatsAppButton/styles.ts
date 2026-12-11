/**
 * ESTILOS DO COMPONENTE WHATSAPP BUTTON
 *
 * Botão flutuante circular do WhatsApp, fixo no canto inferior direito.
 */

import styled, { keyframes } from 'styled-components';

/**
 * Animação suave de pulsação para chamar atenção sem incomodar
 */
const pulse = keyframes`
  0% {
    box-shadow: 0 4px 12px rgba(37, 211, 102, 0.4), 0 0 0 0 rgba(37, 211, 102, 0.4);
  }
  70% {
    box-shadow: 0 4px 12px rgba(37, 211, 102, 0.4), 0 0 0 12px rgba(37, 211, 102, 0);
  }
  100% {
    box-shadow: 0 4px 12px rgba(37, 211, 102, 0.4), 0 0 0 0 rgba(37, 211, 102, 0);
  }
`;

/**
 * Botão flutuante
 */
export const FloatingButton = styled.a`
  position: fixed;
  right: ${({ theme }) => theme.spacing.lg};
  bottom: ${({ theme }) => theme.spacing.lg};
  z-index: 900;
  width: 60px;
  height: 60px;
  border-radius: ${({ theme }) => theme.borderRadius.full};
  background: #25d366;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: ${({ theme }) => theme.shadows.lg};
  transition: ${({ theme }) => theme.transitions.fast};
  animation: ${pulse} 2.5s ease-in-out infinite;

  &:hover {
    transform: scale(1.08);
    background: #1eb856;
  }

  &:focus {
    outline: 3px solid #128c7e;
    outline-offset: 2px;
  }

  @media (max-width: ${({ theme }) => theme.breakpoints.mobile}) {
    width: 56px;
    height: 56px;
    right: ${({ theme }) => theme.spacing.md};
    bottom: ${({ theme }) => theme.spacing.md};
  }
`;

/**
 * Ícone do WhatsApp (SVG oficial, branco)
 */
export const WhatsAppIcon = styled.svg`
  width: 32px;
  height: 32px;
  fill: ${({ theme }) => theme.colors.neutral.white};
  flex-shrink: 0;
`;
