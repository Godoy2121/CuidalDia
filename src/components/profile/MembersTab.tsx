import { useEffect, useState } from 'react'
import { Copy, Check, Crown, Edit3, Eye, Plus, Loader, UserPlus } from 'lucide-react'
import { doc, onSnapshot, setDoc, serverTimestamp, collection, getDoc } from 'firebase/firestore'
import { db } from '../../lib/firebase'
import { useAuth } from '../../contexts/AuthContext'
import { Button } from '../ui/Button'
import { Card } from '../ui/Card'
import type { Member, MemberRole } from '../../types'

interface Props {
  profileId: string
}

const ROLE_LABELS: Record<MemberRole, { label: string; icon: typeof Crown; color: string }> = {
  admin: { label: 'Administrador', icon: Crown, color: 'text-yellow-600 bg-yellow-50' },
  editor: { label: 'Familiar', icon: Edit3, color: 'text-emerald-600 bg-emerald-50' },
  viewer: { label: 'Solo lectura', icon: Eye, color: 'text-gray-600 bg-gray-100' },
}

export function MembersTab({ profileId }: Props) {
  const { user } = useAuth()
  const [members, setMembers] = useState<Member[]>([])
  const [loadingMembers, setLoadingMembers] = useState(true)
  const [inviteLink, setInviteLink] = useState<string | null>(null)
  const [copied, setCopied] = useState(false)
  const [creatingInvite, setCreatingInvite] = useState(false)

  useEffect(() => {
    if (!profileId) return
    const unsub = onSnapshot(
      doc(db, 'profiles', profileId),
      (snap) => {
        if (snap.exists()) {
          const data = snap.data()
          setMembers(Object.values(data.members ?? {}) as Member[])
        }
        setLoadingMembers(false)
      },
      () => setLoadingMembers(false)
    )
    return unsub
  }, [profileId])

  const generateInvite = async () => {
    setCreatingInvite(true)
    const profileSnap = await getDoc(doc(db, 'profiles', profileId))
    const profileName = profileSnap.exists() ? profileSnap.data().name : 'Perfil'
    const inviteRef = doc(collection(db, 'invites'))
    const expiresAt = new Date()
    expiresAt.setDate(expiresAt.getDate() + 7)
    await setDoc(inviteRef, {
      profileId,
      profileName,
      createdBy: user?.uid,
      createdByName: user?.displayName ?? 'Usuario',
      createdAt: serverTimestamp(),
      expiresAt,
      used: false,
    })
    setInviteLink(`${window.location.origin}/invite/${inviteRef.id}`)
    setCreatingInvite(false)
  }

  const copyLink = async () => {
    if (!inviteLink) return
    await navigator.clipboard.writeText(inviteLink)
    setCopied(true)
    setTimeout(() => setCopied(false), 2500)
  }

  const shareLink = async () => {
    if (!inviteLink) return
    if (navigator.share) {
      await navigator.share({ title: 'CuidalDía', text: 'Te invito a unirte a CuidalDía', url: inviteLink })
    } else {
      await copyLink()
    }
  }

  return (
    <div className="flex flex-col gap-4">
      {/* Invite card */}
      <Card>
        <div className="p-4">
          <div className="flex items-center gap-2 mb-1">
            <UserPlus size={16} className="text-emerald-600" />
            <h3 className="font-semibold text-gray-900">Invitar a alguien</h3>
          </div>
          <p className="text-sm text-gray-500 mb-3">
            Genera un enlace y compártelo. Válido 7 días.
          </p>

          {!inviteLink ? (
            <Button onClick={generateInvite} loading={creatingInvite} variant="secondary" className="w-full">
              <Plus size={16} />
              Generar enlace de invitación
            </Button>
          ) : (
            <div className="flex flex-col gap-2">
              <div className="bg-gray-50 border border-gray-200 rounded-xl px-3 py-2 text-xs text-gray-600 break-all">
                {inviteLink}
              </div>
              <div className="flex gap-2">
                <button
                  onClick={shareLink}
                  className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-emerald-600 text-white text-sm font-medium hover:bg-emerald-700 transition-colors"
                >
                  Compartir
                </button>
                <button
                  onClick={copyLink}
                  className={`flex items-center gap-1.5 px-3 py-2 rounded-xl border text-sm font-medium transition-all
                    ${copied ? 'bg-emerald-50 border-emerald-200 text-emerald-700' : 'bg-white border-gray-200 text-gray-600 hover:bg-gray-50'}`}
                >
                  {copied ? <><Check size={14} />Copiado</> : <><Copy size={14} />Copiar</>}
                </button>
              </div>
              <button onClick={() => setInviteLink(null)} className="text-xs text-gray-400 hover:text-gray-600 text-left">
                Generar otro enlace
              </button>
            </div>
          )}
        </div>
      </Card>

      {/* Members list */}
      <div>
        <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2 px-1">
          Miembros ({members.length})
        </h3>

        {loadingMembers ? (
          <div className="flex items-center justify-center py-10 text-gray-400">
            <Loader size={20} className="animate-spin" />
          </div>
        ) : (
          <div className="flex flex-col gap-2">
            {members.map((member) => {
              const role = ROLE_LABELS[member.role] ?? ROLE_LABELS.editor
              const RoleIcon = role.icon
              const isMe = member.uid === user?.uid
              return (
                <Card key={member.uid}>
                  <div className="p-3.5 flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-700 font-semibold text-sm shrink-0">
                      {member.displayName?.charAt(0).toUpperCase() ?? '?'}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-gray-900 text-sm">
                        {member.displayName}
                        {isMe && <span className="text-xs text-gray-400 ml-1.5">(tú)</span>}
                      </p>
                      <p className="text-xs text-gray-400 truncate">{member.email}</p>
                    </div>
                    <span className={`inline-flex items-center gap-1 text-xs px-2 py-1 rounded-full font-medium shrink-0 ${role.color}`}>
                      <RoleIcon size={11} />
                      {role.label}
                    </span>
                  </div>
                </Card>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
