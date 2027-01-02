// Feature: opening-hours · owner 2415599
export default function SyncNote({ record }) {
  return (
    <div role="status">
      {record.fromCache && <small className="cache-note">Saved copy from your last visit.</small>}
      {record.pending && <small className="pending-note">Waiting to send</small>}
    </div>
  )
}
