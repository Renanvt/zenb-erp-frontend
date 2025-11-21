/**
 * Validadores brasileiros para frontend
 * Implementa algoritmos oficiais de validação
 */

/**
 * Valida CNPJ usando algoritmo oficial
 */
export const validateCNPJ = (cnpj: string): boolean => {
  // Remove formatação
  const cleanCNPJ = cnpj.replace(/[^\d]/g, '');
  
  if (cleanCNPJ.length !== 14) return false;
  
  // Verifica sequências inválidas
  if (/^(\d)\1{13}$/.test(cleanCNPJ)) return false;
  
  // Algoritmo oficial de validação CNPJ
  const weights1 = [5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2];
  const weights2 = [6, 5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2];
  
  // Cálculo do primeiro dígito verificador
  let sum = 0;
  for (let i = 0; i < 12; i++) {
    sum += parseInt(cleanCNPJ[i]) * weights1[i];
  }
  const digit1 = sum % 11 < 2 ? 0 : 11 - (sum % 11);
  
  // Cálculo do segundo dígito verificador
  sum = 0;
  for (let i = 0; i < 13; i++) {
    sum += parseInt(cleanCNPJ[i]) * weights2[i];
  }
  const digit2 = sum % 11 < 2 ? 0 : 11 - (sum % 11);
  
  return digit1 === parseInt(cleanCNPJ[12]) && digit2 === parseInt(cleanCNPJ[13]);
};

/**
 * Valida CPF usando algoritmo oficial
 */
export const validateCPF = (cpf: string): boolean => {
  const cleanCPF = cpf.replace(/[^\d]/g, '');
  
  if (cleanCPF.length !== 11) return false;
  
  // Verifica sequências inválidas
  if (/^(\d)\1{10}$/.test(cleanCPF)) return false;
  
  // Algoritmo oficial de validação CPF
  let sum = 0;
  for (let i = 0; i < 9; i++) {
    sum += parseInt(cleanCPF[i]) * (10 - i);
  }
  const digit1 = sum % 11 < 2 ? 0 : 11 - (sum % 11);
  
  sum = 0;
  for (let i = 0; i < 10; i++) {
    sum += parseInt(cleanCPF[i]) * (11 - i);
  }
  const digit2 = sum % 11 < 2 ? 0 : 11 - (sum % 11);
  
  return digit1 === parseInt(cleanCPF[9]) && digit2 === parseInt(cleanCPF[10]);
};

/**
 * Valida CEP brasileiro
 */
export const validateCEP = (cep: string): boolean => {
  const cleanCEP = cep.replace(/[^\d]/g, '');
  return /^\d{8}$/.test(cleanCEP);
};

/**
 * Valida telefone brasileiro (celular e fixo)
 */
export const validatePhone = (phone: string): boolean => {
  const cleanPhone = phone.replace(/[^\d]/g, '');
  
  // Telefone fixo: (11) 1234-5678 = 10 dígitos
  // Celular: (11) 91234-5678 = 11 dígitos
  // Com código do país: +55 11 91234-5678 = 13 dígitos
  
  if (cleanPhone.length === 10) {
    // Telefone fixo: DDD + 8 dígitos
    return /^[1-9][1-9]\d{8}$/.test(cleanPhone);
  }
  
  if (cleanPhone.length === 11) {
    // Celular: DDD + 9 + 8 dígitos
    return /^[1-9][1-9]9\d{8}$/.test(cleanPhone);
  }
  
  if (cleanPhone.length === 13) {
    // Com código do país: 55 + DDD + número
    return /^55[1-9][1-9]9?\d{8}$/.test(cleanPhone);
  }
  
  return false;
};

/**
 * Valida email
 */
export const validateEmail = (email: string): boolean => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

/**
 * Formata CNPJ para exibição
 */
export const formatCNPJ = (cnpj: string): string => {
  const clean = cnpj.replace(/[^\d]/g, '');
  if (clean.length !== 14) return cnpj;
  return clean.replace(/^(\d{2})(\d{3})(\d{3})(\d{4})(\d{2})$/, '$1.$2.$3/$4-$5');
};

/**
 * Formata CPF para exibição
 */
export const formatCPF = (cpf: string): string => {
  const clean = cpf.replace(/[^\d]/g, '');
  if (clean.length !== 11) return cpf;
  return clean.replace(/^(\d{3})(\d{3})(\d{3})(\d{2})$/, '$1.$2.$3-$4');
};

/**
 * Formata CEP para exibição
 */
export const formatCEP = (cep: string): string => {
  const clean = cep.replace(/[^\d]/g, '');
  if (clean.length !== 8) return cep;
  return clean.replace(/^(\d{5})(\d{3})$/, '$1-$2');
};

/**
 * Formata telefone para exibição
 */
export const formatPhone = (phone: string): string => {
  const clean = phone.replace(/[^\d]/g, '');
  
  if (clean.length === 10) {
    // Telefone fixo: (11) 1234-5678
    return clean.replace(/^(\d{2})(\d{4})(\d{4})$/, '($1) $2-$3');
  }
  
  if (clean.length === 11) {
    // Celular: (11) 91234-5678
    return clean.replace(/^(\d{2})(\d{5})(\d{4})$/, '($1) $2-$3');
  }
  
  if (clean.length === 13) {
    // Com código do país: +55 (11) 91234-5678
    return clean.replace(/^55(\d{2})(\d{5})(\d{4})$/, '+55 ($1) $2-$3');
  }
  
  return phone;
};

/**
 * Remove formatação de documentos
 */
export const cleanDocument = (document: string): string => {
  return document.replace(/[^\d]/g, '');
};

/**
 * Valida se é um documento brasileiro válido (CPF ou CNPJ)
 */
export const validateBrazilianDocument = (document: string): boolean => {
  const clean = cleanDocument(document);
  
  if (clean.length === 11) {
    return validateCPF(clean);
  }
  
  if (clean.length === 14) {
    return validateCNPJ(clean);
  }
  
  return false;
};

/**
 * Formata documento brasileiro (CPF ou CNPJ)
 */
export const formatBrazilianDocument = (document: string): string => {
  const clean = cleanDocument(document);
  
  if (clean.length === 11) {
    return formatCPF(clean);
  }
  
  if (clean.length === 14) {
    return formatCNPJ(clean);
  }
  
  return document;
};

/**
 * Estados brasileiros
 */
export const brazilianStates = [
  { code: 'AC', name: 'Acre' },
  { code: 'AL', name: 'Alagoas' },
  { code: 'AP', name: 'Amapá' },
  { code: 'AM', name: 'Amazonas' },
  { code: 'BA', name: 'Bahia' },
  { code: 'CE', name: 'Ceará' },
  { code: 'DF', name: 'Distrito Federal' },
  { code: 'ES', name: 'Espírito Santo' },
  { code: 'GO', name: 'Goiás' },
  { code: 'MA', name: 'Maranhão' },
  { code: 'MT', name: 'Mato Grosso' },
  { code: 'MS', name: 'Mato Grosso do Sul' },
  { code: 'MG', name: 'Minas Gerais' },
  { code: 'PA', name: 'Pará' },
  { code: 'PB', name: 'Paraíba' },
  { code: 'PR', name: 'Paraná' },
  { code: 'PE', name: 'Pernambuco' },
  { code: 'PI', name: 'Piauí' },
  { code: 'RJ', name: 'Rio de Janeiro' },
  { code: 'RN', name: 'Rio Grande do Norte' },
  { code: 'RS', name: 'Rio Grande do Sul' },
  { code: 'RO', name: 'Rondônia' },
  { code: 'RR', name: 'Roraima' },
  { code: 'SC', name: 'Santa Catarina' },
  { code: 'SP', name: 'São Paulo' },
  { code: 'SE', name: 'Sergipe' },
  { code: 'TO', name: 'Tocantins' },
];

/**
 * Configurações brasileiras
 */
export const brazilianConfig = {
  timezone: 'America/Sao_Paulo',
  currency: 'BRL',
  locale: 'pt-BR',
  dateFormat: 'dd/MM/yyyy',
  currencyFormat: {
    style: 'currency',
    currency: 'BRL',
    minimumFractionDigits: 2,
  },
  states: brazilianStates,
  timezones: [
    { value: 'America/Sao_Paulo', label: 'São Paulo (UTC-3)' },
    { value: 'America/Manaus', label: 'Manaus (UTC-4)' },
    { value: 'America/Rio_Branco', label: 'Rio Branco (UTC-5)' },
    { value: 'America/Noronha', label: 'Fernando de Noronha (UTC-2)' },
  ],
  currencies: [
    { value: 'BRL', label: 'Real Brasileiro (R$)', symbol: 'R$' },
    { value: 'USD', label: 'Dólar Americano ($)', symbol: '$' },
    { value: 'EUR', label: 'Euro (€)', symbol: '€' },
  ],
};

/**
 * Máscara para input de CNPJ
 */
export const cnpjMask = (value: string): string => {
  const clean = value.replace(/[^\d]/g, '');
  const match = clean.match(/^(\d{0,2})(\d{0,3})(\d{0,3})(\d{0,4})(\d{0,2})$/);
  
  if (!match) return value;
  
  const [, p1, p2, p3, p4, p5] = match;
  
  let result = '';
  if (p1) result += p1;
  if (p2) result += '.' + p2;
  if (p3) result += '.' + p3;
  if (p4) result += '/' + p4;
  if (p5) result += '-' + p5;
  
  return result;
};

/**
 * Máscara para input de CPF
 */
export const cpfMask = (value: string): string => {
  const clean = value.replace(/[^\d]/g, '');
  const match = clean.match(/^(\d{0,3})(\d{0,3})(\d{0,3})(\d{0,2})$/);
  
  if (!match) return value;
  
  const [, p1, p2, p3, p4] = match;
  
  let result = '';
  if (p1) result += p1;
  if (p2) result += '.' + p2;
  if (p3) result += '.' + p3;
  if (p4) result += '-' + p4;
  
  return result;
};

/**
 * Máscara para input de CEP
 */
export const cepMask = (value: string): string => {
  const clean = value.replace(/[^\d]/g, '');
  const match = clean.match(/^(\d{0,5})(\d{0,3})$/);
  
  if (!match) return value;
  
  const [, p1, p2] = match;
  
  let result = '';
  if (p1) result += p1;
  if (p2) result += '-' + p2;
  
  return result;
};

/**
 * Máscara para input de telefone
 */
export const phoneMask = (value: string): string => {
  const clean = value.replace(/[^\d]/g, '');
  
  if (clean.length <= 10) {
    // Telefone fixo: (11) 1234-5678
    const match = clean.match(/^(\d{0,2})(\d{0,4})(\d{0,4})$/);
    if (!match) return value;
    
    const [, p1, p2, p3] = match;
    
    let result = '';
    if (p1) result += '(' + p1;
    if (p2) result += ') ' + p2;
    if (p3) result += '-' + p3;
    
    return result;
  } else {
    // Celular: (11) 91234-5678
    const match = clean.match(/^(\d{0,2})(\d{0,5})(\d{0,4})$/);
    if (!match) return value;
    
    const [, p1, p2, p3] = match;
    
    let result = '';
    if (p1) result += '(' + p1;
    if (p2) result += ') ' + p2;
    if (p3) result += '-' + p3;
    
    return result;
  }
};