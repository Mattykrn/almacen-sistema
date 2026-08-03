export function getClienteId(request: Request): string | null {
  const id = request.headers.get('x-cliente-id')
  return id && id.trim() ? id.trim() : null
}

export function clienteFilter(clienteId: string | null) {
  return clienteId ? { clienteId } : { clienteId: null }
}
