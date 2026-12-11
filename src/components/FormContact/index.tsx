/**
 * COMPONENTE FORM CONTACT
 *
 * Formulário de contato configurável com validação e envio.
 * Inclui integração com webhooks e feedback visual.
 *
 * Funcionalidades:
 * - Campos configuráveis via props
 * - Validação com Zod e React Hook Form
 * - Envio via webhook (Zapier, etc.)
 * - Feedback visual de sucesso/erro
 * - Design responsivo e acessível
 */

import { useState, type FC } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { Send, CheckCircle, AlertCircle, X } from 'lucide-react';

// Importa tipos, estilos e utilitários
import type { ContentConfig } from '../../types';
import { buildWhatsAppLink } from '../../utils/whatsapp';
import {
  StyledSection,
  SectionContainer,
  SectionTitle,
  SectionSubtitle,
  SectionDescription,
  ContactContent,
  ContactInfo,
  ContactInfoItem,
  ContactInfoIcon,
  ContactInfoText,
  FormContainer,
  ContactForm,
  FormGroup,
  FormLabel,
  FormInput,
  FormTextarea,
  FormError,
  SubmitButton,
  SubmitButtonIcon,
  Modal,
  ModalOverlay,
  ModalContent,
  ModalHeader,
  ModalIcon,
  ModalTitle,
  ModalMessage,
  ModalCloseButton,
} from './styles';

/**
 * Props do componente FormContact
 */
interface FormContactProps {
  content: ContentConfig['contact'];
}

/**
 * Schema de validação dinâmico baseado na configuração
 */
const createValidationSchema = (fields: ContentConfig['contact']['form']['fields']) => {
  const schemaObject: Record<string, z.ZodTypeAny> = {};

  fields.forEach((field) => {
    let fieldSchema: z.ZodTypeAny;

    switch (field.type) {
      case 'email':
        fieldSchema = z.string().min(1, 'E-mail é obrigatório').email('E-mail inválido');
        break;
      case 'tel':
        fieldSchema = z.string().refine((v) => {
          const digits = v.replace(/\D/g, ''); // remove tudo que não é número
          const normalized =
            digits.startsWith('55') && digits.length > 11
              ? digits.slice(2) // remove DDI 55 se vier
              : digits;
          return normalized.length === 10 || normalized.length === 11;
        }, 'Telefone inválido (informe DDD + número)');
        break;
      default:
        fieldSchema = z.string();
    }

    if (field.required) {
      fieldSchema = fieldSchema.refine((value) => value.length > 0, `${field.label} é obrigatório`);
    } else {
      fieldSchema = fieldSchema.optional().or(z.literal(''));
    }

    schemaObject[field.name] = fieldSchema;
  });

  return z.object(schemaObject);
};

/**
 * Componente de Modal de Feedback
 */
interface FeedbackModalProps {
  isOpen: boolean;
  type: 'success' | 'error';
  message: string;
  successTitle: string;
  errorTitle: string;
  onClose: () => void;
}

const FeedbackModal: FC<FeedbackModalProps> = ({
  isOpen,
  type,
  message,
  successTitle,
  errorTitle,
  onClose,
}) => {
  if (!isOpen) return null;

  return (
    <Modal>
      <ModalOverlay onClick={onClose} />
      <ModalContent>
        <ModalHeader $type={type}>
          <ModalIcon>
            {type === 'success' ? <CheckCircle size={24} /> : <AlertCircle size={24} />}
          </ModalIcon>
          <ModalTitle>{type === 'success' ? successTitle : errorTitle}</ModalTitle>
          <ModalCloseButton onClick={onClose}>
            <X size={20} />
          </ModalCloseButton>
        </ModalHeader>
        <ModalMessage>{message}</ModalMessage>
      </ModalContent>
    </Modal>
  );
};

/**
 * Componente FormContact
 *
 * @param content - Configuração de conteúdo do formulário de contato
 */
function FormContact({ content }: FormContactProps) {
  // Estado para controle do modal
  const [modalState, setModalState] = useState<{
    isOpen: boolean;
    type: 'success' | 'error';
    message: string;
  }>({
    isOpen: false,
    type: 'success',
    message: '',
  });

  // Estado para controle do envio
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Criação do schema de validação
  const validationSchema = createValidationSchema(content.form.fields);

  // Configuração do React Hook Form
  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm({
    resolver: zodResolver(validationSchema),
  });

  /**
   * Função para lidar com o envio do formulário
   *
   * Se houver webhook configurado (VITE_WEBHOOK_URL — Zapier, Make.com
   * ou API própria), envia para ele. Caso contrário, a mensagem vai
   * pelo WhatsApp: abre uma conversa com os dados do formulário já
   * preenchidos, para o telefone da seção de contato.
   */
  const onSubmit = async (data: unknown) => {
    setIsSubmitting(true);

    try {
      const formData = data as Record<string, unknown>;
      const webhookUrl = import.meta.env.VITE_WEBHOOK_URL as string | undefined;

      if (webhookUrl) {
        const response = await fetch(webhookUrl, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            ...formData,
            timestamp: new Date().toISOString(),
            source: content.source,
          }),
        });

        if (!response.ok) {
          throw new Error(`HTTP ${response.status}`);
        }
      } else {
        // Sem webhook: entrega pelo WhatsApp, com a mensagem montada
        // a partir dos campos do formulário.
        const phone = content.info.phone;
        if (!phone) {
          throw new Error('Telefone de WhatsApp não configurado.');
        }

        const lines = content.form.fields
          .map((field) => {
            const value = String(formData[field.name] ?? '').trim();
            return value ? `${field.label}: ${value}` : null;
          })
          .filter((line): line is string => line !== null);

        const message = `Olá! Vim pela landing page.\n\n${lines.join('\n')}`;
        window.open(buildWhatsAppLink(phone, message), '_blank', 'noopener,noreferrer');
      }

      setModalState({
        isOpen: true,
        type: 'success',
        message: content.form.successMessage,
      });
      reset();
    } catch (error) {
      console.error('Erro ao enviar formulário:', error);
      setModalState({
        isOpen: true,
        type: 'error',
        message: content.form.errorMessage,
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  /**
   * Função para fechar o modal
   */
  const closeModal = () => {
    setModalState((prev) => ({ ...prev, isOpen: false }));
  };

  /**
   * Função para renderizar campo do formulário
   */
  const renderField = (field: ContentConfig['contact']['form']['fields'][0]) => {
    const error = errors[field.name];

    if (field.type === 'textarea') {
      return (
        <FormGroup key={field.name}>
          <FormLabel htmlFor={field.name}>
            {field.label}
            {field.required && <span aria-label="obrigatório"> *</span>}
          </FormLabel>
          <FormTextarea
            id={field.name}
            placeholder={field.placeholder}
            $hasError={!!error}
            {...register(field.name)}
            aria-describedby={error ? `${field.name}-error` : undefined}
          />
          {error && (
            <FormError id={`${field.name}-error`} role="alert">
              {String(error?.message || '')}
            </FormError>
          )}
        </FormGroup>
      );
    }

    return (
      <FormGroup key={field.name}>
        <FormLabel htmlFor={field.name}>
          {field.label}
          {field.required && <span aria-label="obrigatório"> *</span>}
        </FormLabel>
        <FormInput
          type={field.type}
          id={field.name}
          placeholder={field.placeholder}
          $hasError={!!error}
          {...register(field.name)}
          aria-describedby={error ? `${field.name}-error` : undefined}
        />
        {error && (
          <FormError id={`${field.name}-error`} role="alert">
            {String(error?.message || '')}
          </FormError>
        )}
      </FormGroup>
    );
  };

  return (
    <StyledSection id="contact">
      <SectionContainer>
        {/* Título da seção */}
        <SectionTitle className="animate-fade-in">{content.title}</SectionTitle>

        {/* Subtítulo da seção */}
        {content.subtitle && (
          <SectionSubtitle className="animate-fade-in">{content.subtitle}</SectionSubtitle>
        )}

        {/* Descrição da seção */}
        <SectionDescription className="animate-fade-in">{content.description}</SectionDescription>

        {/* Conteúdo principal */}
        <ContactContent>
          {/* Informações de contato */}
          <ContactInfo className="animate-slide-in-left">
            {content.info.email && (
              <ContactInfoItem>
                <ContactInfoIcon>📧</ContactInfoIcon>
                <ContactInfoText>
                  <strong>{content.info.emailLabel}</strong>
                  <br />
                  <a href={`mailto:${content.info.email}`}>{content.info.email}</a>
                </ContactInfoText>
              </ContactInfoItem>
            )}

            {content.info.phone && (
              <ContactInfoItem>
                <ContactInfoIcon>📞</ContactInfoIcon>
                <ContactInfoText>
                  <strong>{content.info.phoneLabel}</strong>
                  <br />
                  <a href={`tel:${content.info.phone}`}>{content.info.phone}</a>
                </ContactInfoText>
              </ContactInfoItem>
            )}

            {content.info.address && (
              <ContactInfoItem>
                <ContactInfoIcon>📍</ContactInfoIcon>
                <ContactInfoText>
                  <strong>{content.info.addressLabel}</strong>
                  <br />
                  {content.info.address}
                </ContactInfoText>
              </ContactInfoItem>
            )}
          </ContactInfo>

          {/* Formulário */}
          <FormContainer className="animate-slide-in-right">
            <ContactForm onSubmit={handleSubmit(onSubmit)} noValidate>
              {content.form.fields.map(renderField)}

              <SubmitButton
                type="submit"
                disabled={isSubmitting}
                aria-label={content.form.submitText}
              >
                {isSubmitting ? content.form.submittingText : content.form.submitText}
                <SubmitButtonIcon $isLoading={isSubmitting}>
                  <Send size={20} />
                </SubmitButtonIcon>
              </SubmitButton>
            </ContactForm>
          </FormContainer>
        </ContactContent>

        {/* Modal de feedback */}
        <FeedbackModal
          isOpen={modalState.isOpen}
          type={modalState.type}
          message={modalState.message}
          successTitle={content.form.successTitle}
          errorTitle={content.form.errorTitle}
          onClose={closeModal}
        />
      </SectionContainer>
    </StyledSection>
  );
}

export default FormContact;
