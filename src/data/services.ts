import { Service } from '../types';

export const services: Service[] = [
  {
    id: 'corte-masculino',
    name: 'Corte Masculino',
    description: 'Corte clássico ou moderno adaptado ao estilo e formato do rosto. Inclui lavagem e finalização.',
    duration: 30,
    price: 35,
    icon: '✂️',
  },
  {
    id: 'barba',
    name: 'Barba',
    description: 'Modelagem, aparação e hidratação para uma barba impecável com acabamento em navalha.',
    duration: 20,
    price: 25,
    icon: '🪒',
  },
  {
    id: 'corte-barba',
    name: 'Corte + Barba',
    description: 'Combo completo: corte masculino profissional mais tratamento e design de barba.',
    duration: 50,
    price: 55,
    icon: '💈',
  },
  {
    id: 'sobrancelha',
    name: 'Sobrancelha',
    description: 'Design e modelagem de sobrancelha masculina com alinhamento e acabamento perfeito.',
    duration: 15,
    price: 15,
    icon: '👁️',
  },
  {
    id: 'pigmentacao',
    name: 'Pigmentação',
    description: 'Cobertura de fios brancos e realce da cor natural dos cabelos e barba. Resultado natural.',
    duration: 60,
    price: 70,
    icon: '🎨',
  },
  {
    id: 'acabamento',
    name: 'Acabamento',
    description: 'Finalização e retoque do corte anterior com máquina e navalha. Ideal entre cortes.',
    duration: 15,
    price: 20,
    icon: '✨',
  },
];
