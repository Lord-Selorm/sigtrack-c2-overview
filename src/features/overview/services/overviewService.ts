import {
  collection,
  doc,
  onSnapshot,
  or,
  query,
  where,
  type Unsubscribe,
} from 'firebase/firestore'
import { db } from '@/lib/firebase'
import { matchesOrg, arrayContainsOrg, serializeValue, serializeDateValue, serializeArray } from '../utils/formatters'
import { getTeamDirectory, resolveTeamName } from './teamDirectory'
import type {
  SitrepItem,
  OperationItem,
  BattleLogItem,
  LogAttachment,
  ReportItem,
} from '../types/overview.types'

// Org docs live in staging-config; records reference them via DocumentReference.
const ORG_COLLECTION = 'staging-config'

/** Map Firestore attachment entries to a flat list. */
function serializeAttachments(value: unknown): LogAttachment[] {
  if (typeof value === 'string') return value ? [{ name: 'Attachment', url: value }] : []
  if (!Array.isArray(value)) return []
  return value.flatMap((entry) => {
    if (typeof entry === 'string') return entry ? [{ name: 'Attachment', url: entry }] : []
    if (typeof entry === 'number' || typeof entry === 'boolean') return [{ name: 'Attachment', url: String(entry) }]
    if (!entry || typeof entry !== 'object' || Array.isArray(entry)) return []
    const m = entry as Record<string, unknown>
    const url =
      serializeValue(m.url) ||
      serializeValue(m.dataUrl) ||
      serializeValue(m.data) ||
      serializeValue(m.downloadURL) ||
      serializeValue(m.downloadUrl) ||
      serializeValue(m.src)
    if (!url) return []
    const name = serializeValue(m.name) || serializeValue(m.fileName) || serializeValue(m.title) || 'Attachment'
    const size = Number(m.size)
    const type = serializeValue(m.type) || serializeValue(m.mimeType) || undefined
    return [{
      name,
      url,
      type,
      kind: serializeValue(m.kind) || undefined,
      size: Number.isFinite(size) && size > 0 ? size : undefined,
    }]
  })
}

/** Map a field that holds one or many URL strings. */
function serializeUrls(value: unknown): string[] {
  if (typeof value === 'string') return value.trim() ? [value.trim()] : []
  if (!Array.isArray(value)) return []
  return value
    .map((entry) => {
      if (typeof entry === 'string') return entry.trim()
      if (typeof entry === 'number' || typeof entry === 'boolean') return String(entry)
      if (entry && typeof entry === 'object' && !Array.isArray(entry)) {
        const m = entry as Record<string, unknown>
        return (
          serializeValue(m.url) ||
          serializeValue(m.src) ||
          serializeValue(m.downloadURL) ||
          serializeValue(m.downloadUrl) ||
          serializeValue(m.href)
        )
      }
      return ''
    })
    .filter(Boolean)
}

/** A plain string field that may also be an array. */
function serializeStringList(value: unknown): string[] {
  if (value === null || value === undefined) return []
  if (Array.isArray(value)) return serializeArray(value)
  if (typeof value === 'string') return value.trim() ? [value.trim()] : []
  if (typeof value === 'number' || typeof value === 'boolean') return [String(value)]
  if (typeof value === 'object') {
    const m = value as Record<string, unknown>
    // Guard: a single object may carry the value under common keys.
    const picked =
      serializeValue(m.url) ||
      serializeValue(m.id) ||
      serializeValue(m.value) ||
      serializeValue(m.name) ||
      serializeValue(m.title)
    if (picked) return [picked]
    const fallback = serializeValue(value)
    return fallback ? [fallback] : []
  }
  return []
}

/** Query scoped to records belonging to the org (single ref or organisations[] array). */
function orgScopedQuery(orgId: string, collectionName: string) {
  const orgRef = doc(db, ORG_COLLECTION, orgId)
  return query(
    collection(db, collectionName),
    or(
      where('organisation', '==', orgRef),
      where('organisations', 'array-contains', orgRef)
    )
  )
}

/** Map Firestore doc to SitrepItem */
function docToSitrep(id: string, data: Record<string, unknown>): SitrepItem {
  const d = (data ?? {}) as Record<string, unknown>
  return {
    id,
    organisation: serializeValue(d.organisation),
    command: serializeValue(d.command),
    unit: serializeValue(d.unit),
    location: serializeValue(d.location),
    incident: serializeValue(d.incident),
    action: serializeValue(d.action),
    remark: serializeValue(d.remark),
    dateTime: serializeDateValue(d.dateTime),
    createdAt: serializeDateValue(d.createdAt ?? d.dateTime),
    senderId: serializeValue(d.senderId),
    info: serializeArray(d.info),
  }
}

/** Subscribe to SITREPs */
export function subscribeSitreps(
  orgId: string,
  onChange: (items: SitrepItem[]) => void,
  onError?: (err: Error) => void
): Unsubscribe {
  return onSnapshot(
    orgScopedQuery(orgId, 'staging-sitreps'),
    async (snap) => {
      const directory = await getTeamDirectory()
      const items = snap.docs
        .map((d) => {
          const item = docToSitrep(d.id, d.data() as Record<string, unknown>)
          return {
            ...item,
            command: resolveTeamName(item.command, directory),
            unit: resolveTeamName(item.unit, directory),
          }
        })
        .filter((s) => matchesOrg(s.organisation, orgId))
        .sort((a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime())
      onChange(items)
    },
    (err) => onError?.(err)
  )
}

/** Map Firestore doc to OperationItem */
function docToOperation(id: string, data: Record<string, unknown>): OperationItem {
  const d = (data ?? {}) as Record<string, unknown>
  const serRaw = Number(d.ser)
  return {
    id,
    ser: Number.isFinite(serRaw) ? serRaw : 0,
    typeOfOps: serializeValue(d.typeOfOps) || 'Operation',
    status: serializeValue(d.status) || 'Active',
    operationType: serializeValue(d.operationType) || 'Internal',
    comdUnit: serializeStringList(d.comdUnit),
    deplLoc: serializeStringList(d.deplLoc),
    description: serializeValue(d.description),
    comdUnitTeamIds: serializeStringList(d.comdUnitTeamIds),
    organisation: serializeValue(d.organisation),
    organisations: serializeArray(d.organisations),
    createdAt: serializeDateValue(d.createdAt),
    updatedAt: serializeDateValue(d.updatedAt),
  }
}

/** Subscribe to Operations */
export function subscribeOperations(
  orgId: string,
  onChange: (items: OperationItem[]) => void,
  onError?: (err: Error) => void
): Unsubscribe {
  return onSnapshot(
    orgScopedQuery(orgId, 'staging-operations'),
    async (snap) => {
      const directory = await getTeamDirectory()
      const items = snap.docs
        .map((d) => {
          const op = docToOperation(d.id, d.data() as Record<string, unknown>)
          return {
            ...op,
            comdUnitTeamNames: (op.comdUnitTeamIds ?? []).map((id) => resolveTeamName(id, directory)),
          }
        })
        .filter((op) => matchesOrg(op.organisation, orgId) || arrayContainsOrg(op.organisations, orgId))
        .sort((a, b) => a.ser - b.ser)
      onChange(items)
    },
    (err) => onError?.(err)
  )
}

/** Map Firestore doc to BattleLogItem */
function docToBattleLog(id: string, data: Record<string, unknown>): BattleLogItem {
  const d = (data ?? {}) as Record<string, unknown>
  const operationRaw = d.operation
  const originatorsRaw = d.originatorsReference
  return {
    id,
    command: serializeValue(d.command),
    unit: serializeValue(d.unit),
    location: serializeValue(d.location),
    incident: serializeValue(d.incident),
    action: serializeValue(d.action),
    remark: serializeValue(d.remark),
    status: serializeValue(d.status) || 'pending',
    precedence: serializeValue(d.precedence) || 'routine',
    securityClassification: serializeValue(d.securityClassification) || 'Restricted',
    drafterName: serializeValue(d.drafterName),
    drafterAppointment: serializeValue(d.drafterAppointment),
    drafterTel: serializeValue(d.drafterTel),
    dateTime: serializeValue(d.dateTime),
    createdAt: serializeDateValue(d.createdAt ?? d.dateTime),
    updatedAt: serializeDateValue(d.updatedAt),
    operation: Array.isArray(operationRaw)
      ? operationRaw.map(serializeValue).filter(Boolean).join(', ')
      : serializeValue(operationRaw),
    originatorsReference: Array.isArray(originatorsRaw)
      ? originatorsRaw.map(serializeValue).filter(Boolean).join(', ')
      : serializeValue(originatorsRaw),
    sendTo: serializeStringList(d.sendTo),
    participants: serializeStringList(d.participants),
    attachments: serializeAttachments(d.attachments),
    organisation: serializeValue(d.organisation),
    organisations: serializeArray(d.organisations),
  }
}

/** Subscribe to Battle Logs */
export function subscribeBattleLogs(
  orgId: string,
  onChange: (items: BattleLogItem[]) => void,
  onError?: (err: Error) => void
): Unsubscribe {
  return onSnapshot(
    orgScopedQuery(orgId, 'staging-battle-logs'),
    async (snap) => {
      const directory = await getTeamDirectory()
      const items = snap.docs
        .map((d) => {
          const item = docToBattleLog(d.id, d.data() as Record<string, unknown>)
          return {
            ...item,
            command: resolveTeamName(item.command, directory),
            unit: resolveTeamName(item.unit, directory),
            participants: (item.participants ?? []).map((id) => resolveTeamName(id, directory)),
          }
        })
        .filter((l) => matchesOrg(l.organisation, orgId) || arrayContainsOrg(l.organisations, orgId))
        .sort((a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime())
      onChange(items)
    },
    (err) => onError?.(err)
  )
}

/** Map Firestore doc to ReportItem */
function docToReport(id: string, data: Record<string, unknown>): ReportItem {
  const d = (data ?? {}) as Record<string, unknown>
  const repliesRaw = d.replies
  const replies = Array.isArray(repliesRaw)
    ? repliesRaw
        .filter((r) => r && typeof r === 'object')
        .map((r) => {
          const m = r as Record<string, unknown>
          return {
            id: serializeValue(m.id) || '',
            from: serializeValue(m.from) || serializeValue(m.sender) || '',
            to: serializeValue(m.to),
            subject: serializeValue(m.subject),
            content: serializeValue(m.content) || serializeValue(m.message) || '',
            timestamp: serializeDateValue(m.timestamp ?? m.createdAt ?? m.dateTime),
          }
        })
    : []
  return {
    id,
    subject: serializeValue(d.subject),
    content: serializeValue(d.content),
    from: serializeValue(d.from) || serializeValue(d.originator),
    originator: serializeValue(d.originator) || serializeValue(d.from),
    to:
      d.to === null || d.to === undefined
        ? ''
        : Array.isArray(d.to)
          ? serializeArray(d.to)
          : serializeValue(d.to),
    createdAt: serializeDateValue(d.createdAt),
    read: Boolean(d.read),
    senderId: serializeValue(d.senderId),
    info: serializeArray(d.info),
    images: serializeUrls(d.images),
    organisation: serializeValue(d.organisation),
    organisations: serializeArray(d.organisations),
    replies,
  }
}

/** Subscribe to Reports */
export function subscribeReports(
  orgId: string,
  onChange: (items: ReportItem[]) => void,
  onError?: (err: Error) => void
): Unsubscribe {
  return onSnapshot(
    orgScopedQuery(orgId, 'staging-reports'),
    (snap) => {
      const items = snap.docs
        .map((d) => docToReport(d.id, d.data() as Record<string, unknown>))
        .filter((r) => matchesOrg(r.organisation, orgId) || arrayContainsOrg(r.organisations, orgId))
        .sort((a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime())
      onChange(items)
    },
    (err) => onError?.(err)
  )
}
