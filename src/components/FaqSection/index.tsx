/**
 * COMPONENTE FAQ SECTION
 *
 * Seção de perguntas frequentes em formato de sanfona (accordion).
 * Conteúdo configurável via props. Acessível: cada pergunta é um botão
 * com aria-expanded e aria-controls, e a resposta fica oculta quando fechada.
 *
 * Funcionalidades:
 * - Conteúdo configurável via props
 * - Uma pergunta aberta por vez
 * - Design responsivo e acessível
 */

import { useState, type FC } from 'react';
import { ChevronDown } from 'lucide-react';

// Importa tipos e estilos
import type { ContentConfig } from '../../types';
import {
  StyledSection,
  SectionContainer,
  SectionTitle,
  SectionSubtitle,
  SectionDescription,
  FaqList,
  FaqItem,
  FaqQuestion,
  FaqQuestionText,
  FaqIcon,
  FaqAnswer,
} from './styles';

/**
 * Props do componente FaqSection
 */
interface FaqSectionProps {
  content: ContentConfig['faq'];
}

/**
 * Componente FaqSection
 *
 * @param content - Configuração de conteúdo da seção de FAQ
 */
const FaqSection: FC<FaqSectionProps> = ({ content }) => {
  // Índice da pergunta aberta (null = nenhuma aberta)
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  /**
   * Alterna a pergunta aberta: fecha se já estiver aberta,
   * abre se estiver fechada.
   */
  const toggleItem = (index: number) => {
    setOpenIndex((prev) => (prev === index ? null : index));
  };

  return (
    <StyledSection id="faq">
      <SectionContainer>
        {/* Título da seção */}
        <SectionTitle className="animate-fade-in">{content.title}</SectionTitle>

        {/* Subtítulo da seção */}
        {content.subtitle && (
          <SectionSubtitle className="animate-fade-in">{content.subtitle}</SectionSubtitle>
        )}

        {/* Descrição da seção */}
        {content.description && (
          <SectionDescription className="animate-fade-in">{content.description}</SectionDescription>
        )}

        {/* Lista de perguntas */}
        <FaqList>
          {content.items.map((item, index) => {
            const isOpen = openIndex === index;
            const buttonId = `faq-question-${index}`;
            const panelId = `faq-answer-${index}`;

            return (
              <FaqItem key={index} $isOpen={isOpen}>
                <FaqQuestion
                  id={buttonId}
                  aria-expanded={isOpen}
                  aria-controls={panelId}
                  onClick={() => toggleItem(index)}
                >
                  <FaqQuestionText>{item.question}</FaqQuestionText>
                  <FaqIcon $isOpen={isOpen}>
                    <ChevronDown size={20} />
                  </FaqIcon>
                </FaqQuestion>
                <FaqAnswer id={panelId} role="region" aria-labelledby={buttonId} hidden={!isOpen}>
                  {item.answer}
                </FaqAnswer>
              </FaqItem>
            );
          })}
        </FaqList>
      </SectionContainer>
    </StyledSection>
  );
};

export default FaqSection;
