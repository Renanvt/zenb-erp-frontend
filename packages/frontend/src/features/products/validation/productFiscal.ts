import { z } from 'zod'

// Schema de validação do formulário de produto (inclui campos fiscais)
export const productSchema = z.object({
  name: z.string().min(1, 'Nome é obrigatório'),
  sku: z.string().optional(),
  price: z
    .number({ invalid_type_error: 'Preço deve ser numérico' })
    .nonnegative('Preço não pode ser negativo')
    .optional(),
  category: z.string().optional(),
  brand: z.string().optional(),
  active: z.boolean().optional(),
  ncm: z
    .string()
    .regex(/^\d{8}$/,{ message: 'NCM deve conter 8 dígitos' })
    .optional(),
  cest: z
    .string()
    .regex(/^\d{2}\.\d{2}\.\d{2}$/,{ message: 'CEST deve estar no formato 99.99.99' })
    .optional(),
  origin: z
    .number({ invalid_type_error: 'Origem deve ser um número inteiro (0-8)' })
    .int('Origem deve ser inteiro')
    .min(0, 'Origem mínima é 0')
    .max(8, 'Origem máxima é 8')
    .optional(),
})

export type FormValues = z.infer<typeof productSchema>