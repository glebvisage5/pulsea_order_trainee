import type { Client } from './data'
import { statusLabels } from './membership'

type Props = {
  client: Client
  status?: keyof typeof statusLabels
}

export function Avatar({ client, status }: Props) {
  const initials = client.name.split(' ').map(part => part[0]).join('')
  return (
    <span className={`avatar avatar-${client.id}`}>
      <span aria-hidden="true">{initials}</span>
      {status && (
        <span className={`dot ${status}`} title={statusLabels[status]}>
          <span className="sr-only">{statusLabels[status]}</span>
        </span>
      )}
    </span>
  )
}
