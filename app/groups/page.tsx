"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import CreateGroupModal from "@/components/CreateGroupModal"
import JoinGroupModal from "@/components/JoinGroupModal"

interface Group {
  id: string
  name: string
  description: string | null
  inviteCode: string
  members: Array<{
    user: {
      id: string
      name: string | null
      email: string
    }
  }>
  _count: {
    recommendations: number
  }
}

export default function GroupsPage() {
  const router = useRouter()
  const [groups, setGroups] = useState<Group[]>([])
  const [loading, setLoading] = useState(true)
  const [showCreateModal, setShowCreateModal] = useState(false)
  const [showJoinModal, setShowJoinModal] = useState(false)
  const [copiedCode, setCopiedCode] = useState<string | null>(null)

  const fetchGroups = async () => {
    try {
      const response = await fetch("/api/groups")
      if (response.ok) {
        const data = await response.json()
        setGroups(data)
      }
    } catch (error) {
      console.error("Error fetching groups:", error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchGroups()
  }, [])

  const copyInviteCode = (code: string) => {
    navigator.clipboard.writeText(code)
    setCopiedCode(code)
    setTimeout(() => setCopiedCode(null), 2000)
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-gray-600">Loading...</div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16 items-center">
            <h1 
              onClick={() => router.push("/")}
              className="text-2xl font-bold text-gray-900 cursor-pointer"
            >
              Rekapp
            </h1>
            <form action="/api/auth/signout" method="POST">
              <button
                type="submit"
                className="text-sm text-gray-600 hover:text-gray-900"
              >
                Sign out
              </button>
            </form>
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-3xl font-bold text-gray-900">Your Groups</h2>
          <div className="flex gap-3">
            <button
              onClick={() => setShowJoinModal(true)}
              className="px-4 py-2 border border-blue-600 text-blue-600 rounded-md hover:bg-blue-50"
            >
              Join Group
            </button>
            <button
              onClick={() => setShowCreateModal(true)}
              className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
            >
              Create Group
            </button>
          </div>
        </div>

        {groups.length === 0 ? (
          <div className="text-center py-12 bg-white rounded-lg shadow">
            <p className="text-gray-600 mb-4">You&apos;re not part of any groups yet</p>
            <p className="text-sm text-gray-500">Create a group or join one with an invite code</p>
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {groups.map((group) => (
              <div
                key={group.id}
                className="bg-white rounded-lg shadow p-6 hover:shadow-lg transition-shadow cursor-pointer"
                onClick={() => router.push(`/groups/${group.id}`)}
              >
                <h3 className="text-xl font-semibold text-gray-900 mb-2">
                  {group.name}
                </h3>
                {group.description && (
                  <p className="text-gray-600 text-sm mb-4">{group.description}</p>
                )}
                <div className="flex justify-between items-center text-sm text-gray-500 mb-3">
                  <span>{group.members.length} members</span>
                  <span>{group._count.recommendations} recommendations</span>
                </div>
                <div className="pt-3 border-t">
                  <button
                    onClick={(e) => {
                      e.stopPropagation()
                      copyInviteCode(group.inviteCode)
                    }}
                    className="text-xs text-blue-600 hover:text-blue-700"
                  >
                    {copiedCode === group.inviteCode ? "Copied!" : "Copy invite code"}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>

      <CreateGroupModal
        isOpen={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        onSuccess={fetchGroups}
      />

      <JoinGroupModal
        isOpen={showJoinModal}
        onClose={() => setShowJoinModal(false)}
        onSuccess={fetchGroups}
      />
    </div>
  )
}
