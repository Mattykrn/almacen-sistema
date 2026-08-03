export function getClienteId(): string | null {
  if (typeof window === 'undefined') return null
  return window.localStorage.getItem('cliente_id')
}

export function apiFetch(input: RequestInfo | URL, init?: RequestInit): Promise<Response> {
  const headers = new Headers(init?.headers)
  const clienteId = getClienteId()
  if (clienteId) headers.set('x-cliente-id', clienteId)
  return fetch(input, { ...init, headers })
}
