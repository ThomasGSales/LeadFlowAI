import { PUBLIC_DOMAINS } from '../constants/domains'

const EMAIL_RE    = /^[a-zA-Z0-9._%+\-]+@[a-zA-Z0-9.\-]+\.[a-zA-Z]{2,}$/
const DOMAIN_RE   = /^(?:[a-zA-Z0-9](?:[a-zA-Z0-9\-]{0,61}[a-zA-Z0-9])?\.)+[a-zA-Z]{2,}$/
const LINKEDIN_RE = /^(https?:\/\/)?(www\.)?linkedin\.com\/company\/[\w\-]+\/?$/i

export function validateEmail(email) {
  if (!email) return null
  if (!EMAIL_RE.test(email)) return 'Formato de e-mail inválido'
  const domain = email.split('@')[1].toLowerCase()
  if (PUBLIC_DOMAINS.has(domain))
    return 'Use um e-mail corporativo — domínios públicos não são aceitos'
  return null
}

export function validateDomain(value) {
  if (!value) return null
  if (!DOMAIN_RE.test(value.trim())) return 'Domínio inválido (ex: empresa.com.br)'
  return null
}

export function validateCompanyName(value) {
  if (!value) return null
  if (value.trim().length < 2) return 'Nome muito curto'
  return null
}

export function validateLinkedIn(value) {
  if (!value) return null
  if (!LINKEDIN_RE.test(value.trim())) return 'URL inválida (ex: linkedin.com/company/empresa)'
  return null
}

export function scoreColor(score) {
  if (score >= 71) return '#10b981'
  if (score >= 41) return '#f59e0b'
  return '#ef4444'
}
